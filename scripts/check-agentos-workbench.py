"""AgentOS 进度 Workbench 的浏览器验收（只读，独立于 DSH A1）。"""
import json
import struct
import sys
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SHOT = ROOT / "specs" / "003-native-delegation" / "workbench.png"
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000/workbench.html"


def main():
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 1000})
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
        page.goto(URL)
        expect(page.get_by_role("heading", level=1)).to_be_visible()
        page.wait_for_timeout(600)
        ledger = (ROOT / "specs" / "003-native-delegation" / "tasks.md").read_text(encoding="utf-8")
        import re as _re
        rows_expected = _re.findall(r"^\|\s*(T\d{2})\s*\|[^|]*\|[^|]*\|[^|]*\|\s*([^|]*?)\s*\|\s*$", ledger, _re.M)
        done_expected = sum(1 for _, st in rows_expected if st.strip().lower() == "done")
        blocked_expected = sum(1 for _, st in rows_expected if st.strip().lower() == "blocked")
        expect(page.locator("#m-eng")).to_have_text(f"{done_expected} / {len(rows_expected)}")
        expect(page.locator("#m-a1")).to_have_text("0 / 5")
        expect(page.locator("#decision-cards .card")).to_have_count(3)
        expect(page.locator("#decision-cards")).to_contain_text("D-001")

        for tab in ["arch", "tasks", "stack", "protocol", "sources", "overview"]:
            btn = page.locator(f'[data-tab="{tab}"]')
            btn.click()
            expect(btn).to_have_attribute("aria-selected", "true")
            expect(page.locator(f"#panel-{tab}")).to_be_visible()

        page.locator('[data-tab="arch"]').click()
        expect(page.get_by_role("img", name="Spec 003 目标架构图")).to_be_visible()
        page.locator('[data-tab="overview"]').click()
        page.screenshot(path=str(SHOT), full_page=True)
        png = SHOT.read_bytes()
        w, h = struct.unpack(">II", png[16:24])

        page.locator('[data-tab="tasks"]').click()
        rows = page.locator("#task-body tr")
        expect(rows).to_have_count(len(rows_expected))
        page.locator('button.filter[data-filter="done"]').click()
        expect(rows.locator("visible=true")).to_have_count(done_expected)
        page.locator('button.filter[data-filter="blocked"]').click()
        expect(rows.locator("visible=true")).to_have_count(blocked_expected)

        page.locator('[data-tab="stack"]').click()
        expect(page.locator("#stack-tiers table").first).to_be_visible()
        stack_text = page.locator("#stack-tiers").inner_text()
        for word in ["pstack", "Spec Kit", "DeepSeek Harness", "yhstack", "Playwright"]:
            assert word in stack_text, f"stack missing {word}"

        page.locator('[data-tab="protocol"]').click()
        ptext = page.locator("#panel-protocol").inner_text()
        assert "Manager" in ptext and "自动" in ptext
        expect(page.locator("#tpl-task")).to_contain_text("task.md")
        expect(page.locator("#protocol-roles .card")).to_have_count(4)

        page.set_viewport_size({"width": 390, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "mobile overflow"
        browser.close()
    assert not errors, errors
    print(json.dumps({"id": "WB", "status": "pass", "tabs": 6, "taskRows": 8,
                      "png": {"width": w, "height": h, "bytes": len(png)}, "errors": errors}))


if __name__ == "__main__":
    main()
