// v4.61: Civic FC5'in Blender gövdesi. Dosya bütçesi, ayrı parçalar, ölçüler, kabinin kabuk içinde kalması ve kod modeline dönüş.
import fs from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';import {glbMeshes} from '../shots/glb.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),shots=root+'tests/shots/';let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const all=fs.readFileSync(root+'index.html','utf8'),html=all.split('\n'),s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
fs.mkdirSync(shots+'.build',{recursive:true});fs.writeFileSync(shots+'.build/fc5.mjs',fs.readFileSync(shots+'mock.js','utf8')+body+'\nglobalThis.__S={THREE,PDEF,vehGeo,fitPlates,FC5,fc5Mirror};\n}\n');
const ce=console.error;console.error=(...a)=>{if(!String(a[0]).includes('firebase'))ce(...a)};await import(pathToFileURL(shots+'.build/fc5.mjs').href);
const {THREE,PDEF,vehGeo,fitPlates,FC5,fc5Mirror}=globalThis.__S,deckless=new Function('THREE',all.slice(all.indexOf('function deckless('),all.indexOf('// v4.48 araç görünüşü: gövdenin'))+'return deckless')(THREE),N=glbMeshes(root+'models/fc5.glb',THREE),j=N.__json,tri=k=>N[k].index.count/3;
const K=['paint','apil','glass','chrome','matte','head','tail','L','R','tyre','rim'];
ok(K.every(k=>N[k]&&N[k+'_lod']),'gövde, cam, jant, lastik, far, stop ve sinyaller ayrı parça; hepsinin uzak kopyası var');
const near=K.reduce((a,k)=>a+tri(k),0),far=K.reduce((a,k)=>a+tri(k+'_lod'),0);ok(near<40000,`yakın model ${near} üçgen (40 bin altı)`);ok(far<near*0.3,`uzak kopya ${far} üçgen`);
const kb=fs.statSync(root+'models/fc5.glb').size/1024;ok(kb<2048,`dosya ${kb|0} KB (2 MB altı)`);ok(j.images.length===2,'dokular: gölge ve normal haritası');ok(['paint','apil'].every(k=>N[k].attributes.uv),'boyalı parçaların doku koordinatı var');
const box=(...k)=>{const b=new THREE.Box3();for(const q of k){N[q].computeBoundingBox();b.union(N[q].boundingBox)}return b};
{const P=N.paint.attributes.position,b=box('paint','matte','chrome');let w=0;for(let i=0;i<P.count;i++)if(P.getY(i)<0.9)w=Math.max(w,Math.abs(P.getX(i)));ok(Math.abs(w*2-1.8)<0.05,`genişlik ${(w*2).toFixed(3)} (PDEF 1.8)`);ok(Math.abs((b.max.z-b.min.z)-4.65)<0.08,`uzunluk ${(b.max.z-b.min.z).toFixed(3)} (PDEF 4.65)`)}
N.tyre.computeBoundingBox();ok(Math.abs(N.tyre.boundingBox.max.y-0.33)<0.003,'lastik yarıçapı PDEF ile aynı (0.33)');
// dışa bakan yüzler: gövde yanında normaller dışarı
{const p=N.paint.attributes.position,ix=N.paint.index.array;let a=0,b=0;for(let i=0;i<ix.length;i+=3){const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,ix[i+k])),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));const c=v[0].x;if(Math.abs(c)>0.84&&Math.abs(c)<0.92&&v[0].y>0.45&&v[0].y<0.9&&Math.abs(n.x)>Math.abs(n.y)+Math.abs(n.z)){n.x*c>0?a++:b++}}ok(b<a*0.03,`yan yüzler dışarı bakıyor (${a} dışa, ${b} içe)`)}
const i=PDEF.findIndex(d=>d.style==='civic'),d=PDEF[i];FC5.n=null;const old=vehGeo('eski',d);FC5.n=N;const g=vehGeo('yeni',d),g2=vehGeo('sari',{...d,col:'#ffd200'});
ok(!old.fc5&&!old.far&&old.paint.attributes.position.count>1000,'model yokken kod modeli aynen kurulur');ok(g.fc5&&g.far,'model varken yeni gövde kullanılır');
ok(['eye','swp','cluster','screen','mirror','sideMir','wheels','lever'].every(k=>JSON.stringify(g[k])===JSON.stringify(old[k])),'iç kamera, aynalar, göstergeler, direksiyon ve teker yerleri değişmedi');
{const c=g2.paint.attributes.color,q=new THREE.Color('#ffd200');ok(Math.abs(c.getX(0)-q.r)<1e-3&&Math.abs(c.getZ(0)-q.b)<1e-3&&g.paint.attributes.color!==c,'renk yalnız o arabanın boyasını değiştirir')}
{const m=fc5Mirror(N.rim),r=N.rim;m.computeBoundingBox();r.computeBoundingBox();ok(Math.abs(m.boundingBox.min.x+r.boundingBox.max.x)<1e-4,'sol jant sağ jantın aynası')}
// kabin kabuğun içinde: direk ve döşeme noktaları cam ve gövdenin dışına taşmaz
{const F0=g.inner.attributes.position;let out=0;const sh=[g.paint,g.apil,g.glass,g.matte].map(q=>new THREE.Mesh(q,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))),rc=new THREE.Raycaster();for(let k=0;k<F0.count;k+=7){const x=F0.getX(k),y=F0.getY(k),z=F0.getZ(k);if(y<0.6||Math.abs(x)<0.4||z<-0.9||z>1)continue;const s=Math.sign(x);rc.set(new THREE.Vector3(2*s,y,z),new THREE.Vector3(-s,0,0));const h=rc.intersectObjects(sh,false)[0];if(!h||Math.abs(h.point.x)<Math.abs(x)-0.004)out++}ok(out===0,`kabin parçaları kabuğun içinde (${out} taşan nokta)`)}
fitPlates(g);ok(g.plates[0].F>2.2&&g.plates[0].F<2.45&&g.plates[1].F<-2.2&&g.plates[1].F>-2.45,`plakalar yüzeyde (${g.plates.map(p=>p.F.toFixed(3))})`);ok(g.stick&&g.stick.z>2.2,'CIVIC yazısı bagajda');
ok(deckless(g.paint,g.tubR).attributes.position.count===g.paint.index.count,'iç kamerada omuz kenarı silinmiyor');
{const b=fs.readFileSync(root+'models/gltf-loader.js','utf8');ok(/r160/.test(b)&&!/^import /m.test(b),'yükleyici three r160, dış import yok');const L=(await import(pathToFileURL(root+'models/gltf-loader.js').href)).default(THREE);ok(typeof L.prototype.parseAsync==='function','yükleyici oyunun THREE nesnesiyle kuruluyor')}
ok(/catch\(e\)\{FC5\.n=null/.test(all)&&/setTimeout\(\(\)=>\{\$\('load'\)\.remove\(\);show\('home'\);fc5Load\(\)\}/.test(all),'model açılıştan sonra yüklenir, hata oyunu durdurmaz');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
