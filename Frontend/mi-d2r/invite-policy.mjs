export const portalOrigin = 'https://mi.d2rautomation.com';
export const productionBackend = 'https://zddyjvvxgwchygtvehuf.supabase.co';
export function inviteConfig(env) {
  if (env.D2R_INVITE_CANDIDATE !== 'build-only') throw new Error('Explicit build-only intent required');
  if (env.D2R_SUPABASE_URL !== productionBackend) throw new Error('Only the D2R EU production backend is allowed');
  const publicKey = env.D2R_SUPABASE_PUBLISHABLE_KEY ?? '';
  if (!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(publicKey)) throw new Error('Only the browser publishable key is allowed');
  return {publicKey, url:productionBackend, origin:portalOrigin, labUrl:'https://d2rautomation.com/#experience-lab'};
}
export function requireInviteHost(origin,cfg) {
  if (origin !== portalOrigin || cfg.origin !== portalOrigin || cfg.url !== productionBackend) {
    throw new Error('Invite portal is not permitted on this host');
  }
}
