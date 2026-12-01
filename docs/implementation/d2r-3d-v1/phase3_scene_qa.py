from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

base = sys.argv[1].rstrip("/") + "/Frontend/simulators/"
output = Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)
cases = [
    ("d2r-inspection-cell", "hw:sensor-inspection", "3d:DI_InspectionPresent", "Locate in 3D", "#watchSelection", "Sensor resaltado"),
    ("cobot", "hw:photoeye", "3d:photoeye", "Locate in scene", "#watch-message", "componente localizado"),
]
with sync_playwright() as run:
    browser = run.chromium.launch(executable_path="/usr/bin/chromium",
        args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for machine, hardware, scene, action, state, status in cases:
        page = browser.new_page(viewport={"width": 960, "height": 700})
        page.goto(base + machine + "/?lang=en")
        expect(page.locator("canvas").first).to_be_visible(timeout=30000)
        page.locator("[data-d2r-shell] > summary").click()
        page.locator("[data-engineering-space=hardware]").click()
        panel = page.locator("[data-d2r-panel]")
        panel.locator(f'[data-engineering-entity="{hardware}"] [data-engineering-ref="{scene}"]').click()
        panel.locator(f'[data-engineering-entity="{scene}"]').get_by_role("button", name=action).click()
        expect(page.locator(state)).to_contain_text(status)
        expect(page.locator("[data-d2r-shell] > summary")).to_be_focused()
        page.screenshot(path=output / f"{machine}-3d-selected.png", timeout=60000)
        print(f"{machine}: scene focus action passed")
        page.close()
