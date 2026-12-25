// BF-32…41 (23 Ara): online wheelie ve ECU alevi, dizel alevi, çarpışma paneli Enter, online menü dönüşü, test modu Özelleştir,
// Devam kaydırması, manuel vites koruması, eksik direksiyon satırları, yolcu "(sen)" satırı. Tarayıcı gerekmez.
// çalıştır: node tests/ui/bf32_41.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const S=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let n=0;const t=(name,f)=>{f();n++;console.log('PASS',name)};
const fnBody=(head)=>{const i=S.indexOf(head);assert.ok(i>=0,head+' yok');let d=0,j=S.indexOf('{',i);for(let k=j;k<S.length;k++){if(S[k]==='{')d++;else if(S[k]==='}'){d--;if(!d)return S.slice(i,k+1)}}};
const blockAt=(head)=>{const i=S.indexOf(head);assert.ok(i>=0,head+' yok');let d=0,j=S.indexOf('{',i);for(let k=j;k<S.length;k++){if(S[k]==='{')d++;else if(S[k]==='}'){d--;if(!d)return S.slice(i,k+1)}}};

t('BF-32: motorun ön kalkışı (pitch) 14. alanda gider, alıcı okur, uzak motor kullanır',()=>{
 assert.match(S,/isBike\(car\.si\)\?r3\(car\.lean\|\|0\):0,isBike\(car\.si\)\?r3\(car\.pitch\|\|0\):0\]/);
 assert.match(S,/if\(q\.length>=14\)r\.pi=clamp\(\+q\[13\],0,1\.4\);else delete r\.pi/);
 assert.match(S,/pitch:r\.pi!=null&&isBike\(r\.c\)\?/);
 assert.match(fnBody('function bikePose(ud,g,o)'),/o\.pitch/)});

// flameUpd'yi gerçek koddan alıp uzak araç kod parçasını çalıştırır
const flame=fnBody('function flameUpd(st,gear,thr,rpm,max,cuts,dt,pc,hc)');
const remote=blockAt('if(!(PS[r.c].dsl&&!r.ec&&!PS[r.c].pb&&!PS[r.c].fpop))');
const pbSrc=S.slice(S.indexOf('const PBK='),S.indexOf('let HCF='));
const runRemote=(spec,ec,frames)=>{const ctx={PS:[spec],PDEF:[{}],FDT:1/60,rm:{},draws:0,Math,SND:{},clamp01:x=>Math.max(0,Math.min(1,x))};vm.createContext(ctx);
 vm.runInContext('var HCF=0;'+pbSrc+';'+flame+';function drawFlame(){draws++};var r={c:0,ec:'+ec+',gear:3,thr:1,rpm:'+(spec.rpmMax-10)+',cuts:0,_fs:{}};',ctx);
 let restored=true;for(let f=0;f<frames;f++){vm.runInContext('if('+f+'%5===0)r.cuts++;HCF=0.123;'+remote+';if(HCF!==0.123)throw new Error("HCF bozuldu")',ctx)}return ctx.draws};
t('BF-41: ECU\'suz dizel (yerel ve uzak) alev atmaz, Hard cut takılı dizel atar',()=>{
 assert.match(S,/const fk=live&&!\(car\.spec\.dsl&&!car\.spec\.ecu&&!car\.spec\.pb(&&!car\.spec\.fpop)?\)\?flameUpd\(/);// v4.27: Fiesta (fpop) of dizel ama Fiorino patlatmasıyla alev atar
 assert.equal(runRemote({dsl:1,rpmMax:5000},0,600),0,'ECU\'suz dizel uzakta alev atmamalı');
 assert.ok(runRemote({dsl:1,rpmMax:5000},1,600)>0,'Hard cut dizel alev atmalı');
 assert.ok(runRemote({dsl:1,pb:2000,rpmMax:5000},0,600)>0,'v4.17: pop bang\'li dizel (Fiesta) ECU\'suz da alev atmalı')});
t('BF-33: uzak aracın alevi ECU\'ya göre: Hard cut her kesişte, yerel HCF bozulmaz',()=>{
 assert.match(S,/r\.ec=pr\.ec===1\?1:0/);assert.match(S,/\],ec:car\.spec\.ecu\?1:0,/);
 const hc=runRemote({rpmMax:7000},1,600),st=runRemote({rpmMax:7000},0,600);
 assert.ok(hc>0&&st>0,'iki durumda da alev var '+hc+' '+st);
 // Hard cut: alev yalnız kesişlerde (120 kesiş, kısa alev), stok ise rastgele ve daha sık değil
 assert.ok(hc<=120*7,'Hard cut alevi kesişlere bağlı '+hc)});

