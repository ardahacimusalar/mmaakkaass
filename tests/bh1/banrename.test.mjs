// BF-07: yasaklı oyuncuda "Adı değiştir" düğmesi görünüyordu; basınca "Bu eski hesap yasaklı, eşleştirilemez" (yanlış metin) çıkıyordu.
// accUI'nin giriş yapmış oyuncu kutusundaki gerçek şablonu çalıştırır
import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let fail=0;const ok=(c,t)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',t)};
const m=s.match(/function accUI\(\)\{[\s\S]*?else\{box\.innerHTML=(`[\s\S]*?`);/);
ok(!!m,'accUI oyuncu kutusu şablonu bulundu');
if(m){const tpl=new Function('p','ACC','esc','fmt','hasPw','isLegacy','return '+m[1]);
 const run=ban=>tpl({name:'Ali',points:1,best:1,ban},{admin:false,user:{}},x=>String(x),x=>String(x),()=>false,()=>true);
 ok(run(false).includes('id="accRn"'),'yasaksız oyuncuda "Adı değiştir" düğmesi var');
 ok(!run(true).includes('id="accRn"'),'yasaklı oyuncuda "Adı değiştir" düğmesi yok');
 ok(/if\(\$\('accRn'\)\)\$\('accRn'\)\.onclick/.test(s),'düğme yokken onclick bağlanmaya çalışılmaz (hata vermez)')}
process.exit(fail)
