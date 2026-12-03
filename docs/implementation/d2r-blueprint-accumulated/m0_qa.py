"""Exercise a freshly initialized M0 from a server that also serves the checkout."""
import sys
from playwright.sync_api import expect, sync_playwright

project_url, checkout_url = sys.argv[1:]
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"{project_url}/workspace.html")
    shell = page.locator("[data-d2r-shell]")
    expect(shell).to_be_visible()
    expect(shell.locator("header nav button")).to_have_count(5)
    for space in ("hardware", "software", "diagnostics", "project", "simulation"):
        shell.locator(f'[data-engineering-space="{space}"]').click()
        expect(shell).to_have_attribute("data-space", space)
    expect(page.locator("#stage canvas")).to_have_count(0)
    acceptance = page.request.get(f"{project_url}/acceptance.json").json()
    assert acceptance["catalog"] == "excluded"
    assert acceptance["maturity"] == "M0"
    assert acceptance["criteria"]["original-drawing-archive"] == "pending"
    catalog = page.request.get(f"{checkout_url}/Frontend/data/site.js").text()
    assert project_url.rsplit("/", 1)[-1] not in catalog
    assert not errors, errors
    print("M0: shared shell, five spaces, inherited criteria, excluded from catalog.")
