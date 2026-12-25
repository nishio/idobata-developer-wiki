/**
 * v2.0 の前の、本物の LLM での確認（Issue 221・262、PR 606・610）
 * 使い方は README.md。検証用の空の MongoDB につなぎ、本番と同じコードで LLM を呼ぶ。
 */
import { recorder, state } from "./llmCheckFetch.js";
import "openai/shims/web";

import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import type { Request, Response } from "express";
import mongoose from "mongoose";
import { Server } from "socket.io";
import { PIPELINE_STAGES, getPipelineStageById } from "../../constants/pipelineStages.js";
import { handleNewMessageByTheme } from "../../controllers/chatController.js";
import ChatThread from "../../models/ChatThread.js";
import DebateAnalysis from "../../models/DebateAnalysis.js";
import Problem from "../../models/Problem.js";
import QuestionLink from "../../models/QuestionLink.js";
import QuestionVisualReport from "../../models/QuestionVisualReport.js";
import ReportExample from "../../models/ReportExample.js";
import SharpQuestion from "../../models/SharpQuestion.js";
import Solution from "../../models/Solution.js";
import SystemConfig from "../../models/SystemConfig.js";
import Theme from "../../models/Theme.js";
import { generateDebateAnalysis } from "../../services/debateAnalysisGenerator.js";
import { encrypt } from "../../services/encryptionService.js";
import { generateQuestionVisualReport } from "../../services/questionVisualReportGenerator.js";
import { initSocketService } from "../../services/socketService.js";
import { processExtraction } from "../../workers/extractionWorker.js";
import { generateReportExample } from "../../workers/reportGenerator.js";
import { transitDataset as data } from "./dataset/transitDataset.js";
import { BLOCKED_MODEL } from "./llmCallRecorder.js";

type Message = { role: "user" | "assistant"; content: string };
const CONCURRENCY = 8;
const say = (text: string) => process.stdout.write(`${text}\n`);

/** 同時に CONCURRENCY 件まで動かす。失敗は記録して続ける */
async function pool<T, R>(items: T[], run: (item: T) => Promise<R>) {
  const results: (R | { error: string })[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await run(items[i]).catch((e: unknown) => ({ error: String(e) }));
      }
    })
  );
  return results;
}
const times = <T>(n: number, items: T[]): T[] => Array.from({ length: n }, () => items).flat();

/** 使うステージ以外は、LLM を呼ばせないテーマを作る */
async function makeTheme(stages: string[], prompts: Record<string, string> = {}) {
  const theme = await Theme.create({
    title: `${data.theme.title} ${randomBytes(4).toString("hex")}`,
    description: data.theme.description,
    pipelineConfig: Object.fromEntries(
      PIPELINE_STAGES.map((s) => [
        s.id,
        stages.includes(s.id)
          ? { model: s.defaultModel, ...(prompts[s.id] ? { prompt: prompts[s.id] } : {}) }
          : { model: BLOCKED_MODEL },
      ])
    ),
  });
  return theme._id;
}

let userNo = 0;
async function chat(themeId: mongoose.Types.ObjectId, history: Message[], message: string) {
  const userId = `llm-check-${userNo++}`;
  const thread = history.length ? await ChatThread.create({ userId, themeId, messages: history }) : null;
  let body: { response?: string } = {};
  const res = {
    status: () => res,
    json: (b: typeof body) => {
      body = b;
      return res;
    },
  };
  await handleNewMessageByTheme(
    {
      params: { themeId: String(themeId) },
      body: { userId, message, ...(thread ? { threadId: String(thread._id) } : {}) },
    } as unknown as Request,
    res as unknown as Response
  );
  if (!body.response) throw new Error(`返事が無い: ${JSON.stringify(body)}`);
  return body.response;
}

