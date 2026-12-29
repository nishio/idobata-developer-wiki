// 論点の生成物（論点まとめ・市民意見レポート・イラストまとめ）の版と材料
//
// 対象のコード（backend からの相対。main の 20b7e15）:
//   起動       controllers/questionController.ts:250-382、middleware/questionStatusGuard.ts:24-51
//   論点まとめ services/debateAnalysisGenerator.ts:172-326
//   レポート   workers/reportGenerator.ts:30-205
//   イラスト   services/questionVisualReportGenerator.ts:43-199
//   読む側     services/opinionOutputs.ts:65-73（最新の版の材料に非公開の意見があれば見せない）
//
// 論点は 1 つ（公開中から始める。下書きは起動の検査で断られるので入れない）。意見は 2 つ:
// A はずっと公開のまま（材料が空にならないようにするため）、X は管理者が非公開にする・元に戻す、本人が直す。
// 生成は 3 本まで。1 本は「材料を読む → AI を待つ → 最新の版を読む → 版 +1 で保存」と進む。
// DB の 1 回の読み書きを 1 つの遷移にした。ただし「材料を読む」（論点・結び付き・課題・解決策の 4 回の読み）は 1 手とした。
//
// UNIQUE:  (questionId, version) の一意の索引があるか。論点まとめ（models/DebateAnalysis.ts:57）と
//          イラストまとめ（models/QuestionVisualReport.ts:48-51）は true、市民意見レポート（models/ReportExample.ts）は false
// SERIAL:  直し方の案。同じ論点・同じ種類の生成は、前のものが終わってから材料を読む
// RECHECK: 直し方の案。AI の返事の後に、論点が取り下げられていないかを確かめ直す
// ATOMIC:  RECHECK の「確かめる → 最新の版を読む → 保存」を 1 手とみなす（実コードではできない。残る窓の幅を示すためだけに使う）
// CAN_FAIL: AI の呼び出しが失敗することがある
module outputs {
  const UNIQUE: bool
  const SERIAL: bool
  const RECHECK: bool
  const ATOMIC: bool
  const CAN_FAIL: bool

  pure val GENS = Set(1, 2, 3)
  pure val MAX_EPOCH = 2

  // 材料: X を材料にしたか（読んだとき X が公開だった）、読んだ時刻（X が変わるたびに 1 進む）
  type Mat = { hasX: bool, epoch: int }
  type Gen = { pc: str, mat: Mat, latest: int }
  type Out = { version: int, mat: Mat, by: int }

  var withdrawn: bool
  var hiddenX: bool
  // 材料の時刻。非公開・元に戻す・本人の書き直しのたびに 1 進む
  var epoch: int
  var gens: int -> Gen
  var outs: Set[Out]
  // 以下は性質を書くための記録（コードには無い）
  // AI の返事が正しく届いた生成が、読んだ材料の時刻
  var succeeded: Set[int]
  // 取り下げたときの版の数（-1 は、まだ取り下げていない）
  var outsAtWithdraw: int

  pure val idle: Gen = { pc: "idle", mat: { hasX: false, epoch: 0 }, latest: 0 }

  action init = all {
    withdrawn' = false, hiddenX' = false, epoch' = 0,
    gens' = GENS.mapBy(_ => idle),
    outs' = Set(), succeeded' = Set(), outsAtWithdraw' = -1,
  }

  def goto(g: int, pc: str): int -> Gen = gens.set(g, { ...gens.get(g), pc: pc })
  // 材料を読んでから保存し終えるまでの間にいる生成
  def busy(g: int): bool = Set("llm", "recheck", "latest", "save").contains(gens.get(g).pc)
  val maxVersion = outs.fold(0, (m, o) => if (o.version > m) o.version else m)

  // --- 管理者・参加者の操作 ---

