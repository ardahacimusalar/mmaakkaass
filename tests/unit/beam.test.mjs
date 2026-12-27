// v4.68: far ve güneş huzmesi. Tek çizim, sabit bellek, Orta/piksel/eko modda kapalı, kendi farı zayıf, siyah nokta üretmez.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const src=fs.readFileSync(fileURLToPath(new URL('../../index.html',import.meta.url)),'utf8').replace(/\r\n/g,'\n');let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const i=src.indexOf('const HZM='),code=src.slice(i,src.indexOf('\nconst flashQ=',i));ok(i>0,'huzme kodu yerinde');
class Attr{constructor(a,n){this.array=a;this.itemSize=n}setUsage(){return this}}
const THREE={InstancedBufferGeometry:class{constructor(){this.a={}}setAttribute(k,v){this.a[k]=v}setIndex(x){this.ix=x}},Float32BufferAttribute:Attr,InstancedBufferAttribute:Attr,ShaderMaterial:class{constructor(o){Object.assign(this,o)}},Mesh:class{constructor(g,m){this.geometry=g;this.material=m}}};
const make=(touch,cfg,PF,WX,night)=>Function('THREE','isTouch','cfg','PF','WX','NIGHT','scene',code+';return HZM')(THREE,touch,cfg,PF,WX,night,{add(){}});
const fill=(h,n)=>{h.start();for(let k=0;k<n;k++)h.add(k,1,2,0,0,-1,17,.09,1.5,.5,1,.9,.7);h.done()};
{const h=make(false,{pix:3},{},{id:'fog'},1);fill(h,500);ok(h.n()===160&&h.m.geometry.instanceCount===160&&h.m.visible,'bilgisayarda en çok 160 huzme, tek çizim');const p=make(true,{pix:0},{},{id:'rain'},1);fill(p,500);ok(p.n()===24,'telefonda en çok 24 huzme');fill(h,0);ok(!h.m.visible,'huzme yoksa çizilmez')}
{const k=(pix,w,n,eco)=>{const h=make(false,{pix},{eco},{id:w},n);h.start();return h.k};ok(k(1,'fog',1)===0&&k(2,'fog',1)===0&&k(0,'fog',1,true)===0,'Orta, piksel ve eko modda kapalı');ok(k(3,'fog',1)>k(3,'rain',1)&&k(3,'rain',1)>k(3,'clr',1)&&k(3,'clr',1)>0,'sis > yağmur > açık gece');ok(k(3,'clr',0)===0&&k(3,'fog',0)>0,'açık gündüzde yok, sisli gündüzde hafif')}
const m=/o\.me\?([\d.]+):([\d.]+)\)\*\(o\.fl/.exec(src);ok(m&&+m[1]<+m[2],'kendi farı trafikten zayıf');
ok(code.includes('min(vP.x*vP.x,1.)')&&code.includes('clamp(vP.y,0.,1.)')&&code.includes(',0.);}'),'kenar taşması sınırlı, saydamlık kanalına yazmaz');
ok(/function godRays\(\)\{if\(isTouch\|\|ult\.fx\|\|!ult\.dz\)return 0/.test(src),'güneş huzmesi yalnız masaüstü Ultra');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
