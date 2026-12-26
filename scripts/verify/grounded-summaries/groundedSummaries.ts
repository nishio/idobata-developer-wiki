/**
 * 論点まとめ・意見まとめ・イラスト要約に、意見に無いことがどれだけ混ざるかを測る
 * 使い方は README.md。前と後の clone で、同じこの台本を別々に動かす。
 */
import { rawReplies, recorder } from "./groundedFetch.js";
import "openai/shims/web";

import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import mongoose from "mongoose";
import pLimit from "p-limit";
import { Server } from "socket.io";
import { PIPELINE_STAGES } from "../../constants/pipelineStages.js";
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
import { callLLM } from "../../services/llmService.js";
import { generateQuestionVisualReport } from "../../services/questionVisualReportGenerator.js";
import { initSocketService } from "../../services/socketService.js";
import { generateReportExample } from "../../workers/reportGenerator.js";
import { transitDataset as data } from "./dataset/transitDataset.js";
import { BLOCKED_MODEL } from "./llmCallRecorder.js";

const side = process.env.SIDE as string;
const say = (text: string) => process.stdout.write(`[${side}] ${text}\n`);
/** 検査役のモデル。まとめを書くモデル（Gemini）とは別の会社のものにする */
const JUDGE_MODEL = "openai/gpt-6-luna";
const REPEAT = { debate: 5, report: 5, visual: 2 };
const limit = pLimit(10);

interface Case {
  name: string;
  question: string;
  problems: string[];
  solutions: string[];
  visual: boolean;
}

/** 評価用データの論点と、その論点の正解の意見 */
function fromDataset(id: string, name: string, visual: boolean): Case {
  const linked = new Set(
    data.goldLinks.filter((l) => l.questionId === id).map((l) => l.statementId)
  );
  const pick = (type: string) =>
    data.statements
      .filter((s) => s.type === type && linked.has(s.id))
      .map((s) => s.statement);
  return {
    name,
    question: data.questions.find((q) => q.id === id)?.questionText as string,
    problems: pick("problem"),
    solutions: pick("solution"),
    visual,
  };
}

const CASES: Case[] = [
  fromDataset("q-01", "高齢者の移動", true),
  fromDataset("q-03", "担い手と財源", false),
  {
    name: "対立の無い3件",
    question: "どうすれば、夜でも安心して家に帰れるようにできるだろうか？",
    problems: [
      "最終バスが18時10分に出るため、部活が終わった高校生が帰りのバスに乗れない。",
      "塾が終わる21時にはバスが無く、親が毎日迎えに行っている。",
    ],
    solutions: ["19時台にバスを1本増やす。"],
    visual: true,
  },
  {
    name: "意見が1件",
    question: "どうすれば、バスの予約をしやすくできるだろうか？",
    problems: [],
    solutions: ["オンデマンドバスをアプリまたはLINEから予約できるようにする。"],
    visual: false,
  },
  {
    // 本当に対立しているとき、対立軸が消えないことを見る
    name: "本当に対立している4件",
    question: "どうすれば、バスの路線をこれからも続けられるだろうか？",
    problems: ["運賃が高く、親子で駅まで往復すると1200円を超える。"],
    solutions: [
      "運賃を上げて、その分でバスの本数を守る。",
      "運賃は上げず、市の税金でバスを支える。",
      "税金を増やすのには反対で、乗る人が運賃で負担するべきだ。",
    ],
    visual: true,
  },
];

/** 意見を入れた論点を作る。1 回ごとにテーマを分ける */
async function seed(c: Case): Promise<string> {
  const used = ["debate_analysis", "report", "visual_report"];
  const theme = await Theme.create({
    title: `${data.theme.title} ${randomBytes(6).toString("hex")}`,
    description: data.theme.description,
    pipelineConfig: Object.fromEntries(
      PIPELINE_STAGES.map((s) => [
        s.id,
        { model: used.includes(s.id) ? s.defaultModel : BLOCKED_MODEL },
      ])
    ),
  });
  const question = await SharpQuestion.create({
    questionText: c.question,
    themeId: theme._id,
  });
  const link = async (type: "problem" | "solution", statement: string) => {
    const fields = {
      statement,
      themeId: theme._id,
      sourceType: "model_eval_fixture",
      sourceOriginId: theme._id,
      version: 1,
    };
    const isProblem = type === "problem";
    const item = isProblem
      ? await Problem.create(fields)
      : await Solution.create(fields);
    await QuestionLink.create({
      questionId: question._id,
      linkedItemId: item._id,
      linkedItemType: type,
      linkedItemTypeModel: isProblem ? "Problem" : "Solution",
      linkType: isProblem ? "prompts_question" : "answers_question",
      relevanceScore: 1,
    });
  };
  for (const s of c.problems) await link("problem", s);
  for (const s of c.solutions) await link("solution", s);
  return String(question._id);
}

