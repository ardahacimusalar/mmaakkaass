// BF-51 (v4.33): trafiği yöneten oyuncunun sekmesi gizlenince (ya da 2,5 sn veri gelmeyince) trafik sıradaki oyuncuya geçer,
// misafirde araçlar veri gelmeyince yaklaşık 1 sn sonra kaymayı bırakır; uyanan sayfa 3 sn misafir kalıp güncel trafiği alır.
// Gerçek computeHost/hostOk/napping ve misafir kaydırma kodu index.html'den alınır. Tarayıcı gerekmez.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const fn=h=>{const i=S.indexOf(h);assert.ok(i>=0,h+' yok');let d=0;for(let k=S.indexOf('{',i);k<S.length;k++){if(S[k]==='{')d++;else if(S[k]==='}'&&!--d)return S.slice(i,k+1)}};
const src=['function inGamePeer(p)','function napping()','function hostOk(p)','function computeHost()'].map(fn).join('\n');
const gi=S.indexOf('else{/* BF-51'),ge=S.indexOf('n.bd=0}}',gi)+8;assert.ok(gi>0&&ge>gi,'misafir kaydırma kodu yok');const guest='if(false){}'+S.slice(gi,ge);
let now=10000;const mk=()=>{const ctx={NET_PROTO:2,state:'run',document:{hidden:false},performance:{now:()=>now},npcs:[],notes:[],notify:m=>ctx.notes.push(m),clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
 LANE:3.5,NL:3,lc:l=>l*3.5,lerp:(a,b,t)=>a+(b-a)*t,Math,online:{me:'b',peers:[],rp:new Map(),isHost:false,hostPeer:null}};vm.createContext(ctx);vm.runInContext(src,ctx);return ctx};
const pr=(st,hd)=>({v:2,st,...(hd?{hd:1}:{})});
const setup=(ctx,aPr,aAge)=>{ctx.online.peers=[{peer:'a',presence:aPr},{peer:'b',sameTab:true,presence:pr('run')}];ctx.online.rp=new Map([['a',{pt:now-aAge}]]);vm.runInContext('computeHost()',ctx);return ctx.online.hostPeer};
let c=mk();assert.equal(setup(c,pr('run'),100),'a','canlı ev sahibi a yönetir');assert.equal(c.online.isHost,false);
c=mk();assert.equal(setup(c,pr('run',1),100),'b','a sekmesini gizledi (hd): trafik b\'ye geçer');assert.equal(c.online.isHost,true);assert.equal(c.notes.length,1);
c=mk();assert.equal(setup(c,pr('run'),3000),'b','a 3 sn veri göndermedi: trafik b\'ye geçer');
c=mk();assert.equal(setup(c,pr('run'),2000),'a','2 sn gecikme ev sahibini değiştirmez');
c=mk();assert.equal(setup(c,pr('lobby'),100),'b','a menüde: b yönetir (eski davranış)');
// uyanan sayfa: a (küçük kimlik) benim; uyandıktan sonra 3 sn misafir, sonra geri alır
c=mk();c.online.me='a';c.online.peers=[{peer:'a',sameTab:true,presence:pr('run')},{peer:'b',presence:pr('run')}];c.online.rp=new Map([['b',{pt:now-50}]]);
c.online.wakeT=now;vm.runInContext('computeHost()',c);assert.equal(c.online.hostPeer,'b','yeni uyanan a hemen geri almaz');
now+=3100;c.online.rp.get('b').pt=now-50;vm.runInContext('computeHost()',c);assert.equal(c.online.hostPeer,'a','3 sn sonra a geri alır');assert.equal(c.online.isHost,true);
c.document.hidden=true;vm.runInContext('computeHost()',c);assert.equal(c.online.hostPeer,'b','sekmesi gizli olan kendini aday saymaz');
// misafir: veri gelmezken araçlar kaymayı bırakır
c=mk();c.npcs=[{s:100,d:5,ts:100,td:5,v:30,vd:1,bd:0}];c.online.npcT=now;const run=(sec)=>{for(let i=0;i<sec*60;i++){now+=1000/60;vm.runInContext('var dt=1/60;'+guest,c)}};
run(0.3);const s1=c.npcs[0].s;assert.ok(s1>105,'taze veriyle araç ilerler '+s1);run(5);const s2=c.npcs[0].s;run(5);const s3=c.npcs[0].s,d3=c.npcs[0].d;
assert.ok(s2-s1<40,'veri kesilince 5 sn\'de en çok ~1 sn\'lik yol: '+(s2-s1).toFixed(1)+' m (v4.32: 150 m)');assert.ok(Math.abs(s3-s2)<0.5&&d3<8,'sonra yerinde kalır, yoldan çıkmaz');
const iv=S.indexOf("addEventListener('visibilitychange',()=>{if(document.hidden)bp();");assert.ok(iv>0&&/online\.nr\.presence\(\{hd:1,npc:null\}\)/.test(S.slice(iv,iv+300)),'gizlenince oda hemen haberdar edilir');
assert.match(S,/const pr=\{v:NET_PROTO,hd:napping\(\)\?1:0,/,'her gönderimde hd alanı var');
console.log('bf51: gizli/sessiz ev sahibi devrediliyor, uyanan 3 sn bekliyor, misafir araçları veri kesilince duruyor');process.exit(0)
