import fs from 'fs';
// v3.85: trafik yoğunluğu puan çarpanıyla (harita x trafik seviyesi) kademeli artmalı
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const td=s.match(/const TRF_D=.*?;\n/)[0],tf=s.match(/function trafFor\(m\)\{[\s\S]*?\n return\{[^\n]*\}\}\n/)[0];
const trafFor=new Function(`const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));${td}${tf}return trafFor`)();
let fail=0;const ok=(c,m)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',m)};
const combos=[];for(const mm of[1,2,4])for(const lv of[1,1.25,1.5])combos.push(mm*lv);combos.sort((a,b)=>a-b);
const rows=combos.map(m=>{const t=trafFor(m),eff=t.d/(1+t.th*(0.7+0.9*0.67));return{m,d:t.d,th:t.th,free:t.free,eff}});
for(const r of rows)console.log(`  x${r.m}: ${r.d.toFixed(1)} araç/km/şerit, 300 km/sa'te ${r.eff.toFixed(1)}, açık şerit ${r.free}`);
for(let i=1;i<rows.length;i++){const a=rows[i-1],b=rows[i];if(a.m===b.m)continue;ok(b.d>a.d&&b.eff>a.eff,`x${b.m} trafiği x${a.m}'den yoğun (${b.eff.toFixed(1)} > ${a.eff.toFixed(1)})`)}
ok(rows.at(-1).eff>=2.5*rows[0].eff,`x6 hızlıyken x1'in en az 2,5 katı (${(rows.at(-1).eff/rows[0].eff).toFixed(2)})`);
ok(trafFor(6).free===1&&trafFor(1).free===2,'x3 ve üstünde hızlıyken tek şerit boşluk, altında iki');
ok(trafFor(6).d*0.9*4<=170&&/npcs.length>170/.test(s),'x6 kalabalığı araç sınırının (170) içinde');
const old={1:6,1.25:13,1.5:23,2:13,2.5:23,3:31,4:23,5:31,6:40};for(const m of combos)ok(trafFor(m).d>=old[m],`x${m} eski yoğunluktan az değil (${trafFor(m).d} >= ${old[m]})`);
ok(/const P=LV\[dens\],gm0=1000\/TRF\.d/.test(s)&&/TRF=trafFor\(MAP\.mul\*lvMul\)/.test(s),'manageTraffic yeni tabloyu kullanıyor ve koşu başında kuruluyor');
ok(/dens=clamp\(pr\.dn\|0,0,LV\.length-1\)/.test(s),'online misafir haritanın yoğun seviyesini 2\'ye kırpmıyor');
process.exit(fail)
