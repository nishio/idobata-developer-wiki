/**
 * テーマの更新と緊急修正が、同時に届いた別の要求の変更を、読んだときの古い値で戻すこと の再現
 *
 * 目的: 今の main（20b7e15）の動きを記録する。どのテストも「不具合が起きていること」を確かめているので、
 *       直した後は落ちる。
 * やり方: 片方の要求の書き込み（Theme.findByIdAndUpdate）だけを待たせ、その間にもう片方の要求を終わらせる。
 *         偶然の順序には頼らない。
 */
import type { Express } from "express";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import PipelineConfigChangeLog from "../../models/PipelineConfigChangeLog.js";
import Theme from "../../models/Theme.js";
import {
  DB_STARTUP_TIMEOUT_MS,
  connectTestDb,
  disconnectTestDb,
} from "../db/realMongo.js";
import {
  api,
  clearDb,
  createTheme,
  loginAsFirstAdmin,
  setTestEnv,
} from "./helpers.js";

setTestEnv();
const { default: app } = (await import("../../app.js")) as { default: Express };

beforeAll(connectTestDb, DB_STARTUP_TIMEOUT_MS);
afterAll(disconnectTestDb);
beforeEach(clearDb);
afterEach(() => vi.restoreAllMocks());
// ほかの検査と CPU を分け合うと、ログイン（bcrypt）だけで数秒かかることがある
vi.setConfig({ testTimeout: 60_000 });

/** 外から解ける約束 */
const deferred = () => {
  let resolve: () => void = () => {};
  const promise = new Promise<void>((r) => {
    resolve = r;
  });
  return { promise, resolve };
};

/**
 * 最初の Theme.findByIdAndUpdate だけを、release() を呼ぶまで待たせる
 * @returns reached: 最初の書き込みが待ちに入ったら解ける約束。release: 待ちを解く
 */
const holdFirstThemeWrite = () => {
  const reached = deferred();
  const gate = deferred();
  const original = Theme.findByIdAndUpdate.bind(Theme) as (
    ...args: unknown[]
  ) => PromiseLike<unknown>;
  let calls = 0;
  vi.spyOn(Theme, "findByIdAndUpdate").mockImplementation(((
    ...args: unknown[]
  ) => {
    calls += 1;
    if (calls !== 1) return original(...args);
    reached.resolve();
    return gate.promise.then(() => original(...args));
  }) as never);
  return { reached: reached.promise, release: gate.resolve };
};

const put = async (themeId: string, auth: string, body: object) =>
  (await api(app))
    .put(`/api/themes/${themeId}`)
    .set("Authorization", auth)
    .send(body);

const statusOf = async (themeId: string) =>
  (await Theme.findById(themeId).orFail()).status;

describe("テーマの更新が、読んだときの古い状態を書き戻す", () => {
  it("題名だけを直す要求が、同時に届いたアーカイブを取り消し、テーマが参加者にまた見える", async () => {
    const auth = await loginAsFirstAdmin(app);
    const themeId = await createTheme(app, auth);
    await put(themeId, auth, { status: "closed" }).then((res) =>
      expect(res.status).toBe(200)
    );

    const { reached, release } = holdFirstThemeWrite();
    // 要求 1: 題名だけを直す（状態は送らない）。「終了」を読んだところで、書き込みを待たせる
    const titleEdit = put(themeId, auth, { title: "直した題名" });
    await reached;
    // 要求 2: アーカイブにする。こちらは最後まで終わる
    const archive = await put(themeId, auth, { status: "archived" });
    expect(archive.status).toBe(200);
    expect(archive.body.status).toBe("archived");
    expect(await statusOf(themeId)).toBe("archived");
    // アーカイブしたテーマは、参加者には無いものとして返る
    await (await api(app)).get(`/api/themes/${themeId}`).expect(404);

    release();
    expect((await titleEdit).status).toBe(200);

    // 状態を送っていない要求が、アーカイブを「終了」に戻した
    expect(await statusOf(themeId)).toBe("closed");
    // 参加者にまた見える
    await (await api(app)).get(`/api/themes/${themeId}`).expect(200);
  });

  it("題名だけを直す要求が、同時に届いた公開を取り消す（公開 → 準備中は、順に行えば 400 で断られる遷移）", async () => {
    const auth = await loginAsFirstAdmin(app);
    const themeId = await createTheme(app, auth, { status: "draft" });

    const { reached, release } = holdFirstThemeWrite();
    const titleEdit = put(themeId, auth, { title: "直した題名" });
    await reached;
    const publish = await put(themeId, auth, { status: "active" });
    expect(publish.status).toBe(200);
    expect(await statusOf(themeId)).toBe("active");

    release();
    expect((await titleEdit).status).toBe(200);
    expect(await statusOf(themeId)).toBe("draft");

    // 同じことを順に行うと断られる
    await put(themeId, auth, { status: "active" });
    const backToDraft = await put(themeId, auth, { status: "draft" });
    expect(backToDraft.status).toBe(400);
  });

  it("題名だけを直す要求が、同時に届いた終了を取り消し、参加者の書き込みがまた通る", async () => {
    const auth = await loginAsFirstAdmin(app);
    const themeId = await createTheme(app, auth);

    const { reached, release } = holdFirstThemeWrite();
    const titleEdit = put(themeId, auth, { title: "直した題名" });
    await reached;
    const close = await put(themeId, auth, { status: "closed" });
    expect(close.status).toBe(200);
    expect(close.body.status).toBe("closed");

    release();
    expect((await titleEdit).status).toBe(200);
    expect(await statusOf(themeId)).toBe("active");
  });
});

describe("緊急修正が、同じ段への別の緊急修正を、読んだときの古い値で戻す", () => {
  it("モデルだけの修正が、同時に届いたプロンプトの修正を消し、変更履歴には両方が残る", async () => {
    const auth = await loginAsFirstAdmin(app);
    const themeId = await createTheme(app, auth, {
      pipelineConfig: {
        chat: { model: "openai/gpt-5.4-mini", prompt: "最初の指示" },
      },
    });
    const emergency = async (body: object) =>
      (await api(app))
        .post(`/api/themes/${themeId}/pipeline-config/emergency-update`)
        .set("Authorization", auth)
        .send({ stageId: "chat", ...body });

    const { reached, release } = holdFirstThemeWrite();
    // 要求 1: モデルだけを変える。「最初の指示」を読んだところで、書き込みを待たせる
    const modelOnly = emergency({
      model: "google/gemini-3.1-flash-lite",
      reason: "モデルの提供が終わるため",
    });
    await reached;
    // 要求 2: プロンプトだけを変える。こちらは最後まで終わる
    const promptOnly = await emergency({
      prompt: "個人名を聞かない指示",
      reason: "個人名を聞いていたため",
    });
    expect(promptOnly.status).toBe(200);
    expect(promptOnly.body.pipelineConfig.chat.prompt).toBe(
      "個人名を聞かない指示"
    );

    release();
    expect((await modelOnly).status).toBe(200);

    // 実際の設定: プロンプトの修正が消えている
    const saved = (await Theme.findById(themeId).orFail()).pipelineConfig?.get(
      "chat"
    );
    expect(saved?.model).toBe("google/gemini-3.1-flash-lite");
    expect(saved?.prompt).toBe("最初の指示");

    // 参加者に見せる変更履歴: プロンプトを変えた、と残っている
    const logs = await PipelineConfigChangeLog.find({ themeId }).lean();
    expect(logs).toHaveLength(2);
    expect(logs.map((log) => log.newPrompt)).toContain("個人名を聞かない指示");
  });
});
