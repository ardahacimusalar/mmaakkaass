import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const dp=s.match(/const driftPts=.*?;\n/)[0], ap=s.match(/function addPts\(.*?\n/)[0], rm=s.match(/const RMODE=\{[\s\S]*?lim:180\}\};/)[0];
let fail=0;
for(const [mode,mapmul,lv,env,combo,drift] of [['classic',1,1,1,0,1000],['classic',2,1.25,1.5,5,333],['nocrash',4,1.5,2,30,5000],['test',1,1,1,2,900],['classic',1,1,1,3,30]]){
 const f=new Function(`${rm};const RUN={m:'${mode}'};const MAP={mul:${mapmul}};const lvMul=${lv};const envMul=()=>${env};const bkMul=()=>1;const pop=()=>{};
 const SC={pend:0,combo:${combo},comboT:0,bestCombo:0,drift:${drift},driftOn:true};${dp};${ap};
 const shown=driftPts();const before=SC.pend;SC.driftOn=false;if(SC.drift>40)addPts(SC.drift/1,'DRIFT','#ffd84a');return [shown,SC.pend-before]`);
 const [a,b]=f();const okk=a===b;if(!okk)fail++;console.log(okk?'PASS':'FAIL',mode,'gösterilen',a,'eklenen',b);
}
process.exit(fail)
