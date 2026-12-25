// BF-52 (v4.33): telefondaki kare sınırı ekranın yenileme hızına göre her k'ıncı yenilemeyi çizer, kareler eşit aralıkla gelir.
// Önce 90 Hz ekranda 60 sınırı 11 ve 22 ms'lik kareleri sırayla çiziyordu (takılma). Gerçek frameGate index.html'den alınır.
import assert from 'node:assert/strict';import fs from 'node:fs';
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');const i=S.indexOf('function frameGate(G,t,iv)');assert.ok(i>0);
const src=S.slice(i,S.indexOf('return true}',i)+12);const frameGate=new Function(src+';return frameGate')();
let seed=3;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const run=(hz,iv,sec=20)=>{const G={d:0};let t=0,last=null;const ints=[];for(let k=0;k<hz*sec;k++){t+=1000/hz+(R()-0.5)*1.5;if(frameGate(G,t,iv)){if(last!=null&&k>hz)ints.push(t-last);last=t}}
 const avg=ints.reduce((a,b)=>a+b,0)/ints.length,sd=Math.sqrt(ints.reduce((a,b)=>a+(b-avg)**2,0)/ints.length);return{fps:1000/avg,sd}};
const want={60:[60,30],90:[90,30],120:[60,30],144:[72,29]};const rows=[];
for(const hz of [60,90,120,144])[1000/60,1000/30].forEach((iv,j)=>{const r=run(hz,iv);rows.push(`${hz}Hz→${r.fps.toFixed(0)}fps±${r.sd.toFixed(1)}ms`);
 assert.ok(Math.abs(r.fps-want[hz][j])<1.5,`${hz} Hz, hedef ${Math.round(1000/iv)}: ${r.fps.toFixed(1)} fps`);assert.ok(r.sd<1.5,`${hz} Hz: kare aralığı ±${r.sd.toFixed(1)} ms (eşit olmalı)`)});
// uzun duraklama (sekme değişimi) sonrası ilk kare hemen çizilir
{const G={d:0};let t=0;for(let k=0;k<120;k++){t+=16.7;frameGate(G,t,1000/30)}t+=800;assert.equal(frameGate(G,t,1000/30),true,'uzun aradan sonra kare çizilir')}
const h=S.indexOf('if(isTouch){const act=');assert.match(S.slice(h,h+200),/frameGate\(FG,t,act\?1000\/60:1000\/30\)/);
console.log('bf52: '+rows.join(', '));process.exit(0)
