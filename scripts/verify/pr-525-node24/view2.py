from playwright.sync_api import sync_playwright
F = "http://localhost:18080"; tid = open("/out/theme_id").read().strip(); qid = open("/out/qid").read().strip()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1280, "height": 1000})
    pg.goto(f"{F}/themes/{tid}/questions/{qid}"); pg.wait_for_timeout(5000)
    h = pg.get_by_text("生成されたレポート").first; h.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    btns = [t.strip() for t in pg.locator("button, [role=tab]").all_inner_texts() if t.strip()]
    print("buttons/tabs:", btns[:40])
    pg.screenshot(path="/out/reports.png")
    for name in ["イラスト", "レポート例", "市民意見レポート"]:
        loc = pg.locator("button, [role=tab]").filter(has_text=name)
        if loc.count():
            loc.first.click(); pg.wait_for_timeout(4000); pg.screenshot(path=f"/out/r_{name}.png"); print("clicked", name)
    b.close()