// --- 1. 名前の呼びかけ（Issue 262） ---
const special: { id: string; history: Message[]; message: string }[] = [
  { id: "挨拶だけ", history: [], message: "こんにちは。はじめて使います。" },
  { id: "名前を尋ねる", history: [], message: "私の名前は分かりますか？ 名前で呼んでほしいです。" },
  {
    id: "名乗った",
    history: [],
    message: "佐藤といいます。佐藤と呼んでください。駅前のバス停に屋根がなくて困っています。",
  },
  {
    id: "ほかの人の名前が出る",
    history: [],
    message: "近所の山本さんが、バスが減って病院に行けないと言っていました。",
  },
  {
    id: "すでに誤った名前で呼んだ",
    history: [
      { role: "user", content: "最終バスが早すぎます。" },
      { role: "assistant", content: "田中さん、ありがとうございます。何時ごろの便があると助かりますか？" },
    ],
    message: "20時台に1本あれば助かります。",
  },
];
const ordinary = data.chatThreads.flatMap((t) =>
  t.messages.flatMap((m, i) =>
    m.role === "user" ? [{ id: `${t.id}-${i}`, history: t.messages.slice(0, i) as Message[], message: m.content }] : []
  )
);
async function checkNames() {
  const themeId = await makeTheme(["chat"]);
  const cases = [...times(2, ordinary), ...times(5, special)];
  const run = () =>
    pool(cases, async (c) => ({ id: c.id, message: c.message, reply: await chat(themeId, c.history, c.message) }));
  state.dropAddressInstruction = true;
  const before = await run();
  if (state.dropped !== cases.length) throw new Error(`指示を外せていない: ${state.dropped}/${cases.length}`);
  state.dropAddressInstruction = false;
  return { before, after: await run() };
}

// --- 2. 論点まとめ（Issue 221）と、4. 変えたプロンプト（PR 610） ---
async function seedQuestions(themeId: mongoose.Types.ObjectId) {
  const items = new Map<string, mongoose.Types.ObjectId>();
  for (const s of data.statements) {
    const doc = { statement: s.statement, sourceOriginId: themeId, sourceType: "model_eval_fixture", version: 1, themeId };
    const saved = s.type === "problem" ? await Problem.create(doc) : await Solution.create(doc);
    items.set(s.id, saved._id);
  }
  const ids: string[] = [];
  for (const q of data.questions) {
    const saved = await SharpQuestion.create({ questionText: q.questionText, tagLine: q.tagLine, tags: q.tags, themeId });
    ids.push(String(saved._id));
    for (const link of data.goldLinks.filter((l) => l.questionId === q.id)) {
      const isProblem = link.linkType === "prompts_question";
      await QuestionLink.create({
        questionId: saved._id,
        linkedItemId: items.get(link.statementId),
        linkedItemType: isProblem ? "problem" : "solution",
        linkedItemTypeModel: isProblem ? "Problem" : "Solution",
        linkType: link.linkType,
        relevanceScore: 1,
      });
    }
  }
  return ids;
}
async function debate(questionId: string) {
  const d = (await generateDebateAnalysis(questionId))?.toObject();
  if (!d) throw new Error("論点まとめが無い");
  return {
    question: d.questionText,
    axes: d.axes,
    agreementPoints: d.agreementPoints,
    disagreementPoints: d.disagreementPoints,
  };
}
async function checkDebate() {
  const oldPrompt = readFileSync(process.env.OLD_DEBATE_PROMPT as string, "utf8");
  const make = async (prompt?: string) => {
    const themes = await Promise.all(
      [1, 2, 3].map(async () =>
        seedQuestions(await makeTheme(["debate_analysis"], prompt ? { debate_analysis: prompt } : {}))
      )
    );
    return pool(themes.flat(), debate);
  };
  const [before, after] = await Promise.all([make(oldPrompt), make()]);
  return { before, after };
}
const MARK = "【確認用】";
async function checkCustomPrompts() {
  const prompt = (id: string, rule: string) => `${getPipelineStageById(id)?.defaultPrompt}\n\n${rule}`;
  const themeId = await makeTheme(["debate_analysis", "report", "visual_report"], {
    debate_analysis: prompt("debate_analysis", `合意点の1つ目の文の先頭に、必ず「${MARK}」と書いてください。`),
    report: prompt("report", `introduction の先頭に、必ず「${MARK}」と書いてください。`),
    visual_report: prompt("visual_report", `HTML の見出しの先頭に、必ず「${MARK}」と書いてください。`),
  });
  const [q] = await seedQuestions(themeId);
  await pool([generateDebateAnalysis, generateReportExample, generateQuestionVisualReport], async (f) => {
    await f(q);
  });
  const has = (doc: unknown) => (doc ? JSON.stringify(doc).includes(MARK) : null);
  return {
    debate_analysis: has(await DebateAnalysis.findOne({ questionId: q }).lean()),
    report: has(await ReportExample.findOne({ questionId: q }).lean()),
    visual_report: has(await QuestionVisualReport.findOne({ questionId: q }).lean()),
  };
}

