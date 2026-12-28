"""base から変わった行だけを Stryker の対象にした設定を出す。使い方: backend で python3 make-stryker-config.py <base> > stryker.changed.json"""
import json, re, subprocess, sys
base = sys.argv[1]
diff = subprocess.run(["git", "diff", "-U0", "--relative", base, "HEAD", "--", "."], capture_output=True, text=True, check=True).stdout
skip = re.compile(r"test|^types/|^scripts/|^constants/defaultPrompts|^models/(?!sourceOrigin)")
mutate, name = [], None
for line in diff.splitlines():
    if line.startswith("+++ "):
        name = line[6:] if line.startswith("+++ b/") else None
        if name and (not name.endswith(".ts") or skip.search(name)):
            name = None
    m = re.match(r"@@ -\S+ \+(\d+)(?:,(\d+))? @@", line)
    if m and name:
        start, n = int(m[1]), int(m[2] or 1)
        if n:
            mutate.append(f"{name}:{start}-{start + n - 1}")
config = json.load(open("stryker.config.json"))
config.update(mutate=mutate, concurrency=4, vitest={"configFile": "vitest.stryker.config.ts"}, ignoreStatic=True, reporters=["clear-text", "json"], jsonReporter={"fileName": "reports/mutation/changed.json"})
json.dump(config, sys.stdout, indent=2)
