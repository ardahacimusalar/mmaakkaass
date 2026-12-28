// v4.75: yol kenarı ambiyansı. Bölgeler arka arkaya tekrar etmez, hiçbir süs yola ya da pite girmez, parçalar arasında yükseklik basamağı yoktur, ağaç bütçesi korunur, piksel modu eski çizimi kullanır.
import fs from 'node:fs';import {createRequire} from 'node:module';import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../shots/package.json',import.meta.url)),THREE=await import(pathToFileURL(req.resolve('three')).href);
const all=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8').replace(/\r\n/g,'\n');let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const cut=(a,b)=>{const i=all.indexOf(a),j=all.indexOf(b,i+1);if(i<0||j<0)throw Error('bulunamadı: '+a);return all.slice(i,j)},line=a=>cut(a,'\n');
if(!all.includes('cap=isTouch?240:900')||!all.includes('M=isTouch?2600:7000'))throw Error('liste sınırları değişti, testi güncelle');
const RD={oto:[1,1],col:[0.5,0.7],kar:[0.9,2]};
const load=(id,pix,touch)=>Function('THREE','MAP','cfg','isTouch',`
 const TAU=Math.PI*2;let paused=false;const gl={addEventListener(){}};const car={x:0,y:0};let originY=0;const _c=new THREE.Color();
 ${line('function hash(')}\n${line('const clamp=')}\n${line('const smooth=')}\n${line('const h2=')}\n${line('const LANE=')}\nconst RR=RAIL,RL=-1;
 ${line('function rx(')}\n${line('function pitNear(')}\n${line('function rLim(')}\n${line('const overY=')}\n${line('function isOver(')}
 ${cut('function ribbon(','function wallStrip(')}
 ${cut('function colorize','const vcMat=')}
 const fieldMats=['a','b','c'],vergeMats={},tuftMat={};
 ${cut('// ================= v4.75 yol kenarı','function buildChunk(k){')}
 return{AQ,amR,AMQ,AMZ,AMT,AMS,amZone,amType,amTerrain,amTree,amDecor,amH,amX,rx,rLim,pitNear,RAIL,CH,merge,overY,isOver,PIT_SP,THREE,set(){amMats[MAP.id]=amMats.oto={};amSun='s'}}`)(THREE,{id,amp:RD[id][0],fr:RD[id][1]},{pix},touch);
