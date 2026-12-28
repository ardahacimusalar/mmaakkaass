# Mimari

Durum: **v3.83, build 202612200120** (index.html 3415 satır, ~400 KB). Satır numaraları bu sürümde koddan okunarak çıkarıldı; kod değiştikçe kayar. Bölüm başlıkları index.html içindeki `// ================= … =================` ve `// ---- … ----` yorumlarıdır; aramak için onları kullanın.

## 1. Dosyalar

| Dosya | Görev |
|---|---|
| `index.html` | Oyunun tamamı: CSS, HTML ekranları, tek büyük `<script type="module">` (three.js 0.160 CDN, Firebase 11.10.0 CDN, PeerJS 1.5.4 CDN) |
| `sw.js` | Service worker: önbellek adı `mmaakkaass-<build>`, ilk ziyaretten sonra çevrimdışı tek kişilik oyun |
| `ver.json` | `{"v": "<build>"}`; açık sayfa yeni build görürse menüdeyken yenilenir |
| `firestore.rules` | Firestore güvenlik kuralları (puan tavanı, koşu aç/kapa, fiyat ve sıra, eşleştirme, admin) |
| `manifest.webmanifest`, `icon-*.png` | PWA |
| `tests/emu/` | `@acc-core` bölümünü Firebase emülatöründe gerçek kurallarla çalıştıran testler |
| `scripts/` | CI kontrolleri: `check_syntax.mjs` (G1), `check_build.mjs` (G7) |
| `.github/workflows/ci.yml` | CI |

## 2. index.html haritası

### 2.1 Baş, CSS ve HTML (satır 1–325)

| Satır | İçerik |
|---|---|
| 1–18 | `<head>`: meta, PWA, fontlar (Silkscreen, Space Grotesk) |
| 19–142 | CSS: genel tema, menü kartları, garaj (`.cars`, `.carc`, `.mods`), liderlik (`#board`, `#lbList`), dokunmatik kontroller (`#tc`, eğme modu `#tc.tilt`, yolcu modu `#tc.ride`), dik ekran uyarısı (`#rot`), hesap/admin |
| 145–148 | Yükleme ekranı (`#load`), `#gl` (WebGL) ve `#hud` (2D) tuvalleri, sürüm etiketi `#ver` |
| **149** | `<script>window.MAKAS_BUILD='…'</script>` — sürüm numarasının 1. yeri |
| 150–156 | Dokunmatik butonlar (`#tc`), `#rot` |
| 158–189 | Ana menü `#home` (hesap kutusu `#accBox`, Tek kişilik / Online, tuş listesi) |
| 191–211 | Online oda `#online` |
| 213–230 | Garaj `#garage`: araba kartları, modifiye, oyun modu, harita/hava, trafik, vites/direksiyon |
| 232–248 | Başarımlar `#achP`, liderlik tablosu `#lb` (Bu hafta / Tüm zamanlar) |
| 250–268 | Hesap formu `#acct` (Google, kullanıcı adı/e-posta, şifre, sıfırlama) |
| 270–282 | Admin paneli `#adm` |
| 284–305 | Ayarlar `#settings` |
| 307–322 | Duraklatma `#pause` + online sohbet |
| 324 | Oyun içi puan tablosu `#board` |

### 2.2 Ana modül (satır 326–3408)

