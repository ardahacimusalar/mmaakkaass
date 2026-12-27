// BF-72: dokunmatik Ultra'da efektler (fx) yük altında ~8 sn'de bir açılıp kapanmasın.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const block=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
function device(){
 const cfg={pix:3},DET={},sun={shadow:{mapSize:{x:0,set(x){this.x=x}}}},renderer={shadowMap:{enabled:true},setPixelRatio(v){this.pr=v}};
 const code=block('const ULTMAX=','const blMat=')+block('function ultStep(','const ssY=')+'const innerWidth=896,innerHeight=414,PF={},SURF={};'+block('function highDpi(','function resize(){DET')+block('function resize(){DET','renderer.setSize(')+'}';
 const api=Function('isTouch','cfg','devicePixelRatio','DET','sun','renderer','dynS',
  code+';return {ult,ultStep,reset:typeof ultReset==="function"?ultReset:null}')(true,cfg,2,DET,sun,renderer,1);
 let flips=0,t=0;
 return {u:api.ult,reset:api.reset,get flips(){return flips},
  run(fpsFn,seconds){for(let i=0;i<seconds*8;i++){const f0=api.ult.fx;api.ultStep(fpsFn(api.ult,t),0.125);t+=0.125;if(api.ult.fx!==f0)flips++}}};
}
// 1) Efektleri kısmak kareyi kurtarıyor, açmak düşürüyor (iPhone 11 gibi sınırda bir telefon).
//    f33c9dc'de 2 dakikada 31 geçiş vardı. Şimdi geri dönüş denemeleri seyrekleşir: 2 dk'da en fazla 5, 10 dk'da en fazla 12.
{const d=device();d.run(u=>u.fx?60:40,120);
 assert.ok(d.flips<=5,`fx 2 dakikada ${d.flips} kez değişti (en fazla 5 olmalı)`);
 d.run(u=>u.fx?60:40,480);assert.ok(d.flips<=12,`fx 10 dakikada ${d.flips} kez değişti (en fazla 12 olmalı)`);
 assert.equal(d.u.s,1,'çözünürlük düşmemeli: önce efektler azalır');}
// 2) Gerçekten rahatlayan telefon efektlerini geri alır.
{const d=device();d.run(()=>40,5);assert.equal(d.u.fx,1);d.run(()=>60,40);
 assert.equal(d.u.fx,0,'yük geçince efektler geri gelmeli');assert.equal(d.u.s,1);}
// 3) Geri dönüş beklemesi katlanır ve 2 dakika sorunsuz geçince sıfırlanır.
{const d=device();d.run(u=>u.fx?60:40,60);assert.ok(d.u.P.fw>20,'tekrarlanan düşüşte bekleme artmalı');
 d.run(()=>60,170);assert.equal(d.u.fx,0);d.run(()=>40,3);assert.equal(d.u.fx,1);assert.equal(d.u.P.fw,20,'uzun sakin dönemden sonra bekleme 20 sn');}
// 4) Ultra yeniden seçilince keskin başlar (48/50 Hz tavanı korunur).
{const d=device();assert.ok(d.reset,'ultReset tanımlı olmalı');d.u.s=0.6;d.u.fx=1;d.u.bloom=false;d.u.cap=50;d.reset();
 assert.deepEqual([d.u.s,d.u.fx,d.u.bloom,d.u.cap],[1,0,true,50]);
 assert.ok(/v=>\{if\(\+v===3&&cfg\.pix!==3\)ultReset\(\);(if\([^{}]*\)\{[^{}]*\})?cfg\.pix=\+v;resize\(\)\}/.test(src),'kalite menüsü Ultra seçilince ultReset çağırmalı');}
// 5) Efektler azalınca çim Yüksek'ten kısa bitmesin.
assert.ok(src.includes('(cfg.pix===3?(ult.fx?240:400):240)'),'fx açıkken çim 240 m');
console.log('PASS BF-72 dokunmatik Ultra efektleri gidip gelmiyor, Ultra keskin yeniden başlıyor, çim mesafesi');
