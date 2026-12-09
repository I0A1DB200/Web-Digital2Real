export function previewConfig(env) {
  const value = new URL(env.D2R_SUPABASE_URL ?? 'invalid');
  const local = value.protocol === 'http:' && ['localhost','127.0.0.1'].includes(value.hostname);
  const remote = value.protocol === 'https:' && /^[a-z0-9]+\.supabase\.co$/.test(value.hostname) && !value.port;
  if ((!local && !remote) || value.pathname !== '/' || value.search || value.hash || value.username || value.password) {
    throw new Error('D2R_SUPABASE_URL must be a Supabase project origin or a loopback HTTP origin.');
  }
  const key = env.D2R_SUPABASE_PUBLISHABLE_KEY ?? '';
  // Only the modern browser key is accepted. No admin secrets or legacy JWTs.
  if (!/^sb_publishable_[A-Za-z0-9_-]{16,}$/.test(key)) throw new Error('A publishable Supabase browser key is required.');
  const recoveryMode = env.D2R_RECOVERY_MODE ?? 'link';
  if (!['link', 'code'].includes(recoveryMode)) throw new Error('D2R_RECOVERY_MODE must be link or code.');
  return { url: value.origin, publicKey: key, recoveryMode };
}
