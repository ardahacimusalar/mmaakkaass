// G7 sürüm tutarlılığı: sürüm (build) numarası üç yerde aynı olmalı:
//   index.html  -> <script>window.MAKAS_BUILD='202612200120'</script>
//   sw.js       -> const V='mmaakkaass-202612200120';   (Makas'ta önek farklı olabilir)
//   ver.json    -> {"v": "202612200120"}
// Kullanım: node scripts/check_build.mjs [kök klasör]
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const errs = [];
const found = {};

const html = read('index.html');
const hm = [...html.matchAll(/window\.MAKAS_BUILD\s*=\s*['"]([^'"]+)['"]/g)];
if (hm.length !== 1) errs.push(`index.html: window.MAKAS_BUILD tam bir kez olmalı, ${hm.length} kez bulundu`);
if (hm.length) found['index.html MAKAS_BUILD'] = hm[0][1];

const sw = read('sw.js');
const sm = sw.match(/const\s+V\s*=\s*['"][A-Za-z0-9_.]+-([^'"]+)['"]/);
if (!sm) errs.push("sw.js: const V='<önek>-<build>' bulunamadı");
else found['sw.js V'] = sm[1];

let vj;
try { vj = JSON.parse(read('ver.json')); } catch (e) { errs.push('ver.json okunamadı/JSON değil: ' + e.message); }
if (vj) { if (typeof vj.v !== 'string' || !vj.v) errs.push('ver.json: "v" alanı boş ya da metin değil'); else found['ver.json v'] = vj.v; }

for (const [k, v] of Object.entries(found)) {
  console.log(`${k.padEnd(22)} ${v}`);
  if (!/^\d{12}$/.test(v)) errs.push(`${k}: "${v}" beklenen YYYYAAGGSSDD (12 rakam) biçiminde değil`);
}
const vals = new Set(Object.values(found));
if (Object.keys(found).length === 3 && vals.size !== 1) errs.push('sürüm numaraları farklı: ' + JSON.stringify(found));

if (errs.length) { for (const e of errs) console.error('FAIL G7: ' + e); process.exit(1); }
console.log(`PASS G7: üç yerde aynı sürüm ${[...vals][0]}`);
