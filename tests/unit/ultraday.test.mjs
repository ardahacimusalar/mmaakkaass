import assert from 'node:assert/strict';
import fs from 'node:fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const start=s.indexOf(' paintMat.reflectivity=lerp('),end=s.indexOf(' if(cfg.pix===3){scene.fog',start);
assert.ok(start>0&&end>start);
const mats={paintMat:{specular:{setHex(){return this},multiplyScalar(){}}},glassMat:{},darkPaintMat:{},chromeMat:{},rimMat:{},npcShinyMat:{reflectivity:0.08}};
const light=Function(...Object.keys(mats),'isTouch','cfg','ult','n','dk','lerp',s.slice(start,end));
function sample(pix,n=0,fx=0,touch=false){
 light(...Object.values(mats),touch,{pix},{fx},n,0,(a,b,t)=>a+(b-a)*t);
 return Object.values(mats).map(m=>m.reflectivity);
}
const high=sample(0),ultra=sample(3);
for(const i of [0,1,4,5])assert.ok(ultra[i]>high[i],'Ultra gündüz boya, cam, jant, trafik yansıması '+i);
assert.equal(ultra[2],high[2],'koyu Fiesta korunur');
for(const p of [0,1,2])assert.deepEqual(sample(p),high);
assert.deepEqual(sample(3,0,1),high);
assert.deepEqual(sample(3,1),sample(0,1));
{const lo=sample(1,0,0,true),hi=sample(0,0,0,true),ul=sample(3,0,0,true);for(const i of [0,1,4])assert.ok(ul[i]>hi[i]&&hi[i]>lo[i],'telefon: Ultra > Yüksek > Orta '+i);
 assert.deepEqual(sample(3,0,1,true),hi);assert.deepEqual(sample(0,1,0,true),sample(1,1,0,true));}
const bloom=Function('ult','NIGHT','DUSK',s.slice(s.indexOf('const bs=ult.bloom'),s.indexOf(';',s.indexOf('const bs=ult.bloom')))+';return bs');
assert.equal(bloom({bloom:true},0,0),0);assert.ok(bloom({bloom:true},1,0)>0);assert.equal(bloom({bloom:true,fx:1},1,0),0);
assert.ok(s.includes('U.ao.value=ult.dz?0.59:0'));
assert.equal(s.split('shadowQ.m.material.map=').length-1,2,'temas gölgesi dokusu tek yerde seçilir (=== karşılaştırması dahil)');
assert.ok(s.includes('shadowQ.m.material.map=cfg.pix===3||cfg.pix===0?contactTex:blobTex'));
console.log('PASS Ultra gündüz araç yansımaları, geri dönüş, parlama ve AO');
