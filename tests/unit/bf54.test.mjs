// BF-54 (v4.33, Arda: "Hepsini düzelt"): v4.30'un güçlü motor freni şehir hızında fren gibi davranıp arabayı viteste durduruyordu.
// Artık 90 km/sa üstünde aynı güçte (Fiesta yine en güçlü), 20 km/sa altında yok: viteste gaz kesince araba durmaz, rölantide süzülür.
import assert from 'node:assert/strict';import M from '../phys/harness.mjs';
const {PS,newCar,stepCar}=M;const h=1/120,kmh=c=>Math.hypot(c.vx,c.vy)*3.6;
function lift(id,g,v0,secs){const c=newCar(PS.findIndex(p=>p.id===id));Object.assign(c.in,{thr:1,assist:true,tcs:true,esp:true,sg:1,manual:false});let t=0;
 while(kmh(c)<v0&&t<40){stepCar(c,h);t+=h}c.in.manual=true;if(g)c.gear=g;c.in.thr=0;const out=[];for(let k=1;k<=secs*120;k++){stepCar(c,h);if(k%120===0)out.push(kmh(c))}return out}
for(const id of ['fiesta','egea','toros','civic','supra','p106']){
 const a=lift(id,2,40,20);assert.ok(a[19]>2,`${id}: 2. viteste 40'tan gaz kesince 20 sn sonra ${a[19].toFixed(1)} km/sa (durmamalı)`);
 assert.ok(a[4]>20,`${id}: 2. viteste 40'tan 5 sn'de ${a[4].toFixed(1)} km/sa'e düştü (fren gibi, v4.30'da 7-17)`)}
// yüksek hızda güç aynı: 130'dan 4. viteste 3 sn'de belirgin kayıp, Fiesta en güçlü
const L={};for(const id of ['fiesta','egea','civic']){const r=lift(id,4,130,3);L[id]=130-r[2]}
assert.ok(L.fiesta>L.egea&&L.egea>L.civic&&L.civic>8,`130'dan 4. viteste 3 sn kayıp: ${JSON.stringify(L)}`);
console.log('bf54: şehir hızında durdurmuyor, yüksek hızda güçlü, Fiesta en güçlü',JSON.stringify(Object.fromEntries(Object.entries(L).map(([k,v])=>[k,+v.toFixed(1)]))));process.exit(0)
