// v4.65: Arda: Fiorino'ya kalp kaplaması. Her renkten kalp gövdeye rastgele dağılır, Betül yazısı en üstte kalır, renk değişince yalnız alt boya değişir.
import fs from 'node:fs';import {pathToFileURL,fileURLToPath} from 'node:url';import {glbMeshes} from '../shots/glb.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url)),shots=root+'tests/shots/';let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const all=fs.readFileSync(root+'index.html','utf8'),html=all.split('\n'),s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
fs.mkdirSync(shots+'.build',{recursive:true});fs.writeFileSync(shots+'.build/fiokalp.mjs',fs.readFileSync(shots+'mock.js','utf8')+body+'\nglobalThis.__S={THREE,PDEF,vehGeo,FIO,fioPaint,fioCode,paintMat,p106Paint,civPaint,HEART_FS};\n}\n');
const ce=console.error;console.error=(...a)=>{if(!String(a[0]).includes('firebase'))ce(...a)};await import(pathToFileURL(shots+'.build/fiokalp.mjs').href);
const {THREE,PDEF,vehGeo,FIO,fioPaint,fioCode,paintMat,p106Paint,civPaint,HEART_FS}=globalThis.__S,N=glbMeshes(root+'models/fiorino.glb',THREE);
const i=PDEF.findIndex(d=>d.style==='fiorino'),d=PDEF[i],frac=g=>{const a=g&&g.attributes.hm;if(!a)return -1;let s=0;for(let k=0;k<a.count;k++)s+=a.getX(k);return s/a.count};
FIO.n=null;const old=vehGeo('k-eski',d);FIO.n=N;const g=vehGeo('k-yeni',d),cols=['#ffffff','#111111','#c8102e','#ffd200'],gs=cols.map(c=>vehGeo('k-'+c,{...d,col:c}));
ok(['paint','apil'].every(k=>frac(g[k])===1&&frac(g.far[k])===1),'Blender gövdesinde boyalı her yer kalp alır, uzak kopyada da');
ok(gs.every(q=>['paint','apil'].every(k=>frac(q[k])===1)),'beyaz, siyah, kırmızı ve sarıda aynı yerler kalp alır');
ok(['glass','chrome','matte','head','tail','tyre'].every(k=>!g[k].attributes.hm),'cam, krom, siyah plastik, far, stop ve lastik temiz');
{const f=frac(old.paint);ok(f>0.5&&f<1,`kod modelinde gövde rengi kalp alır, koyu tampon ve şeritler temiz (${(f*100).toFixed(0)}%)`)}
const others=PDEF.filter(q=>q.player&&q.style!=='fiorino').map((q,j)=>vehGeo('k-o'+j,q));ok(others.every(q=>!q.paint.attributes.hm),'öteki arabalarda kalp yok');
// desen arabanın kendi koordinatında, renkten bağımsız: gölgelendirici rengi yalnız alt boya olarak kullanır
ok(/fhC=vColor\.rgb/.test(all)&&!/fhLayer\([^)]*vColor/.test(HEART_FS),'kalp yerleri ve renkleri araç rengine bağlı değil');
ok(!/[^;{}\s]\s*\}/.test(HEART_FS.replace(/vec3\[10\]\([^;]*;/,'')),'kalp gölgelendiricisinde her satır ; ile bitiyor (eksik ; WebGL\'de boyayı görünmez yapar)');
ok((HEART_FS.match(/vec3\(\.?\d/g)||[]).length>=10,'en az 10 farklı kalp rengi');
const k=m=>m.customProgramCacheKey();ok(k(fioPaint).endsWith('H')&&k(fioCode).endsWith('H')&&!k(paintMat).endsWith('H')&&!k(p106Paint).endsWith('H')&&!k(civPaint).endsWith('H'),'kalp gölgelendiricisi yalnız Fiorino boyalarında');
{const sh={vertexShader:THREE.ShaderLib.phong.vertexShader,fragmentShader:THREE.ShaderLib.phong.fragmentShader,uniforms:{}};fioPaint.onBeforeCompile(sh);ok(sh.fragmentShader.includes('fhAll(')&&!sh.fragmentShader.includes('#include <color_fragment>')&&sh.vertexShader.includes('fhM=hm'),'boya gölgelendiricisine kalp katmanı ekleniyor');
 ok(sh.fragmentShader.includes('specularStrength*clamp('),'Fresnel cilası korunuyor')}
ok(/u\.fioC\?set\.fioC/.test(all)&&/set\.fio=set\.paint\.clone\(\)[^\n]*heartWrap\(p\)/.test(all),'Ultra ve Yüksek cilasında da kalpler var');
console.log(bad?`${bad} FAIL`:'hepsi geçti');process.exit(bad?1:0);
