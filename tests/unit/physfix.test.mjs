// node tests/unit/physfix.test.mjs — index.html içindeki saf fonksiyonları (FPS ölçümü, kalite kademesi, kare sınırı,
// fizik sıfırlama, görünen/fizik ağırlık) olduğu gibi çekip dener. Tarayıcı gerektirmez.
import fs from 'node:fs';import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const grab=(re,name)=>{const m=html.match(re);if(!m)throw new Error(name+' bulunamadı');return m[0]};
const src=[
 grab(/const FM=\{[^\n]*\n/,'fpsTick'),
 grab(/function qualStep\([\s\S]*?\n return v\}\n/,'qualStep'),
 grab(/function frameGate\([^\n]*\n/,'frameGate'),
 grab(/const VPHYS0=[^\n]*\n/,'VPHYS0'),
 grab(/function resetVehiclePhysics\([^\n]*\n/,'resetVehiclePhysics'),
 grab(/const displayMass=[^\n]*\n/,'displayMass'),
 grab(/function modSpec\(i\)\{[\s\S]*?o\.modded=m;return o\}/,'modSpec'),
].join('\n');
const env={PS:[],MODF:{},mods:[]};
const api=new Function('env',`const PS=env.PS,MODF=env.MODF,myMods=()=>env.mods;${src};return{FM,fpsTick,qualStep,frameGate,VPHYS0,resetVehiclePhysics,displayMass,physicsMass,modSpec}`)(env);
let n=0;const ok=(name,f)=>{f();n++;console.log('PASS',name)};

ok('fpsTick: gerçek kare süresi 120/60/30/10 FPS',()=>{for(const f of [120,60,30,10]){const M={n:0,t:0,fps:60};for(let i=0;i<f*5;i++)api.fpsTick(M,1/f);assert.ok(Math.abs(M.fps-f)<0.01,f+' -> '+M.fps)}});
ok('fpsTick: fizikteki 0,05 sn kırpması ölçüme girmez (10 FPS 20 görünmez)',()=>{const M={n:0,t:0,fps:60};for(let i=0;i<50;i++)api.fpsTick(M,0.1);assert.ok(Math.abs(M.fps-10)<0.01)});
ok('fpsTick: tek 200 ms takılma 60 FPS ortalamayı 48 altına düşürmez',()=>{const M={n:0,t:0,fps:60};for(let i=0;i<300;i++)api.fpsTick(M,1/60);api.fpsTick(M,0.2);let mn=M.fps;for(let i=0;i<120;i++){api.fpsTick(M,1/60);mn=Math.min(mn,M.fps)}assert.ok(mn>=48,'min '+mn)});
ok('fpsTick: sekme arkadayken 5 sn boşluk yok sayılır',()=>{const M={n:0,t:0,fps:60};for(let i=0;i<120;i++)api.fpsTick(M,1/60);api.fpsTick(M,5);assert.ok(Math.abs(M.fps-60)<0.01)});

const runQ=(P,fpsAt,secs,v0)=>{let v=v0,ch=[];for(let t=0;t<secs;t+=1/60){const nv=api.qualStep(P,fpsAt(t),1/60,v);if(nv!==v)ch.push([+t.toFixed(2),nv]);v=nv}return{v,ch}};
const P0=()=>({lo:0,hi:0,cd:0,uw:6,su:99,sd:0});
ok('qualStep: kalıcı 40 FPS -> 1,5 sn sonra bir kademe, en az 0,6',()=>{const r=runQ(P0(),()=>40,30,1);assert.equal(r.ch[0][1],0.9);assert.ok(r.ch[0][0]>=1.4&&r.ch[0][0]<=1.6);assert.equal(r.v,0.6);r.ch.forEach(c=>assert.ok(c[1]>=0.6))});
ok('qualStep: 50 FPS (ölü bant) hiç değiştirmez',()=>{assert.equal(runQ(P0(),()=>50,60,0.8).ch.length,0)});
ok('qualStep: 60 FPS -> 6 sn sonra yükselir, en çok 1',()=>{const r=runQ(P0(),()=>60,60,0.6);assert.ok(r.ch[0][0]>=5.9&&r.ch[0][0]<=6.1);assert.equal(r.v,1);assert.ok(r.ch.every(c=>c[1]<=1))});
ok('qualStep: kademe değerleri 0,1 adımlı kalır (0,7000001 gibi kayma yok)',()=>{const r=runQ(P0(),()=>40,30,1);r.ch.forEach(c=>assert.equal(c[1],Math.round(c[1]*10)/10))});
ok('qualStep: 1,0 kademede 45, 0,9 kademede 60 FPS veren telefonda inip çıkma seyrekleşir',()=>{const P=P0();let v=1,ch=[];for(let t=0;t<300;t+=1/60){const nv=api.qualStep(P,v>0.95?45:60,1/60,v);if(nv!==v)ch.push(+t.toFixed(1));v=nv}
 // eski kodda ~8 sn'de bir; yeni kodda bekleme katlanır: 300 sn'de en çok 16 değişim (eskisi ~35) ve aralar büyür
 assert.ok(ch.length<=16,'değişim '+ch.length);const gaps=ch.slice(1).map((t,i)=>t-ch[i]);assert.ok(Math.max(...gaps)>=40&&gaps[1]<15,gaps.join(","))});
ok('qualStep: değişimden sonra 2,5 sn bekleme',()=>{const r=runQ(P0(),()=>30,6,1);assert.ok(r.ch.length>=2&&r.ch[1][0]-r.ch[0][0]>=2.5+1.4)});

const gateRate=(hz,cap)=>{const G={d:0};let c=0;const N=hz*20;for(let i=1;i<=N;i++){const t=i*1000/hz+((i*7919)%10-5)*0.1;if(api.frameGate(G,t,1000/cap))c++}return c/20};
// BF-52 (v4.33): sınır ekran yenilemesinin tam katında, kareler eşit aralıklı: 90 Hz'te 60 yerine 90 (11/22 ms'lik takılma yerine), 144 Hz'te 72
ok('frameGate: 60/90/120/144 Hz ekranda sürüşte 60/90/60/72, menüde ~30',()=>{const W={60:[60,30],90:[90,30],120:[60,30],144:[72,29]};for(const hz of [60,90,120,144]){assert.ok(Math.abs(gateRate(hz,60)-W[hz][0])<=1,hz+'Hz/60 -> '+gateRate(hz,60));assert.ok(Math.abs(gateRate(hz,30)-W[hz][1])<=1.5,hz+'Hz/30 -> '+gateRate(hz,30))}});

ok('resetVehiclePhysics: bütün fizik alanları sıfırlanır, konum/araç korunur',()=>{const c={spec:{id:'x'},si:3,x:5,y:900,a:0.3,pa:1,in:{thr:1,brk:1,kb:-0.8,kbH:0.5,steerN:0.6,hb:true,clutch:true,boost:true,wly:true,assist:true,tcs:false,esp:true,manual:true,mouse:true}};
 for(const k in api.VPHYS0)c[k]=typeof api.VPHYS0[k]==='boolean'?true:7.5;api.resetVehiclePhysics(c);
 for(const k in api.VPHYS0)assert.equal(c[k],api.VPHYS0[k],k);assert.equal(c.x,5);assert.equal(c.y,900);assert.equal(c.a,0.3);assert.equal(c.si,3);assert.equal(c.spec.id,'x');assert.ok(!('pa' in c));
 for(const k of['thr','brk','kb','kbH','steerN'])assert.equal(c.in[k],0,k);for(const k of['hb','clutch','boost','wly'])assert.equal(c.in[k],false,k);
 assert.equal(c.in.assist,true);assert.equal(c.in.manual,true);assert.equal(c.gear,1);assert.equal(c.eng,900);assert.equal(c.pitch,0);assert.equal(c.pv,0);assert.equal(c.wa,0);assert.equal(c.lean,0)});
ok('resetVehiclePhysics: stepCar içinde yazılan her araç alanı (konum hariç) listede',()=>{const i=html.indexOf('function stepCar');const j=html.indexOf('\nfunction ',i+10);const body=html.slice(i,j);
 const w=new Set([...body.matchAll(/\bc\.([A-Za-z_]\w*)\s*(?:[-+*/|&]?=(?!=)|\+\+|--)/g)].map(m=>m[1]));for(const k of['x','y','a'])w.delete(k);
 const miss=[...w].filter(k=>!(k in api.VPHYS0));assert.deepEqual(miss,[],'eksik: '+miss)});
ok('resetVehiclePhysics: pit, araç değişimi (startRun spawnAtPit), dev araç değişimi kullanıyor; spawnAtPit eski elle sıfırlamayı bırakmış',()=>{const sp=html.match(/function spawnAtPit\(p\)\{[\s\S]*?\n\}/)[0];assert.ok(sp.includes('resetVehiclePhysics(car)'));assert.ok(!sp.includes('car.eng=900'));
 assert.ok(/function toPit\([\s\S]*?spawnAtPit\(p\)/.test(html));assert.ok(/car=newCar\(ci\)[\s\S]{0,400}spawnAtPit\(0\)/.test(html));assert.ok(html.includes('car(i){car.spec=PS[i];car.si=i;resetVehiclePhysics(car)}'))});

ok('R250: garajda 180 kg, fizik 790 korunur; hafifletme ikisine oransal; diğerleri değişmez',()=>{
 const r250={id:'r250',bike:1,kgShow:180,m:790,L:1.38,hp:200,mu:1.25},egea={id:'egea',m:1150,L:2.6,hp:200,mu:1.3};env.PS.push(r250,egea);Object.assign(env.MODF,{r250:{e:1.1,w:0.5},egea:{e:1.2}});
 assert.equal(api.displayMass(r250),180);assert.equal(api.physicsMass(r250),790);assert.equal(api.displayMass(egea),1150);
 env.mods=[];assert.equal(api.displayMass(api.modSpec(0)),180);assert.equal(api.modSpec(0).m,790);
 env.mods=['wgt1'];const a=api.modSpec(0),b=api.modSpec(1);assert.equal(a.m,Math.round(790*(1-5/180)));assert.equal(a.kgShow,175);assert.equal(api.displayMass(a),175);
 assert.ok(Math.abs(a.kgShow/180-a.m/790)<0.01);assert.equal(b.m,1100);assert.equal(api.displayMass(b),b.m);assert.ok(!('kgShow' in b));assert.equal(r250.m,790);assert.equal(r250.kgShow,180)});
ok('stepCar: sıfırlanan araç (şahlanma/yatış/vites ortasında) taze araçla aynı sürüşü yapar (Egea, R250, Supra)',()=>{
 const a=html.indexOf('const TAU=Math.PI*2'),b=html.indexOf('function hash('),p=html.indexOf('const PS=['),i=html.indexOf('function stepCar'),j=html.indexOf('\n// collision helpers',i);
 const M=new Function(html.slice(a,b)+'\nconst ENV={grip:1};const window={};\n'+html.slice(p,j)+'\nreturn{PS,newCar,stepCar,resetVehiclePhysics};')();
 const base={mouse:false,lfs:false,arc:true,sg:0.8,assist:true,tcs:true,esp:true,manual:false,kb:0,steerN:0,hb:false,clutch:false,boost:false,wly:false};
 const run=(c,sec,inp)=>{for(let t=0;t<sec;t+=1/240){Object.assign(c.in,inp(t));M.stepCar(c,1/240)}return c};
 for(const id of['egea','r250','supra']){const k=M.PS.findIndex(s=>s.id===id);
  const f=run(Object.assign(M.newCar(k),{a:0}),8,()=>({...base,thr:1,brk:0}));
  const d=run(Object.assign(M.newCar(k),{a:0}),6,t=>({...base,thr:1,brk:0,wly:true,tcs:false,kb:Math.sin(t*3)}));
  d.x=0;d.y=0;d.a=0;M.resetVehiclePhysics(d);run(d,8,()=>({...base,thr:1,brk:0}));
  assert.ok(Math.abs(d.y-f.y)<1e-6&&Math.abs(d.vy-f.vy)<1e-6&&Math.abs((d.pitch||0)-(f.pitch||0))<1e-9,id+': '+d.y+' vs '+f.y)}});
console.log(n+' test geçti');
