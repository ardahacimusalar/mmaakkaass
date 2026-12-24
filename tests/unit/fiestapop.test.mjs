// v4.23: pop & bang üreteci (pbStep; v4.27'den beri yalnız Hard cut'lı 106 kullanıyor, Fiesta Fiorino'nun patlatmasına geçti, bkz. fiorpop.test.mjs). Dizel kolu (pb:2000) sentetik araçla denenir. Hard cut'lı 106 gaz bırakınca gerçek pop & bang yapar: ilk anda sert, sonra seyrekleşen, düzensiz aralıklı patlamalar.
// Anti-lag gibi eşit aralıklı makineli tüfek değil; 2000 devirin altında susar; her patlama alevi yakar; stok dizel Egea ve stok 106 eskisi gibi.
// AU.update ve pbStep index.html'den olduğu gibi alınır.
import fs from 'node:fs';
// v4.29: fixed random seed, so a rare unlucky draw can't fail a statistical check (seen once in the full run)
{let x=0x9e3779b9;Math.random=()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const a=html.indexOf('const AU={'),b=html.indexOf('\n};',a),pk=html.indexOf('const PBK=');if(a<0||b<0||pk<0)throw new Error('AU/pbStep bulunamadı');
const src=html.slice(pk,html.indexOf('let HCF=',pk))+html.slice(a,b+3);
const M=new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>0:M,apply:()=>M,set:()=>true});
const run=(spec,steps,snd={})=>{
 const ev=[];let now=0,cur=0;const fl=[];
 const car={spec,si:5,in:{thr:0},rpm:900,gear:1,cuts:0,cutT:0,shT:0,x:0,y:0,vx:0,vy:0};
 const g={car,state:'run',paused:false,uiOpen:false,HCF:0,HBG:2.2,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},lerp:(a,b,t)=>a+(b-a)*t,online:{on:false,rp:new Map()},ride:{},PS:[],cfg:{vol:1},Math,performance:{now:()=>0},isPol:()=>false,horn:false,hattn:()=>0,att:()=>0,flash:false,NIGHT:0,ENV:{},SC:{},siren:false};
 const [AU,hcf,setH]=new Function(...Object.keys(g),src+';return [AU,()=>HCF,v=>{HCF=v}];')(...Object.values(g));
 const rec=k=>function(v,dl){ev.push({k,t:now+(dl||0),rpm:cur,v})};for(const k of['pop','bang','ckl','pcn','dpop','ppop'])AU[k]=rec(k);AU.burst=function(){};AU.gate=function(){};
 AU.ac={currentTime:0,state:'running',resume:()=>Promise.resolve(),createBufferSource:()=>M,createGain:()=>M,createBiquadFilter:()=>M};
 const H=new Proxy(AU,{get:(t,k)=>k in t?t[k]:M});
 Object.assign(AU,{si:5,snd:{lp:0.85,grit:0.9,lmp:1.4,turbo:0,...snd},cuts:0,lt:0,lg:1,crk:0,np:0,npc:0,nck:0,nbg:0,jt:0,tpk:0,rsi:-1,rpeer:null,rcuts:0,hb:M,pbs:null});
 for(const k of['e1','e2','pm','mx','ef','eg','gf','pmg','gg','rf','rg','r1','r2','tf','tg','wg','wf','sg','sf','m','fxg','nb','co','ca'])if(!(k in AU))AU[k]=M;
 for(const st of steps){Object.assign(car,st.c||{});cur=car.rpm;car.in.thr=st.thr??car.in.thr;const n0=ev.length;setH(0);H.update.call(H,1/60);if(ev.length>n0)fl.push(hcf()>0);now+=1/60;AU.ac.currentTime=now}
 return {ev,fl}};
