// Direksiyon ölçümü (BF-39): her araçta istenen/gerçek dönüş oranı. node tests/phys/steer_measure.mjs [check|full]. fit/fit2 STG satırı önerir (/tmp/bfw'ye yazar)
import fs from 'fs';
const s=fs.readFileSync(process.env.F||new URL('../../index.html',import.meta.url),'utf8');const L=s.split('\n');
const line=re=>{const i=L.findIndex(l=>re.test(l));if(i<0)throw new Error('missing '+re);return i};const grab=(a,b)=>L.slice(a,b).join('\n');
let src=grab(line(/^const TAU=/),line(/^const approach=/)+1)+'\n'+grab(line(/^const PS=\[/),line(/^const DRV=/)+1)+'\n'+grab(line(/^function torqueF/),line(/^\/\/ collision helpers/))+'\n';
const M=new Function('const window={};const ENV={grip:1};let MAP={};const rdx=()=>0,rx=()=>0,lc=()=>0;\n'+src+'\nreturn {PS,newCar,stepCar,STG,tabL};')();
const {PS,newCar,stepCar,STG,tabL}=M;
const SP=[30,60,100,150,200,250,300];
// measure achieved/asked turn at a held speed, feed-forward only (lfs: no trim) or full (trim on)
function meas(i,kmh,n,lfs){const c=newCar(i);Object.assign(c.in,{thr:0.3,brk:0,kb:n,steerN:n,assist:true,tcs:true,esp:true,arc:false,sg:1,manual:false,lfs});
 const v=kmh/3.6;c.vx=0;c.vy=v;c.u=v;const h=1/240;let sw=0,sr=0,k=0;
 for(let t=0;t<4;t+=h){stepCar(c,h);const sp=Math.hypot(c.vx,c.vy);if(sp>0.1){c.vx*=v/sp;c.vy*=v/sp}if(t>2.5){sw+=Math.abs(c.w);sr+=Math.abs(c.rT);k++}}
 return sr>0?sw/sr:NaN}
const mode=process.argv[2]||'check';
if(mode==='check'){for(let i=0;i<PS.length;i++){const row=SP.map(k=>meas(i,k,0.5,true).toFixed(2));const rowT=SP.map(k=>meas(i,k,0.5,false).toFixed(2));console.log(String(i).padStart(2),PS[i].id.padEnd(8),'ff',row.join(' '),'| trim',rowT.join(' '))}}
if(mode==='fit'){const out={};for(let i=0;i<PS.length;i++){const row=SP.map(k=>tabL(STG[i]||STG[0],k));if(!STG[i])STG[i]=SP.map((k,j)=>[k,row[j]]);for(let it=0;it<4;it++){for(let j=0;j<SP.length;j++){const r=meas(i,SP[j],0.5,true);if(isFinite(r)&&r>0.2)STG[i][j][1]=STG[i][j][1]/r}}out[i]=STG[i].map(p=>+p[1].toFixed(2));console.log(String(i).padStart(2),PS[i].id.padEnd(8),JSON.stringify(out[i]))}fs.writeFileSync('/tmp/bfw/stg_fit.json',JSON.stringify(out))}
if(mode==='fit2'){const out={};for(let i=7;i<PS.length;i++){STG[i]=SP.map((k,j)=>[k,STG[0][j][1]]);for(let j=0;j<SP.length;j++){let r=meas(i,SP[j],0.5,true);if(!(r<1.0))continue;for(let it=0;it<5;it++){STG[i][j][1]*=1.08/r;r=meas(i,SP[j],0.5,true)}}out[i]=STG[i].map(p=>+p[1].toFixed(2));console.log(i,PS[i].id.padEnd(8),JSON.stringify(out[i]),'ff',SP.map(k=>meas(i,k,0.5,true).toFixed(2)).join(' '),'trim',SP.map(k=>meas(i,k,0.5,false).toFixed(2)).join(' '),'full',SP.map(k=>meas(i,k,1,false).toFixed(2)).join(' '))}fs.writeFileSync('/tmp/bfw/stg_fit.json',JSON.stringify(out))}
if(mode==='full'){for(const i of [9,12,14,8])console.log(i,PS[i].id.padEnd(8),'trim0.5',SP.map(k=>meas(i,k,0.5,false).toFixed(2)).join(' '),'full',SP.map(k=>meas(i,k,1,false).toFixed(2)).join(' '))}
