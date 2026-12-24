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
// v4.30 (MM-5): yeni eklenen başarım adları gerçek listeden olmalı (sahte adla 10.000 puanlık ödül alınamaz). Kurallarda liste döngüyle gezilemediği için
// yeni adlar virgülle birleştirilip bu düzenli ifadeyle denetlenir
const reW=(()=>{const U=[...new Set(ids)];for(const x of U)if(!/^[a-z0-9_]+$/.test(x))throw new Error('beklenmeyen başarım kimliği: '+x);
 // Firebase'in düzenli ifade sınırı 4096 karakter: aynı sayı dizisini paylaşan önekler tek grupta (önek × sayı tam olarak listedeki adlardır, fazlası değil)
 const g=new Map();for(const x of U){const m=x.match(/^(.*?)(\d*)$/);if(!g.has(m[1]))g.set(m[1],[]);g.get(m[1]).push(m[2])}
 const by=new Map();for(const[p,ns]of g){const k=ns.join('|');if(!by.has(k))by.set(k,[]);by.get(k).push(p)}
 const parts=[...by].map(([k,ps])=>{const pp=ps.length>1?'('+ps.join('|')+')':ps[0],ns=k.split('|'),nn=ns.filter(Boolean);return nn.length?pp+'('+nn.join('|')+')'+(ns.includes('')?'?':''):pp});
 const r='^(('+parts.join('|')+')(,|$))*$';if(r.length>4000)throw new Error('başarım düzenli ifadesi çok uzun: '+r.length);
 const rx=new RegExp(r);if(!U.every(x=>rx.test(x))||U.join(',').length&&!rx.test(U.join(',')))throw new Error('düzenli ifade bir başarımı kaçırıyor');return r})(),reRe=/(function achRe\(\) \{ return ')[^']*(';\ \})/;
if(process.argv.includes('--write')){if(!re.test(rules)||!reRe.test(rules))throw new Error('achMax()/achRe() kurallarda yok');fs.writeFileSync(rp,rules.replace(re,`$1${want}$2`).replace(reRe,(m,a,b)=>a+reW+b));console.log('kurallara yazıldı: '+ids.length+' kimlik')}
else{const m=rules.match(re),r2=rules.match(reRe);const ok=m&&rules.match(/function achMax\(\) \{ return (\d+)/)[1]===want&&r2&&rules.match(/function achRe\(\) \{ return '([^']*)'/)[1]===reW;console.log((ok?'PASS':'FAIL')+' firestore.rules achMax() ve achRe() = gerçek başarım listesi ('+ids.length+' kimlik)');if(!ok)process.exit(1)}
process.exit(0);
