// sw.js mantık testi: sahte Cache Storage, fetch ve olay döngüsüyle node'da çalışır (bağımlılık yok).
// çalıştır: node tests/sw.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const SRC=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const ORIGIN='https://ardahacimusalar.github.io',BASE=ORIGIN+'/mmaakkaass/';
const THREE='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
const key=x=>typeof x==='string'?new URL(x,BASE).href:x.url;

function world({net={},online=true,oldCaches={}}={}){
 const store=new Map();// ad -> Map(url -> {body,status,headers})
 const reqLog=[];
 const mk=(url,o)=>{const res=new Response(o.body,{status:o.status||200,headers:o.headers||{}});Object.defineProperty(res,'url',{value:url});if(o.redirected)Object.defineProperty(res,'redirected',{value:true});return res};
 class FakeCache{constructor(m){this.m=m}
  async match(r){const e=this.m.get(key(r));return e?mk(key(r),e):undefined}
  async put(r,res){if(res.status===206)throw new TypeError('206');const body=await res.text();this.m.set(key(r),{body,status:res.status,redirected:res.redirected})}
  async add(r){const res=await W.fetch(r);if(!res.ok)throw new TypeError('bad '+res.status);await this.put(r,res)}
  async addAll(rs){const got=[];for(const r of rs){const res=await W.fetch(r);if(!res.ok)throw new TypeError('bad '+res.status);got.push([r,res])}for(const[r,res]of got)await this.put(r,res)}
  async keys(){return[...this.m.keys()]}}
 for(const[n,ents]of Object.entries(oldCaches))store.set(n,new Map(Object.entries(ents).map(([u,b])=>[key(u),{body:b,status:200}])));
 const caches={async open(n){if(!store.has(n))store.set(n,new Map());return new FakeCache(store.get(n))},async keys(){return[...store.keys()]},async delete(n){return store.delete(n)},
  async match(r){for(const m of store.values()){const e=m.get(key(r));if(e)return mk(key(r),e)}return undefined}};
 const W={online,net,reqLog,store,caches,
  async fetch(r,opt){const u=key(r);reqLog.push({u,cache:(opt&&opt.cache)||(typeof r!=='string'&&r.cache)});if(!W.online)throw new TypeError('offline');const o=W.net[u];if(!o)return mk(u,{body:'404',status:404});return mk(u,typeof o==='string'?{body:o}:o)}};
 const handlers={};
 const self={addEventListener:(t,f)=>handlers[t]=f,skipWaiting:async()=>{W.skipped=true},clients:{claim:async()=>{W.claimed=true}}};
 // tarayıcıdaki gibi göreli adresler sw.js'nin konumuna göre çözülür
 class Req extends Request{constructor(u,o){super(typeof u==='string'?new URL(u,BASE).href:u,o)}}
 const ctx=vm.createContext({self,caches,fetch:(r,o)=>W.fetch(r,o),Request:Req,Response,URL,location:new URL(BASE+'sw.js'),console,Promise,TypeError});
 vm.runInContext(SRC,ctx);
 W.fire=async(type,extra={})=>{const waits=[];let resp=null;const ev={...extra,waitUntil:p=>waits.push(p),respondWith:p=>{resp=p;W.responded=true}};W.responded=false;handlers[type](ev);
  let out;if(resp){out=await resp}
  // waitUntil zincirleri iç içe eklenebilir
  for(let i=0;i<waits.length;i++){try{await waits[i]}catch(e){if(type==='install'||type==='activate')throw e}}
  await new Promise(r=>setTimeout(r,20));// waitUntil dışında kalan yazmalar da bitsin
  return out};
 W.req=(url,mode='no-cors')=>({request:{method:'GET',url:new URL(url,BASE).href,mode,cache:'default'}});
 return W}
const V=SRC.match(/const V='([^']+)'/)[1],OLD='mmaakkaass-OLD';
const CORE_NET={[BASE]:'<html>yeni</html>',[BASE+'index.html']:'<html>yeni</html>',[BASE+'manifest.webmanifest']:'{}',[BASE+'icon-192.png']:'p',[BASE+'icon-512.png']:'p'};
const OLDC={[BASE]:'<html>eski</html>',[BASE+'index.html']:'<html>eski</html>',[THREE]:'three-eski'};
let n=0;const t=async(name,f)=>{await f();n++;console.log('PASS',name)};

await t('kurulum: her şey ağdan gelir, skipWaiting çağrılır',async()=>{const w=world({net:{...CORE_NET,[THREE]:'three'}});await w.fire('install');assert.ok(w.skipped);assert.equal(w.store.get(V).get(THREE).body,'three');
 assert.ok(w.reqLog.filter(x=>x.u.startsWith(BASE)).every(x=>x.cache==='reload'),'CORE HTTP önbelleğini atlamalı')});
