// v3.89 ad tutma belgesi (unames/{accKey(ad)} = {uid}): oyun kodu + Firestore kuralları, emülatörde.
// Bir ad (büyük/küçük ve Türkçe harf farkı gözetmeden) tek oyuncuda; ad yazan her işlem belgeyi aynı toplu yazımda oluşturur,
// eski adın belgesi silinir; doldurma bitince arama tek okuma, tam tarama yok; tek seferlik doldurma admin panelinden.
import * as G from './game.mjs';
import {ok,pw,sleep,own,waitP,reset,done,setF,raw} from './common.mjs';
await reset();
const F0=()=>G.F(),A=G.ACC;
const err=async f=>{try{await f();return null}catch(e){return e&&(e.code||e.message)||'hata'}};
const out=async(g=G)=>{const a=g.ACC;if(a.user){await g.F().signOut(a.auth);await waitP(()=>!a.user)}await sleep(300)};
const past=()=>new Date(Date.now()-2*3600e3).toISOString();
const unlock=async(uid,a=A)=>{await own('PATCH',`players/${uid}?updateMask.fieldPaths=nmAt`,{fields:{nmAt:{timestampValue:past()}}});await waitP(()=>a.p&&a.p.nmAt&&a.p.nmAt.toMillis()<Date.now()-3600e3)};
const claim=async k=>{const d=await raw('unames/'+k);return d?d.uid:null};
await G.fbLoad();

// 1 kayıt belgeyi oluşturur; Türkçe harfler oyundaki anahtarla (accKey) aynı belgeye düşer
await G.accSignUpMail('İnciGül','inci@test.com',pw());await waitP(()=>A.p&&A.p.name==='İnciGül');const I=A.user.uid;
ok('E-postayla kayıt adın belgesini yazar (İnciGül → incigul)',await claim('incigul')===I,await claim('incigul'));
ok('Oyundaki anahtar: İ, ğ, ü sadeleşir',G.accKey('İnciGül')==='incigul'&&G.accKey('IŞIK')==='isik'&&G.accKey('ÇAĞDAŞ.Öz_1')==='cagdas.oz_1',[G.accKey('İnciGül'),G.accKey('IŞIK'),G.accKey('ÇAĞDAŞ.Öz_1')].join(' '));
// kurallar ve oyun aynı anahtarı bulmazsa yazım reddedilir; büyük İ, noktasız I, Ş, Ç, Ğ, Ö, Ü ile ad değiştirme kurallardan geçer
await unlock(I);let e=await err(()=>G.accRename('İSTANBUL'));ok('Kurallar büyük İ ile adı kabul eder (İSTANBUL → istanbul)',e===null&&await claim('istanbul')===I,e);
ok('Eski adın belgesi silinir (incigul boşa çıkar)',await claim('incigul')===null);
await unlock(I);e=await err(()=>G.accRename('IŞIKÇĞÖÜ'));ok('Kurallar noktasız I ve Ş Ç Ğ Ö Ü ile adı kabul eder (isikcgou)',e===null&&await claim('isikcgou')===I,e);
await unlock(I);e=await err(()=>G.accRename('işıkçğöü'));ok('Yalnız harf biçimi değişirse belge aynı kalır',e===null&&await claim('isikcgou')===I&&A.p.name==='işıkçğöü',e);
await unlock(I);e=await err(()=>G.accRename('İstanbul'));ok('Eski adına (farklı harf biçimiyle) dönebilir',e===null&&await claim('istanbul')===I,e);
const iL=G.badNameId('__ad__');ok('Firestore\'un ayırdığı biçimde ad (__ad__) belge olamaz, alınmış sayılır',iL===true&&await G.nameUsed('__ad__')===true);
await out();

// 2 başkası aynı adı hiçbir harf biçimiyle alamaz; oyunu atlayıp doğrudan yazsa da kurallar reddeder
await G.accSignUpMail('Baska1','baska1@test.com',pw());await waitP(()=>A.p&&A.p.name==='Baska1');const B=A.user.uid;await unlock(B);
for(const n of['istanbul','ISTANBUL','İSTANBUL','İstanbul'])ok(`"${n}" alınamaz (oyun)`,await err(()=>G.accRename(n))==='name-taken');
{const F=F0(),b=F.writeBatch(A.db);b.update(F.doc(A.db,'players',B),{name:'İstanbul',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()});b.set(F.doc(A.db,'unames','istanbul'),{uid:B});
 ok('Kurallar: başkasının belgesini üzerine yazarak ad alınamaz',await err(()=>b.commit())!==null&&await claim('istanbul')===I)}
{const F=F0();ok('Kurallar: belge olmadan ad değiştirilemez (sunucu tarafı denetim)',await err(()=>F.updateDoc(F.doc(A.db,'players',B),{name:'Belgesiz1',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}))!==null)}
{const F=F0(),b=F.writeBatch(A.db);b.update(F.doc(A.db,'players',B),{name:'Yeni9',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()});b.set(F.doc(A.db,'unames','yeni9'),{uid:B});
 ok('Kurallar: eski adın belgesi silinmeden ad değiştirilemez (eski ad boşa çıkmalı)',await err(()=>b.commit())!==null)}
{const F=F0();ok('Kurallar: kullanmadığın bir ada belge açılamaz',await err(()=>F.setDoc(F.doc(A.db,'unames','bosad1'),{uid:B}))!==null)}
{const F=F0();ok('Kurallar: başkasının belgesi silinemez',await err(()=>F.deleteDoc(F.doc(A.db,'unames','istanbul')))!==null&&await claim('istanbul')===I)}
// eski ad boşa çıkınca başkası alabilir
e=await err(()=>G.accRename('incigul'));ok('Bırakılan eski ad (İnciGül) başkasına geçebilir',e===null&&await claim('incigul')===B,e);
await out();

