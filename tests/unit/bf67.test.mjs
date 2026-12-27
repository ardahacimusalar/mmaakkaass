// BF-67 (mm v4.48'de bulundu, ilk adım v4.49): trafik arabasının gövdesi her renk için baştan kuruluyordu. v4.49 yalnız yuvarlatılmış şekli
// tip başına önbelleğe aldı; yeni bir renk yine bütün parçaları kurup ~2,5 ms harcıyordu (telefonda birkaç kat), sürüş sırasında kare kaçabiliyordu.
// 2. adım (27 Ara): tip başına bir kalıp; yeni renk yalnız boyalı köşelerin rengini yazar, konum/normal dizileri ortak.
// Bu test 9 tip × 12 rengin hepsinin eski yoldan kurulan arabayla birebir aynı olduğunu, dizilerin paylaşıldığını ve yeni rengin ucuz olduğunu dener.
import assert from 'node:assert/strict';import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const dir=new URL('../shots/',import.meta.url).pathname,root=dir+'../../';
const html=fs.readFileSync(root+'index.html','utf8').split('\n');
const s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('function makePlayerMesh'))-1;
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
assert.ok(body.includes('const NTPL=new Map()'),'trafik kalıbı (NTPL) yok');
fs.mkdirSync(dir+'.build',{recursive:true});fs.writeFileSync(dir+'.build/bf67.mjs',fs.readFileSync(dir+'mock.js','utf8')+body+'\nglobalThis.__H={NT,NCOL,npcGeo,npcBuild,NTPL,geoCache};\n}\n');
const ce=console.error;console.error=()=>{};await import(pathToFileURL(dir+'.build/bf67.mjs').href);console.error=ce;
const {NT,NCOL,npcGeo,npcBuild,NTPL,geoCache}=globalThis.__H;
const same=(x,y,m)=>{assert.equal(x.length,y.length,m+' uzunluk');for(let i=0;i<x.length;i++)if(x[i]!==y[i])assert.fail(m+' '+i+'. değer '+x[i]+' / '+y[i])};
const fresh=()=>{for(const k of [...geoCache.keys()])if(k[0]==='n')geoCache.delete(k);NTPL.clear()};

{fresh();let n=0;
 for(let ti=0;ti<NT.length;ti++)for(let ci=0;ci<NCOL.length;ci++){const g=npcGeo(ti,ci),f=npcBuild(NT[ti],NCOL[ci]);n++;
  assert.deepEqual(Object.keys(g).sort(),Object.keys(f).sort(),NT[ti].k+' '+ci+' alanlar');
  for(const k of Object.keys(f)){const a=g[k],b=f[k];if(b&&b.isBufferGeometry){assert.ok(a&&a.isBufferGeometry,k);
    assert.deepEqual(Object.keys(a.attributes).sort(),Object.keys(b.attributes).sort(),k);
    for(const at in b.attributes)same(a.attributes[at].array,b.attributes[at].array,NT[ti].k+' renk '+ci+' '+k+'.'+at);
    assert.equal(!!a.userData.sm,!!b.userData.sm,k+' yumuşatma işareti')}
   else assert.equal(JSON.stringify(a),JSON.stringify(b),NT[ti].k+' '+ci+' '+k)}}
 assert.equal(n,NT.length*NCOL.length);assert.ok([...NTPL.values()].every(Boolean),'her tipin kalıbı kurulmalı')}

{fresh();for(let ti=0;ti<NT.length;ti++){const a=npcGeo(ti,0),b=npcGeo(ti,1);
 assert.equal(a.body.attributes.position,b.body.attributes.position,NT[ti].k+' gövde konumu ortak olmalı');
 assert.notEqual(a.body.attributes.color,b.body.attributes.color,NT[ti].k+' renk dizisi ayrı olmalı')}}

{fresh();for(let ti=0;ti<NT.length;ti++)npcGeo(ti,0);
 const t0=performance.now();for(let ti=0;ti<NT.length;ti++)for(let ci=1;ci<NCOL.length;ci++)npcGeo(ti,ci);const paint=(performance.now()-t0)/(NT.length*(NCOL.length-1));
 const t1=performance.now();for(let ti=0;ti<NT.length;ti++)for(let ci=1;ci<4;ci++)npcBuild(NT[ti],NCOL[ci]);const full=(performance.now()-t1)/(NT.length*3);
 console.log(`BF-67: yeni renk ${paint.toFixed(2)} ms, tam kurulum ${full.toFixed(2)} ms`);assert.ok(paint<full*0.3,`yeni renk ${paint.toFixed(2)} ms, tam ${full.toFixed(2)} ms`)}
console.log('PASS BF-67: 9 tip × 12 renk eski yoldan kurulanla aynı; konum dizileri ortak; yeni renk ucuz');process.exit(0);
