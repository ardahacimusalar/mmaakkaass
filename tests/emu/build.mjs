// index.html içindeki "@acc-core-begin" … "@acc-core-end" bölümünü (hesap ve puan kodu) olduğu gibi alır,
// tarayıcıya ait birkaç şeyi taklit eden head.mjs ile birleştirip game.mjs yazar.
import fs from 'fs';
const here=new URL('.',import.meta.url).pathname;
const html=fs.readFileSync(here+'../../index.html','utf8');
const m=html.match(/\/\/ @acc-core-begin[^\n]*\n([\s\S]*?)\/\/ @acc-core-end/);
if(!m)throw new Error('index.html: @acc-core işaretleri bulunamadı');
let core=m[1];
if(!core.includes('function fbLoad('))throw new Error('fbLoad bulunamadı');
core=core.replace('function fbLoad(','function fbLoad_orig(');
// fiyat tablosu (PRICE) çekirdeğin dışında, "@price-begin" … "@price-end" arasında; çekirdek onu kullanır
const pm=html.match(/\/\/ @price-begin[^\n]*\n([\s\S]*?)\/\/ @price-end/);
if(!pm)throw new Error('index.html: @price işaretleri bulunamadı');
fs.writeFileSync(here+'game.mjs',fs.readFileSync(here+'head.mjs','utf8')+'\n'+pm[1]+'\n'+core+'\n'+fs.readFileSync(here+'tail.mjs','utf8'));
console.log('game.mjs hazır, çekirdek kod',core.length,'karakter');
