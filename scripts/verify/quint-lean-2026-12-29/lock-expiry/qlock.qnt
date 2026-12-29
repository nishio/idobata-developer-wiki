// 重要論点の下書きの作り直し・公開・破棄と、操作のロックの期限切れ
// 対象: 本家 main の 20b7e15（PR 648 の後）。
//   services/questionSetService.ts、services/questionDraftService.ts、
//   workers/questionGenerator.ts、workers/linkingWorker.ts
// 元にしたモデル: scripts/verify/quint-order/drafts.qnt（2026-12-28）。食い違いを直して書き直した（REPORT.md の 1 に一覧）。
//
// DB の 1 回の読み書きを 1 つの遷移にする。論点は ID（整数）で持ち、文は別に持つ（同じ文が 2 件できるかを見るため）。
//
// 定数:
//   EXPIRE  "never": ロックの期限は切れない
//           "llm":   LLM の返事を待つ間にだけ 15 分が過ぎる（返事の後の DB の読み書きは一瞬で終わる、とする）
//           "any":   どこででも 15 分が過ぎる（DB の読み書きの途中でも。プロセスが長く止まる場合）
//   ATOMIC  true なら、LLM の返事の後の DB の読み書き（保存〜削除〜ロックを外す）は、ほかの処理と混ざらない。
//           「LLM の待ちが 15 分を越える」だけで起きる反例と、ミリ秒の重なりも要る反例を分けるために使う
//   UPSERT_RACE  upsert を「探す」と「作る」の 2 手に分ける（一意の索引が無いので、重なると 2 件できる）
//   CAN_CRASH    DB の読み書きの途中で操作が止まる（例外。ロックは外れる）
//   PROXY_TIMEOUT  応答が主催者に届かない（nginx が 5 分で 504 を返す）。処理は続く
//   FIX     "none":  今のコード
//           "check": LLM の返事の後、最初の書き込みの前に、ロックが自分のものかを確かめる（延長はしない）
//           "renew": 同じ所で、ロックが自分のものなら時刻を今に書き換える（延長）。違えば何も書かずにやめる
//   LINKER  論点への意見の結び付け（linkQuestionToAllItems）を入れる
//   KINDS   操作の種類（regen: 作り直し、pubSet: まとめて公開、discSet: まとめて破棄）
//   MODES   まとめて公開の、公開中の論点の扱い（add / replace）
module qlock {
  const OPS: Set[int]
  const KINDS: Set[str]
  const MODES: Set[str]
  const EXPIRE: str
  const ATOMIC: bool
  const UPSERT_RACE: bool
  const CAN_CRASH: bool
  const PROXY_TIMEOUT: bool
  const FIX: str
  const LINKER: bool

  pure val TEXTS = Set("A", "B")
  // 論点の ID の上限（最初の 1 件 + 作り直し 3 回 × 2 件）
  pure val IDS = 1.to(7)

  // created: 作られたときまでに始まっていた操作の数（createdAt）。mark: 削除の印を付けた操作（0 は印なし）
  type Q = { text: str, status: str, mark: int, created: int }
  type Op = {
    kind: str, pc: str,
    lockedAt: int,        // 始まった順（lockedAt）。createdAt < lockedAt の比較に使う
    expired: bool,        // 自分の書いたロックの時刻から 15 分が過ぎた
    orphan: bool,         // 応答が主催者に届かない
    mode: str,
    want: Set[str],       // LLM が返した文
    savedT: Set[str],     // 保存し終えた文
    saved: Set[int],      // 保存した（再利用した）論点の ID
    ins: str,             // upsert の「探す」で見つからず、これから作る文
    todo: Set[int],       // これから消す下書き / まとめて公開する下書き
    cur: int,             // 削除の途中の論点（0 は無し）
    rel: bool,            // cur の関連データを消し終えた
    active: Set[int],     // replace で取り下げる公開中の論点
    withdrew: bool,
  }
  // 性質を書くための記録（コードには無い）
  //   view: 主催者の画面に出ている、公開できる下書き。viewValid: その後に主催者が何も操作していない
  //   published: これまでに公開した論点。bad: 起きてはいけないことの記録
  type Ghost = { view: Set[int], viewValid: bool, published: Set[int], bad: Set[str] }
  // links: 結び付け（QuestionLink）がある論点。rd/up/ck: 結び付けの処理の段階。done: 結び付けを終えて残した論点
  type Links = { links: Set[int], rd: Set[int], up: Set[int], ck: Set[int], done: Set[int] }

