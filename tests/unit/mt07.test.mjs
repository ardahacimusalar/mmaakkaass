// node tests/unit/mt07.test.mjs — Yamaha MT-07: sıralama, dükkân, kurallar, model tanımı ve sürüş (gerçek değerler: 689 cc CP2, 184 kg, 6 vites)
import fs from 'node:fs';import assert from 'node:assert/strict';
import M from '../phys/harness.mjs';
const {PS,newCar,stepCar}=M;
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const rules=fs.readFileSync(new URL('../../firestore.rules',import.meta.url),'utf8');
let n=0;const ok=(name,f)=>{f();n++;console.log('PASS',name)};
const rank=id=>{const p=PS.find(p=>p.id===id);return p.rank||p.hp};
const mt=PS.find(p=>p.id==='mt07');
ok('MT-07 PS içinde motosiklet olarak var',()=>{assert.ok(mt);assert.equal(mt.bike,1);assert.equal(mt.gears.length,6);assert.equal(mt.kgShow,184)});
ok('garajda Fiorino ile 106 arasında',()=>assert.ok(rank('fiorino')<rank('mt07')&&rank('mt07')<rank('p106'),`${rank('fiorino')} ${rank('mt07')} ${rank('p106')}`));
ok('dükkânda ve kurallarda satılık',()=>{assert.match(html,/SHOP=\[[^\]]*'mt07'/);assert.match(rules,/shopCars\(\)[^\n]*'mt07'/)});
ok('PDEF sırası PS ile aynı, MT-07 kendi modelini kullanır',()=>{
 const pdefLine=html.split('\n').filter(l=>/kit:'mt07'/.test(l)&&/bike:1/.test(l));assert.equal(pdefLine.length,1);
 assert.match(html,/def\.kit==='mt07'\?bikeModelMT\(def\):bikeModel\(def\)/)});
ok('ses tanımı var (270° krank)',()=>assert.match(html,/\bmt07:\{h:\{1:/));
const run=(o)=>{const c=newCar(PS.indexOf(mt));Object.assign(c.in,{thr:1,brk:0,steerN:0,assist:true,tcs:o.tcs!==false,esp:true,arc:true,sg:1,manual:!!o.gear,wly:!!o.wly,boost:!!o.boost});if(o.gear)c.gear=o.gear;
 const h=1/240;let t=0,mx=0,t100=0;while(t<o.T){stepCar(c,h);t+=h;mx=Math.max(mx,c.pitch*57.3);const k=Math.hypot(c.vx,c.vy)*3.6;if(!t100&&k>=100)t100=t}return{mx,t100,kmh:Math.hypot(c.vx,c.vy)*3.6}};
ok('0-100 106\'dan yavaş, R25\'ten hızlı (2.4–3.4 sn)',()=>{const r=run({T:6});assert.ok(r.t100>2.4&&r.t100<3.4,'t100 '+r.t100.toFixed(2))});
ok('son hız 320–360 km/sa',()=>{const r=run({T:60});assert.ok(r.kmh>320&&r.kmh<360,r.kmh.toFixed(0))});
ok('1. viteste TCS kapalı ön teker kalkar',()=>assert.ok(run({T:4,tcs:false,gear:1}).mx>12));
ok('6. viteste 120\'den tam gaz + ÖN KALDIR: kalkmaz',()=>{const c=newCar(PS.indexOf(mt));Object.assign(c.in,{thr:1,brk:0,steerN:0,assist:true,tcs:false,esp:true,arc:true,sg:1,manual:true,wly:true,boost:true});c.gear=6;c.vx=120/3.6;let mx=0;for(let i=0;i<240*8;i++){stepCar(c,1/240);mx=Math.max(mx,c.pitch*57.3)}assert.ok(mx<2,mx.toFixed(1))});
for(const [g,v] of [[4,100],[5,150],[6,80],[6,180]])ok(g+'. viteste '+v+"'den tam gaz + 100 HP + ÖN KALDIR: kalkmaz",()=>{const c=newCar(PS.indexOf(mt));Object.assign(c.in,{thr:1,brk:0,steerN:0,assist:true,tcs:false,esp:true,arc:true,sg:1,manual:true,wly:true,boost:true});c.gear=g;c.vx=v/3.6;let mx=0;for(let i=0;i<240*8;i++){stepCar(c,1/240);mx=Math.max(mx,c.pitch*57.3)}assert.ok(mx<2,mx.toFixed(1))});
console.log(n+' test geçti');
