"""Verify live Watch handoff using the machines' normal runtime commands."""
import re
import sys
from playwright.sync_api import expect, sync_playwright

base, = sys.argv[1:]
machines = (
    ("d2r-inspection-cell", "#hmiStart", "DB_StageElapsed", "DI_InspectionPresent"),
    ("cobot", "#play", "DB_ScanIndex", None),
)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    ])
    for machine, start, variable, digital in machines:
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.goto(f"{base}/Frontend/simulators/{machine}/?lang=en")
        expect(page.locator("#stage canvas")).to_be_visible(timeout=20000)
        spaces = page.get_by_role("combobox", name="Engineering space")
        resume = page.get_by_role("button", name="Resume execution")
        spaces.select_option("diagnostics")
        expect(resume).to_have_count(0)
        spaces.select_option("simulation")
        page.locator(start).click()
        spaces.select_option("diagnostics")
        expect(resume).to_be_visible()
        reading = page.locator(f'tr[data-engineering-entity="{variable}"] td').first
        watch = page.get_by_role("table", name="PLC Watch")
        bounds = watch.locator("..").bounding_box()
        value_header = watch.get_by_role("columnheader", name="Value").bounding_box()
        assert value_header["x"] + value_header["width"] <= bounds["x"] + bounds["width"]
        paused = reading.inner_text()
        assert float(paused.replace(",", "")) >= 0
        resume.click()
        expect(reading).not_to_have_text(paused, timeout=8000)
        page.get_by_role("button", name="Pause execution").click()
        paused = reading.inner_text()
        expect(reading).to_have_text(paused)
        page.wait_for_timeout(650)
        expect(reading).to_have_text(paused)
        page.get_by_text("Selected variables", exact=True).click()
        selected = page.get_by_role("checkbox", name=variable, exact=True)
        selected.uncheck()
        expect(reading).to_be_hidden()
        selected.check()
        expect(reading).to_be_visible()
        if digital:
            expect(page.locator(f'tr[data-engineering-entity="{digital}"] td').first).to_have_text(re.compile("^(TRUE|FALSE)$"))
        print(f"{machine}: explicit resume, live {variable}, stable pause", flush=True)
        page.close()
