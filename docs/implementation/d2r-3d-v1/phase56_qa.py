import csv
import io
import json
from pathlib import Path
import sys
from xml.etree import ElementTree as ET
import zipfile

from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip("/") + "/Frontend/simulators/"
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
results = {}
cases = [
    ("d2r-inspection-cell", "IC", "DI_InspectionPresent", "%I0.1", 14, 13),
    ("cobot", "CB", "DI_BoxSensor", "%I0.0", 7, 27),
]

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    ])
    for machine, prefix, tag, address, channels, sources in cases:
        page = browser.new_page(viewport={"width": 1100, "height": 800})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        # Chromium headless cannot show a native print dialog. Observe the iframe's vector content.
        page.add_init_script("""window.print = () => {
          if (window !== parent) parent.document.body.dataset.engPrinted = String(!!document.querySelector('svg'));
          window.dispatchEvent(new Event('afterprint'));
        }""")
        page.goto(base + machine + "/?lang=en")
        expect(page.locator("canvas").first).to_be_visible(timeout=30000)
        launcher = page.locator("[data-d2r-shell] > summary")
        launcher.click()
        page.locator("[data-engineering-space=hardware]").click()
        drawing = page.locator("[data-eng-drawings]")
        drawing.get_by_role("combobox", name="Drawing discipline").select_option("electrical")
        drawing.get_by_role("searchbox", name="Search drawing references").fill(tag)
        sheet_id = f"drawing:{prefix}-E02"
        sheet = drawing.locator(f'[data-engineering-entity="{sheet_id}"]')
        sheet.locator(":scope > summary").click()
        expect(sheet.get_by_role("img")).to_be_visible()
        sheet.get_by_role("button", name="Zoom in").click()
        expect(sheet.get_by_text("125%", exact=True)).to_be_visible()
        sheet.get_by_role("button", name="Pan right").click()
        assert sheet.locator(".d2r-drawing-viewport").evaluate("(el) => el.scrollLeft") > 0
        page.screenshot(path=out / f"{machine}-electrical.png", timeout=60000)
        with page.expect_download() as event:
            sheet.get_by_role("button", name="Download SVG").click()
        svg = out / f"{prefix}-E02-en.svg"
        event.value.save_as(svg)
        assert address in svg.read_text() and tag in svg.read_text()
        assert ET.parse(svg).getroot().tag.endswith("svg")
        sheet.get_by_role("button", name="Print drawing").click()
        expect(page.locator("body")).to_have_attribute("data-eng-printed", "true")
        sheet.locator("[data-drawing-links] summary").click()
        sheet.locator(f'[data-engineering-ref="terminal:{tag}"]').click()
        terminal = page.locator(f'[data-engineering-entity="terminal:{tag}"]')
        expect(terminal).to_be_focused()
        terminal.locator(f'[data-engineering-ref="io:{tag}"]').click()
        channel = page.locator(f'[data-engineering-entity="io:{tag}"]')
        expect(channel).to_be_focused()
        channel.locator(f'[data-engineering-ref="terminal:{tag}"]').click()
        expect(terminal).to_be_focused()
        page.screenshot(path=out / f"{machine}-trace.png", timeout=60000)
        dossier = page.locator("[data-eng-dossier]")
        chapters = dossier.locator('[data-eng-section="chapters"]')
        chapters.locator(":scope > summary").click()
        expect(chapters.locator(":scope > details")).to_have_count(10)
        brief = chapters.locator('[data-engineering-entity="doc:00"]')
        brief.locator(":scope > summary").click()
        expect(brief).to_contain_text("educational")
        page.screenshot(path=out / f"{machine}-dossier.png", timeout=60000)
        with page.expect_download() as event:
            dossier.get_by_role("button", name="Download ENG-R01 ZIP").click()
        archive = out / f"{machine}-ENG-R01.zip"
        event.value.save_as(archive)
        with zipfile.ZipFile(archive) as package:
            assert package.testzip() is None
            entries = package.namelist()
            assert len(entries) == len(set(entries))
            assert len([path for path in entries if path.startswith("drawings/es/")]) == 7
            assert len([path for path in entries if path.startswith("dossier/en/")]) == 10
            assert len([path for path in entries if path.startswith("software/") and path.endswith((".scl", ".udt", ".db"))]) == sources
            for path in entries:
                if path.endswith(".svg"):
                    assert ET.fromstring(package.read(path)).tag.endswith("svg")
            protocols = list(csv.DictReader(io.StringIO(package.read("register/en/protocols.csv").decode("utf-8-sig"))))
            assert sum(row["Status"] == "pending" for row in protocols) == 4
            assert all(not row["Observed"] for row in protocols if row["Status"] == "pending")
            assert package.read(f"drawings/en/{prefix}-E02.svg") == svg.read_bytes()
        page.locator("[data-d2r-lang=es]").click()
        page.set_viewport_size({"width": 390, "height": 844})
        expect(dossier.get_by_role("button", name="Descargar ZIP ENG-R01")).to_be_visible()
        mechanical = page.locator(f'[data-engineering-entity="drawing:{prefix}-M01"]')
        mechanical.locator(":scope > summary").click()
        expect(mechanical.get_by_role("img")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=out / f"{machine}-mobile-layout.png", timeout=60000)
        page.keyboard.press("Escape")
        expect(launcher).to_be_focused()
        assert not errors, errors
        results[machine] = {"drawings": 7, "chapters": 10, "functional_terminals": channels,
            "svg_zoom_pan_print_frame": True, "zip": True, "bidirectional_terminal": True,
            "spanish_mobile_keyboard": True, "page_errors": errors}
        (out / "results.json").write_text(json.dumps(results, indent=2) + "\n")
        page.close()
