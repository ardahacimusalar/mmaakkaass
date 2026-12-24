// v4.22: yükseltmeli Fiesta hiçbir bileşimde (motor, şanzıman, lastik, hafifletme, ECU, +100 HP) 106'nın en yüksek son hızını geçmez
import assert from 'node:assert/strict';import {best,vmax} from '../phys/vmax_mods.mjs';
const full=['eng1','eng2','eng3','gbx1','gbx2','tire1','tire2','wgt1','wgt2','wgt3','ecu1'];
const p106=Math.max(vmax('p106',full,1),vmax('p106',full,0),vmax('p106',[],0),vmax('p106',[],1));
const f=best('fiesta');
assert.ok(f.v<p106-2,`Fiesta ${f.v.toFixed(1)} (${f.m.join('+')} ${f.bo?'+100HP':''}) >= 106 ${p106.toFixed(1)}`);
console.log(`PASS Fiesta en çok ${f.v.toFixed(1)} km/sa, 106 en çok ${p106.toFixed(1)} km/sa (288 bileşim × +100 HP'li/siz)`);
