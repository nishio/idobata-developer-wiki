"""「非公開の意見を除く」条件を 1 か所ずつ外し、テストが落ちるかを見る。
使い方: python3 hand-mutants.py <backend のフォルダ> <結果の JSON> [--list] [--tests a.test.ts,b.test.ts] [--only id,id] [--jobs 3]
backend の隣に写しを作って壊すので、元のコードは変えない。写しは終わったら消す。"""
import argparse, json, os, pathlib, queue, re, shutil, subprocess, threading
p = argparse.ArgumentParser()
p.add_argument("backend"); p.add_argument("out"); p.add_argument("--list", action="store_true")
p.add_argument("--tests", default="tests/integration/opinionHiding.test.ts"); p.add_argument("--only"); p.add_argument("--extra", action="store_true"); p.add_argument("--jobs", type=int, default=3)
a = p.parse_args()
root = pathlib.Path(a.backend).resolve()
# テスト用の mongod は一時フォルダに DB を作る。/tmp（tmpfs）だと容量が足りず、DB が落ちて結果が狂うため、ディスクに置く
os.environ["TMPDIR"] = str(pathlib.Path.home() / ".cache/idobata-mutation-tmp")
pathlib.Path(os.environ["TMPDIR"]).mkdir(parents=True, exist_ok=True)

def call_end(s, i):  # i は "(" の位置。対応する ")" の次を返す
    d = 0
    for j in range(i, len(s)):
        d += {"(": 1, ")": -1}.get(s[j], 0)
        if d == 0: return j + 1
    raise ValueError

RULES = [("spread", r"\.\.\.shownOpinionCondition,?", None), ("spread", r"\.\.\.notShownOpinionCondition,?", None),
  ("call", r"!?isOpinionShownToParticipants(?=\()", "true"), ("call", r"await includesOpinionNotShown(?=\()", "false"),
  ("call", r"await findOpinionIdsNotShown(?=\()", "([] as never[])"), ("call", r"await isItemStillShown(?=\()", "true"),
  ("prefix", r"await withholdOutput(?=\()", "await (async (o: any) => ({ output: await o, withheld: false }))"),
  ("prefix", r"\.\.\.omitInternalOpinionFields(?=\()", "...((x: any) => x)"),
  ("text", r", toJSON: hideInternalOpinionFieldsInJson", ""),
  ("text", r"(?<=\{ \.\.\.own, )\.\.\.condition(?= \})", ""),
  ("text", r"(?<=    )emitOpinionsChanged\(themeId\);", ""),
  ("text", r"setTimeout\(\(\) => linkItemToQuestions\(opinionId, type\), 0\);", ""),
  ("text", r"(?<=\? \{\} : )shownOpinionCondition", "{}"),
  ("text", r"resolveOpinionVisibility\(visibility\)(?=,)", '"public"')]
