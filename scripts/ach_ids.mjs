// v4.21: başarım sayısı. index.html'deki ACH'den sayılır ve firestore.rules'taki achMax() ile aynı olmalı
// (MM-5: başarım/ödül listesi gerçek başarım sayısını aşamaz). node scripts/ach_ids.mjs --write kuralları günceller.
import fs from 'node:fs';
const root=new URL('../',import.meta.url).pathname,html=fs.readFileSync(root+'index.html','utf8');
import {pathToFileURL} from 'node:url';
const L=html.split('\n'),s0=L.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=L.findIndex(l=>l.startsWith('const playerGeo='));
const sd=root+'tests/shots/';fs.mkdirSync(sd+'.build',{recursive:true});
const body=L.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
fs.writeFileSync(sd+'.build/ach.mjs',fs.readFileSync(sd+'mock.js','utf8')+body+'\nglobalThis.__ACH=ACH;\n}\n');
const ce=console.error;console.error=()=>{};await import(pathToFileURL(sd+'.build/ach.mjs').href);console.error=ce;
const ACH=globalThis.__ACH;
export const ids=ACH.map(x=>x.id);
const rp=root+'firestore.rules',rules=fs.readFileSync(rp,'utf8'),re=/(function achMax\(\) \{ return )\d+(; \})/;
const want=String(new Set(ids).size);
if(process.argv.includes('--write')){if(!re.test(rules))throw new Error('achIds() kurallarda yok');fs.writeFileSync(rp,rules.replace(re,`$1${want}$2`));console.log('kurallara yazıldı: '+ids.length+' kimlik')}
else{const m=rules.match(re);const ok=m&&rules.match(/function achMax\(\) \{ return (\d+)/)[1]===want;console.log((ok?'PASS':'FAIL')+' firestore.rules achMax() = başarım sayısı ('+ids.length+' kimlik)');if(!ok)process.exit(1)}
process.exit(0);
