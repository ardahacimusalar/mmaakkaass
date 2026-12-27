// v4.63: Arda: "fiorinonun pop bangını 2.500 devire kadar devam ettir". Fiorino (plo:2500): gaz bırakınca 4200 üstünde kurulur,
// süre sınırı yok, devir 2500'ün altına inince ya da gaza basınca biter; güç süre yerine devirle azalır. Diğer arabalar birebir aynı kalır.
import fs from 'node:fs';import {execSync} from 'node:child_process';
const seed=()=>{let x=0x9e3779b9;Math.random=()=>{x|=0;x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const NEW=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let OLD=null;{const B='e8ce3861975fb6388085bc8cdb732bcf44f87fb7',o={cwd:new URL('../..',import.meta.url).pathname,maxBuffer:64<<20,stdio:['ignore','pipe','ignore']};try{OLD=execSync('git show '+B+':index.html',o).toString()}catch(e){try{execSync('git fetch -q --depth=1 origin '+B,o);OLD=execSync('git show '+B+':index.html',o).toString()}catch(e2){}}}/* CI sığ kopya: v4.62'yi (e8ce386) çeker */
const M=new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>0:M,apply:()=>M,set:()=>true});
const mk=html=>{const a=html.indexOf('const AU={'),b=html.indexOf('\n};',a),pk=html.indexOf('const PBK=');if(a<0||b<0||pk<0)throw new Error('AU/pbStep bulunamadı');return html.slice(pk,html.indexOf('let HCF=',pk))+html.slice(a,b+3)};
const run=(html,spec,steps,snd={})=>{
 const src=mk(html),ev=[];let now=0,cur=0;
 const car={spec,si:5,in:{thr:0},rpm:900,gear:1,cuts:0,cutT:0,shT:0,x:0,y:0,vx:0,vy:0};
 const g={car,state:'run',paused:false,uiOpen:false,HCF:0,HBG:2.2,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),smooth:x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},lerp:(a,b,t)=>a+(b-a)*t,online:{on:false,rp:new Map()},ride:{},PS:[],cfg:{vol:1},Math,performance:{now:()=>0},isPol:()=>false,horn:false,hattn:()=>0,att:()=>0,flash:false,NIGHT:0,ENV:{},SC:{},siren:false};
 const [AU]=new Function(...Object.keys(g),src+';return [AU];')(...Object.values(g));
 const rec=k=>function(v,dl,o,tn){ev.push({k,t:+(now+(dl||0)).toFixed(6),rpm:Math.round(cur),v:+(+v||0).toFixed(6),tn:!!tn,hb:o===AU.hb})};for(const k of['pop','bang','ckl','pcn','dpop','ppop'])AU[k]=rec(k);AU.burst=function(){};AU.gate=function(){};
 AU.ac={currentTime:0,state:'running',resume:()=>Promise.resolve(),createBufferSource:()=>M,createGain:()=>M,createBiquadFilter:()=>M};
 const H=new Proxy(AU,{get:(t,k)=>k in t?t[k]:M});
 Object.assign(AU,{si:5,snd:{lp:0.85,grit:0.9,lmp:1.4,turbo:0,...snd},cuts:0,lt:0,lg:1,crk:0,np:0,npc:0,nck:0,nbg:0,jt:0,tpk:0,rsi:-1,rpeer:null,rcuts:0,hb:M,pbs:null,crL:0,crR:0});
 for(const k of['e1','e2','pm','mx','ef','eg','gf','pmg','gg','rf','rg','r1','r2','tf','tg','wg','wf','sg','sf','m','fxg','nb','co','ca'])if(!(k in AU))AU[k]=M;
 for(const st of steps){Object.assign(car,st.c||{});cur=car.rpm;car.in.thr=st.thr??car.in.thr;H.update.call(H,1/60);now+=1/60;AU.ac.currentTime=now}
 return ev};
