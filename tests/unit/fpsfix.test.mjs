// BF-48 (v4.28): patlamalar ve motor freni ekranın kare hızına bağlı değil. Klavyeyle gaz bırakınca gaz 8/sn hızla iner
// (readInput: approach(thr,0,dt*8)); eski pbStep tek bir karede 0,12–0,2 arasına düşen gazda tetiği siliyordu ve 60/30 Hz dışındaki
// ekranlarda (75, 120, 144...) Hard cut'lı 106 hiç patlamıyordu. Fiesta ve Fiorino'nun patlatması ile Fiesta'nın motor freni de denenir.
import fs from 'node:fs';
// v4.29: fixed random seed, so a rare unlucky draw can't fail a statistical check (seen once in the full run)
{let x=0x9e3779b9;Math.random=()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const a=html.indexOf('const AU={'),b=html.indexOf('\n};',a),pk=html.indexOf('const PBK=');if(a<0||b<0||pk<0)throw new Error('AU/pbStep bulunamadı');
const src=html.slice(pk,html.indexOf('let HCF=',pk))+html.slice(a,b+3);
const M=new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>0:M,apply:()=>M,set:()=>true});
const run=(spec,steps,snd={},dt=1/60)=>{
 const ev=[];let now=0,cur=0;const fl=[];
 const car={spec,si:5,in:{thr:0},rpm:900,gear:1,cuts:0,cutT:0,shT:0,x:0,y:0,vx:0,vy:0};
 const g={car,state:'run',paused:false,uiOpen:false,HCF:0,HBG:2.2,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},lerp:(a,b,t)=>a+(b-a)*t,online:{on:false,rp:new Map()},ride:{},PS:[],cfg:{vol:1},Math,performance:{now:()=>0},isPol:()=>false,horn:false,hattn:()=>0,att:()=>0,flash:false,NIGHT:0,ENV:{},SC:{},siren:false};
 const [AU,hcf,setH]=new Function(...Object.keys(g),src+';return [AU,()=>HCF,v=>{HCF=v}];')(...Object.values(g));
 const rec=k=>function(v,dl,o,tn){ev.push({k,t:now+(dl||0),rpm:cur,v,tn,hb:o===AU.hb})};for(const k of['pop','bang','ckl','pcn','dpop','ppop'])AU[k]=rec(k);AU.burst=function(){};AU.gate=function(){};
 AU.ac={currentTime:0,state:'running',resume:()=>Promise.resolve(),createBufferSource:()=>M,createGain:()=>M,createBiquadFilter:()=>M};
 const H=new Proxy(AU,{get:(t,k)=>k in t?t[k]:M});
 Object.assign(AU,{si:5,snd:{lp:0.85,grit:0.9,lmp:1.4,turbo:0,...snd},cuts:0,lt:0,lg:1,crk:0,np:0,npc:0,nck:0,nbg:0,jt:0,tpk:0,rsi:-1,rpeer:null,rcuts:0,hb:M,pbs:null});
 for(const k of['e1','e2','pm','mx','ef','eg','gf','pmg','gg','rf','rg','r1','r2','tf','tg','wg','wf','sg','sf','m','fxg','nb','co','ca'])if(!(k in AU))AU[k]=M;
 for(const st of steps){Object.assign(car,st.c||{});cur=car.rpm;car.in.thr=st.thr??car.in.thr;const n0=ev.length;setH(0);H.update.call(H,dt);if(ev.length>n0)fl.push(hcf()>0);now+=dt;AU.ac.currentTime=now}
 return {ev,fl}};

const ap=(v,t,d)=>v<t?Math.min(v+d,t):Math.max(v-d,t);
// keyboard: 1.5 s full throttle at 4500 rpm (3rd), then release; throttle ramps like readInput, revs fall 4500 -> 2000 in 3 s
const kb=(fps,r0=4500)=>{const dt=1/fps,s=[];let th=0;for(let i=0;i<Math.round(1.5*fps);i++){th=ap(th,1,dt*5);s.push({thr:th,c:{rpm:r0,gear:3,cutT:0}})}
 const N=Math.round(3*fps);for(let i=0;i<N;i++){th=ap(th,0,dt*8);s.push({thr:th,c:{rpm:r0-(r0-2000)*i/N,gear:3}})}return s};
const FPS=[30,60,75,120,144,240];
const p106={id:'p106',rpmMax:7400,cyl:4,ecu:1},fo={id:'fiorino',rpmMax:5000,cyl:4,ecu:1},fi={id:'fiesta',dsl:1,fpop:3000,rpmMax:5000,cyl:4,ecu:0};
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
for(const[name,spec,snd]of[['Hard cut 106 (üreteç)',p106,{pbg:1}],['Hard cut Fiorino',fo,{}],['Fiesta',fi,{pt:{lp:0.6,f:0.62,d:1.25,hi:1,mid:1.1,g:1.3}}]]){
 const row=[];for(const fps of FPS){let hit=0,n=0;const T=30;for(let k=0;k<T;k++){const r=run(spec,kb(fps),snd,1/fps);const p=r.ev.filter(e=>e.t>=1.5);n+=p.length;if(p.length)hit++}row.push([fps,hit,T,n/T])}
 const m=row.map(r=>r[3]),lo=Math.min(...m),hi=Math.max(...m);
 ok(row.every(r=>r[1]===r[2])&&lo>0&&hi<lo*1.6+1,`${name}: her kare hızında gaz bırakınca patlıyor (${row.map(r=>r[0]+'Hz '+r[1]+'/'+r[2]+' ort '+r[3].toFixed(1)).join(', ')})`)}
// Fiesta's engine brake: speed lost 3 s after a lift in 3rd at 4750 rpm, at each step rate
import M2 from '../phys/harness.mjs';
{const {PS,newCar,stepCar}=M2,kmh=c=>Math.hypot(c.vx,c.vy)*3.6;const R=[];
 for(const fps of FPS){const h=1/fps,c=newCar(PS.findIndex(p=>p.id==='fiesta'));Object.assign(c.in,{thr:1,assist:true,tcs:true,esp:true,arc:true,sg:1,manual:true});c.gear=1;let t=0;
  while(t<60){if(c.gear<3&&c.eng>c.spec.rpmMax-300)c.gear++;stepCar(c,h);t+=h;if(c.gear===3&&c.eng>=4750)break}const v0=kmh(c);c.in.thr=0;for(let i=0;i<Math.round(3*fps);i++)stepCar(c,h);R.push([fps,v0-kmh(c)])}
 const m=R.map(r=>r[1]);ok(Math.max(...m)-Math.min(...m)<0.08*Math.max(...m),`Fiesta motor freni kare hızından bağımsız (3 sn'de kayıp: ${R.map(r=>r[0]+'Hz '+r[1].toFixed(1)).join(', ')} km/sa)`)}
if(fail){console.log(fail+' test kaldı');process.exit(1)}else console.log('hepsi geçti');
