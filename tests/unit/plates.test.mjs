// node tests/unit/plates.test.mjs — oyuncu araçlarının plakalarını index.html'deki model tanımlarından okur.
import fs from 'node:fs';import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const plateOf=st=>{const m=html.match(new RegExp(`\\{player:1,style:'${st}'[^\\n]*?plate:'([^']*)'`));if(!m)throw new Error(st+' modeli bulunamadı');return m[1]};
let n=0;const ok=(name,f)=>{f();n++;console.log('PASS',name)};
ok("Fiorino plakası 54 GB 997",()=>assert.equal(plateOf('fiorino'),'54 GB 997'));
ok("Civic plakası değişmedi (38 AAH 198)",()=>assert.equal(plateOf('civic'),'38 AAH 198'));
ok("Toros plakası değişmedi (50 UH 017)",()=>assert.equal(plateOf('toros'),'50 UH 017'));
console.log(n+' test geçti');
