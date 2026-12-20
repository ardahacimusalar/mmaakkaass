// BF-02: tek kişilik koşuda pencere odağı gidince (Alt+Tab, bildirim perdesi, başka uygulama) oyun duraklamıyordu;
// tuşlar bırakıldığı için araba kontrolsüz akıyor, zamana karşı modda süre işliyordu
import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const m=s.match(/\/\/ @blur-pause-begin[\s\S]*?\/\/ @blur-pause-end/);
let fail=0;const ok=(c,t)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',t)};
ok(!!m,'odak kaybında duraklatma bloğu var');
if(m){
 for(const [st,on,ui,exp] of [['run',false,false,1],['run',true,false,0],['crash',false,false,0],['run',false,true,0],['menu',false,false,0],['ride',false,false,0]]){
  const L={};let n=0;const f=new Function('addEventListener','document','L',`let state='${st}',uiOpen=${ui};const online={on:${on}};let n=0;const openPause=()=>{n++};
${m[0]}
L.blur();return n`);
  const doc={hidden:true,addEventListener:(e,h)=>{L.vis=h}};
  const r=f((e,h)=>{L[e]=h},doc,L);ok(r===exp,`odak gidince ${st}${on?' online':''}${ui?' menü açık':''}: duraklatma ${r} (beklenen ${exp})`);
 }
}
process.exit(fail)
