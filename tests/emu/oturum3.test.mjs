// BF-09: internet yokken ad değiştirme "Bir şeyler ters gitti (timeout)" diyor, ama yazma kuyrukta kalıp internet gelince işleniyordu
//        (oyuncu "olmadı" sanıyor; ad sonradan, benzersizlik sunucuda bakılmadan değişiyor)
// BF-12: çıkış yaptıktan sonra online lobide ve sohbette çıkan hesabın adı görünüyordu (cfg.name temizlenmiyordu)
import * as G from './game.mjs';
import {ok,pw,sleep,waitP,reset,done} from './common.mjs';
await reset();
const F0=()=>G.F(),A=G.ACC;
const err=async f=>{try{await f();return null}catch(e){return e&&(e.code||e.message)||'hata'}};
await G.fbLoad();
const pwA=pw();await G.accSignUpMail('Cevrim1','cevrim1@test.com',pwA);await waitP(()=>A.p&&A.p.name==='Cevrim1');const U=A.user.uid;

// BF-09
await F0().disableNetwork(A.db);
const t0=Date.now();const e=await err(()=>G.accRename('Cevrim2'));const dt=Date.now()-t0;
const msg=G.fbErr({code:e});
ok('BF-09 İnternet yokken ad değiştirme açık bir mesajla reddedilir ("internete ulaşılamadı")',!!e&&/[İi]nternet/.test(msg),e+' → '+msg);
await F0().enableNetwork(A.db);await sleep(2500);
const d=await F0().getDocFromServer(F0().doc(A.db,'players',U));
ok('BF-09 Reddedilen ad değişikliği internet gelince sonradan işlenmez',d.data().name==='Cevrim1',d.data().name);
ok('BF-09 Ret uzun beklemeden gelir (12 sn zaman aşımını beklemez)',dt<9000,dt+' ms');

// BF-12
await G.accSignOut();await waitP(()=>!A.user);await sleep(300);
ok('BF-12 Çıkıştan sonra online lobide görünen ad çıkan hesabın adı değil',G.cfg.name!=='Cevrim1'&&G.cfg.name!=='Cevrim2',JSON.stringify(G.cfg.name));
ok('BF-12 Çıkıştan sonra lobide Misafir görünür (Oyuncu değil)',G.cfg.name==='Misafir',JSON.stringify(G.cfg.name));
done();
