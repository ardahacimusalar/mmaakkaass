// index.html'den menü/ayar/bildirim fonksiyonlarını olduğu gibi çekip node'da sınar (tarayıcı gerekmez).
// çalıştır: node tests/ui.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const S=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const cut=(a,b)=>{const i=S.indexOf(a);assert.ok(i>=0,'bulunamadı: '+a);const j=S.indexOf(b,i);assert.ok(j>i,'son bulunamadı: '+b);return S.slice(i,j)};
const line=re=>{const m=S.match(re);assert.ok(m,'yok: '+re);return m[0]};
let n=0;const t=(name,f)=>{f();n++;console.log('PASS',name)};

// --- ayar temizliği ---
const SAN=cut('// bozuk ya da eski sürümden kalan ayarlar','let car=newCar(cfg.car);');
const DEF={map:'oto',wx:'rnd',name:'',car:0,dens:1,steer:'kb',sens:1,ksens:1,assist:true,tcs:true,vol:0.7,gbx:'auto',pix:0,cam:0,mb:true,esp:true,v:2};
const san=(stored,touch=false)=>{const ctx={cfg:Object.assign({},DEF,stored),PS:new Array(12).fill({}),LV:[{},{},{}],isTouch:touch,clamp:(v,a,b)=>v<a?a:v>b?b:v};vm.runInNewContext(SAN,ctx);return ctx.cfg};
t('ayar: geçerli değerler aynen kalır',()=>{const c=san({car:5,dens:2,pix:1,cam:3,sens:1.4,vol:0.3,gbx:'manual',steer:'mouse',name:'Arda',map:'kar',wx:'fog',tilt0:12.5});assert.deepEqual([c.car,c.dens,c.pix,c.cam,c.sens,c.vol,c.gbx,c.steer,c.name,c.map,c.wx,c.tilt0],[5,2,1,3,1.4,0.3,'manual','mouse','Arda','kar','fog',12.5])});
t('ayar: aralık dışı araba/yoğunluk/kamera varsayılana döner (menü çökmez)',()=>{const c=san({car:99,dens:7,cam:9,pix:5});assert.deepEqual([c.car,c.dens,c.cam,c.pix],[0,1,0,0])});
t('ayar: yazı olarak kaydedilmiş sayı ("1") kabul edilmez, dens+harita toplamı bozulmasın',()=>{const c=san({dens:'1',car:'3'});assert.equal(c.dens,1);assert.equal(typeof c.dens,'number');assert.equal(c.car,0)});
t('ayar: NaN/null kaydırıcılar varsayılana, aralık dışı olan kenara çekilir',()=>{const c=san({sens:null,vol:'x',ksens:5});assert.equal(c.sens,1);assert.equal(c.vol,0.7);assert.equal(c.ksens,1.6)});
t('ayar: tanımsız direksiyon türü cihaza göre düzelir',()=>{assert.equal(san({steer:'joy'}).steer,'kb');assert.equal(san({steer:'joy'},true).steer,'touch')});
t('ayar: isim yazı değilse boşalır, bozuk tercih silinir',()=>{const c=san({name:42,carPref:77,mapPref:3});assert.equal(c.name,'');assert.ok(!('carPref'in c));assert.ok(!('mapPref'in c))});

// --- araba/yol/hava tercihi (hesap yüklenmeden seçim silinmesin) ---
const PREF=cut('function prefFix(){','function syncAll(){');
const SHOPL=line(/SHOP=\[[^\]]*\]/);
const UNLID=line(/const unlId=[^\n]*/),UNLK=line(/const unlocked=[^\n]*/),CL=line(/carLocked=i=>[^;]*;/);
const mkPref=()=>{const ctx={cfg:{car:0,map:'oto',wx:'rnd'},saves:0,ACC:{user:null,p:null},accKnown:false,PS:[{id:'a'},{id:'b'},{id:'civic'}]};ctx.saveCfg=()=>{ctx.saves++};
 vm.runInNewContext('var '+SHOPL+';'+UNLID+';'+UNLK+';var '+CL+'\n'+PREF+';this.prefFix=prefFix',ctx);return ctx};
