// v4.22: yükseltmeli Fiesta hiçbir bileşimde (motor, şanzıman, lastik, hafifletme, ECU, +100 HP) 106'nın en yüksek son hızını geçmez
import assert from 'node:assert/strict';import {best,vmax} from '../phys/vmax_mods.mjs';
const full=['eng1','eng2','eng3','gbx1','gbx2','tire1','tire2','wgt1','wgt2','wgt3','ecu1'];
const p106=Math.max(vmax('p106',full,1),vmax('p106',full,0),vmax('p106',[],0),vmax('p106',[],1));
const f=best('fiesta');
assert.ok(f.v<p106-2,`Fiesta ${f.v.toFixed(1)} (${f.m.join('+')} ${f.bo?'+100HP':''}) >= 106 ${p106.toFixed(1)}`);
console.log(`PASS Fiesta en çok ${f.v.toFixed(1)} km/sa, 106 en çok ${p106.toFixed(1)} km/sa (288 bileşim × +100 HP'li/siz)`);
// v4.24 (Arda: "Fiesta yavaşlasın"): stok Fiesta stok 106'dan yavaş, +100 HP'de de; yükseltmeler son hızı hiç düşürmez, şanzıman yükseltmeleri artırır
{const fs=vmax('fiesta',[],0),fb=vmax('fiesta',[],1),ps=vmax('p106',[],0),pb=vmax('p106',[],1);
 assert.ok(fs<ps-2,`stok Fiesta ${fs.toFixed(1)} >= stok 106 ${ps.toFixed(1)}`);assert.ok(fb<pb-2,`+100 HP Fiesta ${fb.toFixed(1)} >= +100 HP 106 ${pb.toFixed(1)}`);
 const st=[[],['eng1'],['eng1','eng2'],['eng1','eng2','eng3'],['eng1','eng2','eng3','gbx1'],['eng1','eng2','eng3','gbx1','gbx2']].map(m=>vmax('fiesta',m,0));
 for(let i=1;i<st.length;i++)assert.ok(st[i]>=st[i-1]-0.3,`yükseltme ${i} son hızı düşürdü: ${st.map(v=>v.toFixed(1))}`);
 assert.ok(st[4]>st[3]+5&&st[5]>st[4]+5,`şanzıman yükseltmeleri son hızı artırmalı: ${st.map(v=>v.toFixed(1))}`);
 console.log(`PASS stok Fiesta ${fs.toFixed(1)} / +100 HP ${fb.toFixed(1)} < 106 ${ps.toFixed(1)} / ${pb.toFixed(1)}; adımlar ${st.map(v=>v.toFixed(1)).join(' → ')}`)}
