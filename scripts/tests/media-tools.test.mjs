import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,readFile,writeFile,mkdir,rm,link} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const exec=promisify(execFile);
const script=fileURLToPath(new URL('../media-tools.py',import.meta.url));
const hash=data=>createHash('sha256').update(data).digest('hex');
const python=async(code,...args)=>(await exec('python',['-c',code,...args])).stdout;
const run=async(...args)=>JSON.parse((await exec('python',[script,...args])).stdout);
async function fixture(fn){const root=await mkdtemp(path.join(tmpdir(),'d2r-media-'));try{return await fn(root);}finally{await rm(root,{recursive:true,force:true});}}
async function baseImage(root){
 const file=path.join(root,'source.png');
 await python('from PIL import Image;import sys;im=Image.new("RGB",(240,150));im.putdata([((x*3)%256,(y*5)%256,(x+y)%256) for y in range(150) for x in range(240)]);im.save(sys.argv[1])',file);
 return file;
}

test('localized PNG/WebP variants preserve every decoded pixel outside edit bounds and the original file',async()=>fixture(async root=>{
 const source=await baseImage(root),before=await readFile(source),spec=path.join(root,'edit.json');
 await writeFile(spec,JSON.stringify({edits:[{rect:[20,40,190,100],fill:'#181818',text:'24.0 V',font_size:24,text_color:'#f0f0f0'}]}));
 for(const extension of ['png','webp']){
  const output=path.join(root,'variant.'+extension),audit=await run('edit',source,output,'--spec',spec);
  assert.equal(audit.source_sha256,hash(before));assert.equal(audit.output_sha256,hash(await readFile(output)));
  assert.equal(audit.outside_regions_unchanged,true);assert.equal(audit.technical_approval,'not_inferred');
  const check=JSON.parse(await python('from PIL import Image;import sys,json;a=Image.open(sys.argv[1]).convert("RGBA");b=Image.open(sys.argv[2]).convert("RGBA");bad=[];changed=0\nfor y in range(a.height):\n for x in range(a.width):\n  different=a.getpixel((x,y))!=b.getpixel((x,y))\n  if different and not (20<=x<190 and 40<=y<100):bad.append((x,y))\n  changed+=int(different)\nprint(json.dumps({"bad":bad,"changed":changed}))',source,output));
  assert.deepEqual(check.bad,[]);assert.ok(check.changed>1000);
 }
 assert.deepEqual(await readFile(source),before);
}));

test('localized edits reject destructive outputs, outside bounds and text that cannot fit',async()=>fixture(async root=>{
 const source=await baseImage(root),before=await readFile(source),spec=path.join(root,'edit.json'),output=path.join(root,'out.png');
 const rejects=async edits=>{await writeFile(spec,JSON.stringify({edits}));await assert.rejects(run('edit',source,output,'--spec',spec));};
 await rejects([{rect:[-1,0,20,20],text:'X'}]);await rejects([{rect:[1,1,10,10],text:'UNREADABLE CLIPPED TEXT',font_size:24}]);
 await writeFile(spec,JSON.stringify({edits:[{rect:[1,1,30,30],fill:'#fff'}]}));
 await assert.rejects(run('edit',source,source,'--spec',spec),/originals cannot be overwritten/);
 const alias=path.join(root,'hardlink.png');await link(source,alias);await assert.rejects(run('edit',source,alias,'--spec',spec),/originals cannot be overwritten/);
 await assert.rejects(run('edit',source,path.join(root,'out.jpg'),'--spec',spec),/PNG or lossless WebP/);
 assert.deepEqual(await readFile(source),before);
}));

test('deterministic SVG export and contact sheets retain sources and render expected dimensions/colors',async()=>fixture(async root=>{
 const source=path.join(root,'source.svg'),output=path.join(root,'render.png');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="120" height="80"><rect width="120" height="80" fill="white"/><circle cx="60" cy="40" r="20" fill="red"/></svg>';
 await writeFile(source,svg);const receipt=await run('render-svg',source,output);assert.deepEqual(receipt.dimensions,[120,80]);
 const colors=JSON.parse(await python('from PIL import Image;import json,sys;im=Image.open(sys.argv[1]).convert("RGB");print(json.dumps([im.getpixel((60,40)),im.getpixel((1,1))]))',output));
 assert.deepEqual(colors,[[255,0,0],[255,255,255]]);assert.equal(await readFile(source,'utf8'),svg);
 const pngBefore=await readFile(output),sheet=path.join(root,'sheet.png');const result=await run('contact-sheet',output,output,'--output',sheet,'--columns','2','--thumb-width','120','--thumb-height','80');assert.equal(result.images,2);assert.deepEqual(await readFile(output),pngBefore);
 const dims=JSON.parse(await python('from PIL import Image;import sys,json;print(json.dumps(Image.open(sys.argv[1]).size))',sheet));assert.deepEqual(dims,[288,142]);
}));

