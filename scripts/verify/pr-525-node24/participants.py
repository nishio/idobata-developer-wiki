import json, sys, time
from playwright.sync_api import sync_playwright
F, A = "http://localhost:18080", "http://localhost:18081"
people = [
  ["近所の公園にベンチが少なくて、子どもを見守るときに座る場所がないのが困っています。", "木陰のベンチが何台かあるだけでも、夏に使いやすくなると思います。"],
  ["夜の公園は暗くて、犬の散歩で通るのが少し怖いです。", "街灯を増やすか、センサーライトを付けてほしいです。予算がかかるなら一部だけでも。"],
  ["ボール遊び禁止の看板が多くて、小学生が遊ぶ場所がありません。", "時間帯を決めてボール遊びを認めるなど、近所の人と話し合って決められるとよいと思います。"],
]
with sync_playwright() as p:
    b = p.chromium.launch()
    # admin: login through the UI and create the theme with the token
    pg = b.new_page()
    pg.goto(A + "/login"); pg.fill("#email", "admin@example.org"); pg.fill("#password", "long-password-1")
    pg.click("button[type=submit]"); pg.wait_for_timeout(2000)
    tok = pg.evaluate("() => localStorage.getItem('auth_token')")
    r = pg.request.post(A + "/api/themes", headers={"Authorization": f"Bearer {tok}"},
        data={"title": "近所の公園をもっと使いやすく", "slug": "park", "description": "近所の公園について、困っていることや、こうなったらいいと思うことを話してください。", "isActive": True})
    tid = r.json()["_id"]; print("theme", r.status, tid, flush=True)
    for i, msgs in enumerate(people):
        ctx = b.new_context(); u = ctx.new_page(); errs = []
        u.on("pageerror", lambda e: errs.append(str(e)[:150]))
        u.goto(f"{F}/themes/{tid}"); u.wait_for_timeout(3000)
        for m in msgs:
            before = u.inner_text("body")
            box = u.locator("textarea").first; box.fill(m); box.press("Enter")
            t0 = time.time(); reply = ""
            while time.time() - t0 < 90:
                u.wait_for_timeout(2000)
                now = u.inner_text("body")
                if len(now) > len(before) + len(m) + 20 and box.is_enabled():
                    reply = now[len(before):] if now.startswith(before[:200]) else now[-400:]
                    break
            print(f"person{i+1} sent: {m[:20]}… reply after {time.time()-t0:.0f}s: {reply.strip().replace(chr(10),' / ')[-160:]}", flush=True)
        print(f"person{i+1} page errors: {errs}", flush=True)
        ctx.close()
    open("/out/theme_id", "w").write(tid); open("/out/token", "w").write(tok)
    b.close()
