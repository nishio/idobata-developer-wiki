/**
 * 重要論点の個数と形（Issue 397・50）、意見との結び付けの、プロンプトの変更の前後の比較
 * 使い方は README.md。新しく起動した検証用の MongoDB につなぎ、本番と同じコードで LLM を呼ぶ。
 */
import { recorder, replaced, useOldPrompt } from "./questionCountFetch.js";
import "openai/shims/web";

import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import mongoose from "mongoose";
import { Server } from "socket.io";
import {
  PIPELINE_STAGES,
  getPipelineStageById,
} from "../../constants/pipelineStages.js";
import Problem from "../../models/Problem.js";
import SharpQuestion from "../../models/SharpQuestion.js";
import SystemConfig from "../../models/SystemConfig.js";
import Theme from "../../models/Theme.js";
import { encrypt } from "../../services/encryptionService.js";
import { initSocketService } from "../../services/socketService.js";
import { generateSharpQuestions } from "../../workers/questionGenerator.js";
import { transitDataset as data } from "./dataset/transitDataset.js";
import { BLOCKED_MODEL } from "./llmCallRecorder.js";
import { checkGeneratedQuestions } from "./metrics.js";
import { runStage } from "./stageRunners.js";

const say = (text: string) => process.stdout.write(`${text}\n`);
const REPEAT = 3;
const NIGHT_BUS = [
  "最終バスが18時10分に出るため、部活が終わった高校生が帰りのバスに乗れない。",
  "残業すると帰りのバスがもう無く、毎回タクシーで帰っている。",
  "夜のバスが無いので、駅前の店で夕食をとると家に帰れない。",
];
const CASES: Record<string, string[]> = {
  課題1件: NIGHT_BUS.slice(0, 1),
  "話題1つ（3件）": NIGHT_BUS,
  "話題2つ・偏り（8件）": [
    ...NIGHT_BUS,
    "塾が終わる21時にはバスが無く、親が毎日迎えに行っている。",
    "夜勤に出る時間のバスが無く、車を持たない人は夜勤の仕事を選べない。",
    "夜の会合に出たくても、帰りのバスが無いので高齢者は参加をあきらめている。",
    "ネットの時刻表が改正前のままで、来ないバスを待ってしまった。",
    "バス停の時刻表の字が小さく、目の悪い人には読めない。",
  ],
  評価用データの全部: data.statements
    .filter((s) => s.type === "problem")
    .map((s) => s.statement),
};

/** 課題を入れたテーマを作り、本番と同じ処理で論点を作る */
async function generate(problems: string[]) {
  const theme = await Theme.create({
    title: `${data.theme.title} ${randomBytes(4).toString("hex")}`,
    description: data.theme.description,
    pipelineConfig: Object.fromEntries(
      PIPELINE_STAGES.map((s) => [
        s.id,
        {
          model: s.id === "question_generation" ? s.defaultModel : BLOCKED_MODEL,
        },
      ])
    ),
  });
  for (const statement of problems) {
    await Problem.create({
      statement,
      themeId: theme._id,
      sourceType: "model_eval_fixture",
      sourceOriginId: theme._id,
      version: 1,
    });
  }
  await generateSharpQuestions(String(theme._id));
  const saved = await SharpQuestion.find({ themeId: theme._id }).lean();
  const questions = saved.map((q) => ({
    question: q.questionText,
    tagLine: q.tagLine ?? "",
    tags: q.tags ?? [],
  }));
  return { questions, ...checkGeneratedQuestions(questions) };
}

async function questions(isOld: boolean) {
  const runs = Object.entries(CASES).flatMap(([name, problems]) =>
    Array.from({ length: REPEAT }, () => ({ name, problems }))
  );
  return Promise.all(
    runs.map(({ name, problems }) =>
      useOldPrompt.run(isOld, () =>
        generate(problems).then(
          (r) => ({ name, problems: problems.length, ...r }),
          (e: unknown) => ({ name, error: String(e) })
        )
      )
    )
  );
}

