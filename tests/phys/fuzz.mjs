// Tüm araçlar x tüm zemin tutuşları x fps x yardım ayarları x vites: rastgele girdiyle NaN, aşırı devir/hız, vites dışı durum arar.
// Kullanım: node tests/phys/fuzz.mjs   (çıkış kodu 1 = hata)
import M from './harness.mjs';
const {PS,newCar,stepCar,ENV}=M;
let seed=12345;const rnd=()=>((seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff);
const GRIPS={'oto/açık':1,'oto/yağmur':0.82,'çöl/kum':0.9*0.88,'kar/açık':0.8,'kar/yağmur':0.8*0.82};
let fails=0,runs=0;const bad=[];
for(let i=0;i<PS.length;i++){const sp=PS[i];
 for(const [gn,g] of Object.entries(GRIPS)){ENV.grip=g;
  for(const fps of [60,30,20]){
   for(const aid of [0,1]){for(const man of [false,true]){
    const c=newCar(i);Object.assign(c.in,{assist:!!aid,tcs:!!aid,esp:!!aid,arc:!!aid,sg:1,manual:man});
    const dt=1/fps,h=dt/4;let t=0,nx=0,err=null,vmax=0;
    while(t<40&&!err){
     if(t>=nx){nx=t+0.3+rnd()*0.9;const r=rnd();
      Object.assign(c.in,{thr:r<0.55?1:r<0.7?rnd():0,brk:r>0.85?1:0,steerN:(rnd()*2-1)*(rnd()<0.5?1:0.3),hb:rnd()<0.08,boost:rnd()<0.3,clutch:man&&rnd()<0.05});
      if(man){const sp2=Math.hypot(c.vx,c.vy);if(c.gear===-1){if(rnd()<0.5)c.gear=1}else if(c.rpm>sp.rpmMax*0.9&&c.gear<sp.gears.length){c.gear++;c.shT=0.1}else if(c.rpm<2500&&c.gear>1){c.gear--;c.shT=0.08}}}
     for(let k=0;k<4;k++)stepCar(c,h);t+=dt;
     const v=Math.hypot(c.vx,c.vy)*3.6;vmax=Math.max(vmax,v);
     for(const f of ['x','y','a','vx','vy','rpm','w','steer']){if(!Number.isFinite(c[f])){err=f+' NaN @'+t.toFixed(2);break}}
     if(!err&&c.rpm>sp.rpmMax*1.08)err='rpm '+Math.round(c.rpm)+'>'+sp.rpmMax;
     if(!err&&v>620)err='hız '+v.toFixed(0);
     if(!err&&(c.gear<-1||c.gear>sp.gears.length||c.gear===0))err='vites '+c.gear;
    }
    runs++;if(err){fails++;bad.push([sp.id,gn,fps,aid?'yardım açık':'yardım kapalı',man?'manuel':'otomatik',err].join(' | '))}
 }}}}}
console.log(bad.slice(0,40).join('\n'));
console.log((fails?'FAIL':'PASS'),'fuzz:',runs-fails+'/'+runs,'koşu temiz');process.exit(fails?1:0);
