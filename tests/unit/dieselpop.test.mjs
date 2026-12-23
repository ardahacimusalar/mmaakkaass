// v4.11: Hard cut takılı dizel Egea devir kesicide ve vites geçişinde patlamalı; stok dizel Egea sessiz kalmalı.
// AU.update index.html'den olduğu gibi alınır, sahte bir AudioContext ile çalıştırılır ve patlama (pop) sayılır.
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const a=html.indexOf('const AU={'),b=html.indexOf('\n};',a);if(a<0||b<0)throw new Error('AU bulunamadı');
const src=html.slice(a,b+3);
const M=new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>0:M,apply:()=>M,set:()=>true});
const run=(spec,steps)=>{
 const ctx={pops:0};
 const car={spec,si:5,in:{thr:0},rpm:900,gear:1,cuts:0,cutT:0,shT:0,x:0,y:0,vx:0,vy:0};
 const g={car,state:'run',paused:false,uiOpen:false,HCF:0,HBG:2.2,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},lerp:(a,b,t)=>a+(b-a)*t,online:{on:false,rp:new Map()},ride:{},PS:[],cfg:{vol:1},Math,performance:{now:()=>0},isPol:()=>false,horn:false,hattn:()=>0,att:()=>0,flash:false,NIGHT:0,ENV:{},SC:{},siren:false};
 const f=new Function(...Object.keys(g),src+';return AU;');const AU=f(...Object.values(g));
 const base=AU.pop;AU.pop=function(...x){ctx.pops++};AU.bang=function(){ctx.pops++};AU.burst=function(){};AU.ckl=function(){ctx.pops++};AU.pcn=function(){ctx.pops++};AU.gate=function(){};
 AU.ac={currentTime:0,state:'running',resume:()=>Promise.resolve(),createBufferSource:()=>M,createGain:()=>M,createBiquadFilter:()=>M};
 const H=new Proxy(AU,{get:(t,k)=>k in t?t[k]:M});
 Object.assign(AU,{si:5,snd:{lp:0.85,grit:0.9,lmp:1.4,turbo:0},cuts:0,lt:0,lg:1,crk:0,np:0,npc:0,nck:0,nbg:0,jt:0,tpk:0,rsi:-1,rpeer:null,rcuts:0,hb:M});
 for(const k of['e1','e2','pm','mx','ef','eg','gf','pmg','gg','rf','rg','r1','r2','tf','tg','wg','wf','sg','sf','m','fxg','nb'])if(!(k in AU))AU[k]=M;
 for(const st of steps){Object.assign(car,st.c||{});car.in.thr=st.thr??car.in.thr;AU.ac.currentTime+=1/60;H.update.call(H,1/60)}
 return ctx.pops};
// devir kesici: 6 kesik, sonra 1→2 vites geçişi tam gazda, sonra gaz bırakma
const steps=[];let cuts=0;for(let i=0;i<60;i++)steps.push({thr:1,c:{rpm:4990,gear:1,cuts:(i%8===0?++cuts:cuts),cutT:i%8<2?0.03:0}});
for(let i=0;i<10;i++)steps.push({thr:1,c:{rpm:4500,gear:2,cutT:0}});for(let i=0;i<30;i++)steps.push({thr:0,c:{rpm:4300,gear:2}});
const egea={id:'egea',dsl:1,rpmMax:5000,cyl:4,ecu:0},hc={...egea,ecu:1},pet={id:'civic',rpmMax:7400,cyl:4,ecu:1};
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const p0=run(egea,steps),p1=run(hc,steps),p2=run(pet,steps);
ok(p0===0,`stok dizel Egea patlamıyor (${p0})`);
ok(p1>=6,`Hard cut takılı Egea devir kesicide ve viteste patlıyor (${p1})`);
ok(p2>=6,`benzinli Civic Hard cut ile eskisi gibi patlıyor (${p2})`);
if(fail){console.log(fail+' FAIL');process.exit(1)}console.log('3 test geçti');
