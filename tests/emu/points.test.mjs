// Kalite planı P0 (J2): çıkışta puan güvenliği, onaysız kayıt, iki sekme, saat/hafta, eşleştirme
import * as G from './game.mjs';
import {ok,pw,sleep,raw,setF,waitP,reset,done,WKN,DKN} from './common.mjs';
await reset();
await G.fbLoad();const F=G.F(),A=G.ACC;
const pend=uid=>Object.assign({pts:0,t:0,g:0},G.store.get('acPend_'+uid,{})||{});
const fly=uid=>G.store.get('acFly_'+uid,null);
const run=async(ms=0)=>{G.LB.runT=performance.now()-ms;G.LB.cnt=false;G.LB.rd=0;G.LB.pz=0;await G.acOpen(true);await A.q};
const signIn=async(name,pass)=>{await G.accSignIn(name,pass);await waitP(()=>A.p&&A.user)};
const clearLog=()=>{G.LOG.length=0};
const W=()=>WKN(Date.now()),D=()=>DKN(Date.now());

// --- 1. Bekleyen puanla çıkış: puan kaydedilir, doğru mesajlar çıkar
const p1=pw();await G.accSignUp('puan1',p1);await waitP(()=>A.p);const U1=A.user.uid;
await run(8000);ok('Koşu açılır',!!A.run);
G.acBank(2000);ok('Puan önce cihazda bekler',pend(U1).pts===2000,JSON.stringify(pend(U1)));
await sleep(4500);clearLog();
let st=await G.accSignOut();let p=await raw('players/'+U1);
ok('Çıkışta puan kaydedilir',st==='ok'&&p.points===2000&&p.earned===2000,st+' '+p.points);
ok('Çıkışta oyun ve süre kaydedilir',p.games===1&&p.time>=4,p.games+'/'+p.time);
ok('Haftalık ve günlük puan aynı kayıtta yazılır',p.wk===W()&&p.wpts===2000&&p.dk===D()&&p.dpts===2000&&p.dg===1,JSON.stringify({wk:p.wk,wpts:p.wpts,dk:p.dk,dpts:p.dpts,dg:p.dg}));
ok('Bekleyen puan sıfırlanır, onaysız kayıt kalmaz',pend(U1).pts===0&&!fly(U1),JSON.stringify(pend(U1)));
ok('"Kaydediliyor" ve "Bütün puanların kaydedildi" mesajları',G.LOG.includes('Puanların kaydediliyor…')&&G.LOG.includes('Bütün puanların kaydedildi.'),JSON.stringify(G.LOG));
ok('Çıkış tamamlanır',!A.user&&A.pendUid==null);

// --- 2. Sunucu tavanını aşan puan: kalan kısım bu hesabın adına cihazda kalır, başka hesaba geçmez
await signIn('puan1',p1);await run(0);G.acBank(6000);await sleep(4200);clearLog();
st=await G.accSignOut();p=await raw('players/'+U1);const left=pend(U1).pts;
ok('Tavan aşılınca kaydedilebilen kısım yazılır, kalanı cihazda kalır',st==='ok'&&p.points>2000&&p.points<8000&&left===8000-p.points,`${p.points} + bekleyen ${left}`);
ok('Kalan puan için doğru mesaj, yanlış "hepsi kaydedildi" yok',G.LOG.some(x=>x.includes('puanın bu cihazda bekliyor'))&&!G.LOG.includes('Bütün puanların kaydedildi.'),JSON.stringify(G.LOG));
const p2=pw();await G.accSignUp('puan2',p2);await waitP(()=>A.p);const U2=A.user.uid;
ok('Aynı cihazda başka hesap: diğerinin bekleyen puanını görmez',A.pend.pts===0&&pend(U1).pts===left);
await run(0);await sleep(3200);st=await G.accSignOut();
ok('Başka hesabın çıkışı ilk hesabın bekleyenine dokunmaz',pend(U1).pts===left&&(await raw('players/'+U2)).points===0,st);
await setF('config/game',{maxRate:100000,flagRate:400});
await signIn('puan1',p1);A.cfg.maxRate=100000;await run(0);await sleep(3200);await G.accSignOut();p=await raw('players/'+U1);
ok('Aynı hesapla tekrar girince bekleyen puan bir kez kaydedilir',p.points===8000&&pend(U1).pts===0,p.points+' bekleyen '+pend(U1).pts);

