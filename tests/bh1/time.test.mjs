import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const tl=s.match(/ if\(\(state==='run'\|\|state==='crash'\)&&RUN\.lim&&!RUN\.done\)\{.*?return\}\}/)[0];
const dp=s.match(/const driftPts=.*?;\n/)[0], ap=s.match(/function addPts\(.*?\n/)[0], bk=s.match(/function bank\(\)\{.*?\n/)[0], rm=s.match(/const RMODE=\{[\s\S]*?lim:180\}\};/)[0];
const f=new Function(`${rm};let state='run';const RUN={m:'time',t:179.99,lim:180,done:false};const MAP={mul:1};const lvMul=1;const envMul=()=>1;const bkMul=()=>1;const pop=()=>{};let best=0;const store={set(){}};const acBank=()=>{};const achBank=()=>{};
const SC={total:1000,pend:200,combo:2,comboT:3,bestCombo:0,drift:800,driftOn:true};${dp};${ap};${bk};let shown=0;const fmt=String;let out='';const runOver=m=>{out=m};
function upd(dt){${tl}}shown=SC.total+SC.pend+driftPts();upd(0.05);return [shown,SC.total,out]`);
const [sh,tot,o]=f();console.log(sh===tot?'PASS':'FAIL','gösterilen',sh,'yazılan toplam',tot,o);process.exit(sh===tot?0:1)
