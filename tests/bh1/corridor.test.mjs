import fs from 'fs';
// v3.90: Civic FC5 sireni açıkken önündeki trafik orta şeridin ortasında koridor açar (soldaki iki şerit sola, sağdaki iki şerit sağa),
// ortada en az 2,5 araba genişliğinde boşluk kalır, kimse şerit değiştirmez; siren kapanınca araçlar şeritlerinin ortasına döner.
// index.html'deki gerçek trafik kodu node'da koşturulur (tarayıcı gerekmez). Oyun içi görüntü Chrome'da denenir.
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const L=s.split('\n');const at=re=>L.findIndex(l=>re.test(l));
const c1=L[at(/^const LANE=3\.6,NL=4/)],c2=L[at(/^const lc=i=>/)],c3=L[at(/^const WIN_B=/)].split(';')[0]+';';
const a=at(/^const LV=\[/),b=at(/^function hornAt\(/);let end=b;while(!/^}/.test(L[end]))end++;
const code=L.slice(a,end+1).join('\n');
const env=`let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;Math.random=rnd;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),rand=(a,b)=>a+Math.random()*(b-a);
const rx=()=>0,rdx=()=>0,angWrap=a=>a,h2=()=>0.5;const MAP={stub:0};let simT=0,state='run',polS=false,polL=false;
const online={on:false,rp:new Map()};globalThis.__on=online;const car={x:0,y:0,a:0,vx:0,vy:0,ax:0,spec:{len:4.65,wid:1.8},si:0};const PS=[{id:'civic'}];const isPol=()=>true;
${c1}\n${c2}\n${c3}\n${code}
const allPlayers=()=>[{x:car.x,y:car.y,a:0,vx:0,vy:car.vy,len:4.65,wid:1.8,me:true}];
return {get npcs(){return npcs},set npcs(v){npcs=v},makeNPC,updNPC,buildAgents,corSources,hornAt,lc,NL,LANE,COR,set pol(v){polS=polL=v},car,
 set cs(v){corSrc=v},get cs(){return corSrc},NT,set dens(v){dens=v},online,corTgt}`;
const G=new Function('cfg',env)({dens:1});
let fail=0;const ok=(c,m)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',m)};
// 4 şeritte karışık trafik (sağ şeritte tır/otobüs dahil), oyuncu arkadan 160 km/sa ile geliyor
const heavy=G.NT.findIndex(t=>t.heavy&&t.k!=='minibus'),car0=0;
const mk=(s,l,ti)=>{const n=G.makeNPC(s,l,ti);return n};
const list=[];for(let i=0;i<14;i++){const l=i%4;list.push(mk(60+i*22,l,l===3&&i%3===0?heavy:car0))}
G.npcs=list;G.car.y=0;G.car.vy=160/3.6;G.pol=true;
const C=G.LANE*G.NL/2;let minGap=1e9,lcs=0,worst='';const lane0=new Map(list.map(n=>[n.id,n.lane]));
const step=(t,on)=>{const dt=1/30;for(let k=0;k<t*30;k++){G.pol=on;G.cs=G.corSources();G.buildAgents();for(const n of G.npcs)G.updNPC(n,dt);G.car.y+=G.car.vy*dt*0.25}};
// 1) 4 saniye siren: ortada boşluk açılmış olmalı
step(4,true);
for(const n of G.npcs){if(n.s<G.car.y-G.COR.behind||n.s>G.car.y+G.COR.ahead)continue;const lo=n.d-n.W/2,hi=n.d+n.W/2;const g=n.d<C?C-hi:lo-C;if(g<minGap){minGap=g;worst=`şerit ${n.lane} d ${n.d.toFixed(2)} W ${n.W}`}if(n.lane!==lane0.get(n.id))lcs++}
ok(minGap*2>=2.5*1.8,`ortada en az 2,5 araba genişliği boşluk (${(minGap*2).toFixed(2)} m, en yakın: ${worst})`);
ok(lcs===0,`siren açıkken hiçbir araç şerit değiştirmedi (${lcs})`);
const by=l=>G.npcs.filter(n=>n.lane===l&&n.s>G.car.y&&n.s<G.car.y+G.COR.ahead);
ok(by(0).every(n=>n.d<G.lc(0)-0.3)&&by(1).every(n=>n.d<G.lc(1)-0.3),'sol şerit sola, soldan ikinci şerit onun yanına (sola) yaslandı');
ok(by(2).every(n=>n.d>G.lc(2)+0.3)&&by(3).every(n=>n.d>=G.lc(3)),'sağdaki iki şerit sağa yaslandı');
let ov=0;for(const p of G.npcs)for(const q of G.npcs)if(p!==q&&Math.abs(p.s-q.s)<(p.L+q.L)/2&&Math.abs(p.d-q.d)<(p.W+q.W)/2)ov++;
ok(ov===0,`koridordayken yan yana araçlar birbirine girmiyor (${ov/2})`);
ok(G.npcs.every(n=>n.d-n.W/2>0.05&&n.d+n.W/2<G.LANE*G.NL-0.05),'kimse yolun dışına taşmadı');
ok(by(0).concat(by(1),by(2),by(3)).every(n=>!n.st),'koridordaki araçlar sinyal verip şerit değiştirmeye başlamadı');
// 2) siren kapanınca 3 saniyede şerit ortasına dönüş
step(3,false);
ok(G.npcs.every(n=>Math.abs(n.co||0)<0.02),'siren kapanınca araçlar şeritlerinin ortasına döndü');
// 3) korna koridordaki araçları şerit değiştirtmiyor, siren artık şerit değiştirtmiyor
ok(!/hornAt\(car\.x,car\.y,140\)/.test(s),'siren artık araçları şerit değiştirmeye zorlamıyor (koridor açıyor)');
ok(/sr:polS&&isPol\(\)&&state==='run'\?1:0/.test(s)&&/r\.sr=!!pr\.sr/.test(s),'online: başka oyuncunun sireni de koridor açtırır (host)');
ok(/if\(simTraffic\)\{corSrc=corSources\(\);/.test(s),'koridor kaynakları her karede yenileniyor');
// 4) online'da trafiği yöneten oyuncu değişince koridordaki araçlar yerinden sıçramaz (yeni yönetici yan kaymayı devralır)
ok((s.match(/n\.lane=clamp\(Math\.round\(n\.d\/LANE-0\.5\),0,NL-1\);n\.from=n\.to=n\.lane;n\.st=0;n\.co=n\.d-lc\(n\.lane\);/g)||[]).length===2,'trafik yönetimi el değiştirince yan kayma (co) korunur');
{const keep=G.npcs;G.pol=true;step(4,true);const before=new Map(G.npcs.map(n=>[n.id,n.d]));for(const n of G.npcs){n.lane=Math.max(0,Math.min(G.NL-1,Math.round(n.d/G.LANE-0.5)));n.from=n.to=n.lane;n.st=0;n.co=n.d-G.lc(n.lane)}
 G.cs=G.corSources();G.buildAgents();for(const n of G.npcs)G.updNPC(n,1/30);let mx=0;for(const n of G.npcs)mx=Math.max(mx,Math.abs(n.d-before.get(n.id)));ok(mx<0.1,`el değişiminde en büyük yan sıçrama ${mx.toFixed(3)} m (<0,1)`)}
// 5) BF-16: sağdan ikinci şeritte minibüs, en sağda otobüs/tır/kamyon yan yana: koridorda birbirine değmezler (en az 0,2 m)
{const C=G.LANE*G.NL/2;let worst=1e9,wn='';for(const t of G.NT)if(t.heavy){const tr=G.NT.find(x=>x.k==='minibus');const d2=G.lc(2)+G.corTgt(2,tr.W),d3=G.lc(3)+G.corTgt(3,t.W);const g=(d3-t.W/2)-(d2+tr.W/2);if(g<worst){worst=g;wn=t.k}}
 ok(worst>=0.2,`koridorda minibüs (sağdan 2. şerit) ile en sağdaki ağır araç arasında pay ${worst.toFixed(2)} m (en dar: ${wn})`);
 let narrow=1e9;for(const a of G.NT)for(const b of G.NT){if(a.heavy||b.k!=='minibus'&&b.heavy)continue;const w=(G.lc(2)+G.corTgt(2,b.W)-b.W/2)-(G.lc(1)+G.corTgt(1,a.W)+a.W/2);narrow=Math.min(narrow,w)}
 ok(narrow>=2.4*1.8,`en geniş araçlarla bile koridor en az 2,4 araba (${narrow.toFixed(2)} m)`);
 const mb=G.NT.findIndex(t=>t.k==='minibus'),bus=G.NT.findIndex(t=>t.k==='otobus');const ls=[];for(let i=0;i<6;i++){ls.push(mk(80+i*30,2,mb));ls.push(mk(80+i*30,3,bus))}
 G.npcs=ls;G.car.y=0;step(4,true);let ov2=0;for(const p of G.npcs)for(const q of G.npcs)if(p!==q&&Math.abs(p.s-q.s)<(p.L+q.L)/2&&Math.abs(p.d-q.d)<(p.W+q.W)/2)ov2++;
 ok(ov2===0,`yan yana minibüs + otobüs sırası koridorda birbirine girmiyor (${ov2/2})`)}
// 6) BF-18: sireni açık ama 2 saniyedir konumu gelmeyen (donmuş/arka plana düşmüş) oyuncu koridor açtırmaz
{G.pol=false;const on=G.online;on.on=true;const now=performance.now();on.rp.set('a',{inGame:true,sr:true,crash:false,y:500,pt:now});on.rp.set('b',{inGame:true,sr:true,crash:false,y:900,pt:now-5000});
 const src=G.corSources();ok(src.length===1&&src[0]===500,`donmuş oyuncunun sireni koridor kaynağı değil (${JSON.stringify(src)})`);on.on=false;on.rp.clear()}
process.exit(fail)
