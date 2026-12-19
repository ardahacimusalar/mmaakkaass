import * as G from './game.mjs';
import {R,ok,pw,sleep,own,val,oob,waitP,reset,done} from './common.mjs';
await reset();
const getDoc=async p=>{const F=G.F();const d=await F.getDoc(F.doc(G.ACC.db,p));return d.exists()?d.data():null};
const pw1=pw(),pw2=pw(),pw3=pw();
await G.fbLoad();const F=G.F(),A=G.ACC;
// 1 legacy account
await G.accSignUp('eskitest1',pw1);await waitP(()=>A.p);const O=A.user.uid;
ok('Eski tip hesap açılır (kullanıcı adı)',A.p&&A.p.key==='eskitest1');
await own('PATCH',`players/${O}?updateMask.fieldPaths=points&updateMask.fieldPaths=earned&updateMask.fieldPaths=cars&updateMask.fieldPaths=unl&updateMask.fieldPaths=mods&updateMask.fieldPaths=ach&updateMask.fieldPaths=best&updateMask.fieldPaths=games&updateMask.fieldPaths=time`,
 {fields:{points:val(2500000),earned:val(3700000),cars:val(['egea','sahin']),unl:val(['col']),mods:val(['supra:eng1']),ach:val(['first']),best:val(90000),games:val(12),time:val(3600)}});
await F.signOut(A.auth);await sleep(300);
// 2 email sign-up
let e=null;try{await G.accSignUpMail('eskitest1','x1@test.com',pw()) }catch(x){e=x}
ok('Alınmış kullanıcı adıyla e-posta kaydı engellenir',e&&e.code==='name-taken',e&&e.code);
e=null;try{await G.accSignUpMail('EskiTest1','x2@test.com',pw()) }catch(x){e=x}
ok('Büyük/küçük harf farkıyla da engellenir',e&&e.code==='name-taken',e&&e.code);
await G.accSignUpMail('YeniTest','yeni@test.com',pw2);await waitP(()=>A.p&&A.p.name==='YeniTest');const N=A.user.uid;
ok('E-postayla kayıt: oyuncu kaydı açılır',A.p&&A.p.name==='YeniTest'&&A.p.key===N,JSON.stringify(A.p&&{name:A.p.name,key:A.p.key}));
let codes=await oob();const ver=codes.find(c=>c.requestType==='VERIFY_EMAIL'&&c.email==='yeni@test.com');
ok('Onay maili gönderilir',!!ver);
if(ver){await F.applyActionCode(A.auth,ver.oobCode);await A.user.reload();ok('Onay linkiyle e-posta onaylanır',A.user.emailVerified===true)}
await sleep(500);
e=null;try{await G.accSignUpMail('yenitest','x3@test.com',pw())}catch(x){e=x}
ok('Yeni hesabın adı küçük harfle tekrar alınamaz',e&&e.code==='name-taken',e?e.code:'kayıt açıldı');
if(!e){await F.signOut(A.auth);await sleep(300);}
// 3 link
if(!A.user||A.user.uid!==N){await F.signInWithEmailAndPassword(A.auth,'yeni@test.com',pw2);await waitP(()=>A.p&&A.user.uid===N)}
await waitP(()=>A.p&&A.user.uid===N);
let o=null;e=null;try{o=await G.accLink('eskitest1',pw1)}catch(x){e=x}
ok('Hesap eşleştir çalışır',!!o,e&&(e.code||e.message));
await sleep(800);
const np=await getDoc('players/'+N);
ok('Puanlar toplanır',np&&np.points===2500000&&np.earned===3700000,np&&np.points+'/'+np.earned);
ok('Arabalar, harita, modifiye, başarım taşınır',np&&['egea','sahin'].every(c=>np.cars.includes(c))&&np.unl.includes('col')&&np.mods.includes('supra:eng1')&&np.ach.includes('first'));
ok('Ad ve kullanıcı adı eski hesabınki olur',np&&np.name==='eskitest1'&&np.key==='eskitest1',np&&np.name+'/'+np.key);
ok('Rekor, oyun, süre birleşir',np&&np.best===90000&&np.games===12&&np.time===3600);
const od=await own('GET','players/'+O);ok('Eski hesabın Firebase kaydı silinir',od.error&&od.error.code===404,JSON.stringify(od).slice(0,80));

