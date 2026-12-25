// v4.35: Arda 106'nın v4.32 sesini beğenmedi ("leş gibi"), Makas v4.10'daki sesini istedi, sadece pop & bang biraz daha uzun sürsün.
// 106: pop & bang üreteci yok (pbg yok), motor ve patlama sesi Makas v4.10'daki gibi; gaz bırakınca patlatma süresi pl (1.7) katı. Diğer arabalarda pl yok.
// Süre 30, 60 ve 120 kare/sn'de aynı (BF-48 türü kare hızı hatası yok).
import fs from 'node:fs';
// v4.29: fixed random seed, so a rare unlucky draw can't fail a statistical check (seen once in the full run)
{let x=0x9e3779b9;Math.random=()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const a=html.indexOf('const AU={'),b=html.indexOf('\n};',a),pk=html.indexOf('const PBK=');if(a<0||b<0||pk<0)throw new Error('AU/pbStep bulunamadı');
const src=html.slice(pk,html.indexOf('let HCF=',pk))+html.slice(a,b+3);
const M=new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>0:M,apply:()=>M,set:()=>true});
const runF=(spec,steps,snd={},fps=60)=>{
 const ev=[];let now=0,cur=0;const fl=[];
 const car={spec,si:5,in:{thr:0},rpm:900,gear:1,cuts:0,cutT:0,shT:0,x:0,y:0,vx:0,vy:0};
 const g={car,state:'run',paused:false,uiOpen:false,HCF:0,HBG:2.2,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},lerp:(a,b,t)=>a+(b-a)*t,online:{on:false,rp:new Map()},ride:{},PS:[],cfg:{vol:1},Math,performance:{now:()=>0},isPol:()=>false,horn:false,hattn:()=>0,att:()=>0,flash:false,NIGHT:0,ENV:{},SC:{},siren:false};
 const [AU,hcf,setH]=new Function(...Object.keys(g),src+';return [AU,()=>HCF,v=>{HCF=v}];')(...Object.values(g));
 const rec=k=>function(v,dl){ev.push({k,t:now+(dl||0),rpm:cur,v})};for(const k of['pop','bang','ckl','pcn','dpop','ppop'])AU[k]=rec(k);AU.burst=function(){};AU.gate=function(){};
 AU.ac={currentTime:0,state:'running',resume:()=>Promise.resolve(),createBufferSource:()=>M,createGain:()=>M,createBiquadFilter:()=>M};
 const H=new Proxy(AU,{get:(t,k)=>k in t?t[k]:M});
 Object.assign(AU,{si:5,snd:{lp:0.85,grit:0.9,lmp:1.4,turbo:0,...snd},cuts:0,lt:0,lg:1,crk:0,np:0,npc:0,nck:0,nbg:0,jt:0,tpk:0,rsi:-1,rpeer:null,rcuts:0,hb:M,pbs:null});
 for(const k of['e1','e2','pm','mx','ef','eg','gf','pmg','gg','rf','rg','r1','r2','tf','tg','wg','wf','sg','sf','m','fxg','nb','co','ca'])if(!(k in AU))AU[k]=M;
 if(!Array.isArray(steps)){const{r0,r1,sec,gear}=steps,q=[];for(let i=0;i<2*fps;i++)q.push({thr:1,c:{rpm:r0,gear,cutT:0}});const N=Math.round(sec*fps);for(let i=0;i<N;i++)q.push({thr:0,c:{rpm:r0-(r0-r1)*i/N,gear}});steps=q}
 for(const st of steps){Object.assign(car,st.c||{});cur=car.rpm;car.in.thr=st.thr??car.in.thr;const n0=ev.length;setH(0);H.update.call(H,1/fps);if(ev.length>n0)fl.push(hcf()>0);now+=1/fps;AU.ac.currentTime=now}
 return {ev,fl}};
const html2=html;const SND=new Function('return '+html2.slice(html2.indexOf('const SND=')+10,html2.indexOf('\n',html2.indexOf('p106:{h:',html2.indexOf('const SND=')))).replace(/;\s*(\/\/.*)?$/,''))();
const p6=SND.p106;let fail=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
ok(JSON.stringify(p6.h)===JSON.stringify({4:1,8:0.72,2:0.3,12:0.5,16:0.32,6:0.22,10:0.14})&&p6.lp===1.28&&p6.grit===1.05&&p6.turbo===0&&!p6.pbg&&!p6.drv&&!p6.eg2&&!p6.gf,'106 motor sesi Makas v4.10 ile aynı, pop & bang üreteci yok');
ok(p6.pl>1.4&&p6.pl<=2,`106'da patlatma ${p6.pl} kat uzun (biraz daha uzun)`);
ok(Object.entries(SND).every(([k,v])=>k==='p106'||v.pl===undefined),'diğer arabalarda pl yok, süreleri aynı');
const spec={id:'p106',rpmMax:7600,cyl:4,ecu:1};const T0=2;
const dur=(snd,fps)=>{let L=0,N=0,K=new Set();for(let k=0;k<6;k++){const r=runF(spec,({r0:7000,r1:2700,sec:4,gear:3}),snd,fps);const ps=r.ev.filter(e=>e.t>=T0);ps.forEach(e=>K.add(e.k));if(ps.length){L+=ps[ps.length-1].t-T0;N+=ps.length}}return{L:L/6,N:N/6,K:[...K]}};
const res={};for(const fps of[30,60,120]){const o=dur({...p6,pl:undefined},fps),m=dur(p6,fps);res[fps]=[o,m];
 ok(m.K.every(k=>k==='pop')&&o.K.every(k=>k==='pop'),`${fps} kare/sn: yalnız eski pop sesi (${m.K.join(',')})`);
 ok(m.L>o.L*1.4&&m.L<o.L*2.1,`${fps} kare/sn: patlatma ${o.L.toFixed(2)} sn'den ${m.L.toFixed(2)} sn'ye (${o.N.toFixed(1)} -> ${m.N.toFixed(1)} patlama)`)}
ok(Math.abs(res[30][1].L-res[120][1].L)<0.25,`kare hızından bağımsız: 30'da ${res[30][1].L.toFixed(2)} sn, 120'de ${res[120][1].L.toFixed(2)} sn`);
if(fail){console.log(fail+' FAIL');process.exit(1)}console.log(n+' test geçti');
