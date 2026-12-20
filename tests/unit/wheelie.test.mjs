// v3.87: motosiklette ön kaldırma yalnız gerçek ivmeye bağlı (kesicide, 5. ve 6. viteste kalkmaz)
import assert from 'node:assert/strict';
import M from '../phys/harness.mjs';
const {PS,newCar,stepCar}=M;let n=0;const ok=(name,f)=>{f();n++;console.log('PASS '+name)};
const sim=(id,o)=>{const c=newCar(PS.findIndex(p=>p.id===id));Object.assign(c.in,{thr:1,brk:0,steerN:0,assist:true,tcs:o.tcs!==false,esp:true,arc:true,sg:1,manual:!!o.gear,wly:!!o.wly,boost:!!o.boost});
 if(o.gear){c.gear=o.gear;if(o.v){c.vx=o.v/3.6}}const h=1/(o.hz||240);let t=0,mx=0,mxLate=0,end=0;while(t<o.T){stepCar(c,h);t+=h;const p=c.pitch*57.3;mx=Math.max(mx,p);if(t>(o.late||2))mxLate=Math.max(mxLate,p);end=p}return{mx,mxLate,end,kmh:Math.hypot(c.vx,c.vy)*3.6}};
for(const id of['r250','r25'])for(const hz of[240,30]){
 ok(id+' '+hz+'fps: 1. viteste kalkışta TCS kapalı ön teker kalkar',()=>assert.ok(sim(id,{T:4,tcs:false,hz,gear:1}).mx>12));
 ok(id+' '+hz+'fps: 1. vites kesicide ön teker iner (ÖN KALDIR + 100 HP ile de)',()=>{const r=sim(id,{T:12,tcs:false,boost:true,wly:true,hz,gear:1,late:8});assert.ok(r.end<1,'son '+r.end)});
 for(const v of[80,120,180])ok(id+' '+hz+'fps: 6. viteste '+v+' km/sa\'dan tam gaz + 100 HP + ÖN KALDIR, TCS kapalı: kalkmaz',()=>{const r=sim(id,{T:8,tcs:false,boost:true,wly:true,hz,gear:6,v,late:0});assert.ok(r.mx<2,'en yüksek '+r.mx.toFixed(1)+'°')});
 for(const v of[150,200])ok(id+' '+hz+'fps: 5. viteste '+v+' km/sa\'dan gaz + ÖN KALDIR (100 HP yok): kalkmaz',()=>{const r=sim(id,{T:8,tcs:false,wly:true,hz,gear:5,v,late:0});assert.ok(r.mx<2,'en yüksek '+r.mx.toFixed(1)+'°')});
}
console.log(n+' test geçti');
