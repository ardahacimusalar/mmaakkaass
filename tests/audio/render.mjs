// Oyunun motor sesini (AU) gerçek fizikle sürülen bir senaryoda çevrimdışı işler, WAV yazar ve ölçer.
// Gerekli: node-web-audio-api (AUDIO_LIB=.../node_modules/node-web-audio-api). Test takımında değil, geliştirme aracı.
// node tests/audio/render.mjs <arac> <senaryo> [cikti.wav]   senaryo: lift (3. viteste çek, kesicide 1 sn, gazı bırak), idle, pull
// F=dosya ile başka bir index.html denenebilir (önce/sonra karşılaştırması)
import fs from 'node:fs';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);const WA=req(process.env.AUDIO_LIB||'/home/claude/work/au/node_modules/node-web-audio-api');
const file=process.env.F||new URL('../../index.html',import.meta.url);process.env.F=String(file instanceof URL?file.pathname:file);
const {default:M}=await import('../phys/harness.mjs');
const html=fs.readFileSync(file,'utf8');
const SND=new Function('return '+html.slice(html.indexOf('const SND=')+10,html.indexOf('\n',html.indexOf("p106:{h:",html.indexOf('const SND=')))).replace(/;\s*$/,''))();
const a=html.indexOf('const AU={'),b=html.indexOf('\n};',a);const pk=html.indexOf('const PBK=');const src=(pk>0?html.slice(pk,html.indexOf('let HCF=',pk)):'')+html.slice(a,b+3);
const SR=48000;
export async function render(id,scen,out){
 const i=M.PS.findIndex(p=>p.id===id);const car=M.newCar(i);if(process.env.ECU)car.spec={...car.spec,ecu:+process.env.ECU};const s=car.spec;
 const frames=scen(car,s);const T=frames.length/60+1.5;
 const ctx=new WA.OfflineAudioContext(1,Math.ceil(T*SR),SR);
 const ev=[];const g={car,state:'run',paused:false,uiOpen:false,HCF:0,HBG:2.2,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},lerp:(a,b,t)=>a+(b-a)*t,
  online:{on:false,rp:new Map()},ride:{},PS:M.PS,SND,cfg:{vol:1},Math,performance:{now:()=>0},isPol:()=>false,horn:false,hattn:()=>0,att:()=>0,flash:false,NIGHT:0,ENV:{},SC:{},siren:false,
  window:{AudioContext:function(){return ctx}}};
 const AU=new Function(...Object.keys(g),src+';return AU;')(...Object.values(g));
 for(const k of['pop','bang','pcn','ckl','dpop','ppop']){const o=AU[k];AU[k]=function(...x){const dl=k==='burst'?0:(x[1]||0);ev.push({k,t:ctx.currentTime+(typeof dl==='number'?dl:0),v:x[0]});return o.apply(this,x)}}
 AU.init();const st=[];
 for(let f=0;f<frames.length;f++)ctx.suspend((f+1)/60).then(()=>{const fr=frames[f];Object.assign(car,fr.c);car.in.thr=fr.thr;AU.update(1/60);st.push([car.rpm,fr.thr]);ctx.resume()});
 const buf=await ctx.startRendering();const d=buf.getChannelData(0);
 if(out)fs.writeFileSync(out,wav(d,SR));
 return {d,ev,st,SR}}