// --- 3. İnternet yokken çıkış: puan silinmez, doğru mesaj; bağlanınca bir kez yazılır
await signIn('puan1',p1);A.cfg.maxRate=100000;await run(6000);G.acBank(1500);await sleep(2500);
await F.disableNetwork(A.db);clearLog();const t0=Date.now();
st=await G.accSignOut();
ok('Bağlantı yokken çıkış "offline" döner',st==='offline',st+' '+Math.round((Date.now()-t0)/1000)+' sn');
ok('"İnternet bağlantısı yok…" mesajı, başarı mesajı yok',G.LOG.includes('İnternet bağlantısı yok. Bekleyen puanların bu cihazda saklanıyor.')&&!G.LOG.includes('Bütün puanların kaydedildi.'),JSON.stringify(G.LOG));
ok('Bekleyen puan ve onaysız kayıt cihazda kalır',pend(U1).pts===1500&&!!fly(U1),JSON.stringify(pend(U1)));
await F.enableNetwork(A.db);
await signIn('puan1',p1);A.cfg.maxRate=100000;await waitP(async()=>pend(U1).pts===0||!fly(U1),15000);
await run(0);await sleep(1500);await G.accSignOut();p=await raw('players/'+U1);
ok('Bağlantı gelince puan bir kez kaydedilir (çift sayım yok)',p.points===9500&&pend(U1).pts===0&&!fly(U1),p.points+' bekleyen '+pend(U1).pts);

// --- 4. Kayıt sunucuya ulaştı ama cevap gelmedi; aynı kayıt tekrar denenir
await signIn('puan1',p1);A.cfg.maxRate=100000;await run(3000);G.acBank(700);await sleep(2700);
const before=pend(U1),oldRun=A.run;st=await G.acCheckpoint(true);
const after=await raw('players/'+U1),landedRun=await raw(`players/${U1}/runs/${oldRun}`);
ok('Kayıt yapıldı',st==='ok'&&after.points===10200&&landedRun.open===false,st+' '+after.points);
// sekme cevabı almadan kapanmış gibi: bekleyen eski haline, onaysız kayıt geri konur
G.store.set('acPend_'+U1,before);G.store.set('acFly_'+U1,{uid:U1,run:oldRun,sc:landedRun.score,tm:Math.floor(before.t),g:before.g>0?1:0});A.run=oldRun;
st=await G.acCheckpoint(true);p=await raw('players/'+U1);
ok('Aynı kayıt tekrar denenince puan ikinci kez eklenmez',p.points===10200&&pend(U1).pts===0&&!fly(U1),st+' '+p.points+' bekleyen '+pend(U1).pts);
ok('Haftalık puan da ikinci kez eklenmez',p.wpts===10200,String(p.wpts));
// sunucuya ulaşmamış kayıt: koşu açık, puan bekleyende kalır ve bir kez yazılır
G.acBank(300);const openRun=A.run;G.store.set('acFly_'+U1,{uid:U1,run:openRun,sc:300,tm:0,g:0});
const fr=await G.acResolveFly(U1);ok('Ulaşmamış kayıt "açık" bulunur, puan silinmez',fr==='open'&&pend(U1).pts===300&&!fly(U1),fr);
await sleep(2700);st=await G.acCheckpoint(true);p=await raw('players/'+U1);ok('Sonra bir kez kaydedilir',p.points===10500&&pend(U1).pts===0,st+' '+p.points);
await G.accSignOut();

