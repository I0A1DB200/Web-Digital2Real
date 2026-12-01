import csv
import hashlib
import json
from pathlib import Path
import sys
import zipfile

from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip("/") + "/Frontend/simulators/"
out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
result = {}
cases = [
    ("d2r-inspection-cell", "FB_ICCell", "FC_ICParametersOK", "DB_ICCell", "UDT_ICField", "DI_InspectionPresent", "%I0.1", 13),
    ("cobot", "FB_CellControl", "FC_CheckCellPermissives", "DB_CBCell", "UDT_CellInputs", "DI_BoxSensor", "%I0.0", 27),
]

with sync_playwright() as run:
    browser = run.chromium.launch(executable_path="/usr/bin/chromium", args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    ])
    for machine, fb, fc, db, udt, io_tag, address, count in cases:
        context = browser.new_context(viewport={"width": 1100, "height": 780})
        context.grant_permissions(["clipboard-read", "clipboard-write"])
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(base + machine + "/?lang=en")
        expect(page.locator("canvas").first).to_be_visible(timeout=30000)
        summary = page.locator("[data-d2r-shell] > summary")
        summary.click()
        page.locator("[data-engineering-space=software]").click()
        project = page.locator('[data-engineering-entity="doc:sw-r01"]')
        architecture = project.locator('[data-sw-panel="architecture"]')
        architecture.locator("summary").click()
        ob = architecture.locator('[data-engineering-entity="sw:OB1"]')
        expect(ob).to_be_visible()
        page.screenshot(path=out / f"{machine}-architecture.png", timeout=60000)
        ob.locator(f'[data-engineering-ref="sw:{db}"]').click()
        instance = architecture.locator(f'[data-engineering-entity="sw:{db}"]')
        expect(instance).to_be_focused()
        instance.get_by_role("button", name="Open source").click()
        code = project.locator('[data-sw-panel="source"]')
        selector = code.get_by_role("combobox", name="PLC project block")
        expect(selector).to_have_value(db)
        for block in ["OB1", fb, fc, db, udt]:
            selector.select_option(block)
            expect(code.locator(".d2r-code")).to_contain_text(block)
        selector.select_option(fb)
        code.get_by_role("searchbox", name="Search within source").fill("VAR_INPUT")
        expect(code.locator(".d2r-code-match").first).to_contain_text("VAR_INPUT")
        code.get_by_role("button", name="Copy", exact=True).click()
        expect(code.locator("output")).to_have_text("Copied")
        assert f'FUNCTION_BLOCK "{fb}"' in page.evaluate("navigator.clipboard.readText()")
        with page.expect_download() as event:
            code.get_by_role("button", name="Download source", exact=True).click()
        individual = out / f"{machine}-{fb}.scl"
        event.value.save_as(individual)
        page.screenshot(path=out / f"{machine}-source.png", timeout=60000)
        with page.expect_download() as event:
            project.get_by_role("button", name="Download SW-R01 ZIP").click()
        package = out / f"{machine}-SW-R01.zip"
        event.value.save_as(package)
        with zipfile.ZipFile(package) as archive:
            assert archive.testzip() is None
            assert len(archive.namelist()) == count + 7
            assert archive.read(f"blocks/{fb}.scl") == individual.read_bytes()
            assert archive.read("import-order.txt").splitlines()[-1] == b"ob/OB1.scl"
            if machine == "cobot":
                with page.expect_download() as event:
                    project.get_by_role("button", name="Download 24 original sources").click()
                original = out / "cobot-original-24.zip"
                event.value.save_as(original)
                with zipfile.ZipFile(original) as historic:
                    assert historic.testzip() is None
                    assert len(historic.namelist()) == 24
                    assert all(archive.read(name) == historic.read(name) for name in historic.namelist())
        code.locator(":scope > summary").click()
        architecture.locator("summary").click()
        tags = project.locator('[data-sw-panel="tags"]')
        tags.locator("summary").click()
        row = tags.locator(f'[data-engineering-entity="swtag:{io_tag}"]')
        expect(row).to_contain_text(address)
        with page.expect_download() as event:
            tags.get_by_role("button", name="Download PLC Tags CSV").click()
        dest = out / f"{machine}-tags.csv"
        event.value.save_as(dest)
        with dest.open(encoding="utf-8-sig", newline="") as handle:
            exported = list(csv.DictReader(handle))
        match = next(item for item in exported if item["Name"] == io_tag)
        assert match["Proposed address"] == address
        if machine == "cobot":
            assert "No observable value" in match["Provenance"]
        page.screenshot(path=out / f"{machine}-tags.png", timeout=60000)
        row.locator(f'[data-engineering-ref="io:{io_tag}"]').click()
        channel = page.locator(f'[data-engineering-entity="io:{io_tag}"]')
        expect(channel).to_be_focused()
        channel.locator(f'[data-engineering-ref="swtag:{io_tag}"]').click()
        expect(row).to_be_focused()
        page.locator("[data-d2r-lang=es]").click()
        page.set_viewport_size({"width": 390, "height": 844})
        project.locator('[data-sw-panel="source"] > summary').click()
        expect(project.get_by_role("combobox", name="Bloque de proyecto PLC")).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=out / f"{machine}-mobile-es.png", timeout=60000)
        page.keyboard.press("Escape")
        expect(summary).to_be_focused()
        assert not errors, errors
        result[machine] = {
            "sources": count, "block_kinds": ["OB", "FB", "FC", "DB", "UDT"], "clipboard": True,
            "tag_address": address, "bidirectional_io": True, "es_mobile": True,
            "archive_sha256": hashlib.sha256(package.read_bytes()).hexdigest(), "page_errors": errors,
        }
        (out / "results.json").write_text(json.dumps(result, indent=2) + "\n")
        context.close()
