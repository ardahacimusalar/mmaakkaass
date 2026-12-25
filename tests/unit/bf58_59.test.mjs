// BF-59 (v4.39): trafiği yöneten oyuncu (hs:1) yönetmeye devam eder; uyanan ya da yeni giren sayfa onu geri almaz, herkes aynı yöneticide anlaşır.
// BF-58 (v4.39): 3-4 oyuncuda trafik listesi her ikinci pakette gider. Gerçek computeHost index.html'den alınır.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const fn=h=>{const i=S.indexOf(h);assert.ok(i>=0,h+' yok');let d=0;for(let k=S.indexOf('{',i);k<S.length;k++){if(S[k]==='{')d++;else if(S[k]==='}'&&!--d)return S.slice(i,k+1)}};
const src=['function inGamePeer(p)','function napping()','function hostOk(p)','function computeHost()'].map(fn).join('\n');
let now=10000;
const mk=(me,others,isHost=false,hostPeer=null)=>{const ctx={NET_PROTO:2,state:'run',document:{hidden:false},performance:{now:()=>now},npcs:[],notes:[],notify:m=>ctx.notes.push(m),clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),LANE:3.5,NL:3,lc:l=>l*3.5,Math,
 online:{me,isHost,hostPeer,peers:[{peer:me,sameTab:true,presence:{v:2,st:'run'}},...others.map(([peer,hs])=>({peer,presence:{v:2,st:'run',hs}}))],rp:new Map(others.map(([p])=>[p,{pt:now-50}]))}};vm.createContext(ctx);vm.runInContext(src,ctx);vm.runInContext('computeHost()',ctx);return ctx};
// a (en küçük kimlik) uyandı, b yönetiyor: a geri almaz, 3 sn sonra da almaz
let c=mk('a',[['b',1],['c',0]]);assert.equal(c.online.hostPeer,'b');now+=4000;c.online.rp.forEach(r=>r.pt=now-50);vm.runInContext('computeHost()',c);assert.equal(c.online.hostPeer,'b','uyanan a 3 sn sonra da geri almaz');assert.equal(c.notes.length,0,'a\'ya yazı çıkmaz');
// b kendisi: yönetmeye devam eder, yazı yok
c=mk('b',[['a',0],['c',0]],true,'b');assert.equal(c.online.hostPeer,'b');assert.equal(c.online.isHost,true);assert.equal(c.notes.length,0);
// yeni giren (en küçük kimlik 0) yöneteni seçer
c=mk('0',[['a',0],['b',1]]);assert.equal(c.online.hostPeer,'b','yeni giren yöneticiyi seçer');assert.equal(c.online.isHost,false);
// kimse yönetmiyorsa en küçük kimlik
c=mk('b',[['a',0],['c',0]]);assert.equal(c.online.hostPeer,'a');
// iki kişi birden yönetiyorsa küçük olanda birleşirler
c=mk('b',[['a',1]],true,'b');assert.equal(c.online.hostPeer,'a','çakışmada küçük kimlik kalır');assert.equal(c.online.isHost,false);
// yönetici gizlenirse (hd) devredilir
c=mk('b',[['a',1],['c',0]]);c.online.peers[1].presence.hd=1;vm.runInContext('computeHost()',c);assert.equal(c.online.hostPeer,'b','gizli yönetici devreder');assert.equal(c.notes.length,1);
// BF-58: gönderim satırı
const L=S.slice(S.indexOf('if(online.isHost&&(state===\'run\'||state===\'crash\')){pr.hs=1'),S.indexOf('online.nr.presence(pr)'));
assert.ok(/pr\.hs=1/.test(L)&&/pr\.hs=0/.test(L),'hs alanı yok');
const ex=L.match(/pr\.npc=(allPlayers\(\)\.length<=2\|\|online\.ns%2)\?encodeNPCs\(\):null/);assert.ok(ex,'her ikinci paket kuralı yok');
const cnt=n=>{let k=0;const o={ns:0};for(let i=0;i<30;i++){o.ns++;if(vm.runInNewContext(ex[1],{allPlayers:()=>Array(n),online:o}))k++}return k};
assert.equal(cnt(1),30);assert.equal(cnt(2),30);assert.equal(cnt(3),15);assert.equal(cnt(4),15);
console.log('bf58_59: yönetici değişmez, herkes aynı yöneticide anlaşır; 3-4 oyuncuda trafik her ikinci pakette');process.exit(0)
