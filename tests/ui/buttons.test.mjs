// Telefon butonları: index.html'i okuyup dokunmatik ekranda butonları bozan kalıpları arar (tarayıcı gerekmez).
// çalıştır: node tests/ui/buttons.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const S=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let n=0;const t=(name,f)=>{f();n++;console.log('PASS',name)};
const html=S.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<style[\s\S]*?<\/style>/g,'');
const css=[...S.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');

// 1) <label> içine konan buton: etiketin yazısına ya da butonlar arasındaki boşluğa dokunmak
//    etiketteki İLK butona tıklatır (telefonda gizli "Klavye"/"Otomatik" seçilir, direksiyon/vites kendiliğinden değişir)
t('label içinde buton yok (boşluğa dokununca ilk buton seçilmez)',()=>{
 const bad=[];const re=/<label\b[^>]*>([\s\S]*?)<\/label>/g;let m;
 while((m=re.exec(html)))if(/<button\b/.test(m[1]))bad.push(m[0].slice(0,80));
 assert.deepEqual(bad,[],'label içinde buton: '+bad.join(' | '))});

t('ayar seçicileri (Grafik, Direksiyon, Vites, Dokunmatik) yerinde ve etiket dışında',()=>{
 for(const id of['sPix','sSteer','sGbx','sTouch']){const i=html.indexOf('id="'+id+'"');assert.ok(i>0,id+' yok');
  const before=html.slice(0,i),lo=before.lastIndexOf('<label'),lc=before.lastIndexOf('</label>');assert.ok(lo<lc||lo<0,id+' bir label içinde')}});

// 2) :hover telefonda dokunuştan sonra takılı kalır (seçili sanılır, kart yukarıda kalır): yalnız fareli cihazda uygulanmalı
t('her :hover kuralı @media(hover:hover) içinde',()=>{
 const bad=[];let depth=0;const stack=[];let i=0,sel='';
 for(;i<css.length;i++){const c=css[i];
  if(c==='{'){const s=sel.trim();stack.push(s);if(/:hover/.test(s)&&!s.startsWith('@media')){const inHover=stack.slice(0,-1).some(x=>/^@media\s*\(hover:\s*hover\)/.test(x));const rm=stack.slice(0,-1).some(x=>/prefers-reduced-motion/.test(x));if(!inHover&&!rm)bad.push(s.slice(0,70))}sel=''}
  else if(c==='}'){stack.pop();sel=''}
  else if(c===';'&&!stack.length)sel='';else sel+=c}
 assert.deepEqual(bad,[],'korumasız hover: '+bad.join(' | '))});

// 3) Direksiyon seçici: telefonda klavye/mouse, bilgisayarda parmak/eğim kaydedilmez
const SW=S.match(/segWire\('sSteer',\(\)=>cfg\.steer,(v=>\{[^}]*\})\)/);
t('direksiyon: cihaza uymayan seçim yok sayılır',()=>{assert.ok(SW,'sSteer setter yok');
 for(const[touch,v,exp]of[[true,'kb','touch'],[true,'mouse','touch'],[true,'tilt','tilt'],[false,'touch','kb'],[false,'tilt','kb'],[false,'mouse','mouse']]){
  const ctx={isTouch:touch,cfg:{steer:touch?'touch':'kb'},reqTilt(){}};vm.runInNewContext('('+SW[1]+')('+JSON.stringify(v)+')',ctx);assert.equal(ctx.cfg.steer,exp,(touch?'telefon ':'pc ')+v)}});

// 4) oyun içi dokunmatik butonlar: her biri tek bir işe bağlı, işi kodda var, basılı tutulanlar topluca bırakılıyor
const TC=S.slice(S.indexOf('<div id="tc">'),S.indexOf('<div id="rot">'));
const TBS=[...TC.matchAll(/<button class="tb[^"]*"([^>]*)>/g)].map(m=>m[1]);
t('dokunmatik: her butonun tek bir görevi var (data-h / data-k / data-a)',()=>{assert.ok(TBS.length>=15,'buton az: '+TBS.length);
 for(const a of TBS){const k=['data-h','data-k','data-a'].filter(x=>a.includes(x+'='));assert.equal(k.length,1,a)}});
t('dokunmatik: her data-a işi pointerdown içinde karşılanıyor',()=>{
 const H=S.slice(S.indexOf("b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();AU.init();"));
 for(const a of TBS){const m=a.match(/data-a="([^"]+)"/);if(!m)continue;assert.ok(H.slice(0,1200).includes("a==='"+m[1]+"'"),'işlenmeyen: '+m[1])}});
t('dokunmatik: basılı tutulan her tuş parmak kalkınca bırakılıyor',()=>{
 const rel=S.match(/const relAll=\(\)=>\{[^\n]*/)[0];
 for(const a of TBS){const m=a.match(/data-h="([^"]+)"/);if(!m)continue;assert.ok(rel.includes("'"+m[1]+"'"),'relAll bırakmıyor: '+m[1])}});
t('dokunmatik: butonlar dokunuşu tarayıcıya bırakmıyor (touch-action:none) ve uzun basışta menü açılmıyor',()=>{
 assert.match(css,/#tc \.tb\{[^}]*touch-action:none/);assert.match(css,/body\.touch\{[^}]*-webkit-touch-callout:none/);
 assert.ok(S.includes("b.addEventListener('contextmenu',e=>e.preventDefault())"))});

// 5) yazısız buton olmasın (ekran okuyucu ve dokunma hedefi)
t('her butonun yazısı ya da aria-label\'ı var',()=>{const bad=[];for(const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)){const txt=m[2].replace(/<[^>]+>/g,'').trim();if(!txt&&!/aria-label=/.test(m[1])&&!/title=/.test(m[1]))bad.push(m[0].slice(0,60))}assert.deepEqual(bad,[])});

console.log(n+' test geçti');
