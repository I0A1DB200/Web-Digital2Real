"""Verify direct and embedded navigation, diagnostic context and the M0 fixture."""
import json
import re
from pathlib import Path
from posixpath import normpath
import sys
import zipfile
from playwright.sync_api import expect, sync_playwright

url, destination = sys.argv[1:]
out = Path(destination)
out.mkdir(parents=True, exist_ok=True)
results = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    ])
    page = browser.new_page(viewport={"width": 1280, "height": 850}, accept_downloads=True, permissions=["clipboard-read", "clipboard-write"])
    page.goto(url + "/docs/templates/d2r-3d/workspace.html")
    assert page.locator('[data-d2r-shell="workspace-v1"] > header nav button').count() == 5
    assert page.locator("#stage, .d2r-controls fieldset").count() == 0
    results["m0_fixture"] = True
    page.goto(url + "/Frontend/index.html#experience-lab")
    preview_cases = page.locator(".experience-lab-cases > section").first.get_by_role("button")
    expect(preview_cases).to_have_count(6)
    preview_cases.first.click()
    expect(page).to_have_url(re.compile(r"#experience-lab/scenario/IC-DIAG-01$"))
    expect(page.get_by_role("link", name="Open read-only 3D context")).to_be_visible()
    page.goto(url + "/Frontend/index.html#experience-lab")
    results["preview_cases"] = 6
    card = page.locator(".simulator-card").first
    card.wait_for()
    card.click()
    dialog = page.locator("dialog.simulator-viewer")
    frame = page.frame_locator(".simulator-viewer__frame")
    frame.locator('[data-d2r-shell]').wait_for()
    assert dialog.locator("header").count() == 0
    assert frame.locator('[data-d2r-shell] > header').count() == 1
    frame.locator("[data-d2r-shell] > header a").click()
    dialog.wait_for(state="detached")
    assert card.evaluate("(el) => el === document.activeElement || el.contains(document.activeElement)")
    results["return_from_iframe"] = True
    for slug, case in (("d2r-inspection-cell", "IC-DIAG-01"), ("cobot", "CB-DIAG-01")):
        page.goto(f"{url}/Frontend/simulators/{slug}/?lang=en&scenario={case}")
        snapshot = page.locator(f'[data-scenario-snapshot="{case}"]')
        snapshot.wait_for()
        assert "scenario" in snapshot.inner_text().lower()
        link = snapshot.locator("[data-engineering-ref^='drawing:']").first
        target = link.get_attribute("data-engineering-ref")
        link.focus()
        page.keyboard.press("Enter")
        sheet = page.locator(f'.d2r-hardware [data-engineering-entity="{target}"]')
        sheet.wait_for()
        assert sheet.get_attribute("open") is not None
        page.locator('[data-engineering-space="simulation"]').click()
        canvas = page.locator("#stage canvas")
        canvas.wait_for()
        canvas.focus()
        page.keyboard.press("ArrowRight")
        canvas.evaluate("(el) => el.dispatchEvent(new Event('webglcontextlost', {cancelable: true}))")
        assert page.get_by_role("status").filter(has_text="WebGL interrupted").is_visible()
        canvas.evaluate("(el) => el.dispatchEvent(new Event('webglcontextrestored'))")
        assert not page.get_by_role("status").filter(has_text="WebGL interrupted").is_visible()
        page.locator('[data-engineering-space="project"]').click()
        with page.expect_download() as individual:
            page.locator(".d2r-library li").first.get_by_role("button", name="Download", exact=True).click()
        pdf = page.request.get(f"{url}/Frontend/simulators/{slug}/eng-r02/en/00.pdf")
        assert pdf.ok and Path(individual.value.path()).read_bytes() == pdf.body()
        with page.expect_download() as package:
            page.get_by_role("button", name="Download ENG-R02 ZIP").click()
        with zipfile.ZipFile(package.value.path()) as archive:
            assert archive.testzip() is None
            assert len([name for name in archive.namelist() if name.startswith("dossier/en/")]) == 10
            assert len([name for name in archive.namelist() if name.startswith("drawings/en/")]) == 7
            assert sum(name.startswith("eng-r02/") and name.endswith(".pdf") for name in archive.namelist()) == 20
            assert archive.read("eng-r02/en/00.pdf").startswith(b"%PDF-")
            for lang in ("es", "en"):
                chapter = f"eng-r02/{lang}/02.md"
                figure = re.search(r"!\[[^\]]+\]\(([^)]+)\)", archive.read(chapter).decode())
                assert figure
                assert archive.read(normpath(f"eng-r02/{lang}/{figure[1]}")).find(b"<svg") >= 0

            original_drawings = ["hw-r01-electrical.svg", "hw-r01-field.svg"]
            if slug == "cobot":
                original_drawings.append("conceptual-layout.svg")
            for drawing in original_drawings:
                original = page.request.get(f"{url}/Frontend/simulators/{slug}/{drawing}")
                assert original.ok
                assert archive.read("original-drawings/" + drawing) == original.body()
            historical = [name for name in archive.namelist() if name.startswith("historical/")]
            if slug == "d2r-inspection-cell":
                assert len(historical) == 22
                assert archive.read("historical/README.md") == page.request.get(
                    f"{url}/Frontend/simulators/{slug}/docs/engineering/README.md").body()
                assert len(archive.read("historical/00-BRIEF-CLIENTE.en.md")) > len(archive.read("dossier/en/00.md"))
            else:
                assert not historical
        required = "docs/engineering/00-BRIEF-CLIENTE.en.md" if slug == "d2r-inspection-cell" else "conceptual-layout.svg"
        missing = f"**/{required}"
        page.route(missing, lambda route: route.fulfill(status=404, body="Unavailable"))
        blocked = []
        page.on("download", lambda download: blocked.append(download.suggested_filename))
        page.get_by_role("button", name="Download ENG-R02 ZIP").click()
        page.get_by_text("Download unavailable. Required file could not be verified:", exact=False).wait_for()
        assert required in page.locator(".d2r-project-hero [role=status]").inner_text()
        assert not blocked
        page.unroute(missing)
        page.locator('[data-engineering-space="software"]').click()
        code = page.locator(".d2r-code").first
        code.wait_for()
        word = next(line.strip().split()[0] for line in code.inner_text().splitlines() if line.strip())
        page.get_by_role("searchbox", name="Search within source").fill(word)
        assert page.locator(".d2r-code-match").count() > 0
        page.get_by_role("button", name="Copy", exact=True).click()
        assert word in page.evaluate("navigator.clipboard.readText()")
        with page.expect_download() as source:
            page.get_by_role("button", name="Download source", exact=True).click()
        assert word in Path(source.value.path()).read_text()
        if slug == "cobot":
            page.get_by_text("Project downloads", exact=True).click()
            with page.expect_download() as historical:
                page.get_by_role("button", name="Download 24 original sources").click()
            with zipfile.ZipFile(historical.value.path()) as archive:
                assert len(archive.namelist()) == 24 and archive.testzip() is None
        results[slug] = {"context": case, "drawing": target, "keyboard": True, "webgl_events": True, "zip": True,
                         "source_search_copy_download": True, "original_drawing_bytes": True,
                         "missing_required_file_blocks_zip": True, "individual_pdf_bytes": True,
                         "archive_figure_paths": True}
(out / "context.json").write_text(json.dumps(results, indent=2) + "\n")
