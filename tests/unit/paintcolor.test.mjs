// BF-76 (v4.58 geliştirilirken, Chrome masaüstü Ultra, gündüz): FC5'in koyu gri boyası Ultra'da açık mavi-gri görünüyordu
// (arka panel ortalaması v4.57'de 31,29,35, v4.58'de 38,40,53). Fiziksel boya gökyüzü yansımasını boyanın rengine karıştırıyordu.
// Düzeltme: koyu ve orta tonlarda boyanın kendi tonu korunur, ortam yansıması 1,12'den 0,85'e iner.
import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../shots/package.json',import.meta.url));const THREE=await import(pathToFileURL(req.resolve('three')).href);
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const i=src.indexOf('function carFinish('),j=src.indexOf('function makePlayerMesh(',i);assert.ok(i>=0&&j>i);
const finish=Function('THREE',src.slice(i,j)+';return carFinish')(THREE);
const p={},part=material=>({material}),u={player:true,body:part(p),bodyC:null,apil:null,glass:part({}),paint:p,rims:[part({})],stockGlass:{},stockRim:{}};
finish(u,true,new THREE.CubeTexture());const m=u.body.material;
assert.ok(m.envMapIntensity<=0.9,`boya ortam yansıması ${m.envMapIntensity}, gökyüzü boyayı maviye çeker`);
const sh={vertexShader:'#include <begin_vertex>',fragmentShader:'#include <roughnessmap_fragment>\n#include <opaque_fragment>'};m.onBeforeCompile(sh);
assert.ok(/outgoingLight=mix\(outgoingLight,diffuseColor\.rgb\*/.test(sh.fragmentShader),'boya ışıklandırmadan sonra kendi tonunu korumuyor');
assert.ok(sh.fragmentShader.indexOf('outgoingLight=mix')<sh.fragmentShader.indexOf('#include <opaque_fragment>'),'ton düzeltmesi çıktıdan önce olmalı');
// Ton düzeltmesinin GLSL'ini JS'te aynen uygula: mavi gökyüzü yansıması almış koyu gri, boyanın tonuna döner; parlak vernik ışığı beyaz kalır
const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const fix=(o,d)=>{const Lo=lum(o),Lb=Math.max(lum(d),1e-4),k=.8*(1-ss(.45,.9,Lo));return o.map((v,n)=>v+(d[n]*Lo/Lb-v)*k)};
const base=[0.070,0.078,0.091],lit=[0.020,0.026,0.042],out=fix(lit,base);
assert.ok(out[2]/out[0]<base[2]/base[0]*1.15,`koyu gri hâlâ mavi: B/R ${(out[2]/out[0]).toFixed(2)}`);
const hl=fix([0.95,0.96,0.97],base);assert.ok(Math.abs(hl[0]-0.95)<0.01&&Math.abs(hl[2]-0.97)<0.01,'vernik parlaması boyanmamalı');
console.log('PASS Ultra boyası kendi tonunu koruyor, vernik parlaması beyaz');
