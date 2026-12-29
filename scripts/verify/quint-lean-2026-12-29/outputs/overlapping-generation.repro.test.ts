/**
 * 同じ論点の論点まとめの生成が 2 本重なったときの順序の再現
 *
 * 目的: 生成 1 が AI の返事を待つ間に、管理者が意見を非公開にして作り直す（生成 2）。
 *       そのあと、参加者に要約が見えるか（古い材料で作った版が、新しい版を隠さないか）を確かめる。
 * 仕組み: 本物の Express と MongoDB を通す。偽物は AI の返事だけで、返す時刻をテストが決める。
 * 注意: いまの main（20b7e15）の動きを記録するテスト。通る＝不具合を示す。直したら落ちる。
 */
import type { Express } from "express";
import mongoose from "mongoose";
import type { Server } from "socket.io";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

vi.mock("../../services/llmService.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/llmService.js")>()),
  callLLM: vi.fn(),
}));

import ChatThread from "../../models/ChatThread.js";
import DebateAnalysis from "../../models/DebateAnalysis.js";
import Problem from "../../models/Problem.js";
import QuestionLink from "../../models/QuestionLink.js";
import SharpQuestion from "../../models/SharpQuestion.js";
import { callLLM } from "../../services/llmService.js";
import { initSocketService } from "../../services/socketService.js";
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

/** 空の論点まとめ（項目が無いので、番号の検査にかからずに保存される） */
const EMPTY_ANALYSIS = { axes: [], agreementPoints: [], disagreementPoints: [] };

/** 返事を待っている AI の呼び出し（始まった順） */
let replies: Array<(value: object) => void>;
let auth: string;
let themeId: string;
let questionId: string;
let publicId: string;
let secretId: string;

beforeAll(connectTestDb, DB_STARTUP_TIMEOUT_MS);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await clearDb();
  replies = [];
  vi.mocked(callLLM).mockReset();
  vi.mocked(callLLM).mockImplementation(
    (() =>
      new Promise((resolve) => {
        replies.push(resolve);
      })) as unknown as typeof callLLM
  );
  const room = { emit: () => true, except: () => room };
  initSocketService({ to: () => room } as unknown as Server);
  auth = await loginAsFirstAdmin(app);
  themeId = await createTheme(app, auth);
  const threadId = (await ChatThread.create({ userId: "uuid-参加者", themeId }))
    ._id;
  questionId = String(
    (
      await SharpQuestion.create({
        themeId,
        questionText: "どうすれば、駅前を歩きやすくできるだろうか？",
        status: "published",
      })
    )._id
  );
  const createLinkedProblem = async (statement: string) => {
    const problem = await Problem.create({
      statement,
      themeId,
      sourceOriginId: threadId,
      sourceType: "chat",
    });
    await QuestionLink.create({
      questionId,
      linkedItemId: problem._id,
      linkedItemType: "problem",
      linkedItemTypeModel: "Problem",
      linkType: "prompts_question",
      relevanceScore: 0.9,
    });
    return String(problem._id);
  };
  publicId = await createLinkedProblem("駅前の歩道が自転車でふさがっている。");
  secretId = await createLinkedProblem("三丁目の山田さんの店の前がいつも危ない。");
});

/** 管理者が、論点まとめの生成を起動する（本物の API） */
const triggerGeneration = async () => {
  const res = await (await api(app))
    .post(
      `/api/themes/${themeId}/questions/${questionId}/generate-debate-analysis`
    )
    .set("Authorization", auth)
    .send({});
  expect(res.status).toBe(202);
};

/** AI の呼び出しが count 件始まるまで待つ */
const waitForCalls = (count: number) =>
  vi.waitFor(() => expect(replies).toHaveLength(count), { timeout: 4000 });

const waitForVersions = (count: number) =>
  vi.waitFor(
    async () =>
      expect(await DebateAnalysis.countDocuments({ questionId })).toBe(count),
    { timeout: 4000 }
  );

