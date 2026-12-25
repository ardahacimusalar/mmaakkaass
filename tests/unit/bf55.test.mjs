// BF-55 (v4.33): trafiği yöneten oyuncu misafirlere araç seçerken her oyuncuya pay ayırır (oyuncu başına 52, en çok 156).
// Önce herkese en yakın 52 araç gidiyordu; ayrı sürenler Karadeniz'de ekrandaki araçların yarısını göremiyordu. Gerçek encodeNPCs çalışır.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const fn=h=>{const i=S.indexOf(h);assert.ok(i>=0,h+' yok');let d=0;for(let k=S.indexOf('{',i);k<S.length;k++){if(S[k]==='{')d++;else if(S[k]==='}'&&!--d)return S.slice(i,k+1)}};
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mkNPCs=(from,to,per100)=>{const a=[];let id=1;for(let s=from;s<to;s+=100/per100)a.push({id:id++,ti:0,ci:0,s:s+R()*3,d:2+R()*10,bd:0,v:25,vd:0,hz:0,sig:0,brk:false});return a};
const enc=(npcs,ys)=>{const ctx={npcs,allPlayers:()=>ys.map(y=>({y})),Math};vm.createContext(ctx);vm.runInContext(fn('function encodeNPCs()'),ctx);const out=vm.runInContext('encodeNPCs()',ctx);const ids=new Set();for(let i=0;i<out.length;i+=9)ids.add(out[i]);return{ids,out}};
const vis=(npcs,y)=>npcs.filter(n=>n.s>y-110&&n.s<y+230);
const N=mkNPCs(-500,3000,15);// Karadeniz Agresif kadar sık: 340 m ekranda ~50 araç
// tek başına: 52 araç, öndekiler öncelikli; ekrandakilerden en çok birkaçı dışarıda (önceden de 52)
let r=enc(N,[0]);assert.equal(r.ids.size,52);
// iki oyuncu 300 m ayrı: her ikisinin önündeki 100 m'lik araçların hepsi gider (önce misafirin yarısı eksikti)
r=enc(N,[0,300]);assert.equal(r.ids.size,104);for(const y of [0,300]){const near=N.filter(n=>n.s>y-40&&n.s<y+100);const miss=near.filter(n=>!r.ids.has(n.id)).length;assert.equal(miss,0,`y=${y}: yakındaki ${near.length} aracın ${miss}'i gitmedi`)}
// eski seçimle karşılaştır: misafirin ekranında kaç araç eksik
const oldPick=(npcs,ys)=>new Set(npcs.map(n=>[Math.min(...ys.map(y=>Math.abs(n.s-y))),n]).sort((a,b)=>a[0]-b[0]).slice(0,52).map(q=>q[1].id));
const oldMiss=vis(N,300).filter(n=>!oldPick(N,[0,300]).has(n.id)).length,newMiss=vis(N,300).filter(n=>!r.ids.has(n.id)).length;
assert.ok(newMiss<oldMiss/2,`misafirin ekranında eksik: eski ${oldMiss}, yeni ${newMiss}`);
// dört oyuncu ayrı: en çok 156 araç, her biri en az 39; paket boyutu makul
r=enc(N,[0,400,800,1200]);assert.equal(r.ids.size,156);for(const y of [0,400,800,1200])assert.ok(N.filter(n=>r.ids.has(n.id)&&n.s>y-110&&n.s<y+230).length>=39,'y='+y+' payını almadı');
const bytes=JSON.stringify(r.out).length;assert.ok(bytes<12000,'paket '+bytes+' bayt');
// az trafik: araç sayısı sınırın altındaysa hepsi gider, kimse tekrar etmez
const few=mkNPCs(0,600,5);r=enc(few,[0,500]);assert.equal(r.ids.size,few.length);assert.equal(r.out.length,few.length*9);
console.log(`bf55: 2 oyuncu 300 m ayrı, misafir ekranında eksik araç ${oldMiss} → ${newMiss}; 4 oyuncu en çok 156 araç, paket ${bytes} bayt`);process.exit(0)
