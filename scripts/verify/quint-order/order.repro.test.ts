/**
 * Quint のモデルで見つかった順序を、本物の API と MongoDB で再現する（直す前の動きを確かめる）
 *
 * AI の返事だけを偽物にし、返す時刻をテストから決める。
 */
import type { Express } from "express";
import type { Server } from "socket.io";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

vi.mock("../../services/llmService.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/llmService.js")>()),
  callLLM: vi.fn(),
}));

import ChatThread from "../../models/ChatThread.js";
import Problem from "../../models/Problem.js";
import QuestionLink from "../../models/QuestionLink.js";
import SharpQuestion from "../../models/SharpQuestion.js";
import { callLLM } from "../../services/llmService.js";
import { initSocketService } from "../../services/socketService.js";
import { processExtraction } from "../../workers/extractionWorker.js";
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

let auth: string;
let themeId: string;
/** 返事を待っている AI の呼び出し */
let waiting: {
  purpose: string;
  content: string;
  reply: (v: unknown) => void;
}[];

const waitFor = async (purpose: string, count = 1) => {
  await vi.waitFor(
    () =>
      expect(waiting.filter((c) => c.purpose === purpose)).toHaveLength(count),
    { timeout: 4000 }
  );
  return waiting.filter((c) => c.purpose === purpose);
};
const done = (call: (typeof waiting)[number]) => {
  waiting = waiting.filter((c) => c !== call);
};

beforeAll(connectTestDb, DB_STARTUP_TIMEOUT_MS);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await clearDb();
  waiting = [];
  vi.restoreAllMocks();
  vi.mocked(callLLM).mockImplementation(
    (messages, _json, _model, options) =>
      new Promise((resolve) => {
        waiting.push({
          purpose: String(options?.purpose),
          content: JSON.stringify(messages),
          reply: resolve as (v: unknown) => void,
        });
      }) as ReturnType<typeof callLLM>
  );
  const room = { emit: () => true, except: () => room };
  initSocketService({ to: () => room } as unknown as Server);
  auth = await loginAsFirstAdmin(app);
  themeId = await createTheme(app, auth);
});

const STATEMENT = "駅前の田中さんの店の前は、自転車で歩けない。";

/** 本物の AI の代わり。「最新の発言」の欄だけを見る。「抽出済み」として渡された意見は、もう一度抽出しない */
const extractOnce = (content: string) => ({
  additions:
    content.includes(STATEMENT) ||
    !content.split("Latest User Message:")[1].split("---")[1].includes("歩けない")
      ? []
      : [{ type: "problem", statement: STATEMENT }],
  updates: [],
});

const post = async (path: string, body: object = {}) =>
  (await api(app))
    .post(`/api/themes/${themeId}${path}`)
    .set("Authorization", auth)
    .send(body);

/** 発言を送り、AI の返事まで済ませる */
const say = async (message: string) => {
  const sent = post("/chat/messages", { userId: "uuid-佐藤", message }).then(
    (res) => res.status
  );
  const [chat] = await waitFor("chat");
  done(chat);
  chat.reply("なるほど。");
  expect(await sent).toBe(200);
};

it.each([
  ["1 回目の抽出が終わってから次の発言をすると、意見は 1 つ", false, 1],
  ["1 回目の抽出の途中で言い直すと、同じ意見が 2 つできる", true, 2],
])("%s", async (_name, overlapping, expected) => {
  await say("田中さんの店の前、自転車で歩けないんです");
  const [first] = await waitFor("extraction_chat");
  const finishFirst = async () => {
    done(first);
    first.reply(extractOnce(first.content));
    await vi.waitFor(async () =>
      expect(
        (await ChatThread.findOne().orFail()).extractedProblemIds
      ).toHaveLength(1)
    );
  };
  if (!overlapping) await finishFirst();
  await say("本当に歩けないんですよ");
  const second = (
    await waitFor("extraction_chat", overlapping ? 2 : 1)
  ).at(-1);
  if (!second) throw new Error("2 回目の抽出が始まらない");
  if (overlapping) await finishFirst();
  second.reply(extractOnce(second.content));
  await new Promise((r) => setTimeout(r, 300));

  const problems = await Problem.find();
  expect(problems).toHaveLength(expected);

  // 管理者が、見つけた 1 つを非公開にする
  const res = await post(`/opinions/problem/${problems[0]._id}/hide`, {
    reason: "personal_info",
  });
  expect(res.status).toBe(200);
  // 管理者への知らせに、もう 1 つの意見は出てこない
  if (overlapping)
    expect(JSON.stringify(res.body)).not.toContain(String(problems[1]._id));
  const page = await (await api(app)).get(`/api/themes/${themeId}/detail`);
  expect(page.status).toBe(200);
  expect(JSON.stringify(page.body).includes(STATEMENT)).toBe(overlapping);
});

