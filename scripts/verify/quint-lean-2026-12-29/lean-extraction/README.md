# いどばたビジョンの裏の処理の順序を Lean 4 で証明する試み（途中で終了）

本家 `main` の `20b7e15` の、PR 641・645・648 で直した 3 つの作りをモデルにし、件数によらない性質を証明する試み。
時間を区切って行い、**1 番（抽出の直列化）のモデルと、「同じ会話の抽出は重ならない」（`mutex`）の証明まで**で終えた。2 番・3 番は Lean のファイルが無い。

**Lean で証明するのはモデルの性質で、コードの性質ではない。** モデルは人の手（ここでは AI）でコードを読んで書いたもので、読み違えや、モデルに入れていない処理の不具合は、証明が通っても残る。

## 置いてあるもの

- `IdobataOrder/IdobataOrder/Extraction.lean`: 抽出の直列化のモデル（状態 `State`、抽出の側の 1 手 `WStep`、1 手 `Step`、到達可能性 `Reachable`、待ち行列の不変条件 `QInv`）。各遷移に、コードの行をコメントで書いた
- 2 番（結び付け）・3 番（下書き）の Lean のファイルは無い。モデルの設計と、証明したい定理の文は、下の「未証明」に書いた

## 証明した性質（`sorry`・`axiom`・`native_decide` なし）

どれも、発言の数・抽出の数・LLM が返す意見の数によらない。使っている公理は Lean の標準の 3 つ（`propext`・`Classical.choice`・`Quot.sound`）だけ（`#print axioms mutex` で確かめた）。

| 定理 | 意味 |
|---|---|
| `Idobata.Extraction.mutex` | **同じ会話の抽出は重ならない。** 到達できるどの状態でも、走っている抽出（会話を読んでから終わるまで。`llm` か `saving`）は高々 1 つ。前の抽出が LLM の失敗・途中の例外・会話を読めない、のどれで終わった後の状態も含む |
| `Idobata.Extraction.qinv_reachable` | 到達できるどの状態でも、待ち行列の不変条件 `QInv` が成り立つ。`QInv` の節 `fifo`（始まった抽出より前に呼ばれた抽出は、すべて終わっている）も、この中に入っている |
| `qinv_init`・`qinv_send`・`qinv_enqueue`・`qinv_wstep`・`qinv_step` | 始めの状態で `QInv` が成り立ち、発言の保存・行列につなぐ手・抽出の側の 8 つの手が、それぞれ `QInv` を保つ |
| `before_settled` | 待つ相手が終わっている抽出より前の抽出は、すべて終わっている（`predPrev` と `fifo` の組み合わせ） |
| `all_settled_of_tail` | 表（`lastChatExtractions`）にある抽出が終わっていれば、すべての抽出が終わっている（`tailLast` と `fifo` の組み合わせ） |

`mutex` が言っているのは、**モデルの上で**、1 つのプロセス・再起動なしのとき、抽出が重ならないこと。下の「モデルの仮定」を外れた場合（複数のプロセスなど）については、何も言っていない。

## 未証明

### 1 番（抽出）

`qinv_wstep` は、最初 `cases h <;> constructor <;> simp only [upd] <;> grind` の 48 個の場合のうち 3 個で `grind` が止まった。場合ごとに開いて調べた結果は次のとおりで、**3 つとも、不変条件もモデルも変えずに通った**（不変条件が弱い・モデルの写し間違い・不変条件が破れる、のどれでもなく、`grind` が `QInv` の 2 つの節を組み合わせられなかっただけ）。

| 止まった場合（遷移 / `QInv` の節） | 足りなかった手がかり | 足した補題 |
|---|---|---|
| `start` / `fifo` | 待つ相手 `p` について、`predPrev`（`p + 1 = j`）と `fifo`（`p` より前はすべて終わっている）を組み合わせ、`pred` が `none` の場合は `predNone` を使う | `before_settled` |
| `startFail` / `fifo` | 同じ | `before_settled` |
| `cleanup` / `tailNone` | `tailLast`（表にあるのは最後の抽出）と `fifo` を組み合わせる | `all_settled_of_tail` |

書いていない定理（文だけ）:

- `fifo`: 抽出は呼ばれた順に始まる。`(qinv_reachable h).fifo` そのものなので 1 行で出るはずだが、独立の定理にはしていない
- `no_stall`: 終わっていない抽出があれば、抽出の側の手が必ず 1 つ打てる（前の抽出が失敗・例外で終わっていても）
- `sees_earlier`: `partialFailure = false` なら、始まった抽出 `j` の `known` は、前の抽出 `i < j` の `added` をすべて含む（PR 641 の狙いそのもの）
- `exactly_once`: 送信時刻が会話の中で重ならなければ、落ち着いた後、どの発言もちょうど 1 つの抽出の `target` になる
- `same_ms_counterexample`: 送信時刻が重なると、どの抽出の `target` にもならない発言がある

