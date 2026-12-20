// BF-03..06: adını değiştirmiş eski tip hesaplar (v3.88 kullanıcı adı değiştirme ile birlikte gelen boşluklar)
// BF-03 eşleştirme yeni adla çalışmalı; BF-04 "şifremi unuttum" yeni adla çalışmalı (ve bekleyen istek girişte söylenmeli);
// BF-05 eşleştirilmiş (silinmiş) eski hesabın yeni adıyla girişte "e-postanla gir" denmeli; BF-06 şifresi yenilenmiş hesap eski adına dönebilmeli
import * as G from './game.mjs';
import {ok,pw,sleep,own,waitP,reset,done,setF,raw} from './common.mjs';
await reset();
const F0=()=>G.F(),A=G.ACC;
const err=async f=>{try{await f();return null}catch(e){return e&&(e.code||e.message)||'hata'}};
const out=async()=>{if(A.user){await F0().signOut(A.auth);await waitP(()=>!A.user)}await sleep(300)};
const past=()=>new Date(Date.now()-2*3600e3).toISOString();
await G.fbLoad();

// BF-03: eski hesap adını değiştirdi, sonra e-posta hesabına yeni adıyla eşleştirilmek isteniyor
const pwL=pw();await G.accSignUp('eskiA1',pwL);await waitP(()=>A.p);const L=A.user.uid;
let e=await err(()=>G.accRename('YeniA1'));ok('Hazırlık: eski hesap adını YeniA1 yaptı',e===null,e);await waitP(()=>A.p&&A.p.name==='YeniA1');await out();
await G.accSignUpMail('Mailci1','mailci1@test.com',pw());await waitP(()=>A.p&&A.p.name==='Mailci1');const M=A.user.uid;
let o=null;e=null;try{o=await G.accLink('YeniA1',pwL)}catch(x){e=x&&(x.code||x.message)}
ok('BF-03 Eşleştirme, eski hesabın oyunda görünen yeni adıyla da çalışır',!!o&&e===null,e);
await out();

// BF-05: eşleştirilip silinen eski hesabın yeni adıyla giriş denenirse doğru yol söylenir
if(o){e=await err(()=>G.accSignIn('YeniA1',pwL));ok('BF-05 Eşleştirilmiş eski hesabın yeni adıyla girişte "e-postanla gir" denir',e==='linked-login'&&/e-posta/.test(G.fbErr({code:e})),e)}
else ok('BF-05 Eşleştirilmiş eski hesabın yeni adıyla girişte "e-postanla gir" denir',false,'BF-03 yüzünden eşleştirme olmadı, denenemedi');
await out();

// BF-04: adını değiştirmiş eski hesap şifresini unutursa oyunda gördüğü adla istek açabilmeli
const pwB=pw();await G.accSignUp('eskiB1',pwB);await waitP(()=>A.p);const B=A.user.uid;
e=await err(()=>G.accRename('YeniB1'));await waitP(()=>A.p&&A.p.name==='YeniB1');await out();
const pwB2=pw();e=await err(()=>G.accReset('YeniB1',pwB2));
ok('BF-04 Şifremi unuttum, eski hesabın yeni adıyla istek açar',e===null,e);
const rq=await raw('resets/eskib1');ok('BF-04 İstek eski hesabın giriş adına (eskib1) ve doğru hesaba yazılır',!!rq&&rq.oldUid===B&&rq.st==='wait',rq&&JSON.stringify({o:rq.oldUid,st:rq.st}));
await out();
e=await err(()=>G.accSignIn('YeniB1',pwB2));ok('BF-04 Onay beklerken yeni adla girişte "admin onayı bekliyor" denir',e==='reset-wait',e);
await out();

// BF-06: şifresi yenilenip (admin onayıyla) yeni hesaba taşınan oyuncu, adını değiştirdikten sonra eski adına dönebilmeli
const pwC=pw();await G.accSignUp('kisiC1',pwC);await waitP(()=>A.p);const C=A.user.uid;
// admin onayının bıraktığı iz: eski kayıt yasaklı ve taşındı işaretli, aynı ad ve giriş adıyla durur
await setF('players/eskiKopyaC',{name:'kisiC1',key:'kisic1',ban:true,movedTo:C,points:0});await sleep(400);
e=await err(()=>G.accRename('BaskaC1'));await waitP(()=>A.p&&A.p.name==='BaskaC1');
await own('PATCH',`players/${C}?updateMask.fieldPaths=nmAt`,{fields:{nmAt:{timestampValue:past()}}});await waitP(()=>A.p&&A.p.nmAt&&A.p.nmAt.toMillis()<Date.now()-3600e3);
e=await err(()=>G.accRename('kisiC1'));ok('BF-06 Taşınmış hesap kendi eski adına dönebilir (yasaklı eski kopyası adı tutmaz)',e===null,e);
// başkası o adı yine alamaz
await out();await G.accSignUpMail('Diger1','diger1@test.com',pw());await waitP(()=>A.p&&A.p.name==='Diger1');
await own('PATCH',`players/${A.user.uid}?updateMask.fieldPaths=nmAt`,{fields:{nmAt:{timestampValue:past()}}});
e=await err(()=>G.accRename('KisiC1'));ok('BF-06 Aynı adı başkası yine alamaz',e==='name-taken',e);
done();
