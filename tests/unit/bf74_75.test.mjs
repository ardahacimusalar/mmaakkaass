// BF-74 (mm v4.57, Arda'nın Chrome'unda FC5 önden): yeni H rozetinde önde yatay çizgi görünmüyordu ("II"). Rozetin parçaları ayrı ayrı
// kaportaya oturuyordu; geniş koyu zemin daha dışarı itildi, ortadaki kısa çizgi zeminin içinde kaldı. Arkada aynı rozet doğruydu.
// BF-75: önde lambalar arasındaki koyu çıta ve krom kenarı (W*0,46 = 0,83 m) yeni farın iç ucunu (x 0,365) aşıp cam üstünde kutu gibi taşıyordu.
import assert from 'node:assert/strict';import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const dir=new URL('../shots/',import.meta.url).pathname,root=dir+'../../';
const src=fs.readFileSync(root+'index.html','utf8'),html=src.split('\n');
const s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
let body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
const hook="for(const q of P)q._grp='hb'+dir";assert.ok(body.includes(hook),'FC5 rozeti parçaları birlikte (aynı _grp) oturmuyor');
body=body.replace(hook,hook+";(globalThis.__X=globalThis.__X||[]).push([dir,P])");
fs.mkdirSync(dir+'.build',{recursive:true});fs.writeFileSync(dir+'.build/bf74.mjs',fs.readFileSync(dir+'mock.js','utf8')+body+'\nglobalThis.__H={THREE,PDEF,vehGeo};\n}\n');
const ce=console.error;console.error=()=>{};await import(pathToFileURL(dir+'.build/bf74.mjs').href);console.error=ce;
const {PDEF,vehGeo}=globalThis.__H;const fi=PDEF.findIndex(d=>d.style==='civic'&&d.player);assert.ok(fi>=0,'FC5 bulunamadı');
globalThis.__X=[];vehGeo('p'+fi,PDEF[fi]);assert.equal(globalThis.__X.length,2,'önde ve arkada birer rozet olmalı');
for(const[d,P]of globalThis.__X){const bb=P.map(g=>(g.computeBoundingBox(),g.boundingBox));const out=b=>d>0?-b.min.z:b.max.z;// dış yüz
 const plate=out(bb[0]);for(let i=1;i<bb.length;i++)assert.ok(out(bb[i])>plate+0.004,`${d>0?'ön':'arka'} rozet: ${i}. parça zeminin ${((plate-out(bb[i]))*1000).toFixed(1)} mm içinde`)}
const L=src.match(/g\.dec\(1,([0-9.W*]+),0\.06,0,0\.705,'#16181b'/);assert.ok(L,'FC5 ön çıtası bulunamadı');const w=eval(L[1].replace('W',String(PDEF[fi].W)));
assert.ok(w/2<=0.365+1e-6,`ön çıta x ${(w/2).toFixed(3)}'e uzanıyor, far x 0,365'te başlıyor`);
console.log('PASS FC5: rozetin H harfi önde ve arkada zeminin önünde, ön çıta farın iç ucunda bitiyor');process.exit(0);
