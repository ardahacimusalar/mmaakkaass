// v4.27: Arda: "fiorinonun egzoz patlatma dinamiklerini kopyala fiestaya geçir ... 4000 devirin altında yapmıyor onu 3'e çekmek lazım",
// "fiestaya özgü bi ses tonu ekle". Fiesta = Hard cut'lı Fiorino'nun patlatma yolu (zamanlama, güç, alev aynı), eşik 3000, sadece ton farklı.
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
 const rec=k=>function(v,dl,o,tn){ev.push({k,t:now+(dl||0),rpm:cur,v,tn,hb:o===AU.hb})};for(const k of['pop','bang','ckl','pcn','dpop','ppop'])AU[k]=rec(k);AU.burst=function(){};AU.gate=function(){};
 AU.ac={currentTime:0,state:'running',resume:()=>Promise.resolve(),createBufferSource:()=>M,createGain:()=>M,createBiquadFilter:()=>M};
 const H=new Proxy(AU,{get:(t,k)=>k in t?t[k]:M});
 Object.assign(AU,{si:5,snd:{lp:0.85,grit:0.9,lmp:1.4,turbo:0,...snd},cuts:0,lt:0,lg:1,crk:0,np:0,npc:0,nck:0,nbg:0,jt:0,tpk:0,rsi:-1,rpeer:null,rcuts:0,hb:M,pbs:null});
 for(const k of['e1','e2','pm','mx','ef','eg','gf','pmg','gg','rf','rg','r1','r2','tf','tg','wg','wf','sg','sf','m','fxg','nb','co','ca'])if(!(k in AU))AU[k]=M;
 for(const st of steps){Object.assign(car,st.c||{});cur=car.rpm;car.in.thr=st.thr??car.in.thr;const n0=ev.length;setH(0);H.update.call(H,1/60);if(ev.length>n0)fl.push(hcf()>0);now+=1/60;AU.ac.currentTime=now}
 return {ev,fl}};
const coast=(r0,r1,sec,gear=3)=>{const s=[];for(let i=0;i<120;i++)s.push({thr:1,c:{rpm:r0,gear,cutT:0}});const N=Math.round(sec*60);for(let i=0;i<N;i++)s.push({thr:0,c:{rpm:r0-(r0-r1)*i/N,gear}});return s};

const fo={id:'fiorino',rpmMax:5000,cyl:4,ecu:1},fs0={id:'fiorino',rpmMax:5000,cyl:4,ecu:0},fi={id:'fiesta',dsl:1,fpop:3000,rpmMax:5000,cyl:4,ecu:0},fiH={...fi,ecu:1};
const PT=new Function('return '+html.match(/ pt:(\{lp:[^}]*\})/)[1])();
let fail=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};const T0=2;
const pops=r=>r.ev.filter(e=>e.k==='pop'&&e.t>=T0);
const sum=(rs)=>{let c=0,v=0,sp=[],hb=0;for(const r of rs){const p=pops(r);c+=p.length;for(const e of p){v+=e.v;hb+=e.hb?1:0}for(let k=1;k<p.length;k++)sp.push(p[k].t-p[k-1].t)}sp.sort((a,b)=>a-b);return{c:c/rs.length,v:v/Math.max(1,c),sp:sp[sp.length>>1]||0,hb:hb/Math.max(1,c)}};
const N=40,RUN=(s,r0,r1,snd)=>{const a=[];for(let k=0;k<N;k++)a.push(run(s,coast(r0,r1,2.5),snd));return a};
const A=sum(RUN(fo,4800,2300,{})),B=sum(RUN(fi,4800,2300,{pt:PT}));
console.log(`ölçüm 4800->2300, 2,5 sn, ${N} koşu: Fiorino ${A.c.toFixed(1)} pop, güç ${A.v.toFixed(2)}, aralık medyan ${(A.sp*1000).toFixed(0)} ms | Fiesta ${B.c.toFixed(1)} pop, güç ${B.v.toFixed(2)}, aralık ${(B.sp*1000).toFixed(0)} ms`);
ok(Math.abs(A.c-B.c)<A.c*0.15&&Math.abs(A.v-B.v)<0.06&&Math.abs(A.sp-B.sp)<0.02,'Fiesta 4000 devir üstünde Fiorino ile aynı sayıda, aynı güçte, aynı aralıkla patlıyor');
ok(A.hb===1&&B.hb===1,'ikisi de Hard cut kanalında (yüksek sesli, sınırlayıcılı)');
{const r=run(fi,coast(3300,1800,3),{pt:PT}),q=run(fo,coast(3300,1800,3),{});ok(pops(r).length>0&&pops(q).length===0,`3000-4000 arası: Fiesta patlıyor (${pops(r).length}), Fiorino patlamıyor (${pops(q).length})`)}
{let lo=0;for(let k=0;k<20;k++){const r=run(fi,coast(3300,1500,4),{pt:PT});lo+=pops(r).filter(e=>e.rpm<1857).length}ok(lo===0,`Fiesta 1860 devirin altında susuyor (Fiorino'nun 4200/2600 oranı) (${lo})`)}
{const r=run(fi,coast(2900,1500,3),{pt:PT});ok(pops(r).length===0,`3000 altında gaz bırakınca patlama yok (${pops(r).length})`)}
{const r=run(fi,coast(4800,2300,2.5),{pt:PT});ok(pops(r).every(e=>e.tn===PT),'Fiesta patlamaları kendi tonunu taşıyor')}
{const r=run(fo,coast(4800,2300,2.5),{pt:PT});ok(pops(r).every(e=>e.tn===undefined),'Fiorino tonsuz (değişmedi)')}
{const r=run(fs0,coast(4800,2300,2.5),{}),p=pops(r);ok(p.length>0&&p.every(e=>!e.hb&&e.v<=0.42*1.0+1e-9),`stok Fiorino eskisi gibi küçük patlamalar (${p.length})`)}
{const r=run(fiH,coast(4800,2300,2.5),{pt:PT});ok(pops(r).length>0,'Hard cut takılı Fiesta da aynı patlatma')}
{const r=run(fi,coast(4800,2300,2.5),{pt:PT});ok(r.fl.every(Boolean),'her patlamada alev (HCF)')}
// v4.28 (Arda: "daha kalın"): gövde ~%22 daha aşağı, küçük hoparlör için alçak-orta bant (mid) ve seviye (g) dengelemesi
ok(PT.f<0.7&&PT.lp<0.7&&PT.d>1&&PT.f>=0.55&&PT.lp>=0.55&&PT.d<=1.4&&PT.mid>0&&PT.g>=1&&PT.g<=1.4,`ton ölçülü: gövde x${PT.f}, süzgeç x${PT.lp}, kuyruk x${PT.d}, tiz x${PT.hi}, orta x${PT.mid}, seviye x${PT.g}`);
if(fail){console.log(fail+' FAIL');process.exit(1)}console.log(n+' test geçti');
