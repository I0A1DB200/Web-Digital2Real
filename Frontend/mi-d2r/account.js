import { createClient } from '@supabase/supabase-js';
import { createLocalePreference } from '../data/locale.js';

const dictionary = {
  es: {
    title: 'Mi D2R', kicker: 'Digital2Real / Cuenta', languages: 'Idioma', login: 'Entrar',
    signup: 'Crear cuenta', recover: 'Recuperar contraseña', reset: 'Guardar nueva contraseña',
    confirm: 'Confirmar correo', email: 'Correo electrónico', password: 'Contraseña', newPassword: 'Nueva contraseña',
    send: 'Enviar enlace', back: 'Volver a entrar', resend: 'Reenviar enlace',
    signinHelp: 'Entra para ver tu acceso. El Notebook y el Experience Lab siguen abiertos sin cuenta.',
    signHelp: 'Usa al menos 12 caracteres. Te enviaremos un enlace para confirmar el correo.',
    linkHelp: 'Abre el enlace del correo en el mismo navegador y dispositivo. Si no llega, revisa el correo no deseado.',
    recoveryHelp: 'Si hay una cuenta para ese correo, recibirás un enlace para cambiar la contraseña.',
    confirmed: 'Correo confirmado.', changed: 'Contraseña actualizada. Entra con la nueva contraseña.',
    badLogin: 'No se pudo entrar. Revisa tus datos y confirma el correo si acabas de registrarte.',
    badLink: 'El enlace no se pudo validar. Solicita uno nuevo y ábrelo en el mismo navegador y dispositivo.',
    badPassword: 'Usa al menos 12 caracteres y no más de 72 bytes.',
    retry: 'No se pudo completar. Espera un momento y vuelve a intentarlo.',
    unavailable: 'El área de cuenta no está disponible en este momento.',
    access: 'Mi acceso', none: 'No tienes pases activos.', accessError: 'No se pudo consultar tu acceso. Vuelve a intentarlo.',
    until: 'Hasta', noExpiry: 'Sin fecha de fin', refresh: 'Actualizar acceso', logout: 'Cerrar sesión',
    removed: 'Has cerrado sesión.', requestDeletion: 'Solicitar baja de la cuenta', viewLab: 'Volver al Experience Lab',
    preview: 'Entorno de pruebas. Usa exclusivamente la cuenta autorizada del equipo.'
  },
  en: {
    title: 'My D2R', kicker: 'Digital2Real / Account', languages: 'Language', login: 'Sign in',
    signup: 'Create account', recover: 'Reset password', reset: 'Save new password',
    confirm: 'Verify email', email: 'Email address', password: 'Password', newPassword: 'New password',
    send: 'Send link', back: 'Back to sign in', resend: 'Resend link',
    signinHelp: 'Sign in to see your access. The Notebook and Experience Lab remain open without an account.',
    signHelp: 'Use at least 12 characters. We’ll email a link to verify your address.',
    linkHelp: 'Open the email link on the same browser and device. Check spam if it does not arrive.',
    recoveryHelp: 'If that email has an account, you’ll receive a link to change your password.',
    confirmed: 'Email verified.', changed: 'Password updated. Sign in with your new password.',
    badLogin: 'Could not sign in. Check your details and verify your email if you just signed up.',
    badLink: 'Could not verify the link. Request a new one and open it on the same browser and device.',
    badPassword: 'Use at least 12 characters and no more than 72 bytes.',
    retry: 'Could not complete the request. Wait a moment and try again.',
    unavailable: 'The account area is currently unavailable.',
    access: 'My access', none: 'You have no active passes.', accessError: 'Could not load your access. Please try again.',
    until: 'Until', noExpiry: 'No expiry', refresh: 'Refresh access', logout: 'Sign out',
    removed: 'Signed out.', requestDeletion: 'Request account deletion', viewLab: 'Back to Experience Lab',
    preview: 'Test environment. Use the approved team account only.'
  }
};
const locale = createLocalePreference();
const cfg = __D2R_ACCOUNT_CONFIG__;
const storageKey = 'd2r-account-preview-session';
const callback = new URL('./', location.href);
const callbackParams = new URLSearchParams(location.search);
const authCode = callbackParams.get('code');
const callbackError = callbackParams.has('error') || callbackParams.has('error_code')
  || /(?:^#|[&#])(?:error|error_code|access_token|refresh_token)=/.test(location.hash);
if (authCode || callbackError || callbackParams.has('code')) {
  history.replaceState(null, '', callback.pathname);
}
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
const recoveryKey = 'd2r-account-preview-recovery';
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
      { type:'password', autocomplete:screen === 'login' ? 'current-password' : 'new-password',
        ...(screen === 'login' ? {} : {minlength:'12'}), maxlength:'72' };
  const entry = el('input', '', { name, required:'', ...props });
  const label = el('label', msg(name));
  label.append(entry);
  return label;
}
function form(names, submit, action) {
  const node = el('form');
  node.append(...names.map(field), el('button', msg(submit), {class:'primary',type:'submit'}));
  node.addEventListener('submit', event => {
    event.preventDefault();
    const d = new FormData(node);
    if (names.includes('email')) mail = String(d.get('email')).trim();
    const passwordName = names.find(name => name === 'newPassword' || (name === 'password' && screen !== 'login'));
    if (passwordName && new TextEncoder().encode(String(d.get(passwordName))).length > 72) return fail('badPassword');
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
async function signUp(data) {
  const r = await auth.auth.signUp({email:mail,password:String(data.get('password')),options:{emailRedirectTo:callback.href}});
  if (r.error?.code === 'weak_password') return fail('badPassword');
  if (r.error && r.error.status !== 422) return fail('retry');
  // Fail closed on a project misconfigured to confirm automatically.
  if (r.data.session) { await auth.auth.signOut({scope:'local'}); return go('login','unavailable'); }
  go('confirm');
}
async function requestRecovery() {
  const r = await auth.auth.resetPasswordForEmail(mail,{redirectTo:callback.href});
  if (r.error && ![400,404,422].includes(r.error.status)) return fail('retry');
  go('recoveryLink');
}
async function handleCallback() {
  if (callbackError || (authCode !== null && !/^[a-z0-9_-]{16,256}$/i.test(authCode))) return go('login','badLink');
  if (!authCode) return openAccount();
  const r = await auth.auth.exchangeCodeForSession(authCode);
  if (r.error || !r.data.session || !r.data.user) return go('login','badLink');
  if (r.data.redirectType === 'recovery') {
    sessionStorage.setItem(recoveryKey,r.data.user.id);
    return go('reset');
  }
  await openAccount('confirmed');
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
  const content = [el('p',msg('preview'),{class:'kicker'})];
  const back = () => {
    if (screen === 'reset') return run(async () => { const r = await auth.auth.signOut({scope:'local'}); if (r.error) return fail('retry'); sessionStorage.removeItem(recoveryKey); go('login'); });
    go('login');
  };
  if (screen === 'login') {
    content.push(line('signinHelp'),form(['email','password'],'login',async d => {
      const r = await auth.auth.signInWithPassword({email:mail,password:String(d.get('password'))});
      if (r.error) return fail('badLogin');
      await openAccount();
    }),tools(button('signup',()=>go('signup')),button('recover',()=>go('recover')),
      button('confirm',()=>go('confirmEmail'))));
  } else if (screen === 'signup') {
    content.push(line('signHelp'),form(['email','password'],'signup',signUp),tools(button('back',back)));
  } else if (screen === 'confirmEmail') {
    content.push(form(['email'],'resend',async () => {
      const r = await auth.auth.resend({type:'signup',email:mail,options:{emailRedirectTo:callback.href}});
      if (r.error && ![400,404,422].includes(r.error.status)) return fail('retry');
      go('confirm');
    }),tools(button('back',back)));
  } else if (screen === 'recover') {
    content.push(line('recoveryHelp'),form(['email'],'send',requestRecovery),tools(button('back',back)));
  } else if (screen === 'confirm' || screen === 'recoveryLink') {
    const recovery = screen === 'recoveryLink';
    if (recovery) content.push(line('recoveryHelp'));
    content.push(line('linkHelp'),
      tools(button('resend',()=>go(recovery?'recover':'confirmEmail')),button('back',back)));
  } else if (screen === 'reset') {
    content.push(form(['newPassword'],'reset',async d => {
      const r = await auth.auth.updateUser({password:String(d.get('newPassword'))});
      if (r.error) return fail('retry');
      const signout = await auth.auth.signOut({scope:'global'});
      if (signout.error) return fail('retry');
      sessionStorage.removeItem(recoveryKey);
      go('login','changed');
    }),tools(button('back',back)));
  } else if (screen === 'account' && user) {
    content.push(el('p',user.email), el('h2',msg('access')));
    if (!grants?.length) content.push(line(grants ? 'none' : 'accessError'));
    else {
      const list = el('ul');
      for (const item of grants) list.append(el('li',item.sku + ' · ' + (item.ends_at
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
  content.push(el('a',msg('viewLab'),{href:'../#experience-lab'}));
  root.replaceChildren(...content);
}

for (const b of document.querySelectorAll('[data-locale]')) {
  b.addEventListener('click', async () => { if (!busy) { await locale.setLocale(b.dataset.locale); render(); } });
}
render();
run(handleCallback);
