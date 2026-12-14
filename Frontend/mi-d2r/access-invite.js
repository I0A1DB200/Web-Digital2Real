import { createClient } from '@supabase/supabase-js';
import { moduleTitle } from './modules.js';
import { requireInviteHost, requireInviteRehearsalHost } from './invite-policy.mjs';
import { createLocalePreference } from '../data/locale.js';

const dictionary = {
  es: {
    title: 'Mi D2R', kicker: 'Digital2Real / Cuenta', languages: 'Idioma', login: 'Entrar',
    invitation: 'Acceso limitado a cuentas autorizadas.', recover: 'Activar acceso o recuperar contraseña', reset: 'Guardar nueva contraseña',
    confirm: 'Confirmar correo', email: 'Correo electrónico', password: 'Contraseña', newPassword: 'Nueva contraseña',
    send: 'Enviar enlace', sendCode: 'Enviar código', code: 'Código de 8 dígitos', verifyCode: 'Verificar código', haveCode: 'Ya tengo un código',
    codeHelp: 'Usa el código del correo más reciente, incluidos los ceros iniciales. No necesitas abrir ningún enlace.',
    codeWait: 'Espera un minuto antes de pedir otro código. Si ya tienes uno, puedes introducirlo aquí.',
    badCode: 'El código no es válido o ha caducado. Revísalo o solicita uno nuevo.', back: 'Volver a entrar', resend: 'Reenviar enlace',
    signinHelp: 'Entra para ver tu acceso. El Notebook y el Experience Lab siguen abiertos sin cuenta.',
    signHelp: 'Usa al menos 12 caracteres. Te enviaremos un enlace para confirmar el correo.',
    linkHelp: 'Abre el enlace del correo en el mismo navegador y dispositivo. Si no llega, revisa el correo no deseado.',
    recoveryHelp: 'Si hay una cuenta para ese correo, recibirás un enlace para cambiar la contraseña.',
    confirmed: 'Correo confirmado.', changed: 'Contraseña actualizada. Entra con la nueva contraseña.',
    badLogin: 'No se pudo entrar. Revisa tus datos o activa tu acceso con el código que recibas por correo.',
    badLink: 'El enlace no se pudo validar. Solicita uno nuevo y ábrelo en el mismo navegador y dispositivo.',
    badPassword: 'Usa al menos 12 caracteres y no más de 72 bytes.',
    retry: 'No se pudo completar. Espera un momento y vuelve a intentarlo.',
    unavailable: 'El área de cuenta no está disponible en este momento.',
    none: 'No tienes pases activos.', accessError: 'No se pudo consultar tu acceso. Vuelve a intentarlo.',
    until: 'Hasta', noExpiry: 'Sin fecha de fin', refresh: 'Actualizar acceso', logout: 'Cerrar sesión',
    removed: 'Has cerrado sesión.', requestDeletion: 'Solicitar baja de la cuenta', viewLab: 'Volver al Experience Lab',
    access: 'Mis módulos',
    change: 'Cambiar contraseña', currentPassword: 'Contraseña actual', repeatPassword: 'Repite la contraseña nueva',
    passwordsDiffer: 'Las contraseñas nuevas no coinciden.', account: 'Mi cuenta',
    changeHelp: 'Escribe tu contraseña actual y elige una nueva. Después tendrás que volver a iniciar sesión.',
    changeError: 'No se pudo cambiar la contraseña. Comprueba la actual o usa la recuperación desde la pantalla de inicio.',
    cancel: 'Volver a mi cuenta', privacy: 'Privacidad',
    portalPrivacy: 'Privacidad de Mi D2R',
  },
  en: {
    title: 'My D2R', kicker: 'Digital2Real / Account', languages: 'Language', login: 'Sign in',
    invitation: 'Access is limited to invited accounts.', recover: 'Activate your access or reset password', reset: 'Save new password',
    confirm: 'Verify email', email: 'Email address', password: 'Password', newPassword: 'New password',
    send: 'Send link', sendCode: 'Send code', code: '8-digit code', verifyCode: 'Verify code', haveCode: 'I already have a code',
    codeHelp: 'Use the code from the latest email, including any leading zeroes. There is no link to open.',
    codeWait: 'Wait a minute before requesting another code. If you already have one, enter it here.',
    badCode: 'The code is invalid or has expired. Check it or request a new one.', back: 'Back to sign in', resend: 'Resend link',
    signinHelp: 'Sign in to see your access. The Notebook and Experience Lab remain open without an account.',
    signHelp: 'Use at least 12 characters. We’ll email a link to verify your address.',
    linkHelp: 'Open the email link on the same browser and device. Check spam if it does not arrive.',
    recoveryHelp: 'If that email has an account, you’ll receive a link to change your password.',
    confirmed: 'Email verified.', changed: 'Password updated. Sign in with your new password.',
    badLogin: 'Could not sign in. Check your details or activate your access with the code sent by email.',
    badLink: 'Could not verify the link. Request a new one and open it on the same browser and device.',
    badPassword: 'Use at least 12 characters and no more than 72 bytes.',
    retry: 'Could not complete the request. Wait a moment and try again.',
    unavailable: 'The account area is currently unavailable.',
    none: 'You have no active passes.', accessError: 'Could not load your access. Please try again.',
    until: 'Until', noExpiry: 'No expiry', refresh: 'Refresh access', logout: 'Sign out',
    removed: 'Signed out.', requestDeletion: 'Request account deletion', viewLab: 'Back to Experience Lab',
    access: 'My modules',
    change: 'Change password', currentPassword: 'Current password', repeatPassword: 'Repeat your new password',
    passwordsDiffer: 'The new passwords do not match.', account: 'My account',
    changeHelp: 'Enter your current password and choose a new one. You will need to sign in again.',
    changeError: 'Could not change your password. Check your current password or use recovery from the sign-in screen.',
    cancel: 'Back to my account', privacy: 'Privacy',
    portalPrivacy: 'My D2R privacy notice',
  }
};
const locale = createLocalePreference();
const cfg = __D2R_ACCOUNT_CONFIG__;
if (__D2R_INVITE_QA__) requireInviteRehearsalHost(location.origin, cfg);
else requireInviteHost(location.origin, cfg);
const storageKey = 'd2r-account-invite-session';
const callback = new URL('./', location.href);
if (location.search || location.hash) history.replaceState(null, '', callback.pathname);
// A mail client usually opens a new tab. Share only the one-time verifier
// across tabs; never store the actual session in localStorage.
const authStorage = {
  getItem(key) { return shelf(key).getItem(key); },
  setItem(key, value) { shelf(key).setItem(key, value); },
  removeItem(key) { shelf(key).removeItem(key); }
};
const shelf = key => key === storageKey + '-code-verifier' ? localStorage : sessionStorage;
const auth = createClient(cfg.url, cfg.publicKey, {
  auth: { storage: authStorage, persistSession: true, autoRefreshToken: true,
    detectSessionInUrl: false, flowType: 'pkce', storageKey }
});
const recoveryKey = 'd2r-account-invite-recovery';
const root = document.querySelector('#account-content');
const heading = document.querySelector('#account-title');
const message = document.querySelector('#account-message');
let screen = 'loading', busy = false, mail = '', user = null, grants = null, notice = '';
const msg = key => dictionary[locale.getLocale()][key];

