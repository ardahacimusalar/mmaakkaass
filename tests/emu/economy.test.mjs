// Kalite planı P2 (F2/F3): %30 indirimli fiyatlar, tek fiyat tablosu (PRICE), kurallarla aynı fiyat, koleksiyon başarımları.
// Araba ve modifiye satın alma burada oyundaki acBuy/modBuy'un yazdığı alanların aynısıyla yazılır (bu iki fonksiyon @acc-core dışında);
// harita/hava satın alma oyunun kendi unlBuy fonksiyonuyla yapılır.
// STATIC=1 ile sadece emülatörsüz kontroller (fiyat tablosu ve kural dosyası karşılaştırması) çalışır.
import fs from 'fs';
import * as G from './game.mjs';
import {R,ok,pw,raw,setF,waitP,reset,done,verifyMail} from './common.mjs';
const here=new URL('.',import.meta.url).pathname;
const html=fs.readFileSync(here+'../../index.html','utf8'),rules=fs.readFileSync(here+'../../firestore.rules','utf8');

// --- 0. Emülatörsüz: fiyatlar hedef değerlerde, kurallar oyunla aynı fiyatı kullanıyor
const P=G.PRICE;
ok('Fiyat tablosu: araba 700.000, harita 700.000, hava 70.000',P.car===700000&&P.map===700000&&P.wx===70000,JSON.stringify({car:P.car,map:P.map,wx:P.wx}));
const want={eng1:140000,eng2:280000,eng3:560000,tire1:105000,tire2:210000,brk1:105000,wgt1:210000,ecu1:70000,ecu2:70000,gbx1:140000,gbx2:280000,brk0:70000,wgt2:280000,wgt3:420000};
ok('Fiyat tablosu: modifiyeler %30 indirimli',JSON.stringify(P.mod)===JSON.stringify(want),JSON.stringify(P.mod));
ok('Oyun sabitleri tablodan gelir (CAR_PRICE, UNL)',G.CAR_PRICE===P.car&&G.UNL.col.price===P.map&&G.UNL.kar.price===P.map&&['w_clr','w_rain','w_fog'].every(k=>G.UNL[k].price===P.wx));
const mp=rules.match(/function modP\(\) \{ return (\{[^}]*\}); \}/);
const rmod=mp?JSON.parse(mp[1].replace(/'/g,'"')):null;
ok('Kurallar modP() = oyundaki modifiye fiyatları',!!rmod&&JSON.stringify(rmod)===JSON.stringify(P.mod),mp&&mp[1]);
const sp=rules.match(/function spent_\(\) \{([\s\S]*?)\}/),sb=sp?sp[1]:'';
const num=re=>{const m=sb.match(re);return m?Number(m[1]):NaN};
ok('Kurallar spent_(): araba fiyatı aynı',num(/(\d+) \* bought\(\)/)===P.car,sb.trim());
ok('v3.89: FC5 (civic) 200.000.000 puan, diğer arabalar tablo fiyatı',P.carX&&P.carX.civic===200000000&&G.carPrice('civic')===200000000&&G.carPrice('egea')===P.car&&G.carPrice('i20')===P.car,JSON.stringify(P.carX));
ok('Kurallar spent_(): Civic farkı + araba fiyatı = 200.000.000',num(/newCar\('civic'\) \? (\d+)/)+P.car===P.carX.civic,sb.trim());
ok('Kurallar spent_(): harita fiyatları aynı',num(/newU\('col'\) \? (\d+)/)===P.map&&num(/newU\('kar'\) \? (\d+)/)===P.map);
ok('Kurallar spent_(): hava fiyatları aynı',['w_clr','w_rain','w_fog'].every(k=>num(new RegExp("newU\\('"+k+"'\\) \\? (\\d+)"))===P.wx));
const ac=html.match(/const ACH=\(\(\)=>\{([\s\S]*?)return A\}\)\(\);/);
ok('v3.85/v4.21: başarımlar kimlik listesiyle değil sayı sınırıyla (gerçek başarım sayısı) denetlenir, ödül kuralı var',!/achIds\(\)/.test(rules)&&/nA\(\)\.size\(\) <= achMax\(\)/.test(rules)&&/function achReward\(\) \{ return 10000; \}/.test(rules));
ok('Eski 12 başarımın kimlikleri oyunda duruyor',!!ac&&['first','mk50','drift10','km100','night25','coll','coll2','coll3','coll4','moto','rain50','surv10'].every(x=>ac[1].includes("add('"+x+"'")));
ok('Oyunda gömülü eski fiyat metni kalmadı',!/1\.000\.000 puan|100\.000 puan/.test(html));
if(process.env.STATIC){done()}

// --- Emülatörlü kısım
await reset();
await G.fbLoad();const F=G.F(),A=G.ACC;
globalThis.syncAll=()=>{};// unlBuy ilk basışta arayüzü yeniler; testte gerek yok
const err=async f=>{try{await f();return null}catch(e){return e.code||String(e)}};
const denied=c=>!!c&&String(c).includes('permission');
const me=()=>F.doc(A.db,'players',A.user.uid);
const setPts=async n=>{await setF('players/'+A.user.uid,{points:n});await waitP(()=>A.p&&A.p.points===n)};
// oyundaki acBuy / modBuy ile aynı yazımlar
const buyCar=(id,price)=>err(()=>F.updateDoc(me(),{cars:F.arrayUnion(id),points:F.increment(-price),lastAt:F.serverTimestamp()}));
const buyMod=(car,k,price)=>err(()=>F.updateDoc(me(),{mods:F.arrayUnion(car+':'+k),lastMod:car+':'+k,points:F.increment(-price),lastAt:F.serverTimestamp()}));
const buyUnl=(id,price)=>err(()=>F.updateDoc(me(),{unl:F.arrayUnion(id),points:F.increment(-price),lastAt:F.serverTimestamp()}));
const pts=async()=>(await raw('players/'+A.user.uid)).points;

const p1=pw();await G.accSignUp('ekonomi1',p1);await waitP(()=>A.p);const U=A.user.uid;
// 22 Aralık: araba almak için e-posta doğrulanmış olmalı (verify.test.mjs ayrıca dener)
await verifyMail(U);await A.user.reload();await A.user.getIdToken(true);

// --- 1. Araba
await setPts(2000000);
let c=await buyCar('sahin',P.car);ok('Sıra kuralı aynen: Egea olmadan Şahin alınamaz',denied(c),c);
await setPts(P.car);
c=await buyCar('egea',P.car);let p=await raw('players/'+U);
ok('Araba yeni fiyatla (700.000) alınır',!c&&p.points===0&&p.cars.includes('egea'),c||p.points);
await setPts(1000000);
c=await buyCar('sahin',1000000);ok('Eski fiyatla (1.000.000) fazla düşme reddedilir',denied(c)&&await pts()===1000000,c);
c=await buyCar('sahin',500000);ok('Eksik düşme reddedilir',denied(c)&&await pts()===1000000,c);
c=await buyCar('sahin',P.car);p=await raw('players/'+U);
ok('Şahin yeni fiyatla alınır, kalan bakiye doğru',!c&&p.points===300000&&p.cars.includes('sahin'),c||p.points);
c=await buyCar('civic',P.car);ok('Yetersiz bakiyeyle araba alınamaz',denied(c)&&await pts()===300000,c);
await setPts(P.car*2);
c=await err(()=>F.updateDoc(me(),{cars:F.arrayUnion('fiorino','i20'),points:F.increment(-P.car*2),lastAt:F.serverTimestamp()}));
ok('Aynı istekte iki araba: iki kez fiyat',!c&&await pts()===0,c);
await setPts(P.carX.civic);
c=await buyCar('civic',P.car);ok('v3.89: FC5 normal araba fiyatıyla (700.000) alınamaz',denied(c)&&await pts()===P.carX.civic,c);
c=await buyCar('civic',P.carX.civic-1);ok('v3.89: FC5 bir puan eksik düşmeyle alınamaz',denied(c)&&await pts()===P.carX.civic,c);
c=await buyCar('civic',P.carX.civic);p=await raw('players/'+U);
ok('v3.89: FC5 200.000.000 puanla alınır',!c&&p.points===0&&p.cars.includes('civic'),c||p.points);

// --- 2. Modifiye
await setPts(5000000);
c=await buyMod('supra','eng1',P.mod.eng1);ok('Stage 1 yeni fiyatla (140.000) takılır',!c&&await pts()===5000000-140000,c);
c=await buyMod('supra','eng2',400000);ok('Stage 2 eski fiyatla (400.000) reddedilir',denied(c),c);
let left=5000000-140000,allOk=true,bad=[];
for(const k of ['eng2','eng3','tire1','tire2','brk0','brk1','wgt1','wgt2','wgt3','gbx1','gbx2','ecu1','ecu2']){c=await buyMod('supra',k,P.mod[k]);left-=P.mod[k];if(c||await pts()!==left){allOk=false;bad.push(k+':'+c)}}
ok('Bütün modifiyeler yeni fiyatla takılır (Stage 2/3, lastikler, fren, hafifletme)',allOk,bad.join(' ')||String(left));
// v3.94: oyunun Özelleştir yazmaları (sökme, renk, sökülmüş kademenin üstüne alım)
const upd=o=>err(()=>F.updateDoc(me(),Object.assign(o,{lastAt:F.serverTimestamp()})));
let before=await pts();c=await upd({moff:['supra:eng3','supra:eng2']});p=await raw('players/'+U);
ok('v3.94: parça sökme (moff) yazılır, puan değişmez, parça sahiplikte kalır',!c&&p.moff.length===2&&p.mods.includes('supra:eng3')&&p.points===before,c);
c=await upd({moff:[]});ok('v3.94: sökülen parça bedava geri takılır',!c&&(await raw('players/'+U)).moff.length===0&&await pts()===before,c);
c=await upd({'cols.supra':'#d62b2b'});p=await raw('players/'+U);ok('v3.94: araba rengi (cols) yazılır',!c&&p.cols&&p.cols.supra==='#d62b2b',c);
before=await pts();c=await err(()=>F.updateDoc(me(),{mods:F.arrayUnion('egea:ecu1'),lastMod:'egea:ecu1',points:F.increment(-P.mod.ecu1),moff:['supra:ecu2'],lastAt:F.serverTimestamp()}));
ok('v3.94: alım ve diğer ECU seçeneğinin sökülmesi aynı yazmada',!c&&await pts()===before-P.mod.ecu1,c);
c=await upd({moff:[],points:F.increment(1000)});ok('v3.94: sökme yazmasıyla puan artırılamaz',denied(c),c);
c=await buyMod('egea','brk1',P.mod.brk1);ok('v3.94: Spor fren olmadan yarış freni olmaz',denied(c),c);
c=await buyMod('egea','eng2',P.mod.eng2);ok('Modifiye sırası aynen: Stage 1 olmadan Stage 2 olmaz',denied(c),c);
await setPts(100000);
c=await buyMod('egea','tire1',P.mod.tire1);ok('Yetersiz bakiyeyle modifiye takılamaz',denied(c)&&await pts()===100000,c);
c=await buyMod('p106','eng1',P.mod.eng1);ok('Alınmamış arabaya modifiye takılamaz',denied(c),c);

// --- 3. Harita ve hava (oyunun unlBuy fonksiyonu; iki basış: önce "Tekrar bas", sonra satın alma)
await setPts(P.map);G.LOG.length=0;
await G.unlBuy('kar');ok('unlBuy: Karadeniz çölden önce açılmaz',G.LOG.includes('Önce Konya çölü açılmalı')&&!(A.p.unl||[]).includes('kar'),JSON.stringify(G.LOG));
c=await buyUnl('kar',P.map);ok('Kurallar: Karadeniz çölden önce açılmaz',denied(c),c);
// reddedilen yazım yerel önbellekte bir an uygulanmış görünür (Firestore gecikme telafisi); oyunun puanı geri dönene kadar bekle
await waitP(()=>A.p&&A.p.points===P.map);
await G.unlBuy('col');ok('unlBuy: ilk basış satın almaz',A.buyArm==='col'&&await pts()===P.map);
await G.unlBuy('col');p=await raw('players/'+U);
ok('unlBuy: Konya çölü yeni fiyatla (700.000) açılır',p.points===0&&(p.unl||[]).includes('col')&&G.LOG.includes('Konya çölü açıldı!'),JSON.stringify(G.LOG)+' '+p.points);
await setPts(1000000);
c=await buyUnl('kar',1000000);ok('Harita eski fiyatla (1.000.000) reddedilir',denied(c)&&await pts()===1000000,c);
await waitP(()=>A.p&&A.p.points===1000000);
await G.unlBuy('kar');await G.unlBuy('kar');await waitP(()=>A.p.points===300000);
ok('unlBuy: Karadeniz yeni fiyatla açılır',(await pts())===300000&&(A.p.unl||[]).includes('kar'),String(await pts()));
await waitP(()=>A.p.points===300000);
await G.unlBuy('w_rain');await G.unlBuy('w_rain');await waitP(()=>A.p.points===230000);
ok('unlBuy: Yağmur yeni fiyatla (70.000) açılır',(await pts())===230000&&(A.p.unl||[]).includes('w_rain'),String(await pts()));
c=await buyUnl('w_fog',100000);ok('Hava eski fiyatla (100.000) reddedilir',denied(c)&&await pts()===230000,c);
await setPts(50000);G.LOG.length=0;
await G.unlBuy('w_fog');ok('unlBuy: yetersiz bakiyede uyarır, satın almaz',G.LOG.some(x=>x.includes('puan daha lazım'))&&await pts()===50000,JSON.stringify(G.LOG));
c=await buyUnl('w_fog',P.wx);ok('Kurallar: yetersiz bakiyeyle hava açılmaz',denied(c),c);

// --- 4. Başarımlar
c=await err(()=>F.updateDoc(me(),{ach:F.arrayUnion('coll','coll2','coll3','coll4','moto'),lastAt:F.serverTimestamp()}));
p=await raw('players/'+U);ok('Yeni koleksiyon başarımları kabul edilir',!c&&['coll','coll2','coll3','coll4','moto'].every(x=>p.ach.includes(x)),c);
c=await err(()=>F.updateDoc(me(),{ach:['first'],lastAt:F.serverTimestamp()}));ok('Kazanılmış başarım silinemez',denied(c),c);

// --- 5. Satın almalar kazanılan puanı (earned) değiştirmez
p=await raw('players/'+U);ok('Kazanılan puan (earned) değişmedi',p.earned===0,String(p.earned));
await G.accSignOut();
done();