### 2 番（結び付け、`workers/linkingWorker.ts`）。Lean のファイルは無い

意見 1 つと論点 1 つの組を扱う設計にした。

- 状態: いまの文 `stmt`、版 `ver`、非公開か `hidden`、結び付き `link : Option 文`（どの文で判定したか）、始まる前の結び付けの数 `pending`、走っている結び付け（読んだ文 `snapStmt`・読んだ版 `snapVer`・進み具合）
- 遷移: 書き直し（`extractionWorker.ts:602-614`。`ver + 1`、`pending + 1`）、非公開、元に戻す（`opinionHidingService.ts:200`。`pending + 1`）、読む（`linkingWorker.ts:266-294`）、1 回目の確認（`:189`）、LLM の判定（`:192-197`。文だけで決まる関数 `rel` とする）、2 回目の確認と書き込み（`:201-229`）
- 証明したい定理: 2 回目の確認と書き込みを 1 手とし、LLM が失敗しないとき、`pending = 0`・走っている結び付けが無い・非公開でないなら、`link = (if rel stmt then some stmt else none)`
- 帰納法に使う不変条件の案: 「非公開」または「`pending > 0`」または「いまの文と版を読んだ結び付けが走っている」または「結び付きが合っている」。補助に、`link = some s → rel s` と、`ver = 1 → link = some s → s = stmt`
- 2 回目の確認と書き込みを別の手にすると、反例がある（確認と書き込みの間に、書き直しと新しい判定の全体が収まる場合）。LLM の失敗を入れると成り立たない。論点の取り下げは入れない

### 3 番（下書き、`questionSetService.ts`・`questionDraftService.ts`・`questionGenerator.ts`）。Lean のファイルは無い

- 状態: 論点ごとの状態（下書き・公開・取り下げ）と削除の印（付けた操作の番号）、操作ごとの進み具合
- 証明したい定理 (a): **ロックが無くても（操作がどう重なっても）、公開・取り下げの論点は、下書きの削除で消えない。** 不変条件は「下書きでない論点に、削除の印は無い」。印を付けるのは下書きだけ（`questionDraftService.ts:47-50`）、公開は印の無い下書きだけ（`questionSetService.ts:213-217`・`:308-316`）、消すのは自分の印が残るものだけ（`questionDraftService.ts:66-70`）、公開から下書きに戻る遷移は無い、の 4 つから出る
- 証明したい定理 (b): 操作が重ならないとき、作り直しが成功を返した時点で、保存した ID の論点は残っていて、下書きなら印が無い。ロックの期限が切れて重なる場合は成り立たない（Quint の記録にある）。保存した ID が取り下げた論点を指す場合は、下書きですらない

## モデルの仮定（1 番）

- **サーバーのプロセスは 1 つ。** 待ち行列（`lastChatExtractions`、`extractionWorker.ts:313`）はプロセスのメモリにある。複数のプロセスで動かすと、プロセスごとに別の行列になり、同じ会話の抽出が重なりうる（コードの注記にもある）
- **再起動しない。** 行列で待っている抽出と、走っている抽出は、再起動で消え、やり直されない。その発言からは抽出されない
- 会話は 1 つ。会話ごとの行列は表のキーが違うので、互いに触らない。別の会話から同じ意見を直す更新（版を条件にしている、`:602-606`）は入れていない
- 発言 1 つにつき、`setTimeout` が 1 回だけ processExtraction を呼ぶ（`chatController.ts:715-727`）。発言の保存に失敗したら、抽出も呼ばれない
- `extractionWorker.ts:330-335` は同期の区間なので 1 手。`start` は「前の抽出が終わる」から「会話を読み終える」までを 1 手にまとめた
- LLM は、何件の追加を返すか（0 件以上）と、失敗するかだけを持つ。文の中身、更新（`updates`、`:558-620`）、取り込みの抽出（`sourceType` が `chat` でないもの。直列にしない）は入れていない
- 時計は、発言ごとの送信時刻（自然数）。同じ値を禁じていない
- 保存の途中の例外は `throwMid` として入れ、起きたことを `partialFailure` に記録する。`sees_earlier` は `partialFailure = false` を前提にするつもりだった。`mutex` は、この例外が起きても成り立つ

## 動かし方

```bash
cd IdobataOrder
~/.elan/bin/lake build     # Lean 4.37.1。Mathlib・Batteries は使わない
```

`Extraction.lean` の build は 10 秒ほど。
