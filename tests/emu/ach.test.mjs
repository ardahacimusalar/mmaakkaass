import fs from 'node:fs';
// v3.85: başarım ödülleri (10.000 puan). Oyunun acClaim fonksiyonu (@acc-core) ve doğrudan yazımlar kurallara karşı denenir.
import * as G from './game.mjs';
import {ok,pw,raw,setF,waitP,reset,done} from './common.mjs';
await reset();
await G.fbLoad();const F=G.F(),A=G.ACC;
const err=async f=>{try{await f();return null}catch(e){return e.code||String(e)}};
const denied=c=>!!c&&String(c).includes('permission');
const me=()=>F.doc(A.db,'players',A.user.uid);
const p1=pw();await G.accSignUp('basarim1',p1);await waitP(()=>A.p);const U=A.user.uid;
const set=async o=>{await setF('players/'+U,o);await waitP(()=>A.p&&Object.keys(o).every(k=>JSON.stringify(A.p[k])===JSON.stringify(o[k])))};
await set({points:5000,time:0});

// 1. ödül alma
let r=await G.acClaim('first'),p=await raw('players/'+U);
ok('acClaim: başarım ve ödülü birlikte yazılır (+10.000)',r==='ok'&&p.points===15000&&p.ach.includes('first')&&p.achR.includes('first'),r+' '+p.points);
ok('Ödül kazanılan puanı (earned) değiştirmez, liderlik puanına (best/wpts) yazmaz',p.earned===0&&p.best===0&&!p.wpts,JSON.stringify({e:p.earned,b:p.best,w:p.wpts}));
await waitP(()=>A.p&&(A.p.achR||[]).includes('first'));
r=await G.acClaim('first');p=await raw('players/'+U);ok('Aynı ödül ikinci kez alınamaz (istemci)',r==='had'&&p.points===15000,r+' '+p.points);
let c=await err(()=>F.updateDoc(me(),{achR:['first','first'],points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Kurallar: aynı ödül iki kez yazılamaz',denied(c),c);

// 2. kurallara aykırı doğrudan yazımlar
c=await err(()=>F.updateDoc(me(),{achR:F.arrayUnion('mt5'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Kazanılmamış başarımın ödülü alınamaz',denied(c),c);
c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5'),achR:F.arrayUnion('mt5'),points:F.increment(20000),lastAt:F.serverTimestamp()}));ok('Bir ödülle 20.000 puan yazılamaz',denied(c),c);
c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5'),achR:F.arrayUnion('mt5'),lastAt:F.serverTimestamp()}));ok('Ödül puansız da yazılamaz (tam 10.000 olmalı)',denied(c),c);
c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5'),achR:F.arrayUnion('mt5'),points:F.increment(10000),earned:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Ödül kazanılan puana (earned) eklenemez',denied(c),c);
c=await err(()=>F.updateDoc(me(),{achR:[],points:F.increment(-10000),lastAt:F.serverTimestamp()}));ok('Alınan ödül listeden silinemez',denied(c),c);
c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5','mt10'),achR:F.arrayUnion('mt5','mt10'),points:F.increment(20000),lastAt:F.serverTimestamp()}));p=await raw('players/'+U);
ok('Aynı anda iki ödül: iki kez 10.000',!c&&p.points===35000&&p.achR.length===3,c||p.points);

// 2b. v4.21 (MM-5): başarım listesi gerçek başarım sayısını (achMax) aşamaz; gerçek başarım hâlâ yazılıp ödülü alınır
{const p0=(await raw('players/'+U)).points;c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('km100'),achR:F.arrayUnion('km100'),points:F.increment(10000),lastAt:F.serverTimestamp()}));const p1=(await raw('players/'+U)).points;
 ok('Gerçek başarım (km100) yazılıp ödülü alınır',!c&&p1===p0+10000,c||(p0+'→'+p1))}
{const mx=+fs.readFileSync(new URL('../../firestore.rules',import.meta.url),'utf8').match(/function achMax\(\) \{ return (\d+)/)[1];const fake=Array.from({length:mx},(_,i)=>'u'+i);await setF('players/'+U,{ach:fake,achR:[]});
 c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('uydurma1'),achR:F.arrayUnion('uydurma1'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok(`Kurallar: ${mx} başarımdan fazlası yazılamaz, sahte adla sınır aşılamaz`,denied(c),c)}
// 2c. v4.30 (MM-5): sahte başarım adıyla ödül alınamaz; gerçek adlar (tek tek ya da Tümünü topla ile) yine alınır
{await setF('players/'+U,{ach:['first'],achR:['first'],time:100000,points:0});
 c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('uydurma1'),achR:F.arrayUnion('uydurma1'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Kurallar: sahte başarım adıyla ödül alınamaz',denied(c),c);
 c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5','uydurma2'),achR:F.arrayUnion('mt5','uydurma2'),points:F.increment(20000),lastAt:F.serverTimestamp()}));ok('Kurallar: gerçek adın yanına sahte ad eklenemez',denied(c),c);
 c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5x'),achR:F.arrayUnion('mt5x'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Kurallar: gerçek adın benzeriyle (mt5x) ödül alınamaz',denied(c),c);
 c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5,km100'),achR:F.arrayUnion('mt5,km100'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Kurallar: virgüllü tek adla iki ödül taklit edilemez',denied(c),c);
 const p0=(await raw('players/'+U)).points;c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('mt5','km100','mc_fiesta_10'),achR:F.arrayUnion('mt5','km100','mc_fiesta_10'),points:F.increment(30000),lastAt:F.serverTimestamp()}));
 const q=await raw('players/'+U);ok('Gerçek adlar birlikte alınır (3 ödül)',!c&&q.points===p0+30000,c||q.points);
 await setF('players/'+U,{ach:['first','eski_sahte'],achR:['first'],time:100000,points:0});
 c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('km100'),achR:F.arrayUnion('km100'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Eski kayıtta kalmış tanınmayan ad yeni gerçek ödülü engellemez',!c,c);
 c=await err(()=>F.updateDoc(me(),{achR:F.arrayUnion('eski_sahte'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Eski kayıttaki sahte adın ödülü alınamaz',denied(c),c)}
// 3. oyun süresi sınırı: ilk 20 serbest, sonra her 30 sn oyun süresine 1
const ids=Array.from({length:20},(_,i)=>'t'+i);
await set({ach:ids,achR:ids,time:0,points:0});
let e=null;try{await G.acClaim('first')}catch(x){e=x.code}ok('acClaim: 20 ödülden sonra oyun süresi yoksa "ach-cap" der, yazmaz',e==='ach-cap'&&(await raw('players/'+U)).points===0,String(e));
c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('first'),achR:F.arrayUnion('first'),points:F.increment(10000),lastAt:F.serverTimestamp()}));ok('Kurallar: süre sınırını aşan ödül reddedilir',denied(c),c);
await set({time:30});
r=await G.acClaim('first');p=await raw('players/'+U);ok('30 sn oyun süresiyle 21. ödül alınır',r==='ok'&&p.points===10000&&p.achR.length===21,r+' '+p.points);
await waitP(()=>A.p&&(A.p.achR||[]).length===21);
e=null;try{await G.acClaim('mt5')}catch(x){e=x.code}ok('22. ödül için yine 30 sn daha gerekir',e==='ach-cap',String(e));

// 3b. v3.85 toplu ödül (Tümünü topla): tek yazma, süre sınırına kadar alır, fazlasını bırakır
// v4.30: kurallar yalnız gerçek başarım adlarının ödülünü kabul eder, burada gerçek adlar kullanılır
const ids2=['mt5','mt10','mt25','mt50','mt100','mt250','mt500','mt750','mt1000','mt1500'];
await set({ach:[...ids2,'v100','v110'],achR:[],time:0,points:0});
let n=await G.acClaimAll([...ids2,'v100','v110']);p=await raw('players/'+U);
ok('acClaimAll: 12 ödül tek yazmayla (+120.000)',n===12&&p.points===120000&&p.achR.length===12,n+' '+p.points);
await waitP(()=>A.p&&(A.p.achR||[]).length===12);
c=await err(()=>F.updateDoc(me(),{achR:F.arrayUnion('zz1','zz2'),ach:F.arrayUnion('zz1','zz2'),points:F.increment(30000),lastAt:F.serverTimestamp()}));ok('Kurallar: toplu yazmada puan ödül sayısıyla birebir olmalı (2 ödül 30.000 olamaz)',denied(c),c);
const ids3=['kt1','kt5','kt10','kt25','kt50','kt75','kt100','kt150','kt200','kt300','kt400','kt500','kt750','kt1000','kt1500'];await set({ach:[...ids2,'v100','v110',...ids3],time:0});
n=await G.acClaimAll(ids3);p=await raw('players/'+U);
ok('acClaimAll: süre sınırında durur (20. ödüle kadar 8 tane alır)',n===8&&p.points===200000&&p.achR.length===20,n+' '+p.points);
await waitP(()=>A.p&&(A.p.achR||[]).length===20);
e=null;try{await G.acClaimAll(ids3)}catch(x){e=x.code}ok('acClaimAll: sınır dolunca "ach-cap" der, yazmaz',e==='ach-cap'&&(await raw('players/'+U)).points===200000,String(e));
c=await err(()=>F.updateDoc(me(),{achR:F.arrayUnion('kt400','kt500'),points:F.increment(20000),lastAt:F.serverTimestamp()}));ok('Kurallar: toplu yazmada da süre sınırı aşılamaz',denied(c),c);

// 4. sayaçlar (achC)
c=await err(()=>F.updateDoc(me(),{achC:{mkT:12,kmT:3.5,'mc_supra':4},lastAt:F.serverTimestamp()}));ok('Sayaçlar hesaba yazılır',!c,c);
c=await err(()=>F.updateDoc(me(),{achC:'x',lastAt:F.serverTimestamp()}));ok('Sayaç alanı harita olmalı',denied(c),c);
const big={};for(let i=0;i<200;i++)big['k'+i]=i;c=await err(()=>F.updateDoc(me(),{achC:big,lastAt:F.serverTimestamp()}));ok('Sayaç sayısı sınırlı (en çok 150)',denied(c),c);

// 5. eski sürümün başarım yazımı hâlâ çalışır (v3.84 istemcisi: sadece ach)
c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('surv10'),lastAt:F.serverTimestamp()}));ok('Eski sürüm başarım yazımı kabul edilir',!c,c);
// 5b. büyük listelerle (500 başarım, 480 ödül) kural işlem sınırına takılmadan çalışır
const big1=Array.from({length:520},(_,i)=>i===500?'mt2000':'b'+i),big2=big1.slice(0,480);
await set({ach:big1,achR:big2,time:200000,points:0,cars:['egea']});
r=await G.acClaim('mt2000');p=await raw('players/'+U);ok('500 başarım, 480 ödülle yeni ödül alınır',r==='ok'&&p.points===10000&&p.achR.length===481,r+' '+p.points);
await waitP(()=>A.p&&(A.p.achR||[]).length===481);
c=await err(()=>F.updateDoc(me(),{achC:{mkT:99},lastAt:F.serverTimestamp()}));ok('Büyük listelerle sayaç yazımı çalışır',!c,c);
await set({points:200000});
c=await err(()=>F.updateDoc(me(),{mods:F.arrayUnion('egea:tire1'),lastMod:'egea:tire1',points:F.increment(-105000),lastAt:F.serverTimestamp()}));ok('Büyük listelerle modifiye satın alma çalışır',!c,c);
// koşu açıp kapatma (oyunun acOpen/acCheckpoint kodu)
G.LB.runT=performance.now();await G.acOpen(true);await waitP(()=>A.run);G.pendAdd(500,3,1);await new Promise(r=>setTimeout(r,4500));
const st=await G.acCheckpoint(false);p=await raw('players/'+U);ok('Büyük listelerle koşu kapanışı puanı yazar',st==='ok'&&p.points===95000+500,st+' '+p.points);
G.LB.runT=0;
// 6. yasaklı hesap ödül alamaz
await set({ban:true});c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('km100'),achR:F.arrayUnion('km100'),points:F.increment(10000),lastAt:F.serverTimestamp(),time:600}));ok('Yasaklı hesap ödül alamaz',denied(c),c);
await G.accSignOut();
done();
