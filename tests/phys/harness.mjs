// index.html içinden araç fiziğini (PS, stepCar) çekip node içinde çalıştırır. F=dosya ile başka bir sürüm verilebilir
// extracts the physics from index.html and runs straight-line launches
import fs from 'fs';
const file=process.env.F||new URL('../../index.html',import.meta.url);const s=fs.readFileSync(file,'utf8');
const L=s.split('\n');
const line=re=>{const i=L.findIndex(l=>re.test(l));if(i<0)throw new Error('missing '+re);return i};
const grab=(a,b)=>L.slice(a,b).join('\n');
let src='';
src+=grab(line(/^const TAU=/),line(/^const approach=/)+1)+'\n';
// PS ... isBike
const p0=line(/^const PS=\[/),p1=line(/^const DRV=/);
src+=grab(p0,p1+1)+'\n';
// torqueF ... end of stepCar (line before "// collision helpers")
src+=grab(line(/^function torqueF/),line(/^\/\/ collision helpers/))+'\n';
const pre='const window={};const ENV={grip:1};let MAP={};const rdx=()=>0,rx=()=>0,lc=()=>0;\n';
const mod=new Function(pre+src+'\nreturn {PS,newCar,stepCar,torqueF,ENV};')();
export default mod;
