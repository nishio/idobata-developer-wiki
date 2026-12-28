/**
 * 意見（課題・解決策）を非公開にする操作の結合テスト（Issue #512）
 *
 * 目的: 非公開にした意見の文と ID、その意見から作ったものが、参加者に届く応答・通知と AI への入力の
 *       どこにも含まれないことを、本物の Express（app.ts）と MongoDB で確かめる。
 * 内容:
 *   - 参加者向けの API の応答の全体に、文も ID も含まれない。件数と理由の区分だけを返す
 *   - 非公開の意見から作ったものを、作り直すまで返さない。元に戻すと、非公開にする前と同じ応答になる
 *   - チャット・重要論点・レポート類・結び付け・埋め込みの AI への入力に含まれない
 *   - 抽出では「抽出済みの意見」に残り、更新されても非公開のままで、参加者に通知しない
 *   - 操作できるのは管理者だけ。書き出して取り込んだ先でも非公開のままにする
 * 前提: LLM・python-service の呼び出しと、チャットの後の抽出だけを差し替える。Socket.IO は、送った内容を記録する偽物にする。
 */
import type { Express } from "express";
import mongoose from "mongoose";
import type { Server } from "socket.io";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

vi.mock("../../services/llmService.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../services/llmService.js")>()),
  callLLM: vi.fn(),
}));
vi.mock("../../workers/extractionWorker.js", () => ({
  processExtraction: vi.fn(async () => undefined),
}));
vi.mock(
  "../../services/embedding/embeddingService.js",
  async (importOriginal) => ({
    ...(await importOriginal<
      typeof import("../../services/embedding/embeddingService.js")
    >()),
    clusterProblems: vi.fn(),
    clusterVectors: vi.fn(),
    generateEmbeddings: vi.fn(),
    generateTransientEmbedding: vi.fn(async () => [0]),
    searchVectors: vi.fn(),
  })
);

import type { OpinionHidingReason } from "../../constants/opinionVisibility.js";
import ChatThread from "../../models/ChatThread.js";
import DebateAnalysis from "../../models/DebateAnalysis.js";
import Like from "../../models/Like.js";
import OtherOpinions from "../../models/OtherOpinions.js";
import Problem from "../../models/Problem.js";
import QuestionLink from "../../models/QuestionLink.js";
import QuestionVisualReport from "../../models/QuestionVisualReport.js";
import ReportExample from "../../models/ReportExample.js";
import SharpQuestion from "../../models/SharpQuestion.js";
import Solution from "../../models/Solution.js";
import Theme from "../../models/Theme.js";
import User from "../../models/User.js";
import {
  clusterProblems,
  clusterVectors,
  generateEmbeddings,
  searchVectors,
} from "../../services/embedding/embeddingService.js";
import { callLLM } from "../../services/llmService.js";
import { initSocketService } from "../../services/socketService.js";
import { generateDebateAnalysisTask } from "../../workers/debateAnalysisGenerator.js";
import {
  linkItemToQuestions,
  linkQuestionToAllItems,
} from "../../workers/linkingWorker.js";
import { generateOtherOpinions } from "../../workers/otherOpinionsGenerator.js";
import { generateOtherOpinions as generateV200 } from "../../workers/otherOpinionsGeneratorV200.js";
import { generateSharpQuestions } from "../../workers/questionGenerator.js";
import { generateReportExample } from "../../workers/reportGenerator.js";
import { generateVisualReport } from "../../workers/visualReportGenerator.js";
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
const { processExtraction } = await vi.importActual<
  typeof import("../../workers/extractionWorker.js")
>("../../workers/extractionWorker.js");

type OpinionType = "problem" | "solution";

const AUTHOR = "uuid-意見を書いた佐藤さんの端末";
const READER = "uuid-読むだけの鈴木さんの端末";
/** 非公開にする内容。意見と、意見から作ったもののすべてに入れておき、応答に含まれないことを確かめる */
const SECRET = "山田太郎さんの病歴";
const OPEN_PROBLEM = "日陰が少ないと感じる。";
const OPEN_SOLUTION = "広場に木を植える。";

let auth: string;
let themeId: string;
let questionId: string;
let threadId: string;
/** ほかの参加者のスレッド。非公開にしない意見は、既定ではここから抽出したものとする */
let otherThreadId: mongoose.Types.ObjectId;
/** 非公開にする課題・解決策（論点に紐付いている）と、「その他の意見」の材料の課題 */
let secretIds: Record<OpinionType, string>;
let uncoveredProblemId: string;

