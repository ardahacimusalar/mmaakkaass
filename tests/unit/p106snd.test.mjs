// v4.32: 106'nın yeni sesi. Eski benzinli patlama (ppop) 130-160 Hz'den 55 Hz'e kayan saf bir sinüs gövdeydi: kulağa davul/tom gibi geliyordu (Arda: "davul mu çalıyo").
// Yeni patlama perdesiz: kayan sinüs yok, çatlama + pürüzlü orta bant + ikinci çatlama + çıtırtı; büyükte ateşleme notasında kısa testere dişi pürüz. Yankı yok.
// 106'nın motor sesi daha sert (drv, eg2, gf); diğer arabalar eski değerlerde kalır. Hard cut sesi değişmez (fiorpop/fiestapop testleri).
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');let n=0,bad=0;const ok=(c,m)=>{n++;if(c)console.log('PASS',m);else{bad++;console.log('FAIL',m)}};
const a=html.indexOf(' ppop(v,dl,f,big){'),b=html.indexOf('\n ckl(',a),pp=html.slice(a,b);
ok(a>0&&b>a,'ppop bulundu');
ok(!/'sine'/.test(pp)&&!/frequency\.(setValueAtTime|exponentialRampToValueAtTime)/.test(pp),'106 patlamasında kayan (perdeli) sinüs yok: davul/tom gövdesi kalktı');
ok(!/fx\(\)/.test(pp),'106 patlamasında yankı yok');
const SND=new Function('return '+html.slice(html.indexOf('const SND=')+10,html.indexOf('\n',html.indexOf('p106:{h:',html.indexOf('const SND=')))).replace(/;\s*$/,''))();
ok(SND.p106.drv>1.5&&SND.p106.eg2>5&&SND.p106.gf>1&&SND.p106.grit>1.05,'106 motor sesi daha sert ve pürüzlü');
ok(Object.entries(SND).every(([k,v])=>k==='p106'||(v.drv===undefined&&v.eg2===undefined&&v.gf===undefined)),'diğer arabalarda drv/eg2/gf yok, eski değerler');
ok(/this\.drive\(1\.5\)/.test(html)&&/this\.ef2\.gain\.value=5;/.test(html)&&/this\.drive\(p\.drv\|\|1\.5\);this\.ef2\.gain\.value=p\.eg2\|\|5;/.test(html)&&/ff\*3\*\(p\.gf\|\|1\)/.test(html),'araba değişince varsayılanlar (1.5, 5, 1) geri gelir');
// drive(): eğri ikinci kez atanmaz, yeni şekillendirici takılır
{const d=html.slice(html.indexOf(' drive(k){'),html.indexOf('\n wave(i){'));const AU=new Function('return {'+d.trim().replace(/,$/,'')+'}')();
 const log=[];const mk=()=>{const o={curve:null,disconnect:()=>log.push('dis'),connect:x=>log.push('con')};let c=null;Object.defineProperty(o,'curve',{get:()=>c,set:v=>{if(c)throw new Error('twice');c=v}});return o};
 AU.ac={createWaveShaper:mk};AU.sh=mk();AU.mx={connect:()=>log.push('mxcon'),disconnect:()=>log.push('mxdis')};AU.ef2={};
 let err=null;try{AU.drive(1.5);AU.drive(2.5);AU.drive(2.5);AU.drive(1.5)}catch(e){err=e}
 ok(!err&&log.filter(x=>x==='mxcon').length===2,'drive(): araba değişince eğri yeniden atanmaz, yeni şekillendirici takılır; aynı değerde bir şey yapılmaz')}
// PBK: benzinli daha sık, daha çok büyük patlama
{const P=new Function(html.slice(html.indexOf('const PBK='),html.indexOf('\n',html.indexOf('const PBK=')))+';return PBK')();ok(P.p.lam>=11&&P.p.big>0.12&&P.d.lam===5&&P.d.big===0.22,'106 patlamaları daha sık ve büyük; dizel kolu aynı')}
console.log(`${n-bad}/${n} geçti`);process.exit(bad?1:0);