t('tercih: açılışta (hesap yüklenmeden) Civic seçimi silinmez, hesap gelince geri gelir',()=>{const x=mkPref();x.cfg.car=2;x.cfg.map='kar';x.cfg.wx='fog';
 x.prefFix();assert.equal(x.cfg.car,0);assert.equal(x.cfg.carPref,2);assert.equal(x.cfg.mapPref,'kar');assert.equal(x.cfg.wxPref,'fog');
 x.accKnown=true;x.ACC.user={uid:'u'};x.prefFix();assert.equal(x.cfg.carPref,2,'profil gelmeden tercih durur');
 x.ACC.p={cars:['civic'],unl:['col','kar','w_fog']};x.prefFix();assert.equal(x.cfg.car,2);assert.equal(x.cfg.map,'kar');assert.equal(x.cfg.wx,'fog');assert.ok(!('carPref'in x.cfg))});
t('tercih: hesapta olmayan araba gerçekten kilitliyse tercih silinir',()=>{const x=mkPref();x.cfg.car=2;x.prefFix();x.accKnown=true;x.ACC.user={uid:'u'};x.ACC.p={cars:[],unl:[]};x.prefFix();assert.equal(x.cfg.car,0);assert.ok(!('carPref'in x.cfg))});
t('tercih: misafir belli olunca kilitli seçim sıfırlanır (tercih kalmaz)',()=>{const x=mkPref();x.cfg.car=2;x.accKnown=true;x.prefFix();assert.equal(x.cfg.car,0);assert.ok(!('carPref'in x.cfg))});
t('tercih: açık araba seçiliyse hiçbir şey değişmez, kayıt yazılmaz',()=>{const x=mkPref();x.cfg.car=1;x.prefFix();assert.equal(x.cfg.car,1);assert.equal(x.saves,0)});

