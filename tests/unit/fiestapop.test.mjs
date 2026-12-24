// v4.17: Fiesta (dizel, pb:2000) gaz bırakınca devir 2000'e inene kadar pop bang yapar; diğer dizeller etkilenmez.
// AU.update index.html'den olduğu gibi alınır (dieselpop.test.mjs ile aynı düzen).
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const a=html.indexOf('const AU={'),b=html.indexOf('\n};',a);if(a<0||b<0)throw new Error('AU bulunamadı');
const src=html.slice(a,b+3);
const M=new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>0:M,apply:()=>M,set:()=>true});
const run=(spec,steps)=>{
 const ctx={pops:0,lo:0,cur:0,nr:0};
 const car={spec,si:5,in:{thr:0},rpm:900,gear:1,cuts:0,cutT:0,shT:0,x:0,y:0,vx:0,vy:0};
 const g={car,state:'run',paused:false,uiOpen:false,HCF:0,HBG:2.2,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},lerp:(a,b,t)=>a+(b-a)*t,online:{on:false,rp:new Map()},ride:{},PS:[],cfg:{vol:1},Math,performance:{now:()=>0},isPol:()=>false,horn:false,hattn:()=>0,att:()=>0,flash:false,NIGHT:0,ENV:{},SC:{},siren:false};
 const f=new Function(...Object.keys(g),src+';return AU;');const AU=f(...Object.values(g));
 const base=AU.pop;AU.pop=function(...x){ctx.pops++;if(ctx.cur<2000)ctx.lo++;else if(ctx.cur<2400)ctx.nr++};AU.bang=function(){ctx.pops++;if(ctx.cur<2000)ctx.lo++;else if(ctx.cur<2400)ctx.nr++};AU.burst=function(){};AU.ckl=function(){ctx.pops++;if(ctx.cur<2000)ctx.lo++;else if(ctx.cur<2400)ctx.nr++};AU.pcn=function(){ctx.pops++;if(ctx.cur<2000)ctx.lo++;else if(ctx.cur<2400)ctx.nr++};AU.gate=function(){};
 AU.ac={currentTime:0,state:'running',resume:()=>Promise.resolve(),createBufferSource:()=>M,createGain:()=>M,createBiquadFilter:()=>M};
 const H=new Proxy(AU,{get:(t,k)=>k in t?t[k]:M});
 Object.assign(AU,{si:5,snd:{lp:0.85,grit:0.9,lmp:1.4,turbo:0},cuts:0,lt:0,lg:1,crk:0,np:0,npc:0,nck:0,nbg:0,jt:0,tpk:0,rsi:-1,rpeer:null,rcuts:0,hb:M});
 for(const k of['e1','e2','pm','mx','ef','eg','gf','pmg','gg','rf','rg','r1','r2','tf','tg','wg','wf','sg','sf','m','fxg','nb'])if(!(k in AU))AU[k]=M;
 for(const st of steps){Object.assign(car,st.c||{});ctx.cur=car.rpm;car.in.thr=st.thr??car.in.thr;AU.ac.currentTime+=1/60;H.update.call(H,1/60)}
 return ctx};
// tam gazda 4800 devir, sonra gaz bırak: devir 6 saniyede 4800'den 1500'e iner
const steps=[];for(let i=0;i<40;i++)steps.push({thr:1,c:{rpm:4800,gear:3,cutT:0}});
const N=360;for(let i=0;i<N;i++)steps.push({thr:0,c:{rpm:4800-3300*i/N,gear:3}});
const late=[];for(let i=0;i<120;i++)late.push(i<40?{thr:1,c:{rpm:4800,gear:3}}:{thr:0,c:{rpm:1900,gear:3}});
const fi={id:'fiesta',dsl:1,pb:2000,rpmMax:5000,cyl:4,ecu:0},eg={id:'egea',dsl:1,rpmMax:5000,cyl:4,ecu:0},pc={id:'civic',rpmMax:7400,cyl:4,ecu:2};
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const A=run(fi,steps),B=run(eg,steps);
ok(A.pops>=40,`Fiesta gaz bırakınca pop bang yapıyor (${A.pops})`);
ok(A.lo===0,`Fiesta'nın pop bang'i 2000 devirin altında susuyor (${A.lo})`);
ok(A.nr>=8,`pop bang 3,5 sn'de kesilmiyor, 2400–2000 devirde de sürüyor (${A.nr})`);
ok(B.pops===0,`stok dizel Egea hâlâ sessiz (${B.pops})`);
// v4.21: yüksek viteste boşta kayarken devir yavaş düşer; pop bang 30 sn sonra kesilmemeli, 2000'e kadar sürmeli
{const slow=[];for(let i=0;i<40;i++)slow.push({thr:1,c:{rpm:4500,gear:5,cutT:0}});const S=60*50;for(let i=0;i<S;i++)slow.push({thr:0,c:{rpm:4500-2300*i/S,gear:5}});
const r1=run(fi,slow.slice(0,40+60*35)),r2=run(fi,slow);ok(r2.pops-r1.pops>=10,`50 sn'lik yavaş kayışta 35. saniyeden sonra da pop bang var (${r2.pops-r1.pops})`)}
if(fail){console.log(fail+' FAIL');process.exit(1)}console.log('5 test geçti');
