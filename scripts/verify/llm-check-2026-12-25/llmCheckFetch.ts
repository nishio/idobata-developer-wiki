/** LLM への通信を包む。openai パッケージより先に読み込むこと（llmCheck.ts の最初の import） */
import { PARTICIPANT_ADDRESS_INSTRUCTION } from "../../constants/defaultPrompts.js";
import { createLlmCallRecorder } from "./llmCallRecorder.js";

/** 費用がこの額（米ドル）を超えたら、以降の呼び出しを止める */
const MAX_COST_USD = 1;
/** true の間、名前で呼ばない指示（PR 607）を取り除いて送る。直す前の再現に使う */
export const state = { dropAddressInstruction: false, dropped: 0 };

const FAKE = process.env.LLM_CHECK_FAKE === "1";
const realFetch = globalThis.fetch.bind(globalThis);

const fakeContent = (prompt: string): string => {
  if (prompt.includes("axes"))
    return '{"axes":[{"title":"偽の軸","options":[]}],"agreementPoints":["偽"],"disagreementPoints":[]}';
  if (prompt.includes('"introduction"'))
    return '{"introduction":"偽の導入","issues":[{"title":"偽","description":"偽"}]}';
  if (prompt.includes("additions")) return '{"additions":[],"updates":[]}';
  return "偽の返事です。田中さん。";
};

const baseFetch: typeof fetch = async (input, init) => {
  // チャット以外の通信（キーの確認）は、そのまま通す
  if (init?.body == null) return realFetch(input, init);
  const spent = recorder.records.reduce((sum, r) => sum + (r.costUsd ?? 0), 0);
  if (spent > MAX_COST_USD) throw new Error(`費用が $${MAX_COST_USD} を超えたので止めました`);
  const body = JSON.parse(String(init?.body)) as {
    messages: { role: string; content: string }[];
  };
  if (state.dropAddressInstruction) {
    const before = body.messages.length;
    body.messages = body.messages.filter(
      (m) => m.content !== PARTICIPANT_ADDRESS_INSTRUCTION
    );
    state.dropped += before - body.messages.length;
  }
  if (FAKE) {
    const text = body.messages.map((m) => m.content).join("\n");
    return new Response(
      JSON.stringify({
        choices: [{ message: { role: "assistant", content: fakeContent(text) }, finish_reason: "stop" }],
        usage: { prompt_tokens: 1, completion_tokens: 1, cost: 0 },
      }),
      { headers: { "content-type": "application/json" } }
    );
  }
  return realFetch(input, { ...init, body: JSON.stringify(body) });
};

export const recorder = createLlmCallRecorder(baseFetch);
globalThis.fetch = recorder.fetch;
