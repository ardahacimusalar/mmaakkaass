// v4.61 (Arda: "göstergeyi biraz daha iyi yap vites yeri kapanıyor"): FC5 ve FE1 ekranında vites ve hız direksiyonun kapatmadığı yerde durur.
// Görünen alan oyunda ızgarayla ölçüldü (512x200 tuval): simidin içindeki kubbe, göbek y 93'ten aşağısını, sinyal kolu sağ altı kapatıyor.
import assert from 'node:assert/strict';import fs from 'node:fs';
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');const cut=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>0&&j>i,a+' bulunamadı');return src.slice(i,j)};
const T=[],G={addColorStop(){}},x=new Proxy({},{get:(o,k)=>k in o?o[k]:k==='fillText'?(t,px,py)=>T.push({t,px,py,sz:+/(\d+)px/.exec(o.font)[1]}):/^create/.test(k)?()=>G:()=>{},set:(o,k,v)=>(o[k]=v,true)});
const draw=Function('clusterCv','clusterTex','clamp','TAU','lerp',cut('function ctxt(','\nfunction drawCluster(')+cut('\nfunction drawCluster(','\n // two analog dials')+'};return drawCluster')({getContext:()=>x},{},(v,a,b)=>Math.max(a,Math.min(b,v)),Math.PI*2,(a,b,t)=>a+(b-a)*t);
// kubbenin yarı genişliği (ölçüm: y 0 → 100, 40 → 143, 80 → 172, 120 → 178)
const half=y=>{const P=[[0,100],[40,143],[80,172],[120,178],[160,190]];for(let i=1;i<P.length;i++)if(y<=P[i][0]){const[a,b]=[P[i-1],P[i]];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}return 0};
for(const [st,max,top] of [['civic',8500,7],['fe1',6800,6]])for(const gear of [-1,0,1,top])for(const kmh of [0,88,540]){T.length=0;
 draw(st,{kmh,gear,rpm:max*0.9,max,thr:1,bst:1});const g=gear===-1?'R':gear===0?'N':String(gear),big=T.filter(q=>q.sz>=30);
 const vit=big.find(q=>q.t===g&&q.px>256),hiz=big.find(q=>q.t===String(kmh)&&q.px<256);assert.ok(vit&&hiz,st+': vites ve hız büyük yazılmalı');
 const box=q=>{const w=q.t.length*q.sz*0.31,h=q.sz*0.4;return[q.px-w,q.px+w,q.py-h,q.py+h]};
 for(const q of [vit,hiz]){const[a,b,c,d]=box(q);assert.ok(d<=93,st+' '+q.t+': göbeğin arkasında kalıyor');assert.ok(a>256-half(c)&&b<256+half(c),st+' '+q.t+': simidin arkasında kalıyor')}
 const all=[vit,hiz,...T.filter(q=>q.sz===13&&/^\d$/.test(q.t))].map(q=>[q,box(q)]);
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const[p,A]=all[i],[q,B]=all[j];assert.ok(A[1]<=B[0]||B[1]<=A[0]||A[3]<=B[2]||B[3]<=A[2],st+': "'+p.t+'" ile "'+q.t+'" üst üste')}}
console.log('PASS: FC5 ve FE1 göstergesinde vites ve hız görünen alanda, yazılar üst üste binmiyor');
