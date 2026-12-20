// v3.88: kullanıcı adını değiştirme (oyun kodu + Firestore kuralları, emülatörde)
import * as G from './game.mjs';
import {R,ok,pw,sleep,own,val,waitP,reset,done,setF} from './common.mjs';
await reset();
const F0=()=>G.F(),A=G.ACC;
const getDoc=async p=>{const F=F0();const d=await F.getDoc(F.doc(A.db,p));return d.exists()?d.data():null};
const err=async f=>{try{await f();return null}catch(e){return e&&(e.code||e.message)||'hata'}};
const out=async()=>{await F0().signOut(A.auth);await waitP(()=>!A.user);await sleep(300)};
const pwL=pw(),pwM=pw(),pwA=pw(),pwZ=pw();
await G.fbLoad();
// hesaplar: eski tip (kullanıcı adıyla) + iki e-posta hesabı
await G.accSignUp('eskiad1',pwL);await waitP(()=>A.p);const L=A.user.uid;await out();
await G.accSignUpMail('Ayse1','ayse@test.com',pwA);await waitP(()=>A.p&&A.p.name==='Ayse1');await out();
await G.accSignUpMail('Mehmet','mehmet@test.com',pwM);await waitP(()=>A.p&&A.p.name==='Mehmet');const M=A.user.uid;
await setF('players/'+M,{points:123456,wpts:4000});await sleep(500);

// 1 alınmış adlar reddedilir
ok('Başkasının adı (e-posta hesabı) alınamaz',await err(()=>G.accRename('Ayse1'))==='name-taken');
ok('Büyük/küçük harf farkıyla da alınamaz',await err(()=>G.accRename('AYSE1'))==='name-taken');
ok('Eski tip hesabın adı alınamaz',await err(()=>G.accRename('EskiAd1'))==='name-taken');
ok('Aynı ad: "zaten senin adın" der',await err(()=>G.accRename('Mehmet'))==='same-name');
ok('Geçersiz ad reddedilir (kısa)',await err(()=>G.accRename('ab'))==='bad-name');
ok('Geçersiz ad reddedilir (boşluk)',await err(()=>G.accRename('Ali Veli'))==='bad-name');
ok('Geçersiz ad reddedilir (nokta sonda)',await err(()=>G.accRename('Ali.'))==='bad-name');
const e0=G.fbErr({code:'name-taken'});ok('Hata metni: alınmış ad',/alınmış/.test(e0),e0);

// 2 ad değişir; puanlar aynı kalır; sıralama ve online görünüm yeni adı alır
let e=await err(()=>G.accRename('MehmetYeni'));ok('Ad değiştirme çalışır',e===null,e);
await waitP(()=>A.p&&A.p.name==='MehmetYeni');
const d=await getDoc('players/'+M);
ok('Oyuncu kaydında yeni ad, puanlar aynı',d&&d.name==='MehmetYeni'&&d.points===123456&&d.wpts===4000&&d.key===M,d&&JSON.stringify({n:d.name,p:d.points,w:d.wpts}));
ok('Ad değiştirme zamanı sunucu saatiyle yazılır',d&&d.nmAt&&typeof d.nmAt.toMillis==='function');
ok('Online odada görünen ad (cfg.name) yeni ad olur',G.cfg.name==='MehmetYeni',G.cfg.name);
ok('Firebase profil adı da yeni ad',A.user.displayName==='MehmetYeni',A.user.displayName);
{const F=F0();const q=await F.getDocs(F.query(F.collection(A.db,'players'),F.orderBy('points','desc'),F.limit(10)));
 const top=q.docs.map(x=>x.data().name);ok('Genel sıralama sorgusu yeni adı gösterir, eskisini göstermez',top.includes('MehmetYeni')&&!top.includes('Mehmet'),top.join(','));
 const w=await F.getDocs(F.query(F.collection(A.db,'players'),F.orderBy('wpts','desc'),F.limit(10)));
 ok('Haftalık sıralama sorgusu yeni adı gösterir',w.docs.some(x=>x.data().name==='MehmetYeni'),w.docs.map(x=>x.data().name).join(','))}