// --- 5. İki sekme aynı hesapta, aynı anda kayıt
const G2=await import('./game.mjs?tab=2');await G2.fbLoad();const A2=G2.ACC;
await signIn('puan1',p1);A.cfg.maxRate=100000;await run(0);
await G2.accSignIn('puan1',p1);await waitP(()=>A2.p&&A2.user);A2.cfg.maxRate=100000;
G2.LB.runT=performance.now();await G2.acOpen(true);await A2.q;
G.acBank(300);G2.acBank(400);
ok('İki sekmenin bekleyen puanı birbirini ezmez',pend(U1).pts===700,JSON.stringify(pend(U1)));
await sleep(2700);
for(let i=0;i<6&&pend(U1).pts!==0;i++){await Promise.all([G.acCheckpoint(true),G2.acCheckpoint(true)]);await sleep(2700)}
p=await raw('players/'+U1);
ok('İki sekmeden aynı anda kayıt: puan tam bir kez eklenir',p.points===11200&&pend(U1).pts===0,p.points+' bekleyen '+pend(U1).pts);
await G2.accSignOut();await G.accSignOut();

// --- 6. Yanlış saatli cihaz ve hafta/gün dönümü
await signIn('puan1',p1);A.cfg.maxRate=100000;
A.skew=7*86400000;await run(0);G.acBank(900);await sleep(2700);
const pb=(await raw('players/'+U1)).points;st=await G.acCheckpoint(true);p=await raw('players/'+U1);
ok('Saati 1 hafta ileri cihaz: sunucu saatine göre doğru haftaya yazılır',st==='ok'&&p.points===pb+900&&p.wk===W()&&p.wpts===11200+900,`${st} ${p.points} wk ${p.wk}/${W()} wpts ${p.wpts}`);
ok('Cihaz saati sunucuya göre düzeltilir',Math.abs(A.skew)<60000,String(A.skew));
await setF('players/'+U1,{wk:W()-1,wpts:5000,dk:D()-1,dpts:4000,dt:300,dg:9});
G.acBank(250);await sleep(2700);st=await G.acCheckpoint(true);p=await raw('players/'+U1);
ok('Yeni hafta/gün: sayaç geçen dönemin üstüne eklenmez, sıfırdan başlar',p.wk===W()&&p.wpts===250&&p.dk===D()&&p.dpts===250&&p.dg<=1,JSON.stringify({wk:p.wk,wpts:p.wpts,dk:p.dk,dpts:p.dpts,dg:p.dg}));
// v3.85: cihazdaki kayıt eskiyse (başka hafta/gün sanıyorsa) sayaç yine doğru yazılır, puan kaybolmaz
{const before=await raw('players/'+U1);A.p.wk=W()-1;A.p.dk=D()-1;G.acBank(300);await sleep(2700);st=await G.acCheckpoint(true);p=await raw('players/'+U1);
ok('Eski yerel kayıtla kapanış: haftalık/günlük sunucudakinin üstüne eklenir',st==='ok'&&p.points===before.points+300&&p.wpts===before.wpts+300&&p.dpts===before.dpts+300,`${st} ${p.points}/${before.points} wpts ${p.wpts}/${before.wpts}`);}
// v3.85: eski sürüm gibi sayaçlara dokunmadan puanlı kapanış reddedilir (haftalık eksik sayılmasın)
{await sleep(2700);const rid=A.run,b=F.writeBatch(A.db);b.update(F.doc(A.db,'players',U1,'runs',rid),{open:false,score:200,end:F.serverTimestamp()});
 b.update(F.doc(A.db,'players',U1),{run:null,points:F.increment(200),earned:F.increment(200),cur:F.increment(200),time:F.increment(2),games:F.increment(1),lastAt:F.serverTimestamp()});
 let c=null;try{await b.commit()}catch(x){c=x}ok('Kurallar: puanlı koşu haftalık/günlük sayaçsız kapanamaz',c&&String(c.code).includes('permission'),c&&c.code);}
await G.accSignOut();

