// 22 Aralık (Arda): e-postasını doğrulamamış hesap yeni araba alamaz, varsayılan arabalarla oynar.
// Önceden alınmış arabalar geri alınmaz. Google girişi ve 22 Aralık'tan önce açılmış e-postasız eski tip hesap doğrulanmış sayılır.
// Kural (canBuy) asıl engeldir; oyunun accVerified/verRefresh'i yalnız ekrandaki uyarı ve çıkış yapmadan açılma içindir.
import * as G from './game.mjs';
import {R,ok,pw,raw,setF,own,oob,waitP,reset,done,verifyMail} from './common.mjs';

await reset();
await G.fbLoad();const F=G.F(),A=G.ACC,P=G.PRICE;
const err=async f=>{try{await f();return null}catch(e){return e.code||String(e)}};
const denied=c=>!!c&&String(c).includes('permission');
const me=()=>F.doc(A.db,'players',A.user.uid);
const buyCar=(id,price)=>err(()=>F.updateDoc(me(),{cars:F.arrayUnion(id),points:F.increment(-price),lastAt:F.serverTimestamp()}));
const buyMod=(car,k,price)=>err(()=>F.updateDoc(me(),{mods:F.arrayUnion(car+':'+k),lastMod:car+':'+k,points:F.increment(-price),lastAt:F.serverTimestamp()}));
const buyUnl=(id,price)=>err(()=>F.updateDoc(me(),{unl:F.arrayUnion(id),points:F.increment(-price),lastAt:F.serverTimestamp()}));
const setPts=async n=>{await setF('players/'+A.user.uid,{points:n});await waitP(()=>A.p&&A.p.points===n)};

// --- 1. E-postayla yeni kayıt: doğrulanana kadar araba yok
await G.accSignUpMail('dogrula1','d1@test.com',pw());await waitP(()=>A.p&&A.p.name==='dogrula1');const U1=A.user.uid;
ok('Mail ile açılan hesap başta doğrulanmamış',!A.user.emailVerified&&!G.accVerified());
ok('Kayıtta doğrulama maili gider',(await oob()).some(o=>o.email==='d1@test.com'&&o.requestType==='VERIFY_EMAIL'));
await setPts(3*P.car);
let c=await buyCar('egea',P.car),p=await raw('players/'+U1);
ok('Doğrulanmamış hesap araba alamaz (kural reddeder)',denied(c)&&p.points===3*P.car&&!(p.cars||[]).length,c);
c=await buyMod('supra','eng1',P.mod.eng1);
ok('Varsayılan arabaya modifiye alınabilir',!c,c);
await setF('players/'+U1,{cars:['egea']});await waitP(()=>A.p&&(A.p.cars||[]).includes('egea'));
c=await buyUnl('w_clr',P.wx);p=await raw('players/'+U1);
ok('Önceden alınmış araba geri alınmaz, başka alım engellenmez',!c&&p.cars.includes('egea')&&p.unl.includes('w_clr'),c);
c=await buyCar('sahin',P.car);ok('Elinde araba olsa da doğrulanmadan yeni araba yok',denied(c),c);
// başka sekmede bağlantıya basıldı: oyun çıkış yapmadan tazeler
ok('Doğrulandı ama sayfa henüz bilmiyor',await verifyMail(U1)&&!G.accVerified());
ok('verRefresh çıkış yapmadan doğrulamayı görür',await G.verRefresh()===true&&G.accVerified());
c=await buyCar('sahin',P.car);p=await raw('players/'+U1);
ok('Doğruladıktan sonra çıkış yapmadan araba alınır',!c&&p.cars.includes('sahin'),c);
c=await err(()=>G.verSend());ok('Maili tekrar gönder çalışır',!c,c);

// --- 2. E-postasız eski tip hesap (giriş adresi oyunun alanında)
await G.accSignOut();await waitP(()=>!A.user);
await G.accSignUp('eskihesap1',pw());await waitP(()=>A.p&&A.p.name==='eskihesap1');const U2=A.user.uid;
ok('Bugün açılan e-postasız hesap doğrulanmamış sayılır',!G.accVerified());
await setPts(2*P.car);
c=await buyCar('egea',P.car);ok('Bugün açılan e-postasız hesap araba alamaz (kuralı API ile aşma yolu kapalı)',denied(c),c);
await own('PATCH',`players/${U2}?updateMask.fieldPaths=created`,{fields:{created:{timestampValue:'2026-12-01T10:00:00Z'}}});
await waitP(()=>A.p&&A.p.created&&A.p.created.toMillis&&A.p.created.toMillis()<G.VER_CUT);
ok('22 Aralık öncesi eski tip hesap doğrulanmış sayılır',G.accVerified());
c=await buyCar('egea',P.car);ok('Eski tip hesap araba almaya devam eder',!c,c);

// --- 3. Google girişi (emülatörün sahte Google belirteci)
const google=async(sub,mail,v)=>{await G.accSignOut();await waitP(()=>!A.user);
 await F.signInWithCredential(A.auth,F.GoogleAuthProvider.credential(JSON.stringify({sub,email:mail,email_verified:v})));
 await waitP(()=>A.user&&A.user.email===mail);await G.accCreate(sub.replace('-',''));await waitP(()=>A.p&&A.p.name)};
await google('gg-1','g1@gmail.com',true);
ok('Google ile giren doğrulanmış sayılır',G.accVerified(),A.p&&A.p.name);
await setPts(P.car);c=await buyCar('egea',P.car);ok('Google hesabı araba alır',!c,c);
await google('gg-2','g2@example.com',false);
ok('Google girişi e-posta doğrulanmamış görünse de doğrulanmış sayılır',G.accVerified());
await setPts(P.car);c=await buyCar('egea',P.car);ok('Kural Google girişini kabul eder',!c,c);

done();
