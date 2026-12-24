// v4.28 (Arda: "diferansiyel yavaşlamasını arttır araba yavaşlamıyor resmen"): Fiesta gaz bırakınca motor freniyle belirgin yavaşlar;
// alçak viteste ve yüksek devirde güçlü, üst viteste zayıf; kısa gaz bırakmada sarsıntı yok; öteki arabalarda değişiklik yok
import assert from 'node:assert/strict';import M from '../phys/harness.mjs';
const {PS,newCar,stepCar}=M;const h=1/120,kmh=c=>Math.hypot(c.vx,c.vy)*3.6;
function liftGear(id,g){const c=newCar(PS.findIndex(p=>p.id===id)),s=c.spec;Object.assign(c.in,{thr:1,assist:true,tcs:true,esp:true,arc:true,sg:1,manual:true});c.gear=1;
 const top=Math.min(4750,s.rpmMax-250);let t=0;while(t<120){if(c.gear<g&&c.eng>s.rpmMax-300)c.gear++;stepCar(c,h);t+=h;if(c.gear===g&&c.eng>=top)break}
 const v0=kmh(c);c.in.thr=0;let v3=null,t2=null;t=0;while(t<120){stepCar(c,h);t+=h;if(v3===null&&t>=3)v3=kmh(c);if(t2===null&&c.eng<=2000)t2=t;if(v3!==null&&t2!==null)break}
 return{lost3:v0-v3,t2}}
const R=[1,2,3,4,5,6].map(g=>liftGear('fiesta',g));
assert.ok(R[2].t2>6&&R[2].t2<12,`3. viteste 4750→2000 ${R[2].t2.toFixed(1)} sn (6-12 olmalı; v4.27'de 42.5)`);
for(let i=1;i<6;i++)assert.ok(R[i].t2>R[i-1].t2,`üst vitesler daha yavaş düşmeli: ${R.map(r=>r.t2.toFixed(1))}`);
assert.ok(R[0].t2>2,`1. vites çok sert: ${R[0].t2.toFixed(1)} sn`);
// top gear from 300 km/h
{const c=newCar(PS.findIndex(p=>p.id==='fiesta'));Object.assign(c.in,{thr:1,assist:true,tcs:true,esp:true,arc:true,sg:1});let t=0;while(t<200&&kmh(c)<300){stepCar(c,h);t+=h}
 c.in.manual=true;const v0=kmh(c);c.in.thr=0;t=0;while(t<3){stepCar(c,h);t+=h}const d=v0-kmh(c);assert.ok(d>22&&d<50,`300'den 3 sn'de ${d.toFixed(0)} km/sa`);
}
// quick lift (0.15 s) and back on: the brake's weight (c.ebs) fades in over about 0.25 s and out over about 0.08 s, never in one step
{const c=newCar(PS.findIndex(p=>p.id==='fiesta'));Object.assign(c.in,{thr:1,assist:true,tcs:true,esp:true,arc:true,sg:1});let t=0;while(t<200&&kmh(c)<160){stepCar(c,h);t+=h}
 c.in.manual=true;let p=c.ebs||0,mx=0,top=0;for(let k=0;k<58;k++){c.in.thr=k<18?0:0.6;stepCar(c,h);mx=Math.max(mx,Math.abs((c.ebs||0)-p));p=c.ebs||0;if(k<18)top=Math.max(top,p)}
 assert.ok(mx<=12*h+1e-9,`motor freni bir adımda ${mx.toFixed(3)} değişti`);assert.ok(top>0.5&&top<0.7,`0.15 sn'de fren payı ${top.toFixed(2)}`);assert.equal(p,0,'gaz verince fren bırakılmalı')}
assert.ok(PS.filter(p=>p.ebk).length>=13&&PS.every(p=>!p.bike||!p.ebk)&&PS.find(p=>p.id==='fiesta').ebk===5,'v4.30: her arabada kendi motor freni, Fiesta 5, motosikletlerde yok');
console.log(`PASS Fiesta 4750→2000 sn: ${R.map((r,i)=>'g'+(i+1)+' '+r.t2.toFixed(1)).join(', ')}; 3 sn'de kayıp ${R.map(r=>r.lost3.toFixed(0)).join('/')} km/sa`);