/** Socket.IO で送った内容の記録 */
const emitted: { room: string; event: string; data: unknown }[] = [];
const createFakeIo = () => ({
  to: (room: string) => {
    const target = {
      except: () => target,
      emit: (event: string, data: unknown) => {
        // 本物の Socket.IO と同じく、送る時点で JSON にする
        emitted.push({ room, event, data: JSON.parse(JSON.stringify(data)) });
      },
    };
    return target;
  },
});

/** LLM の用途ごとの応答 */
let llmResponses: Record<string, (content: string) => unknown>;
const createLlmResponses = (): typeof llmResponses => ({
  chat: () => "AI の返事です。",
  linking: () => ({ is_relevant: false }),
  question_generation: () => ({
    questions: [{ question: "新しい論点は？", tagLine: "見出し", tags: [] }],
  }),
  cluster_stance: (content) => ({
    proposal: "",
    labels: [...content.matchAll(/^(\d+)\. （(?:課題|解決策)）/gm)].map(
      (match) => ({
        index: Number(match[1]),
        stance: "neutral",
      })
    ),
  }),
  question_generation_cluster: () => ({
    questions: [
      { clusterId: 0, question: "まとまりの論点は？", tagLine: "", tags: [] },
    ],
  }),
  debate_analysis: () => ({
    axes: [],
    agreementPoints: [],
    disagreementPoints: [{ text: "作り直した対立点", sources: ["P1", "S1"] }],
  }),
  report: () => ({
    introduction: "作り直したレポート",
    issues: [{ title: "題", description: "説明", sources: ["P1"] }],
  }),
  visual_report: () => "<p>作り直した図</p>",
  other_opinions: () => ({ groups: [] }),
});

/** LLM に渡した内容の全文。purpose を渡すと、その用途だけにする */
const llmInput = (purpose?: string): string =>
  JSON.stringify(
    vi
      .mocked(callLLM)
      .mock.calls.filter(
        ([, , , options]) => !purpose || options?.purpose === purpose
      )
      .map(([messages]) => messages)
  );

beforeAll(connectTestDb, DB_STARTUP_TIMEOUT_MS);
afterAll(disconnectTestDb);
beforeEach(async () => {
  await clearDb();
  vi.clearAllMocks();
  emitted.length = 0;
  initSocketService(createFakeIo() as unknown as Server);
  llmResponses = createLlmResponses();
  vi.mocked(callLLM).mockImplementation(
    async (messages, _json, _model, options) => {
      const respond = llmResponses[options?.purpose ?? ""];
      if (!respond) {
        throw new Error(`想定していない用途です: ${options?.purpose}`);
      }
      return respond(
        messages.map(({ content }) => content).join("\n")
      ) as never;
    }
  );
  auth = await loginAsFirstAdmin(app);
  themeId = await createTheme(app, auth);
  await createOpinionsAndOutputs();
});

/** 意見を1件作る。createdMinutesAgo が大きいほど古い */
const createOpinion = async (
  type: OpinionType,
  statement: string,
  {
    relevanceScore,
    createdMinutesAgo = 0,
    sourceOriginId = otherThreadId,
  }: {
    relevanceScore?: number;
    createdMinutesAgo?: number;
    sourceOriginId?: mongoose.Types.ObjectId;
  } = {}
): Promise<string> => {
  const data = {
    statement,
    themeId,
    sourceOriginId,
    sourceType: "chat",
    createdAt: new Date(Date.now() - createdMinutesAgo * 60_000),
  };
  const opinion =
    type === "problem"
      ? await Problem.create(data)
      : await Solution.create(data);
  if (relevanceScore !== undefined) {
    await QuestionLink.create({
      questionId,
      linkedItemId: opinion._id,
      linkedItemType: type,
      linkedItemTypeModel: type === "problem" ? "Problem" : "Solution",
      linkType: type === "problem" ? "prompts_question" : "answers_question",
      relevanceScore,
    });
  }
  return String(opinion._id);
};

