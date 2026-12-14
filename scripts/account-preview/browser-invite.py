from pathlib import Path
import base64, json, mimetypes, time, os
from itertools import product
from playwright.sync_api import expect, sync_playwright
ROOT=Path(os.environ['D2R_INVITE_ARTIFACT']).resolve()
ORIGIN='https://mi.d2rautomation.com'
DB='https://zddyjvvxgwchygtvehuf.supabase.co'
USER={'id':'33111111-1111-4111-8111-111111111111','aud':'authenticated','role':'authenticated','email':'fixture@example.com','email_confirmed_at':'2026-12-01T10:00:00Z','created_at':'2026-12-01T10:00:00Z','app_metadata':{},'user_metadata':{}}
b64=lambda o:base64.urlsafe_b64encode(json.dumps(o).encode()).decode().strip('=')
jwt=b64({'alg':'HS256','typ':'JWT'})+'.'+b64({'sub':USER['id'],'exp':int(time.time())+3600})+'.c2ln'
session={'access_token':jwt,'refresh_token':'fixture-refresh','token_type':'bearer','expires_in':3600,'user':USER}
NEW_PASSWORD='clave-ficticia-de-recuperacion'
OLD_PASSWORD='solo-datos-ficticios'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'],headless=True)
 for width,lang in product([390,768,1440], ['es','en']):
  labels = dict(zip(['sign_in','recover','email','send','code','verify','new','save','password','rejected','modules','module','logout','certs','pdf'], (
   ('Entrar','Activar acceso o recuperar contraseña','Correo electrónico','Enviar código','Código de 8 dígitos','Verificar código','Nueva contraseña','Guardar nueva contraseña','Contraseña','No se pudo entrar.','Mis módulos','Instrumentación de Campo','Cerrar sesión','Mis certificados','Descargar PDF') if lang=='es' else
   ('Sign in','Activate your access or reset password','Email address','Send code','8-digit code','Verify code','New password','Save new password','Password','Could not sign in.','My modules','Field Instrumentation','Sign out','My certificates','Download PDF')
  )))
  context=browser.new_context(viewport={'width':width,'height':920},locale='en-US')
  saved_password=[OLD_PASSWORD]
  def handle(route):
   req=route.request; url=req.url
   if url.startswith(ORIGIN+'/'):
    request_path=url[len(ORIGIN)+1:].split('?')[0]
    target=(ROOT/(request_path + 'index.html' if not request_path or request_path.endswith('/') else request_path)).resolve()
    if target.is_relative_to(ROOT) and target.is_file():
     return route.fulfill(path=target,content_type=mimetypes.guess_type(target)[0] or 'application/octet-stream')
   if url.startswith(DB+'/'):
    path=url[len(DB):].split('?')[0]
    h={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}
    if req.method=='OPTIONS':return route.fulfill(status=204,headers=h)
    calls.append(path)
    if path in ['/auth/v1/token','/auth/v1/verify']:
     data=req.post_data_json
     allowed=data.get('email')==USER['email'] and (data.get('password')==saved_password[0] if path.endswith('/token') else data.get('token')=='01234567' and data.get('type')=='recovery')
     if not allowed:return route.fulfill(status=400,json={'code':'invalid_credentials','msg':'Invalid credentials'},headers=h)
     return route.fulfill(json=session,headers=h)
    if path=='/auth/v1/user':
     if req.method=='PUT':saved_password[0]=req.post_data_json['password']
     return route.fulfill(json=USER,headers=h)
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
  if lang=='es':page.get_by_role('button',name='ES',exact=True).click()
  else:page.get_by_role('button',name='EN',exact=True).click()
  assert page.get_by_role('button',name=labels['sign_in'],exact=True).is_visible()
  has_portal_notice=(ROOT/'privacidad/index.html').is_file()
  notice_path='/privacidad/' if lang=='es' else '/en/privacy/'
  notice_title='Privacidad de Mi D2R' if lang=='es' else 'My D2R privacy notice'
  def check_privacy_summary():
   email_input=page.get_by_role('textbox',name=labels['email'],exact=True)
   summary=page.locator('form #account-privacy-summary')
   if not has_portal_notice:
    expect(summary).to_have_count(0)
    return
   expect(email_input).to_have_attribute('aria-describedby','account-privacy-summary')
   expect(summary).to_contain_text('hello@d2rautomation.com')
   expect(summary.get_by_role('link',name=notice_title)).to_have_attribute('href',notice_path)
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  check_privacy_summary()
  if has_portal_notice:
   privacy_page=context.new_page()
   assert privacy_page.goto(ORIGIN+notice_path).status==200
   expect(privacy_page.locator('html')).to_have_attribute('lang',lang)
   privacy_page.close()
  page.get_by_role('button',name=labels['recover'],exact=True).click()
  check_privacy_summary()
  page.get_by_label(labels['email']).fill(USER['email'])
  page.get_by_role('button',name=labels['send'],exact=True).click()
  page.get_by_label(labels['code']).wait_for()
  check_privacy_summary()
  page.get_by_label(labels['code']).fill('01234567')
  page.get_by_role('button',name=labels['verify'],exact=True).click()
  page.get_by_label(labels['new'],exact=True).fill(NEW_PASSWORD)
  page.get_by_role('button',name=labels['save'],exact=True).click()
  page.get_by_role('button',name=labels['sign_in'],exact=True).wait_for()
  assert saved_password[0]==NEW_PASSWORD
  for invalid_email,invalid_password in [(USER['email'],OLD_PASSWORD),('not-invited@example.com',NEW_PASSWORD)]:
   page.get_by_label(labels['email']).fill(invalid_email)
   page.get_by_label(labels['password'],exact=True).fill(invalid_password)
   with page.expect_response(lambda r:'/auth/v1/token' in r.url and r.request.method=='POST') as rejected:
    page.get_by_role('button',name=labels['sign_in'],exact=True).click()
   assert rejected.value.status==400
   expect(page.get_by_role('status')).to_have_text(
    'No se pudo entrar. Revisa tus datos o activa tu acceso con el código que recibas por correo.' if lang=='es' else
    'Could not sign in. Check your details or activate your access with the code sent by email.'
   )
   assert not page.get_by_role('heading',name=labels['modules'],exact=True).count()
  page.get_by_label(labels['email']).fill(USER['email'])
  page.get_by_label(labels['password'],exact=True).fill(NEW_PASSWORD)
  page.get_by_role('button',name=labels['sign_in'],exact=True).click()
  page.get_by_role('heading',name=labels['modules'],exact=True).wait_for()
  expect(page.locator('#account-content').get_by_role('listitem')).to_have_count(1)
  expect(page.locator('#account-content').get_by_role('listitem')).to_contain_text(labels['module'])
  assert not page.get_by_text(labels['certs'],exact=True).count()
  assert not page.get_by_text(labels['pdf'],exact=False).count()
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  page.reload()
  page.get_by_role('heading',name=labels['modules'],exact=True).wait_for()
  expect(page.locator('#account-content').get_by_role('listitem')).to_have_count(1)
  expect(page.locator('#account-content').get_by_role('listitem')).to_contain_text(labels['module'])
  page.get_by_role('button',name=labels['logout'],exact=True).click()
  page.get_by_role('button',name=labels['sign_in'],exact=True).wait_for()
  assert not errors, errors
  assert not unexpected, unexpected
  assert {'/auth/v1/recover','/auth/v1/verify','/rest/v1/d2r_access_grants'} <= set(calls)
  print(f'{width}px {lang} PASS, recovery, login, modules, reload, logout, no cert or signup')
  context.close()
 browser.close()