await t('kurulum: three.js ağdan gelmezse önceki sürümün kopyası alınır',async()=>{const w=world({net:{...CORE_NET},oldCaches:{[OLD]:OLDC}});await w.fire('install');assert.ok(w.skipped);assert.equal(w.store.get(V).get(THREE).body,'three-eski')});
await t('kurulum: three.js hiçbir yerde yoksa kurulum başarısız, eski önbellek durur',async()=>{const w=world({net:{...CORE_NET},oldCaches:{[OLD]:{[BASE+'index.html']:'x'}}});await assert.rejects(w.fire('install'));assert.ok(!w.skipped);assert.ok(w.store.has(OLD))});
await t('kurulum: çevrimdışıyken başarısız, "hazır" denmez',async()=>{const w=world({online:false,oldCaches:{[OLD]:OLDC}});await assert.rejects(w.fire('install'));assert.ok(!w.skipped);assert.ok(w.store.has(OLD))});
for(const model of ['fc5','p106','fiorino','i20'])await t('kurulum: '+model+' modeli yoksa da kurulum biter, varsa önbelleğe girer',async()=>{const G=BASE+'models/'+model+'.glb',L=BASE+'models/gltf-loader.js',a=world({net:{...CORE_NET,[THREE]:'three'}});await a.fire('install');assert.ok(a.skipped);assert.ok(!a.store.get(V).has(G));
 const b=world({net:{...CORE_NET,[THREE]:'three',[G]:'glb',[L]:'js'}});await b.fire('install');assert.equal(b.store.get(V).get(G).body,'glb');assert.equal(b.store.get(V).get(L).body,'js')});
await t('etkinleştirme: eski mmaakkaass önbellekleri silinir, başkalarına dokunulmaz',async()=>{const w=world({oldCaches:{[OLD]:OLDC,'makas-x':{},[V]:{}}});await w.fire('activate');assert.ok(!w.store.has(OLD));assert.ok(w.store.has('makas-x'));assert.ok(w.store.has(V));assert.ok(w.claimed)});
await t('gezinme: başarılı index çevrimdışı kopyaya yazılır',async()=>{const w=world({net:{[BASE]:'<html>v2</html>'},oldCaches:{[V]:{[BASE+'index.html']:'<html>v1</html>'}}});const r=await w.fire('fetch',w.req(BASE,'navigate'));assert.equal(await r.text(),'<html>v2</html>');assert.equal(w.store.get(V).get(BASE+'index.html').body,'<html>v2</html>')});
await t('gezinme: 404 sayfası çevrimdışı kopyanın üstüne yazılmaz',async()=>{const w=world({net:{},oldCaches:{[V]:{[BASE+'index.html']:'<html>v1</html>'}}});const r=await w.fire('fetch',w.req(BASE+'yok','navigate'));assert.equal(r.status,404);assert.equal(w.store.get(V).get(BASE+'index.html').body,'<html>v1</html>')});
await t('gezinme: başka bir dosya (sw.js) index.html yerine geçmez',async()=>{const w=world({net:{[BASE+'sw.js']:'js'},oldCaches:{[V]:{[BASE+'index.html']:'<html>v1</html>'}}});await w.fire('fetch',w.req(BASE+'sw.js','navigate'));assert.equal(w.store.get(V).get(BASE+'index.html').body,'<html>v1</html>')});
await t('gezinme: çevrimdışında önbellekteki index döner',async()=>{const w=world({online:false,oldCaches:{[V]:{[BASE+'index.html']:'<html>v1</html>'}}});const r=await w.fire('fetch',w.req(BASE+'?dev','navigate'));assert.equal(await r.text(),'<html>v1</html>')});
await t('gezinme: çevrimdışı ve kopya yoksa hata cevabı (undefined değil)',async()=>{const w=world({online:false});const r=await w.fire('fetch',w.req(BASE,'navigate'));assert.equal(r.type,'error')});
await t('ver.json servis işçisinden geçmez, önbelleğe yığılmaz',async()=>{const w=world({net:{[BASE+'ver.json?123']:'{"v":"1"}'}});await w.fire('fetch',w.req(BASE+'ver.json?123'));assert.ok(!w.responded);assert.ok(!w.store.has(V)||![...w.store.get(V).keys()].some(k=>k.includes('ver.json')))});
await t('dosya: önbellekte varsa hemen döner, arkada yenilenir',async()=>{const w=world({net:{[THREE]:'three-yeni'},oldCaches:{[V]:{[THREE]:'three-eski'}}});const r=await w.fire('fetch',w.req(THREE,'cors'));assert.equal(await r.text(),'three-eski');assert.equal(w.store.get(V).get(THREE).body,'three-yeni')});
await t('dosya: çevrimdışı ve önbellekte yoksa hata cevabı',async()=>{const w=world({online:false});const r=await w.fire('fetch',w.req(BASE+'icon-192.png'));assert.equal(r.type,'error')});
await t('dosya: 206 kısmi cevap önbelleğe yazılamasa da sayfaya döner (yakalanmamış hata yok)',async()=>{const w=world({net:{[BASE+'a.mp3']:{body:'x',status:206}}});const r=await w.fire('fetch',w.req(BASE+'a.mp3'));assert.equal(r.status,206)});
await t('başka siteler (firebase) karışmaz',async()=>{const w=world();await w.fire('fetch',w.req('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'));assert.ok(!w.responded)});
console.log(n+' test geçti');