export function wav(d,sr){const n=d.length,B=Buffer.alloc(44+n*2);B.write('RIFF',0);B.writeUInt32LE(36+n*2,4);B.write('WAVEfmt ',8);B.writeUInt32LE(16,16);B.writeUInt16LE(1,20);B.writeUInt16LE(1,22);B.writeUInt32LE(sr,24);B.writeUInt32LE(sr*2,28);B.writeUInt16LE(2,32);B.writeUInt16LE(16,34);B.write('data',36);B.writeUInt32LE(n*2,40);for(let i=0;i<n;i++)B.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(d[i]*32767))),44+i*2);return B}
// senaryolar: fizik adımları 240 Hz, sese 60 Hz kare
const step=(car,n,thr)=>{const fr=[];for(let k=0;k<n;k++){car.in.thr=thr;for(let j=0;j<4;j++)M.stepCar(car,1/240);fr.push({thr,c:{rpm:car.rpm,eng:car.eng,gear:car.gear,cuts:car.cuts,cutT:car.cutT,shT:car.shT,vx:car.vx,vy:car.vy,bst:car.bst}})}return fr};
export const SCEN={
 lift(car,s){// 3. viteste devir 1800'den kesiciye, 1 sn kesicide, sonra 7 sn gaz yok
  Object.assign(car.in,{assist:true,tcs:true,esp:true,manual:true,sg:1});car.gear=3;const r=s.gears[2]*s.fd/s.rw;const v=1800/60*2*Math.PI/r;car.vy=v;car.eng=car.rpm=1800;
  const fr=step(car,30,0);let n=0;while(car.rpm<s.rpmMax-30&&n<900){fr.push(...step(car,1,1));n++}fr.push(...step(car,60,1));fr.push(...step(car,420,0));return fr},
 idle(car,s){car.gear=1;Object.assign(car.in,{manual:true,clutch:true});return step(car,180,0)},
 rev(car,s){// boşta gaz aç kapa
  car.gear=1;Object.assign(car.in,{manual:true,clutch:true});return[...step(car,60,0),...step(car,40,1),...step(car,120,0),...step(car,25,1),...step(car,120,0)]}};
// ölçüm: 5 ms kareli tepe zarfı, ani yükselişler (patlamalar)
export function onsets(d,sr,t0,t1){// fark alınmış (yüksek geçiren) sinyalin 2 ms enerjisi, son 150 ms ortancasının 4 katını aşınca bir patlama
 const w=Math.round(sr*0.002),E=[];for(let i=Math.max(1,Math.floor(t0*sr));i+w<Math.min(d.length,t1*sr);i+=w){let e=0;for(let j=i;j<i+w;j++){const x=d[j]-d[j-1];e+=x*x}E.push(e/w)}
 const on=[];const H=75;for(let k=H;k<E.length;k++){const win=E.slice(k-H,k).sort((a,b)=>a-b),med=win[H>>1]+1e-9;if(E[k]>4*med&&E[k]>1e-5&&(!on.length||t0+k*0.002-on.at(-1).t>0.015))on.push({t:t0+k*0.002,db:10*Math.log10(E[k]/med)})}return on}
if(process.argv[1]&&process.argv[1].endsWith('render.mjs')){const[,,id='fiesta',sc='lift',out]=process.argv;const r=await render(id,SCEN[sc],out);
 const li=r.st.findIndex((x,k)=>k>0&&x[1]===0&&r.st[k-1][1]===1);const tl=li>0?li/60:0;
 const cnt={};for(const e of r.ev)if(e.t>=tl)cnt[e.k]=(cnt[e.k]||0)+1;
 const on=onsets(r.d,r.SR,tl,r.d.length/r.SR);const iv=on.slice(1).map((o,k)=>o.t-on[k].t);const mean=iv.reduce((a,b)=>a+b,0)/(iv.length||1),sd=Math.sqrt(iv.reduce((a,b)=>a+(b-mean)**2,0)/(iv.length||1));
 const r2k=r.st.findIndex((x,k)=>k>li&&x[0]<(M.PS.find(p=>p.id===id).pb||0)+1);
 if(process.env.EVA)console.log("ABS",r.ev.filter(e=>e.t>=tl).map(e=>e.t.toFixed(3)).join(","));if(process.env.EV)console.log(r.ev.filter(e=>e.t>=tl).map(e=>e.k[0]+(e.t-tl).toFixed(2)+(e.v>0.74?"!":"")).join(" "));console.log(JSON.stringify({id,sc,lift:tl.toFixed(2),rpmAtLift:li>0?Math.round(r.st[li][0]):0,t_rpm_pb:r2k>0?((r2k-li)/60).toFixed(2):null,calls:cnt,onsets:on.length,perSec:(on.length/Math.max(0.1,r.d.length/r.SR-tl)).toFixed(1),ioiMean:mean.toFixed(3),ioiCV:(sd/(mean||1)).toFixed(2),loudest:on.length?Math.max(...on.map(o=>o.db)).toFixed(1):null}))}
