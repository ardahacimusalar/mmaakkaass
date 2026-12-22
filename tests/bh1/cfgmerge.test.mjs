// BF-13: admin panelinde "puan tavanı / şüpheli eşiği" kaydedilince config/game belgesi baştan yazılıyordu (merge yok);
// ad belgeleri doldurulduktan sonra konan config/game.unames bayrağı silinip oyun yavaş eski ad aramasına dönüyordu.
// Admin düğmesinin gerçek işleyicisini sahte bir Firestore ile çalıştırır.
import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let fail=0;const ok=(c,t)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',t)};
const m=s.match(/\$\('admCfgSave'\)\.addEventListener\('click',(async\(\)=>\{[\s\S]*?\}\)\;)\n/);
ok(!!m,'ayar kaydetme işleyicisi bulundu');
if(m){const db={'config/game':{maxRate:1000,flagRate:400,unames:true}};
 const F={doc:(_,p)=>p,setDoc:async(p,v,o)=>{db[p]=o&&o.merge?{...db[p],...v}:{...v}}};
 const els={admCfgR:{value:'1200'},admCfgF:{value:'500'}};
 const ACC={F,db:{},cfg:{maxRate:1000,flagRate:400,unames:true}};
 const h=new Function('ACC','$','notify','renderAdmin','fbErr','return '+m[1].replace(/\);$/,''))(ACC,id=>els[id],()=>{},()=>{},e=>String(e));
 await h();
 ok(db['config/game'].maxRate===1200&&db['config/game'].flagRate===500,'yeni tavan ve eşik yazıldı');
 ok(db['config/game'].unames===true,'config/game.unames bayrağı korunuyor');
 ok(ACC.cfg.unames===true,'oyundaki ayar da bayrağı koruyor')}
process.exit(fail)