const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-key`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:'eskitest1'+G.MAIL,password:pw1,returnSecureToken:true})});const rj=await r.json();
ok('Eski hesabın girişi silinir',!!rj.error,rj.error&&rj.error.message);
e=null;try{await G.accLink('eskitest1',pw1)}catch(x){e=x}ok('Aynı eski hesap ikinci kez eşleşmez',!!e,e&&e.code);
// login by email + by username after link
await F.signOut(A.auth);await sleep(300);
await G.accSignIn('yeni@test.com',pw2);await waitP(()=>A.p);ok('E-postayla giriş',A.user&&A.user.uid===N);
await F.signOut(A.auth);await sleep(300);
e=null;try{await G.accSignIn('eskitest1',pw1)}catch(x){e=x}ok('Eşleşen eski kullanıcı adıyla giriş kapanır (mesaj)',!!e,e&&G.fbErr(e));
// 4 email reset
await G.accMailReset('yeni@test.com');codes=await oob();const rs=codes.filter(c=>c.requestType==='PASSWORD_RESET'&&c.email==='yeni@test.com').pop();
ok('Şifre sıfırlama maili gider',!!rs);
if(rs){await F.confirmPasswordReset(A.auth,rs.oobCode,pw3);await G.accSignIn('yeni@test.com',pw3);await waitP(()=>A.p);ok('Yeni şifreyle giriş',A.user&&A.user.uid===N&&A.p.points===2500000)}
e=null;try{await G.accMailReset('yok')}catch(x){e=x}ok('Geçersiz e-posta uyarısı',e&&e.code==='bad-mail');
const p4=pw();await G.accChangePw(pw3,p4);await F.signOut(A.auth);await sleep(300);await G.accSignIn('yeni@test.com',p4);ok('Şifre değiştirme',!!A.user);
await F.signOut(A.auth);await sleep(300);
// 5 google
const cred=F.GoogleAuthProvider.credential(JSON.stringify({sub:'g-123',email:'gtest@gmail.com',email_verified:true,name:'G Test'}));
await F.signInWithCredential(A.auth,cred);await waitP(()=>G.opened()==='nm'||A.needName);
ok('Google ilk girişte kullanıcı adı sorar',A.needName===true&&G.opened()==='nm',String(G.opened()));
e=null;if(await G.nameUsed('eskitest1'))e={code:'name-taken'};ok('Google adı: alınmış ad engellenir',e&&e.code==='name-taken');
await G.accCreate('GoogleTest');await waitP(()=>A.p);ok('Google hesabı oyuncu kaydı',A.p&&A.p.name==='GoogleTest',A.p&&A.p.name);
await F.signOut(A.auth);await sleep(300);await F.signInWithCredential(A.auth,cred);await waitP(()=>A.p);ok('Google ile tekrar giriş, ad sormaz',A.p&&A.p.name==='GoogleTest'&&!A.needName);
// 6 link into google acct from a second legacy acct, then check other user cannot steal
await F.signOut(A.auth);await sleep(300);const pw5=pw();await G.accSignUp('eskitest2',pw5);await waitP(()=>A.p&&A.p.key==='eskitest2');const O2=A.user.uid;await F.signOut(A.auth);await sleep(300);
await F.signInWithCredential(A.auth,cred);await waitP(()=>A.p&&A.p.name==='GoogleTest');
o=null;e=null;try{o=await G.accLink('eskitest2',pw5)}catch(x){e=x}ok('Google hesabına eşleştirme',!!o,e&&(e.code||e.message));
// rules: forged merge without link
await F.signOut(A.auth);await sleep(300);await G.accSignUpMail('Hile','hile@test.com',pw());await waitP(()=>A.p&&A.p.name==='Hile');
e=null;try{await F.updateDoc(F.doc(A.db,'players',A.user.uid),{points:9999999,mergedFrom:N,merged:[N],name:'eskitest1',key:'eskitest1',lastAt:F.serverTimestamp()})}catch(x){e=x}
ok('Kurallar: bağlantısız sahte birleştirme reddedilir',!!e,e&&e.code);
done();