// 3 yarış: iki kişi aynı anda aynı adı ister, yalnız biri alır
const G2=await import('./game.mjs?tab=2');await G2.fbLoad();const A2=G2.ACC;
await G.accSignUpMail('YarisA','yarisa@test.com',pw());await waitP(()=>A.p&&A.p.name==='YarisA');const RA=A.user.uid;await unlock(RA);
await G2.accSignUpMail('YarisB','yarisb@test.com',pw());await waitP(()=>A2.p&&A2.p.name==='YarisB');const RB=A2.user.uid;await unlock(RB,A2);
const [ea,eb]=await Promise.all([err(()=>G.accRename('Kazanan1')),err(()=>G2.accRename('KAZANAN1'))]);
const w=await claim('kazanan1'),pa=await raw('players/'+RA),pb=await raw('players/'+RB);
ok('Yarış: tam olarak biri kazanır',[ea,eb].filter(x=>x===null).length===1,`${ea} / ${eb}`);
ok('Yarış: kaybedene "alınmış" denir',[ea,eb].includes('name-taken'),`${ea} / ${eb}`);
ok('Yarış: belge kazananın, kaybedenin adı değişmez',(w===RA&&pa.name==='Kazanan1'&&pb.name==='YarisB')||(w===RB&&pb.name==='KAZANAN1'&&pa.name==='YarisA'),JSON.stringify({w:w===RA?'A':w===RB?'B':w,a:pa.name,b:pb.name}));
await out(G2);await out();

// 4 boşta kalmış belge (sahibi adını değiştirmiş ama belge kalmış): ad alınabilir sayılır ve devralınabilir
await setF('unames/eskibelge1',{uid:RA});await sleep(300);
await G.accSignUpMail('Devralan1','devralan1@test.com',pw());await waitP(()=>A.p&&A.p.name==='Devralan1');const D=A.user.uid;await unlock(D);
ok('Boşta belge: ad alınmış sayılmaz',await G.nameUsed('EskiBelge1',D)===false);
e=await err(()=>G.accRename('EskiBelge1'));ok('Boşta belge devralınır',e===null&&await claim('eskibelge1')===D,e);
await out();

// 5 eski tip hesap: kayıt belgeyi yazar; adını değiştirince yeni adıyla giriş tek okumayla bulunur (tam tarama yok)
const pwL=pw();await G.accSignUp('eskiTip1',pwL);await waitP(()=>A.p);const L=A.user.uid;
ok('Eski tip kayıt da belgeyi yazar',await claim('eskitip1')===L);
await unlock(L);e=await err(()=>G.accRename('YeniTip1'));ok('Eski tip hesap ad değiştirir',e===null&&await claim('yenitip1')===L&&await claim('eskitip1')===null,e);
await out();
// doldurma bitti işareti açıkken: arama oyuncular koleksiyonunu hiç sorgulamaz
A.cfg.unames=true;
{const F=F0(),cnt={docs:0,doc:0,count:0},o={getDocs:F.getDocs,getDoc:F.getDoc,getCountFromServer:F.getCountFromServer};
 F.getDocs=(...a)=>{cnt.docs++;return o.getDocs(...a)};F.getDoc=(...a)=>{cnt.doc++;return o.getDoc(...a)};F.getCountFromServer=(...a)=>{cnt.count++;return o.getCountFromServer(...a)};
 const u1=await G.nameUsed('BosAd77');ok('Boş ad: tek okuma, sorgu yok',u1===false&&cnt.doc===1&&cnt.docs===0&&cnt.count===0,JSON.stringify(cnt));
 cnt.doc=0;const u2=await G.nameUsed('yenitip1');ok('Alınmış ad: belge + sahibi (2 okuma), sorgu yok',u2===true&&cnt.doc===2&&cnt.docs===0&&cnt.count===0,JSON.stringify(cnt));
 cnt.doc=0;const r=await G.renamedKey('YeniTip1','yenitip1');ok('Yeni adla giriş adı bulma: tam tarama yok',r&&r.key==='eskitip1'&&cnt.docs===0&&cnt.count===0,JSON.stringify({r,cnt}));
 cnt.doc=0;cnt.docs=0;const r2=await G.renamedKey('Yokboyle1','yokboyle1');ok('Olmayan adla yanlış giriş: tek okuma, tarama yok',r2===null&&cnt.doc===1&&cnt.docs===0&&cnt.count===0,JSON.stringify(cnt));
 Object.assign(F,o)}