function el(tag, label, attrs = {}) {
  const node = document.createElement(tag);
  if (label) node.textContent = label;
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}
function go(next, status = '') {
  screen = next;
  notice = status;
  if (next === 'login') { mail = ''; user = null; grants = null; }
  render();
  heading.focus();
}
async function run(action) {
  if (busy) return;
  busy = true;
  const previous = [...root.querySelectorAll('button,input')].filter(n => !n.disabled);
  for (const node of previous) node.disabled = true;
  try { await action(); }
  catch { notice = 'retry'; message.textContent = msg(notice); }
  finally { busy = false; for (const node of previous) node.disabled = false; }
}
function button(label, fn) {
  const node = el('button', msg(label), {type:'button'});
  node.addEventListener('click', fn);
  return node;
}
function line(key) { return el('p', msg(key)); }
function field(name) {
  const props = name === 'email' ? { type:'email', autocomplete:'email', maxlength:'254', value:mail } :
      name === 'code' ? { type:'text', inputmode:'numeric', autocomplete:'one-time-code', pattern:'[0-9]{8}', maxlength:'8' } :
      { type:'password', autocomplete:screen === 'login' || name === 'currentPassword' ? 'current-password' : 'new-password',
        ...(screen === 'login' || name === 'currentPassword' ? {} : {minlength:'12'}), maxlength:'72' };
  const entry = el('input', '', { name, required:'', ...props });
  const label = el('label', msg(name));
  label.append(entry);
  return label;
}
function privacyLink() {
  const local = cfg.privacyScope === 'portal';
  const path = locale.getLocale() === 'es' ? '/privacidad/' : '/en/privacy/';
  return el('a',msg(local ? 'portalPrivacy' : 'privacy'),{href:local ? path : 'https://d2rautomation.com' + path});
}
function form(names, submit, action) {
  const node = el('form');
  node.append(...names.map(field));
  if (names.includes('email') && cfg.privacyScope === 'portal') {
    const summary = el('p', cfg.privacySummary[locale.getLocale()] + ' ', {id:'account-privacy-summary'});
    summary.append(privacyLink());
    node.querySelector('[name="email"]').setAttribute('aria-describedby', summary.id);
    node.append(summary);
  }
  node.append(el('button', msg(submit), {class:'primary',type:'submit'}));
  node.addEventListener('submit', event => {
    event.preventDefault();
    const d = new FormData(node);
    if (names.includes('email')) mail = String(d.get('email')).trim();
    const passwordName = names.find(name => name === 'newPassword' || (name === 'password' && screen !== 'login'));
    if (passwordName) {
      const p = String(d.get(passwordName));
      if (p.length < 12 || new TextEncoder().encode(p).length > 72) return fail('badPassword');
    }
    run(() => action(d));
  });
  return node;
}
function tools(...children) { const wrap = el('div', '', {class:'actions'}); wrap.append(...children); return wrap; }
function fail(key) { notice = key; message.textContent = msg(key); }
async function openAccount(status = '') {
  const r = await auth.auth.getUser();
  if (r.error || !r.data.user?.email_confirmed_at) {
    if (r.error && ![401,403].includes(r.error.status) && r.error.name !== 'AuthSessionMissingError') return go('login','retry');
    return go('login');
  }
  if (sessionStorage.getItem(recoveryKey) === r.data.user.id) return go('reset');
  sessionStorage.removeItem(recoveryKey);
  user = r.data.user;
  // No user ID is accepted from a form or URL. PostgreSQL enforces ownership.
  const list = await auth.from('d2r_access_grants').select('sku,ends_at').order('sku');
  grants = list.error ? null : list.data;
  go('account', status);
}
async function changePassword(data) {
  const password = String(data.get('newPassword'));
  if (password !== data.get('repeatPassword')) return fail('passwordsDiffer');
  const current_password = String(data.get('currentPassword'));
  const r = await auth.auth.updateUser({password,current_password});
  if (r.error) return fail('changeError');
  const signout = await auth.auth.signOut({scope:'global'});
  if (signout.error) {
    await auth.auth.signOut({scope:'local'});
    // Do not invite a second change after the password was already updated.
    go('login','changed');
    return;
  }
  go('login','changed');
}
async function requestRecovery() {
  // Loopback QA uses the staging site's default redirect; the code itself is typed in the form.
  const r = await auth.auth.resetPasswordForEmail(mail, __D2R_INVITE_QA__ ? {} : {redirectTo:callback.href});
  if (r.error?.status === 429) return go('recoveryCode','codeWait');
  if (r.error && ![400,404,422].includes(r.error.status)) return fail('retry');
  go('recoveryCode');
}
async function verifyRecoveryCode(data) {
  const token = String(data.get('code')).trim();
  if (!/^[0-9]{8}$/.test(token)) return fail('badCode');
  const r = await auth.auth.verifyOtp({email:mail, token, type:'recovery'});
  if (r.error?.status === 429) return fail('retry');
  if (r.error || !r.data.session || !r.data.user) return fail('badCode');
  sessionStorage.setItem(recoveryKey,r.data.user.id);
  go('reset');
}
function render() {
  const language = locale.getLocale();
  document.documentElement.lang = language;
  document.title = msg('title') + ' · Digital2Real';
  document.querySelector('#kicker').textContent = msg('kicker');
  document.querySelector('.languages').setAttribute('aria-label', msg('languages'));
  for (const b of document.querySelectorAll('[data-locale]')) b.setAttribute('aria-pressed', String(b.dataset.locale === language));
  heading.textContent = msg('title');
  heading.tabIndex = -1;
  message.textContent = notice ? msg(notice) : '';
  const content = [];
  const back = () => {
    if (screen === 'reset') return run(async () => { const r = await auth.auth.signOut({scope:'local'}); if (r.error) return fail('retry'); sessionStorage.removeItem(recoveryKey); go('login'); });
    go('login');
  };
  if (screen === 'login') {
    content.push(line('invitation'),line('signinHelp'),form(['email','password'],'login',async d => {
      const r = await auth.auth.signInWithPassword({email:mail,password:String(d.get('password'))});
      if (r.error) return fail('badLogin');
      await openAccount();
    }),tools(button('recover',()=>go('recover'))));
  } else if (screen === 'recover') {
    content.push(line('codeHelp'), form(['email'],'sendCode',requestRecovery),
      tools(button('haveCode',()=>go('recoveryCode')),button('back',back)));
  } else if (screen === 'recoveryCode') {
    content.push(line('codeHelp'),form(['email','code'],'verifyCode',verifyRecoveryCode),
      tools(button('sendCode',()=>go('recover')),button('back',back)));
  } else if (screen === 'reset') {
    content.push(form(['newPassword'],'reset',async d => {
      const r = await auth.auth.updateUser({password:String(d.get('newPassword'))});
      if (r.error) return fail('retry');
      const signout = await auth.auth.signOut({scope:'global'});
      if (signout.error) return fail('retry');
      sessionStorage.removeItem(recoveryKey);
      go('login','changed');
    }),tools(button('back',back)));
  } else if (screen === 'change' && user) {
    content.push(line('changeHelp'), form(['currentPassword','newPassword','repeatPassword'],'change',changePassword),
      tools(button('cancel',()=>go('account'))));
  } else if (screen === 'account' && user) {
    content.push(el('h2',msg('account')), el('p',user.email),
      tools(button('change',()=>go('change'))), el('h2',msg('access')));
    if (!grants?.length) content.push(line(grants ? 'none' : 'accessError'));
    else {
      const list = el('ul');
      for (const item of grants) list.append(el('li',moduleTitle(item.sku,language) + ' · ' + (item.ends_at
        ? msg('until') + ' ' + new Date(item.ends_at).toLocaleDateString(language) : msg('noExpiry'))));
      content.push(list);
    }
    content.push(tools(button('refresh',()=>run(()=>openAccount())),button('logout',()=>run(async()=>{
      const r = await auth.auth.signOut();
      if (r.error) return fail('retry');
      go('login','removed');
    }))),el('p',''));
    content.at(-1).append(el('a',msg('requestDeletion'),{href:'mailto:hello@d2rautomation.com?subject=D2R%20account%20request'}));
  } else {
    content.push(el('p','…'));
  }
  content.push(el('a',msg('viewLab'),{href:cfg.labUrl}));
  {
    const privacy = el('p');
    privacy.append(privacyLink());
    content.push(privacy);
  }
  root.replaceChildren(...content);
}

for (const b of document.querySelectorAll('[data-locale]')) {
  b.addEventListener('click', async () => { if (!busy) { await locale.setLocale(b.dataset.locale); render(); } });
}
render();
run(openAccount);
