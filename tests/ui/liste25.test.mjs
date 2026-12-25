// Bug listesi 25 Ara (Makas görevi): listede açık kalan küçük maddeler. Eski kodda düşer.
// çalıştır: node tests/ui/liste25.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const S=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let n=0;const t=(name,f)=>{f();n++;console.log('PASS',name)};
const grab=(re,what)=>{const m=S.match(re);assert.ok(m,what+' bulunamadı');return m};

// 1) telefonda online menü/sohbet açıkken araba yolda gidiyor: kare sınırı sürüş hızında kalmalı
t('online menüde kare hızı sürüşteki gibi, tek kişilik duraklatmada 30',()=>{
 const m=grab(/const act=(\(state==='run'[^;]*?);\s*\/\*|const act=(\(state==='run'[^;]*?);if\(!frameGate/,'act');const ex=m[1]||m[2];
 const f=c=>vm.runInNewContext(ex,c);
 assert.equal(f({state:'run',paused:false,uiOpen:true,online:{on:true}}),true,'online menü açık');
 assert.equal(f({state:'ride',paused:false,uiOpen:true,online:{on:true}}),true,'yolcu, menü açık');
 assert.equal(f({state:'run',paused:true,uiOpen:true,online:{on:false}}),false,'tek kişilik duraklatma');
 assert.equal(f({state:'run',paused:false,uiOpen:false,online:{on:false}}),true,'tek kişilik sürüş');
 assert.equal(f({state:'menu',paused:false,uiOpen:true,online:{on:true}}),false,'ana menü')});

// 2) menü/sohbet açıkken CapsLock dörtlüleri açıp kapatmamalı
t('CapsLock yalnız sürerken ve menü kapalıyken dörtlü',()=>{
 const m=grab(/if\(c==='CapsLock'\)\{(if\([^{]*\)\{hazard=!hazard;AU\.tick\(true\)\})return\}/,'CapsLock keydown');
 const run=c=>{const ctx={hazard:false,AU:{tick(){}},...c};vm.runInNewContext(m[1],ctx);return ctx.hazard};
 assert.equal(run({state:'run',uiOpen:false}),true);assert.equal(run({state:'run',uiOpen:true}),false,'menü açık');assert.equal(run({state:'menu',uiOpen:false}),false);
 const k=grab(/if\(e\.code==='CapsLock'&&isMac&&([^{]*)\)\{hazard/,'Mac keyup');
 assert.ok(/uiOpen/.test(k[1])&&/INPUT/.test(k[1]),'Mac keyup menü ya da yazı kutusunu denetlemiyor')});

// 3) menüde Esc açık paneli Geri ile kapatır
t('menüde Esc görünür Geri düğmesine basar',()=>{
 const m=grab(/if\(state!=='run'&&state!=='crash'\)\{(if\(c==='Escape'\)[\s\S]*?)return\}/,'menü Esc');
 let clicked='';const mk=(tx,vis)=>({textContent:tx,offsetParent:vis?{}:null,click(){clicked=tx}});
 const ctx={c:'Escape',closeSettings(){clicked='settings'},$:()=>({classList:{contains:()=>true}}),document:{querySelectorAll:()=>[mk('Başla',true),mk('Geri',false),mk(' Geri ',true)]}};
 vm.runInNewContext(m[1],ctx);assert.equal(clicked,' Geri ');
 clicked='';ctx.$=()=>({classList:{contains:()=>false}});vm.runInNewContext(m[1],ctx);assert.equal(clicked,'settings','Ayarlar önce kapanır')});

// 4) Tab tablosu her karede baştan kurulmaz
t('Tab tablosu saniyede ~8 kez kurulur',()=>{
 const m=grab(/\$\('board'\)\.classList\.toggle\('hide',!tabOn\);(if\(tabOn[^;]*\{[^}]*renderBoard\(\)\}frame\.bo=tabOn;)/,'board');
 let k=0;const frame={};const ctx={frame,renderBoard(){k++},tabOn:true,t:0};
 for(let i=0;i<120;i++){ctx.t=i*1000/60;vm.runInNewContext(m[1],ctx)}
 assert.ok(k>=12&&k<=18,'2 sn\'de '+k+' kez');
 ctx.tabOn=false;vm.runInNewContext(m[1],ctx);ctx.tabOn=true;const k0=k;vm.runInNewContext(m[1],ctx);assert.equal(k,k0+1,'yeniden açınca hemen kurulur')});

// 5) sohbet: yukarı kaydırılmışsa yeni olay en alta atmaz
t('sohbet kaydırması korunur',()=>{const i=S.indexOf('function renderChat(){');const body=S.slice(i,S.indexOf('function sendChat',i));
 assert.ok(/if\(!keep\)lg\.scrollTop=lg\.scrollHeight/.test(body),'her olayda en alta atıyor');assert.ok(/addEventListener\('scroll'/.test(S.slice(i,i+3000)),'kaydırma dinlenmiyor')});

// 6) yazılar
t('WebGL uyarısı her tarayıcıya uyar',()=>{assert.ok(!/Chrome ayarlarında/.test(S));assert.ok(/Tarayıcının ayarlarında donanım hızlandırmayı/.test(S))});
t('online yoğunluk yazısı doğru kuralı ve odanın haritasını söyler',()=>{const i=S.indexOf('function densTxt(){');const b=S.slice(i,i+700);
 assert.ok(!/yolda ilk olan oyuncu/.test(b),'eski yanlış kural');assert.ok(/online\.rm\[0\]/.test(b),'odanın haritası kullanılmıyor')});
console.log(n+' test geçti');
