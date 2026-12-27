import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../shots/package.json',import.meta.url));
const THREE=await import(pathToFileURL(req.resolve('three')).href);
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
function section(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j)}
const grade=Function('THREE',section('const lookU=','const gradeGLSL=')+';return (dt,n,d,w,m)=>{gradeSun(dt,n,d,w,m);return [...lookU.value.toArray(),...tintU.value.toArray()]}')(THREE);
const day=grade(1,0,0,'clr','oto'),rain1=grade(.05,0,0,'rain','oto'),rain=grade(30,0,0,'rain','oto');
assert.ok(day[1]>rain1[1]&&rain1[1]>rain[1]&&rain[3]<day[3]);
assert.ok(grade(30,0,1,'clr','oto')[1]>day[1]);
assert.ok(grade(30,1,0,'clr','oto')[1]<0);
assert.ok(grade(30,0,0,'fog','oto')[2]<1);
assert.ok(grade(30,0,0,'clr','kar')[6]>0);
assert.ok(grade(30,0,0,'clr','col')[1]>day[1]);
assert.equal((src.match(/#include <colorspace_fragment>/g)||[]).length>=2,true);
assert.ok(src.includes('if(gr>0.)col.rgb=gradeColor(')&&src.includes('c=gradeColor(c,vU)'));
// Parlak uç bütün kanallarda aynı oranla sıkışır (mavi gökyüzü beyaza, kırmızı stop pembeye kaymaz); yansımada parlak nokta sınırlı.

// v4.67: aynı kural, iki sınırla (bilgisayarda ışık eğrisinden sonra .88, telefonda eski .72). İkisi de 1'i en çok %1 aşar.
const knee=hf=>{const t=src.slice(src.indexOf('float m=max(c.r,max(c.g,c.b)),h='));return t.slice(0,t.indexOf('/*')).replace(/\$\{HF\?'([^']*)':'([^']*)'\}/g,(m,x,y)=>hf?x:y)};
assert.ok(knee(false).includes('h=max(m-.72,0.);c*=(min(m,.72)+h/(1.+h*3.4))/max(m,1e-4)'));
assert.ok(knee(true).includes('h=max(m-.88,0.);c*=(min(m,.88)+h/(1.+h*8.3))/max(m,1e-4)'));assert.ok(.72+1/3.4<1.02&&.88+1/8.3<1.02);
assert.ok(src.includes('r+=min(t.rgb,vec3(0.6))*k'));
assert.ok(day[1]+day[5]<.04,'gündüz parlak alan sıcaklığı düşük: '+(day[1]+day[5]));
assert.ok(src.includes('smoothstep(.015,.52,max(c.r,max(c.g,c.b)))'),'yanan stop gölge sayılmaz');
console.log('PASS saat, hava, bölge, yumuşak geçiş ve iki kalite');