  var qs: int -> Q
  var nextId: int
  var ops: int -> Op
  var lock: int        // ロックの持ち主（0 は無し）
  var time: int        // 始まった操作の数
  var busy: int        // ATOMIC のとき、DB の読み書きの途中の操作（0 は無し）
  var g: Ghost
  var lk: Links

  pure val idle: Op = {
    kind: "", pc: "idle", lockedAt: 0, expired: false, orphan: false, mode: "",
    want: Set(), savedT: Set(), saved: Set(), ins: "", todo: Set(), cur: 0, rel: false,
    active: Set(), withdrew: false,
  }

  pure def openDrafts(q: int -> Q): Set[int] =
    q.keys().filter(i => q.get(i).status == "draft" and q.get(i).mark == 0)
  pure def without(q: int -> Q, i: int): int -> Q =
    q.keys().exclude(Set(i)).mapBy(k => q.get(k))

  action init = all {
    // 下書き A が 1 件あり、主催者はそれを見ている
    qs' = Map(1 -> { text: "A", status: "draft", mark: 0, created: 0 }),
    nextId' = 2,
    ops' = OPS.union(Set(0)).mapBy(_ => idle),
    lock' = 0, time' = 0, busy' = 0,
    g' = { view: Set(1), viewValid: true, published: Set(), bad: Set() },
    lk' = { links: if (LINKER) Set(1) else Set(), rd: Set(), up: Set(), ck: Set(),
            done: if (LINKER) Set(1) else Set() },
  }

  // withQuestionSetLock の updateOne: 印が無いか、期限を過ぎた印なら取れる
  def canTake = or { lock == 0, and { EXPIRE != "never", ops.get(lock).expired } }
  def free(o: int): bool = or { busy == 0, busy == o }

  // 操作が終わったときの記録。ロックを持ったまま終わり、応答が届けば、管理画面は一覧を読み直す（fetchQuestions）
  def ghostAtEnd(o: int, q2: int -> Q, pub: Set[int], bad: Set[str]): Ghost = {
    val seen = lock == o and not(ops.get(o).orphan)
    { view: if (seen) openDrafts(q2) else g.view,
      viewValid: if (seen) true else g.viewValid,
      published: g.published.union(pub),
      bad: g.bad.union(bad) }
  }
  def unlocked(o: int): int = if (lock == o) 0 else lock

  // 保存した論点に、結び付けを始める（saveDraftQuestion の setTimeout）
  def triggered(i: int): Links =
    if (LINKER) { ...lk, rd: lk.rd.union(Set(i)), done: lk.done.exclude(Set(i)) } else lk

  action start(o: int): bool = all {
    ops.get(o).pc == "idle",
    // 番号の順に始まる
    OPS.forall(p => p < o implies ops.get(p).pc != "idle"),
    busy == 0, canTake,
    nondet kind = KINDS.oneOf()
    nondet mode = MODES.oneOf()
    all {
      ops' = ops.set(o, { ...idle, kind: kind, lockedAt: time + 1,
        mode: if (kind == "pubSet") mode else "",
        pc: if (kind == "regen") "llm" else if (kind == "pubSet") "psRead" else "dsRead" }),
      // 作り直しは、まず LLM を待つ。公開・破棄は、すぐ DB の読み書きに入る
      busy' = if (ATOMIC and kind != "regen") o else 0,
    },
    lock' = o, time' = time + 1,
    g' = { ...g, viewValid: false },
    qs' = qs, nextId' = nextId, lk' = lk,
  }

  // 自分の書いたロックの時刻から 15 分が過ぎる
  action timePasses(o: int): bool = all {
    EXPIRE != "never", lock == o, free(o), not(ops.get(o).expired),
    if (EXPIRE == "llm") ops.get(o).pc == "llm"
    else not(Set("idle", "done").contains(ops.get(o).pc)),
    ops' = ops.setBy(o, op => { ...op, expired: true }),
    qs' = qs, nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g, lk' = lk,
  }

  // nginx が 504 を返す。処理は続くが、終わっても主催者の画面は読み直されない
  action proxyTimeout(o: int): bool = all {
    PROXY_TIMEOUT, ops.get(o).pc == "llm", not(ops.get(o).orphan), busy == 0,
    ops' = ops.setBy(o, op => { ...op, orphan: true }),
    qs' = qs, nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g, lk' = lk,
  }

  // LLM の返事が届く
  action llmReturn(o: int): bool = all {
    ops.get(o).pc == "llm", busy == 0,
    nondet want = TEXTS.powerset().exclude(Set(Set())).oneOf()
    ops' = ops.setBy(o, op => { ...op, want: want, pc: if (FIX == "none") "save" else "guard" }),
    busy' = if (ATOMIC) o else 0,
    qs' = qs, nextId' = nextId, lock' = lock, time' = time, g' = g, lk' = lk,
  }

  // 直し方: 最初の書き込みの前に、ロックが自分のものかを 1 回の updateOne で確かめる
  action guard(o: int): bool = {
    val op = ops.get(o)
    val held = lock == o
    all {
      op.pc == "guard", free(o),
      ops' = ops.set(o,
        if (held) { ...op, pc: "save", expired: if (FIX == "renew") false else op.expired }
        else { ...op, pc: "done" }),
      busy' = if (held) busy else 0,
      qs' = qs, nextId' = nextId, lock' = lock, time' = time, g' = g, lk' = lk,
    }
  }

  action insert(o: int, t: str): bool = all {
    qs' = qs.put(nextId, { text: t, status: "draft", mark: 0, created: time }),
    nextId' = nextId + 1,
    ops' = ops.setBy(o, op => { ...op, ins: "",
      savedT: op.savedT.union(Set(t)), saved: op.saved.union(Set(nextId)) }),
    lk' = triggered(nextId),
  }

  // saveDraftQuestion: 文で探す。あれば削除の印だけ外す（状態は変えない）。無ければ下書きで作る
  action saveLookup(o: int): bool = {
    val op = ops.get(o)
    val rest = op.want.exclude(op.savedT)
    all {
      op.pc == "save", op.ins == "", rest.size() > 0, free(o),
      nondet t = rest.oneOf()
      val hits = qs.keys().filter(i => qs.get(i).text == t)
      if (hits.size() > 0) {
        nondet i = hits.oneOf()
        all {
          qs' = qs.setBy(i, q => { ...q, mark: 0 }),
          ops' = ops.set(o, { ...op, savedT: op.savedT.union(Set(t)), saved: op.saved.union(Set(i)) }),
          lk' = triggered(i), nextId' = nextId,
        }
      } else if (UPSERT_RACE) all {
        qs' = qs, ops' = ops.set(o, { ...op, ins: t }), lk' = lk, nextId' = nextId,
      } else insert(o, t),
      lock' = lock, time' = time, busy' = busy, g' = g,
    }
  }

  action saveInsert(o: int): bool = all {
    ops.get(o).pc == "save", ops.get(o).ins != "", free(o),
    insert(o, ops.get(o).ins),
    lock' = lock, time' = time, busy' = busy, g' = g,
  }

  // regenerateQuestions: 始める前に作られた下書きのうち、今回保存したもの以外を探す
  action findStale(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "save", op.ins == "", op.savedT == op.want, free(o),
      ops' = ops.set(o, { ...op, pc: "del", todo: qs.keys().filter(i => and {
        qs.get(i).status == "draft", not(op.saved.contains(i)), qs.get(i).created < op.lockedAt }) }),
      qs' = qs, nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g, lk' = lk,
    }
  }

  // discardDraftSet: 下書きをすべて探す（削除の印が付いたものも）
  action dsRead(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "dsRead", free(o),
      ops' = ops.set(o, { ...op, pc: "del",
        todo: qs.keys().filter(i => qs.get(i).status == "draft") }),
      qs' = qs, nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g, lk' = lk,
    }
  }

  // deleteDraftQuestionWithRelatedData の 1: 下書きなら、削除の印を付ける
  action mark(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "del", op.cur == 0, op.todo.size() > 0, free(o),
      nondet i = op.todo.oneOf()
      val hit = qs.keys().contains(i) and qs.get(i).status == "draft"
      all {
        qs' = if (hit) qs.setBy(i, q => { ...q, mark: o }) else qs,
        ops' = ops.set(o, { ...op, todo: op.todo.exclude(Set(i)), cur: if (hit) i else 0, rel: false }),
      },
      nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g, lk' = lk,
    }
  }

  // 2: ひもづくデータを消す
  action rmRelated(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "del", op.cur != 0, not(op.rel), free(o),
      lk' = { ...lk, links: lk.links.exclude(Set(op.cur)) },
      ops' = ops.set(o, { ...op, rel: true }),
      qs' = qs, nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g,
    }
  }

  // 3: 自分の付けた印が残っていれば、論点本体を消す
  action rmQuestion(o: int): bool = {
    val op = ops.get(o)
    val hit = qs.keys().contains(op.cur) and qs.get(op.cur).mark == o
    all {
      op.pc == "del", op.cur != 0, op.rel, free(o),
      qs' = if (hit) without(qs, op.cur) else qs,
      ops' = ops.set(o, { ...op, cur: 0, rel: false }),
      nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g, lk' = lk,
    }
  }

  // 作り直し・まとめて破棄が終わる。自分の印が残っていればロックを外し、成功を返す
  action finish(o: int): bool = {
    val op = ops.get(o)
    // ロックを持ったまま終わったのに、置き換えたはずの下書きが残っている
    val leftover = and {
      lock == o,
      if (op.kind == "regen") not(openDrafts(qs).subseteq(op.saved)) else openDrafts(qs).size() > 0,
    }
    all {
      op.pc == "del", op.cur == 0, op.todo == Set(), free(o),
      ops' = ops.set(o, { ...op, pc: "done" }),
      lock' = unlocked(o), busy' = 0,
      g' = ghostAtEnd(o, qs, Set(), if (leftover) Set("leftover") else Set()),
      qs' = qs, nextId' = nextId, time' = time, lk' = lk,
    }
  }

  // DB の読み書きの途中で止まる（例外）。ロックは外れる。管理画面は失敗を出し、一覧を読み直さない
  action crash(o: int): bool = all {
    CAN_CRASH, free(o),
    Set("save", "del", "psWithdraw", "psPublish").contains(ops.get(o).pc),
    ops' = ops.setBy(o, op => { ...op, pc: "done" }),
    lock' = unlocked(o), busy' = 0,
    qs' = qs, nextId' = nextId, time' = time, g' = g, lk' = lk,
  }

  // publishDraftSet: 公開できる下書き（削除の印が無いもの）と、公開中の論点を読む
  action psRead(o: int): bool = {
    val op = ops.get(o)
    val targets = openDrafts(qs)
    val active = if (op.mode == "replace") qs.keys().filter(i => qs.get(i).status == "published") else Set()
    all {
      op.pc == "psRead", free(o),
      if (targets.size() == 0) all {
        // 下書きが無い（409）。管理画面は失敗を出し、一覧を読み直さない
        ops' = ops.set(o, { ...op, pc: "done" }),
        lock' = unlocked(o), busy' = 0,
      } else all {
        ops' = ops.set(o, { ...op, todo: targets, active: active,
          pc: if (active.size() > 0) "psWithdraw" else "psPublish" }),
        lock' = lock, busy' = busy,
      },
      qs' = qs, nextId' = nextId, time' = time, g' = g, lk' = lk,
    }
  }

  // replace: 公開中の論点を取り下げる
  action psWithdraw(o: int): bool = {
    val op = ops.get(o)
    val hit = op.active.filter(i => qs.keys().contains(i) and qs.get(i).status == "published")
    all {
      op.pc == "psWithdraw", free(o),
      qs' = qs.keys().mapBy(i => if (hit.contains(i)) { ...qs.get(i), status: "withdrawn" } else qs.get(i)),
      ops' = ops.set(o, { ...op, pc: "psPublish", withdrew: hit.size() > 0 }),
      nextId' = nextId, lock' = lock, time' = time, busy' = busy, g' = g, lk' = lk,
    }
  }

  // 読んだ下書きのうち、今も公開できるものを公開する
  action psPublish(o: int): bool = {
    val op = ops.get(o)
    val hit = op.todo.filter(i => and {
      qs.keys().contains(i), qs.get(i).status == "draft", qs.get(i).mark == 0 })
    val q2 = qs.keys().mapBy(i => if (hit.contains(i)) { ...qs.get(i), status: "published" } else qs.get(i))
    val bad = (if (hit.subseteq(g.view)) Set() else Set("unseen"))
      .union(if (op.withdrew and hit.size() == 0) Set("emptied") else Set())
    all {
      op.pc == "psPublish", free(o),
      qs' = q2,
      ops' = ops.set(o, { ...op, pc: "done" }),
      lock' = unlocked(o), busy' = 0,
      g' = ghostAtEnd(o, q2, hit, bad),
      nextId' = nextId, time' = time, lk' = lk,
    }
  }

  // publishDraftQuestion: 主催者が、画面に出ている下書きを 1 件だけ公開する（ロックを取り、1 回の updateOne で公開して、外す）
  action publishOne: bool = all {
    busy == 0, canTake, g.view.size() > 0,
    nondet i = g.view.oneOf()
    val q2 = qs.keys().mapBy(k => if (k == i) { ...qs.get(k), status: "published" } else qs.get(k))
    all {
      qs.keys().contains(i), qs.get(i).status == "draft", qs.get(i).mark == 0,
      qs' = q2,
      g' = { view: openDrafts(q2), viewValid: true, published: g.published.union(Set(i)), bad: g.bad },
    },
    lock' = 0,
    nextId' = nextId, ops' = ops, time' = time, busy' = busy, lk' = lk,
  }

  // linkQuestionToAllItems: 論点を読む（無ければやめる）→ LLM を待つ → 結び付けを保存 → 論点が残っているかを確かめる
  action linkRead(i: int): bool = all {
    LINKER, busy == 0, lk.rd.contains(i),
    lk' = if (qs.keys().contains(i) and qs.get(i).status != "withdrawn")
            { ...lk, rd: lk.rd.exclude(Set(i)), up: lk.up.union(Set(i)) }
          else { ...lk, rd: lk.rd.exclude(Set(i)) },
    qs' = qs, nextId' = nextId, ops' = ops, lock' = lock, time' = time, busy' = busy, g' = g,
  }
  action linkUpsert(i: int): bool = all {
    LINKER, busy == 0, lk.up.contains(i),
    lk' = { ...lk, up: lk.up.exclude(Set(i)), ck: lk.ck.union(Set(i)), links: lk.links.union(Set(i)) },
    qs' = qs, nextId' = nextId, ops' = ops, lock' = lock, time' = time, busy' = busy, g' = g,
  }
  action linkCheck(i: int): bool = {
    val remains = qs.keys().contains(i) and qs.get(i).mark == 0
    all {
      LINKER, busy == 0, lk.ck.contains(i),
      lk' = { ...lk, ck: lk.ck.exclude(Set(i)),
        links: if (remains) lk.links else lk.links.exclude(Set(i)),
        done: if (remains) lk.done.union(Set(i)) else lk.done },
      qs' = qs, nextId' = nextId, ops' = ops, lock' = lock, time' = time, busy' = busy, g' = g,
    }
  }

  action step = any {
    nondet o = OPS.oneOf()
    any {
      start(o), timePasses(o), proxyTimeout(o), llmReturn(o), guard(o),
      saveLookup(o), saveInsert(o), findStale(o), dsRead(o),
      mark(o), rmRelated(o), rmQuestion(o), finish(o), crash(o),
      psRead(o), psWithdraw(o), psPublish(o),
    },
    publishOne,
    nondet i = IDS.oneOf()
    any { linkRead(i), linkUpsert(i), linkCheck(i) },
  }

  // --- 性質（参加者・主催者への約束） ---

  // 1. 公開した論点は消えない（消すのは下書きだけ）
  val publishedRemain = g.published.forall(i => qs.keys().contains(i))
  // 2. 下書きでない論点に、削除の印は付いていない
  val publishedNotMarked = qs.keys().forall(i => qs.get(i).status != "draft" implies qs.get(i).mark == 0)
  // 3. 主催者の画面に出ている下書きは、主催者が次に操作するまで、消えないし、公開できなくもならない
  //    （元のモデルの savedRemain と savedPublishable を合わせたもの）
  val seenDraftsRemain = g.viewValid implies g.view.forall(i => and {
    qs.keys().contains(i), qs.get(i).status == "draft", qs.get(i).mark == 0 })
  // 4. 主催者が次に操作するまで、画面に出ていない下書きは増えない
  val noUnseenDrafts = g.viewValid implies openDrafts(qs).subseteq(g.view)
  // 5. まとめて公開が公開するのは、主催者の画面に出ていた下書きだけ
  val onlySeenPublished = not(g.bad.contains("unseen"))
  // 6. 入れ替えで公開中の論点を取り下げたら、代わりが 1 件は公開される
  val replaceNotEmpty = not(g.bad.contains("emptied"))
  // 7. 作り直しが成功したら、下書きは今回保存したものだけ。破棄が成功したら、下書きは無い
  val draftsReplaced = not(g.bad.contains("leftover"))
  // 8. 同じ文の論点は 2 件できない
  val noDuplicate = qs.keys().forall(i => qs.keys().forall(j => i != j implies qs.get(i).text != qs.get(j).text))
  // 9. 消えた論点への結び付けは残らない（確かめの途中のものを除く）
  val noDangling = lk.links.forall(i => qs.keys().contains(i) or lk.ck.contains(i))
  // 10. 結び付けを終えた論点は、残っている限り、結び付けを失わない
  val linkKept = lk.done.forall(i =>
    (qs.keys().contains(i) and qs.get(i).mark == 0) implies lk.links.contains(i))
}