// --- bildirim: menüdeyken HUD kuyruğuna yığılmaz ---
const NOTE=line(/function notify\(t,col,life\)\{[^\n]*/);
const mkN=(state,uiOpen)=>{const ctx={state,uiOpen,notes:[],shown:[]};ctx.menuNote=(t,c,l)=>ctx.shown.push([t,l]);vm.runInNewContext(NOTE+';this.notify=notify',ctx);return ctx};
t('bildirim: ana menüde sadece menü şeridine gider, sonraki sürüşe kalmaz',()=>{const x=mkN('menu',true);x.notify('Oyun bitti','#fff',7);assert.equal(x.notes.length,0);assert.deepEqual(x.shown,[['Oyun bitti',7]])});
t('bildirim: sürüşte HUD kuyruğuna gider',()=>{const x=mkN('run',false);x.notify('Başarım: İlk Makas','#ffd84a',5);assert.equal(x.notes.length,1);assert.equal(x.shown.length,0)});
t('bildirim: yola çıkarken (state run, menü henüz kapanmamış) HUD da gösterir',()=>{const x=mkN('run',true);x.notify('Otoban');assert.equal(x.notes.length,1);assert.equal(x.shown.length,1)});

// --- v3.85: sürerken başarım bildirimi yok, kaza/koşu sonunda sayılır ---
const AG=cut('function achGive(id){','function achScan(){'),ART=line(/const achRunTxt=[^\n]*/);
const mkA=(state,acc=true)=>{const ctx={state,RUN:{achN:0},AS:{got:new Set(),nw:[],nT:0,sT:0},ACH_BY:new Map([['a',{n:'A'}],['b',{n:'B'}]]),store:{set(){}},AK:()=>'k',notes:[],pushes:0,
 fmt:n=>String(n),accOn:()=>acc,AU:{tick(){}},setTimeout:(f)=>{ctx._f=f;return 1},clearTimeout(){}};ctx.notify=(t)=>ctx.notes.push(t);ctx.achPush=()=>ctx.pushes++;ctx.achBadge=()=>{};
 vm.runInNewContext(AG+';'+ART+';this.achGive=achGive;this.achRunTxt=achRunTxt',ctx);return ctx};
t('başarım: sürüşte açılınca bildirim çıkmaz, koşu sayacı artar, hesaba yine yazılır',()=>{const x=mkA('run');x.achGive('a');x.achGive('b');x.achGive('a');
 assert.equal(x.RUN.achN,2);assert.equal(x.AS.nw.length,0);x._f&&x._f();assert.equal(x.notes.length,0);assert.equal(x.pushes,1)});
t('başarım: kaza ekranında da bildirim yok',()=>{const x=mkA('crash');x.achGive('a');assert.equal(x.RUN.achN,1);x._f&&x._f();assert.equal(x.notes.length,0)});
t('başarım: menüde açılan başarım eskisi gibi bildirilir',()=>{const x=mkA('menu');x.achGive('a');x._f();assert.equal(x.notes.length,1);assert.equal(x.RUN.achN,0)});
t('başarım: koşu sonu yazısı sayıyı verir, hesapsızken ödül cümlesi yok',()=>{const x=mkA('run');assert.equal(x.achRunTxt(),'');x.RUN.achN=3;assert.match(x.achRunTxt(),/Bu koşuda 3 başarım kazandın, ödüllerini/);
 const y=mkA('run',false);y.RUN.achN=1;assert.equal(y.achRunTxt(),' Bu koşuda 1 başarım kazandın.')});
t('kaza paneli: Pitten devam et ve Ana menü düğmeleri var, kaza artık kendiliğinden pite dönmüyor',()=>{assert.match(S,/id="crashP"/);assert.match(S,/id="crPit"[^>]*>Pitten devam et</);assert.match(S,/id="crMenu"/);
 assert.match(S,/crashT>2\.8&&!uiOpen\)crashOpen\(\)/);assert.doesNotMatch(S,/crashT>2\.8[^;]*toPit\(/)});
t('toplu toplama: düğme ve çekirdek fonksiyon var',()=>{assert.match(S,/id="achAll"/);assert.match(S,/async function acClaimAll\(ids\)/)});

// --- v3.87: masaüstünde Alt ön kaldırma yalnız gazla birlikte (Alt+W); telefondaki düğme gaz + 100 HP verir ---
const INL=line(/ const mP=cfg\.steer[^\n]*wlyD[^\n]*/),IBL=line(/ I\.boost=live[^\n]*I\.wly=[^\n]*/);
const mkIn=(k,bike=true)=>{const ctx={cfg:{steer:'kb',gbx:'auto'},car:{si:bike?9:0},isBike:i=>i===9,live:true,port:false,k,I:{}};vm.runInNewContext(INL+IBL+';this.thrK=thrK',ctx);return ctx};
t('ön kaldırma: masaüstünde Alt tek başına gaz vermez, ön kaldırmaz, 100 HP açmaz',()=>{const x=mkIn({AltLeft:true});assert.equal(x.thrK,0);assert.equal(x.I.wly,false);assert.equal(x.I.boost,false)});
t('ön kaldırma: Alt+W ön kaldırır ama 100 HP açmaz; Ctrl artık ön kaldırmaz',()=>{const x=mkIn({KeyW:true,AltLeft:true});assert.equal(x.thrK,1);assert.equal(x.I.wly,true);assert.equal(x.I.boost,false);
 assert.equal(mkIn({KeyW:true,ControlLeft:true}).I.wly,false)});
t('ön kaldırma: yukarı ok + sağ Alt ve W + X de çalışır, araba için yok',()=>{assert.equal(mkIn({ArrowUp:true,AltRight:true}).I.wly,true);assert.equal(mkIn({KeyW:true,KeyX:true}).I.wly,true);assert.equal(mkIn({KeyW:true,AltLeft:true},false).I.wly,false)});
t('ön kaldırma: telefondaki ÖN KALDIR düğmesi eskisi gibi gaz + 100 HP + ön kaldır',()=>{const x=mkIn({TWly:true});assert.equal(x.thrK,1);assert.equal(x.I.wly,true);assert.equal(x.I.boost,true);
 assert.match(S,/class="tb drv wly" data-h="TWly"/);assert.match(S,/'TBoost','TWly','KeyX'/);assert.match(S,/<kbd>Alt<\/kbd>Motorda ön kaldır/)});
t('Alt: sürerken keydown ve keyup engellenir (Chrome menüsü/adres çubuğu/geri açılmaz), Alt basılıyken sayfadan çıkış sorulur',()=>{
 assert.match(S,/\(e\.altKey\|\|c==='AltLeft'\|\|c==='AltRight'\)&&\(state==='run'\|\|state==='crash'\)&&!uiOpen\)e\.preventDefault\(\)/);
 assert.match(S,/addEventListener\('keyup',e=>\{keys\[e\.code\]=false;if\(\(e\.code==='AltLeft'/);assert.match(S,/addEventListener\('beforeunload',e=>\{if\(\(keys\.AltLeft\|\|keys\.AltRight\)/)});

console.log(n+' test geçti');