| Satır | Bölüm | Önemli adlar |
|---|---|---|
| 326–339 | Açılış: three.js yükleme, WebGL var mı | `THREE_URL`, `LOCAL` |
| 340–356 | Yardımcılar, ayarlar | `clamp`, `lerp`, `hash`, `store` (localStorage, `mm.` öneki), `cfg`, `isTouch` |
| 357–374 | Yol | `LANE`, `NL`, `MAPS` (oto / col / kar: çarpan, viraj, tutuş, trafik), `WXS` (hava), `rx`/`rdx` (yol eğrisi), `pitNear` |
| 375–449 | **Araç tanımları** ve lastik modeli | `PS` (376–418: 12 araç — supra, r34, mustang, f458, sahin, egea, civic, fiorino, toros, r250, fe1, p106; güç, kütle, vites oranları, devir, turbo), `DRV`, `torqueF`, `tyre`, `TY`/`tyG`/`tyXY`, `STA`/`STG`/`STC`, `TUNE` |
| 450–661 | **Fizik** | `stepCar` (sabit adımlı araç/motosiklet fiziği, şanzıman, TCS/ABS/ESP, el freni, debriyaj, şahlanma) |
| 662–697 | Çarpışma | `impulse`, `barrier`, `obb`, `sat`, `hitBody` |
| 698–813 | **Trafik** | `LV`, `NT` (NPC tipleri), `makeNPC`, `buildAgents`, `safe`/`danger`, şerit değiştirme `lcBlocks`/`startLC`/`abortLC`, `updNPC`, boş şerit kuralı `laneWall`, `manageTraffic`, karşı şerit `manageOpp` |
| 814–906 | Oyun durumu | `state`, `RMODE` (oyun modları), `RUN`, `SC` (skor), `CAMS`, `notify`, `CHAT`, `spawnAtPit`, `setEnv`, `startRun`, `toPit`, yolcu modu `startRide`/`endRide`, başarımlar `ACH`…`achOpen`, `runOver`, `bank`, `addPts` |
| 907–921 | Firebase kurulumu, modifiyeler | `FB_CFG`, `FBV`, `MODS`, `MODF`, `modSpec` |
| **922–1108** | **Hesap ve puan çekirdeği `@acc-core`** (tests/emu bunu olduğu gibi çalıştırır) | `CAR_PRICE`, `LB`, `ACC`, bekleyen puan `savePend`/`pendSync`/`pendAdd`, onaysız kayıt `acResolveFly`, `fbLoad`, `nameUsed`, `accCreate`, `accSignUpMail`, `accGoogle`, `accLink` (eşleştirme), `accSignIn`, `accReset`, `accChangePw`, `accSignOut`, kilitler `carLocked`/`unlBuy`, koşu `acOpen`/`acCheckpoint`, `acBank`, `lbTick`/`lbRunStart`/`lbRunEnd` |
| 1109–1184 | Hesap arayüzü, satın alma | `accUI`, `openAcct`, `acctMode`, `acctRows`, `acBuy`, `modBuy`, `renderMods` |
| 1185–1207 | **Liderlik** | `lbMode`, `lbOpen` |
| 1208–1253 | Admin paneli | `openAdmin`, `admReset`, `renderAdmSum`, `renderAdmin` |
| 1254–1266 | Kazada puan yanması | `burn`, `crashHit` |
| 1267–1395 | **Online (PeerJS, eşler arası)** | `online`, `PEERJS_URL`, `peerRoom`, `joinRoom`, `leaveRoom`, `computeHost`, `encodeNPCs`/`applyNPCs`, `netUpdate` |
| 1396–1504 | **Ses** | `SND`, `AU` (motor, korna, kesici, rüzgâr) |
| 1505–1536 | Klavye/mouse girişi | `keys`, `shiftGear` |
| 1537–1618 | Dokunmatik ve eğme | `T`, `LK`, `lookFrame`, `reqTilt`, `touchFrame`, `readInput` |
| 1619–1674 | 3D sahne kurulumu | `renderer`, `scene`, `camera`, ışıklar, doku üreticileri (`roadTex` …), `bx`/`merge` geometri yardımcıları |
| 1675–1758 | NPC araç modelleri | `carModel`, `npcProf`, `boxVeh`, `npcBox` |
| 1759–2151 | Oyuncu araç modelleri (detaylı) | malzemeler, `mkShape`, jant/lastik/fren geometrisi, kokpit kadranı `drawCluster`/`drawInfo`, aynalar (`mirRT`), `playerModel`, plakalar, çıkartmalar |
| 2152–2527 | Araç görünüş tanımları | `PDEF` (her aracın gövde profili, renk, plaka, ölçüler) |
| 2528–2654 | Motosiklet modeli | `bikeModel`, `makeBikeMesh`, `bikePose`, `bikeIcon` (yeni motosiklet = `PS`'te `bike:1` + `PDEF` girdisi) |
| 2655–2769 | Mesh önbelleği ve çevre | `vehGeo`, `makePlayerMesh`, `makeVehMesh`, `pool`, far/alev (`glow`, `drawFlame`), zemin, yağmur, tepeler, gökyüzü, bulutlar |
| 2770–2886 | Yol parçaları | `buildChunk`, `updChunks`, bariyerler, EDS kameraları (`edsHit`, `edsTick`) |
| 2887–2952 | Araç görsel senkronu, lastik izleri | `TM`, `placeVeh`, isim etiketleri |
| 2953–2977 | Gece/gündüz | `dayParams`, `applyLight` |
| 2978–3042 | **Kamera ve son işlem** | `camYaw`, `post` (hareket bulanıklığı), `mainRender`, `updCamera` |
| 3043–3124 | Güncelleme ve puanlama | `update`, `passPts`, `weave`, `scoring` |
| 3125–3223 | HUD | `drawHUD`, `drawPlayers`, `drawRideHUD`, `drawMinimap` |
| 3224–3265 | Çizim | `render` |
| 3266–3371 | **Menüler ve garaj** | `show`, `syncAll`, `buildCars`, `renderOnlineUI`, `openGarage`, ayarlar, duraklatma, sohbet, `renderBoard` |
| 3372–3408 | Ana döngü | `frame` |

### 2.2a v4.58 grafik eklemeleri (isimle ara)

- `tufts()`, `chunkInstances()`, `tuftUnit`, `lightUnit`: çim ve reflektörler InstancedMesh; ortak geometri parça silinince bırakılmaz, yalnız örnek verisi bırakılır.
- `aimSun()`: güneş gölgesini gölge haritasının piksel ızgarasına oturtur. Gölge `ShaderChunk.shadowmap_pars_fragment` içinde kenarda söner.
- `highDpi()`, `ecoStep()`: telefonda Yüksek çözünürlüğü ve yük altında önce gölgeyi azaltma.
- `bakeContact()`: Yüksek için köşe rengine gömülen temas gölgesi. `contactTex`: araç altı gölgesi.
- `carFinish()`: masaüstü Ultra oyuncu arabasının MeshPhysical malzemeleri.
- `gradeSun()`, `gradeGLSL`: postMat ve upMat'in ortak renk ayarı.

### 2.2b v4.60 yüzey ve parçacıklar (isimle ara)

- `fbm()`, `surfTex`: sabit tohumlu, kendini saran gürültü. R,G eğim (normal map), B yükseklik, A geniş leke.
- `surfize(m,o)`: bir malzemeye renk farkı ve kabartma ekler, var olan `onBeforeCompile` korunur. `o.uv` düz zemin, `o.m` UV'siz parça. `SURF` yalnız Yüksek ve Ultra'da 1.
- `concMat` beton, `kirMat` direk, ağaç ve bariyer. Köprü ve pit yapısı `buildChunk()` içinde ayrı `K` listesinde birleşir.
- `FX`: tek parçacık havuzu (600, telefonda 150), tek çizim. `FX.update` render'da, `FX.rail` ve `FX.hit` update'te çağrılır. Fizik değerlerini yalnız okur, `Math.random` kullanmaz.

### 2.2e v4.64 Fiat Fiorino

- `models/fiorino.py` gövdeyi çizer (`blender -b --factory-startup -P models/fiorino.py`), pişirme ve dışa aktarma `models/fc5_out.py` ile ortaktır. Oyuna yalnız `models/fiorino.glb` iner.
- `FIO`, `fioApply(g,d)`, `fioPaint`: `fc5Load` üçüncü `loadShell` çağrısıyla yükler. Kabin noktaları yeni kabuğun içine alınır, kaputun altına koyu astar eklenir. Dosya yoksa kod modeli kalır.
- Yakın GLB 28.074, uzak 4.408 üçgen, 1,3 MB. Testler `tests/unit/fiorinomodel.test.mjs`, `node tests/shots/render.mjs fiorino`, `node tests/sw.test.mjs`.

### 2.2d v4.62 Peugeot 106

- `blender -b --factory-startup -P models/p106.py` modeli çizer. Paylaşılan `models/fc5_out.py` Cycles ile gölgeyi pişirir ve panel çizgilerinden normal haritasını çıkarır. `models/p106.blend` kaynak dosyadır. Oyuna yalnız `models/p106.glb` iner.
- `fc5Load` menü açılınca iki bağımsız `loadShell` çağrısı başlatır. Ayrı doku ve malzemeler renklerin karışmasını önler. Yüklenemeyen model kendi kod gövdesine döner. İki GLB de servis çalışanının isteğe bağlı önbelleğindedir.
- `p106Apply` kabini yeni gövdenin sınırlarına alır. Kamera, gösterge, aynalar ve dingil konumlarını kod modelinden alır. Motor, hafifletme ve jant parçalarını iki uzaklık düzeyine de ekler. 60/50 m geçişi FC5 ile ortaktır.
- Dört tekerlekle GLB geometrisi 34.106 / 5.390 üçgen. Oyun kabini ve modifiye parçaları bu sayılara eklenir. Testler `tests/unit/p106model.test.mjs`, `node tests/shots/render.mjs p106` ve `node tests/sw.test.mjs`.

### 2.2c v4.61 Civic FC5 Blender gövdesi (isimle ara)
- `models/fc5.py` + `fc5_out.py`: gövdeyi çizen betik. `blender -b --factory-startup -P models/fc5.py` → `fc5.glb` ve `fc5.blend` (Blender 4.5 LTS, yaklaşık 1,5 dk). Gövde tek yüzeydir; far, ızgara, cam ve stop bölgeleri bu yüzeyden kesilir. Köşe gölgesi Cycles ile pişirilir, panel aralıklarının normal haritası betikteki çizgilerden hesaplanır.
- `models/gltf-loader.js`: three r160 GLTFLoader; `THREE` nesnesini dışarıdan alır, import map gerekmez.
- `FC5`, `fc5Load()`: açılıştan sonra modeli yükler, önbellekteki FC5'leri yeni gövdeyle kurdurur. Hata olursa `FC5.n` boş kalır, kod modeli görünür.
- `fc5Apply(g,def)`: `playerModel` çıktısında dış parçaları değiştirir; kabin, göz, ayna, gösterge ve teker noktaları koddan gelir. Kabin noktaları yeni kabuğun içine sıkıştırılır.
- `civPaint` ve `carFinish.set.civ`: dokulu boya. `ud.lod`/`ud.isFar`: 60 m'den uzakta sade kopya.
- `drawCluster` (`civic`, `fe1`): iç kamerada direksiyondan görünen alan bir kubbe; göbek tuvalin y 93 altını, sinyal kolu sağ altı kapatır. Önemli yazı oraya konmaz (`tests/unit/cluster.test.mjs`).
- Test: `tests/unit/fc5model.test.mjs`, `tests/shots/render.mjs` (`civic_blender`), `tests/sw.test.mjs`.

### 2.2n v4.75 yol kenarı ambiyansı (isimle ara)
- `AQ()`: 0 Retro (eski çizim aynen, `buildChunk` içinde `if(!q)` dalları), 1 Orta, 2 telefonda Yüksek/Ultra, 3 PC Yüksek, 4 PC Ultra. `AMQ` yarıçap `R`, yoğunluk `n`, yaprak sıklığı `c`. Kalite değişince parçalar `updChunks` içinde sırayla yeniden kurulur (`userData.q`).
- Bölgeler: `AMZ` tür listeleri, `amZone(s,y)` yolun yanı `s` (1 sağ, -1 sol) ve konuma göre `{i,a,b,t}`. Tür listesi her turda yeniden karılır.
- Arazi: `amH(s,e,y)` yükseklik (`e` korkuluktan uzaklık), `AMH` harita ayarı, `amTerrain` tek parça ağ (düz kenar + tepe ızgarası). Otoban'da ilk 72 m düzdür. Üst geçidin iki ucunda toprak yükselir.
- Ağaç: `AMT` tür tanımı, `AMS` haritanın türleri, `amTree` kurucu, `amLeafTex` kodla çizilen yaprak resmi. `amSetup` türleri kurar ve uzak resimleri (`AMB.rt`) bir kez çeker; WebGL geri gelince yeniden çeker.
- Çizim: parça yalnız ağaç listesini tutar (`userData.tr`, `AMK`=11 sayı). `amUpd` araba 8 m ilerleyince yakın listeleri (tür başına bir `InstancedMesh`) ve tek uzak listeyi doldurur. Geçiş gölgelendiricide noktalı erimeyle yapılır.
- Hareketliler: `amMovInit`/`amMovUpd` at ve traktör, iki çizim. Bacak, boyun ve teker `aJ`/`aA` ile gölgelendiricide döner.
- `hillX`: Otoban'ın ek iki dağ sırası; `hills` ve `hillX` yolla birlikte çok yavaş döner.
- Yeni tür eklerken: `AMZ` listesine ad, `amDecor` içine dal. Yola yakınlık ve üst sınırları `tests/unit/ambiyans.test.mjs` denetler.

### 2.2m v4.74 Hyundai i20 (isimle ara)

- `models/i20.py` gövdeyi çizer (`blender -b --factory-startup -P models/i20.py` ya da `python models/i20.py`, `bpy` paketiyle). Pişirme ve dışa aktarma `models/fc5_out.py` ile ortaktır. `models/i20.blend` kaynak dosyadır, oyuna yalnız `models/i20.glb` iner.
- `I20`, `i20Apply(g,d)`, `i20Paint`: `fc5Load` dördüncü `loadShell` çağrısıyla yükler. Kamera, göstergeler, aynalar ve dingiller kod modelinden gelir. Kabin noktaları yeni kabuğun içine alınır, kaput ve omuz kenarının altına koyu astar eklenir. Dosya yoksa kod modeli kalır.
- Dört tekerlekle yakın 38.706, uzak yaklaşık 6.000 üçgen, 1,4 MB. Testler `tests/unit/i20model.test.mjs`, `node tests/shots/render.mjs i20`, `node tests/sw.test.mjs`.

### 2.2l v4.73 gece ışığı ve kamera hissi (isimle ara)
- `LFXQ()`: ışık efektlerinin gücü. Masaüstü Ultra 1, Yüksek 0.6; telefon, Orta, Retro ve tasarruf 0.
- `brkMat`/`brkQ`: gece frende stopun yola vuran kırmızısı. `placeVeh` içinde `o.brk` ile tamponun 1 m arkasına `brkTex` yumuşak ovali (3 m boy, araç eni+0,8 m; çekirdeksiz, yolda nokta gibi görünmesin diye); saydamlık her karede `LFXQ()*NIGHT*0.3`.
- `lensFlare(W,H)` (`drawHUD` başında): HUD tuvalinde güneşten ekran ortasına `LFR` halkaları. İç kamera, gece, yağmur/sis/toz ve alçak güneşte (`sunDir.y<0.1`) yok. Derinlik bakılmaz: yakın ağaç güneşi örterse parlama yine görünebilir.
- `updCamera` içinde `cDip`, `cGj`, `cGear`: frende eğilme, vites sarsıntısı, hızda titreşim (`simT` sinüsleri). `cfg.shk` (Ayarlar, `#shk`) kapatır. Yalnız kamera konumu ve bakış noktası değişir.
- Test: `tests/unit/nightcam.test.mjs`.

### 2.2k v4.72 yağmur ayrıntıları (isimle ara)
- `WSH`: ön camda damla ve silecek. `geo(g)` ön camı arabanın `g.glass` geometrisinden seçer (gözün önünde, öne ve yukarı bakan üçgenler), sonucu `g.ws` içinde saklar; uv metre cinsindendir. Damlanın silinme zamanı sileceğin sinüs hareketinden hesaplanır, kayıt tutulmaz. `upd` her karede `ckOn` ile çağrılır.
- `RIP` ve `rRing` (yol gölgelendiricisi): yağmur halkaları, masaüstü, 34 m'ye kadar.
- Kuruma yapılmadı: hava sürüş içinde değişmiyor, değişseydi `ENV.grip` de (yani fizik) değişirdi.
- Test: `tests/unit/raindetail.test.mjs`.

### 2.2j v4.71 ışık huzmeleri (isimle ara)
- `HZM`: far ve sokak lambası huzmeleri, kameraya dönen şeritler, tek örnekli çizim (masaüstü 160, telefon 24). `start` her karede havanın yoğunluğunu (`k`) hesaplar, `placeVeh` ve lamba döngüsü `add` ile ekler, `done` yükler. Gölgelendiricideki sınırlar (`min`, `clamp`) şart: kenar yumuşatma örnekleri şerit dışına taşar, yoksa siyah çizgi çıkar. Alfaya 0 yazar (ıslak yol yansıması alfayı kullanır).
- `godRays()`: masaüstü Ultra, çeyrek boy `ult.g1`, güneşe doğru 28 adım; gücü `upMat.gs`. Gece, yağmurda ve güneş arkadayken çalışmaz.
- Test: `tests/unit/beam.test.mjs`.

### 2.2i v4.70 ışık eğrisi ve pozlama (isimle ara)
- `film(c)` (`gradeGLSL` içinde): ACES, 0,3'ün altında hiç dokunmaz, 1'e doğru artar, rengin oranını %70 korur. AgX de denendi: araba renklerinde ortalama fark 12,5 (ACES 7), sarı ve turuncu soluyordu. Sıra: pozlama, `film`, renk ayarı, `colorspace_fragment` (tek sRGB dönüşümü).
- `autoExp(hedef)`: resmin 48 noktasından ortalama ışık, 1x1 dokuda iki kopya arasında biriktirilir (0,8 ile 1,3 arası). İşlemciye okunmaz. `aeRef` o saat, hava ve haritanın ölçülen olağan ışığıdır; sahne ışığı değişirse bu sayılar yeniden ölçülmeli.
- `HF` yoksa (telefon) ikisi de kapalı, eski eğri kalır. Test: `tests/unit/tone.test.mjs`.

### 2.2h v4.69 uzaklık kademeleri (isimle ara)
- Evlerde uzak pencere ve kapı birer düz yüzeydir. Çerçeve ve temel yalnız yakında çizilir. Filtre kapalıysa tek kademe çizilir. Parça silinince geçiş malzemeleri havuza döner.
- `simplify(geo,cell)` noktaları hücrelerde birleştirir; trafik için `npcLod` 60 m sonrası 7,5 cm, 170 m sonrası 18 cm hücre kullanır (50 / 150 m'de geri döner). `lodOf` karede en çok bir parça hazırlar, sonuç geometride saklanır. Dosyasında uzak kopyası olmayan çevrimiçi oyuncu arabaları için `autoLod`.
- Yol parçası: `g.lo` uzak kopyayı verir (işlev: sade biçim, null: çizilmez). Uzak kopya tek ağ olarak `userData.lod=[yakın,uzak]` içinde durur, Ultra'da 300, diğerlerinde 240 m'den sonra kullanılır. Düz resim (billboard) yerine sade biçim seçildi: tek çizimde kalır, yandan bakınca incelmez, ışığı doğru alır.
- `fadeTo(ağ,f,ters)`: saydamlık yerine piksel seyreltme. `fadeWarm` gölgelendiricileri arka planda derler; hazır olana kadar geçişler serttir. Orta ve piksel modunda kullanılmaz.
- `cvs` 4096 ve üstü tuvali çizer çizmez işlemci belleğine kopyalar (ekran kartındaki tuval soğuk açılışta silinebiliyor, yol siyah çıkıyordu).
- Test: `tests/unit/lod.test.mjs`.

### 2.2g v4.65 hacimli bulut ve yer sisi (isimle ara)
- `CL`, `cloudUpd(dt)`, `clNoiseMat`, `clMat`: 64³ gürültü ekran kartında bir kez üretilir. Işın yürütme gökyüzünü saran bir resme yapılır (Ultra 2048x512, Yüksek 1024x256), her karede 1/64'ü; kare hızı düşükse (`ult.fx`) 1/128'i. Biten resme `skyU.cm` ile yumuşak geçilir.
- Ekran çözünürlüğünde çizip derinlikle kesmek yerine bu yol seçildi: kamera dönünce iz ve titreme olmaz, gökyüzü küresi zaten dağların arkasında çizilir, araba yansıması aynı küreden gelir.
- Resimde renk yoktur (R güneş, G gök ışığı, A örtme); renkler `skyU.cS` ve `skyU.cA` ile verilir. Eski bulut resimleri `CL.a` kadar söner. Bağlantı kopup gelirse `clReset` baştan çizer.
- `HFOG`: yer sisi [yoğunluk, yükseklik, başlangıç, tavan]. three.js'in `fog_*` parçalarına eklenir, Float32Array kopyalanmadığı için tek yazış bütün malzemelere gider. Telefonda `CL.off` ve sis kodu hiç eklenmez.
- Test: `tests/unit/clouds.test.mjs`.

### 2.2f v4.64 gökyüzü resimleri (isimle ara)
- `SKYP`, `skyWant(n,g)` (gündüz/akşam/gece/kapalı payları, toplamı 1), `skyLoad(i)`, `skyPic(dt)`: `applyLight()`'tan hemen sonra çalışır; `skyU.pt/pw/pm/pg/pf`, sis ve ufuk rengini ayarlar. Pay 0 ise eski gökyüzü çizilir.
- `envUpd` anahtarı payları da içerir: gökyüzü değişince araba yansıması yenilenir.
- Resimler ve betik `sky/`, kaynaklar `docs/SKY.md`, test `tests/unit/sky.test.mjs`.

### 2.3 Son (satır 3409–3415)

Service worker kaydı ve yeni sürüm denetimi: `ver.json?<zaman>` okunur, `v` farklıysa ve oyun güvenli durumdaysa (`window.__mkSafe`) sayfa bir kez yenilenir, değilse "Yeni sürüm hazır" notu gösterilir.

## 3. Veri

- **localStorage** (`mm.` öneki, `store`): ayarlar `cfg`, rekor `best`, bekleyen puan `acPend_<uid>`, onaysız kayıt `acFly_<uid>`, dokunmatik tercihi.
- **Firestore** (ayrıntı `firestore.rules`): `players/{uid}` (ad, anahtar, puan/kazanılan/verilen, rekor, oyun, süre, arabalar, açılan harita/hava `unl`, modifiyeler, başarımlar, koşu `run`, haftalık `wk`/`wpts`, günlük `dk`/`dpts`/`dt`/`dg`, eşleştirme `merged`/`mergedFrom`, `ban`), `links/{eskiUid}` (eşleştirme bağlantısı + `snap` yedeği), `config/game` (`maxRate`), `admins/{uid}`.
- **Online**: PeerJS ile tarayıcılar arası doğrudan bağlantı; sunucuda oyun durumu tutulmaz. Oyundaki eşlerden biri (kimliği sıralamada en küçük olan, `computeHost`) NPC trafiğini yönetir ve diğerlerine dağıtır (`encodeNPCs`/`applyNPCs`).

## 4. Hedef modül yapısı ve kademeli geçiş

> Planın hedef modül listesinin tam metni bu depoya kopyalanmadı. Aşağıdaki yapı bugünkü bölümlerden önerilmiştir; plan metniyle karşılaştırılıp ad/sınır farkı varsa plana uyulmalı.

GitHub Pages derleme adımı olmadan çalıştığı için hedef, **derleyicisiz ES modülleri**dir (`<script type="module" src="src/main.js">`). Böylece Pages'te hiçbir şey değişmez, testler modülleri doğrudan `import` eder.

```
src/
  main.js            açılış, ana döngü (frame), ekran geçişleri
  util.js            clamp, lerp, hash, store
  config/
    vehicles.js      PS (fizik tanımları)          ← 376–418
    prices.js        CAR_PRICE, MODS fiyatları (P2: tek merkez, kurallarla aynı)
    maps.js          MAPS, WXS
  sim/               DOM ve three.js'e dokunmayan saf kod (node'da test edilir)
    tyre.js          tyre, TY, torqueF
    physics.js       stepCar                         ← 450–661
    collision.js     impulse, barrier, obb, sat
    traffic.js       NPC, şerit değiştirme, boş şerit kuralı ← 698–813
    scoring.js       passPts, weave, scoring, bank, addPts
  account/
    core.js          @acc-core bölümü                ← 922–1108
    ui.js            hesap formu, accUI
    leaderboard.js   lbOpen
    admin.js
  net/online.js      PeerJS                          ← 1267–1395
  audio.js
  input/             keyboard.js, touch.js
  render/            scene.js, vehicles.js, bike.js, pdef.js, road.js, camera.js, hud.js, env.js
  ui/                menus.js, garage.js, settings.js
```

### Geçiş adımları (her adım ayrı sürüm, her adımda CI yeşil ve oyun davranışı aynı)

1. **İşaretle, taşıma.** Saf bölümlere `@acc-core` gibi başlangıç/bitiş işaretleri koy (`@sim-physics`, `@sim-traffic`, `@sim-scoring`). `tests/emu/build.mjs` benzeri bir çıkarıcıyla node'da birim testi yaz (Vitest ya da node:test). Kod index.html'de kalır, risk sıfıra yakın.
2. **Önce saf veriyi çıkar.** `PS`, `MAPS`, fiyatlar → `src/config/*.js`. index.html bunları `import` eder. `firestore.rules` fiyatları ile `prices.js` aynı mı diye bir CI kontrolü eklenir.
3. **Saf simülasyonu çıkar.** `stepCar`, lastik, çarpışma, trafik, puanlama → `src/sim/`. Bunlar three.js'e dokunmamalı; dokunan yer varsa önce o bağımlılık parametreye çevrilir. Araç hissi için "0–100 ve son hız aynı kaldı mı" testi bu adımdan önce yazılır.
4. **Hesap çekirdeğini çıkar.** `@acc-core` → `src/account/core.js`; `tests/emu` doğrudan bu dosyayı import eder (`build.mjs` gereksizleşir). Tarayıcı bağımlılıkları (`notify`, `accUI`, `store`) parametre olarak verilir.
5. **Online, ses, giriş** modüllere ayrılır.
6. **Çizim ve arayüz** en son ayrılır (en büyük ve gözle test gerektiren kısım; her adımdan sonra tarayıcı + telefon kontrolü).
7. sw.js önbellek listesine (`CORE`) yeni dosyalar eklenir; çevrimdışı açılış tekrar test edilir.

Her adımda: mm'de önce, sonra Makas; `check_syntax.mjs` çok dosyalı yapıya göre güncellenir (her `src/**/*.js` için `node --check`).

### v4.68 · Fiorino dikiz aynası

Yük bölmesinin tek parça sacı arka görüşü kapatıyordu. models/fiorino.py iki kademede de çerçeve ve alt sac üretir. tests/unit/fiorinomodel.test.mjs ayna ile iki arka cam arasında altı ışını ve alt sacı denetler.
