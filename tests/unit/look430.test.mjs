// v4.30 KALICI TEST (Arda'nın Chrome'unda görülen üç görüntü hatası):
// 1) Fiesta lacivert gündüz gri-gümüş görünüyordu (paylaşılan boya %26 gökyüzü yansıtıyordu) -> Fiesta'ya az yansıtan koyu boya; öteki arabalar aynı boyada
// 2) İç kamerada açık gri tavan zeytin yeşili görünüyordu (yerden gelen yeşil ışık) -> kabin malzemesinde yer ışığı yalnız parlaklık olarak alınır
// 3) Kaput kamerasında kaput yoktu -> yalnız gövde boyası çizilir; farlar, stoplar, camlar ve kendi ışık parlamaları yine yok (v4.14)
import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const req=createRequire(new URL('../shots/package.json',import.meta.url));const THREE=await import(req.resolve('three'));
assert.equal(THREE.REVISION,(s.match(/three@0\.(\d+)\.0/)||[])[1],'test, oyunun kullandığı three sürümüyle çalışmalı');
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255],lin=c=>c.map(v=>Math.pow(v,2.2)),srgb=c=>c.map(v=>Math.pow(Math.min(1,v),1/2.2));
// 1) boya
assert.match(s,/const darkPaintMat=Object\.assign\(paintMat\.clone\(\),\{specular:new THREE\.Color\(0x[0-9a-f]+\),reflectivity:0\.0\d\}\)/,'Fiesta için ayrı koyu boya malzemesi');
assert.match(s,/const pm=g\.style==='fiesta'&&g\.dark\?darkPaintMat:paintMat;const body=add\(g\.paint,pm,1\)/,'Fiesta gövdesi koyu renkteyse koyu boyayı, öteki arabalar ve açık renk Fiesta eski boyayı kullanmalı (BF-56)');
assert.match(s,/g\.dark=L\/k<0\.06/,'koyu renk eşiği (BF-56)');
assert.match(s,/paintMat\.reflectivity=lerp\(0\.26,0\.05,n\);darkPaintMat\.reflectivity=lerp\((0\.0\d),/,'gündüz/gece yansıması');
const dr=+s.match(/darkPaintMat\.reflectivity=lerp\((0\.\d+),/)[1];
const fc=+('0x'+s.match(/style:'fiesta'[\s\S]{0,4000}?col:'#([0-9a-f]{6})'/)[1]);
// gündüz: boya rengi = karışım(ışıklı renk, gökyüzü yansıması, yansıma oranı); gökyüzü sis rengi 0x8fc0e8
const lit=lin(hex(fc)).map(v=>v*1.4),sky=lin(hex(0x8fc0e8));const mix=r=>srgb(lit.map((v,i)=>v*(1-r)+sky[i]*r));
const sat=c=>{const mx=Math.max(...c),mn=Math.min(...c);return mx?(mx-mn)/mx:0},old=mix(0.26),neu=mix(dr);
assert.ok(neu[2]>neu[0]*1.6&&sat(neu)>0.45&&Math.max(...neu)<0.5,`gündüz lacivert kalmalı: ${neu.map(v=>(v*255|0))} (eski ${old.map(v=>(v*255|0))})`);
assert.ok(sat(old)<sat(neu),'yeni boya eskisinden daha doygun lacivert olmalı');
// 2) tavan: oyunun kendi onBeforeCompile'ı, three'nin kendi Lambert gölgelendiricisi üstünde çalıştırılır
const obc=s.match(/intMat\.onBeforeCompile=(sh=>\{[\s\S]*?\.test\(sh\.fragmentShader\)\});/);assert.ok(obc,'kabin malzemesi gölgelendirici düzeltmesi');
const intMat={userData:{}};const fn=new Function('THREE','intMat','return '+obc[1])(THREE,intMat);
const sh={fragmentShader:THREE.ShaderLib.lambert.fragmentShader,vertexShader:THREE.ShaderLib.lambert.vertexShader};fn(sh);
assert.equal(intMat.userData.hemiOk,true,'gölgelendiriciye yer ışığı düzeltmesi girmeli');
assert.match(sh.fragmentShader,/vec3 intHemi\(const in HemisphereLight h,const in vec3 n\)/);
const body=sh.fragmentShader.split('vec3 intHemi')[1];
assert.ok(!/getHemisphereLightIrradiance\(\s*hemisphereLights/.test(body),'kabinde eski yer ışığı çağrısı kalmamalı');
assert.match(s,/hemi=new THREE\.HemisphereLight\(0xcfe6ff,0x4a5a3a/);
// aşağı bakan tavan yüzeyi (w=0): eski = yerin yeşil rengi, yeni = aynı parlaklıkta gri
const liner=lin(hex(0xc2c3c0)),gnd=lin(hex(0x4a5a3a)),Y=gnd[0]*0.299+gnd[1]*0.587+gnd[2]*0.114;
const tO=srgb(liner.map((v,i)=>v*gnd[i])),tN=srgb(liner.map(v=>v*Y)),hue=c=>c[1]-(c[0]+c[2])/2;
assert.ok(hue(tO)>0.03&&Math.abs(hue(tN))<0.01,`tavan gri kalmalı: eski ${tO.map(v=>v*255|0)}, yeni ${tN.map(v=>v*255|0)}`);
// 3) kaput
const hb=s.match(/\{const ud=pm\.userData;if\(cmv===3&&ud\.player&&ud\.body&&!riding\)\{[\s\S]*?hoodM=null\}\}/);assert.ok(hb,'kaput kamerası gövde boyası bloğu');
assert.match(hb[0],/new THREE\.Mesh\(ud\.body\.geometry,(hoodMatOf\()?ud\.body\.material\)/,'kaput görüntüsü yalnız gövde boyasından');
assert.ok(!/head|tail|glass|M_HEAD|M_TAIL|glow\(/.test(hb[0]),'kaput görüntüsüne far, stop, cam ya da ışık parlaması girmemeli');
assert.match(s,/pm\.visible=cmv!==3;/,'arabanın kendisi (ışıklarıyla) kaput kamerasında gizli kalmalı');
assert.match(s,/glowSm=o\.hood\?2:/,'kaput kamerasında kendi ışık parlamaları çizilmemeli (v4.14)');
assert.match(s,/if\(hoodM&&hoodM!==h\)hoodM\.visible=false/,'araba değişince eski kaput gizlenmeli');
console.log(`PASS gündüz Fiesta ${neu.map(v=>v*255|0)} (eski ${old.map(v=>v*255|0)}); tavan ${tN.map(v=>v*255|0)} (eski ${tO.map(v=>v*255|0)}); kaput yalnız boya`);
