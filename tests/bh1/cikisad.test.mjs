// BF-12 (inceleme notu): çıkış satırı hiç giriş yapmamış misafirin "Misafir" adını da siliyordu, lobide "Oyuncu" görünüyordu.
// accUser'ın gerçek "if(!u){...}" satırını node'da çalıştırır.
import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let fail=0;const ok=(c,t)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',t)};
const m=s.match(/\n (if\(!u\)\{[^\n]*?accUI\(\);return\})\n/);
ok(!!m,'çıkış satırı bulundu');
if(m){const run=name=>{const cfg={name};let saved=0;new Function('u','cfg','saveCfg','accUI',m[1])(null,cfg,()=>saved++,()=>{});return{cfg,saved}};
 let r=run('Misafir');ok(r.cfg.name==='Misafir'&&r.saved===0,'misafirin adı açılışta değişmez');
 r=run('');ok(r.cfg.name==='','adı olmayan misafire dokunulmaz');
 r=run('Cevrim1');ok(r.cfg.name==='Misafir'&&r.saved===1,'çıkan hesabın adı Misafir olur')}
process.exit(fail)
