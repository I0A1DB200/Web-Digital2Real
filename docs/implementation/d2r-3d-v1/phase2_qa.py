import json
from pathlib import Path
import re
import sys
from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip("/") + "/Frontend/"
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
results = {}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    cases = [
        ("d2r-inspection-cell", "DI_InspectionPresent", "hw:sensor-inspection", "display-conveyor-speed-without-an-encoder", "FC_InspectionDestination"),
        ("cobot", "DI_BoxSensor", "hw:photoeye", "udt-driven-plc-design", "FB_CellControl"),
    ]
    for machine, signal, component, slug, source in cases:
        context = browser.new_context(viewport={"width": 960, "height": 700})
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + "simulators/" + machine + "/?lang=en")
        expect(page.locator("canvas").first).to_be_visible(timeout=30000)
        page.locator("[data-d2r-shell] summary").click()
        panel = page.locator("[data-d2r-panel]")
        for space in ["simulation", "hardware", "software", "diagnostics", "project"]:
            page.locator(f"[data-engineering-space={space}]").click()
            expect(panel).to_be_visible()
            page.screenshot(path=str(out / f"{machine}-{space}.png"), timeout=60000)
        page.locator("[data-engineering-space=diagnostics]").click()
        row = panel.locator(f'[data-engineering-entity="{signal}"]')
        if machine == "cobot":
            expect(row).to_contain_text("Unavailable")
        expected_title = "Pick photoeye" if machine == "cobot" else "Part detection at vision station"
        row.get_by_role("button", name=expected_title, exact=True).click()
        hardware = panel.locator(f'[data-engineering-entity="{component}"]')
        expect(hardware).to_be_focused()
        hardware.get_by_role("button", name=signal, exact=True).click()
        expect(row).to_be_focused()
        page.locator("[data-engineering-space=software]").click()
        expect(panel.locator(".d2r-code").last).to_contain_text(source)
        with page.expect_download() as download:
            panel.get_by_role("button", name="Download canonical source ZIP").click()
        download.value.save_as(out / f"{machine}-canonical.zip")
        note_link = panel.locator(f'a[href$="/note/{slug}"]')
        expect(note_link).to_be_visible()
        with page.expect_popup() as popup:
            note_link.click()
        note = popup.value
        expect(note.locator(".article-viewer h1")).to_be_visible()
        note.locator(".article-viewer__close").click()
        expect(note).to_have_url(re.compile(r"#engineering-notes$"))
        note.close()
        page.locator("[data-engineering-space=diagnostics]").click()
        experience_link = panel.locator('a[href$="/preview/EXP-SENSOR-INTERMITTENT-002"]')
        expect(experience_link).to_be_visible()
        with page.expect_popup() as popup:
            experience_link.click()
        experience = popup.value
        expect(experience.locator(".environment-popover")).to_be_visible()
        experience.close()
        page.locator("[data-d2r-lang=es]").click()
        expect(panel.get_by_role("heading", name="Diagnóstico", exact=True)).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.locator("[data-d2r-shell] summary")).to_be_focused()
        assert not errors, errors
        results[machine] = {
            "spaces": 5, "graph_roundtrip_focus": True, "source_zip": True,
            "note": slug, "experience": "EXP-SENSOR-INTERMITTENT-002",
            "spanish_and_keyboard": True, "page_errors": errors,
        }
        (out / "results.json").write_text(json.dumps(results, indent=2) + "\n")
        context.close()
