"""Exercise the actual corporate artifact at its host root and the legacy Pages subpath."""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import io
import json
from urllib.parse import urlsplit
from pathlib import Path
import re
import threading
import zipfile

from playwright.sync_api import expect, sync_playwright


class ArtifactHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        return super().translate_path(re.sub(r"^/Web-Digital2Real(?=/|$)", "", path, count=1))

    def log_message(self, *_):
        return


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("artifact", default="_site", nargs="?")
parser.add_argument("--chromium", default=None)
args = parser.parse_args()
server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(
    ArtifactHandler, directory=Path(args.artifact).resolve()))
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}"
sizes = ((390, 844), (768, 1024), (1440, 900))
machines = ("d2r-inspection-cell", "cobot")

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=[
        "--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    for width, height in sizes:
        uri = base + ("/Web-Digital2Real/" if width == 768 else "/")
        page = browser.new_page(viewport={"width": width, "height": height}, accept_downloads=True)
        origins = set()
        methods = set()
        set_cookies = []
        page.context.on("request", lambda req: (origins.add(urlsplit(req.url).scheme + "://" + urlsplit(req.url).netloc), methods.add(req.method)))
        page.context.on("response", lambda res: set_cookies.append(res.url) if "set-cookie" in res.all_headers() else None)
        def browser_storage():
            return page.evaluate("""async () => ({
                localStorage: Object.keys(localStorage).sort(),
                sessionStorage: Object.keys(sessionStorage).sort(),
                indexedDB: (await indexedDB.databases()).map(x => x.name),
                CacheStorage: await caches.keys(),
                serviceWorkers: (await navigator.serviceWorker.getRegistrations()).map(x => x.scope),
                cookies: document.cookie.split(';').map(x => x.split('=')[0].trim()).filter(Boolean)
            })""")
        page_errors = []
        bad_local_requests = []
        page.on("pageerror", lambda error: page_errors.append(str(error)))
        page.on("response", lambda res: bad_local_requests.append((res.status, res.url))
                if res.url.startswith(base) and res.status >= 400 else None)
        page.on("requestfailed", lambda req: bad_local_requests.append((req.failure, req.url))
                if req.url.startswith(base) and req.failure != "net::ERR_ABORTED" else None)

        page.goto(uri)
        expect(page.locator("h1").first).to_be_visible(timeout=15000)
        expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", "https://d2rautomation.com/")
        expect(page.locator('footer a[href="mailto:hello@d2rautomation.com"]')).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
        initial = browser_storage()
        assert not any(initial.values()), initial
        page.get_by_role("link", name="Legal notice", exact=True).focus()
        page.keyboard.press("Enter")
        expect(page).to_have_url(re.compile(r"/en/legal-notice/$"))
        expect(page.get_by_role("heading", name="Legal notice", exact=True)).to_be_visible()
        expect(page.locator("main")).to_contain_text("SOLO-QA-SIN-VALIDEZ")
        page.get_by_role("link", name="Privacy", exact=True).click()
        expect(page.locator("html")).to_have_attribute("lang", "en")
        page.get_by_role("link", name="Español").click()
        expect(page).to_have_url(re.compile(r"/privacidad/$"))
        expect(page.get_by_role("heading", name="Privacidad", exact=True)).to_be_visible()
        expect(page.get_by_text("Conservamos la correspondencia", exact=False)).to_contain_text("un mes después de resolver")
        page.get_by_role("link", name="Aviso legal", exact=True).last.click()
        expect(page).to_have_url(re.compile(r"/aviso-legal/$"))
        expect(page.locator("html")).to_have_attribute("lang", "es")
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
        page.get_by_role("link", name="Volver a Digital2Real").click()
        expect(page.locator("h1").first).to_be_visible()
        page.get_by_role("button", name="Español").click()
        expect(page.locator("html")).to_have_attribute("lang", "es")
        expect(page.locator('footer a[href="aviso-legal/"]')).to_have_text("Aviso legal")
        expect(page.locator('footer a[href="privacidad/"]')).to_have_text("Privacidad")
        about = page.get_by_role("button", name="Acerca de")
        about.focus()
        page.keyboard.press("Enter")
        expect(page.locator(".about-view h1")).to_have_text("La ingeniería empieza por problemas reales.")
        page.get_by_role("button", name="English").click()
        expect(page.locator("html")).to_have_attribute("lang", "en")
        expect(page.locator(".about-view h1")).to_have_text("Engineering knowledge should begin with real problems.")
        page.get_by_role("button", name="Engineering Notes", exact=True).click()
        expect(page.locator("h1").first).to_be_visible()
        page.locator('.notebook-card[data-position="0"]').click()
        expect(page.get_by_role("dialog")).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.get_by_role("dialog")).to_have_count(0)
        page.get_by_role("button", name="Experience Lab").click()
        expect(page.locator(".experience-workspace__empty")).to_be_visible()
        expect(page.locator(".environment-card")).to_have_count(0)
        expect(page.get_by_text("3D Engineering Simulators", exact=True)).to_be_visible()
        expect(page.locator(".simulator-card a")).to_have_count(2)
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")

        catalog = page.request.get(uri + "generated/experience-engine/catalog.json").json()
        assert catalog["mode"] == "publish"
        assert {item["id"] for item in catalog["experiences"]} == {
            "EXP-SENSOR-INTERMITTENT-002", "EXP-SENSOR-SIGNAL-001"}
        assert not catalog["environments"]
        page.goto(uri + "#experience-lab/env/ENV-002/theory/5")
        expect(page.locator(".experience-workspace__empty")).to_be_visible()
        expect(page).to_have_url(re.compile(r"#experience-lab$"))
        page.goto(uri + "#experience-lab/env/ENV-001/experience/EXP-SENSOR-SIGNAL-001")
        expect(page).to_have_url(re.compile(r"#experience-lab$"))
        assert not bad_local_requests, bad_local_requests

        for index, machine in enumerate(machines):
            page.locator(".simulator-card a").nth(index).click()
            frame = page.frame_locator(f'iframe[src*="{machine}/index.html"]')
            expect(frame.locator("#stage canvas")).to_be_visible(timeout=25000)
            frame.get_by_role("button", name="ES", exact=True).click()
            expect(frame.locator("html")).to_have_attribute("lang", "es")
            frame.get_by_role("button", name="EN", exact=True).click()
            expect(frame.locator("html")).to_have_attribute("lang", "en")
            select = frame.get_by_role("combobox", name="Engineering space")
            if select.is_visible():
                select.select_option("project")
            else:
                frame.locator('button[data-engineering-space="project"]').click()
            expect(frame.get_by_text("Project engineering records", exact=False)).to_be_visible()
            with page.expect_download() as downloaded:
                frame.get_by_role("button", name="Download", exact=True).first.click()
            assert downloaded.value.suggested_filename.endswith(".pdf")
            assert downloaded.value.path().read_bytes().startswith(b"%PDF-")
            if width == 1440:
                with page.expect_download() as downloaded_zip:
                    frame.get_by_role("button", name="Download ENG-R02 ZIP").click()
                with zipfile.ZipFile(io.BytesIO(downloaded_zip.value.path().read_bytes())) as archive:
                    assert len([name for name in archive.namelist() if name.endswith(".pdf")]) == 20
            frame.get_by_role("link", name="Back to catalog").click()
            expect(page.locator(".simulator-card a")).to_have_count(2)
        assert not bad_local_requests, bad_local_requests
        assert not page_errors, page_errors
        print(f"PASS {width}x{height}: {'legacy Pages subpath' if width == 768 else 'root'}; "
              "home, About, Notebook, Lab, keyboard, ES/EN, both live simulators/PDF, clean local requests; "
              f"ZIP {'verified' if width == 1440 else 'not run'}", flush=True)
        page.reload()
        expect(page.locator("html")).to_have_attribute("lang", "en")
        final = browser_storage()
        browser_cookies = [cookie["name"] for cookie in page.context.cookies()]
        external = sorted(origin for origin in origins if origin != base and origin not in ("blob://", "data://"))
        outcome = {"viewport": width, "initial": initial, "final": final, "browserCookies": browser_cookies,
                   "responsesWithSetCookie": set_cookies, "thirdPartyNetworkOrigins": external,
                   "requestMethods": sorted(methods)}
        print(json.dumps(outcome, ensure_ascii=False), flush=True)
        assert not external and not set_cookies and not browser_cookies, outcome
        assert final["localStorage"] == ["digital2real.experience-locale.v1"], outcome
        assert all(not final[key] for key in final if key != "localStorage"), outcome
        assert methods == {"GET"}, outcome
        page.close()
    browser.close()
