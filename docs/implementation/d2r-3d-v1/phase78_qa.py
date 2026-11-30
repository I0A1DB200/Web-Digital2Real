"""Run from the repository with python -m http.server and Playwright installed."""
import json
import re
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
root = sys.argv[2].rstrip("/") + "/Frontend/"
results = []
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path="/usr/bin/chromium", args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    ])
    for machine, folder in (("IC", "d2r-inspection-cell"), ("CB", "cobot")):
        context = browser.new_context(viewport={"width": 1280, "height": 820})
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(root + f"simulators/{folder}/?lang=en")
        page.locator("[data-d2r-shell] > summary").click()
        page.get_by_role("button", name="Diagnostics", exact=True).click()
        watch = page.get_by_role("table", name="PLC Watch")
        watch.wait_for()
        signal = "DI_InspectionPresent" if machine == "IC" else "DI_VacuumOk"
        page.get_by_role("searchbox", name="Filter variables").fill(signal)
        assert watch.locator("tbody tr:visible").count() == 1
        if machine == "CB":
            assert "Unavailable" in watch.locator("tbody tr:visible").inner_text()
            assert page.get_by_role("slider", name="Sample marker").get_attribute("max") == "203"
        links = page.get_by_role("link", name="Open diagnostic Experience")
        links.last.wait_for()
        assert links.count() == 3
        page.screenshot(path=str(out / f"{machine}-watch.png"))
        for index in range(1, 4):
            case = f"{machine}-DIAG-{index:02}"
            page.goto(root + "index.html#experience-lab/scenario/" + case)
            link = page.locator(".experience-simulator-context")
            link.wait_for()
            for _ in range(3):
                if page.locator(".experience-decision").count():
                    break
                page.locator(".experience-action--primary").click()
            intro = page.locator(".experience-decision").all_inner_texts()
            assert len(intro) == 2, page.locator(".experience-panel").all_inner_texts()
            if index == 1:
                with context.expect_page() as tab:
                    link.click()
                inspection = tab.value
                snapshot = inspection.locator(f'[data-scenario-snapshot="{case}"]')
                snapshot.wait_for()
                assert "scenario" in snapshot.inner_text().lower() or "escenario" in snapshot.inner_text().lower()
                inspection.close()
                assert page.locator(".experience-decision").all_inner_texts() == intro
            page.locator(".experience-decision").nth(0).click()
            for _ in range(3):
                if page.locator(".experience-decision").count():
                    break
                page.locator(".experience-action--primary").click()
            assert page.locator(".experience-decision").all_inner_texts() == intro
            completion = page.get_by_role("heading", name=re.compile("Technical debrief|Debrief técnico"))
            for stage in range(4):
                page.locator(".experience-decision").nth(1 - stage % 2).click()
                for _ in range(3):
                    if page.locator(".experience-decision").count() or completion.count():
                        break
                    page.locator(".experience-action--primary").click()
            completion.wait_for()
            if index == 1:
                page.screenshot(path=str(out / f"{machine}-completion.png"))
            completion.locator("..").get_by_role("button").last.click()
            assert page.locator(".experience-simulator-context").get_attribute("href") == link.get_attribute("href")
            assert not errors, errors
            results.append({"case": case, "retry": True, "completion": True, "restart": True, "context": index == 1})
        context.close()
    browser.close()
(out / "results.json").write_text(json.dumps(results, indent=2) + "\n")