e=await err(()=>G.accSignIn('YeniTip1',pwL));ok('Eski tip hesap yeni adıyla girer',e===null&&A.user&&A.user.uid===L,e);
await out();A.cfg.unames=false;

// 6 eşleştirme: eski hesabın ad belgesi yeni hesaba geçer, yeni hesabın önceki adı boşa çıkar
const pwE=pw();await G.accSignUp('esle1',pwE);await waitP(()=>A.p);const E=A.user.uid;await out();
await G.accSignUpMail('Eslesen1','eslesen1@test.com',pw());await waitP(()=>A.p&&A.p.name==='Eslesen1');const N=A.user.uid;
let o=null;e=null;try{o=await G.accLink('esle1',pwE)}catch(x){e=x&&(x.code||x.message)}
ok('Eşleştirme çalışır',!!o&&e===null,e);
ok('Eşleştirmede eski hesabın adı (esle1) yeni hesaba geçer',await claim('esle1')===N,await claim('esle1'));
ok('Yeni hesabın önceki adı (eslesen1) boşa çıkar',await claim('eslesen1')===null);
ok('Eski kayıt silinir',await raw('players/'+E)===null);
await out();

// 7 tek seferlik doldurma (admin): belgesi olmayan eski oyuncular; aynı ada iki oyuncu, taşınmış kopya, Firestore'a yazılamayan ad
const t0=new Date(Date.now()-86400e3).toISOString(),t1=new Date(Date.now()-3600e3).toISOString();
const mk=async(id,name,extra={},t=t0)=>{await setF('players/'+id,{name,key:id,points:0,...extra});await own('PATCH',`players/${id}?updateMask.fieldPaths=created`,{fields:{created:{timestampValue:t}}})};
await mk('eskiO1','Ahmet');await mk('eskiO2','AHMET',{},t1);await mk('eskiO3','Zeynep.K');await mk('eskiO4','Zeynep.K',{ban:true,movedTo:'eskiO3x'});await mk('eskiO5','__garip__');
await mk('eskiO6','Ece');await setF('unames/ece',{uid:'eskiO6'});await sleep(300);
await G.accSignUpMail('Admin1','admin1@test.com',pw());await waitP(()=>A.p&&A.p.name==='Admin1');const AD=A.user.uid;await setF('admins/'+AD,{on:true});await sleep(300);
const before=await claim('ahmet');const p1=await G.admFillNames(false);
ok('Doldurma: ilk basış sadece sayar, yazmaz',before===null&&await claim('ahmet')===null&&p1.set.length>0,JSON.stringify({set:p1.set.length}));
const p2=await G.admFillNames(true);
ok('Doldurma: belgesi olmayanlara yazılır',await claim('ahmet')==='eskiO1'&&await claim('zeynep.k')==='eskiO3',JSON.stringify(p2.set));
ok('Doldurma: aynı ada düşenlerde ilk kayıt olan tutar, öteki listelenir',p2.clash.length===1&&p2.clash[0].uid==='eskiO2'&&p2.clash[0].by==='eskiO1',JSON.stringify(p2.clash));
ok('Doldurma: taşınmış kopya atlanır, yazılamayan ad listelenir',!p2.set.some(([k,u])=>u==='eskiO4')&&p2.bad.some(x=>x.uid==='eskiO5'),JSON.stringify(p2.bad));
ok('Doldurma: zaten doğru belgesi olan yeniden yazılmaz',!p2.set.some(([k])=>k==='ece'));
const cg=await raw('config/game');ok('Doldurma bitince config/game.unames açılır',cg&&cg.unames===true&&cg.maxRate===1000,JSON.stringify(cg));
const p3=await G.admFillNames(false);ok('Doldurma ikinci kez çalışınca yazacak bir şey kalmaz',p3.set.length===0,JSON.stringify(p3.set));
await out();
{const F=F0();ok('Admin olmayan doldurma yapamaz',await err(async()=>{await G.accSignUpMail('Sade1','sade1@test.com',pw());await waitP(()=>A.p&&A.p.name==='Sade1');await G.admFillNames(true)})!==null)}
A.cfg.unames=true;ok('Doldurmadan sonra eski oyuncunun adı (ahmet) tek okumayla alınmış görünür',await G.nameUsed('Ahmet')===true);
done();
