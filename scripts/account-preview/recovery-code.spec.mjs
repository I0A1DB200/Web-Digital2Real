import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { CERTIFICATE_BUCKET, certificateFile, moduleTitle } from '../../Frontend/mi-d2r/modules.js';
import { previewConfig } from './config.mjs';

const source=(await readFile(new URL('../../Frontend/mi-d2r/account.js',import.meta.url),'utf8'))
  .replace(/^import .*;\n/gm,'')
  + '\n;globalThis.testView={state:()=>screen, start:(value)=>{mail=value;return requestRecovery()}, verify:(value)=>verifyRecoveryCode({get:()=>value}), setup:()=>handleCallback()};';
function makeApp(recoveryMode, session=new Map(), requestError=null, signedIn=false) {
  class Elem {
    constructor(tag) { this.tag=tag; this.attrs={}; this.nodes=[]; this.handlers={}; this.dataset={}; this.textContent=''; }
    setAttribute(k,v) {this.attrs[k]=v;}
    append(...n){this.nodes.push(...n);}
    replaceChildren(...n){this.nodes=n;}
    focus(){}
    querySelectorAll(){return this.nodes.flatMap(n=>[n,...n.querySelectorAll()]);}
    addEventListener(k,f){this.handlers[k]=f;}
  }
  const doc=new Map();
  const opened=[];
  const body=new Elem('body');
  Elem.prototype.click=function(){opened.push(this.attrs)};
  Elem.prototype.remove=function(){};
  const document={body,documentElement:{},querySelector:k=>{if(!doc.has(k))doc.set(k,new Elem(k));return doc.get(k);},
    createElement:k=>new Elem(k),querySelectorAll:()=>[]};
  const store=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
  const user={id:'11111111-1111-4111-8111-111111111111',email:'qa@example.test',email_confirmed_at:'confirmed'};
  let signed=signedIn, accepted=false;
  const calls=[];
  const auth={
    getUser:async()=>({data:{user:signed?user:null},error:null}),
    resetPasswordForEmail:async(email,options)=>{calls.push(['recover',email,options.redirectTo]);return {error:requestError};},
    verifyOtp:async opts=>{calls.push(['verify',opts.email,opts.token,opts.type]);
      if(opts.token!=='00192467'||accepted)return {data:{},error:{status:403}};
      accepted=true;signed=true;return {data:{session:{},user},error:null};
    },
    updateUser:async data=>{assert(signed);calls.push(['update',data.password,data.current_password]);return {error:data.current_password === 'wrong' ? {status:400} : null};},
    signOut:async opts=>{signed=false;calls.push(['signout',opts.scope]);return {error:null};},
    signInWithPassword:async data=>{if(data.password!==calls.find(x=>x[0]==='update')?.[1])return {error:{status:400}};signed=true;return {error:null};}
  };
  const ctx={document, location:{href:'https://staging.example.test/',search:'',hash:''},
    history:{replaceState(){throw Error('unexpected redirect');}},URL,URLSearchParams,TextEncoder,
    FormData:class {constructor(node){this.data=node.formValues;}get(k){return this.data[k];}},
    localStorage:store(new Map()),sessionStorage:store(session),__D2R_ACCOUNT_CONFIG__:{url:'https://project.supabase.co',publicKey:'test',recoveryMode},
    CERTIFICATE_BUCKET, certificateFile, moduleTitle, setTimeout:fn=>fn(),
    createLocalePreference:()=>({getLocale:()=> 'es'}),createClient:()=>({auth,
      from:table=>({select:()=>({order:async()=>({data:signedIn
        ? (table==='d2r_certificates' ? [{id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',sku:'env-002',completed_on:'2026-12-09'}]
        : [{sku:'env-002',ends_at:null}]) : []})})}),
      storage:{from:bucket=>({download:async path=>{
        calls.push(['download',bucket,path]);return {data:new Blob(['%PDF-fixture'],{type:'application/pdf'})};
      }})}
    })};
  runInNewContext(source,ctx);
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  return {view:ctx.testView,calls,session,settle,doc,opened,
    tap:async label=>{doc.get('#account-content').nodes.flatMap(n=>[n,...n.querySelectorAll()]).find(n=>n.textContent===label).handlers.click();await settle();},
    submit:async values=>{
      const form=doc.get('#account-content').nodes.find(n=>n.tag==='form');
      form.formValues=values;form.handlers.submit({preventDefault(){}});await settle();
    }};
}
test('code recovery: malformed and invalid codes do not unlock reset; valid code changes password and signs in',async()=>{
  const a=makeApp('code');
  await a.settle();
  await a.view.start('qa@example.test');
  assert.equal(a.view.state(),'recoveryCode');
  const field=a.doc.get('#account-content').nodes.find(n=>n.tag==='form').nodes[1].nodes[0];
  assert.equal(field.attrs.autocomplete,'one-time-code');
  assert.equal(field.attrs.maxlength,'8');
  await a.view.verify('001924');
  assert.equal(a.calls.length,1);
  await a.view.verify('00000000');
  assert.equal(a.view.state(),'recoveryCode');
  await a.view.verify('00192467');
  assert.equal(a.view.state(),'reset');
  await a.view.setup();
  assert.equal(a.view.state(),'reset');
  await a.submit({newPassword:'synthetic-new-password'});
  assert.equal(a.view.state(),'login');
  assert.deepEqual(a.calls.at(-1),['signout','global']);
  assert.equal(a.session.size,0);
  await a.submit({email:'qa@example.test',password:'synthetic-new-password'});
  assert.equal(a.view.state(),'account');
  await a.view.start('qa@example.test');
  await a.view.verify('00192467');
  assert.equal(a.view.state(),'recoveryCode');
  assert.deepEqual(a.calls[2],['verify','qa@example.test','00192467','recovery']);
});
test('link recovery remains the default; code template contains no link',async()=>{
  const env={D2R_SUPABASE_URL:'http://127.0.0.1:54321',D2R_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_'+ '0'.repeat(28)};
  assert.equal(previewConfig(env).recoveryMode,'link');
  assert.equal(previewConfig({...env,D2R_RECOVERY_MODE:'code'}).recoveryMode,'code');
  assert.throws(()=>previewConfig({...env,D2R_RECOVERY_MODE:'unknown'}));
  const a=makeApp('link');await a.settle();await a.view.start('qa@example.test');
  assert.equal(a.view.state(),'recoveryLink');
  const template=await readFile(new URL('../../supabase/templates/recovery-code.html',import.meta.url),'utf8');
  assert.match(template,/{{ \.Token }}/);
  assert.doesNotMatch(template,/ConfirmationURL|href\s*=|src\s*=/i);
});

test('an already delivered code can be verified without requesting a new email',async()=>{
  const a=makeApp('code');
  await a.settle();
  const tap=label=>a.doc.get('#account-content').nodes.flatMap(n=>[n,...n.querySelectorAll()]).find(n=>n.textContent===label).handlers.click();
  tap('Recuperar contraseña');
  tap('Ya tengo un código');
  assert.equal(a.calls.length,0);
  await a.submit({email:'qa@example.test',code:'00192467'});
  assert.equal(a.view.state(),'reset');
  assert.deepEqual(a.calls,[['verify','qa@example.test','00192467','recovery']]);
});
test('a rate-limited resend preserves a path to verify the existing code', async()=>{
  const a=makeApp('code', new Map(), {status:429});
  await a.settle();
  await a.view.start('qa@example.test');
  assert.equal(a.view.state(),'recoveryCode');
  const field=a.doc.get('#account-content').nodes.find(n=>n.tag==='form').nodes[0].nodes[0];
  assert.equal(field.attrs.value,'qa@example.test');
  assert.match(a.doc.get('#account-message').textContent,/Espera un minuto/);
});

test('account panel displays modules and downloads an authenticated certificate before password change', async()=>{
  const a=makeApp('code',new Map(),null,true);
  await a.settle();
  assert.equal(a.view.state(),'account');
  const panel=a.doc.get('#account-content').nodes;
  assert.ok(panel.some(n=>n.textContent==='Mis módulos'));
  assert.ok(panel.some(n=>n.textContent==='Mis certificados'));
  await a.tap('Descargar PDF');
  assert.deepEqual(a.calls[0],['download','d2r-certificates','11111111-1111-4111-8111-111111111111/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.pdf']);
  assert.match(a.opened[0].download,/^D2R-.*\.pdf$/);
  await a.tap('Cambiar contraseña');
  await a.submit({currentPassword:'old-fixture',newPassword:'synthetic-new-password',repeatPassword:'not-matching'});
  assert.equal(a.calls.length,1);
  await a.submit({currentPassword:'wrong',newPassword:'synthetic-new-password',repeatPassword:'synthetic-new-password'});
  assert.equal(a.view.state(),'change');
  await a.submit({currentPassword:'old-fixture',newPassword:'synthetic-new-password',repeatPassword:'synthetic-new-password'});
  assert.deepEqual(a.calls.at(-2),['update','synthetic-new-password','old-fixture']);
  assert.deepEqual(a.calls.at(-1),['signout','global']);
  assert.equal(a.view.state(),'login');
});