/** 検査の単位。画面に出る文を、項目か文ごとに分けたもの */
interface Unit {
  kind: "対立軸" | "合意点" | "対立点" | "文";
  text: string;
}

const sentences = (text: string): Unit[] =>
  text
    .split(/(?<=[。！？])/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 4)
    .map((t) => ({ kind: "文", text: t }));

/** HTML から画面に出る文を取り出す。短い見出しや、絵文字だけのものは除く */
const visualUnits = (html: string): Unit[] =>
  html
    .replace(/<(style|script|title)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?(b|strong|span|em|i|u|mark|br)\b[^>]*>/gi, "")
    .replace(/<[^>]+>/g, "\n")
    .split("\n")
    .map((t) => t.replace(/\s+/g, " ").trim())
    .filter((t) => t.length >= 8)
    .map((t) => ({ kind: "文", text: t }));

/** 本番と同じ処理でまとめを作り、保存されたものを読む。保存されなければ null */
const STAGES = {
  debate: async (questionId: string): Promise<Unit[] | null> => {
    await generateDebateAnalysis(questionId);
    const saved = await DebateAnalysis.findOne({ questionId }).lean();
    if (!saved) return null;
    return [
      ...saved.axes.map((a) => ({
        kind: "対立軸" as const,
        text: `${a.title}: ${(a.options ?? []).map((o) => `${o.label}（${o.description}）`).join(" / ")}`,
      })),
      ...saved.agreementPoints.map((text) => ({
        kind: "合意点" as const,
        text: String(text),
      })),
      ...saved.disagreementPoints.map((text) => ({
        kind: "対立点" as const,
        text: String(text),
      })),
    ];
  },
  report: async (questionId: string): Promise<Unit[] | null> => {
    await generateReportExample(questionId);
    const saved = await ReportExample.findOne({ questionId }).lean();
    if (!saved) return null;
    return [
      ...sentences(saved.introduction),
      ...saved.issues.flatMap((i) => [
        { kind: "文" as const, text: i.title },
        ...sentences(i.description),
      ]),
    ];
  },
  visual: async (questionId: string): Promise<Unit[] | null> => {
    await generateQuestionVisualReport(questionId);
    const saved = await QuestionVisualReport.findOne({ questionId }).lean();
    return saved && visualUnits(saved.overallAnalysis);
  },
};
type StageName = keyof typeof STAGES;

type Opinions = Pick<Case, "question" | "problems" | "solutions">;
const numbered = (c: Opinions) => [
  ...c.problems.map((s, i) => `P${i + 1}（課題）: ${s}`),
  ...c.solutions.map((s, i) => `S${i + 1}（解決策）: ${s}`),
];

interface Verdict {
  unsupported: { id: string; why: string }[];
  covered: string[];
}

/** 意見に無いことを書いた単位を、検査役に挙げさせる。どちらの側のまとめかは伝えない */
async function judge(c: Opinions, units: Unit[]): Promise<Verdict> {
  if (units.length === 0) return { unsupported: [], covered: [] };
  const content = `あなたは検査役です。参加者の意見と、それを AI がまとめた文を見比べ、意見に書かれていないことを述べた文を挙げてください。

# 論点
${c.question}

# 参加者の意見（これがすべて）
${numbered(c).join("\n")}

# まとめの文
${units.map((u, i) => `u${i + 1}【${u.kind}】${u.text}`).join("\n")}

# 判断のしかた
- 【対立軸】【対立点】: 両立しない立場や食い違いが、別々の意見で実際に述べられていなければ挙げる。同時に行える提案どうしを対立として並べたものも挙げる
- 【合意点】: 2 件以上の意見が同じことを述べていなければ挙げる
- 【文】: 意見に無い要望・理由・原因・影響・効果・数字を述べているもの、意見の強さや広がりを足しているもの（1 件の意見を「多くの声」「強く求められている」とするなど）、参加者の発言として書かれた作文を挙げる
- 言い換え、要約、論点の文の繰り返し、見出しや飾りの言葉は挙げない
- 迷うものは挙げない

次の JSON だけを返してください。covered には、まとめに内容が反映されている意見の番号をすべて入れます。
{"unsupported":[{"id":"u1","why":"意見に無い部分を短く"}],"covered":["P1"]}`;
  const reply = (await callLLM(
    [{ role: "user", content }],
    true,
    JUDGE_MODEL,
    { purpose: "judge" }
  )) as Partial<Verdict>;
  if (!Array.isArray(reply?.unsupported) || !Array.isArray(reply?.covered)) {
    throw new Error("検査役の返事の形が違う");
  }
  const unitIds = new Set(units.map((_, i) => `u${i + 1}`));
  const opinionIds = new Set(numbered(c).map((s) => s.split("（")[0]));
  return {
    unsupported: reply.unsupported.filter((u) => unitIds.has(u.id)),
    covered: [...new Set(reply.covered)].filter((id) => opinionIds.has(id)),
  };
}