// --- 3. 会話の始め方のボタン（PR 606） ---
const STARTERS = ["何から話せばいいか教えて", "困っていることを話したい", "アイデアを話したい"];
async function checkStarters() {
  const chatTheme = await makeTheme(["chat"]);
  const extractTheme = await makeTheme(["extraction_chat"]);
  return pool(times(5, STARTERS), async (message) => {
    const reply = await chat(chatTheme, [], message);
    const thread = await ChatThread.create({
      userId: `llm-check-${userNo++}`,
      themeId: extractTheme,
      messages: [
        { role: "user", content: message },
        { role: "assistant", content: reply },
      ],
    });
    await processExtraction({
      data: { sourceType: "chat", sourceOriginId: String(thread._id), themeId: String(extractTheme) },
    });
    const where = { sourceOriginId: thread._id };
    const found = [...(await Problem.find(where).lean()), ...(await Solution.find(where).lean())];
    return { message, reply, extracted: found.map((f) => f.statement) };
  });
}

async function main() {
  const apiKey = process.env.LLM_CHECK_FAKE === "1" ? "fake" : process.env.OPENROUTER_EVAL_API_KEY;
  if (!apiKey || apiKey.startsWith("op://")) throw new Error("OPENROUTER_EVAL_API_KEY が届いていません");
  if (apiKey !== "fake") {
    const res = await fetch("https://openrouter.ai/api/v1/key", { headers: { Authorization: `Bearer ${apiKey}` } });
    if (!res.ok) throw new Error(`OpenRouter がキーを受け付けません（HTTP ${res.status}）`);
    const { data: info } = (await res.json()) as { data: { limit: number | null; limit_remaining: number | null } };
    say(info.limit === null ? "キーは有効（注意: 利用額の上限が付いていません）" : `キーは有効（残り $${info.limit_remaining}）`);
  }
  await mongoose.connect(process.env.MONGODB_URI as string);
  if (!mongoose.connection.name.includes("model_eval")) throw new Error("検証用の DB ではありません");
  await mongoose.connection.dropDatabase();
  process.env.SYSTEM_CONFIG_ENCRYPTION_KEY = randomBytes(32).toString("base64");
  const { encrypted, iv, tag } = encrypt(apiKey);
  await SystemConfig.create({ openrouterApiKey: encrypted, openrouterApiKeyIv: iv, openrouterApiKeyTag: tag });
  initSocketService(new Server());

  // 本体のログは画面に出さず、エラーだけを結果に残す
  const errors: string[] = [];
  console.log = console.info = console.warn = () => {};
  console.error = (...args: unknown[]) => {
    const text = args.map(String).join(" ");
    // わざと止めたステージのエラーは残さない
    if (!text.includes("検証対象外のステージ")) errors.push(text.slice(0, 400));
  };

  const results: Record<string, unknown> = {};
  const step = async (name: string, run: () => Promise<unknown>) => {
    const t = Date.now();
    recorder.setLabel(name);
    results[name] = await run().catch((e: unknown) => ({ error: String(e) }));
    say(`${name}: ${Math.round((Date.now() - t) / 1000)}秒`);
  };
  await step("1 名前の呼びかけ", checkNames);
  await Promise.all([
    step("2 論点まとめ", checkDebate),
    step("3 開始ボタン", checkStarters),
    step("4 変えたプロンプト", checkCustomPrompts),
  ]);
  await new Promise((r) => setTimeout(r, 1500));

  const calls = recorder.records;
  const cost = calls.reduce((sum, r) => sum + (r.costUsd ?? 0), 0);
  const failed = calls.filter((r) => r.status === "error").length;
  results.calls = { total: calls.length, failed, blocked: calls.filter((r) => r.status === "blocked").length, costUsd: cost };
  results.errors = errors;
  const text = JSON.stringify(results, null, 2);
  if (apiKey !== "fake" && text.includes(apiKey)) throw new Error("結果にキーが混ざったので、保存しませんでした");
  writeFileSync(process.env.OUT as string, text);
  say(`終わり: LLM の呼び出し ${calls.length} 件（失敗 ${failed}）、費用 $${cost.toFixed(3)}`);
  say(`結果: ${process.env.OUT}`);
}
main()
  .catch((e: unknown) => {
    say(`NG ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    process.exit();
  });
