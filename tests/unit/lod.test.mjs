// v4.66: uzaklık kademeleri. Sadeleştirme biçimi ve renkleri korur, uzak ağaç aynı yerde ve boyda, piksel modunda kapalı.
import fs from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url)),shots=root+'tests/shots/';let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const all=fs.readFileSync(root+'index.html','utf8').replace(/\r\n/g,'\n'),html=all.split('\n'),s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
const cut=(a,b)=>{const i=all.indexOf(a),j=all.indexOf(b,i);if(i<0||j<0)throw Error('bulunamadı: '+a);return all.slice(i,j)};
fs.mkdirSync(shots+'.build',{recursive:true});fs.writeFileSync(shots+'.build/lod.mjs',fs.readFileSync(shots+'mock.js','utf8')+body+'\nlet lodN=0;\n'+cut('function smoothV(','\n// Yüksek için bir kez')+cut('function simplify(','// karede en çok bir')+'\nglobalThis.__L={THREE,NT,NCOL,npcGeo,simplify,blob,pine,house};\n}\n');
const ce=console.error;console.error=(...a)=>{if(!String(a[0]).includes('firebase'))ce(...a)};await import(pathToFileURL(shots+'.build/lod.mjs').href);
const {THREE,NT,npcGeo,simplify,blob,pine}=globalThis.__L,tri=g=>(g.index?g.index.count:g.attributes.position.count)/3;
const box=g=>new THREE.Box3().setFromBufferAttribute(g.attributes.position),diff=(a,b)=>Math.max(...['x','y','z'].flatMap(k=>[Math.abs(a.min[k]-b.min[k]),Math.abs(a.max[k]-b.max[k])]));
const avg=g=>{const p=g.attributes.position,c=g.attributes.color,o=[0,0,0];let A=0;const v=[0,1,2].map(()=>new THREE.Vector3());for(let i=0;i<p.count;i+=3){v.forEach((q,k)=>q.fromBufferAttribute(p,i+k));const a=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length();A+=a;o[0]+=c.getX(i)*a;o[1]+=c.getY(i)*a;o[2]+=c.getZ(i)*a}return o.map(x=>x/A)};
let n0=0,n1=0,n2=0,d1=0,d2=0,dc=0,nan=0;
for(let t=0;t<NT.length;t++){const g=npcGeo(t,1);for(const q of[g.body,g.matte])if(q){const a=simplify(q,0.075),b=simplify(q,0.18);n0+=tri(q);n1+=tri(a);n2+=tri(b);d1=Math.max(d1,diff(box(q),box(a)));d2=Math.max(d2,diff(box(q),box(b)));
 const x=avg(q),y=avg(b);if(q===g.body)dc=Math.max(dc,...x.map((v,i)=>Math.abs(v-y[i])));for(const r of[a,b])for(const k of['position','normal','color'])if(r.attributes[k].array.some(v=>!Number.isFinite(v)))nan++}}
ok(n1<n0*0.75&&n2<n0*0.45,`trafik ${n0} üçgen, 60 m sonrası ${n1}, 170 m sonrası ${n2}`);ok(d1<0.075&&d2<0.12,`dış ölçü farkı en çok ${d1.toFixed(3)} / ${d2.toFixed(3)} m`);ok(dc<0.08,`ortalama gövde rengi korunur (fark ${dc.toFixed(3)})`);ok(!nan,'bozuk sayı yok');
{const a=blob(3,10,5,-20,'#3f7a33'),b=a.lo();ok(tri(b)*4===tri(a)&&diff(box(a),box(b))<0.8,`uzak yaprak topu ${tri(a)} yerine ${tri(b)} üçgen, aynı yerde`);const P=[];pine(0,0,12,2,'#2f5a32',P);const c=P.filter(g=>g.lo);ok(c.length===3&&c.every(g=>tri(g.lo())<tri(g)&&Math.abs(box(g).max.y-box(g.lo()).max.y)<1e-3),'uzak çam aynı boyda')}
ok(/want=cfg\.pix===2\?0/.test(all)&&/w=cfg\.pix===2\?0/.test(all),'piksel modunda kademeler kapalı');ok(/if\(lodN>0\)return null;lodN\+\+/.test(all)&&all.includes('lodN=0;for(const m of vm.values())'),'karede en çok bir parça sadeleştirilir');
ok(/fadeOK<2/.test(all),'yumuşak belirme gölgelendiricisi hazır olmadan kullanılmaz');
for(const flat of [true,false])for(const w of [8,14]){
 const P=[];__L.house(0,0,w,10,'#eddccd','#766554',P,flat);
 const F=P.filter(g=>g.lo!==null).map(g=>g.lo?g.lo():g),sum=a=>a.reduce((s,g)=>s+tri(g),0);
 const bounds=a=>a.reduce((b,g)=>b.union(box(g)),new THREE.Box3());
 ok(sum(F)<sum(P)*0.5&&diff(bounds(F),bounds(P))<0.1,'uzak ev silueti ve üçgen bütçesi '+sum(P)+' → '+sum(F))}
ok(all.includes('if(u.lf<0||fadeOK<2||cfg.pix===1||cfg.pix===2)'),'geçiş kapalıyken iki kopya üst üste çizilmez');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