const coast=(r0,r1,sec,gear=3,hold=0)=>{const s=[];for(let i=0;i<120;i++)s.push({thr:1,c:{rpm:r0,gear}});const N=Math.round(sec*60);for(let i=0;i<N;i++)s.push({thr:0,c:{rpm:r0-(r0-r1)*Math.min(1,i/N),gear}});for(let i=0;i<hold*60;i++)s.push({thr:0,c:{rpm:r1,gear}});return s};
let fail=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++};
const pops=ev=>ev.filter(e=>e.k==='pop'&&e.t>=2);
// arabaların özellikleri index.html'den
const PSX={};for(const m of NEW.matchAll(/\{id:'([a-z0-9]+)',name:/g)){const i=m.index,j=NEW.indexOf("{id:'",i+5),t=NEW.slice(i,j<0?i+3000:j),num=k=>{const r=t.match(new RegExp('[,{]'+k+':([0-9.]+)'));return r?+r[1]:undefined};PSX[m[1]]={id:m[1],rpmMax:num('rpmMax'),cyl:num('cyl')||4,dsl:num('dsl'),fpop:num('fpop'),plo:num('plo')}}
ok(PSX.fiorino&&PSX.fiorino.plo===2500,`Fiorino plo=2500 (${PSX.fiorino&&PSX.fiorino.plo})`);
const others=Object.values(PSX).filter(p=>p.id!=='fiorino');ok(others.length>=10&&others.every(p=>!p.plo),`plo yalnız Fiorino'da (${others.length} diğer araç)`);
const fo=e=>({...PSX.fiorino,ecu:e});
// 1) bitiş devri: Hard cut'lı ve stok, farklı vitesler, yavaş ve hızlı düşüş
const lastR=[],firstGapR=[];
for(const ecu of[1,0])for(const gear of[2,3,5])for(const sec of[0.8,2,4,6]){let low=1e9,minAll=1e9,below=0;for(let k=0;k<10;k++){seed();const p=pops(run(NEW,fo(ecu),coast(4900,2000,sec,gear)));if(!p.length){low=-1;break}const lr=p[p.length-1].rpm;low=Math.min(low,lr);minAll=Math.min(minAll,...p.map(e=>e.rpm));below+=p.filter(e=>e.rpm<2500).length}lastR.push({ecu,gear,sec,low,below});
 ok(low>=2500&&low<=2500+(2900/(sec*60))*12&&below===0,`ecu ${ecu}, ${gear}. vites, 4900→2000 ${sec} sn: son patlama ${low} devirde, 2500 altında ${below}`)}
// 2) devir 2500'de takılı kalırsa (vites küçültmeden önce) patlama sürer, 2499'a inince biter
{seed();const p=pops(run(NEW,fo(1),coast(4900,2600,1.5,3,3)));ok(p.length&&p[p.length-1].t>2+1.5+2.5,`2600'de 3 sn bekleyince patlama sürüyor (son ${(p[p.length-1].t-2).toFixed(2)} sn)`)}
{seed();const st=coast(4900,2400,2,3,2),p=pops(run(NEW,fo(1),st));ok(p.every(e=>e.rpm>=2500),'2500 altına inince susuyor')}
// 3) gaza basınca biter
{seed();const st=coast(4900,2000,4,3);for(let i=120+60;i<120+90;i++)st[i].thr=1;for(let i=120+60;i<st.length;i++)st[i].thr=st[i].thr||0;const p=pops(run(NEW,fo(1),st)),after=p.filter(e=>e.t>2+1.0+0.05&&e.t<2+1.5);ok(after.length===0,`gaza basınca patlama kesiliyor (${after.length})`)}
// 4) 4200 altında gaz bırakınca başlamaz (kurma eşiği aynı)
{seed();ok(pops(run(NEW,fo(1),coast(4100,2000,3))).length===0,'4200 altında bırakınca patlama yok (kurma eşiği değişmedi)')}
// 5) güç: ilk anlarda eskisi kadar, devir düştükçe azalıyor; ritim (aralık) aynı
if(OLD){let ns=[],os=[],nv0=[],ov0=[],nvEnd=[],nsp=[],osp=[];for(let k=0;k<40;k++){seed();const a=pops(run(NEW,fo(1),coast(4900,2000,4)));seed();const b=pops(run(OLD,fo(1),coast(4900,2000,4)));const v0=x=>x.filter(e=>e.t<2.25).map(e=>e.v);nv0.push(...v0(a));ov0.push(...v0(b));nvEnd.push(...a.filter(e=>e.rpm<2700).map(e=>e.v));ns.push(a.length);os.push(b.length);for(const[x,o]of[[a,nsp],[b,osp]])for(let i=1;i<x.length;i++)o.push(x[i].t-x[i-1].t)}
 const av=x=>x.reduce((s,v)=>s+v,0)/Math.max(1,x.length),med=x=>{x=[...x].sort((a,b)=>a-b);return x[x.length>>1]};
 console.log(`4900→2000 4 sn: eski ${av(os).toFixed(1)} pop, yeni ${av(ns).toFixed(1)} pop; ilk 0,25 sn güç eski ${av(ov0).toFixed(2)} yeni ${av(nv0).toFixed(2)}; 2700 altı güç ${av(nvEnd).toFixed(2)}; aralık medyan eski ${(med(osp)*1000).toFixed(0)} yeni ${(med(nsp)*1000).toFixed(0)} ms`);
 ok(av(ns)>av(os)*1.8,'patlama artık 2500 devire kadar sürüyor (eskisinden çok daha uzun)');
 ok(Math.abs(av(nv0)-av(ov0))<0.05,'ilk patlamaların gücü eskisiyle aynı');
 ok(av(nvEnd)<av(nv0)&&av(nvEnd)>0.2,'devir düştükçe güç azalıyor, sonuna kadar duyuluyor');
 console.log(`aralık ortalama eski ${(av(osp)*1000).toFixed(0)} yeni ${(av(nsp)*1000).toFixed(0)} ms (eskisinde uzun aralıklar süre bitince kesiliyordu)`);ok(NEW.includes('this.np=t+0.03+Math.random()*0.16}')&&av(nsp)>0.11&&av(nsp)<0.14,'patlama aralığı (ritim) formülü aynı: 30-190 ms rastgele')}
else ok(false,'e8ce386 okunamadı (git)');
// 6) diğer bütün arabalar ve Fiorino'nun Pop corn (ecu 2) yolu eskisiyle birebir aynı olay listesi
if(OLD){const SNDF=NEW.match(/ pt:(\{lp:[^}]*\})/);const PT=new Function('return '+SNDF[1])();let same=0,tot=0,bad=[];
 const cases=[];for(const p of Object.values(PSX))for(const ecu of[0,1,2]){if(p.id==='fiorino'&&ecu!==2)continue;cases.push([p,ecu])}
 for(const[p,ecu]of cases)for(const sc of[[4900,2000,2],[p.rpmMax||7000,1500,3],[3300,1500,3]]){tot++;const snd=p.id==='fiesta'?{pt:PT}:{};seed();const a=JSON.stringify(run(NEW,{...p,plo:undefined,ecu},coast(...sc),snd));seed();const b=JSON.stringify(run(OLD,{...p,plo:undefined,ecu},coast(...sc),snd));if(a===b)same++;else bad.push(p.id+'/'+ecu)}
 ok(same===tot,`diğer arabalar ve Fiorino Pop corn yolu birebir aynı (${same}/${tot})${bad.length?' farklı: '+bad.join(','):''}`)}
console.log('bitiş devirleri: '+lastR.map(r=>`ecu${r.ecu}/v${r.gear}/${r.sec}s:${r.low}`).join(' '));
if(fail){console.log(fail+' FAIL');process.exit(1)}console.log(n+' test geçti');
