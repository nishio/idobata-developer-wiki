// 重要論点の下書きの作り直し・公開・破棄（questionSetService.ts、questionDraftService.ts、questionGenerator.ts）
//
// DB の 1 回の読み書きを 1 つの遷移にする。論点は文（TEXTS）で一意なので、文をそのまま ID に使う。
// ロックは 1 つ。CAN_EXPIRE が true なら、操作の途中で期限（15 分）が切れることがある。
// CAN_CRASH が true なら、操作は途中で止まることがある（ロックは外れる。例外でも、再起動の後の期限切れでも同じ）。
// UNMARK: 同じ文の下書きを再利用するときに、削除の印を外す。
// OWN_MARK: 論点本体を消すのは、自分の付けた印が残っているときだけにする。
module drafts {
  const CAN_EXPIRE: bool
  const CAN_CRASH: bool
  const UNMARK: bool
  const OWN_MARK: bool

  pure val TEXTS = Set("A", "B")
  pure val OPS = Set(1, 2)

  // created は、どの操作が作ったか（0 は最初からある）。作り直しは「自分より前に作られた下書き」を消す
  // mark は、削除の印を付けた操作（0 は印なし）
  type Q = { status: str, mark: int, created: int }
  // want: 今回 LLM が返した文。saved: 保存した文。stale: 消す予定の文
  type Op = { pc: str, want: Set[str], saved: Set[str], stale: Set[str], cur: str }

  var qs: str -> Q
  var ops: int -> Op
  var lock: int          // 0 は印なし
  // 作り直しが成功と答えた直後の、保存したはずの論点。ほかの操作が始まるまで見る
  var promised: Set[str]
  // これまでに公開した論点
  var published: Set[str]

  pure val idle = { pc: "idle", want: Set(), saved: Set(), stale: Set(), cur: "" }

  action init = all {
    qs' = Map("A" -> { status: "draft", mark: 0, created: 0 }),
    ops' = OPS.mapBy(_ => idle),
    lock' = 0,
    promised' = Set(),
    published' = Set(),
  }

  action start(o: int): bool = all {
    ops.get(o).pc == "idle",
    or { lock == 0, CAN_EXPIRE },
    // 操作は 1 回ずつ。番号の順に始まる
    OPS.forall(p => p < o implies ops.get(p).pc != "idle"),
    lock' = o,
    promised' = Set(), published' = published,
    qs' = qs,
    nondet want = TEXTS.powerset().exclude(Set(Set())).oneOf()
    ops' = ops.set(o, { ...idle, pc: "save", want: want }),
  }

  // saveDraftQuestion: 文で upsert する。すでにあれば何も変えない
  action save(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "save",
      op.want.exclude(op.saved).size() > 0,
      nondet t = op.want.exclude(op.saved).oneOf()
      all {
        qs' = if (qs.keys().contains(t))
                qs.set(t, { ...qs.get(t), mark: if (UNMARK) 0 else qs.get(t).mark })
              else qs.put(t, { status: "draft", mark: 0, created: o }),
        ops' = ops.set(o, { ...op, saved: op.saved.union(Set(t)) }),
      },
      lock' = lock, promised' = promised, published' = published,
    }
  }

  action findStale(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "save", op.saved == op.want,
      ops' = ops.set(o, { ...op, pc: "delete",
        stale: qs.keys().filter(t => and {
          qs.get(t).status == "draft", not(op.saved.contains(t)), qs.get(t).created < o }) }),
      qs' = qs, lock' = lock, promised' = promised, published' = published,
    }
  }

  action mark(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "delete", op.cur == "", op.stale.size() > 0,
      nondet t = op.stale.oneOf()
      val hit = qs.keys().contains(t) and qs.get(t).status == "draft"
      all {
        qs' = if (hit) qs.set(t, { ...qs.get(t), mark: o }) else qs,
        ops' = ops.set(o, { ...op, stale: op.stale.exclude(Set(t)), cur: if (hit) t else "" }),
      },
      lock' = lock, promised' = promised, published' = published,
    }
  }

  action remove(o: int): bool = {
    val op = ops.get(o)
    val hit = not(OWN_MARK) or (qs.keys().contains(op.cur) and qs.get(op.cur).mark == o)
    all {
      op.pc == "delete", op.cur != "",
      qs' = if (hit) qs.keys().exclude(Set(op.cur)).mapBy(t => qs.get(t)) else qs,
      ops' = ops.set(o, { ...op, cur: "" }),
      lock' = lock, promised' = promised, published' = published,
    }
  }

  action finish(o: int): bool = {
    val op = ops.get(o)
    all {
      op.pc == "delete", op.cur == "", op.stale == Set(),
      ops' = ops.set(o, { ...op, pc: "done" }),
      lock' = if (lock == o) 0 else lock,
      promised' = op.saved, published' = published,
      qs' = qs,
    }
  }

  action crash(o: int): bool = all {
    CAN_CRASH,
    Set("save", "delete").contains(ops.get(o).pc),
    ops' = ops.set(o, { ...ops.get(o), pc: "crashed" }),
    lock' = if (lock == o) 0 else lock,
    qs' = qs, promised' = promised, published' = published,
  }

  // publishDraftQuestion: 印の付いた下書きは公開しない
  action publish: bool = {
    val open = qs.keys().filter(t => qs.get(t).status == "draft" and qs.get(t).mark == 0)
    all {
      lock == 0,
      open.size() > 0,
      nondet t = open.oneOf()
      all {
        qs' = qs.set(t, { ...qs.get(t), status: "published" }),
        published' = published.union(Set(t)),
      },
      ops' = ops, lock' = lock, promised' = promised,
    }
  }

  action step = {
    nondet o = OPS.oneOf()
    any { start(o), save(o), findStale(o), mark(o), remove(o), finish(o), crash(o), publish }
  }

  // 作り直しが成功と答えたら、保存した論点はすべて残っている
  val savedRemain = promised.forall(t => qs.keys().contains(t))
  // しかも、公開できる（削除の印が残っていない）
  val savedPublishable = promised.forall(t =>
    qs.keys().contains(t) implies qs.get(t).mark == 0)
  // 公開した論点は消えない（消すのは下書きだけ、という約束）
  val publishedRemain = published.forall(t => qs.keys().contains(t))
  // 公開した論点に、削除の印は付いていない
  val publishedNotMarked = qs.keys().forall(t => qs.get(t).status == "published" implies qs.get(t).mark == 0)
}

module drafts_normal { import drafts(CAN_EXPIRE = false, CAN_CRASH = false, UNMARK = false, OWN_MARK = false).* }
module drafts_crash  { import drafts(CAN_EXPIRE = false, CAN_CRASH = true,  UNMARK = false, OWN_MARK = false).* }
module drafts_expire { import drafts(CAN_EXPIRE = true,  CAN_CRASH = false, UNMARK = false, OWN_MARK = false).* }
module drafts_unmark { import drafts(CAN_EXPIRE = true,  CAN_CRASH = true,  UNMARK = true,  OWN_MARK = false).* }
module drafts_fixed  { import drafts(CAN_EXPIRE = false, CAN_CRASH = true,  UNMARK = true,  OWN_MARK = true).* }
module drafts_fixed_expire { import drafts(CAN_EXPIRE = true, CAN_CRASH = true, UNMARK = true, OWN_MARK = true).* }
