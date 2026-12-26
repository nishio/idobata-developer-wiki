/** LLM への通信を包む。openai パッケージより先に読み込むこと（groundedSummaries.ts の最初の import） */
import { AsyncLocalStorage } from "node:async_hooks";
import { createLlmCallRecorder } from "./llmCallRecorder.js";

/** この側（前か後）の費用がこの額（米ドル）を超えたら、以降の呼び出しを止める。両側で最大 2 倍になる */
const MAX_COST_USD = Number(process.env.MAX_COST_PER_SIDE ?? 0.5);
/** この中で呼ぶと、LLM の生の返事をためる */
export const rawReplies = new AsyncLocalStorage<string[]>();

const FAKE = process.env.LLM_CHECK_FAKE === "1";
const realFetch = globalThis.fetch.bind(globalThis);

/** 偽の返事。後の側の「番号の無い項目を落とす」処理も通るように、番号の無い項目を混ぜる */
function fakeReply(prompt: string): string {
  if (prompt.includes("あなたは検査役")) {
    return '{"unsupported":[{"id":"u1","why":"偽"}],"covered":["P1","S1"]}';
  }
  if (prompt.includes("完全なHTML")) {
    return "<section><style>p{}</style><p>偽の<b>要約</b>です。意見を並べました。</p></section>";
  }
  // 実在する番号を使う（意見が 1 件だけの論点もある）
  const ids = [
    ...new Set([...prompt.matchAll(/^\[([PS]\d+)\]/gm)].map((m) => m[1])),
  ];
  if (prompt.includes("Generate a report example")) {
    return JSON.stringify({
      introduction: "偽の導入。",
      issues: [
        { sources: ids, title: "偽の項目", description: "偽の説明です。" },
        { title: "番号なし", description: "後の側では落ちるはず。" },
      ],
    });
  }
  const point = (text: string) =>
    ids.length > 0 ? { sources: ids, text } : text;
  return JSON.stringify({
    axes: [
      {
        title: "偽の軸",
        options: [
          { sources: ids.slice(0, 1), label: "甲", description: "甲の説明" },
          { sources: ids.slice(1, 2), label: "乙", description: "乙の説明" },
        ],
      },
      { title: "番号なしの軸", options: [{ label: "甲" }, { label: "乙" }] },
    ],
    agreementPoints: [point("偽の合意")],
    disagreementPoints: [],
  });
}

const baseFetch: typeof fetch = async (input, init) => {
  // チャット以外の通信（キーの確認）は、そのまま通す
  if (init?.body == null) return realFetch(input, init);
  const spent = recorder.records.reduce((sum, r) => sum + (r.costUsd ?? 0), 0);
  if (spent > MAX_COST_USD) {
    throw new Error(`費用が $${MAX_COST_USD} を超えたので止めました`);
  }
  const { messages } = JSON.parse(String(init.body)) as {
    messages: { content: string }[];
  };
  const response = FAKE
    ? Response.json({
        choices: [
          {
            message: {
              role: "assistant",
              content: fakeReply(messages.map((m) => m.content).join("\n")),
            },
            finish_reason: "stop",
          },
        ],
        usage: { prompt_tokens: 1, completion_tokens: 1, cost: 0 },
      })
    : await realFetch(input, init);
  const store = rawReplies.getStore();
  if (store && response.ok) {
    const reply = await response.clone().json();
    store.push(reply.choices?.[0]?.message?.content ?? "");
  }
  return response;
};

export const recorder = createLlmCallRecorder(baseFetch);
globalThis.fetch = recorder.fetch;
