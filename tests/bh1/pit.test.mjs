import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const tp=s.match(/function toPit\(reason\)\{[\s\S]*?\n\}/)[0];
let fail=0;
for(const [over,st,expOver,expState] of [[true,'crash',1,'menu'],[false,'crash',0,'run'],[false,'run',0,'run']]){
 const f=new Function(`let state='${st}';const RUN={over:${over},done:false,km:3.25};const SC={total:1234,pend:50};let ended=0;const car={y:9000};const PIT_SP=4000;let crashT=1,sig=0;
 const runOver=m=>{ended++;state='menu';globalThis.msg=m};const fmt=v=>String(v);const spawnAtPit=()=>{};const online={on:false};const manageTraffic=()=>{};const notify=()=>{};
 ${tp};toPit('Pite döndün');toPit('Pite döndün');return [ended,state,SC.pend]`);
 const [e,stt,pd]=f();const okk=e===expOver&&stt===expState;if(!okk)fail++;console.log(okk?'PASS':'FAIL',{over,st},'runOver çağrısı',e,'durum',stt,globalThis.msg||'');
}
process.exit(fail)
