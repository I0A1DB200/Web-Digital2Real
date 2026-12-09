"""Private account UX via Chromium with synthetic HTTP, never a live Supabase project."""
import base64
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
import time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2] / '.build/mi-d2r-preview'
user = {'id':'11111111-1111-4111-8111-111111111111','aud':'authenticated','role':'authenticated',
        'email':'alumno.de.prueba@example.test','email_confirmed_at':'2026-01-01T10:00:00Z',
        'app_metadata':{},'user_metadata':{},'created_at':'2026-01-01T10:00:00Z'}
cert = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
pdf = b'%PDF-1.4\n% synthetic non-document fixture\n%%EOF\n'
def b64(value):
    return base64.urlsafe_b64encode(json.dumps(value).encode()).decode().rstrip('=')
def session():
    expires = int(time.time()) + 3600
    jwt = b64({'alg':'HS256','typ':'JWT'}) + '.' + b64({'sub':user['id'],'exp':expires}) + '.dGVzdA'
    return {'access_token':jwt,'expires_at':expires,'expires_in':3600,
            'refresh_token':'synthetic-refresh-token','token_type':'bearer','user':user}

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass

with ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=root)) as srv, sync_playwright() as pw:
    Thread(target=srv.serve_forever,daemon=True).start()
    try:
        args = {'args':['--no-sandbox','--disable-dev-shm-usage']}
        if os.getenv('D2R_CHROMIUM'):
            args['executable_path'] = os.environ['D2R_CHROMIUM']
        browser = pw.chromium.launch(**args)
        base = f'http://127.0.0.1:{srv.server_port}'
        for width in (320,390,768,1440):
            page = browser.new_page(viewport={'width':width,'height':900})
            calls, errors = [], []
            access = [{'sku':'env-002','ends_at':None}]
            certs = [{'sku':'env-002','id':cert,'completed_on':'2026-12-09'}]
            page.on('pageerror', lambda e: errors.append(str(e)))
            def api(route):
                req = route.request
                path = urlparse(req.url).path
                req_data = req.post_data_json if req.method in ('POST','PUT') and req.post_data else {}
                calls.append((path, req.method))
                headers = {'access-control-allow-origin':base,'content-type':'application/json'}
                if path == '/auth/v1/signup': body,status={**user,'email_confirmed_at':None},200
                elif path == '/auth/v1/recover': body,status={},200
                elif path == '/auth/v1/verify':
                    assert req_data['email'] == user['email']
                    if req_data['token']=='00123456': body,status=session(),200
                    else: body,status={'code':'otp_expired','msg':'Invalid'},403
                elif path == '/auth/v1/token': body,status=session(),200
                elif path == '/auth/v1/user':
                    if req.method=='PUT':
                        assert req_data['password']=='Nuevo password 123'
                        if req_data.get('current_password'):
                            assert req_data['current_password']=='Prueba password 123'
                    body,status=user,200
                elif path == '/auth/v1/logout': body,status=None,204
                elif path == '/rest/v1/d2r_access_grants': body,status=access,200
                elif path == '/rest/v1/d2r_certificates': body,status=certs,200
                elif path.startswith('/storage/v1/object/'):
                    assert path.endswith(f'/d2r-certificates/{user["id"]}/{cert}.pdf'), path
                    assert req.headers.get('authorization','').startswith('Bearer ey')
                    return route.fulfill(status=200,headers={**headers,'content-type':'application/pdf'},body=pdf)
                else: raise AssertionError(path)
                route.fulfill(status=status, headers=headers, body=json.dumps(body) if body is not None else '')
            page.route('http://127.0.0.1:54321/**',api)
            page.goto(base)
            nav = page.get_by_role('link',name='My D2R')
            assert nav.evaluate('(el) => {const r = el.getBoundingClientRect();return r.width >= 44 && r.height >= 44}')
            nav.click()
            assert page.locator('.brand img').evaluate('el => el.complete && el.naturalWidth > 0')
            page.get_by_role('button',name='ES',exact=True).click()
            assert page.get_by_role('heading',name='Mi D2R').is_visible()
            page.keyboard.press('Tab')
            assert page.evaluate("document.activeElement.matches(':focus-visible')")
            def layout():
                assert page.locator('body').evaluate('(el) => el.scrollWidth <= window.innerWidth')
                assert page.locator('button,input').evaluate_all('(controls) => controls.every(el => el.getBoundingClientRect().height >= 44)')
            layout()
            page.get_by_role('button',name='Crear cuenta',exact=True).click()
            page.get_by_label('Correo electrónico').fill(user['email'])
            page.get_by_label('Contraseña',exact=True).fill('Prueba password 123')
            page.get_by_role('button',name='Crear cuenta',exact=True).click()
            page.get_by_role('button',name='Volver a entrar',exact=True).click()
            def login(password):
                page.get_by_label('Correo electrónico').fill(user['email'])
                page.get_by_label('Contraseña',exact=True).fill(password)
                page.get_by_role('button',name='Entrar',exact=True).click()
                page.get_by_role('heading',name='Mis certificados').wait_for()
            login('Prueba password 123')
            page.get_by_text('Instrumentación de Campo',exact=False).first.wait_for()
            layout()
            if width==390 and os.getenv('D2R_SCREENSHOT'):
                page.screenshot(path=os.environ['D2R_SCREENSHOT'],full_page=True)
            with page.expect_download() as downloaded:
                page.get_by_role('button',name='Descargar PDF: Instrumentación de Campo').click()
            assert downloaded.value.path().read_bytes()==pdf
            page.get_by_role('button',name='EN',exact=True).click()
            page.get_by_role('heading',name='My certificates').wait_for()
            assert page.locator('html').get_attribute('lang')=='en'
            layout()
            page.get_by_role('button',name='ES',exact=True).click()
            page.get_by_role('button',name='Cambiar contraseña').click()
            page.get_by_label('Contraseña actual').fill('Prueba password 123')
            page.get_by_label('Contraseña nueva',exact=False).last.fill('Contraseña distinta 123')
            page.get_by_label('Nueva contraseña',exact=True).fill('Nuevo password 123')
            page.get_by_role('button',name='Cambiar contraseña').click()
            page.get_by_text('Las contraseñas nuevas no coinciden.').wait_for()
            page.get_by_label('Repite la contraseña nueva').fill('Nuevo password 123')
            page.get_by_role('button',name='Cambiar contraseña').click()
            page.get_by_text('Contraseña actualizada.',exact=False).wait_for()
            page.get_by_role('button',name='Recuperar contraseña',exact=True).click()
            page.get_by_label('Correo electrónico').fill(user['email'])
            page.get_by_role('button',name='Enviar código').click()
            page.get_by_label('Código de 8 dígitos').fill('00223456')
            page.get_by_role('button',name='Verificar código').click()
            page.get_by_text('El código no es válido',exact=False).wait_for()
            page.get_by_label('Código de 8 dígitos').fill('00123456')
            page.get_by_role('button',name='Verificar código').click()
            page.get_by_label('Nueva contraseña').fill('Nuevo password 123')
            page.get_by_role('button',name='Guardar nueva contraseña').click()
            page.get_by_text('Contraseña actualizada.',exact=False).wait_for()
            access.clear()
            certs.clear()
            login('Nuevo password 123')
            page.get_by_text('Aún no tienes certificados.').wait_for()
            assert not page.get_by_role('button',name='Descargar PDF',exact=False).count()
            page.get_by_role('button',name='Cerrar sesión').click()
            assert ('/auth/v1/token','POST') in calls and not errors, errors
            page.close()
            print(f'Chromium {width}: nav ES/EN, foco, sin desbordamiento, controles ≥44 px, alta, cambio y recuperación, módulos y PDF simulado.')
    finally:
        srv.shutdown()
