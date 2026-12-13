from pathlib import Path
import base64, json, mimetypes, time, os
from playwright.sync_api import sync_playwright
ROOT=Path(os.environ['D2R_INVITE_ARTIFACT']).resolve()
ORIGIN='https://mi.d2rautomation.com'
DB='https://zddyjvvxgwchygtvehuf.supabase.co'
USER={'id':'33111111-1111-4111-8111-111111111111','aud':'authenticated','role':'authenticated','email':'fixture@example.com','email_confirmed_at':'2026-12-01T10:00:00Z','created_at':'2026-12-01T10:00:00Z','app_metadata':{},'user_metadata':{}}
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().strip('=')
jwt=b64({'alg':'HS256','typ':'JWT'})+'.'+b64({'sub':USER['id'],'exp':int(time.time())+3600})+'.c2ln'
session={'access_token':jwt,'refresh_token':'fixture-refresh','token_type':'bearer','expires_in':3600,'user':USER}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'],headless=True)
 for width in [390,768,1440]:
  context=browser.new_context(viewport={'width':width,'height':920},locale='en-US')
  def handle(route):
   req=route.request; url=req.url
   if url.startswith(ORIGIN+'/'):
    target=(ROOT/(url[len(ORIGIN)+1:].split('?')[0] or 'index.html')).resolve()
    if target.is_relative_to(ROOT) and target.is_file():
     return route.fulfill(path=target,content_type=mimetypes.guess_type(target)[0] or 'application/octet-stream')
   if url.startswith(DB+'/'):
    path=url[len(DB):].split('?')[0]
    h={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}
    if req.method=='OPTIONS':return route.fulfill(status=204,headers=h)
    calls.append(path)
    if path in ['/auth/v1/token','/auth/v1/verify']:return route.fulfill(json=session,headers=h)
    if path=='/auth/v1/user':return route.fulfill(json=USER,headers=h)
    if path=='/rest/v1/d2r_access_grants':return route.fulfill(json=[{'sku':'env-002','ends_at':None}],headers=h)
    if path in ['/auth/v1/recover','/auth/v1/logout']:return route.fulfill(json={},headers=h)
    unexpected.append(path)
   route.abort()
  calls=[];unexpected=[];errors=[]
  context.route('**/*',handle)
  page=context.new_page();page.on('pageerror',lambda e: errors.append(str(e)))
  page.goto(ORIGIN)
  page.get_by_role('button',name='Sign in',exact=True).wait_for()
  assert page.get_by_text('Access is limited to invited accounts.').is_visible()
  assert not page.get_by_role('button',name='Create account',exact=True).count()
  page.get_by_role('button',name='ES',exact=True).click()
  assert page.get_by_role('button',name='Entrar',exact=True).is_visible()
  page.get_by_role('button',name='Activar acceso o recuperar contraseña',exact=True).click()
  page.get_by_label('Correo electrónico').fill(USER['email'])
  page.get_by_role('button',name='Enviar código',exact=True).click()
  page.get_by_label('Código de 8 dígitos').wait_for()
  page.get_by_label('Código de 8 dígitos').fill('01234567')
  page.get_by_role('button',name='Verificar código',exact=True).click()
  page.get_by_label('Nueva contraseña',exact=True).fill('clave-ficticia-de-recuperacion')
  page.get_by_role('button',name='Guardar nueva contraseña',exact=True).click()
  page.get_by_role('button',name='Entrar',exact=True).wait_for()
  page.get_by_label('Correo electrónico').fill(USER['email'])
  page.get_by_label('Contraseña',exact=True).fill('solo-datos-ficticios')
  page.get_by_role('button',name='Entrar',exact=True).click()
  page.get_by_role('heading',name='Mis módulos',exact=True).wait_for()
  assert page.get_by_text('Instrumentación de Campo',exact=False).count()
  assert not page.get_by_text('Mis certificados',exact=True).count()
  assert not page.get_by_text('Descargar PDF',exact=False).count()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.reload()
  page.get_by_role('heading',name='Mis módulos',exact=True).wait_for()
  page.get_by_role('button',name='Cerrar sesión',exact=True).click()
  page.get_by_role('button',name='Entrar',exact=True).wait_for()
  assert not errors, errors
  assert not unexpected, unexpected
  assert {'/auth/v1/recover','/auth/v1/verify','/rest/v1/d2r_access_grants'} <= set(calls)
  print(f'{width}px PASS: ES/EN, recovery, login, modules, reload, logout, no cert or signup')
  context.close()
 browser.close()
