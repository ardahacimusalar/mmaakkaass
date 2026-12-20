import fs from 'fs';
// v3.85: klavyede Shift gaz vermez (sadece gazla birlikte +100), motosikletle puan %60 az
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let fail=0;const ok=(c,m)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',m)};
const thr=s.match(/thrK=live&&\(([^?]*)\)\?1:0/);
ok(thr&&!/Shift/.test(thr[1]),'gaz girdisinde Shift yok');
ok(thr&&/k\.TBoost/.test(thr[1]),'telefondaki +100 düğmesi gaz vermeye devam ediyor');
ok(/I\.boost=live&&!!\(k\.ShiftLeft\|\|k\.ShiftRight\|\|k\.TBoost/.test(s),'Shift hâlâ +100 beygir');
ok(/data-h="TBoost"/.test(s)&&!/class="tb drv bst" data-h="ShiftLeft"/.test(s),'dokunmatik düğme yeni kodu kullanıyor');
ok(/'ShiftRight','TBoost','TWly','KeyX'/.test(s),'dokunmatik bırakınca TBoost ve ÖN KALDIR (TWly) da bırakılıyor');
const m=s.match(/const BIKE_PTS=([\d.]+),bkMul=\(\)=>isBike\(car\.si\)\?BIKE_PTS:1;/);
ok(m&&+m[1]===0.4,'motosiklet puan çarpanı 0,4 (%60 az)');
ok(/envMul\(\)\*bkMul\(\)\);SC\.pend\+=v/.test(s),'makas puanları motosiklette azalıyor');
ok(/driftPts=.*envMul\(\)\*bkMul\(\)\):0;/.test(s),'drift puanı da azalıyor');
ok(/totMul=.*\*bkMul\(\);/.test(s)&&/gm!==1/.test(s),'HUD çarpanı motosiklette gösteriyor');
process.exit(fail)
