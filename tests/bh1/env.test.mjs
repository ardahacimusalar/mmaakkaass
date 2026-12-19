import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const wxs=s.match(/const WXS=\{.*?\};/)[0], em=s.match(/const envMul=.*?;/)[0];
const f=new Function('NIGHTv','mi','wi',`${wxs};const MAPS={col:{id:'col'},oto:{id:'oto'},kar:{id:'kar'}};let NIGHT=NIGHTv;const MAP=MAPS[mi];const WX=wi==='fog'&&MAP.id==='col'?WXS.dust:WXS[wi]||WXS.clr;${em.replace(/,mulTxt.*$/,';')}return envMul()`);
const cases=[['oto','clr',0,1],['oto','rain',0,1.5],['oto','fog',0,2],['col','fog',0,2],['kar','fog',0,2],['oto','clr',1,1.5],['col','fog',1,2],['col','rain',1,1.5]];
let fail=0;for(const[m,w,n,exp]of cases){const v=f(n,m,w);console.log((v===exp?'PASS':'FAIL'),m,w,'night='+n,v);if(v!==exp)fail++}
process.exit(fail)
