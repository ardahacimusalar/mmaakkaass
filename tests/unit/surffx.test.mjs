// v4.59: fBm dokusu tekrarlanabilir ve dikişsiz; parçacık havuzu sabit boyutlu ve fiziği yalnız okur
import fs from 'node:fs';import assert from 'node:assert/strict';
const h=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const cut=(a,b)=>{const i=h.indexOf(a);assert(i>=0,a);const j=h.indexOf(b,i);assert(j>i,b);return h.slice(i,j)};
let n=0;const ok=(c,m)=>{assert(c,m);n++};
const hash=new Function(h.match(/function hash\(n\)\{[^\n]*?\}/)[0]+';return hash')();
const fbm=new Function('hash',cut('function fbm(','// Yüzey dokusu:')+';return fbm')(hash);
const N=64,a=fbm(N,8,4,71),b=fbm(N,8,4,71),c=fbm(N,8,4,72);
ok(a.every((v,i)=>v===b[i]),'aynı tohum aynı desen');ok(a.some((v,i)=>v!==c[i]),'başka tohum başka desen');
ok(Math.min(...a)===0&&Math.max(...a)===1,'0-1 aralığı');
let inner=0,edge=0;for(let y=0;y<N;y++){edge=Math.max(edge,Math.abs(a[y*N]-a[y*N+N-1]),Math.abs(a[y]-a[(N-1)*N+y]));for(let x=1;x<N;x++)inner=Math.max(inner,Math.abs(a[y*N+x]-a[y*N+x-1]))}
ok(edge<=inner*1.2,'kenarda dikiş yok '+edge+' / '+inner);
ok(/SURF\.value=cfg\.pix===0\|\|cfg\.pix===3\?1:0/.test(h),'yalnız Yüksek ve Ultra');
ok(!/surfize\(roadMat|surfize\(paintMat/.test(h),'asfalt ve boya pürüzsüz kalır');

// parçacık havuzu
const src=cut('const FX=(()=>{','// v3.85: motosikletin ışık noktaları');
ok(!/Math\.random/.test(src),'trafiğin rastgele sırasına dokunmaz');
ok(!/\b(car|c|d|r)\.(vx|vy|w|a|x|y|spin|hb|absT)\s*[-+*]?=[^=]/.test(src),'fiziğe yazmaz');
class Attr{constructor(a){this.array=a}setUsage(){}}class Geo{setAttribute(){}setDrawRange(a,b){this.n=b}}
const make=(isTouch,pix)=>{const T={BufferGeometry:Geo,BufferAttribute:Attr,ShaderMaterial:class{constructor(o){Object.assign(this,o)}},UniformsUtils:{clone:x=>({...x})},UniformsLib:{fog:{}},Points:class{constructor(){this.visible=true}}};
 const g={cfg:{pix},WET:{value:0},car:{x:9,y:0,a:0,vx:0,vy:30,spin:1,hb:true,absT:0,in:{brk:0},spec:{len:4.6,wid:1.8,drv:'R'}},npcs:[],online:{on:false},PF:{eco:false}};
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t;
 g.FX=new Function('isTouch','THREE','surfTex','scene','tmpV2','clamp','lerp','cfg','WET','car','npcs','online','PF','rx','rdx','rLim','pitNear','ROADW','LBAR','MAP','NT','PS','state','NIGHT','DUSK','originY',src+';return FX')(isTouch,T,{},{add(){}},{},clamp,lerp,g.cfg,g.WET,g.car,g.npcs,g.online,g.PF,()=>0,()=>0,()=>17.5,()=>null,14.4,-1,{id:'oto'},[{heavy:0}],[],'run',0,0,0);return g};
for(const[touch,cap]of[[true,150],[false,600]]){const g=make(touch,3),before=JSON.stringify(g.car);g.FX.update(0.016,true);
 for(let i=0;i<400;i++){g.FX.sparks(1,1,1,1,0,0,30,60);g.FX.update(0.016,true)}
 ok(g.FX.max===cap&&g.FX.n()<=cap&&g.FX.n()>cap/3,'üst sınır '+cap+', canlı '+g.FX.n());ok(JSON.stringify(g.car)===before,'araç değişmedi');
 Object.assign(g.car,{spin:0,hb:false});for(let i=0;i<200;i++)g.FX.update(0.016,true);ok(g.FX.n()===0&&!g.FX.mesh.visible,'kayma bitince duman söner')}
for(const p of[1,2]){const g=make(false,p);for(let i=0;i<60;i++)g.FX.update(0.016,true);ok(g.FX.n()===0,'Orta ve pikselde yok')}
{const cnt=f=>{const g=make(false,3);let m=0;for(let i=0;i<f;i++)g.FX.update(1/f,true);return g.FX.n()},x=cnt(30),y=cnt(144);ok(Math.abs(x-y)<=Math.max(8,x*0.15),'yoğunluk kare hızından bağımsız '+x+' '+y)}
{const g=make(false,3);g.WET.value=1;for(let i=0;i<60;i++)g.FX.update(0.016,true);ok(g.FX.n()>5,'ıslakta su kalkar')}
console.log(n+' kontrol PASS');
