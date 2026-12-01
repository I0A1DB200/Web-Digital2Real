import csv
import json
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip("/") + "/Frontend/simulators/"
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)

cases = [
    ("d2r-inspection-cell", "hw:sensor-inspection", "DI_InspectionPresent", "%I0.1", 18, 14),
    ("cobot", "hw:photoeye", "DI_BoxSensor", "%I0.0", 13, 7),
]
results = {}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for machine, hardware, signal, address, parts, channels in cases:
        page = browser.new_page(viewport={"width": 1100, "height": 800})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + machine + "/?lang=en")
        expect(page.locator("canvas").first).to_be_visible(timeout=30000)
        page.locator("[data-d2r-shell] > summary").click()
        page.locator("[data-engineering-space=hardware]").click()
        panel = page.locator("[data-d2r-panel]")
        view = lambda kind: panel.locator(f'[data-hardware-view="{kind}"]')
        page.screenshot(path=out / f"{machine}-explorer.png", timeout=60000)
        for kind in ["bom", "configuration", "network", "io"]:
            feature = view(kind)
            feature.locator("summary").click()
            expect(feature.locator("table").first).to_be_visible()
            if kind == "network":
                expect(feature.get_by_role("region", name="Logical exchange without offsets")).to_be_visible()
            page.screenshot(path=out / f"{machine}-{kind}.png", timeout=60000)
            if kind in ["bom", "io"]:
                with page.expect_download() as download:
                    feature.get_by_role("button", name="Export CSV", exact=True).click()
                file = out / f"{machine}-{kind}.csv"
                download.value.save_as(file)
                with file.open(encoding="utf-8-sig", newline="") as handle:
                    rows = list(csv.DictReader(handle))
                assert len(rows) == (parts if kind == "bom" else channels), (machine, kind, len(rows))
                if kind == "io":
                    row = next(row for row in rows if row["Tag"] == signal)
                    assert row["Proposed address"] == address
                    assert row["Proposed electrical interface"].startswith("24 V DC")
                    if machine == "cobot":
                        assert row["Provenance"] == "Absent from trace"
            feature.locator("summary").click()
        card = panel.locator(f'[data-engineering-entity="{hardware}"]')
        card.get_by_text("Component record", exact=True).click()
        expect(card.locator("dl a")).to_be_visible()
        page.screenshot(path=out / f"{machine}-component.png", timeout=60000)
        card.locator(f'[data-engineering-ref="io:{signal}"]').click()
        row = panel.locator(f'[data-engineering-entity="io:{signal}"]')
        expect(row).to_be_focused()
        expect(row).to_contain_text(address)
        row.locator(f'[data-engineering-ref="{signal}"]').click()
        watch = panel.locator(f'[data-engineering-entity="{signal}"]')
        expect(watch).to_be_focused()
        if machine == "cobot":
            expect(watch).to_contain_text("Unavailable")
        page.screenshot(path=out / f"{machine}-watch-reference.png", timeout=60000)
        watch.locator(f'[data-engineering-ref="{hardware}"]').click()
        expect(card).to_be_focused()
        geometry = "3d:photoeye" if machine == "cobot" else "3d:" + signal
        card.locator(f'[data-engineering-ref="{geometry}"]').click()
        expect(panel.locator(f'[data-engineering-entity="{geometry}"]')).to_be_focused()
        page.screenshot(path=out / f"{machine}-3d-reference.png", timeout=60000)
        page.locator("[data-d2r-lang=es]").click()
        page.set_viewport_size({"width": 390, "height": 844})
        view("io").locator("summary").click()
        expect(view("io").get_by_role("region", name="Mapa de E/S")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Document overflow"
        page.screenshot(path=out / f"{machine}-mobile-es.png", timeout=60000)
        page.keyboard.press("Escape")
        expect(page.locator("[data-d2r-shell] > summary")).to_be_focused()
        assert not errors, errors
        results[machine] = {"parts": parts, "channels": channels, "address": address, "csv": True,
            "graph_roundtrip": True, "bilingual_mobile": True, "keyboard_focus": True, "page_errors": errors}
        (out / "results.json").write_text(json.dumps(results, indent=2) + "\n")
        page.close()
