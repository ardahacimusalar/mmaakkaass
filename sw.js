// Makas service worker: the game opens offline for solo play after the first visit.
const V='mmaakkaass-202612281930';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const CDN=['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js'];
// kurulum: gerekli her dosya ya ağdan (HTTP önbelleği atlanarak) ya da önceki sürümün önbelleğinden gelmeli.
// biri bile eksikse kurulum başarısız olur; tarayıcı eski çalışan sürümü ve onun önbelleğini korur, sonra yeniden dener.
// FC5, 106 ve Fiorino modelleri ve gökyüzü resimleri: yoksa oyun kod modeli ve eski gökyüzüyle açılır, bu yüzden kurulumu durdurmaz
const EXTRA=['./models/fc5.glb','./models/p106.glb','./models/fiorino.glb','./models/i20.glb','./models/gltf-loader.js',...['gunduz','aksam','gece','kapali'].flatMap(k=>['./sky/'+k+'.jpg','./sky/'+k+'-1k.jpg'])];
async function fill(c){await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));
 for(const u of CDN){try{await c.add(u)}catch(err){const old=await caches.match(u);if(!old)throw err;await c.put(u,old)}}
 for(const u of EXTRA){try{await c.add(new Request(u,{cache:'reload'}))}catch(err){const old=await caches.match(u);if(old)await c.put(u,old)}}}
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(fill).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mmaakkaass-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const cacheable=u=>u.origin===location.origin||u.hostname==='cdn.jsdelivr.net'||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
const keep=(e,p)=>{try{e.waitUntil(p)}catch(x){}};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(!cacheable(u))return;
 // sürüm kontrolü hep ağdan gelir; her "ver.json?zaman" isteği önbelleğe yığılmasın
 if(u.origin===location.origin&&u.pathname.endsWith('/ver.json'))return;
 // çevrimdışı kopya sadece oyunun kendi sayfasından ve başarılı cevaptan güncellenir (404 ya da başka bir dosya index.html'in yerine geçmesin)
 if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{const p=u.pathname;if(res.ok&&!res.redirected&&u.origin===location.origin&&(p.endsWith('/')||p.endsWith('/index.html'))){const cp=res.clone();keep(e,caches.open(V).then(c=>c.put('./index.html',cp)).catch(()=>{}))}return res}).catch(()=>caches.match('./index.html').then(m=>m||Response.error())));return}
 e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))keep(e,c.put(r,res.clone()).catch(()=>{}));return res}).catch(()=>hit||Response.error());if(hit){keep(e,net);return hit}return net})))});
