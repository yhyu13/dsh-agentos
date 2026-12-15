"""Read-only workbench acceptance, separate from native DSH A1."""

import argparse
import json
from pathlib import Path
import struct

from playwright.sync_api import expect, sync_playwright


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--screenshot", type=Path)
    args.add_argument("--diagram", type=Path)
    args.add_argument("--expect-total", type=int, default=8)
    options = args.parse_args()
    path = Path(__file__).with_name("workbench.html")
    errors = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 1000})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(path.as_uri())
        expect(page.get_by_role("heading", level=1)).to_be_visible()
        diagram = page.get_by_role("img", name="Spec 003 目标架构图")
        expect(diagram).to_be_visible()
        rows = page.locator('table[aria-labelledby="ledger-heading"] tbody tr')
        expect(rows).to_have_count(options.expect_total)
        done = rows.locator("xpath=self::tr[@data-status='done']").count()
        blocked = rows.locator("xpath=self::tr[@data-status='blocked']").count()
        expect(page.locator("#done")).to_have_text(f"{done} / {options.expect_total}")
        expect(page.locator("#gate")).to_have_text("0 / 5")
        status_checks = {"完成": done, "未完成": options.expect_total - done, "阻塞": blocked, "全部": options.expect_total}
        for label, count in status_checks.items():
            button = page.get_by_role("button", name=label, exact=True)
            button.focus()
            button.press("Enter")
            expect(button).to_have_attribute("aria-pressed", "true")
            expect(rows.locator("visible=true")).to_have_count(count)
        data = {"assertions": "all four filters via keyboard; metric matches rows; A1 remains separate"}
        if options.screenshot:
            assert options.screenshot.parent.is_dir(), "screenshot parent must exist"
            page.screenshot(path=str(options.screenshot), full_page=True)
            png = options.screenshot.read_bytes()
            width, height = struct.unpack(">II", png[16:24])
            assert (png[:8] == b"\x89PNG\r\n\x1a\n" and width == 1440 and height >= 1000 and len(png) >= 20000)
            data["png"] = {"width": width, "height": height, "bytes": len(png)}
        if options.diagram:
            assert options.diagram.parent.is_dir(), "diagram parent must exist"
            png = diagram.screenshot(path=str(options.diagram))
            width, height = struct.unpack(">II", png[16:24])
            assert width >= 960 and height >= 225 and len(png) >= 12000
            data["diagram"] = {"width": width, "height": height, "bytes": len(png)}
        page.set_viewport_size({"width": 390, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth"), "mobile document overflows"
        page.get_by_role("button", name="阻塞", exact=True).click()
        expect(rows.locator("visible=true")).to_have_count(blocked)
        browser.close()
    assert not errors, errors
    print(json.dumps({"id": "W01", "status": "pass", "detail": data, "evidence": str(path)}))


if __name__ == "__main__":
    main()
