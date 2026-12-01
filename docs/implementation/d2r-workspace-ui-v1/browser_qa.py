"""Chromium workspace checks. Run with a local repository HTTP server."""
import json
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base, target = sys.argv[1:]
out = Path(target)
out.mkdir(parents=True, exist_ok=True)
results = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    ])
    for machine in ("d2r-inspection-cell", "cobot"):
        for width, height in ((1440, 900), (1024, 768), (390, 844)):
            page = browser.new_page(viewport={"width": width, "height": height}, accept_downloads=True)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" and not msg.text.startswith("Failed to load resource:") else None)
            path = f"{base}/Frontend/simulators/{machine}/?lang=en"
            if machine == "d2r-inspection-cell":
                def expose_clock(route):
                    response = route.fetch()
                    route.fulfill(response=response, body=response.text().replace(
                        "function update(dt){", "window.qaTick = update;\nfunction update(dt){", 1))
                page.route("**/d2r-inspection-cell/?lang=en", expose_clock)
            page.goto(path)
            canvas = page.locator("#stage canvas")
            canvas.wait_for()
            canvas.evaluate("(canvas) => canvas.dataset.qaIdentity = 'one'")
            primary = page.locator("#play" if machine == "cobot" else "#hmiStart")
            primary.scroll_into_view_if_needed()
            assert primary.evaluate("""el => {
              const rect = el.getBoundingClientRect();
              return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
            }""")
            page.evaluate("window.scrollTo(0, 0)")
            if machine == "cobot":
                page.locator("#step").click()
                assert page.locator("#seek").input_value() == "1"
                assert page.locator("#seek").get_attribute("max") == "203"
            else:
                page.locator("#hmiStart").click()
            for space in ("simulation", "hardware", "software", "diagnostics", "project"):
                if width < 721:
                    page.get_by_role("combobox", name="Engineering space").select_option(space)
                else:
                    page.locator(f'[data-engineering-space="{space}"]').click()
                assert page.locator(f'[data-d2r-shell][data-space="{space}"]').count() == 1
                assert page.locator("[data-d2r-shell] > header").count() == 1
                assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
                assert canvas.count() == 1
                if space in ("simulation", "hardware"):
                    assert canvas.is_visible()
                    assert canvas.get_attribute("data-qa-identity") == "one"
                if space == "hardware" and machine == "d2r-inspection-cell":
                    assert page.locator("#topState").get_attribute("data-state") == "paused"
                if space == "software":
                    page.locator(".d2r-code").first.wait_for()
                    if width < 721:
                        explorer = page.get_by_role("button", name="PLC explorer")
                        explorer.click()
                        assert not page.locator(".d2r-code").first.is_visible()
                        page.locator("#d2r-plc-explorer > button").first.click()
                        page.locator(".d2r-code").first.wait_for()
                if space == "diagnostics":
                    assert page.get_by_role("table", name="PLC Watch").is_visible()
                    if machine == "cobot":
                        assert "Unavailable" in page.locator('[data-engineering-entity="DI_BoxSensor"]').inner_text()
                    page.locator('[data-instrument="sequence"]').click()
                    assert not page.get_by_role("table", name="PLC Watch").is_visible()
                    page.locator('[data-instrument="watch"]').click()
                if space == "project":
                    assert page.locator(".d2r-library [data-engineering-entity^='doc:']").count() == 10
                    with page.expect_download() as downloaded:
                        page.locator(".d2r-library li").first.get_by_role("button", name="Download", exact=True).click()
                    assert downloaded.value.suggested_filename == "00.md"
                page.screenshot(path=str(out / f"{machine}-{width}-{space}.png"))
                assert not errors, errors
            if width < 721:
                page.get_by_role("combobox", name="Engineering space").select_option("simulation")
            else:
                page.locator('[data-engineering-space="simulation"]').click()
            status = page.locator(".d2r-status")
            if status.get_attribute("open") is None:
                status.locator("summary").click()
            if machine == "cobot":
                assert page.locator("#seek").input_value() == "1"
                page.locator("#seek").evaluate("(el) => { el.value = el.max; el.dispatchEvent(new Event('input')); }")
                assert page.locator("#s-boxes").inner_text() == "6 / 6"
                if width == 1440:
                    page.locator("#reset").click()
                    assert page.locator("#seek").input_value() == "0"
                    for button_id in ("goto-pick", "goto-place"):
                        page.locator("#" + button_id).click()
                        assert int(page.locator("#seek").input_value()) > 0
            else:
                page.locator("#hmiPause").click()
                states = page.evaluate("""() => {
                  const states = new Set();
                  for (let n = 0; n < 2200; n++) {
                    window.qaTick(.04);
                    const phase = document.querySelector('#status b')?.textContent;
                    if (phase) states.add(phase);
                  }
                  return [...states];
                }""")
                assert set(["FEED", "TRAVEL_VISION", "INSPECT", "TRAVEL_SORT", "SORT_STOP", "DISCHARGE", "PUSH_RETRACT"]).issubset(states)
                assert [page.locator(f"#{id}").inner_text() for id in ["okNum", "nokNum", "totalNum"]] == ["4", "3", "7/7"]
                if width == 1440:
                    tick = "() => { for (let n = 0; n < 500; n++) window.qaTick(.04); }"
                    page.locator("#hmiReset").click()
                    page.locator("#hmiAuto").click()
                    assert "PIEZA" in page.locator("#hmiAuto").inner_text()
                    page.locator("#hmiStart").click()
                    assert page.locator("#hmiReset").is_disabled()
                    page.evaluate(tick)
                    assert page.locator("#totalNum").inner_text() == "1/7"
                    page.locator("#hmiReset").click()
                    page.locator("#hmiAuto").click()
                    page.locator("#hmiStart").click()
                    page.locator("#hmiStop").click()
                    page.evaluate(tick)
                    assert page.locator("#totalNum").inner_text() == "1/7"
                    page.locator("#reset").click()
                    assert page.locator("#totalNum").inner_text() == "0/7"
            page.locator('[data-d2r-lang="es"]').click()
            assert page.locator("[data-d2r-shell]").get_attribute("lang") == "es"
            assert not errors, errors
            results.append({"machine": machine, "viewport": [width, height], "spaces": 5, "errors": errors})
            page.close()
(out / "results.json").write_text(json.dumps(results, indent=2) + "\n")
