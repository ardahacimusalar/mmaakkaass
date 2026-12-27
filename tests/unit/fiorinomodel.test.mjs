// v4.64: Fiat Fiorino'nun Blender gövdesi. Dosya bütçesi, ayrı parçalar, ölçüler, kabinin kabuk içinde kalması ve kod modeline dönüş.
import fs from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';import {glbMeshes} from '../shots/glb.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),shots=root+'tests/shots/';let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const all=fs.readFileSync(root+'index.html','utf8'),html=all.split('\n'),s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
fs.mkdirSync(shots+'.build',{recursive:true});fs.writeFileSync(shots+'.build/fiorino.mjs',fs.readFileSync(shots+'mock.js','utf8')+body+'\nglobalThis.__S={THREE,PDEF,vehGeo,fitPlates,FIO,fc5Mirror};\n}\n');
const ce=console.error;console.error=(...a)=>{if(!String(a[0]).includes('firebase'))ce(...a)};await import(pathToFileURL(shots+'.build/fiorino.mjs').href);
const {THREE,PDEF,vehGeo,fitPlates,FIO,fc5Mirror}=globalThis.__S,deckless=new Function('THREE',all.slice(all.indexOf('function deckless('),all.indexOf('// v4.48 araç görünüşü: gövdenin'))+'return deckless')(THREE),N=glbMeshes(root+'models/fiorino.glb',THREE),j=N.__json,tri=k=>N[k].index.count/3;
const K=['paint','apil','glass','chrome','matte','head','tail','L','R','tyre','rim'];
ok(K.every(k=>N[k]&&N[k+'_lod']),'gövde, cam, jant, lastik, far, stop ve sinyaller ayrı parça; hepsinin uzak kopyası var');
const near=K.reduce((a,k)=>a+tri(k),0),far=K.reduce((a,k)=>a+tri(k+'_lod'),0);ok(near<40000,`yakın model ${near} üçgen (40 bin altı)`);ok(far<near*0.3,`uzak kopya ${far} üçgen`);
const kb=fs.statSync(root+'models/fiorino.glb').size/1024;ok(kb<2048,`dosya ${kb|0} KB (2 MB altı)`);ok(j.images.length===2,'dokular: gölge ve normal haritası');ok(['paint','apil'].every(k=>N[k].attributes.uv),'boyalı parçaların doku koordinatı var');
const box=(...k)=>{const b=new THREE.Box3();for(const q of k){N[q].computeBoundingBox();b.union(N[q].boundingBox)}return b};
{const P=N.paint.attributes.position,b=box('paint','matte','chrome');let w=0;for(let i=0;i<P.count;i++)if(P.getY(i)<0.9)w=Math.max(w,Math.abs(P.getX(i)));ok(Math.abs(w*2-1.72)<0.05,`genişlik ${(w*2).toFixed(3)} (PDEF 1.72)`);ok(Math.abs((b.max.z-b.min.z)-3.86)<0.08,`uzunluk ${(b.max.z-b.min.z).toFixed(3)} (PDEF 3.86)`)}
N.tyre.computeBoundingBox();ok(Math.abs(N.tyre.boundingBox.max.y-0.31)<0.003,'lastik yarıçapı PDEF ile aynı (0.31)');
// dışa bakan yüzler: gövde yanında normaller dışarı
{const p=N.paint.attributes.position,ix=N.paint.index.array;let a=0,b=0;for(let i=0;i<ix.length;i+=3){const v=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,ix[i+k])),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0]));const c=v[0].x;if(Math.abs(c)>0.78&&Math.abs(c)<0.875&&v[0].y>0.45&&v[0].y<0.9&&Math.abs(n.x)>Math.abs(n.y)+Math.abs(n.z)){n.x*c>0?a++:b++}}ok(b<a*0.03,`yan yüzler dışarı bakıyor (${a} dışa, ${b} içe)`)}
const i=PDEF.findIndex(d=>d.style==='fiorino'),d=PDEF[i];FIO.n=null;const old=vehGeo('eski',d);FIO.n=N;const g=vehGeo('yeni',d),g2=vehGeo('sari',{...d,col:'#ffd200'});
ok(!old.fio&&!old.far&&old.paint.attributes.position.count>1000,'model yokken kod modeli aynen kurulur');ok(g.fio&&g.far,'model varken yeni gövde kullanılır');
ok(['eye','swp','cluster','screen','mirror','sideMir','wheels','lever'].every(k=>JSON.stringify(g[k])===JSON.stringify(old[k])),'iç kamera, aynalar, göstergeler, direksiyon ve teker yerleri değişmedi');
{const c=g2.paint.attributes.color,q=new THREE.Color('#ffd200');ok(Math.abs(c.getX(0)-q.r)<1e-3&&Math.abs(c.getZ(0)-q.b)<1e-3&&g.paint.attributes.color!==c,'renk yalnız o arabanın boyasını değiştirir')}
{const m=fc5Mirror(N.rim),r=N.rim;m.computeBoundingBox();r.computeBoundingBox();ok(Math.abs(m.boundingBox.min.x+r.boundingBox.max.x)<1e-4,'sol jant sağ jantın aynası')}
const mi=g.mirror,back=q=>{let a=[];const p=q.inner.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(Math.abs(p.getX(i))-.13)<.006&&Math.abs(Math.abs(p.getY(i)-mi.y)-.0375)<.004&&Math.abs(p.getZ(i)+mi.F)<.05)a.push(p.getZ(i));return a};
ok(back(old).length>0&&JSON.stringify(back(old))===JSON.stringify(back(g)),'dikiz aynasının kasası ekranın arkasında');
// BF: ayna kasası görünürken arkasındaki sac bölme tüm görüntüyü kapatmasın.
{const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),rc=new THREE.Raycaster(),origin=new THREE.Vector3(g.mirror.x,g.mirror.y,-g.mirror.F);
 for(const s of [g,g.far]){
 const solid=['matte','paint','apil','chrome'].map(k=>new THREE.Mesh(s[k],mat)),glass=new THREE.Mesh(s.glass,mat);
 let pass=0;for(const x of [-.42,-.27,-.13,.13,.27,.42]){rc.set(origin,new THREE.Vector3(x,1.355,1.85).sub(origin).normalize());rc.near=.2;rc.far=2.7;if(rc.intersectObject(glass,false).length&&!rc.intersectObjects(solid,false).length)pass++}
 ok(pass===6,'dikiz aynasından iki arka cama görüş '+pass+'/6');
 rc.set(origin,new THREE.Vector3(0,-.48,1).normalize());ok(rc.intersectObjects(solid,false).some(h=>h.point.z>.4&&h.point.z<.55),'yük bölmesinin alt sacı yerinde')}}

