// BF-01: kaza paneli (v3.85) açıkken oyun duraklamıyordu: oyun süresi sayılıyor, zamana karşı modda süre akıyordu
import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const g=re=>{const m=s.match(re);if(!m)throw new Error('bulunamadı '+re);return m[0]};
const co=g(/function crashOpen\(\)\{[\s\S]*?\}\n(?=function crashPit)/),cp=g(/function crashPit\(\)\{.*\}\n/),lt=g(/function lbTick\(end\)\{[\s\S]*?store\.set\('lbst',LB\.st\)\}\n/),rg=g(/function resumeGame\(\)\{.*\}\n/);
let fail=0;const ok=(c,m)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',m)};
for(const on of [false,true]){
 const f=new Function(`let NOW=1;const performance={now:()=>NOW};let state='crash',paused=false,uiOpen=false;const online={on:${on}};
 const LB={runT:0,pz:0,st:{time:0,games:0},cnt:true,rd:10};const RUN={m:'classic',achN:0};const RMODE={classic:{}};const SC={total:5};let crashInfo={lost:0};const car={si:0};
 const els={};const $=id=>els[id]||(els[id]={textContent:'',focus(){}});const fmt=String;const isBike=()=>false;const accOn=()=>false;const achScan=()=>{};const achClaimable=()=>[];
 const store={set(){}};const pendAdd=()=>{};let shown='';const show=id=>{shown=id;uiOpen=true};const hideAll=()=>{shown='';uiOpen=false};
 const toPit=()=>{state='run'};const AU={burst(){}};const setTimeout=()=>{};
 ${lt}${rg}${co}${cp}
 LB.runT=NOW;NOW=20001;crashOpen();const pz=paused;NOW=80001;crashPit();NOW=90001;lbTick(true);return [pz,paused,LB.st.time,state,shown]`);
 const [pz,after,time,st,sh]=f();
 if(!on){ok(pz===true,'tek kişilik: kaza paneli açılınca oyun duruyor (zamana karşı süre akmıyor)');ok(Math.abs(time-30)<1e-6,'tek kişilik: paneldeki 60 sn oyun süresine sayılmıyor (sayılan '+time+' sn, beklenen 30)')}
 else{ok(pz===false,'online: kaza paneli oyunu durdurmuyor (online duraklatma yok)')}
 ok(after===false&&st==='run'&&sh==='',(on?'online':'tek kişilik')+': pitten devam edince oyun akıyor');
}
process.exit(fail)
