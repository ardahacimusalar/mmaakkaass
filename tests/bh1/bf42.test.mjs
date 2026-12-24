import fs from 'fs';
// v4.21 (BF-42/43): online Karadeniz Agresif'te oyuncular birbirinden uzaklaşınca öndekinin önü boşalmamalı; toplam trafik sınırlı kalmalı.
// index.html'in gerçek trafik bölümü node'da çalışır (karadeniz_density.test.mjs ile aynı düzen), oyuncular 300 km/sa'te arayla gider.
const SRC=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let fail=0;const ok=(c,m)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',m)};
function sim(src,GAP,NP,SEED,DIST=7000,FROM=3000){
 const S=src.split('\n');const a=S.findIndex(l=>l.startsWith('// ================= traffic')),b=S.findIndex(l=>l.startsWith('// ================= game state'));
 const ml=id=>(S.find(l=>new RegExp(`^ ${id}:\\{id:'${id}'`).test(l))||'').replace(/\}\};\s*$/,'},').replace(/\},?\s*$/,'},');
 const h2=S.find(l=>/^const h2=/.test(l))+'\n'+S.find(l=>/^function hash\(/.test(l));
 let s0=SEED*7919+13;const R=()=>{s0=(s0*16807)%2147483647;return(s0-1)/2147483646};
 const code=`const Math=Object.create(globalThis.Math);Math.random=R;const clamp=(v,a,b)=>v<a?a:v>b?b:v;const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};const rand=(a,b)=>a+Math.random()*(b-a);const lerp=(a,b,t)=>a+(b-a)*t;
 const angWrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};${h2}
 const LANE=3.6,NL=4,ROADW=LANE*NL;const lc=i=>LANE*(i+0.5);const rx=y=>0,rdx=y=>0;const window={};const performance={now:()=>simT*1000};
 const MAPS={${ml('oto')}${ml('col')}${ml('kar')}};let MAP=MAPS.oto;
 let simT=0,state='run',polS=false,polL=false;const isPol=()=>false;const online={on:false,rp:new Map()};const AU={horn(){},whoosh(){}};
 const car={x:lc(1),y:0,a:0,vx:0,vy:0,ax:0,spec:{len:4.5,wid:1.8},crash:false};const cfg={dens:2};const others=[];
 for(let i=1;i<${NP};i++)others.push({x:lc(i%4),y:-i*${GAP},vy:0});
 ${S.slice(a,b).join('\n')}
 function allPlayers(){return[{x:car.x,y:car.y,a:0,vx:0,vy:car.vy,len:4.5,wid:1.8,me:true},...others.map(o=>({x:o.x,y:o.y,a:0,vx:0,vy:o.vy,len:4.5,wid:1.8}))]}
 return {setup(){MAP=MAPS.kar;dens=Math.min(LV.length-1,2+MAP.dd);TRF=trafFor(MAP.mul*1.5);npcs=[];manageTraffic(true);corSrc=[];for(let i=0;i<60;i++){buildAgents();for(const n of npcs)updNPC(n,0.05)}},
  step(dt,v){car.vy=v;car.y+=v*dt;for(const o of others){o.vy=v;o.y+=v*dt}simT+=dt;corSrc=[];buildAgents();for(const n of npcs)updNPC(n,dt);manageTraffic(false)},get npcs(){return npcs},car}`;
 const G=new Function('R',code)(R);G.setup();
 const dt=1/30;let st={n:0,ah:0,mx:0};const v=300/3.6;
 while(G.car.y<DIST){G.step(dt,v);const y=G.car.y;st.mx=Math.max(st.mx,G.npcs.length);if(y<FROM)continue;st.n++;st.ah+=G.npcs.filter(x=>!x.gk&&x.s>y+20&&x.s<y+220).length}
 return{ah:st.ah/st.n,mx:st.mx}}
const avg=(gap,np)=>{const r=[1,2].map(sd=>sim(SRC,gap,np,sd));return{ah:(r[0].ah+r[1].ah)/2,mx:Math.max(r[0].mx,r[1].mx)}};
const one=avg(0,1),two=avg(1000,2),four=avg(1000,4),fourN=avg(400,4);const f=x=>x.toFixed(1);
console.log(`  önde araç / en çok trafik: 1 oyuncu ${f(one.ah)}/${one.mx}, 2 oyuncu 1 km ${f(two.ah)}/${two.mx}, 4 oyuncu 400 m ${f(fourN.ah)}/${fourN.mx}, 4 oyuncu 1 km ${f(four.ah)}/${four.mx}`);
ok(one.ah>=19.5,`tek oyuncu değişmedi: önde ~20 araç (${f(one.ah)})`);
ok(two.ah>=0.8*one.ah,`2 oyuncu 1 km arayla: öndekinin önü dolu (${f(two.ah)})`);
ok(four.ah>=0.8*one.ah,`4 oyuncu 1 km arayla: öndekinin önü dolu (${f(four.ah)}, v4.20'de ~0)`);
ok(fourN.ah>=0.8*one.ah,`4 oyuncu 400 m arayla: öndekinin önü dolu (${f(fourN.ah)})`);
ok(four.mx<=450&&fourN.mx<=450,`toplam trafik sınırlı (en çok ${Math.max(four.mx,fourN.mx)}, v4.29 (BF-49) 531)`);
if(fail){console.log(fail+' FAIL');process.exit(1)}console.log('5 test geçti');
