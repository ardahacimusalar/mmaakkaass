import fs from 'fs';
// v4.13/v4.15: Karadeniz Agresif'te trafik koşu boyunca aynı yoğunlukta, 300 km/sa'te önde ~20 araç (Arda: "açılmasın lineer devam etsin", "20 araç olsun sürekli tekrar etsin").
// index.html'in gerçek trafik bölümü (// === traffic === … // === game state ===) node'da çalışır; oyuncu 300 km/sa'e çıkar.
// Ölçü: önündeki 20-220 m'de kapı dışı araç sayısı, kapı dışında 3 şeridi dolu kesit (sol-sağ makas anı),
// 1 saniyeden uzun süren 4 şeridi dolu kesit (geçilemeyen duvar). Diğer haritalar ve modlar birebir aynı kalmalı.
const SRC=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let fail=0;const ok=(c,m)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',m)};
function sim(src,MAPID,LVL,PROF,SEED,DIST,FROM=2500){
 const S=src.split('\n');const a=S.findIndex(l=>l.startsWith('// ================= traffic')),b=S.findIndex(l=>l.startsWith('// ================= game state'));
 const ml=id=>(S.find(l=>new RegExp(`^ ${id}:\\{id:'${id}'`).test(l))||'').replace(/\}\};\s*$/,'},').replace(/\},?\s*$/,'},');
 const h2=S.find(l=>/^const h2=/.test(l))+'\n'+S.find(l=>/^function hash\(/.test(l));
 let s0=SEED*7919+13;const R=()=>{s0=(s0*16807)%2147483647;return(s0-1)/2147483646};
 const code=`const Math=Object.create(globalThis.Math);Math.random=R;const clamp=(v,a,b)=>v<a?a:v>b?b:v;const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};const rand=(a,b)=>a+Math.random()*(b-a);const lerp=(a,b,t)=>a+(b-a)*t;
 const angWrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};${h2}
 const LANE=3.6,NL=4,ROADW=LANE*NL;const lc=i=>LANE*(i+0.5);const rx=y=>0,rdx=y=>0;const window={};const performance={now:()=>simT*1000};
 const MAPS={${ml('oto')}${ml('col')}${ml('kar')}};let MAP=MAPS.oto;
 let simT=0,state='run',polS=false,polL=false;const isPol=()=>false;const online={on:false,rp:new Map()};const AU={horn(){},whoosh(){}};
 const car={x:lc(1),y:0,a:0,vx:0,vy:0,ax:0,spec:{len:4.5,wid:1.8},crash:false};const cfg={dens:${LVL}};
 ${S.slice(a,b).join('\n')}
 function allPlayers(){return[{x:car.x,y:car.y,a:car.a,vx:car.vx,vy:car.vy,len:car.spec.len,wid:car.spec.wid,me:true}]}
 return {setup(m,lvl){MAP=MAPS[m];const lvMul=[1,1.25,1.5][lvl];dens=Math.min(LV.length-1,lvl+MAP.dd);TRF=trafFor(MAP.mul*lvMul);npcs=[];
  manageTraffic(true);corSrc=[];for(let i=0;i<60;i++){buildAgents();for(const n of npcs)updNPC(n,0.05)}},
  step(dt,v){car.vy=v;car.y+=v*dt;simT+=dt;corSrc=[];buildAgents();for(const n of npcs)updNPC(n,dt);manageTraffic(false)},get npcs(){return npcs},car}`;
 const G=new Function('R',code)(R);G.setup(MAPID,LVL);
 const prof=t=>PROF==='ramp'?Math.min(300,40+t*12)/3.6:PROF/3.6;
 const dt=1/30;let t=0,n=0;const st={ng:0,n:0,w3:0,w4p:0,s:0,sig:0,gt:0,gb:0};let gb1=new Set(),gb2=new Set();let prevW=[],prev2=[];
 const laneOf=x=>Math.round((x.d-1.8)/3.6);
 while(G.car.y<DIST){G.step(dt,prof(t));t+=dt;n++;const y=G.car.y;if(y<FROM)continue;
  const ah=G.npcs.filter(x=>x.s>y+20&&x.s<y+220);st.n++;st.ng+=ah.filter(x=>!x.gk).length;st.sig+=ah.reduce((p,x)=>p+x.s*(laneOf(x)+1),0)%1e6;
  if(n%15)continue;{const gs=new Map();for(const x of G.npcs)if(x.gk&&x.s>y+20&&x.s<y+400)gs.set(x.gk,x);const nb=new Set();for(const [k,g] of gs){st.gt++;if(G.npcs.some(x=>!x.gk&&laneOf(x)===g.gp&&Math.abs(x.s-g.s)<x.L/2+3)){nb.add(k);if(gb1.has(k)&&gb2.has(k))st.gb++}}gb2=gb1;gb1=nb}const near=G.npcs.filter(x=>x.s>y+20&&x.s<y+400),cur=[];st.s++;
  for(let p=y+20;p<y+400;p+=1){let bl=0;for(let l=0;l<4;l++)if(near.some(x=>(laneOf(x)===l||(x.st===2&&(x.from===l||x.to===l)))&&Math.abs(x.s-p)<x.L/2+2.5))bl++;
   if(bl===4){cur.push(p);p+=8}else if(bl===3&&!near.some(x=>x.gk&&Math.abs(x.s-p)<8)){st.w3++;p+=8}}
  for(const w of cur)if(prevW.some(o=>Math.abs(o+15-w)<15)&&prev2.some(o=>Math.abs(o+30-w)<20))st.w4p++;prev2=prevW;prevW=cur}
 return{dens:st.ng/st.n,w3:st.w3/st.s,w4p:st.w4p/st.s,sig:st.sig,gb:st.gb/Math.max(1,st.gt)}}
