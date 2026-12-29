// テーマの更新（PUT /api/themes/:themeId、controllers/themeController.ts の updateTheme）を 2 つ同時に送る
//
// 対象: 本家 main の 20b7e15。行番号は vision/idea-discussion/backend/controllers/themeController.ts のもの。
// テーマは 1 つ。要求は 2 つ。要求ごとに、状態（status）・題名（title）・AI の設定（pipelineConfig）を
// 送るか送らないかを、すべての組み合わせで試す。要求は「読む」と「書く」の 2 手で、その間に別の要求が割り込める。
// 題名と設定は、最後に書いた要求の番号で表す（0 は最初の値）。
//
// ONLY_SENT: 直し方 1。送られた項目だけを書く（今は、送られなかった状態と題名を、読んだときの値で書き戻す）
// COND:      直し方 2。読んだときの状態のままのときだけ書く（違えば 409 で何も書かない）
module theme {
  const ONLY_SENT: bool
  const COND: bool
  pure val REQS = Set(1, 2)
  pure val STATUSES = Set("draft", "active", "closed", "archived")
  // sendStatus の "" は「状態を送っていない」
  type Req = { pc: str, sendStatus: str, sendTitle: bool, sendConfig: bool, seenStatus: str, seenTitle: int }

  var status: str
  var title: int
  var config: int
  var reqs: int -> Req
  // 許されない遷移（公開 → 準備中 など）が DB の上で起きた
  var badTransition: bool
  // 状態を送っていない要求が状態を変えた／題名を送っていない要求が題名を変えた
  var unaskedStatus: bool
  var unaskedTitle: bool
  // 書く前も後も準備中でないテーマの、AI の設定が変わった（公開後のロック。変更履歴は残らない）
  var lockBroken: bool

  // ALLOWED_STATUS_TRANSITIONS（themeController.ts:102-107）
  pure def allowed(a: str, b: str): bool =
    (a == "draft" and b == "active") or
    (a == "active" and b == "closed") or
    (a == "closed" and (b == "active" or b == "archived")) or
    (a == "archived" and b == "closed")

  pure def newReq(s: str, t: bool, c: bool): Req =
    { pc: "start", sendStatus: s, sendTitle: t, sendConfig: c, seenStatus: "", seenTitle: 0 }

  action init = {
    nondet s0 = STATUSES.oneOf()
    nondet s1 = STATUSES.union(Set("")).oneOf()
    nondet s2 = STATUSES.union(Set("")).oneOf()
    nondet t1 = Set(true, false).oneOf()
    nondet t2 = Set(true, false).oneOf()
    nondet c1 = Set(true, false).oneOf()
    nondet c2 = Set(true, false).oneOf()
    all {
      status' = s0, title' = 0, config' = 0,
      reqs' = Map(1 -> newReq(s1, t1, c1), 2 -> newReq(s2, t2, c2)),
      badTransition' = false, unaskedStatus' = false, unaskedTitle' = false, lockBroken' = false,
    }
  }

  // テーマを読み（:331）、送られた状態への遷移が許されるかを、読んだ状態で確かめる（:343-351。だめなら 400）
  action read(r: int): bool = {
    val q = reqs.get(r)
    val rejected = q.sendStatus != "" and q.sendStatus != status and not(allowed(status, q.sendStatus))
    all {
      q.pc == "start",
      reqs' = reqs.set(r, { ...q, pc: if (rejected) "rejected" else "write", seenStatus: status, seenTitle: title }),
      status' = status, title' = title, config' = config,
      badTransition' = badTransition, unaskedStatus' = unaskedStatus, unaskedTitle' = unaskedTitle,
      lockBroken' = lockBroken,
    }
  }

  // 読んだ値から更新の中身を作り（:359-364）、読んだ状態が準備中のときだけ AI の設定を足して（:340, :382-389）、
  // 条件なしで書く（:391-394）
  action write(r: int): bool = {
    val q = reqs.get(r)
    val conflict = COND and status != q.seenStatus
    val newStatus = if (q.sendStatus != "") q.sendStatus else if (ONLY_SENT) status else q.seenStatus
    val newTitle = if (q.sendTitle) r else if (ONLY_SENT) title else q.seenTitle
    val writesConfig = q.sendConfig and q.seenStatus == "draft"
    all {
      q.pc == "write",
      reqs' = reqs.set(r, { ...q, pc: if (conflict) "conflict" else "done" }),
      status' = if (conflict) status else newStatus,
      title' = if (conflict) title else newTitle,
      config' = if (conflict or not(writesConfig)) config else r,
      badTransition' = (badTransition or
        (not(conflict) and newStatus != status and not(allowed(status, newStatus)))),
      unaskedStatus' = (unaskedStatus or (not(conflict) and q.sendStatus == "" and newStatus != status)),
      unaskedTitle' = (unaskedTitle or (not(conflict) and not(q.sendTitle) and newTitle != title)),
      lockBroken' = (lockBroken or
        (not(conflict) and writesConfig and status != "draft" and newStatus != "draft")),
    }
  }

  action step = { nondet r = REQS.oneOf() any { read(r), write(r) } }

  // DB の上で起きる状態の変化は、どれも許された遷移
  val transitionsAllowed = not(badTransition)
  // 状態を送っていない要求は、状態を変えない
  val statusOnlyWhenAsked = not(unaskedStatus)
  // 題名を送っていない要求は、題名を変えない
  val titleOnlyWhenAsked = not(unaskedTitle)
  // 公開後のテーマの AI の設定は、この API では変わらない
  val lockHolds = not(lockBroken)
}
module theme_now       { import theme(ONLY_SENT = false, COND = false).* }
module theme_only_sent { import theme(ONLY_SENT = true,  COND = false).* }
module theme_cond      { import theme(ONLY_SENT = false, COND = true).* }
module theme_fixed     { import theme(ONLY_SENT = true,  COND = true).* }
