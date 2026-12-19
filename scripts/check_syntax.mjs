// G1 sözdizimi kontrolü: index.html'deki en uzun <script type="module"> bloğunu (oyunun ana kodu)
// geçici bir .mjs dosyasına yazar ve `node --check` ile ayrıştırır. sw.js de kontrol edilir.
// Kullanım: node scripts/check_syntax.mjs [kök klasör]   (varsayılan: deponun kökü)
import fs from 'fs';
import os from 'os';
import path from 'path';
import {spawnSync} from 'child_process';
import {fileURLToPath} from 'url';

const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const blocks = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (!blocks.length) { console.error('FAIL G1: index.html içinde <script type="module"> bloğu bulunamadı'); process.exit(1); }
const main = blocks.reduce((a, b) => (b.length > a.length ? b : a));
const lineOf = html.slice(0, html.indexOf(main)).split('\n').length;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'makas-g1-'));
const out = path.join(tmp, 'main.mjs');
fs.writeFileSync(out, main);

let fail = 0;
const check = (file, label) => {
  const r = spawnSync(process.execPath, ['--check', file], {encoding: 'utf8'});
  if (r.status === 0) { console.log(`PASS G1: ${label}`); return; }
  fail++;
  console.error(`FAIL G1: ${label}\n${(r.stderr || r.stdout || '').trim()}`);
};
check(out, `index.html ana modül (${main.length} karakter, index.html satır ${lineOf}'den başlar; hata satırı + ${lineOf - 1} = index.html satırı)`);
const sw = path.join(root, 'sw.js');
if (fs.existsSync(sw)) check(sw, 'sw.js');
fs.rmSync(tmp, {recursive: true, force: true});
process.exit(fail ? 1 : 0);
