from playwright.sync_api import sync_playwright
F = "http://localhost:18080"; tid = open("/out/theme_id").read().strip(); qid = open("/out/qid").read().strip()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1280, "height": 900}); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
    pg.goto(F + "/"); pg.wait_for_timeout(4000); pg.screenshot(path="/out/top.png")
    pg.goto(f"{F}/themes/{tid}/questions/{qid}"); pg.wait_for_timeout(5000); pg.screenshot(path="/out/question.png", full_page=False)
    tabs = [t for t in pg.inner_text("body").split("\n") if t.strip()][:60]
    print(" | ".join(tabs)[:900])
    for name in ["イラストまとめ", "論点まとめ", "市民意見レポート例"]:
        loc = pg.get_by_text(name, exact=True)
        if loc.count():
            loc.first.click(); pg.wait_for_timeout(3000)
            pg.screenshot(path=f"/out/tab_{name}.png")
            print(name, "tab ok")
        else:
            print(name, "tab not found")
    print("page errors:", errs)
    b.close()
