import fs from 'fs';
// v4.30 (BF-49): Karadeniz Agresif'te durunca trafik birikiyordu (Arda'nın Chrome'unda 30 sn'de 78 → 162 araç, kare hızı 165 → 100-130).
// Artık yavaş giden ya da duran oyuncunun çevresi en çok ~110 araç tutar, hızlı giden oyuncunun arkasındaki görünmeyen bölge kısalır.
// Sürerken önündeki trafik aynı kalmalı (Arda 23 Ara: Karadeniz Agresif koşu boyunca açılmasın).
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
 const prof=typeof PROF==='function'?PROF:(t=>PROF==='ramp'?Math.min(300,40+t*12)/3.6:PROF/3.6);let cnt=0,cmax=0,cn=0;
 const dt=1/30;let t=0,n=0;const st={ng:0,n:0,w3:0,w4p:0,s:0,sig:0,gt:0,gb:0};let gb1=new Set(),gb2=new Set();let prevW=[],prev2=[];
 const laneOf=x=>Math.round((x.d-1.8)/3.6);
 while(G.car.y<DIST&&t<(globalThis.TMAX||1e9)){G.step(dt,prof(t));t+=dt;n++;const y=G.car.y;if(t>(globalThis.TFROM||0)){cnt+=G.npcs.length;cn++;cmax=Math.max(cmax,G.npcs.length)}if(y<FROM)continue;
  const ah=G.npcs.filter(x=>x.s>y+20&&x.s<y+220);st.n++;st.ng+=ah.filter(x=>!x.gk).length;st.sig+=ah.reduce((p,x)=>p+x.s*(laneOf(x)+1),0)%1e6;
  if(n%15)continue;{const gs=new Map();for(const x of G.npcs)if(x.gk&&x.s>y+20&&x.s<y+400)gs.set(x.gk,x);const nb=new Set();for(const [k,g] of gs){st.gt++;if(G.npcs.some(x=>!x.gk&&laneOf(x)===g.gp&&Math.abs(x.s-g.s)<x.L/2+3)){nb.add(k);if(gb1.has(k)&&gb2.has(k))st.gb++}}gb2=gb1;gb1=nb}const near=G.npcs.filter(x=>x.s>y+20&&x.s<y+400),cur=[];st.s++;
  for(let p=y+20;p<y+400;p+=1){let bl=0;for(let l=0;l<4;l++)if(near.some(x=>(laneOf(x)===l||(x.st===2&&(x.from===l||x.to===l)))&&Math.abs(x.s-p)<x.L/2+2.5))bl++;
   if(bl===4){cur.push(p);p+=8}else if(bl===3&&!near.some(x=>x.gk&&Math.abs(x.s-p)<8)){st.w3++;p+=8}}
  for(const w of cur)if(prevW.some(o=>Math.abs(o+15-w)<15)&&prev2.some(o=>Math.abs(o+30-w)<20))st.w4p++;prev2=prevW;prevW=cur}
 return{cnt:cnt/Math.max(1,cn),cmax,dens:st.ng/Math.max(1,st.n),w3:st.w3/st.s,w4p:st.w4p/st.s,sig:st.sig,gb:st.gb/Math.max(1,st.gt)}}

const f=x=>x.toFixed(1);
const run=(m,l,v,sd=1)=>{globalThis.TMAX=60;globalThis.TFROM=30;return sim(SRC,m,l,v,sd,1e9,0)};
const st=[1,2].map(sd=>run('kar',2,0,sd));const mx=Math.max(...st.map(r=>r.cmax)),ah0=(st[0].dens+st[1].dens)/2;
console.log(`  Karadeniz Agresif, duran oyuncu: en çok ${mx} araç (v4.29'da ~150), önde ${f(ah0)}`);
ok(mx<=125,`durunca trafik birikmiyor (en çok ${mx})`);
ok(ah0>=15,`durunca önü yine dolu (${f(ah0)})`);
for(const [m,l] of [['kar',1],['oto',2],['col',2]]){const r=run(m,l,0);ok(r.cmax<=125,`${m} seviye ${l} durunca en çok ${r.cmax} araç`)}
globalThis.TMAX=1e9;globalThis.TFROM=0;
const fast=[1,2,3].map(sd=>sim(SRC,'kar',2,'ramp',sd,8000,2500));const ah=(fast[0].dens+fast[1].dens+fast[2].dens)/3;const fm=Math.max(...fast.map(r=>r.cmax));
console.log(`  300 km/sa'e çıkan oyuncu: önde ${f(ah)} araç, toplam en çok ${fm}`);
ok(ah>=19.5,`sürerken önde ortalama 20 araç (${f(ah)})`);
ok(fm<=125,`sürerken toplam trafik ${fm}`);
process.exit(fail?1:0);
