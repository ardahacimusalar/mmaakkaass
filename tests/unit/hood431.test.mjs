// v4.31 (Arda'nın Chrome'unda kaput kamerası: kaputun yalnız ön şeridi çiziliyor, arasından yol görünüyordu): kaput kamerası
// her arabada kaputun arka kenarına oturur. Ekranın alt kısmındaki her ışın kaputun DIŞ yüzüne (arka yüz değil) yakın düzlemin
// ötesinde çarpmalı; yol kaputun içinden görünmemeli. Eski konumda (merkezin 0,4 m önü, 1,2 m) bu test kalıyordu.
import assert from 'node:assert/strict';import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const dir=new URL('../shots/',import.meta.url).pathname,root=dir+'../../';
const src=fs.readFileSync(root+'index.html','utf8'),html=src.split('\n');
const s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
fs.mkdirSync(dir+'.build',{recursive:true});
fs.writeFileSync(dir+'.build/hood431.mjs',fs.readFileSync(dir+'mock.js','utf8')+body+'\nglobalThis.__H={THREE,PDEF,vehGeo,hoodAnchor};\n}\n');
const ce=console.error;console.error=()=>{};await import(pathToFileURL(dir+'.build/hood431.mjs').href);console.error=ce;
const {THREE,PDEF,vehGeo,hoodAnchor}=globalThis.__H;
// oyundaki kamera kuralı (kaynaktan): ha.F+0.1 ileride, max(1.2, ha.y+0.22) yükseklikte, yakın düzlem 0.05
const cam3=src.slice(src.indexOf('else if(camMode===3)'),src.indexOf('else if(camMode===3)')+700);
assert.ok(/hoodAnchor\(hg\.paint\)/.test(cam3)&&/hf=ha\?ha\.F\+0\.1:0\.4/.test(cam3)&&/if\(ha\)near=0\.05/.test(cam3)&&/Math\.max\(1\.2,ha\.y\+0\.22\)/.test(cam3)&&/pz=Z\+cz\*hf/.test(cam3),'kaput kamerası kaputun arka kenarına konmuyor');
assert.ok(/ud\.hoodM\.receiveShadow=false/.test(src),'kaput gölge almamalı (güneş gölge haritası kaputta diş diş açık şeritler çiziyordu)');
assert.ok(/hoodMatOf\(ud\.body\.material\)/.test(src)&&/h=m\.clone\(\);h\.envMap=null/.test(src),'kaput görünümü gökyüzü yansıması (envCube) olmadan çizilmeli: yakından açık şerit ve koyu dişler çiziyordu');
const NEAR=0.05;let n=0;
for(const [d,i] of PDEF.map((d,i)=>[d,i]).filter(([d])=>d.player&&!d.bike)){
 const geo=vehGeo('p'+i,d).paint,A=hoodAnchor(geo);assert.ok(A&&A.F>0.3&&A.F<d.L/2&&A.y>0.6&&A.y<1.4,`${d.style}: kaput yeri bulunamadı (${JSON.stringify(A)})`);
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.updateMatrixWorld();
 const cy=Math.max(1.2,A.y+0.22),cz=-(A.F+0.1),cam=new THREE.PerspectiveCamera(70,16/9,NEAR,500);cam.position.set(0,cy,cz);cam.lookAt(0,1,cz-30);cam.updateMatrixWorld();
 const fwd=cam.getWorldDirection(new THREE.Vector3()),rc=new THREE.Raycaster();const bad=[];
 for(let sy=-0.98;sy<=-0.84;sy+=0.07)for(let sx=-0.5;sx<=0.5;sx+=0.125){rc.setFromCamera({x:sx,y:sy},cam);const h=rc.intersectObject(m)[0];
  if(!h){bad.push(`(${sx.toFixed(2)},${sy.toFixed(2)}) yol görünüyor`);continue}
  if(h.distance*rc.ray.direction.dot(fwd)<NEAR)bad.push(`(${sx.toFixed(2)},${sy.toFixed(2)}) yakın düzlemde kesiliyor`);
  if(h.face.normal.dot(rc.ray.direction)>0)bad.push(`(${sx.toFixed(2)},${sy.toFixed(2)}) kaputun içi görünüyor`)}
 assert.equal(bad.length,0,`${d.style}: kaput kamerasında ekranın altında kaput delik: ${bad.slice(0,4).join('; ')}`);n++}
assert.ok(n>=13,`yalnız ${n} araba denendi`);
console.log(`PASS kaput kamerası ${n} arabada kaputun arka kenarında, ekranın altında kaput kapalı yüzey (delik, kesilme, iç yüz yok)`);process.exit(0);