t('BF-34: çarpışma panelinde odaktaki başka buton Enter/Space ile kendi işini yapar',()=>{
 const i=S.indexOf("if(!$('crashP').classList.contains('hide')){");const seg=S.slice(i,i+600);
 assert.match(seg,/fe\.tagName==='BUTTON'&&fe!==\$\('crPit'\)&&\$\('crashP'\)\.contains\(fe\)\)\{e\.preventDefault\(\);fe\.click\(\);return\}/);
 assert.ok(seg.indexOf('fe.click()')<seg.indexOf('crashPit()'),'buton kontrolü crashPit\'ten önce')});

t('BF-35: odadayken koşudan çıkınca lobiye dönülür',()=>{
 const h=fnBody('function homeOrLobby()');const ctx={online:{on:true},seen:[]};vm.createContext(ctx);
 vm.runInContext(h+';function show(x){seen.push(x)};function renderOnlineUI(){seen.push("ui")};homeOrLobby();online.on=false;homeOrLobby()',ctx);
 assert.deepEqual([...ctx.seen],['online','ui','home']);
 assert.doesNotMatch(fnBody('function runOver(msg)'),/show\('home'\)/);
 const pm=S.slice(S.indexOf("$('pMenu').addEventListener"),S.indexOf('// leaderboard'));assert.doesNotMatch(pm,/show\('home'\)/);assert.match(pm,/homeOrLobby\(\)/)});

t('BF-36: test sürüşüne seçilen kilitli arabada Özelleştir gizli',()=>{
 assert.match(fnBody('function renderMods()'),/mb\.classList\.toggle\('hide',cfg\.rmode==='test'&&RUN\.tc!=null\)/)});

t('BF-37: Devam seçili (.on) karta kaydırır',()=>{
 const i=S.indexOf("$('custDone').addEventListener");const seg=S.slice(i,i+400);assert.match(seg,/#cars \.carc\.on/);assert.doesNotMatch(seg,/carc\.sel/);
 assert.match(S,/b\.classList\.toggle\('on',on\)/,'seçili kart .on alır')});

t('BF-38: manuel vites yüksek hızda motoru aşacak alt vitese inmez, normal hızda iner',()=>{
 const sg=fnBody('function shiftGear(d)');const ctx={TAU:Math.PI*2,Math,AU:{shift(){},burst(){}}};vm.createContext(ctx);
 vm.runInContext('var car;'+sg+';globalThis.SG=shiftGear;globalThis.setCar=c=>car=c;',ctx);
 const spec={rw:0.33,fd:3.1,rpmMax:8500,gears:[3.35,2.2,1.62,1.27,1.03,0.85,0.6361]};
 const c={spec,gear:6,u:390/3.6,shT:0};ctx.setCar(c);for(let k=0;k<6;k++)ctx.SG(-1);
 const rpmIn=g=>c.u/spec.rw*spec.gears[g-1]*spec.fd*60/(Math.PI*2);assert.ok(c.gear>=5&&rpmIn(c.gear)<=spec.rpmMax+150,'390 km/s\'te gear '+c.gear);
 const c2={spec,gear:6,u:40/3.6,shT:0};ctx.setCar(c2);for(let k=0;k<6;k++)ctx.SG(-1);assert.equal(c2.gear,1,'40 km/s\'te 1. vitese inmeli')});

t('BF-39: her aracın kendi direksiyon satırı var, eski satırlar aynı, yeni satır Supra\'dan yumuşak değil',()=>{
 const i=S.indexOf('const STG=[');const j=S.indexOf('].map((r,i,A)=>',i);const raw=JSON.parse(JSON.stringify(vm.runInContext('['+S.slice(i+11,j)+']',vm.createContext({}))));
 const nPS=(S.slice(S.indexOf('const PS=['),S.indexOf('const DRV=')).match(/\{id:'/g)||[]).length;
 assert.equal(raw.length-1,nPS,'STG satırı = araç sayısı');
 assert.deepEqual(raw[1],[1.06,1.21,1.32,1.49,1.61,1.73,1.89],'Supra satırı aynı');assert.deepEqual(raw[7],[1.02,1.09,1.10,1.14,1.27,1.33,1.40],'Civic satırı aynı');
 for(let k=8;k<raw.length;k++)raw[k].forEach((v,c)=>assert.ok(v>=raw[1][c]-1e-9,'satır '+(k-1)+' sütun '+c))});

t('BF-40: yolcuyken tabloda sahte (sen) satırı yok',()=>{
 assert.match(fnBody('function renderBoard()'),/if\(state!=='ride'\)rows\.push\(\{n:\(cfg\.name\|\|'Oyuncu'\)\+' \(sen\)'/)});

console.log(n+' PASS');
