// BF-77 (v4.59, Arda: "fc5in iç kamerasında yolda giderken kaputun altından yol görünüyor"): iç kamerada torpidonun üstünden,
// ön camın dibinden kaputun arka kenarının altına bakılıyordu; altı açık motor bölmesinden yol görünüyordu (FC5'te ve öteki
// bütün arabalarda, ilk sürümden beri). Düzeltme: kaputun arka kenarının altına, kaput yüzeyinin hemen altında koyu bir panel.
// Test: sürücünün gözünden ileriye bir ışın yelpazesi. Hiçbir parçaya çarpmayan bir ışın kaputun bulunduğu yerde kaput yüzeyinin
// altına iniyorsa delik sayılır (kaputun üstünden yola bakan ışın delik değildir).
import assert from 'node:assert/strict';import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const dir=new URL('../shots/',import.meta.url).pathname,root=dir+'../../';
const src=fs.readFileSync(process.env.MM_SRC||root+'index.html','utf8'),html=src.split('\n');
const s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
fs.mkdirSync(dir+'.build',{recursive:true});
fs.writeFileSync(dir+'.build/cockpithood.mjs',fs.readFileSync(dir+'mock.js','utf8')+body+'\nglobalThis.__C={THREE,PDEF,vehGeo};\n}\n');
const ce=console.error;console.error=()=>{};await import(pathToFileURL(dir+'.build/cockpithood.mjs').href);console.error=ce;
const {THREE,PDEF,vehGeo}=globalThis.__C;
const i0=src.indexOf('function deckless('),i1=src.indexOf('\n',i0+1);let j=i0;for(let k=0;k<4;k++)j=src.indexOf('\n',j+1);
const deckless=Function('THREE',src.slice(i0,src.indexOf('\n//',i0))+';return deckless')(THREE);
const FS=new THREE.MeshBasicMaterial({side:THREE.FrontSide}),DS=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
let n=0;const rep=[];
for(const [d,i] of PDEF.map((d,i)=>[d,i]).filter(([d])=>d.player&&!d.bike)){
 const g=vehGeo('p'+i,d);if(!g.tubR||!g.eye)continue;
 const skin=new THREE.Mesh(deckless(g.paint,g.tubR),FS);
 const solid=[skin,...['apil','chrome','ext','matte','head','tail'].filter(k=>g[k]).map(k=>new THREE.Mesh(g[k],FS)),new THREE.Mesh(g.inner,DS)];
 for(const m of solid)m.updateMatrixWorld();
 const bb=new THREE.Box3().setFromBufferAttribute(skin.geometry.attributes.position),nose=-bb.min.z,F0=g.tubR.Ff1-0.05;
 const down=new THREE.Raycaster(),top=(x,F)=>{down.set(new THREE.Vector3(x,3,-F),new THREE.Vector3(0,-1,0));const h=down.intersectObject(skin,false)[0];return h?h.point.y:null};
 const eye=new THREE.Vector3(g.eye.x,g.eye.y,-g.eye.F),rc=new THREE.Raycaster();rc.near=0.04;let holes=0,first=null;
 for(let yaw=-26;yaw<=26;yaw+=2)for(let pit=-16;pit<=1;pit+=0.5){
  const a=yaw*Math.PI/180,b=pit*Math.PI/180,dir=new THREE.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b));
  rc.set(eye,dir);if(rc.intersectObjects(solid,false).length)continue;
  for(let F=F0;F<nose-0.25;F+=0.06){const t=(-F-eye.z)/dir.z;if(t<0)continue;const x=eye.x+dir.x*t,y=eye.y+dir.y*t;if(Math.abs(x)>0.65)continue;
   const s=top(x,F);if(s!==null&&y<s-0.03){holes++;first??=`sapma ${yaw}°, eğim ${pit}°: F ${F.toFixed(2)}'de ışın ${y.toFixed(2)} m, kaput ${s.toFixed(2)} m`;break}}}
 if(holes)rep.push(`${d.style}: ${holes} ışın kaputun altından yola bakıyor (${first})`);n++}
assert.ok(n>=9,`yalnız ${n} araba denendi`);
assert.equal(rep.length,0,'iç kamerada kaputun altından yol görünüyor:\n'+rep.join('\n'));
console.log(`PASS iç kamera ${n} arabada: kaputun altından yol görünmüyor`);process.exit(0);