const coast=(r0,r1,sec,gear=3)=>{const s=[];for(let i=0;i<120;i++)s.push({thr:1,c:{rpm:r0,gear,cutT:0}});const N=Math.round(sec*60);for(let i=0;i<N;i++)s.push({thr:0,c:{rpm:r0-(r0-r1)*i/N,gear}});return s};
const fi={id:'gen',dsl:1,pb:2000,rpmMax:5000,cyl:4,ecu:0},eg={id:'egea',dsl:1,rpmMax:5000,cyl:4,ecu:0},p6={id:'p106',rpmMax:7600,cyl:4,ecu:1},p6s={id:'p106',rpmMax:7600,cyl:4,ecu:0};
let fail=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const T0=2;// gazın bırakıldığı an (120 kare)
const stat=ev=>{const t=ev.map(e=>e.t).sort((a,b)=>a-b),iv=t.slice(1).map((x,k)=>x-t[k]),m=iv.reduce((a,b)=>a+b,0)/(iv.length||1),sd=Math.sqrt(iv.reduce((a,b)=>a+(b-m)**2,0)/(iv.length||1));let mx=0;for(const x of t)mx=Math.max(mx,t.filter(y=>y>=x&&y<x+1).length);return{cv:sd/(m||1),mx,n:t.length}};
let A=[],cvs=[],mxs=[];for(let k=0;k<8;k++){const r=run(fi,coast(4800,2300,6));A.push(r);const st=stat(r.ev.filter(e=>e.k==='dpop'));cvs.push(st.cv);mxs.push(st.mx)}
const cnt=A.map(r=>r.ev.filter(e=>e.k==='dpop').length),others=A.reduce((s,r)=>s+r.ev.filter(e=>e.k!=='dpop').length,0);
ok(Math.min(...cnt)>=6,`üreteç dizel kolu gaz bırakınca pop bang yapıyor (6 sn'de ${cnt.join(', ')} patlama)`);
ok(others===0,`üreteçte eski üç katman (metronom popcorn, crackle, bang) yok (${others})`);
ok(Math.min(...cvs)>0.5,`patlama aralıkları düzensiz: değişkenlik katsayısı ${cvs.map(x=>x.toFixed(2)).join(', ')} (eşit aralık 0'a yakın olur)`);
ok(Math.max(...mxs)<=12,`makineli tüfek yok: 1 sn'de en çok ${Math.max(...mxs)} patlama (eski sürüm 50'yi aşıyordu)`);
const early=A.reduce((s,r)=>s+r.ev.filter(e=>e.k==='dpop'&&e.t<T0+1.5).length,0),late=A.reduce((s,r)=>s+r.ev.filter(e=>e.k==='dpop'&&e.t>=T0+4.5).length,0);
ok(early>late*1.8,`ilk 1,5 sn sık, egzoz soğudukça seyrek (ilk ${early}, son 1,5 sn ${late}, 8 koşu toplamı)`);
ok(A.every(r=>r.ev.filter(e=>e.k==='dpop').slice(0,1).every(e=>e.v>=0.75&&e.t-T0<0.12)),`gaz bırakır bırakmaz ilk patlama büyük (bang)`);
ok(A.every(r=>r.fl.every(Boolean)),`her patlamada alev yanıyor (sessiz alev ya da alevsiz patlama yok)`);
{const r=run(fi,coast(2600,1500,6));ok(r.ev.filter(e=>e.rpm<2000).length===0,`2000 devirin altında patlama yok (${r.ev.filter(e=>e.rpm<2000).length})`)}
{let tot=0,lo=0;for(let k=0;k<6;k++){const r=run(fi,coast(4500,2050,50,5));tot+=r.ev.filter(e=>e.t>T0+35).length;lo+=r.ev.filter(e=>e.t>T0+35).length}
 ok(tot>=1&&tot<=6*25,`50 sn'lik yavaş kayışta 35. saniyeden sonra da ara ara patlama var ama seyrek (6 koşuda ${tot})`)}
{const r=run(eg,coast(4800,2300,6));ok(r.ev.length===0,`stok dizel Egea hâlâ sessiz (${r.ev.length})`)}
{const r=run(p6,coast(7400,4000,6),{pbg:1}),st=stat(r.ev.filter(e=>e.k==='ppop'));ok(st.n>=6&&r.ev.every(e=>e.k==='ppop'),`Hard cut'lı 106 benzinli pop & bang yapıyor (${st.n} keskin patlama, düzensizlik ${st.cv.toFixed(2)})`)}
{const r=run(p6s,coast(7400,4000,6),{pbg:1});ok(r.ev.every(e=>e.k==='pop'),`stok 106 eskisi gibi küçük patlamalar (${r.ev.length} pop, yeni ses yok)`)}
if(fail){console.log(fail+' FAIL');process.exit(1)}console.log(n+' test geçti');