const OLD=SRC.replace('keep=MAP.gate&&dens===LV.length-1','keep=false').replace('(MAP.gate&&dens===LV.length-1?10:22)','22').replace(/ if\(keep\)\{const gs=gatePos\(\)[^\n]*\n/,'\n');
ok(OLD!==SRC,'Karadeniz Agresif ayarı kodda var');
const avg=(src,lvl,a=2500,b=8000)=>{const r=[1,2,3].map(sd=>sim(src,'kar',lvl,'ramp',sd,b,a));return{dens:r.reduce((p,c)=>p+c.dens,0)/3,w3:r.reduce((p,c)=>p+c.w3,0)/3,w4p:r.reduce((p,c)=>p+c.w4p,0)/3,gb:r.reduce((p,c)=>p+c.gb,0)/3}};
const nw=avg(SRC,2),ol=avg(OLD,2);const f=x=>x.toFixed(2);
console.log(`  2,5-8 km, 300 km/sa: önde kapı dışı araç ${f(ol.dens)} → ${f(nw.dens)}, sol-sağ makas anı ${f(ol.w3)} → ${f(nw.w3)}, 1 sn süren 4 şerit duvar ${f(ol.w4p)} → ${f(nw.w4p)}`);
ok(nw.dens>=19.5&&nw.dens>=1.7*ol.dens,`300 km/sa'te önde ortalama 20 araç (${f(nw.dens)}, v4.12'de ${f(ol.dens)})`);
const e=avg(SRC,2,1500,4000),l=avg(SRC,2,7000,10000);console.log(`  1,5-4 km ${f(e.dens)}, 7-10 km ${f(l.dens)}`);
ok(Math.abs(l.dens-e.dens)<=0.1*e.dens&&e.dens>=19,`yoğunluk koşu boyunca aynı (1,5-4 km ${f(e.dens)}, 7-10 km ${f(l.dens)})`);
ok(nw.w3>=2.5&&nw.w3>=1.6*ol.w3,`sol-sağ makas anları sürüyor (${f(nw.w3)}, eskisi ${f(ol.w3)})`);
ok(nw.w4p<=ol.w4p,`geçilemeyen duvar eskisinden fazla değil (${f(nw.w4p)}, eskisi ${f(ol.w4p)})`);
ok(nw.gb<=0.01,`sıranın boşluk şeridi 1 sn'den uzun kapanmıyor (${(nw.gb*100).toFixed(1)}% , eskisi ${(ol.gb*100).toFixed(1)}%)`);
for(const [m,l] of [['kar',0],['kar',1],['oto',2],['col',2]]){const a=sim(SRC,m,l,'ramp',4,4500),b=sim(OLD,m,l,'ramp',4,4500);
 ok(a.dens===b.dens&&a.sig===b.sig&&a.w3===b.w3,`${m} seviye ${l} trafiği birebir aynı`)}
process.exit(fail?1:0);
