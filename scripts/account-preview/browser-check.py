"""Chromium staging smoke test using the real bundled SDK and synthetic HTTP replies."""
import base64
import functools
import hashlib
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
        'email':'alumno@example.test','email_confirmed_at':'2026-01-01T10:00:00Z',
        'app_metadata':{},'user_metadata':{},'created_at':'2026-01-01T10:00:00Z'}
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
        args = {'args':['--no-sandbox']}
        if os.getenv('D2R_CHROMIUM'):
            args['executable_path'] = os.environ['D2R_CHROMIUM']
        browser = pw.chromium.launch(**args)
        base = f'http://127.0.0.1:{srv.server_port}'
        for width in (390,768,1440):
            viewport = {'width':width,'height':900}
            context = browser.new_context(viewport=viewport)
            page = context.new_page()
            calls, errors = [], []
            challenges = {}
            signup_code = 'abc00000-0000-4000-8000-000000000001'
            recover_code = 'abc00000-0000-4000-8000-000000000002'
            access = [{'sku':'pase-de-prueba','ends_at':None}]
            context.on('page', lambda p: p.on('pageerror', lambda e: errors.append(str(e))))
            page.on('pageerror', lambda e: errors.append(str(e)))
            def api(route):
                req = route.request
                path = urlparse(req.url).path
                req_data = req.post_data_json if req.method in ('POST','PUT') and req.post_data else {}
                calls.append((path, req.method))
                if path in ('/auth/v1/signup','/auth/v1/recover'):
                    assert req_data['email'] == user['email']
                    assert req_data['code_challenge_method'] == 's256'
                    from urllib.parse import parse_qs
                    assert parse_qs(urlparse(req.url).query)['redirect_to'] == [base+'/mi-d2r/']
                    is_signup = path.endswith('signup')
                    challenges[signup_code if is_signup else recover_code] = req_data['code_challenge']
                    body,status=({**user,'email_confirmed_at':None} if is_signup else {}),200
                elif path == '/auth/v1/token':
                    if 'grant_type=pkce' in req.url:
                        verifier = req_data['code_verifier']
                        digest = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).decode().rstrip('=')
                        expected = challenges.pop(req_data['auth_code'], None)
                        assert digest == expected
                    body,status=session(),200
                elif path == '/auth/v1/user':
                    if req.method == 'PUT': assert req_data['password']=='Nuevo password 123'
                    body, status = user,200
                elif path == '/auth/v1/logout': body, status = None,204
                elif path == '/rest/v1/d2r_access_grants': body, status = access,200
                else: raise AssertionError(path)
                headers={'access-control-allow-origin':base,'content-type':'application/json'}
                route.fulfill(status=status, headers=headers, body=json.dumps(body) if body is not None else '')
            context.route('http://127.0.0.1:54321/**',api)
            page.goto(base)
            page.get_by_role('link',name='My D2R').click()
            page.get_by_role('button',name='ES',exact=True).click()
            assert page.get_by_role('heading',name='Mi D2R').is_visible()
            assert page.locator('body').evaluate('(el) => el.scrollWidth <= window.innerWidth')
            page.get_by_role('button',name='Crear cuenta',exact=True).click()
            page.get_by_label('Correo electrónico').fill(user['email'])
            page.get_by_label('Contraseña',exact=True).fill('Prueba password 123')
            page.get_by_role('button',name='Crear cuenta',exact=True).click()
            page.get_by_text('Abre el enlace',exact=False).wait_for()
            wrong = browser.new_context()
            outside = wrong.new_page()
            outside.goto(base+'/mi-d2r/?code='+signup_code)
            outside.get_by_text('Could not verify the link',exact=False).wait_for()
            assert '?code=' not in outside.url
            wrong.close()
            page.close()
            page = context.new_page()
            page.goto(base+'/mi-d2r/?code='+signup_code)
            page.get_by_text('pase-de-prueba', exact=False).wait_for()
            assert page.url == base+'/mi-d2r/'
            assert page.evaluate("localStorage.getItem('d2r-account-preview-session') === null")
            assert page.evaluate("localStorage.getItem('d2r-account-preview-session-code-verifier') === null")
            page.reload()
            page.get_by_text('pase-de-prueba', exact=False).wait_for()
            access.clear()
            page.get_by_role('button',name='Actualizar acceso').click()
            page.get_by_text('No tienes pases activos.').wait_for()
            page.get_by_role('button',name='Cerrar sesión').click()
            page.get_by_role('button',name='Recuperar contraseña',exact=True).click()
            page.get_by_label('Correo electrónico').fill(user['email'])
            page.get_by_role('button',name='Enviar enlace').click()
            page.get_by_text('Abre el enlace',exact=False).wait_for()
            page.close()
            page = context.new_page()
            page.goto(base+'/mi-d2r/?code='+recover_code)
            page.get_by_label('Nueva contraseña').wait_for()
            assert page.url == base+'/mi-d2r/'
            page.reload()
            page.get_by_label('Nueva contraseña').fill('Nuevo password 123')
            page.get_by_role('button',name='Guardar nueva contraseña').click()
            page.get_by_text('Contraseña actualizada.',exact=False).wait_for()
            page.get_by_label('Correo electrónico').fill(user['email'])
            page.get_by_label('Contraseña', exact=True).fill('Nuevo password 123')
            page.get_by_role('button',name='Entrar',exact=True).click()
            page.get_by_text('No tienes pases activos.').wait_for()
            assert ('/auth/v1/token','POST') in calls and not errors, errors
            if width==390 and os.getenv('D2R_SCREENSHOT'):
                page.screenshot(path=os.environ['D2R_SCREENSHOT'],full_page=True)
            context.close()
            print(f'Chromium {width}: nav ES/EN, alta, PKCE en nueva pestaña, sin sesión entre perfiles, sesión, pase, baja del acceso, salida y recuperación.')
    finally:
        srv.shutdown()
