// Düz yolda tam gaz: her araç için 0-100, 0-150, 0-200 ve azami hız (30/60 fps). Kullanım: node tests/phys/accel.mjs
import M from './harness.mjs';
const {PS,newCar,stepCar}=M;
const res={};
for(let i=0;i<PS.length;i++){
 for(const fps of [60,30]){
 const c=newCar(i);Object.assign(c.in,{thr:1,brk:0,kb:0,steerN:0,assist:true,tcs:true,esp:true,arc:true,sg:1,manual:false});
 const dt=1/fps,h=dt/4;let t=0,t100=null,t150=null,t200=null,vmax=0,bad=null,minRpm=1e9,maxRpm=0;
 while(t<90){for(let k=0;k<4;k++){stepCar(c,h);}t+=dt;const v=Math.hypot(c.vx,c.vy)*3.6;
  if(!isFinite(v)||!isFinite(c.rpm)){bad='NaN@'+t.toFixed(2);break}
  minRpm=Math.min(minRpm,c.rpm);maxRpm=Math.max(maxRpm,c.rpm);
  if(t100==null&&v>=100)t100=t;if(t150==null&&v>=150)t150=t;if(t200==null&&v>=200)t200=t;vmax=Math.max(vmax,v)}
 const f=x=>x==null?'-':x.toFixed(2);
 console.log(PS[i].id.padEnd(8),fps,'0-100',f(t100),'0-150',f(t150),'0-200',f(t200),'vmax',vmax.toFixed(1),'gear',c.gear,'rpm',Math.round(minRpm)+'..'+Math.round(maxRpm),bad||'');
 }}
