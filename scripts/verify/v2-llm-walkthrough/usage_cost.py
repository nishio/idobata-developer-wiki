#!/usr/bin/env python3
"""backend のログの `[LLM usage]` の行から、処理ごとの費用を出す。

使い方: python3 usage_cost.py <backend.log> [<models.json>]
models.json は https://openrouter.ai/api/v1/models の応答。省くとその場で取りに行く。
単価は取得した時点のもの。キャッシュの割引は入れない（ログの cachedTokens が 0 でないと高めに出る）。
"""
import collections
import json
import re
import sys
import urllib.request

if len(sys.argv) > 2:
    with open(sys.argv[2], encoding="utf-8") as f:
        models = json.load(f)
else:
    with urllib.request.urlopen("https://openrouter.ai/api/v1/models") as r:
        models = json.load(r)
prices = {m["id"]: m["pricing"] for m in models["data"]}

calls = collections.Counter()
costs = collections.defaultdict(float)
with open(sys.argv[1], encoding="utf-8", errors="replace") as f:
    for line in f:
        m = re.search(r"\[LLM usage\] (\{.*\})", line)
        if not m:
            continue
        u = json.loads(m[1])
        p = prices[u["model"]]
        calls[u["purpose"]] += 1
        costs[u["purpose"]] += (u["promptTokens"] or 0) * float(p["prompt"]) + (
            u["completionTokens"] or 0
        ) * float(p["completion"])

print("処理\t回数\t合計（ドル）\t1 回あたり（ドル）")
for k in sorted(costs, key=costs.get, reverse=True):
    print(f"{k}\t{calls[k]}\t{costs[k]:.4f}\t{costs[k] / calls[k]:.5f}")
print(f"合計\t{sum(calls.values())}\t{sum(costs.values()):.4f}")
