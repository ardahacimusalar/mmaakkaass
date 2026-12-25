// v4.41: trafikte en yakın öndeki/arkadaki araç sıralı listeden aranır. Bu test, gerçek agScan'in (index.html) eski tam taramayla
// her durumda aynı aracı ve aynı mesafeyi bulduğunu gösterir; araçlar kare içinde yer değiştirse de (sıralama karenin başında yapılır).
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const i=S.indexOf('const AG_HL=');assert.ok(i>=0,'AG_HL yok');const j=S.indexOf('function follower(n,lo,hi){return agScan(n,lo,hi,-1)}');assert.ok(j>i,'follower yok');
const src=S.slice(i,j)+'function follower(n,lo,hi){return agScan(n,lo,hi,-1)}';
const old=`function oLeader(n,lo,hi){let best=null,bg=1e9;const front=n.s+n.L/2;for(const o of agents){if(o===n)continue;const[a,b]=o._li,m=o.isP?0.6:0;if(b<lo-m||a>hi+m)continue;const g=(o.s-o.L/2)-front;if(o.s<=n.s)continue;if(g<bg){bg=g;best=o}}return best?{o:best,gap:bg}:null}
function oFollower(n,lo,hi){let best=null,bg=1e9;const rear=n.s-n.L/2;for(const o of agents){if(o===n)continue;const[a,b]=o._li,m=o.isP?0.6:0;if(b<lo-m||a>hi+m)continue;if(o.s>=n.s)continue;const g=rear-(o.s+o.L/2);if(g<bg){bg=g;best=o}}return best?{o:best,gap:bg}:null}`;
const ctx={agents:[],Math};vm.createContext(ctx);vm.runInContext('var agents=[];'+src+'\n'+old,ctx);
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let checks=0;
for(let round=0;round<400;round++){
 const n=5+Math.floor(rnd()*150),span=200+rnd()*3000,ag=[];
 for(let k=0;k<n;k++){const L=[4.2,4.6,12,16.5][Math.floor(rnd()*4)],d=rnd()*10.5,W=1.8+rnd()*0.8;ag.push({s:rnd()*span,L,W,isP:rnd()<0.05,_li:[d-W/2,d+W/2]})}
 if(rnd()<0.3)for(let k=0;k<5;k++){const o=ag[Math.floor(rnd()*n)];o.s=ag[0].s}
 ag.forEach((o,k)=>o._o=k);const sorted=[...ag].sort((x,y)=>x.s-y.s);sorted.forEach((o,k)=>o._i=k);
 for(const o of ag)if(rnd()<0.6)o.s+=rnd()*8-1;
 ctx.agents=ag;vm.runInContext('globalThis.__o=[];for(const n of agents){const lo=n._li[0]+0.2,hi=n._li[1]-0.2;__o.push([oLeader(n,lo,hi),oFollower(n,lo,hi)])}',ctx);const want=ctx.__o;
 ctx.agents=sorted;vm.runInContext('agents=globalThis.agents',ctx);
 vm.runInContext('globalThis.__n=[];for(const n of globalThis.__ag){const lo=n._li[0]+0.2,hi=n._li[1]-0.2;__n.push([leader(n,lo,hi),follower(n,lo,hi)])}',Object.assign(ctx,{__ag:ag}));
 ag.forEach((nn,k)=>{for(const w of [0,1]){const a=want[k][w],b=ctx.__n[k][w];assert.equal(!!a,!!b,'round '+round+' car '+k);if(a){assert.equal(a.o,b.o,'aynı araç round '+round);assert.equal(a.gap,b.gap)}checks++}})}
console.log('agscan: '+checks+' aramada sıralı arama eski tam taramayla aynı aracı buldu');process.exit(0)
