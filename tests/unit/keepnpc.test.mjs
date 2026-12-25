// v4.44: 3-4 oyuncuda trafik listesi her ikinci pakette gelir (BF-58). İki paket aynı karede gelince oyun yalnız sonuncuyu okur;
// listesiz paket listeli paketi silmemeli. Gerçek keepNpc index.html'den alınır, karede yalnız son paketi okuyan bir oyuncuyla denenir.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const m=S.match(/const keepNpc=\(id,p\)=>\{[^\n]*\};/);assert.ok(m,'keepNpc yok');
assert.ok(S.includes("pres.set(c.peer,keepNpc(c.peer,d.p))"),'kurucu tarafı keepNpc kullanmıyor');
assert.ok(S.includes("pres.set(d.id,keepNpc(d.id,d.p))"),'misafir tarafı keepNpc kullanmıyor');
assert.ok(S.includes("if(Array.isArray(pr.npc)&&!pr.npc._a){pr.npc._a=1;applyNPCs(pr.npc)}"),'liste bir kez uygulanmıyor');
function run(useKeep){const ctx={pres:new Map()};vm.createContext(ctx);vm.runInContext(m[0]+';globalThis.keepNpc=keepNpc',ctx);
 let applied=0,last=null,gapMax=0,lastT=0,t=0;
 // 4 oyuncu: her 66 ms bir paket, listeli/listesiz sırayla. Bazı karelerde iki paket birlikte gelir (listeli + listesiz).
 for(let k=0;k<600;k++){t+=66;const p={hs:1,t:k,npc:k%2?[k]:null};const st=useKeep?ctx.keepNpc('h',p):p;ctx.pres.set('h',st);
  const frameReads=(k%2===0)||(Math.floor(k/30)%2===0); // yarı zamanda paketler ikişer gelir: listeli paketten sonraki kare okumaz
  if(frameReads){const pr=ctx.pres.get('h');if(pr!==last){last=pr;if(Array.isArray(pr.npc)&&!pr.npc._a){pr.npc._a=1;applied++;gapMax=Math.max(gapMax,t-lastT);lastT=t}}}}
 return {applied,gapMax}}
const old=run(false),now=run(true);
assert.ok(old.gapMax>900,'eski hali boşluk göstermeli: '+old.gapMax);
assert.ok(now.gapMax<=200,'yeni hali en çok bir paket arası beklemeli: '+now.gapMax);
console.log('keepnpc: eski en uzun trafik boşluğu '+old.gapMax+' ms, yeni '+now.gapMax+' ms');process.exit(0)