// --- 7. Eşleştirme: haftalık/günlük ve cihazda bekleyen puan taşınır, yarıda kalan eşleştirme tamamlanır
const po=pw();await G.accSignUp('eskip',po);await waitP(()=>A.p);const O=A.user.uid;await G.accSignOut();
await setF('players/'+O,{points:1200,earned:1200,wk:W(),wpts:1200,dk:D(),dpts:300,dt:50,dg:2,games:5,time:600});
G.store.set('acPend_'+O,{pts:250,t:10,g:1});
const pn=pw();await G.accSignUpMail('YeniP','yenip@test.com',pn);await waitP(()=>A.p&&A.p.name==='YeniP');const N=A.user.uid;
await setF('players/'+N,{wk:W(),wpts:100,dk:D()-1,dpts:999,dt:77,dg:3});
await waitP(()=>A.p&&A.p.wpts===100);
// eşleştirme yarıda kalmış gibi: eski hesap bağlantı kaydını yazmış, birleştirme yapılmamış
await G2.accSignIn('eskip',po);await waitP(()=>A2.p&&A2.user&&A2.user.uid===O);
const snap=(await G2.F().getDoc(G2.F().doc(A2.db,'players',O))).data();
let e=null;try{await G2.F().setDoc(G2.F().doc(A2.db,'links',O),{to:N,at:G2.F().serverTimestamp(),snap:{...snap,points:99999999}})}catch(x){e=x}
ok('Kurallar: sahte yedekle bağlantı kaydı reddedilir',e&&String(e.code).includes('permission'),e&&e.code);
await G2.F().setDoc(G2.F().doc(A2.db,'links',O),{to:N,at:G2.F().serverTimestamp(),snap});
e=null;try{await G2.F().updateDoc(G2.F().doc(A2.db,'players',O),{points:G2.F().increment(5000),earned:G2.F().increment(5000),lastAt:G2.F().serverTimestamp()})}catch(x){e=x}
ok('Bağlanmış eski hesap artık puan yazamaz',e&&String(e.code).includes('permission'),e&&e.code);
await G2.F().signOut(A2.auth);
G.LB.runT=0;let o=null;e=null;try{o=await G.accLink('eskip',po)}catch(x){e=x}
ok('Yarıda kalan eşleştirme tamamlanır',!!o,e&&(e.code||e.message));
p=await raw('players/'+N);
ok('Toplam puan bir kez taşınır',p.points===1200&&p.earned===1200,String(p.points));
ok('Haftalık puan toplanır',p.wk===W()&&p.wpts===1300,`${p.wk} ${p.wpts}`);
ok('Günlük: sadece bugünün verisi, eski gün eklenmez',p.dk===D()&&p.dpts===300&&p.dt===50&&p.dg===2,JSON.stringify({dk:p.dk,dpts:p.dpts,dt:p.dt,dg:p.dg}));
ok('Eski hesabın cihazda bekleyen puanı yeni hesaba geçer',pend(N).pts===250&&pend(N).g===1&&G.store.get('acPend_'+O,null)===null,JSON.stringify(pend(N)));
const lk=await raw('links/'+O);ok('Bağlantı kaydında eski hesabın yedeği var',lk&&lk.to===N&&lk.snap&&lk.snap.points===1200,lk&&JSON.stringify({to:lk.to,pts:lk.snap&&lk.snap.points}));
ok('Eski hesap kaydı silinir',(await raw('players/'+O))===null);
e=null;try{await G.accLink('eskip',po)}catch(x){e=x}p=await raw('players/'+N);
ok('İkinci eşleştirme denemesi puanı tekrar eklemez',!!e&&p.points===1200&&pend(N).pts===250,e&&e.code);
await A.q;await run(0);await sleep(2700);await G.accSignOut();p=await raw('players/'+N);
ok('Taşınan bekleyen puan yeni hesaba bir kez kaydedilir',p.points===1450&&pend(N).pts===0,String(p.points));
done();
