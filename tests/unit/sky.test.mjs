// v4.64: gökyüzü resimleri: dosyalar, oyundaki değerler, geçiş payları, yüklenemezse eski gökyüzü
import assert from 'node:assert/strict';import fs from 'node:fs';
const R=p=>new URL('../../'+p,import.meta.url),src=fs.readFileSync(R('index.html'),'utf8'),J=JSON.parse(fs.readFileSync(R('sky/sky.json'))),K=['gunduz','aksam','gece','kapali'],sw=fs.readFileSync(R('sw.js'),'utf8');
const size=b=>{let i=2;while(i<b.length){const m=b[i+1],l=b.readUInt16BE(i+2);if(m>=0xc0&&m<=0xc3)return[b.readUInt16BE(i+7),b.readUInt16BE(i+5)];i+=2+l}};
for(const k of K)for(const[e,w,h]of[['',2048,512],['-1k',1024,256]]){const b=fs.readFileSync(R('sky/'+k+e+'.jpg'));assert.deepEqual(size(b),[w,h],k+e);assert.ok(b.length<2e6)}
const EX=Function(sw.match(/const EXTRA=.*?;\n/s)[0]+'return EXTRA')();for(const k of K)assert.ok(EX.includes('./sky/'+k+'.jpg')&&EX.includes('./sky/'+k+'-1k.jpg'),'sw.js: '+k);
assert.ok(src.includes('new THREE.Vector4('+K.map(k=>J[k].M).join(',')+')'),'pm sky.json ile aynı');assert.ok(src.includes('hc:['+K.map(k=>'['+J[k].ufuk.join(',')+']').join(',')+']'),'hc sky.json ile aynı');
// oyundaki kodu sahte three ile çalıştır
const a=src.indexOf('const SKYP={'),z=src.indexOf('\nconst clouds=new THREE.Group()',a);assert.ok(a>0&&z>a);
class Color{constructor(r=0,g=0,b=0){this.r=r;this.g=g;this.b=b}copy(c){Object.assign(this,{r:c.r,g:c.g,b:c.b});return this}setRGB(r,g,b){return this.copy({r,g,b})}setHex(h){return this.setRGB((h>>16)/255,(h>>8&255)/255,(h&255)/255)}lerp(c,k){this.r+=(c.r-this.r)*k;this.g+=(c.g-this.g)*k;this.b+=(c.b-this.b)*k;return this}}
let fail=false;const req=[];class TextureLoader{load(u,ok,_,no){req.push(u);fail?no():ok({})}}
const clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mk=()=>{const w=[0,0,0,0],G={cfg:{pix:3},NIGHT:0,WX:{id:'clr',fog:null},MAP:{id:'oto'},clockT:60,scene:{fog:{color:new Color(.5,.6,.7)}},cloudMat:{opacity:1},stars:{material:{opacity:1}},w,
  skyU:{pt:{value:[]},pw:{value:{setComponent:(i,v)=>w[i]=v}},pg:{},pf:{},hor:{value:new Color()}}};
 return Object.assign(G,Function('G','THREE','clamp','smooth','isTouch','tmpC','tmpC2','dayParams','with(G){'+src.slice(a,z)+';return{SKYP,skyWant,skyPic}}')(G,{Color,TextureLoader,RepeatWrapping:1,LinearFilter:1},clamp,smooth,false,new Color(),new Color(),t=>({n:t>250?1:0})))};
{const g=mk();for(let n=0;n<=1;n+=.05)for(const q of[0,1]){const w=g.skyWant(n,q);assert.ok(Math.abs(w.reduce((a,b)=>a+b)-1)<1e-9&&w.every(v=>v>=-1e-9),'paylar toplamı 1')}
 assert.deepEqual(g.skyWant(0,0),[1,0,0,0]);assert.deepEqual(g.skyWant(1,0).map(Math.round),[0,0,1,0])}
{const g=mk();g.skyPic(1);assert.equal(req.length,0,'açılıştan önce resim istenmez');g.SKYP.on=true;for(let i=0;i<30;i++)g.skyPic(.1);assert.deepEqual(req,['./sky/gunduz.jpg'],'yalnız gereken resim');assert.ok(Math.abs(g.w[0]-1)<1e-9);
 const f=g.scene.fog.color;assert.ok(Math.abs(f.r-J.gunduz.ufuk[0])<1e-6,'sis ufuk rengine uyar');g.clockT=230;g.skyPic(.1);assert.ok(req.includes('./sky/gece.jpg'),'sıradaki resim önceden iner')}
for(const pix of[1,2]){req.length=0;const g=mk();g.SKYP.on=true;g.cfg.pix=pix;for(let i=0;i<30;i++)g.skyPic(.1);assert.equal(req.length,0,'Orta ve piksel resim yüklemez');assert.equal(g.w[0],0)}
{fail=true;req.length=0;const g=mk();g.SKYP.on=true;for(let i=0;i<30;i++)g.skyPic(.1);assert.deepEqual(g.w,[0,0,0,0],'inmezse eski gökyüzü');assert.equal(req.length,1,'başarısız resim her karede yeniden istenmez');assert.equal(g.scene.fog.color.r,.5)}
console.log('PASS: gökyüzü resimleri, geçiş payları, yükleme ve yedek');