# Stryker の生き残りのうち、確かめ直すもの（ファイル, 元の文字列, 壊した文字列）。--extra を付けると、こちらだけを動かす
EXTRA = [
  ("services/debateAnalysisGenerator.ts", "sourceSolutionIds: solutions.map((solution) => solution._id)", "sourceSolutionIds: []"),
  ("services/questionVisualReportGenerator.ts", "sourceSolutionIds: solutions.map((solution) => solution._id)", "sourceSolutionIds: []"),
  ("workers/reportGenerator.ts", "sourceSolutionIds: solutions.map((solution) => solution._id)", "sourceSolutionIds: []"),
  ("services/themeExportService.ts", "restoredAt: hiding.restoredAt?.toISOString() ?? null", "restoredAt: null"),
  ("services/themeImportService.ts", "{ restoredAt: new Date(hiding.restoredAt) }", "{}"),
  ("services/opinionHidingService.ts", "Problem.find({ themeId }).lean()", "Problem.find({}).lean()"),
  ("services/opinionHidingService.ts", "Solution.find({ themeId }).lean()", "Solution.find({}).lean()"),
  ("controllers/opinionHidingController.ts", "if (!(await Theme.exists({ _id: themeId })))", "if (false)"),
  ("services/summarySources.ts", r"/\b[PS]\d+\b/gi", r"/\b[PS]\d\b/gi"),
  ("constants/opinionVisibility.ts", "visibility: { $in: [...SHOWN_VISIBILITIES] },", ""),
  ("constants/opinionVisibility.ts", "visibility: { $nin: [...SHOWN_VISIBILITIES] },", ""),
]
mutants = []
for f in sorted(root.glob("*/*.ts")):
    rel = str(f.relative_to(root))
    if rel.split("/")[0] not in ("controllers", "middleware", "models", "services", "workers") or ".test." in rel: continue
    s = f.read_text()
    for kind, pat, new in RULES:
        for m in re.finditer(pat, s):
            i, j, rep = m.start(), m.end(), new
            if s[s.rfind("\n", 0, i) + 1 : i].lstrip().startswith(("*", "//")): continue
            if kind == "spread": rep = ""
            if kind == "call":
                j = call_end(s, j)
                if m[0].startswith("!"): rep = "!" + rep
            mutants.append(dict(id=f"{rel}:{s.count(chr(10), 0, i) + 1}", file=rel, start=i, end=j, old=" ".join(s[i:j].split())[:90], new=rep))
if a.extra:
    mutants = []
    for rel, old, new in EXTRA:
        s = (root / rel).read_text(); i = s.index(old)
        mutants.append(dict(id=f"{rel}:{s.count(chr(10), 0, i) + 1}", file=rel, start=i, end=i + len(old), old=old, new=new))
if a.only: mutants = [m for m in mutants if m["id"] in a.only.split(",")]
if a.list:
    for m in mutants: print(m["id"], "|", m["old"], "->", m["new"][:50])
    print(len(mutants)); raise SystemExit
q = queue.Queue(); [q.put(m) for m in mutants]
def work(n):
    copy = root.parent / f"{root.name}-hand-{os.getpid()}-{n}"
    shutil.rmtree(copy, ignore_errors=True)
    shutil.copytree(root, copy, symlinks=True, ignore=shutil.ignore_patterns(".stryker-tmp", "reports", "build", "node_modules"))
    if (root / "node_modules").exists(): (copy / "node_modules").symlink_to(root / "node_modules")
    try:
        while True:
            try: m = q.get_nowait()
            except queue.Empty: return
            f = copy / m["file"]; s = f.read_text(); f.write_text(s[:m["start"]] + m["new"] + s[m["end"]:])
            r = subprocess.run(["npx", "vitest", "run", "--bail=1", "--reporter=json", "--outputFile=hand.json", *a.tests.split(",")], cwd=copy, capture_output=True, text=True)
            f.write_text(s)
            try:
                tests = [t for x in json.loads((copy / "hand.json").read_text())["testResults"] for t in x["assertionResults"]]
                m["killedBy"] = [t["fullName"] for t in tests if t["status"] == "failed"]
                m["ran"] = sum(t["status"] in ("passed", "failed") for t in tests)
            except Exception as e: m["error"] = repr(e) + r.stderr[-500:]
            (copy / "hand.json").unlink(missing_ok=True)
            m["status"] = "error" if "error" in m or (r.returncode and not m["killedBy"]) else "killed" if r.returncode else "survived"
            if m["status"] == "error": m["output"] = (r.stdout + r.stderr)[-3000:]
            print(m["status"], m["id"], m["old"], "|", (m.get("killedBy") or [""])[0][:80], flush=True)
    finally: shutil.rmtree(copy, ignore_errors=True)
ts = [threading.Thread(target=work, args=(n,)) for n in range(a.jobs)]
[t.start() for t in ts]; [t.join() for t in ts]
pathlib.Path(a.out).write_text(json.dumps(mutants, ensure_ascii=False, indent=1))