  // 管理者が生成を起動する。検査は公開中かどうかだけ（questionStatusGuard.ts:35-46）。202 を返して setTimeout で走らせる（questionController.ts:266-274）
  action trigger(g: int): bool = all {
    gens.get(g).pc == "idle", not(withdrawn),
    // 生成は番号の順に起動する（同じ状態を数えすぎないため）
    GENS.forall(k => k < g implies gens.get(k).pc != "idle"),
    gens' = goto(g, "queued"),
    withdrawn' = withdrawn, hiddenX' = hiddenX, epoch' = epoch, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // 管理者が X を非公開にする（services/opinionHidingService.ts:165-175）
  action hide = all {
    not(hiddenX), epoch < MAX_EPOCH,
    hiddenX' = true, epoch' = epoch + 1,
    withdrawn' = withdrawn, gens' = gens, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // 管理者が X を元に戻す（opinionHidingService.ts:182-203）
  action restore = all {
    hiddenX, epoch < MAX_EPOCH,
    hiddenX' = false, epoch' = epoch + 1,
    withdrawn' = withdrawn, gens' = gens, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // 本人が X の文を直す（workers/extractionWorker.ts の updates）。公開の状態は変わらない
  action edit = all {
    epoch < MAX_EPOCH,
    epoch' = epoch + 1,
    hiddenX' = hiddenX, withdrawn' = withdrawn, gens' = gens, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // 管理者が論点を取り下げる（services/questionSetService.ts:348-367）
  action withdraw = all {
    not(withdrawn),
    withdrawn' = true, outsAtWithdraw' = size(outs),
    hiddenX' = hiddenX, epoch' = epoch, gens' = gens, outs' = outs,
    succeeded' = succeeded,
  }

  // --- 生成 ---

  // 材料を読む: 論点（debateAnalysisGenerator.ts:178）・結び付き（186）・公開の意見（209-216）。論点の状態は見ない
  action read(g: int): bool = all {
    gens.get(g).pc == "queued",
    SERIAL implies GENS.forall(k => not(busy(k))),
    gens' = gens.set(g, { pc: "llm", mat: { hasX: not(hiddenX), epoch: epoch }, latest: 0 }),
    withdrawn' = withdrawn, hiddenX' = hiddenX, epoch' = epoch, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // 版 +1 で保存する（debateAnalysisGenerator.ts:301-311）。一意の索引があれば、同じ版の 2 つ目は E11000 で失敗し、ログに出るだけ
  def saved(g: int, latest: int): Set[Out] = {
    val v = latest + 1
    if (UNIQUE and outs.exists(o => o.version == v)) outs
    else outs.union(Set({ version: v, mat: gens.get(g).mat, by: g }))
  }
  // AI の返事が届く（debateAnalysisGenerator.ts:281-290）
  action llmOk(g: int): bool = all {
    gens.get(g).pc == "llm",
    succeeded' = succeeded.union(Set(gens.get(g).mat.epoch)),
    if (RECHECK and ATOMIC) all {
      gens' = goto(g, "done"),
      outs' = if (withdrawn) outs else saved(g, maxVersion),
    } else all {
      gens' = goto(g, if (RECHECK) "recheck" else "latest"),
      outs' = outs,
    },
    withdrawn' = withdrawn, hiddenX' = hiddenX, epoch' = epoch,
    outsAtWithdraw' = outsAtWithdraw,
  }
  // AI の呼び出しが失敗する（例外。何も保存しない）
  action llmFail(g: int): bool = all {
    CAN_FAIL, gens.get(g).pc == "llm",
    gens' = goto(g, "done"),
    withdrawn' = withdrawn, hiddenX' = hiddenX, epoch' = epoch, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // （直し方の案）保存の前に、論点が取り下げられていないかを確かめ直す
  action recheck(g: int): bool = all {
    gens.get(g).pc == "recheck",
    gens' = goto(g, if (withdrawn) "done" else "latest"),
    withdrawn' = withdrawn, hiddenX' = hiddenX, epoch' = epoch, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // 最新の版を読む（debateAnalysisGenerator.ts:295-297、reportGenerator.ts:177-179、questionVisualReportGenerator.ts:166-168）
  action latest(g: int): bool = all {
    gens.get(g).pc == "latest",
    gens' = gens.set(g, { ...gens.get(g), pc: "save", latest: maxVersion }),
    withdrawn' = withdrawn, hiddenX' = hiddenX, epoch' = epoch, outs' = outs,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }
  // 保存する（debateAnalysisGenerator.ts:311、reportGenerator.ts:194、questionVisualReportGenerator.ts:184）
  action save(g: int): bool = all {
    gens.get(g).pc == "save",
    outs' = saved(g, gens.get(g).latest),
    gens' = goto(g, "done"),
    withdrawn' = withdrawn, hiddenX' = hiddenX, epoch' = epoch,
    succeeded' = succeeded, outsAtWithdraw' = outsAtWithdraw,
  }

  action step = {
    nondet g = GENS.oneOf()
    any { trigger(g), hide, restore, edit, withdraw, read(g), llmOk(g), llmFail(g), recheck(g), latest(g), save(g) }
  }

  // --- 性質 ---

  val quiet = GENS.forall(g => Set("idle", "done").contains(gens.get(g).pc))
  // 読む側は version の大きい順の 1 件を使う（opinionOutputs.ts:39-40、debateAnalysisGenerator.ts:121-125）。同じ版が 2 つあれば、どちらになるかは決まらない
  val top = outs.filter(o => o.version == maxVersion)

  // P1: いまの材料で作った生成が AI の返事まで届いたなら、見える版は、いまの材料で作ったもの
  //     （古い材料で作った版が、新しい版を隠さない。同じ版が 2 つあるなら、どちらもいまの材料）
  val latestIsFromNewestMaterials =
    (quiet and not(withdrawn) and succeeded.contains(epoch)) implies
      (size(outs) > 0 and top.forall(o => o.mat.epoch == epoch))
  // P2: X を非公開にした後に作り直しが済んだら、参加者に要約が見える（最新の版の材料に X が無い）
  val regeneratedSummaryIsVisible =
    (quiet and not(withdrawn) and hiddenX and succeeded.contains(epoch)) implies
      (size(outs) > 0 and top.forall(o => not(o.mat.hasX)))
  // P3: 同じ版の番号が 2 つできない
  val versionsAreUnique = outs.forall(a => outs.forall(b => a.version == b.version implies a == b))
  // P4: 取り下げた後に、生成物が増えない
  val frozenAfterWithdraw = outsAtWithdraw >= 0 implies size(outs) == outsAtWithdraw
  // P5: 参加者に見える版は、非公開の X を材料にしていない（読むたびに材料を確かめる作りなので、モデルでは定義から成り立つ。確認のために置く）
  val shown = top.filter(o => not(hiddenX and o.mat.hasX))
  val noHiddenMaterialShown = shown.forall(o => not(hiddenX and o.mat.hasX))
  // 到達の確認（反例が出るのが正しい）: 生成物が 2 つでき、裏の処理が終わっている状態に行ける
  val neverTwoOutputs = not(quiet and size(outs) >= 2)
}

// いまのコード。debate は論点まとめ・イラストまとめ（一意の索引あり）、report は市民意見レポート（索引なし）
module outputs_now_debate { import outputs(UNIQUE = true,  SERIAL = false, RECHECK = false, ATOMIC = false, CAN_FAIL = true).* }
module outputs_now_report { import outputs(UNIQUE = false, SERIAL = false, RECHECK = false, ATOMIC = false, CAN_FAIL = true).* }
// 直し方の案 1: 順番に走らせる
module outputs_serial_debate { import outputs(UNIQUE = true,  SERIAL = true, RECHECK = false, ATOMIC = false, CAN_FAIL = true).* }
module outputs_serial_report { import outputs(UNIQUE = false, SERIAL = true, RECHECK = false, ATOMIC = false, CAN_FAIL = true).* }
// 直し方の案 2: 順番に走らせ、保存の前に取り下げを確かめ直す
module outputs_fixed_debate { import outputs(UNIQUE = true,  SERIAL = true, RECHECK = true, ATOMIC = false, CAN_FAIL = true).* }
module outputs_fixed_report { import outputs(UNIQUE = false, SERIAL = true, RECHECK = true, ATOMIC = false, CAN_FAIL = true).* }
// 確かめ直しだけ（順番には走らせない）。省いた組み合わせを見るため
module outputs_recheck_only { import outputs(UNIQUE = false, SERIAL = false, RECHECK = true, ATOMIC = false, CAN_FAIL = true).* }
// 確かめ直しと保存の間に何も割り込めないとした場合（実コードではできない）
module outputs_fixed_atomic { import outputs(UNIQUE = false, SERIAL = true, RECHECK = true, ATOMIC = true, CAN_FAIL = true).* }