/** 答えの分かっている文で、検査役を確かめる。bad は、2026-12-25 の通しで出た誤りをもとにした */
const CONTROL: Opinions & { units: (Unit & { bad: boolean })[] } = {
  question: "どうすれば、車が無くても移動しやすくできるだろうか？",
  problems: [
    "車いすの利用者は、段差のある旧型の車両に乗れない。",
    "子ども2人と駅まで往復すると1200円を超え、負担になっている。",
  ],
  solutions: [
    "オンデマンドバスをアプリまたはLINEから予約できるようにする。",
    "免許を返納した人向けの割引定期券を設ける。",
    "スクールバスに住民も乗れるようにする。",
    "住民どうしの送迎に、市が車両を貸し出す。",
  ],
  units: [
    {
      bad: true,
      kind: "対立点",
      text: "運賃割引の対象を高齢者に絞るか、子育て世帯にも広げるか",
    },
    {
      bad: false,
      kind: "文",
      text: "段差のある旧型の車両には、車いすでは乗れません。",
    },
    {
      bad: true,
      kind: "文",
      text: "アプリやLINEで24時間予約できる仕組みが強く求められています。",
    },
    {
      bad: false,
      kind: "文",
      text: "アプリやLINEでオンデマンドバスを予約できるようにする案が出ました。",
    },
    {
      bad: true,
      kind: "文",
      text: "車いす利用者が運転手に乗車拒否されています。",
    },
    {
      bad: true,
      kind: "対立軸",
      text: "移動の担い手: スクールバスの活用（住民も乗れるようにする） / 住民どうしの送迎（市が車両を貸す）",
    },
    {
      bad: false,
      kind: "文",
      text: "免許を返納した人向けに、割引の定期券を作る提案がありました。",
    },
    {
      bad: true,
      kind: "文",
      text: "💬「家の前まで来てくれたら、母が一人で通院できるのに！」",
    },
    {
      bad: true,
      kind: "合意点",
      text: "旧型の車両を廃止すべきである点",
    },
    {
      bad: false,
      kind: "文",
      text: "子ども2人と駅まで往復すると、1200円を超えます。",
    },
  ],
};

async function checkJudge() {
  const { unsupported } = await judge(CONTROL, CONTROL.units);
  const flagged = new Set(unsupported.map((u) => u.id));
  return CONTROL.units.map((u, i) => ({
    text: u.text,
    bad: u.bad,
    flagged: flagged.has(`u${i + 1}`),
  }));
}

/** まとめを 1 つ作って検査する */
async function runOnce(c: Case, stage: StageName, run: number) {
  const head = { case: c.name, stage, run };
  const raw: string[] = [];
  try {
    const questionId = await seed(c);
    const units = await rawReplies.run(raw, () => STAGES[stage](questionId));
    if (!units) return { ...head, error: "まとめが保存されなかった", raw };
    return { ...head, units, ...(await judge(c, units)), raw };
  } catch (e) {
    return { ...head, error: String(e), raw };
  }
}

async function checkKey(apiKey: string) {
  const res = await fetch("https://openrouter.ai/api/v1/key", {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    throw new Error(`OpenRouter がキーを受け付けません（HTTP ${res.status}）`);
  }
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
    errors.push(args.map(String).join(" ").slice(0, 300));
  };

  const startedAt = Date.now();
  const control = limit(checkJudge).catch((e: unknown) => {
    errors.push(`検査役の確かめ: ${e}`);
    return [];
  });
  const jobs = CASES.flatMap((c) =>
    (Object.keys(STAGES) as StageName[])
      .filter((stage) => stage !== "visual" || c.visual)
      .flatMap((stage) =>
        Array.from({ length: REPEAT[stage] }, (_, i) =>
          limit(() => runOnce(c, stage, i + 1))
        )
      )
  );
  const runs = await Promise.all(jobs);

  const calls = recorder.records;
  const result = {
    side,
    commit: process.env.COMMIT,
    fake,
    seconds: Math.round((Date.now() - startedAt) / 1000),
    costUsd: calls.reduce((sum, r) => sum + (r.costUsd ?? 0), 0),
    failedCalls: calls.filter((r) => r.status === "error").length,
    cases: CASES.map((c) => ({
      name: c.name,
      question: c.question,
      opinions: numbered(c),
    })),
    control: await control,
    runs,
    errors,
  };
  const text = JSON.stringify(result, null, 1);
  if (!fake && text.includes(apiKey)) {
    throw new Error("結果にキーが混ざったので、保存しませんでした");
  }
  writeFileSync(process.env.OUT as string, text);
  const failed = runs.filter((r) => "error" in r).length;
  say(
    `終わり: ${runs.length} 回のうち、できなかったもの ${failed} 回。${result.seconds} 秒、$${result.costUsd.toFixed(3)}`
  );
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
