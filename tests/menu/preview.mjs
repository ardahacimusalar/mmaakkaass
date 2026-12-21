// node tests/menu/preview.mjs  →  tests/menu/out/menu.html
// MENÜ GÖRÜNÜM ÖNİZLEMESİ: index.html'in kendi <style> bloğu ve menü ekranlarının (ana menü, garaj, duraklatma, ayarlar)
// HTML'i, oyun betiği olmadan tek sayfaya alınır. WebGL'siz bir tarayıcıda da menünün nasıl göründüğü kontrol edilebilir.
// Araba kartları ve hesap kutusu örnek içerikle doldurulur (oyun bunları betikle doldurur).
import fs from 'node:fs';
const dir=new URL('.',import.meta.url).pathname,html=fs.readFileSync(dir+'../../index.html','utf8');
const style=html.match(/<style>[\s\S]*?<\/style>/)[0],fonts=(html.match(/<link href="https:\/\/fonts\.googleapis[^>]*>/)||[''])[0];
const block=id=>{const i=html.indexOf(`<div id="${id}" class="ov`);if(i<0)throw new Error(id+' yok');let d=0,j=i;
 const re=/<\/?div\b[^>]*>/g;re.lastIndex=i;let m;while((m=re.exec(html))){d+=m[0][1]==='/'?-1:1;if(!d){j=m.index+m[0].length;break}}
 return html.slice(i,j).replace(' class="ov hide"',' class="ov" style="position:relative;inset:auto;min-height:100vh"')};
const car=(n,on,lock)=>`<button class="carc${on?' on':''}${lock?' lock':''}"><canvas width="220" height="90" style="height:90px"></canvas><b>${n}</b><span>165 HP · 0-100 8,4 sn</span>${lock?'<span class="lk">1.000.000 PUAN</span>':''}</button>`;
let body=['home','garage','pause','settings'].map(block).join('\n');
body=body.replace('<div class="cars" id="cars"></div>',`<div class="cars" id="cars">${car('Honda Civic FC5',1)}${car('Fiat Egea')}${car('Renault Toros')}${car('Hyundai i20',0,1)}</div>`)
 .replace(/<span class="mut">Hesap sistemi yükleniyor…<\/span>/,'<span>Hoş geldin <b>Arda</b> · <span class="pts">1.250.000 puan</span></span><span class="row" style="margin:0"><button>Adı değiştir</button><button>Çıkış</button></span>')
 .replace('<span class="mut" id="bestTxt"></span>','<span class="mut" id="bestTxt">Rekorun: 48.210</span>')
 .replace('<div class="seg" id="rmode"><button data-v="classic">','<div class="seg" id="rmode"><button data-v="classic" class="on">')
 .replace('<button data-v="oto">','<button data-v="oto" class="on">').replace('<button data-v="rnd">','<button data-v="rnd" class="on">').replace('<button data-v="1">','<button data-v="1" class="on">').replace('<button data-v="auto">','<button data-v="auto" class="on">').replace('<button data-v="kb" class="dOnly">','<button data-v="kb" class="dOnly on">');
const page=`<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${fonts}${style}<style>html,body{overflow:auto!important;height:auto}.ov{overflow:visible}</style></head><body>${body}</body></html>`;
fs.mkdirSync(dir+'out',{recursive:true});fs.writeFileSync(dir+'out/menu.html',page);console.log('PASS menü önizlemesi: tests/menu/out/menu.html ('+page.length+' bayt)');
