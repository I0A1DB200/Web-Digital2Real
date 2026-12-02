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
            assert canvas.get_attribute("data-camera-fit") == "home"
            page.wait_for_function("document.querySelector('#stage canvas').dataset.cameraExtent")
            extent = json.loads(canvas.get_attribute("data-camera-extent"))
            assert max(extent) <= 1.01, extent
            assert max(extent) >= .65, extent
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
                if width < 761:
                    page.get_by_role("combobox", name="Engineering space").select_option(space)
                else:
                    page.locator(f'[data-engineering-space="{space}"]').click()
                assert page.locator(f'[data-d2r-shell][data-space="{space}"]').count() == 1
                assert page.locator("[data-d2r-shell] > header").count() == 1
                assert page.locator(".d2r-space:visible").count() == 1
                assert page.locator(f".d2r-space.d2r-{space}").is_visible()
                assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
                assert canvas.count() == 1
                if space == "simulation":
                    assert page.locator(".d2r-status-summary").is_visible()
                    if machine == "cobot":
                        assert "Boxes stacked" in page.locator(".d2r-status-summary").inner_text()
                    assert page.locator(".d2r-status").get_attribute("open") is None
                    assert page.locator(".d2r-pathways, .d2r-limits").count() == 0
                    stage = page.locator("#stage").bounding_box()
                    bar = page.locator(".d2r-controls").bounding_box()
                    assert abs(stage["x"] - bar["x"]) <= 1 and abs(stage["width"] - bar["width"]) <= 1
                    assert page.get_by_role("button", name="Home view").locator("svg").count() == 1
                    assert page.get_by_role("button", name="Technical view").locator("svg").count() == 1
                    assert page.locator('[data-d2r-shell] > header img').get_attribute("src").endswith("d2r-logo-editorial-dark.png")
                if space in ("simulation", "hardware"):
                    assert canvas.is_visible()
                    assert canvas.get_attribute("data-qa-identity") == "one"
                if space == "hardware":
                    record = page.locator(".d2r-hardware .d2r-inspector")
                    assert record.locator("section > dl").is_visible()
                    assert not record.locator("details dl").is_visible()
                    tools = page.locator(".d2r-hardware-tabs")
                    assert tools.get_attribute("open") is None
                    assert not tools.locator("table").count()
                    tools.locator(":scope > summary").click()
                    tools.locator("[aria-pressed=true]").wait_for()
                    assert tools.locator("table").count() > 0
                    tools.locator(":scope > summary").click()
                if space == "hardware" and machine == "d2r-inspection-cell":
                    assert page.locator("#topState").get_attribute("data-state") == "paused"
                if space == "software":
                    page.locator(".d2r-code").first.wait_for()
                    if width < 761:
                        page.get_by_role("button", name="PLC explorer").click()
                        assert not page.locator(".d2r-code").first.is_visible()
                    tree = page.locator(".d2r-plc-tree")
                    assert tree.is_visible()
                    assert page.locator('select[aria-label="PLC project block"]').count() == 0
                    block = tree.locator("details").filter(has_text="FB · Function blocks").get_by_role("button").first
                    name = block.inner_text()
                    block.click()
                    assert page.locator(".d2r-center .d2r-code").is_visible()
                    assert page.locator(".d2r-software .d2r-center section > h3").inner_text() == name
                    assert not page.get_by_role("button", name="Calls", exact=True).is_visible()
                    page.get_by_text("Block details", exact=True).click()
                    page.get_by_role("button", name="Calls", exact=True).click()
                    assert page.get_by_role("button", name="Calls", exact=True).get_attribute("aria-pressed") == "true"
                    page.get_by_role("button", name="Variables", exact=True).click()
                if space == "diagnostics":
                    watch = page.get_by_role("table", name="PLC Watch")
                    assert watch.is_visible()
                    assert watch.locator("[data-engineering-ref]").count() == 0
                    assert not page.locator(".d2r-watch-layout .d2r-inspector").is_visible()
                    selected = "DI_BoxSensor" if machine == "cobot" else "DI_InspectionPresent"
                    watch.get_by_role("button", name=selected, exact=True).click()
                    inspector = page.locator(".d2r-watch-layout .d2r-inspector")
                    assert selected in inspector.inner_text()
                    assert inspector.locator("[data-engineering-ref]").count() > 0
                    if machine == "cobot":
                        assert "Unknown" in inspector.inner_text()
                    assert watch.get_by_text("BOOL", exact=True).first.evaluate("el => getComputedStyle(el).whiteSpace") == "nowrap"
                    inspector.get_by_role("button", name="Close details").click()
                    assert not inspector.is_visible()
                    assert watch.get_by_role("button", name=selected, exact=True).evaluate("el => el === document.activeElement")
                    watch.get_by_role("button", name=selected, exact=True).click()
                    assert page.locator("[data-instrument], .d2r-trace-plot").count() == 0
                    typed = page.get_by_role("combobox", name="Data type")
                    typed.select_option("BOOL")
                    assert all(row.locator("td").nth(1).inner_text() == "BOOL" for row in watch.locator("tbody tr:visible").all())
                    typed.select_option("all")
                if space == "project":
                    assert page.locator(".d2r-library [data-engineering-entity^='doc:']").count() == 10
                    assert page.locator(".d2r-library details, .d2r-library [data-engineering-ref]").count() == 0
                    with page.expect_download() as downloaded:
                        page.locator(".d2r-library li").first.get_by_role("button", name="Download", exact=True).click()
                    assert downloaded.value.suggested_filename == "00.pdf"
                    assert Path(downloaded.value.path()).read_bytes().startswith(b"%PDF-")
                page.evaluate("""() => new Promise(resolve => {
                    window.scrollTo(0, 0);
                    requestAnimationFrame(() => requestAnimationFrame(resolve));
                })""")
                page.screenshot(path=str(out / f"{machine}-{width}-{space}.png"))
                assert not errors, errors
            if width < 761:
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
