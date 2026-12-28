// 同じ会話からの意見の抽出（extractionWorker.ts）と、非公開（opinionHidingService.ts）
//
// 参加者が発言するたびに、その発言から抽出が 1 回走る（前の発言は文脈として渡す）。ここでは、発言 1 に意見が 1 つあり、
// 発言 2 はその言い直しとする。発言ごとに違う意見がある場合（間の発言の意見が抜けないか）は、このモデルに入れていない。
// AI は理想的に振る舞うとする: 「抽出済み」として渡された意見は、もう一度抽出しない。
// SERIAL は直し方の案: 同じ会話の抽出を、前のものが終わってから始める。
module extraction {
  const SERIAL: bool
  pure val JOBS = Set(1, 2)

  // knows: 読んだときに、意見がすでに「抽出済み」だったか
  type Job = { pc: str, knows: bool }
  var jobs: int -> Job
  // 抽出 n が保存した意見。値は公開の状態
  var opinions: int -> str
  // 会話に「抽出済み」として記録された意見
  var recorded: Set[int]

  action init = all {
    jobs' = JOBS.mapBy(_ => { pc: "idle", knows: false }),
    opinions' = Map(),
    recorded' = Set(),
  }
  action read(j: int): bool = all {
    jobs.get(j).pc == "idle",
    JOBS.forall(k => k < j implies jobs.get(k).pc != "idle"),
    SERIAL implies JOBS.forall(k => Set("idle", "done").contains(jobs.get(k).pc)),
    jobs' = jobs.set(j, { pc: "llm", knows: recorded != Set() }),
    opinions' = opinions, recorded' = recorded,
  }
  action save(j: int): bool = all {
    jobs.get(j).pc == "llm",
    jobs' = jobs.set(j, { ...jobs.get(j), pc: if (jobs.get(j).knows) "done" else "record" }),
    opinions' = if (jobs.get(j).knows) opinions else opinions.put(j, "public"),
    recorded' = recorded,
  }
  action record(j: int): bool = all {
    jobs.get(j).pc == "record",
    jobs' = jobs.set(j, { ...jobs.get(j), pc: "done" }),
    recorded' = recorded.union(Set(j)), opinions' = opinions,
  }
  action hide: bool = all {
    opinions.keys().exists(o => opinions.get(o) == "public"),
    nondet o = opinions.keys().filter(o => opinions.get(o) == "public").oneOf()
    opinions' = opinions.set(o, "hidden"),
    jobs' = jobs, recorded' = recorded,
  }
  action step = { nondet j = JOBS.oneOf() any { read(j), save(j), record(j), hide } }

  // 1 つの発言から、同じ意見が 2 つできない
  val noDuplicate = opinions.keys().size() <= 1
  // 非公開にした意見と同じ内容が、公開のまま残っていない
  val hiddenHasNoTwin = not(and {
    opinions.keys().exists(o => opinions.get(o) == "hidden"),
    opinions.keys().exists(o => opinions.get(o) == "public") })
}
module extraction_now    { import extraction(SERIAL = false).* }
module extraction_serial { import extraction(SERIAL = true).* }
