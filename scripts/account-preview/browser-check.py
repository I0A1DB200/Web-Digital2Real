"""Chromium staging smoke test using the real bundled SDK and synthetic HTTP replies."""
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
            page = browser.new_page(viewport={'width':width,'height':900})
            calls, errors = [], []
            access = [{'sku':'pase-de-prueba','ends_at':None}]
            page.on('pageerror', lambda e: errors.append(str(e)))
            def api(route):
                req = route.request
                path = urlparse(req.url).path
                req_data = req.post_data_json if req.method in ('POST','PUT') and req.post_data else {}
                calls.append((path, req.method))
                if path == '/auth/v1/signup': body, status = {**user,'email_confirmed_at':None}, 200
                elif path == '/auth/v1/recover': body, status = {}, 200
                elif path == '/auth/v1/verify':
                    assert req_data['email'] == user['email']
                    if req_data['token']=='123456': body, status = session(), 200
                    else: body,status={'code':'otp_expired','msg':'Invalid'},400
                elif path == '/auth/v1/token': body,status=session(),200
                elif path == '/auth/v1/user':
                    if req.method == 'PUT': assert req_data['password']=='Nuevo password 123'
                    body, status = user,200
                elif path == '/auth/v1/logout': body, status = None,204
                elif path == '/rest/v1/d2r_access_grants': body, status = access,200
                else: raise AssertionError(path)
                headers={'access-control-allow-origin':base,'content-type':'application/json'}
                route.fulfill(status=status, headers=headers, body=json.dumps(body) if body is not None else '')
            page.route('http://127.0.0.1:54321/**',api)
            page.goto(base)
            page.get_by_role('link',name='My D2R').click()
            page.get_by_role('button',name='ES',exact=True).click()
            assert page.get_by_role('heading',name='Mi D2R').is_visible()
            assert page.locator('body').evaluate('(el) => el.scrollWidth <= window.innerWidth')
            page.get_by_role('button',name='Crear cuenta',exact=True).click()
            page.get_by_label('Correo electrónico').fill(user['email'])
            page.get_by_label('Contraseña',exact=True).fill('Prueba password 123')
            page.get_by_role('button',name='Crear cuenta',exact=True).click()
            page.get_by_label('Código del correo').fill('654321')
            page.get_by_role('button',name='Verificar código').click()
            page.get_by_text('Código no válido',exact=False).wait_for()
            page.get_by_label('Código del correo').fill('123456')
            page.get_by_role('button',name='Verificar código').click()
            page.get_by_text('pase-de-prueba', exact=False).wait_for()
            page.reload()
            page.get_by_text('pase-de-prueba', exact=False).wait_for()
            access.clear()
            page.get_by_role('button',name='Actualizar acceso').click()
            page.get_by_text('No tienes pases activos.').wait_for()
            page.get_by_role('button',name='Cerrar sesión').click()
            page.get_by_role('button',name='Recuperar contraseña',exact=True).click()
            page.get_by_label('Correo electrónico').fill(user['email'])
            page.get_by_role('button',name='Enviar código').click()
            page.get_by_label('Código del correo').fill('123456')
            page.get_by_role('button',name='Verificar código').click()
            page.get_by_label('Nueva contraseña').wait_for()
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
            page.close()
            print(f'Chromium {width}: nav ES/EN, alta, código inválido/válido, sesión, pase, baja del acceso, salida y recuperación.')
    finally:
        srv.shutdown()
