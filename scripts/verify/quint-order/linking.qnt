// 意見を直す（extractionWorker.ts の updates）・非公開・元に戻すと、裏で走る結び付け（linkingWorker.ts）
//
// 意見は 1 つ、論点は 1 つ。文は版の番号で表す。直す・元に戻すたびに、結び付けが 1 本始まる。
// 結び付けは、始めに読んだ文を最後まで使う。AI の返事は、文ごとに違う判定（ここでは文の版そのもの）とする。
// FIXED は直し方の案: 結び付けを保存する前に、版が変わっていないことを確かめる。
module linking {
  const FIXED: bool
  pure val RUNS = Set(1, 2, 3)
  type Run = { pc: str, text: int }

  var version: int
  var hidden: bool
  var runs: int -> Run
  // 論点との結び付きが、どの版の文で判定されたか（0 は結び付き無し）
  var link: int

  action init = all {
    version' = 1, hidden' = false, link' = 0,
    runs' = RUNS.mapBy(r => { pc: if (r == 1) "start" else "unused", text: 0 }),
  }
  // 新しい結び付けを始める
  def spawn(rs: int -> Run): int -> Run = {
    val free = rs.keys().filter(r => rs.get(r).pc == "unused")
    rs.keys().mapBy(r => if (free.contains(r) and free.forall(x => r <= x)) { pc: "start", text: 0 } else rs.get(r))
  }
  val canSpawn = RUNS.exists(r => runs.get(r).pc == "unused")
  def goto(r: int, pc: str): int -> Run = runs.set(r, { ...runs.get(r), pc: pc })
  def same(r: int): bool = FIXED implies runs.get(r).text == version

  action edit = all { canSpawn, version' = version + 1, runs' = spawn(runs),
    hidden' = hidden, link' = link }
  action hide = all { not(hidden), hidden' = true,
    version' = version, runs' = runs, link' = link }
  action restore = all { hidden, canSpawn, hidden' = false, runs' = spawn(runs),
    version' = version, link' = link }

  action read(r: int): bool = all { runs.get(r).pc == "start",
    runs' = runs.set(r, { pc: if (hidden) "done" else "check", text: version }),
    version' = version, hidden' = hidden, link' = link }
  action check(r: int): bool = all { runs.get(r).pc == "check",
    runs' = goto(r, if (hidden) "done" else "llm"),
    version' = version, hidden' = hidden, link' = link }
  action upsert(r: int): bool = all { runs.get(r).pc == "llm",
    runs' = goto(r, "done"), link' = if (same(r)) runs.get(r).text else link,
    version' = version, hidden' = hidden }

  action step = { nondet r = RUNS.oneOf()
    any { edit, hide, restore, read(r), check(r), upsert(r) } }

  val quiet = RUNS.forall(r => Set("unused", "done").contains(runs.get(r).pc))
  // 裏の処理がすべて終わり、公開中なら、結び付きは今の文で判定したもの
  val linkIsFresh = (quiet and not(hidden)) implies link == version
}
module linking_now   { import linking(FIXED = false).* }
module linking_fixed { import linking(FIXED = true).* }
