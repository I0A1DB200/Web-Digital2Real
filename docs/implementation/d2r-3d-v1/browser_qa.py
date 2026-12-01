from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
base = sys.argv[2].rstrip('/') + '/Frontend/simulators/'
summary = {}
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-certificate-errors'])
    for machine in ['d2r-inspection-cell','cobot']:
        page = browser.new_page(viewport={'width': 1280, 'height': 820})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        failed_requests = []
        page.on('response', lambda response: failed_requests.append([response.status, response.url])
                if response.status >= 400 and not response.url.endswith('/favicon.ico') else None)
        page.on('console', lambda msg: errors.append(msg.text)
                if msg.type == 'error' and not msg.text.startswith('Failed to load resource:') else None)
        pagegoto = page.goto(base + machine + '/', timeout=45000)
        page.locator('canvas').first.wait_for(timeout=30000)
        page.wait_for_timeout(1500)
        page.screenshot(path=str(out / (machine + '.png')), timeout=60000)
        result = {'http':pagegoto.status, 'errors':errors}
        if machine == 'cobot':
            page.locator('#step').click()
            assert page.locator('#seek').input_value()=='1'
            assert page.locator('#seek').get_attribute('max')=='203'
            result['scans'] = 204
            page.locator('#seek').evaluate("(el) => {el.value = el.max; el.dispatchEvent(new Event('input'))}")
            result['end'] = page.locator('#s-boxes').inner_text()
            assert result['end']=='6 / 6'
            page.locator('#reset').click()
            assert page.locator('#seek').input_value()=='0'
        else:
            # The unmodified page above supplies the WebGL screenshot. Expose
            # the existing model tick for deterministic progression in QA only.
            def expose_model(route):
                response = route.fetch()
                html = response.text().replace('function update(dt){', 'window.qaTick = update;\nfunction update(dt){', 1)
                route.fulfill(response=response, body=html)
            page.route('**/d2r-inspection-cell/', expose_model)
            page.reload()
            page.wait_for_function("typeof window.qaTick === 'function'")
            page.locator('#hmiAuto').click()
            page.locator('#hmiStart').click()
            assert page.locator('#hmiReset').is_disabled()
            page.locator('#hmiPause').click()
            assert page.locator('#topState').get_attribute('data-state') == 'paused'
            page.locator('#hmiPause').click()
            page.evaluate("""() => { for (let i = 0; i < 320; i++) window.qaTick(.04); }""")
            assert page.locator('#totalNum').inner_text()=='1/7'
            assert page.locator('#okNum').inner_text()=='1'
            page.locator('#reset').click()
            assert page.locator('#totalNum').inner_text()=='0/7'
            result['first_piece'] = '1 OK, 0 NOK'
            page.locator('#hmiAuto').click()
            page.locator('#hmiStart').click()
            progress = page.evaluate("""() => {
                const phases = new Set();
                for (let i = 0; i < 2100; i++) {
                    window.qaTick(.04);
                    const id = document.querySelector('#status b')?.textContent;
                    if (/^[A-Z_]+$/.test(id ?? '')) phases.add(id);
                }
                return [...phases];
            }""")
            assert page.locator('#totalNum').inner_text()=='7/7'
            assert page.locator('#okNum').inner_text()=='4'
            assert page.locator('#nokNum').inner_text()=='3'
            assert len(progress) >= 7, progress
            result['phases'] = progress
            result['batch'] = '4 OK, 3 NOK'
            page.locator('#hmiStart').click()
            page.locator('#hmiStop').click()
            page.evaluate("() => { for (let i = 0; i < 320; i++) window.qaTick(.04); }")
            assert page.locator('#totalNum').inner_text() == '1/7'
            assert page.locator('#hmiStart').is_enabled()
            page.locator('#hmiReset').click()
            assert page.locator('#totalNum').inner_text() == '0/7'
            result['finish_part_and_hmi_reset'] = 'passed'
            page.unroute('**/d2r-inspection-cell/')
            page.reload()
            page.locator('canvas').first.wait_for()
        if page.locator('[data-d2r-shell]').count():
            page.locator('[data-d2r-shell] > summary').click()
            page.locator('[data-engineering-space=diagnostics]').click()
            assert page.locator('[data-d2r-panel]').is_visible()
            page.locator('[data-d2r-lang=en]').click()
            assert page.locator('[data-engineering-space=hardware]').inner_text() == 'Hardware Engineering'
            page.screenshot(path=str(out / (machine + '-diagnostics-en.png')))
            page.set_viewport_size({'width':390,'height':844})
            assert page.locator('[data-d2r-panel]').is_visible()
            page.screenshot(path=str(out / (machine + '-mobile.png')), timeout=60000)
            if machine == 'cobot':
                assert 'Unavailable' in page.locator('[data-d2r-panel] tr').filter(has_text='DI_BoxSensor').inner_text()
            page.locator('[data-engineering-space=software]').click()
            if machine == 'cobot':
                page.get_by_role('button', name='Open explorer').first.click()
                search = page.get_by_role('searchbox', name='Search within source')
                search.fill('FUNCTION_BLOCK')
                assert page.locator('.d2r-code-match').count() >= 1
                with page.expect_download() as handle:
                    page.locator('#download-all').click()
                handle.value.save_as(str(out / 'D2R-cobot-SCL.zip'))
            else:
                page.get_by_role('searchbox', name='Search within source').first.wait_for()
                page.get_by_role('button', name='Open document').first.click()
                page.locator('#documentOverlay').wait_for()
                assert 'PLC architecture' in page.locator('#docOverlayTitle').inner_text()
                page.locator('#docBack').click()
            result['engineering_tools'] = 'passed'
            lost = page.locator('canvas').first.evaluate("""canvas => {
                const gl = canvas.getContext('webgl2');
                const control = gl?.getExtension('WEBGL_lose_context');
                if (!control) return false;
                window.qaWebGL = control;
                control.loseContext();
                return true;
            }""")
            assert lost
            page.locator('.d2r-webgl-error').wait_for()
            page.evaluate('window.qaWebGL.restoreContext()')
            page.locator('.d2r-webgl-error').wait_for(state='hidden')
            result['webgl_recovery'] = 'passed'
        assert not errors and not failed_requests, (errors, failed_requests)
        result['http_errors'] = failed_requests
        summary[machine] = result
        (out / 'results.json').write_text(json.dumps(summary,indent=2))
        page.close()
(out / 'results.json').write_text(json.dumps(summary,indent=2))
