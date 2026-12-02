"""Measure initial view composition on an HTTP-served checkout."""
import json
import sys
from playwright.sync_api import sync_playwright

base = sys.argv[1]
results = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
    ])
    for machine in ("d2r-inspection-cell", "cobot"):
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.goto(f"{base}/Frontend/simulators/{machine}/?lang=en")
        page.locator("#stage canvas").wait_for()
        results[machine] = {}
        for space, task in {
            "simulation": "#stage", "hardware": "#stage", "software": ".d2r-code",
            "diagnostics": ".d2r-scroll", "project": ".d2r-library",
        }.items():
            page.locator(f'[data-engineering-space="{space}"]').click()
            page.wait_for_function(f"Boolean(document.querySelector('.d2r-space.d2r-{space}'))")
            results[machine][space] = page.locator(f".d2r-space.d2r-{space}").evaluate("""(root, task) => {
              const visible = el => {
                if (!el.getClientRects().length || el.closest('[hidden]')) return false;
                for (let ancestor = el.parentElement; ancestor && ancestor !== root; ancestor = ancestor.parentElement) {
                  if (ancestor.matches('details:not([open])') &&
                      !ancestor.querySelector(':scope > summary')?.contains(el)) return false;
                }
                return true;
              };
              const controls = [...root.querySelectorAll('button')].filter(visible);
              const names = controls.filter(el => !el.closest('.d2r-library')).map(el => el.textContent.trim());
              const main = root.querySelector(task)?.getBoundingClientRect();
              const navigation = [...root.querySelectorAll('nav, .d2r-tabbar')].filter(visible);
              return {
                buttons: controls.length,
                panels: [...root.querySelectorAll('aside, details[open], .d2r-center, .d2r-instruments')].filter(visible).length,
                tables: [...root.querySelectorAll('table')].filter(visible).length,
                navigationGroups: navigation.length,
                navigationDepth: navigation.length ? (navigation.some(nav => [...nav.querySelectorAll('details')].some(visible)) ? 3 : 2) : 1,
                repeatedLabels: names.length - new Set(names).size,
                taskWidth: Math.round(main?.width ?? 0),
                taskHeight: Math.round(main?.height ?? 0)
              };
            }""", task)
        page.close()
print(json.dumps(results, indent=2))