const tri=g=>(g.index?g.index.count:g.attributes.position.count)/3;
for(const id of['oto','kar','col']){const M=load(id,3,false);M.set();
 if(id==='oto'){let rep=0;const seen=new Set();for(const s of[1,-1])for(let i=-20;i<400;i++){if(M.amType(s,i)===M.amType(s,i+1))rep++;seen.add(M.amType(s,i))}ok(rep===0&&seen.size===10,'Otoban: 10 bölge türü var, aynı tür arka arkaya gelmez');let same=0;for(let i=0;i<120;i++)if(M.amType(1,i)===M.amType(1,i+10)&&M.amType(1,i+1)===M.amType(1,i+11)&&M.amType(1,i+2)===M.amType(1,i+12))same++;ok(same<4,'sıra her turda değişir')}
 let gap=0,nan=0,road=0,pit=0,step=0,n=0,mv=0,flat=0,top=0,last={},over=0;const kinds=new Set();
 for(let k=0;k<150;k++){const y0=k*60,y1=y0+60,pn=M.pitNear(y0+30)??M.pitNear(y0)??M.pitNear(y1),P=[],W=[],G=[];
  const D=M.amDecor(k,y0,y1,pn,4,P,(g,m)=>{G.push(g);return{}},W);
  const chk=(x,z,gap)=>{const y=y0-z,c=M.rx(y);if(x>c-1.15-gap&&x<c+Math.max(M.RAIL,M.rLim(y))+gap)road++};
  for(const g of P){const a=g.attributes.position.array;for(let i=0;i<a.length;i+=3){if(!Number.isFinite(a[i]+a[i+1]+a[i+2]))nan++;chk(a[i],a[i+2],2)}}
  for(const g of G)for(const q of['position','normal','color'])if(g.attributes[q]&&g.attributes[q].array.some(v=>!Number.isFinite(v)))nan++;
  const T=D.tr;for(let i=0;i<T.length;i+=11){n++;kinds.add(T[i+6]);if(T.subarray(i,i+11).some(v=>!Number.isFinite(v)))nan++;chk(T[i],T[i+2],3.5);top=Math.max(top,T[i+1])}
  for(const o of D.mv){mv++;const w=o.L?o.r+1:o.r?o.r*0.55+1:2;for(const q of[-1,1]){const x=o.x+q*w;chk(x,-(o.y-y0),2)}}
  for(const q of[1,4]){const t=M.amTerrain(y0,y1,q,0);for(const s of[1,-1])for(const y of[y0,(y0+y1)/2])gap=Math.max(gap,t.h(s,58.05,y))}
  const t=M.amTerrain(y0,y1,4,0);for(const s of[1,-1])for(const e of[20,70,100,150,200,300,400]){const a=t.h(s,e,y0),key=s+'|'+e;if(last[key]!==undefined)step=Math.max(step,Math.abs(a-last[key]));last[key]=t.h(s,e,y1);if(e<30&&a>0.01)flat++}}
 ok(!nan,id+': bozuk sayı yok');ok(!road,id+`: ${n} ağaç, ${mv} hareketli ve bütün yapılar yolun ve pitin dışında`);ok(step<0.02,id+`: parça sınırında basamak yok (${step.toFixed(4)} m)`);ok(gap<0.05,id+`: yamaç düz zemine bitişik başlar, arada boşluk yok (${gap.toFixed(2)} m)`);ok(!flat,id+': yolun yanı düz, tepe görüşü kapatmaz');ok(kinds.size===M.AMS[id].length,id+': bütün ağaç türleri kullanılıyor');
 ok(id==='col'?top<18:top>18,id+`: en yüksek yamaç ağacı ${top.toFixed(1)} m`)}
{let w=[],nm=0;for(const[pix,touch,cap,km]of[[3,false,7000,20],[0,false,7000,15],[0,true,2600,15]])for(const id of['oto','kar','col']){const M=load(id,pix,touch);M.set();const c=[];for(let k=0;k<90;k++)c.push(M.amDecor(k,k*60,k*60+60,null,M.AQ(),[],()=>({}),[]).tr.length/11);{const D=[];for(let k=0;k<90;k++){const T=M.amDecor(k,k*60,k*60+60,null,M.AQ(),[],()=>({}),[]).tr;for(let i=0;i<T.length;i+=11)D.push([T[i],k*60-T[i+2],T[i+6]])}const R=M.amR(M.AQ())+26;for(let y=300;y<5000;y+=40){const n={},cx=M.rx(y)+7;for(const[x,Y,t]of D)if(Math.hypot(x-cx,Y-y)<R)n[t]=(n[t]||0)+1;nm=Math.max(nm,Math.max(0,...Object.values(n))/(touch?240:900))}}let m=0;for(let k=0;k+km<=90;k++)m=Math.max(m,c.slice(k,k+km).reduce((a,b)=>a+b,0));w.push(m);if(m>cap)w.bad=m}ok(nm<1,`yakın ağaç listesi en çok %${(nm*100).toFixed(0)} dolar`);ok(!w.bad,'uzak ağaç listesi hiçbir yerde taşmaz ('+w.join(', ')+')')}
{const M=load('oto',3,false);let mx=0,mt=0,nan=0;const col=new Set();for(const[k,o]of Object.entries(M.AMT)){const a=M.amTree(o,1),b=M.amTree(o,0),c=M.amTree(o,2);mx=Math.max(mx,tri(c));mt=Math.max(mt,tri(b));col.add(o.leaf);for(const g of[a,b,c])for(const q of['position','normal','uv','color'])if(g.attributes[q].array.some(v=>!Number.isFinite(v)))nan++}
 ok(!nan&&mx<900&&mt<420,`yakın ağaç en çok ${mx} üçgen (Ultra), telefonda ${mt}`);ok(col.size===Object.keys(M.AMT).length,Object.keys(M.AMT).length+' türün yaprak rengi ayrı')}
ok(load('oto',2,false).AQ()===0&&load('oto',2,true).AQ()===0&&load('oto',1,true).AQ()===1&&load('oto',0,true).AQ()===2&&load('oto',3,true).AQ()===2&&load('oto',0,false).AQ()===3&&load('oto',3,false).AQ()===4,'kalite kademeleri: Retro 0, Orta 1, telefon 2, PC Yüksek 3, Ultra 4');
ok(all.includes(' if(!q){const vm=vergeMats[MAP.id]')&&all.includes(" if(!q)for(const side of[1,-1]){const fb=h2(B0"),'piksel modu eski yol kenarını çizer');
ok(!/(npcs|crash|score|fbase|firebase|localStorage|fetch\()/.test(cut('// ================= v4.75 yol kenarı','function buildChunk(k){')),'süs kodu trafik, çarpışma, puan ve hesaba dokunmaz');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