async function packageRoot(root){
 const pkg=path.join(root,'package');await mkdir(path.join(pkg,'ASSETS'),{recursive:true});const asset=Buffer.from('SAFE_PAYLOAD');
 await writeFile(path.join(pkg,'ASSETS/a.bin'),asset);await writeFile(path.join(pkg,'MANIFEST.json'),JSON.stringify({files:[{file:'ASSETS/a.bin',sha256:hash(asset)}]}));return pkg;
}

test('package hashes are verified and two deterministic ZIP exports are byte-identical',async()=>fixture(async root=>{
 const pkg=await packageRoot(root);assert.equal((await run('validate',pkg,'--strict')).status,'PASS');
 const one=path.join(root,'one.zip'),two=path.join(root,'two.zip');
 const result=await run('pack',pkg,one,'--prefix','EE0038_Codex','--strict');assert.equal(result.zip_crc,'PASS');assert.equal(result.validated_files,1);
 await run('pack',pkg,two,'--prefix','EE0038_Codex','--strict');assert.deepEqual(await readFile(one),await readFile(two));
 assert.equal((await run('validate',one,'--strict')).status,'PASS');
 await writeFile(path.join(pkg,'ASSETS/a.bin'),'altered');await assert.rejects(run('validate',pkg),/SHA-256 mismatch/);
 await assert.rejects(run('pack',pkg,path.join(pkg,'self.zip')),/outside the package root/);
}));

test('manifests reject missing/traversal members and strict mode rejects undeclared files',async()=>fixture(async root=>{
 const pkg=await packageRoot(root);await writeFile(path.join(pkg,'extra.txt'),'extra');
 await assert.rejects(run('validate',pkg,'--strict'),/Undeclared/);
 for(const file of ['../outside','/absolute','C:\\outside','missing.bin']){
  await writeFile(path.join(pkg,'MANIFEST.json'),JSON.stringify({files:[{file,sha256:'a'.repeat(64)}]}));
  await assert.rejects(run('validate',pkg),/Unsafe|Invalid|Missing/);
 }
}));

test('ZIP validation rejects path traversal, duplicate members, symlinks and broken CRC',async()=>fixture(async root=>{
 for(const type of ['traversal','duplicate','symlink','crc']){
  const file=path.join(root,type+'.zip');
  await python('import sys,zipfile,json,hashlib,stat;out,kind=sys.argv[1:];payload=b"SAFE_PAYLOAD";manifest=json.dumps({"files":[{"file":"a.bin","sha256":hashlib.sha256(payload).hexdigest()}]})\nwith zipfile.ZipFile(out,"w",zipfile.ZIP_STORED) as z:\n z.writestr("MANIFEST.json",manifest);z.writestr("a.bin",payload)\n if kind=="traversal":z.writestr("../escape",b"x")\n if kind=="duplicate":z.writestr("a.bin",payload)\n if kind=="symlink":\n  i=zipfile.ZipInfo("link");i.create_system=3;i.external_attr=(stat.S_IFLNK|0o777)<<16;z.writestr(i,"a.bin")\nif kind=="crc":\n data=open(out,"rb").read();data=data.replace(payload,b"FAIL_PAYLOAD",1);open(out,"wb").write(data)',file,type);
  await assert.rejects(run('validate',file),/Unsafe|Duplicate|symlink|CRC/);
 }
}));

test('nested manifests use their own directory as the hash inventory root in directories and ZIPs',async()=>fixture(async root=>{
 const pkg=await packageRoot(root);await mkdir(path.join(root,'outer'));await mkdir(path.join(root,'outer','nested'));await exec('python',['-c','import shutil,sys;shutil.copytree(sys.argv[1],sys.argv[2],dirs_exist_ok=True)',pkg,path.join(root,'outer','nested')]);
 const outer=path.join(root,'outer');assert.equal((await run('validate',outer,'--manifest','nested/MANIFEST.json','--strict')).status,'PASS');
 const archive=path.join(root,'nested.zip');await run('pack',outer,archive,'--manifest','nested/MANIFEST.json','--strict');assert.equal((await run('validate',archive,'--manifest','nested/MANIFEST.json','--strict')).status,'PASS');
}));
