import json, time
from playwright.sync_api import sync_playwright
A = "http://localhost:18081"; tid = open("/out/theme_id").read().strip()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
    pg.goto(A + "/login"); pg.fill("#email", "admin@example.org"); pg.fill("#password", "long-password-1")
    pg.click("button[type=submit]"); pg.wait_for_timeout(2000)
    pg.goto(f"{A}/themes/{tid}"); pg.wait_for_timeout(3000)
    btn = pg.get_by_role("button", name="生成する")
    print("generate buttons:", btn.count())
    btn.first.click(); pg.wait_for_timeout(2000)
    print("after click:", [t for t in pg.inner_text("body").split("\n") if "生成" in t][:4])
    tok = pg.evaluate("() => localStorage.getItem('auth_token')")
    t0 = time.time(); qs = []
    while time.time() - t0 < 240:
        qs = pg.request.get(f"{A}/api/themes/{tid}/questions").json()
        if qs: break
        time.sleep(10)
    print(f"questions after {time.time()-t0:.0f}s: {len(qs)}")
    for q in qs: print("  Q:", q.get("questionText","")[:90])
    json.dump(qs, open("/out/questions.json","w"), ensure_ascii=False)
    print("page errors:", errs)
    b.close()
