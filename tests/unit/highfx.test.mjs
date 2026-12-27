import fs from 'node:fs';
import assert from 'node:assert/strict';
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j)};
const {ecoStep}=Function(cut('function qualStep(','// The old time-based')+cut('function ecoStep(','// Yüksek: küçük')+';return {ecoStep}')();
const device=()=>{const P={lo:0,hi:0,cd:0,uw:6,su:99,sd:0};let v=1,flips=0;return{P,get v(){return v},get flips(){return flips},
 run(fps,sec){for(let i=0;i<sec*8;i++){const e=P.eco;v=ecoStep(P,fps,0.125,v);if(!!e!==!!P.eco)flips++}}}};
{const d=device();d.run(40,2);assert.equal(d.P.eco,true,'önce gölge');assert.equal(d.v,1,'çözünürlük korunur');d.run(40,5);assert.ok(d.v<1,'sonra çözünürlük')}
{const d=device();d.run(40,2);d.run(60,15);assert.equal(d.P.eco,true,'20 sn dolmadan dönmez');d.run(60,12);assert.equal(d.P.eco,false)}
{// tam efekt 44, azaltılmış 60 kare/sn veren telefon: 10 dakikada sürekli açılıp kapanmamalı
 const d=device();for(let t=0;t<600*8;t++)d.run(d.P.eco?60:44,0.125);assert.ok(d.flips<=13,'10 dk içinde değişim: '+d.flips);assert.equal(d.P.ew,160)}
assert.ok(src.includes('(cfg.pix===0?ecoStep:qualStep)(PF,FM.fps,realS,dynS)'));
console.log('PASS BF-73 telefonda Yüksek: önce gölge, sonra çözünürlük, katlanan bekleme');
