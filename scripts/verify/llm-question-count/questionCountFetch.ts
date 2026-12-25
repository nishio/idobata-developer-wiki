/** LLM への通信を包む。openai パッケージより先に読み込むこと（questionCount.ts の最初の import） */
import { AsyncLocalStorage } from "node:async_hooks";
import { readFileSync } from "node:fs";
import { getPipelineStageById } from "../../constants/pipelineStages.js";
import { createLlmCallRecorder } from "./llmCallRecorder.js";

/** 費用がこの額（米ドル）を超えたら、以降の呼び出しを止める */
const MAX_COST_USD = 1;
/** true の中から呼ぶと、新しい既定のプロンプトを、変更前のものに差し替えて送る */
export const useOldPrompt = new AsyncLocalStorage<boolean>();
export const replaced = { count: 0 };

const FAKE = process.env.LLM_CHECK_FAKE === "1";
const old = JSON.parse(
  readFileSync(process.env.OLD_PROMPTS as string, "utf8")
) as Record<string, string>;
const oldByNew = new Map(
  Object.entries(old).map(([id, prompt]) => [
    getPipelineStageById(id)?.defaultPrompt,
    prompt,
  ])
);
const realFetch = globalThis.fetch.bind(globalThis);

const baseFetch: typeof fetch = async (input, init) => {
  // チャット以外の通信（キーの確認）は、そのまま通す
  if (init?.body == null) return realFetch(input, init);
  const spent = recorder.records.reduce((sum, r) => sum + (r.costUsd ?? 0), 0);
  if (spent > MAX_COST_USD) {
    throw new Error(`費用が $${MAX_COST_USD} を超えたので止めました`);
  }
  const body = JSON.parse(String(init.body)) as {
    messages: { role: string; content: string }[];
  };
  if (useOldPrompt.getStore()) {
    for (const message of body.messages) {
      for (const [now, before] of oldByNew) {
        if (now && message.content.includes(now)) {
          message.content = message.content.replace(now, () => before);
          replaced.count++;
        }
      }
    }
  }
  if (FAKE) {
    const text = body.messages.map((m) => m.content).join("\n");
    const mark = text.includes("6個の質問を生成すること") ? "旧" : "新";
    const content = text.includes("is_relevant")
      ? '{"is_relevant":false,"link_type":null,"rationale":"偽","relevanceScore":0}'
      : `{"questions":[{"question":"偽の論点（${mark}）","tagLine":"偽","tags":["偽"]}]}`;
    return Response.json({
      choices: [
        { message: { role: "assistant", content }, finish_reason: "stop" },
      ],
      usage: { prompt_tokens: 1, completion_tokens: 1, cost: 0 },
    });
  }
  return realFetch(input, { ...init, body: JSON.stringify(body) });
};

export const recorder = createLlmCallRecorder(baseFetch);
globalThis.fetch = recorder.fetch;
