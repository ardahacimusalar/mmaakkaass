// v4.30 (Arda: "öteki arabalar gazı bırakınca zor yavaşlıyor", "Hepsini düzelt"): her araba gaz bırakınca belirgin yavaşlar,
// her birinin kendi motor freni var (dizel güçlü, yüksek devirli Honda'lar hafif). Gaz verince fizik aynı: son hız ve hızlanma değişmez.
import assert from 'node:assert/strict';import M from '../phys/harness.mjs';
const {PS,newCar,stepCar}=M;const h=1/120,kmh=c=>Math.hypot(c.vx,c.vy)*3.6;
function lift(id,vt){const c=newCar(PS.findIndex(p=>p.id===id));Object.assign(c.in,{thr:1,assist:true,tcs:true,esp:true,arc:true,sg:1});let t=0;
 while(t<200&&kmh(c)<vt){stepCar(c,h);t+=h}const tv=t;c.in.manual=true;const v0=kmh(c);c.in.thr=0;t=0;while(t<3){stepCar(c,h);t+=h}return{lost:v0-kmh(c),tv}}
const cars=PS.filter(p=>!p.bike&&!p.police&&p.id);let n=0;const L={};
for(const p of cars){const r=lift(p.id,200);L[p.id]=r.lost;assert.ok(r.lost>=18&&r.lost<=40,`${p.id}: 200 km/sa'ten 3 sn'de ${r.lost.toFixed(1)} km/sa kayıp (18-40 olmalı; v4.29'da 8-16)`);n++}
assert.ok(L.egea>L.civic&&L.fiesta>L.civic&&L.fe1<L.i20,`karakter: dizeller güçlü, Honda'lar hafif (${JSON.stringify(Object.fromEntries(Object.entries(L).map(([k,v])=>[k,+v.toFixed(0)])))})`);
// gaz verince aynı: motor freni ancak gaz kapalıyken çalışır; ebk'yi silince 0-200 süresi değişmemeli
for(const id of ['p106','civic','fiesta','f458']){const p=PS.find(q=>q.id===id),e=p.ebk;const a=lift(id,200).tv;p.ebk=0;const b=lift(id,200).tv;p.ebk=e;
 assert.ok(Math.abs(a-b)<0.02,`${id}: 0-200 ${a.toFixed(2)} sn, motor freni olmadan ${b.toFixed(2)} sn`)}
console.log(`ebkall: ${n} araba 200 km/sa'ten 3 sn'de 18-40 km/sa yavaşlıyor, hızlanma aynı`);