// --- 場合分け ---

// 期限は切れない。ここで破れる性質があれば、モデルか性質の書き方が間違っている
module never_fine {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add", "replace"),
    EXPIRE = "never", ATOMIC = false, UPSERT_RACE = true, CAN_CRASH = false, PROXY_TIMEOUT = false,
    FIX = "none", LINKER = false).*
}
// 期限は切れないが、応答が主催者に届かない（504）
module never_atomic_s {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add"),
    EXPIRE = "never", ATOMIC = true, UPSERT_RACE = false, CAN_CRASH = false, PROXY_TIMEOUT = true,
    FIX = "none", LINKER = false).*
}
// LLM を待つ間に期限が切れる。DB の読み書きは混ざらない（＝ LLM の待ちが 15 分を越えるだけで起きること）
module llm_atomic {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add", "replace"),
    EXPIRE = "llm", ATOMIC = true, UPSERT_RACE = false, CAN_CRASH = false, PROXY_TIMEOUT = false,
    FIX = "none", LINKER = false).*
}
// LLM を待つ間に期限が切れる。DB の読み書きも 1 手ずつ混ざる（＝ミリ秒の重なりも要ること）
module llm_fine {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add", "replace"),
    EXPIRE = "llm", ATOMIC = false, UPSERT_RACE = true, CAN_CRASH = false, PROXY_TIMEOUT = false,
    FIX = "none", LINKER = false).*
}
// 同じ。結び付けを入れる（状態が増えるので、操作は作り直しだけ）
module llm_fine_link {
  import qlock(OPS = Set(1, 2), KINDS = Set("regen"), MODES = Set("add"),
    EXPIRE = "llm", ATOMIC = false, UPSERT_RACE = false, CAN_CRASH = false, PROXY_TIMEOUT = false,
    FIX = "none", LINKER = true).*
}
// 直し方「確かめるだけ」
module llm_fine_check {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add", "replace"),
    EXPIRE = "llm", ATOMIC = false, UPSERT_RACE = true, CAN_CRASH = false, PROXY_TIMEOUT = false,
    FIX = "check", LINKER = false).*
}
// 直し方「確かめて延長する」
module llm_fine_renew {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add", "replace"),
    EXPIRE = "llm", ATOMIC = false, UPSERT_RACE = true, CAN_CRASH = false, PROXY_TIMEOUT = false,
    FIX = "renew", LINKER = false).*
}
// 直し方「確かめて延長する」に、途中で止まる場合を組み合わせる
module llm_fine_renew_c {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add", "replace"),
    EXPIRE = "llm", ATOMIC = false, UPSERT_RACE = true, CAN_CRASH = true, PROXY_TIMEOUT = false,
    FIX = "renew", LINKER = false).*
}
// 直し方「確かめて延長する」でも、DB の読み書きの途中で 15 分が過ぎれば（プロセスが長く止まるなど）、残る
module any_fine_renew {
  import qlock(OPS = Set(1, 2, 3), KINDS = Set("regen", "pubSet", "discSet"), MODES = Set("add", "replace"),
    EXPIRE = "any", ATOMIC = false, UPSERT_RACE = true, CAN_CRASH = false, PROXY_TIMEOUT = false,
    FIX = "renew", LINKER = false).*
}
