export const portalOrigin = 'https://mi.d2rautomation.com';
export const productionBackend = 'https://zddyjvvxgwchygtvehuf.supabase.co';
export function inviteConfig(env) {
  if (env.D2R_INVITE_CANDIDATE !== 'build-only') throw new Error('Explicit build-only intent required');
  if (env.D2R_SUPABASE_URL !== productionBackend) throw new Error('Only the D2R EU production backend is allowed');
  const publicKey = env.D2R_SUPABASE_PUBLISHABLE_KEY ?? '';
  if (!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(publicKey)) throw new Error('Only the browser publishable key is allowed');
  return {publicKey, url:productionBackend, origin:portalOrigin, labUrl:'https://d2rautomation.com/#experience-lab'};
}
export const rehearsalBackend = 'https://oevknnoxpbpczvvklfoz.supabase.co';
const rehearsalOrigin = 'http://127.0.0.1:4173';
export function inviteRehearsalConfig(env) {
  if (env.D2R_INVITE_CANDIDATE !== 'qa-loopback' || env.D2R_SUPABASE_URL !== rehearsalBackend) {
    throw new Error('Loopback QA is restricted to the D2R EU staging project');
  }
  const publicKey=env.D2R_SUPABASE_PUBLISHABLE_KEY ?? '';
  if (!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(publicKey)) throw new Error('Only the browser publishable key is allowed');
  return {publicKey,url:rehearsalBackend,origin:rehearsalOrigin,labUrl:'https://d2rautomation.com/#experience-lab',mode:'rehearsal'};
}
export function requireInviteRehearsalHost(origin,cfg) {
  if (cfg.mode === 'rehearsal' && origin === rehearsalOrigin && cfg.origin === rehearsalOrigin && cfg.url === rehearsalBackend) return;
  throw new Error('Rehearsal is restricted to the exact loopback origin');
}
export function requireInviteHost(origin,cfg) {
  if (origin !== portalOrigin || cfg.origin !== portalOrigin || cfg.url !== productionBackend) {
    throw new Error('Invite portal is not permitted on this host');
  }
}
