import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const tm=s.match(/const totMul=.*?;\n/)[0],ap=s.match(/function addPts\(.*?\n/)[0],rm=s.match(/const RMODE=\{[\s\S]*?lim:180\}\};/)[0];
let fail=0;for(const[m,mm,lv,env]of[['classic',1,1.25,2],['nocrash',2,1.5,1.5],['time',4,1,1],['test',2,1,2]]){
const f=new Function(`${rm};const RUN={m:'${m}'};const MAP={mul:${mm}};const lvMul=${lv};const envMul=()=>${env};const bkMul=()=>1;const pop=()=>{};const SC={pend:0,combo:0,comboT:0,bestCombo:0};${tm}${ap}addPts(1000,'x');return [totMul(),SC.pend/500]`);
const[a,b]=f();const okk=Math.abs(a-(b||1))<1e-9;if(!okk)fail++;console.log(okk?'PASS':'FAIL',m,'HUD çarpanı',a,'gerçek',b)}
process.exit(fail)