/** 公開中の論点に、非公開にする意見・ほかの意見・意見から作ったものを付ける */
const createOpinionsAndOutputs = async () => {
  const ownThreadId = new mongoose.Types.ObjectId();
  // 表示名は、無ければトップページを読むときにランダムに決まるため、先に決めておく
  const otherAuthor = "uuid-ほかの参加者の端末";
  await User.create([
    { userId: AUTHOR, displayName: "佐藤" },
    { userId: otherAuthor, displayName: "高橋" },
  ]);
  const otherThread = await ChatThread.create({
    userId: otherAuthor,
    themeId,
    messages: [{ role: "user", content: "広場が暑い" }],
  });
  otherThreadId = otherThread._id;
  const question = await SharpQuestion.create({
    themeId,
    questionText: "広場をどう使うか？",
    status: "published",
  });
  questionId = String(question._id);
  threadId = String(ownThreadId);
  secretIds = {
    problem: await createOpinion("problem", `${SECRET}（課題）が心配。`, {
      relevanceScore: 0.95,
      sourceOriginId: ownThreadId,
    }),
    solution: await createOpinion("solution", `${SECRET}（解決策）を配る。`, {
      relevanceScore: 0.95,
      sourceOriginId: ownThreadId,
    }),
  };
  await createOpinion("problem", OPEN_PROBLEM, { relevanceScore: 0.9 });
  await createOpinion("solution", OPEN_SOLUTION, { relevanceScore: 0.9 });
  uncoveredProblemId = await createOpinion(
    "problem",
    `${SECRET}（拾われなかった課題）も心配。`
  );
  await SharpQuestion.updateOne(
    { _id: questionId },
    {
      sourceProblemIds: [secretIds.problem],
      clusteringResults: { kmeans: [{ id: secretIds.problem, cluster: 0 }] },
    }
  );
  await Theme.updateOne(
    { _id: themeId },
    { clusteringResults: { kmeans: [{ id: secretIds.problem, cluster: 0 }] } }
  );

  const sources = {
    sourceProblemIds: [secretIds.problem],
    sourceSolutionIds: [secretIds.solution],
  };
  await DebateAnalysis.create({
    questionId,
    questionText: question.questionText,
    axes: [],
    agreementPoints: ["前の版の合意点"],
    disagreementPoints: [],
    version: 1,
  });
  await DebateAnalysis.create({
    questionId,
    questionText: question.questionText,
    axes: [],
    agreementPoints: [`${SECRET}（合意点）`],
    disagreementPoints: [],
    ...sources,
    version: 2,
  });
  await QuestionVisualReport.create({
    questionId,
    questionText: question.questionText,
    overallAnalysis: `<p>${SECRET}（イラストまとめ）</p>`,
    ...sources,
    version: 1,
  });
  // 材料の記録を加える前に作ったレポート（論点に紐付いた意見を材料とみなす）
  await ReportExample.collection.insertOne({
    questionId: question._id,
    introduction: `${SECRET}（市民意見レポート）`,
    issues: [],
    version: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  await OtherOpinions.create({
    themeId,
    groups: [
      {
        summary: `${SECRET}（その他の意見）`,
        problemIds: [uncoveredProblemId],
      },
      { summary: "ベンチへの要望", problemIds: [] },
    ],
    version: 1,
  });
  await ChatThread.create({
    _id: ownThreadId,
    userId: AUTHOR,
    themeId,
    messages: [{ role: "user", content: `${SECRET}が心配です` }],
    extractedProblemIds: [secretIds.problem],
    extractedSolutionIds: [secretIds.solution],
  });
};

/** 管理者として、意見を1件だけ操作する */
const operate = async (
  action: "hide" | "restore",
  type: string,
  opinionId: string,
  body: object = {}
) =>
  (await api(app))
    .post(`/api/themes/${themeId}/opinions/${type}/${opinionId}/${action}`)
    .set("Authorization", auth)
    .send(body);

const hide = async (
  type: OpinionType,
  opinionId: string,
  reason: OpinionHidingReason = "personal_info"
) => {
  const res = await operate("hide", type, opinionId, { reason });
  expect(res.status).toBe(200);
  return res;
};
const restore = async (type: OpinionType, opinionId: string) =>
  expect((await operate("restore", type, opinionId)).status).toBe(200);

/** SECRET を含む意見をすべて非公開にする */
const hideAll = async () => {
  await hide("problem", secretIds.problem, "personal_info");
  await hide("solution", secretIds.solution, "defamation");
  await hide("problem", uncoveredProblemId, "personal_info");
};

/** 意見に関わる、参加者向けの読み取りの API */
const participantPaths = () => ({
  themeList: "/api/themes",
  theme: `/api/themes/${themeId}`,
  themeDetail: `/api/themes/${themeId}/detail`,
  themeTransparency: `/api/themes/${themeId}/transparency`,
  questionList: `/api/themes/${themeId}/questions`,
  questionDetails: `/api/themes/${themeId}/questions/${questionId}/details`,
  visualReport: `/api/themes/${themeId}/questions/${questionId}/visual-report`,
  problems: `/api/themes/${themeId}/problems`,
  solutions: `/api/themes/${themeId}/solutions`,
  topPage: "/api/top-page-data",
  threadByTheme: `/api/themes/${themeId}/chat/thread`,
  threadByQuestion: `/api/themes/${themeId}/chat/thread-by-question`,
});

/** 参加者向けの API を、ログインせずに読む */
const read = async (path: string, userId = READER) =>
  (await api(app)).get(path).query({ userId, questionId });

/** 応答に、SECRET か、SECRET を含む意見の ID を含む API の名前 */
const leakingApis = async (): Promise<string[]> => {
  const markers = [SECRET, uncoveredProblemId, ...Object.values(secretIds)];
  const leaking = [];
  for (const [name, path] of Object.entries(participantPaths())) {
    const res = await read(path);
    if (markers.some((marker) => res.text.includes(marker))) {
      leaking.push(name);
    }
  }
  return leaking;
};

/** 非公開にする前に、SECRET が届く API。ここから届かなくなることを確かめる */
const APIS_SHOWING_OPINIONS = [
  "themeDetail",
  "questionDetails",
  "visualReport",
  "problems",
  "solutions",
  "topPage",
];

const readThemeDetail = async () =>
  (await read(participantPaths().themeDetail)).body;
const readQuestionDetails = async () =>
  (await read(participantPaths().questionDetails)).body;

const send = async (body: object, userId = READER) =>
  (await api(app))
    .post(`/api/themes/${themeId}/chat/messages`)
    .send({ userId, message: "話したい", ...body });


import { writeFileSync } from "node:fs";
describe("監査", () => {
  for (const [name, generate] of [["v2.0.0", generateV200], ["main", generateOtherOpinions]] as const)
  it(`A: ${name} で作った「その他の意見」を、意見を非公開にした後に読む`, async () => {
    const benchId = await createOpinion("problem", "ベンチが足りない。");
    llmResponses.other_opinions = () => ({ groups: [
      { summary: "一つ目の要約", memberIds: [uncoveredProblemId] },
      { summary: `ベンチと${SECRET}の要約`, memberIds: [benchId, uncoveredProblemId] },
    ]});
    await generate(themeId);
    const res = await hide("problem", uncoveredProblemId);
    console.log("RESULT A", name, "stale=", res.body.otherOpinionsStale, "groups=", JSON.stringify((await readThemeDetail()).otherOpinions.groups.map((g: any) => g.summary)));
  });

  it("B: 非公開にした意見に「私もそう思う」と反応した人の、同じ内容の意見", async () => {
    const reader = await ChatThread.create({ userId: READER, themeId, messages: [
      { role: "user", content: "私もそう思う", origin: { type: "problem", id: secretIds.problem, reaction: "agree" } },
      { role: "assistant", content: `${SECRET}が心配なのですね。どんな場面でそう思いましたか？` },
      { role: "user", content: `はい、${SECRET}が心配です。近所でも聞きました` },
    ]});
    llmResponses.extraction_chat = () => ({ additions: [{ type: "problem", statement: `${SECRET}が心配だと感じている。` }], updates: [] });
    await processExtraction({ data: { sourceType: "chat", sourceOriginId: String(reader._id) } } as any);
    await new Promise((r) => setTimeout(r, 300));
    const copy = await Problem.findOne({ sourceOriginId: reader._id }).lean();
    const res = await hide("problem", secretIds.problem);
    const list = (await read(participantPaths().problems)).body;
    console.log("RESULT B origin=", String(copy?.originOpinion?.id) === secretIds.problem, "still public=", list.some((p: any) => p._id === String(copy?._id)), "hide response keys=", Object.keys(res.body).join(), "mentions copy=", JSON.stringify(res.body).includes(String(copy?._id)));
  });

  it("C: 書き出す", async () => {
    await hideAll();
    const res = await (await api(app)).get(`/api/themes/${themeId}/export`).set("Authorization", auth);
    expect(res.status).toBe(200);
    writeFileSync(process.env.AUDIT_EXPORT as string, res.text);
    console.log("RESULT C export", res.body.version, res.body.problems.map((p: any) => p.visibility).join());
  });
});
