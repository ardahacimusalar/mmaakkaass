// v4.42: kaza sonrası (state 'crash') araç yalnız fren yapar; durunca geri vitese geçip kendi kendine geri gitmez.
// Eskiden: kazada fren=1 tutuluyordu, durunca 0,35 sn sonra R'ye geçiyordu ve R'de fren pedalı gaz olduğu için enkaz geri gidiyordu.
import assert from 'node:assert/strict';import M from '../phys/harness.mjs';import fs from 'node:fs';
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const m=S.match(/if\(state==='crash'\)\{I\.thr=0;I\.brk=1;[^}]*\}/);assert.ok(m,'crash girdisi yok');const crashLine=m[0];
assert.ok(/c\.rh=0/.test(crashLine)&&/c\.gear===-1\)c\.gear=1/.test(crashLine),'kazada geri vites engeli yok');
const {PS,newCar,stepCar}=M;
for(let i=0;i<PS.length;i++){const c=newCar(i);c.vy=25;c.u=25;let maxBack=0;
 for(let t=0;t<6;t+=1/60){c.in.thr=0;c.in.brk=1;c.in.hb=false;c.in.boost=false;c.rh=0;if(c.gear===-1)c.gear=1; // readInput'taki kaza satırı
  for(let k=0;k<4;k++)stepCar(c,1/240);const u=c.vx*Math.sin(c.a)+c.vy*Math.cos(c.a);maxBack=Math.min(maxBack,u)}
 assert.notEqual(c.gear,-1,PS[i].id+' kazada R\'ye geçti');assert.ok(maxBack>-0.5,PS[i].id+' enkaz geri gitti '+maxBack.toFixed(2))}
// eski satırla aynı durum R'ye geçer (testin gerçekten yakaladığını gösterir)
{const c=newCar(0);c.vy=25;c.u=25;for(let t=0;t<6;t+=1/60){c.in.thr=0;c.in.brk=1;for(let k=0;k<4;k++)stepCar(c,1/240)}assert.equal(c.gear,-1,'eski davranış R\'ye geçmeliydi')}
console.log('wreckrev: kazada hiçbir araç geri vitese geçmiyor, enkaz geri gitmiyor');process.exit(0)