// kabin kabuğun içinde: direk ve döşeme noktaları cam ve gövdenin dışına taşmaz
{const F0=g.inner.attributes.position;let out=0;const sh=[g.paint,g.apil,g.glass,g.matte].map(q=>new THREE.Mesh(q,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))),rc=new THREE.Raycaster();for(let k=0;k<F0.count;k+=1){const x=F0.getX(k),y=F0.getY(k),z=F0.getZ(k);if(y<0.6||Math.abs(x)<0.4||z<-0.9||z>1)continue;const s=Math.sign(x);const hit=q=>{rc.set(new THREE.Vector3(2*s,q,z),new THREE.Vector3(-s,0,0));return rc.intersectObjects(sh,false)[0]},h=hit(y)||hit(y-0.012)/* ışın camla çerçeve arasındaki 4 mm'lik basamaktan geçebilir */;if(!h||Math.abs(h.point.x)<Math.abs(x)-0.004)out++}ok(out===0,`kabin parçaları kabuğun içinde (${out} taşan nokta)`)}
fitPlates(g);ok(g.plates[0].F>1.86&&g.plates[0].F<1.97&&g.plates[1].F<-1.83&&g.plates[1].F>-1.97,`plakalar yüzeyde (${g.plates.map(p=>p.F.toFixed(3))})`);ok(g.plateTxt==='54 GB 997','54 GB 997 plakası korunuyor');
ok(deckless(g.paint,g.tubR).attributes.position.count===g.paint.index.count,'iç kamerada omuz kenarı silinmiyor');
// sürücünün gözünden aşağı ve yana bakan ışınlar: hiçbir parçaya çarpmadan kaputun, kapının ya da omuz kenarının altına inen ışın "arabanın içinden yol görünüyor" demektir
{const FS=new THREE.MeshBasicMaterial({side:THREE.FrontSide}),DS=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),skin=new THREE.Mesh(deckless(g.paint,g.tubR),FS),solid=[skin,...['chrome','matte','head','tail'].map(k=>new THREE.Mesh(g[k],FS)),new THREE.Mesh(g.inner,DS)],down=new THREE.Raycaster(),rc=new THREE.Raycaster();rc.near=0.04;
 const eye=new THREE.Vector3(g.eye.x,g.eye.y,-g.eye.F);let holes=0,n=0,first='';for(let yaw=-90;yaw<=90;yaw+=3)for(let pit=-30;pit<=0;pit+=1){const a=yaw*Math.PI/180,b=pit*Math.PI/180,v=new THREE.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));rc.set(eye,v);n++;if(rc.intersectObjects(solid,false).length)continue;
  for(let t=0.3;t<2.8;t+=0.05){const p=eye.clone().addScaledVector(v,t);if(Math.abs(p.x)>0.78||p.z<-1.93)break;down.set(new THREE.Vector3(p.x,3,p.z),new THREE.Vector3(0,-1,0));const h=down.intersectObject(skin,false)[0];if(h&&h.point.y<1.09&&p.y<h.point.y-0.03){holes++;first||=`yan ${yaw}°, aşağı ${pit}°, x ${p.x.toFixed(2)} F ${(-p.z).toFixed(2)}`;break}}}
 ok(holes===0,`iç kamerada arabanın içinden yol görünmüyor (${n} ışın, ${holes} delik ${first})`)}
{const b=fs.readFileSync(root+'models/gltf-loader.js','utf8');ok(/r160/.test(b)&&!/^import /m.test(b),'yükleyici three r160, dış import yok');const L=(await import(pathToFileURL(root+'models/gltf-loader.js').href)).default(THREE);ok(typeof L.prototype.parseAsync==='function','yükleyici oyunun THREE nesnesiyle kuruluyor')}
ok(fs.readFileSync(root+'sw.js','utf8').includes('./models/fiorino.glb'),'çevrimdışı model');
ok(g.stick?.kind==='betul'&&g.stick.z>1.84&&g.stick.y>g.plates[1].y,'Betül yazısı plakanın üzerinde');
const rear=N.tail.attributes.position;let top=0;for(let i=0;i<rear.count;i++)if(Math.abs(rear.getX(i))<.2&&rear.getZ(i)>1.7)top=Math.max(top,rear.getY(i));ok(top>1.55&&top<1.70,'üçüncü stop arka kapıların üzerinde');
ok(Math.abs(Math.abs(g.wheels[0].F-g.wheels.find(w=>w.front!==g.wheels[0].front).F)-2.51)<.001,'dingil aralığı');
// Arda: iç kameradan ön direk çok ince görünüyordu. Sürücünün gözünden göz hizasında sola ve sağa taranan ışınlarda direk döşemesi
// kalın bir dilim kaplasın, ama yan aynalar ve dikiz aynası görünsün.
{const DS=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),inn=new THREE.Mesh(g.inner,DS),rc=new THREE.Raycaster(),eye=new THREE.Vector3(g.eye.x,g.eye.y,-g.eye.F);
 const span=side=>{let n=0;for(let yaw=side*15;Math.abs(yaw)<=80;yaw+=side*0.5){const a=yaw*Math.PI/180,b=4*Math.PI/180,v=new THREE.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));rc.set(eye,v);const h=rc.intersectObject(inn,false)[0];if(h&&h.distance<1.6&&Math.abs(h.point.x)>.45)n+=.5}return n};
 const L=span(1),R=span(-1);ok(L>=7&&L<=30&&R>=4&&R<=20,`ön direkler göz hizasında kalın (sol ${L}°, sağ ${R}°)`);
 const see=t=>{const v=t.clone().sub(eye),d=v.length();rc.set(eye,v.normalize());const h=rc.intersectObject(inn,false)[0];return!h||h.distance>d-0.05};
 ok(see(new THREE.Vector3(-g.sideMir.x,g.sideMir.y,-g.sideMir.F))&&see(new THREE.Vector3(g.sideMir.x,g.sideMir.y,-g.sideMir.F)),'iki yan ayna da içeriden görünüyor')}
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