// 3 saatte bir kez: oyun da kurallar da engeller
await waitP(()=>A.p&&A.p.nmAt&&A.p.nmAt.toMillis);
e=await err(()=>G.accRename('MehmetUc'));ok('Hemen ikinci değişiklik oyunda engellenir (saat sınırı)',e==='name-wait',e);
ok('Hata metni dakika söyler',/dakika/.test(G.fbErr({code:'name-wait',min:59})));
const F=F0(),ref=F.doc(A.db,'players',M);
e=await err(()=>F.updateDoc(ref,{name:'Atlatma1',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}));
ok('Kurallar saat sınırını oyunu atlatan yazmada da uygular',e==='permission-denied',e);
// sınırı geçmiş gibi yap (nmAt 2 saat önce)
const past=new Date(Date.now()-2*3600e3).toISOString();
await own('PATCH',`players/${M}?updateMask.fieldPaths=nmAt`,{fields:{nmAt:{timestampValue:past}}});await sleep(600);
e=await err(()=>F.updateDoc(ref,{name:'Hile1',points:999999999,nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}));
ok('Ad değiştirirken puan eklenemez (kurallar)',e==='permission-denied',e);
e=await err(()=>F.updateDoc(ref,{name:'Hile2',key:'ayse1',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}));
ok('Ad değiştirirken giriş adı (key) değiştirilemez',e==='permission-denied',e);
e=await err(()=>F.updateDoc(ref,{name:'x y',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}));
ok('Kurallar geçersiz adı reddeder (boşluk)',e==='permission-denied',e);
e=await err(()=>F.updateDoc(ref,{name:'a..b',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}));
ok('Kurallar geçersiz adı reddeder (iki nokta)',e==='permission-denied',e);
e=await err(()=>F.updateDoc(ref,{name:'AdUzunAdUzunAdUzun',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}));
ok('Kurallar 16 harften uzun adı reddeder',e==='permission-denied',e);
e=await err(()=>F.updateDoc(ref,{name:'Zaman1',nmAt:new Date(0),lastAt:F.serverTimestamp()}));
ok('Ad değiştirme zamanı geriye yazılamaz',e==='permission-denied',e);
e=await err(()=>F.updateDoc(F.doc(A.db,'players',L),{name:'Baskasi1',nmAt:F.serverTimestamp(),lastAt:F.serverTimestamp()}));
ok('Başkasının adı değiştirilemez',e==='permission-denied',e);
// kendi adının harflerini değiştirmek serbest
await waitP(()=>A.p&&A.p.nmAt&&A.p.nmAt.toMillis()<Date.now()-3600e3);
e=await err(()=>G.accRename('mehmetyeni'));ok('Kendi adının büyük/küçük harfini değiştirebilir',e===null,e);
await waitP(()=>A.p&&A.p.name==='mehmetyeni');
// eski ad artık boşta: başkası alabilir (e-posta hesabının eski adı)
await out();
e=await err(()=>G.accSignUpMail('Mehmet','mehmet2@test.com',pw()));ok('E-posta hesabının bıraktığı eski ad başkasına açılır',e===null,e);
await waitP(()=>A.p&&A.p.name==='Mehmet');
e=await err(()=>G.accRename('MehmetYeni'));ok('Başkasının yeni adı alınamaz',e==='name-taken',e);
await out();

// 4 eski tip hesap: yeni adla da eski adla da girer, eski adı başkasına geçmez
await G.accSignIn('eskiad1',pwL);await waitP(()=>A.p&&A.user.uid===L);
e=await err(()=>G.accRename('YeniAd9'));ok('Eski tip hesap adını değiştirir',e===null,e);
await waitP(()=>A.p&&A.p.name==='YeniAd9');
ok('Eski tip hesabın giriş adı (key) aynı kalır',A.p.key==='eskiad1',A.p.key);
await out();
e=await err(()=>G.accSignIn('YeniAd9',pwL));await waitP(()=>A.user);
ok('Eski tip hesap yeni adıyla girer',e===null&&A.user&&A.user.uid===L,e);
await out();
e=await err(()=>G.accSignIn('yeniad9',pwL));await waitP(()=>A.user);
ok('Yeni ad küçük harfle de girer',e===null&&A.user&&A.user.uid===L,e);
await out();
e=await err(()=>G.accSignIn('eskiad1',pwL));await waitP(()=>A.user);
ok('Eski tip hesap eski adıyla da girer',e===null&&A.user&&A.user.uid===L,e);
await out();
e=await err(()=>G.accSignIn('YeniAd9','yanlis-sifre-1'));ok('Yeni adla yanlış şifre girmez',e!==null&&!A.user,e);
e=await err(()=>G.accSignUp('eskiad1',pwZ));ok('Eski tip hesabın eski adıyla yeni hesap açılamaz',(e==='name-taken'||e==='auth/email-already-in-use')&&/alınmış/.test(G.fbErr({code:e})),e);
await out();
e=await err(()=>G.accSignUpMail('yeniad9','z@test.com',pwZ));ok('Eski tip hesabın yeni adı da alınamaz',e==='name-taken',e);
done();