/** 管理者が、個人の名前の入った意見を非公開にする（本物の API） */
const hideSecret = async () => {
  const res = await (await api(app))
    .post(`/api/themes/${themeId}/opinions/problem/${secretId}/hide`)
    .set("Authorization", auth)
    .send({ reason: "personal_info" });
  expect(res.status).toBe(200);
};

/** 参加者が論点のページで受け取るもの */
const readDetails = async () => {
  const res = await (await api(app)).get(
    `/api/themes/${themeId}/questions/${questionId}/details`
  );
  expect(res.status).toBe(200);
  return res.body as {
    debateData: object | null;
    withheldOutputs: { debate: boolean };
  };
};

/** 保存された版を、版の番号の順に、材料にした意見の ID で返す */
const readVersions = async () =>
  (await DebateAnalysis.find({ questionId }).sort({ version: 1 }).lean()).map(
    ({ version, sourceProblemIds }) => ({
      version,
      sources: (sourceProblemIds ?? []).map(String).sort(),
    })
  );

it("【再現】先に始めた生成の返事が後から届くと、非公開にする前の材料の版が最新になり、作り直した要約が参加者に出ないこと", async () => {
  // 生成 1: 2 件とも公開のうちに材料を読み、AI の返事を待つ
  await triggerGeneration();
  await waitForCalls(1);

  // 待っている間に、管理者が 1 件を非公開にして、作り直す（生成 2）
  await hideSecret();
  await triggerGeneration();
  await waitForCalls(2);

  // 生成 2 の返事が先に届く。この時点では、作り直した要約が参加者に見える
  replies[1](EMPTY_ANALYSIS);
  await waitForVersions(1);
  const afterRegeneration = await readDetails();
  expect(afterRegeneration.withheldOutputs.debate).toBe(false);
  expect(afterRegeneration.debateData).not.toBeNull();

  // 生成 1 の返事が後から届く
  replies[0](EMPTY_ANALYSIS);
  await waitForVersions(2);

  // 非公開にする前の材料で作った版が、後の番号（最新）になっている
  expect(await readVersions()).toEqual([
    { version: 1, sources: [publicId] },
    { version: 2, sources: [publicId, secretId].sort() },
  ]);
  // 参加者には、作り直したはずの要約が出ない（漏れは無いが、見えなくなる）
  const details = await readDetails();
  expect(details.withheldOutputs.debate).toBe(true);
  expect(details.debateData).toBeNull();
});

it("【再現】2 本の返事が同時に届くと、片方の生成が一意の索引で失敗し、1 版しか残らないこと（どちらが残るかは保存の届く順で決まる）", async () => {
  await triggerGeneration();
  await waitForCalls(1);
  await hideSecret();
  await triggerGeneration();
  await waitForCalls(2);

  // 2 本とも「最新の版は無い」と読み、版 1 で保存しようとする。2 本目は一意の索引で失敗する
  replies[0](EMPTY_ANALYSIS);
  replies[1](EMPTY_ANALYSIS);
  await waitForVersions(1);
  // 失敗した側の保存が終わるのを待つ
  await new Promise((resolve) => setTimeout(resolve, 500));

  // 2 回起動したのに、保存されたのは 1 版だけ（もう 1 本は E11000 でログに出るだけ）
  const versions = await readVersions();
  expect(versions).toHaveLength(1);
  // どちらが残るかは決まらない。古い材料の側が残れば、参加者に要約は出ない（このテストでは決め打ちしない）
  const keptOldMaterials = versions[0].sources.includes(secretId);
  const details = await readDetails();
  expect(details.withheldOutputs.debate).toBe(keptOldMaterials);
  console.info(
    `audit-f2a: 同時に届いたとき残った版の材料は ${keptOldMaterials ? "非公開にする前（古い）" : "非公開にした後（新しい）"}`
  );
  // 型のための参照（未使用の import を残さない）
  expect(mongoose.Types.ObjectId.isValid(questionId)).toBe(true);
});