it("結び付けの途中で文を直すと、古い文での判定が残る", async () => {
  await SharpQuestion.create({
    themeId,
    questionText: "駐輪場をどうするか？",
    status: "published",
  });
  const thread = await ChatThread.create({
    themeId,
    userId: "uuid-佐藤",
    messages: [{ role: "user", content: "x" }],
  });
  const extract = async (response: (content: string) => unknown) => {
    const job = processExtraction({
      data: { sourceType: "chat", sourceOriginId: String(thread._id) },
    });
    const [call] = await waitFor("extraction_chat");
    done(call);
    call.reply(response(call.content));
    await job;
  };
  await extract(() => ({
    additions: [{ type: "problem", statement: "直す前の文" }],
  }));
  const [old] = await waitFor("linking");
  const id = String((await Problem.findOne().orFail())._id);
  await extract(() => ({
    updates: [{ id, type: "problem", statement: "直した後の文" }],
  }));
  const [, fresh] = await waitFor("linking", 2);
  expect(old.content).toContain("直す前の文");
  expect(fresh.content).toContain("直した後の文");
  const judge = (rationale: string, relevanceScore: number) => ({
    is_relevant: true,
    link_type: "prompts_question",
    rationale,
    relevanceScore,
  });
  fresh.reply(judge("新しい文での判定", 0.2));
  await vi.waitFor(async () => expect(await QuestionLink.countDocuments()).toBe(1));
  old.reply(judge("古い文での判定", 0.95));
  await new Promise((r) => setTimeout(r, 300));
  const link = await QuestionLink.findOne().orFail();
  expect((await Problem.findOne().orFail()).statement).toBe("直した後の文");
  expect([link.rationale, link.relevanceScore]).toEqual(["古い文での判定", 0.95]);
});

it("下書きの削除が途中で止まった後、同じ論点を作り直すと、成功するのに公開できない", async () => {
  await Problem.create({
    themeId,
    statement: "課題",
    sourceOriginId: "507f1f77bcf86cd799439011",
    sourceType: "chat",
  });
  const generate = async (question: string) => {
    const sent = post("/generate-questions").then((r) => r);
    const [call] = await waitFor("question_generation");
    done(call);
    call.reply({ questions: [{ question, tagLine: "", tags: [] }] });
    return sent;
  };
  const statusOf = (r: { status: number; body: unknown }) => r.status;
  expect(statusOf(await generate("論点A？"))).toBeLessThan(300);
  // 作り直しで論点 A を消す途中に、DB の操作が 1 回失敗する
  vi.spyOn(QuestionLink, "deleteMany").mockImplementationOnce(() => {
    throw new Error("DB の接続が切れた");
  });
  expect(statusOf(await generate("論点B？"))).toBe(500);
  // もう一度作り直すと、AI が論点 A と同じ文を返した
  const again = await generate("論点A？");
  console.log("REPRO", again.status, JSON.stringify(again.body));
  expect(again.status).toBeLessThan(300);

  const a = await SharpQuestion.findOne({ questionText: "論点A？" }).orFail();
  expect(a.status).toBe("draft");
  const one = await post(`/questions/${a._id}/publish`);
  const all = await post("/questions/drafts/publish", { mode: "add" });
  console.log("REPRO", one.status, JSON.stringify(one.body), all.status, JSON.stringify(all.body));
  expect(one.status).toBe(409);
  expect((await SharpQuestion.findById(a._id).orFail()).status).toBe("draft");
});