/** 結び付けを LINKING_REPEAT 回ずつ判定する。テーマの題名は重複できないので、回ごとに変える */
const LINKING_REPEAT = 2;
const linking = (isOld: boolean) =>
  Promise.all(
    Array.from({ length: LINKING_REPEAT }, (_, i) =>
      useOldPrompt.run(isOld, () =>
        runStage(
          {
            ...data,
            theme: {
              ...data.theme,
              title: `${data.theme.title} ${isOld ? "前" : "後"}${i + 1}`,
            },
          },
          "linking",
          getPipelineStageById("linking")?.defaultModel as string
        )
      )
    )
  );

/** キーが使えるかと、残りの額を確かめる */
async function checkKey(apiKey: string) {
  const res = await fetch("https://openrouter.ai/api/v1/key", {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    throw new Error(`OpenRouter がキーを受け付けません（HTTP ${res.status}）`);
  }
  const { data: info } = (await res.json()) as {
    data: { limit: number | null; limit_remaining: number | null };
  };
  say(
    info.limit === null
      ? "キーは有効（注意: 利用額の上限が付いていません）"
      : `キーは有効（残り $${info.limit_remaining}）`
  );
}

async function main() {
  const fake = process.env.LLM_CHECK_FAKE === "1";
  const apiKey = fake ? "fake" : process.env.OPENROUTER_EVAL_API_KEY;
  if (!apiKey || apiKey.startsWith("op://")) {
    throw new Error("OPENROUTER_EVAL_API_KEY が届いていません");
  }
  if (!fake) await checkKey(apiKey);
  await mongoose.connect(process.env.MONGODB_URI as string);
  if ((await Theme.countDocuments()) > 0) {
    throw new Error("空の DB ではありません");
  }
  process.env.SYSTEM_CONFIG_ENCRYPTION_KEY = randomBytes(32).toString("base64");
  const { encrypted, iv, tag } = encrypt(apiKey);
  await SystemConfig.create({
    openrouterApiKey: encrypted,
    openrouterApiKeyIv: iv,
    openrouterApiKeyTag: tag,
  });
  initSocketService(new Server());

  const errors: string[] = [];
  console.log = console.info = console.warn = () => {};
  console.error = (...args: unknown[]) => {
    const text = args.map(String).join(" ");
    // わざと止めたステージのエラーは残さない
    if (!text.includes("検証対象外のステージ")) errors.push(text.slice(0, 400));
  };

  const results: Record<string, unknown> = {};
  let startedAt = Date.now();
  const seconds = () => Math.round((Date.now() - startedAt) / 1000);
  /** 前のプロンプトに替えた回数が、前の側の呼び出しの数と合うかを確かめる */
  const checkReplaced = (expected: number) => {
    if (replaced.count !== expected) {
      throw new Error(
        `前のプロンプトに替えた回数が合わない: ${replaced.count}/${expected}`
      );
    }
    replaced.count = 0;
  };
  if (process.env.LLM_CHECK_ONLY !== "linking") {
    const [before, after] = await Promise.all([
      questions(true),
      questions(false),
    ]);
    results.questions = { before, after };
    say(`1 論点の生成: ${seconds()}秒`);
    checkReplaced(before.length);
  }
  startedAt = Date.now();
  const [lBefore, lAfter] = await Promise.all([linking(true), linking(false)]);
  results.linking = { before: lBefore, after: lAfter };
  say(`2 意見との結び付け: ${seconds()}秒`);
  // 論点 × 意見の数だけ呼ぶ
  checkReplaced(
    data.questions.length * data.statements.length * LINKING_REPEAT
  );

  const calls = recorder.records;
  const cost = calls.reduce((sum, r) => sum + (r.costUsd ?? 0), 0);
  const count = (status: string) =>
    calls.filter((r) => r.status === status).length;
  results.calls = {
    ok: count("ok"),
    failed: count("error"),
    blocked: count("blocked"),
    costUsd: cost,
  };
  results.errors = errors;
  const text = JSON.stringify(results, null, 2);
  if (!fake && text.includes(apiKey)) {
    throw new Error("結果にキーが混ざったので、保存しませんでした");
  }
  writeFileSync(process.env.OUT as string, text);
  say(
    `終わり: LLM の呼び出し ${count("ok")} 件（失敗 ${count("error")}）、費用 $${cost.toFixed(3)}`
  );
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
