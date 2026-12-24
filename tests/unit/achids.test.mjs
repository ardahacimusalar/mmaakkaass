// v4.21 (MM-5): firestore.rules achIds() listesi index.html'deki başarımlarla aynı olmalı (yeni başarım eklenince: node scripts/ach_ids.mjs --write)
import {execFileSync} from 'node:child_process';
try{console.log(execFileSync('node',[new URL('../../scripts/ach_ids.mjs',import.meta.url).pathname],{encoding:'utf8'}).trim())}catch(e){console.log((e.stdout||'').trim()||'FAIL ach_ids');process.exit(1)}
