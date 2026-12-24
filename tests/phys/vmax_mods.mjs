// node tests/phys/vmax_mods.mjs [id ...] — her yükseltme bileşiminde (motor, şanzıman, lastik, hafifletme, ECU) ve +100 HP'li/siz son hız
// F=dosya ile başka bir index.html denenebilir. Çıktı: araç başına en yüksek son hız ve onu veren bileşim
import fs from 'fs';import M from './harness.mjs';
const s=fs.readFileSync(process.env.F||new URL('../../index.html',import.meta.url),'utf8');
const MODF=new Function('return '+s.match(/const MODF=(\{[^\n]*\});/)[1])();
const ms=s.match(/function modSpec\(i\)\{[\s\S]*?o\.modded=m;return o\}/)[0];const vd=s.match(/function vDialOf\(s\)\{[^\n]*\}/)[0];
const TAU=Math.PI*2;
const modSpec=new Function('PS','MODF','myMods','TAU',vd+';'+ms+';return modSpec')(M.PS,MODF,()=>cur,TAU);
let cur=[];
const {PS,newCar,stepCar}=M;
export function vmax(id,mods,boost,T=80){cur=mods;const i=PS.findIndex(p=>p.id===id);const sp=modSpec(i);const c=newCar(i);c.spec=sp;
 Object.assign(c.in,{thr:1,brk:0,steerN:0,assist:true,tcs:true,esp:true,arc:true,sg:1,boost:!!boost});const h=1/120;let t=0,mx=0;while(t<T){stepCar(c,h);t+=h;const k=Math.hypot(c.vx,c.vy)*3.6;if(k>mx)mx=k}return mx}
export function combos(){const out=[];for(const e of[[],['eng1'],['eng1','eng2'],['eng1','eng2','eng3']])for(const g of[[],['gbx1'],['gbx1','gbx2']])for(const t of[[],['tire1'],['tire1','tire2']])for(const w of[[],['wgt1'],['wgt1','wgt2'],['wgt1','wgt2','wgt3']])for(const u of[[],['ecu1']])out.push([...e,...g,...t,...w,...u]);return out}
export function best(id,T){let b={v:0};for(const m of combos())for(const bo of[0,1]){const v=vmax(id,m,bo,T);if(v>b.v)b={v,m,bo}}return b}
if(process.argv[1]&&process.argv[1].endsWith('vmax_mods.mjs')){const ids=process.argv.slice(2);for(const id of ids.length?ids:['fiesta','p106']){const t0=Date.now();const b=best(id);console.log(id,b.v.toFixed(1),'km/sa',b.m.join('+')||'stok',b.bo?'+100HP':'',((Date.now()-t0)/1000).toFixed(0)+'s')}}
