import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inviteConfig, inviteRehearsalConfig, rehearsalBackend, requireInviteRehearsalHost, requireInviteHost, portalOrigin, productionBackend } from '../../Frontend/mi-d2r/invite-policy.mjs';
const env={D2R_INVITE_CANDIDATE:'build-only',D2R_SUPABASE_URL:productionBackend,D2R_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_'+'0'.repeat(28)};
test('exact target only; staging, alternative hosts and missing approval fail closed',()=>{
 const cfg=inviteConfig(env);
 assert.equal(cfg.url,productionBackend);
 for(const u of ['https://oevknnoxpbpczvvklfoz.supabase.co',productionBackend+'/',productionBackend+'.example.com','http://localhost:54321'])
  assert.throws(()=>inviteConfig({...env,D2R_SUPABASE_URL:u}));
 assert.throws(()=>inviteConfig({...env,D2R_INVITE_CANDIDATE:'deploy'}));
 assert.doesNotThrow(()=>requireInviteHost(portalOrigin,cfg));
 for(const origin of ['https://d2rautomation.com','https://mi-d2r-piloto.netlify.app','http://mi.d2rautomation.com'])
  assert.throws(()=>requireInviteHost(origin,cfg));
});
test('secret, legacy and missing keys are rejected',()=>{
 for(const key of ['sb_secret_'+'0'.repeat(28),'eyJhbGciOiJIUzI1NiJ9.part.sig',''])
  assert.throws(()=>inviteConfig({...env,D2R_SUPABASE_PUBLISHABLE_KEY:key}));
});
test('candidate has no signup, confirmation resend, PDF path or payment entry point',async()=>{
 const code=await readFile(new URL('../../Frontend/mi-d2r/access-invite.js',import.meta.url),'utf8');
 assert.doesNotMatch(code,/\.signUp\(|\.resend\(|\.storage\.|d2r_certificates|d2r-certificate-download|stripe|checkout/i);
 assert.match(code,/signInWithPassword/);assert.match(code,/d2r_access_grants/);
 assert.match(code,/verifyOtp/);assert.match(code,/current_password/);
});

test('QA accepts only the staging project and the fixed loopback origin, with no production fallback',()=>{
 const qa={...env,D2R_INVITE_CANDIDATE:'qa-loopback',D2R_SUPABASE_URL:rehearsalBackend};
 const cfg=inviteRehearsalConfig(qa);
 assert.doesNotThrow(()=>requireInviteRehearsalHost('http://127.0.0.1:4173',cfg));
 for(const origin of [portalOrigin,'http://localhost:4173','http://127.0.0.1:4174'])assert.throws(()=>requireInviteRehearsalHost(origin,cfg));
 assert.throws(()=>inviteRehearsalConfig({...qa,D2R_SUPABASE_URL:productionBackend}));
 assert.throws(()=>inviteRehearsalConfig({...qa,D2R_INVITE_CANDIDATE:'build-only'}));
 assert.throws(()=>inviteRehearsalConfig({...qa,D2R_SUPABASE_PUBLISHABLE_KEY:'sb_secret_'+'0'.repeat(28)}));
 assert.throws(()=>inviteConfig(qa));
});
