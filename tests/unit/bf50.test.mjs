// BF-50 (v4.33): arkadaşın Fiesta'sının egzoz alevi senin ekranında da görünür. Uzak araba için alev şartı, kendi araban için olanla aynı olmalı.
import assert from 'node:assert/strict';import fs from 'node:fs';import M from '../phys/harness.mjs';const {PS}=M;
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const rm=html.match(/if\(!\((PS\[r\.c\]\.dsl[^{]*?)\)\)\{const pS=PS\[r\.c\]/),lm=html.match(/live&&!\((car\.spec\.dsl[^)]*?)\)\?flameUpd/);
assert.ok(rm&&lm,'alev şartları bulunamadı');
const remote=new Function('PS','r','return '+rm[1]),local=new Function('car','return '+lm[1]);let n=0;
PS.forEach((p,i)=>{if(p.bike)return;for(const ec of [0,1]){const a=remote(PS,{c:i,ec}),b=local({spec:{...p,ecu:ec}});assert.equal(a,b,`${p.id} ECU ${ec}: uzak ${a?'alevsiz':'alevli'}, kendi ekranında ${b?'alevsiz':'alevli'}`);n++}});
assert.equal(remote(PS,{c:PS.findIndex(p=>p.id==='fiesta'),ec:0}),false,'stok Fiesta arkadaşın ekranında da alev atmalı');
console.log(`bf50: ${n} araba/ECU durumunda uzak ve kendi alev şartı aynı`);process.exit(0)
