// node tests/unit/plates.test.mjs — oyuncu araçlarının plakalarını index.html'deki model tanımlarından okur.
import fs from 'node:fs';import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const plateOf=st=>{const m=html.match(new RegExp(`\\{player:1,style:'${st}'[^\\n]*?plate:'([^']*)'`));if(!m)throw new Error(st+' modeli bulunamadı');return m[1]};
let n=0;const ok=(name,f)=>{f();n++;console.log('PASS',name)};
ok("Fiorino plakası 54 GB 997",()=>assert.equal(plateOf('fiorino'),'54 GB 997'));
ok("Civic plakası değişmedi (38 AAH 198)",()=>assert.equal(plateOf('civic'),'38 AAH 198'));
ok("Toros plakası değişmedi (50 UH 017)",()=>assert.equal(plateOf('toros'),'50 UH 017'));
ok("i20 plakası 54 FRK 558, beyaz",()=>{assert.equal(plateOf('i20'),'54 FRK 558');assert.match(html,/\{player:1,style:'i20'[^\n]*col:'#f2f3f1'/)});
ok("i20 arkasında plakanın altında 'Furkan Çavuşlu'",()=>{assert.match(html,/scriptSticker\(\['Furkan Çavuşlu'\]/);assert.match(html,/style==='i20'\)\{[^\n]*\n[^\n]*placeStick\(g,surf,0\.84-[^\n]*'furkan'\)/)});
ok("i20 garajda Doğan ile Fiorino arasında (sıralama)",()=>{const r=id=>{const m=html.match(new RegExp(`\\{id:'${id}'[^\\n]*`))[0];const k=m.match(/rank:(\d+)/),h=m.match(/hp:(\d+)/);return k?+k[1]:+h[1]};
 const d=r('sahin'),i=r('i20'),f=r('fiorino');assert.ok(d<=i&&i<f,`${d} ${i} ${f}`);assert.ok(html.indexOf("{id:'sahin'")<html.indexOf("{id:'i20'"))});
ok("i20 dükkânda ve kurallarda satılık",()=>{assert.match(html,/SHOP=\[[^\]]*'i20'/);assert.match(fs.readFileSync(new URL('../../firestore.rules',import.meta.url),'utf8'),/shopCars\(\)[^\n]*'i20'/)});
console.log(n+' test geçti');
