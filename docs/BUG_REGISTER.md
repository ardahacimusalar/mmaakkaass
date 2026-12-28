# Bug kaydı

## v4.64 · Fiat Fiorino görsel kontrolü

İlk denemede sürücü gözünden 1.891 ışının 6'sı kaputun altından yola çıkıyordu; kaput astarı genişletildi, sonra 0. Arka stopun ortasındaki boşluk ve sürgülü kapı rayının karşı yanda görünen gölgesi giderildi. `tests/unit/fiorinomodel.test.mjs` ışınları, kabin taşmasını, plakayı, yazının yerini ve ayna kasasını denetler. Arda iç kamerada ön direği çok ince gördü: dış kabuk tek yüzlü olduğundan içeriden yalnız 1° genişliğinde kod direği görünüyordu. Cam çevresindeki kabuk içeri kaydırılarak döşeme yapıldı (göz hizasında sol 23,5°, sağ 13°); yan aynaların önündeki köşe açık bırakıldı. Aynı test direk genişliğini ve iki yan aynanın görünmesini denetler.

## v4.62 · Peugeot 106 görsel kontrolü

Yeni modelin ilk denemesinde arka döşeme bagajdan görünüyordu. Kabin sınırları daraltıldı. `tests/unit/p106model.test.mjs` yan yüzlerde 21 taşma buldu, düzeltmeden sonra 0. Sürücü gözünden 1.891 ışın kaput ve kapı altını denetler. Bagaj yazısının ters gölgesini önlemek için 106'nın krom parçaları simetrik gölge pişirimine katılmaz. İç kamerada ilk entegrasyon üç sarı göstergeyi kaybetti ve ayna kasasını yansımanın önüne taşıdı. Aynı test eski modeldeki gösterge noktalarıyla ayna kasasının konumunu da karşılaştırır. Gözle kontrol için Test sürüşünde kamerayı arkaya çevirip stopların arasına ve sağdaki 106 yazısına bakılır.

Her bug için önce yeniden üreten test yazılır (`AGENTS.md` madde 4). Bu dosya planın bug kayıt biçimini izler. Planın tam metni bu depoya kopyalanmadı: aşağıda başlığı "plan metninde" yazan maddelerin başlık ve ayrıntıları plan metninden (Arda'nın 19 Aralık 2026 mesajı) bu dosyaya aktarılmalıdır. Numaralar planınkiyle aynıdır.

## Biçim

Yeni bir bug şu alanlarla eklenir:

```
### BUG-NN — Kısa başlık
- Öncelik: P0 | P1 | P2 | P3
- Alan: hesap/puan | kurallar | fizik | trafik | online | arayüz | ses | çizim | PWA
- Durum: OPEN | IN PROGRESS | FIXED | VERIFIED | WONTFIX | BLOCKED
- Bulunduğu sürüm: v3.xx        Düzeltildiği sürüm: v3.yy
- Belirti: oyuncu ne görüyor
- Yeniden üretme: adım adım (ya da test adı)
- Kök neden: kodda neden oluyor (fonksiyon adı)
- Düzeltme: ne değişti
- Test: dosya + test adı (otomatik) ya da elle adımlar
- Test durumu: PASS (neyle, kim, ne zaman) | FAIL | NOT TESTED (neden) | BLOCKED (neye takılı)
- Canlı durum: mm canlıda? Makas'a taşındı mı? Kurallar Makas konsolunda yayınlandı mı?
```

Durumlar: **OPEN** açık; **IN PROGRESS** üzerinde çalışılıyor; **FIXED** kodda düzeltildi ve otomatik/elle testi geçti; **VERIFIED** canlıda (mm ve Makas) doğrulandı; **BLOCKED** bir şeye takılı (ör. konsolda kural yayını); **WONTFIX** düzeltilmeyecek (gerekçesiyle).

## Özet

| ID | Başlık | Öncelik | Durum | Sürüm | Test durumu |
|---|---|---|---|---|---|
| BF-78 | Karadeniz'de yakın tepenin eteği yerden kopuk, altından gökyüzü görünüyor | P2 | FIXED | v4.76 | PASS — ambiyans.test.mjs |
| BF-67 | Yeni bir trafik arabası rengi ilk göründüğünde gövde baştan kuruluyor (kare kaçabilir) | P3 | FIXED | v4.49 + 2. adım (dal bugfix/bf67-trafik-geo) | PASS — bf67.test.mjs, npc.mjs 18 görüntü aynı |
| BF-77 | İç kamerada kaputun arka kenarının altından yol görünüyor | P2 | FIXED | v4.59 | PASS — cockpithood.test.mjs |
| BF-76 | Ultra'da FC5'in koyu gri boyası açık mavi-gri görünüyor (yayına çıkmadan bulundu) | P2 | FIXED | v4.58 | PASS — paintcolor.test.mjs |
| BF-75 | FC5 ön koyu çıta yeni farların içinden taşıyor | P3 | FIXED | v4.58 | PASS — bf74_75.test.mjs |
| BF-74 | FC5 ön H rozeti "II" gibi görünüyor | P3 | FIXED | v4.58 | PASS — bf74_75.test.mjs |
| BF-73 | Telefonda Yüksek, yük altında gölgeyi ~16 sn'de bir küçültüp büyütüyor (yayına çıkmadan bulundu) | P2 | FIXED | v4.58 | PASS — highfx.test.mjs |
| BF-72 | Dokunmatik Ultra efektleri yük altında ~8 sn'de bir açılıp kapanıyor | P1 | FIXED | v4.57 | PASS — ultrafx.test.mjs |
| BF-71 | Dokunmatik Ultra düşük çözünürlükte başlıyor | P1 | FIXED | v4.56 | PASS — ultramobile.test.mjs |
| BUG-22 | B3 yasaklılar tüm liderlik tablolarından çıkar | P1 | FIXED | v3.84 | PASS — node (lbRank/lbOwnRank); sorgu NOT TESTED |
| BUG-23 | plan metninde | — | OPEN | — | — |
| BUG-24 | C1 FPS ölçümü fizik adımından ayrı | P1 | FIXED | v3.84 | PASS — tests/unit/physfix.test.mjs |
| BUG-25 | plan metninde | — | OPEN | — | — |
| BUG-26 | plan metninde | — | OPEN | — | — |
| BUG-27 | plan metninde | — | OPEN | — | — |
| BUG-28 | plan metninde | — | OPEN | — | — |
| BUG-29 | plan metninde | — | OPEN | — | — |
| BUG-30 | plan metninde | — | OPEN | — | — |
| BUG-31 | plan metninde (v3.83 puan güvenliği kapsamında) | P0 | FIXED | v3.83 | PASS — tests/emu points.test.mjs |
| BUG-32 | plan metninde (v3.83 puan güvenliği kapsamında) | P0 | FIXED | v3.83 | PASS — tests/emu points.test.mjs |
| BUG-33 | plan metninde (v3.83 puan güvenliği kapsamında) | P0 | FIXED | v3.83 | PASS — tests/emu points.test.mjs |
| A5 | Haftalık/günlük puan kaybı (toplamla aynı işlemde değildi) | P0 | FIXED | v3.83 | PASS — tests/emu points.test.mjs |
| BUG-34 | plan metninde | — | OPEN | — | — |
| BUG-35 | plan metninde | — | OPEN | — | — |
| BUG-36 | plan metninde | — | OPEN | — | — |
| BUG-37 | D2 R250 görünen ağırlık 180 kg / fizik 790 | P1 | FIXED | v3.84 | PASS — tests/unit/physfix.test.mjs |
| BUG-38 | C4 pit dönüşünde tam fizik sıfırlama | P1 | FIXED | v3.84 | PASS — tests/unit/physfix.test.mjs (gerçek stepCar) |
| BUG-39 | plan metninde | — | OPEN | — | — |
| BUG-40 | E1 online sürüm/protokol uyumluluğu | P1 | FIXED | v3.84 | PASS — node, sahte PeerJS; gerçek WebRTC NOT TESTED |
| BUG-41 | F3 koleksiyoncu I–IV + motosiklet | P2 | FIXED | v3.84 | PASS — tests/emu economy.test.mjs |
| BUG-42 | plan metninde | — | OPEN | — | — |
| BUG-43 | C6 el freni/debriyaj, motosiklette arka fren | P1 | FIXED | v3.84 | PASS — tests/bh1 phys.test |
| BUG-44 | C7 çevrimdışı: eksik dosyayla hazır deme | P1 | FIXED | v3.84 | PASS — tests/sw.test.mjs |
| BUG-45 | firestore.rules oyuncu güncelleme kuralı 1000 ifade sınırına dayanıyordu | P0 | FIXED (emülatör) / BLOCKED (canlı) | v3.83 | PASS — emülatör; canlıda yayın bekliyor |
| BF-01 | Kaza paneli (v3.85) açıkken oyun duraklamıyordu: oyun süresi sayılıyor, zamana karşı süre akıyordu | P2 | FIXED (main, v3.88) | — | PASS — tests/bh1/crashpanel.test.mjs (önce FAIL: 90 sn sayıldı, beklenen 30); tarayıcı NOT TESTED |
| BF-02 | Tek kişilikte pencere odağı gidince (Alt+Tab, bildirim perdesi) oyun duraklamıyordu: araba kontrolsüz akıyor, zamana karşı süre işliyordu | P1 | FIXED (main, v3.88) | — | PASS — tests/bh1/blurpause.test.mjs (önce FAIL); tarayıcı NOT TESTED |
| BF-03 | Adını değiştirmiş eski hesap, Hesap eşleştir'de oyunda görünen yeni adıyla eşleştirilemiyordu ("eski kullanıcı adı ya da şifre yanlış") | P2 | FIXED (dal bugfix/ad-degistirme-giris) | — | PASS — tests/emu/names2.test.mjs (önce FAIL: auth/user-not-found) |
| BF-04 | Adını değiştirmiş eski hesap "Şifremi unuttum"da yeni adını yazınca "Bu kullanıcı adıyla bir hesap yok"; istek beklerken yeni adla girişte "admin onayı bekliyor" yerine "şifre yanlış" | P2 | FIXED (dal bugfix/ad-degistirme-giris) | — | PASS — names2 (önce FAIL: no-user, auth/wrong-password) |
| BF-05 | Eşleştirilip silinmiş eski hesabın yeni adıyla girişte "e-postanla gir" yerine "şifre yanlış" çıkıyordu | P3 | FIXED (dal bugfix/ad-degistirme-giris) | — | PASS — names2 (BF-03 düzelmeden denenemiyordu) |
| BF-06 | Şifresi admin onayıyla yenilenip taşınan oyuncu, adını değiştirdikten sonra kendi eski adına dönemiyordu (yasaklı eski kopyası adı tutuyordu) | P3 | FIXED (dal bugfix/ad-degistirme-giris) | — | PASS — names2 (önce FAIL: name-taken); başkası o adı yine alamaz PASS |
| BF-07 | Yasaklı oyuncuda "Adı değiştir" düğmesi vardı; basınca eşleştirmeye ait yanlış metin ("Bu eski hesap yasaklı, eşleştirilemez") çıkıyordu | P3 | FIXED (dal bugfix/ad-degistirme-giris) | — | PASS — tests/bh1/banrename.test.mjs (önce FAIL); tarayıcı NOT TESTED |
| BF-08 | tests/emu npm test betiği names.test.mjs'i çalıştırmıyordu (ad testleri toplu koşuda atlanıyordu) | P3 | FIXED (dal bugfix/ad-degistirme-giris) | — | betik names + names2'yi de çalıştırır |
| BF-13 | Ad belgeleri doldurulduktan sonra admin panelinde puan tavanı/şüpheli eşiği kaydedilince config/game baştan yazılıyordu (merge yok); unames bayrağı silinip oyun eski ad aramasına dönüyordu. Sadece feat/unames dalında | P2 | FIXED (dal bugfix/ayar-kaydi-unames) | — | PASS — tests/bh1/cfgmerge.test.mjs 4/4 (önce 3/4) |
| BF-09 | İnternet yokken ad değiştirme 12 sn sonra "Bir şeyler ters gitti (timeout)" diyordu, ama yazma kuyrukta kalıp internet gelince ad yine de değişiyordu | P2 | FIXED (bugfix/ad-cevrimdisi-lobi, onay bekliyor) | — | PASS — tests/emu/oturum3.test.mjs (önce 0/4 FAIL); tarayıcı NOT TESTED |
| BF-12 | Hesaptan çıkınca online lobide ve sohbette eski hesabın adı görünmeye devam ediyordu | P3 | FIXED (bugfix/ad-cevrimdisi-lobi, onay bekliyor) | — | PASS — tests/emu/oturum3.test.mjs; tarayıcı NOT TESTED |
| BUG-46 | i20'nin 3. stop lambası arabanın önünde, havada çiziliyordu (rearF gövde üstündeki yükseklikte ön uca düşüyordu); "test edildi" denmişti | P1 | FIXED | v3.89 | PASS — tests/shots/render.mjs (eski sürümde FAIL); oyunda ekran görüntüsü |

BUG-45 numarası planın listesinin devamı olarak verildi; plan 44'ten fazla madde içeriyorsa yeniden numaralandırın.

Test sonuçları hakkında: v3.83'ün emülatör sonuçları (65 test, hepsi PASS) v3.83'ü geliştiren oturumun çalıştırmasıdır. Bu dosyanın yazıldığı dalda emülatör testleri yeniden çalıştırılmadı; bundan sonra her push'ta CI (`.github/workflows/ci.yml`, G3/G4) çalıştıracak.

### BF-67 — Yeni bir trafik arabası rengi ilk göründüğünde gövde baştan kuruluyor
- P3 · Performans · FIXED · v4.49 (1. adım) ve dal bugfix/bf67-trafik-geo (2. adım) · Bulan: Bug Finder, mm v4.48 kod ölçümü, 26.12.2026
- Belirti: trafik arabaları tip × renk (9 × 12 = 108) ayrı ayrı kuruluyor. Yeni bir tip/renk ilk kez görününce kurulum sürüş sırasında, çizimde yapılıyor; masaüstünde ~2,5 ms, telefonda birkaç katı, bir kare kaçabilir.
- 1. adım (v4.49, ef6fa56): yuvarlatılmış gövde şekli (carShape) tip başına önbelleğe alındı. Kayıtta açık kalmıştı.
- 2. adım (27.12.2026): her tip bir kez iki deneme rengiyle kurulur (NTPL); iki kurulumda farklı çıkan köşeler boyalı köşelerdir. Yeni renk konum, normal ve sıra dizilerini kalıpla paylaşır, yalnız renk dizisini kopyalayıp boyar. İki kurulum rengin dışında bir yerde farklıysa o tip eski yoldan kurulur.
- Ölçüm (Node 22, sunucu, 108 arabanın hepsi, soğuk): v4.48 öncesi gibi (önbelleksiz) ~370 ms, v4.72 ~270 ms, 2. adım ~65 ms (kalıplar dahil). Kalıp kurulduktan sonra yeni renk 0,07 ms, tam kurulum 2,25 ms. Bellek (108 araba) 33,9 MB → 13,2 MB. Tipin ilk rengi iki kurulum yapar (~5 ms), menüdeki trafik bunları çoğunlukla önceden kurar.
- PASS — Claude, Node 22, 27.12.2026, tests/unit/bf67.test.mjs: 108 arabanın her parçası (konum, normal, renk, diğer alanlar) eski yoldan kurulanla birebir aynı; renkler konum dizisini paylaşıyor; yeni renk tam kurulumun %30'undan ucuz. tests/shots/npc.mjs 9/9 PASS, 18 görüntü 930d666 ile bayt bayt aynı.

### BF-78 — Karadeniz'de yakın tepenin eteği yerden kopuk
- P2 · Çizim · FIXED · v4.76 · Bulan: Claude (mmaakkaass sitesinde kontrol), 28.12.2026
- Belirti: yolun yanındaki düzlük ile tepe arasında açık mavi bir şerit. v4.75 ile geldi, Makas'a geçmedi.
- Sebep: `AMH.kar` yükselmeyi yoldan 34 m'de başlatıyordu, tepe ızgarası (`AMC`) ise 58 m'de başlar. Izgaranın ilk sırası 9,6 m'ye kadar havada kalıyordu.
- Düzeltme: başlangıç 58 m, geçiş 66 m (eskisi 34 + 85; tam yükseklik neredeyse aynı yerde).
- PASS — Claude, Node 22, 28.12.2026, tests/unit/ambiyans.test.mjs: düzeltmeden önce Karadeniz'de FAIL (9,59 m), sonra üç haritada en çok 0,03 m.

### BF-77 — İç kamerada kaputun arka kenarının altından yol görünüyor
- P2 · Araç görünümü · FIXED · v4.59 · Bulan: Arda (FC5, iç kamera, yolda), 27.12.2026
- Belirti: iç kamerada ön camın dibinde, kaputun arka kenarının hemen altında ince bir şeritten yol görünüyordu. Araç dururken de vardı.
- Sebep: torpidonun üstü ön camın dibinde, kaputun arka kenarından birkaç santim aşağıda bitiyor. Aradaki boşluktan bakan göz kaput yüzeyinin altına, altı açık motor bölmesine giriyor ve yolu görüyordu. Kabin gövdesini kesen deckless/cutCabin değil, kaput altının boş olması sebepti. İlk sürümden (357d722) beri 13 arabanın 12'sinde vardı.
- Düzeltme: kabin kabuğuna, ön cam dibinden 0,5 m öne, kaput yüzeyinin 0,9 cm altında koyu bir panel. Kaput yüzeyi ortada kabarık olduğu için panel 10 şerit hâlinde, her şerit üstündeki kaputla yükseliyor; şeritler 6 mm üst üste biniyor (Ultra'da aralarında ince çizgi kalmasın diye).
- PASS — Claude, Node 22, 27.12.2026, tests/unit/cockpithood.test.mjs (25f1be4'te 12 arabada FAIL). Chrome'da delik ölçümü (kaputun altına inen ve hiçbir parçaya çarpmayan ışın): v4.58'de FC5 369, Supra 629, Egea 421; düzeltmeyle 9 arabada 0.
- Chrome (c9f070d): masaüstü 1280×720 ve telefon boyu 896×414, Yüksek ve Ultra, gündüz, gece, yağmur; FC5 ve öteki arabalar düz yolda, hızlanırken, frende, şerit değiştirirken kaputun altından yol görünmüyor. Sert sağ-sol yaparken ölçülen sol taraftaki boşluklar yan camdan görünen yol (gövde yatıyor), açıklık değil. Kaput ve takip kamerası değişmedi; FC5'in arkası aynı.

### BF-76 — Ultra'da FC5'in koyu gri boyası açık mavi-gri görünüyor
- P2 · Araç görünümü · FIXED · v4.58 geliştirilirken bulundu, yayına çıkmadı · Bulan: v4.58'i yapan oturum, ölçen Claude (Chrome, masaüstü Ultra, gündüz, 27.12.2026)
- Belirti: arka panelin ortalama rengi v4.57 Ultra'da 31,29,35, v4.58 Yüksek'te 31,29,36; v4.58 Ultra'da 38,40,53. Araç başka bir renk gibi duruyordu.
- Sebep: yeni fiziksel boya gökyüzünün mavi yansımasını boyanın rengine karıştırıyordu; pürüzlülük, metaliklik ve vernik ayarı tonu değiştirmedi.
- Düzeltme: carFinish boyasında ışıklandırmadan sonra koyu ve orta tonlar boyanın kendi tonuna çekilir (%80, parlak vernik ışığı beyaz kalır); ortam yansıması 1,12'den 0,85'e. Sonuç: 40,37,43, Yüksek'le aynı ton, vernik parlaklığıyla biraz açık.
- PASS — Claude, Node 22, 27.12.2026, tests/unit/paintcolor.test.mjs (b2f1eed'de FAIL). Chrome'da canlı sayfanın kopyasında ölçüldü. NOT TESTED: gece ve yağmurda ayrıca ölçülmedi.

### BF-75 — FC5 ön koyu çıta yeni farların içinden taşıyor
- P3 · Araç görünümü · FIXED · v4.58 (dal bugfix/bf74-fc5-on, PR #2) · Bulan: Bug Finder (Claude), 27.12.2026, Chrome'da yakın açı
- Sebep: farlar arasındaki koyu çıta ve üstündeki krom kenar W*0.46 genişliğindeydi; yeni farların iç ucu x 0,365'te, kutular far camının içinden görünüyordu.
- Düzeltme: genişlik 0,72 (yarısı 0,365).
- PASS — Claude, Node 22, 27.12.2026, tests/unit/bf74_75.test.mjs (52f90b9'da FAIL).

### BF-74 — FC5 ön H rozeti "II" gibi görünüyor
- P3 · Araç görünümü · FIXED · v4.58 (dal bugfix/bf74-fc5-on, PR #2) · Bulan: Bug Finder (Claude), 27.12.2026, Chrome'da günüz FC5
- Sebep: hbadge'in parçaları ayrı ayrı kaportaya itiliyordu. Önde kaporta eğik olduğu için yatay çizgi zeminin 1 mm içinde kaldı, sadece iki dikey çizgi göründü. Arkada sorun yoktu.
- Düzeltme: parçalar aynı yükseklikten çıkıp tek grup (_grp 'hb'+yön) olarak itiliyor, yatay çizgiler sonra yerine kaydırılıyor.
- PASS — Claude, Node 22, 27.12.2026, tests/unit/bf74_75.test.mjs (52f90b9'da FAIL); tests/shots/render.mjs civic önce/sonra görüntüsünde önde H okunuyor.

### Not — Orta kaliteye geçişte ~1,6 sn donma (düzeltilmedi)
- Chrome'da Ultra/Yüksek'ten Orta'ya geçerken bir kez ~1,6 sn duruyor. Gölgeler kapanınca malzemeler yeniden derleniyor; v4.56'dan önce de vardı. Ayar değişiminde bir kez oluyor, oyun sırasında değil.
### BF-73 — Telefonda Yüksek, yük altında gölgeyi ~16 sn'de bir küçültüp büyütüyor
- P2 · Çizim · FIXED · v4.58 geliştirilirken bulundu, yayına çıkmadı · Bulan: Claude, 27.12.2026
- Sebep: grafik/teknikler dalındaki ilk PF.eco mantığı BF-72 ile aynıydı: geri dönüş beklemesi katlanmıyordu. Tam efektte 44, azaltılmışta 60 kare/sn veren telefonda 10 dakikada 63 geçiş.
- Düzeltme: ecoStep(): dönüş 20 sn akıcı kare ister, 30 sn içinde yine düşerse 40, 80, 160 sn'ye katlanır, 2 dk sorunsuz geçince 20 sn'ye döner. Yüksek yeniden seçilince sıfırlanır.
- PASS — Claude, Node 22, 27.12.2026, tests/unit/highfx.test.mjs (eski mantık aynı simülasyonda 63 geçiş, sınır 13). NOT TESTED (gerçek iPhone). Makas'a taşınmadı.

### BF-72 — Dokunmatik Ultra efektleri yük altında ~8 sn'de bir açılıp kapanıyor
- P1 · Çizim · FIXED · v4.56 → v4.57 · Bulan: PR #1 incelemesi (Claude), 27.12.2026
- Belirti: efektleri azaltmak kareyi kurtaran ama açmak düşüren bir telefonda (iPhone 11 gibi) parlaklık, yansıma, gölge haritası (2048↔1024), çim mesafesi ve ortam küpü ~8 sn'de bir değişir; her geçişte resize() takılması.
- Sebep: ultStep() efektleri (ult.fx) 1 sn düşük karede açıyor, 5 sn iyi karede kapatıyordu; kapatınca yük geri gelip 1 sn sonra yine açıyordu. Bekleme katlanması yoktu. Simülasyonda 22 ve 18,5 ms yükte 60 sn'de 15 resize.
- Düzeltme: efektleri kapatmak için 20 sn akıcı kare (P.fw). Kapatıldıktan sonraki 30 sn içinde yine düşerse bekleme ikiye katlanır (en fazla 160 sn); 2 dk sorunsuz geçince 20 sn'ye döner. Çözünürlük artışı 1 sn yerine 3 sn. 48/50 Hz denemesi değişmedi.
- Aynı değişiklikte: Ultra yeniden seçilince ultReset() (ult.s ve ult.fx eski azaltılmış değerde kalıyordu); efektler azalınca çim 120 m yerine 240 m.
- PASS — Claude, Node 22, 27.12.2026, tests/unit/ultrafx.test.mjs (f33c9dc'de FAIL: 2 dk'da 31 geçiş). ultramobile.test.mjs geri dönüş süresi yeni beklemeye göre 12 sn'den 30 sn'ye çıkarıldı. NOT TESTED (gerçek iPhone). Canlıya çıkmadı. Makas'a taşınmadı.

### BF-71 — Dokunmatik Ultra düşük çözünürlükte başlıyor
- P1 · Çizim · FIXED · v4.55 → v4.56
- Chrome’da dokunmatik 896×414, DPR 2 ile Test sürüşü aç. Ultra’da öndeki araçların cam ve stop kenarlarını kontrol et.
- resize() oranı 1,5 ile sınırlıyordu. ult.s başlangıçta 0,7 olduğu için ilk kare 941×435 piksele düşüyordu.
- Ultra en fazla DPR 2 ve iç ölçek 1 ile başlar. ultStep() önce efektleri azaltır. 48/50 Hz denemesinde hız artmazsa çözünürlüğü ve efektleri geri yükler.
- PASS — Codex, Node 22, 27.12.2026, tests/unit/ultramobile.test.mjs (önce FAIL). NOT TESTED (gerçek iPhone). Canlıya çıkmadı. Makas’a taşınmadı.

### v4.56 görsel iyileştirmeleri
- FC5 için altı açı ve fren kontrolü: node tests/shots/render.mjs civic.
- Gündüz Ultra ve Yüksek’i aynı kamera ile karşılaştır. Boya, cam, jant, temas gölgesi ve trafik yansımasını incele. Gündüz stoplarda büyük leke ve yolda yatay çizgi olmamalı.
- PASS — Codex, Node 22, tests/unit/ultraday.test.mjs (önce FAIL). Her iki yeni test CI’ın tests/unit/*.test.mjs döngüsünde çalışır.

## Ayrıntılar

### BF-01 — Kaza paneli açıkken oyun duraklamıyordu
- Bulan: Makas Bug Finder & Fixer, 20 Ara 2026.
- Belirti: v3.85'teki kaza paneli (PATLADIN/DÜŞTÜN) oyuncunun basmasını bekler, ama tek kişilikte oyun duraklamaz. Panelde beklenen süre (1) oyun süresine sayılıyordu (süre istatistiği ve süreye bağlı başarım ödülü sınırı achCap şişer), (2) Zamana karşı modunda RUN.t akıyordu, süre panelde bitebiliyordu.
- Sebep: crashOpen() sadece show('crashP') yapıyordu; duraklat menüsündeki paused + LB.pz yoktu. crashPit() hideAll() ile çıkıyordu.
- Düzeltme: crashOpen'da paused=!online.on ve lbTick(false); LB.pz=1 (openPause ile aynı). crashPit'te hideAll yerine resumeGame (paused=false, süre sayacı yeniden başlar). Online'da duraklatma yok, davranış değişmedi.
- Test: tests/bh1/crashpanel.test.mjs — düzeltmeden önce 2 FAIL, sonra 5 PASS. bh1, unit, ui, sw, fuzz 780/780 PASS (node). Tarayıcıda NOT TESTED.

### BF-02 — Pencere odağı gidince oyun duraklamıyordu
- Bulan: Makas Bug Finder & Fixer, 20 Ara 2026.
- Belirti: Tek kişilik koşuda Alt+Tab, başka pencereye tıklama, telefonda bildirim perdesi ya da uygulama değişince 'blur' tuşları bırakıyor (gaz, direksiyon sıfır) ama oyun sürüyordu; pencere görünürken araba trafikte kontrolsüz akıyor, zamana karşı modunda süre işliyordu. Geri gelince oyuncu çoğu zaman kaza anında dönüyordu.
- Düzeltme: @blur-pause bloğu: state 'run', online değil ve menü kapalıyken blur ya da sayfa gizlenince openPause(). Online'da duraklatma olmadığı için davranış aynı.
- Test: tests/bh1/blurpause.test.mjs (önce FAIL, sonra 7 PASS). Tarayıcıda NOT TESTED. Not: Chrome uzantısıyla otomatik testlerde pencere odağı giderse oyun duraklayabilir; testler resumeGame ile devam etmeli.

### BUG-31, BUG-32, BUG-33 — v3.83 puan güvenliği (başlıklar plan metninde)
- Öncelik: P0 (plan A1 kapsamı)
- Alan: hesap/puan
- Durum: FIXED
- Düzeltildiği sürüm: v3.83 (commit d6d66b1)
- v3.83'te bu üç madde birlikte kapatıldı; maddeye göre ayrım plan metninden yapılmalı. v3.83 düzeltmeleri:
  - Bekleyen puan (`acPend_<uid>`) sunucu onayına kadar silinmez; her koşu kapanışı tek sefer sayılır (onaysız kayıt `acFly_<uid>`, `acResolveFly`).
  - İnternetsiz çıkışta "offline" döner, "İnternet bağlantısı yok…" mesajı çıkar, yanlış "Bütün puanların kaydedildi" mesajı çıkmaz (`accSignOut`).
  - Tavanı aşan puanın kalanı o hesabın adına cihazda kalır, başka hesaba geçmez; doğru mesaj.
  - Aynı cihazda başka hesap diğerinin bekleyen puanını görmez/silmez (`pendFor`).
  - Kayıt sunucuya ulaşıp cevap gelmediğinde tekrar denemede çift sayım olmaz; iki sekmeden aynı anda kayıtta puan bir kez eklenir.
- Etkilenen yer: `@acc-core` — `accSignOut`, `acCheckpoint_`, `pendFor`, `pendSync`, `pendAdd`, `acResolveFly`
- Test: `tests/emu/points.test.mjs` bölüm 1–5
- Test durumu: PASS (v3.83 geliştirme oturumu, Firebase emülatörü)
- Canlı durum: mm'de v3.83; Makas'a taşınma ve tarayıcıda kontrol ayrıca yapılmalı

### A5 — Haftalık/günlük puan kaybı
- Öncelik: P0
- Alan: hesap/puan
- Durum: FIXED
- Düzeltildiği sürüm: v3.83 (commit d6d66b1)
- Belirti: Toplam puan kaydedilip haftalık/günlük sayaç kaydedilmeyebiliyordu; haftalık liderlikte puan eksik görünüyordu.
- Kök neden: Haftalık/günlük sayaçlar toplamla aynı işlemde yazılmıyordu; cihaz saati yanlışsa hafta/gün anahtarı tutmuyordu.
- Düzeltme: Haftalık (`wk`/`wpts`) ve günlük (`dk`/`dpts`/`dt`/`dg`) toplamla aynı kayıtta yazılır; sayaç tutmazsa sunucu saati öğrenilip tekrar denenir; toplam tek başına yazılmaz. Eşleştirmede haftalık toplanır, günlükte sadece bugün taşınır.
- Test: `tests/emu/points.test.mjs` "Haftalık ve günlük puan aynı kayıtta yazılır", "Haftalık puan da ikinci kez eklenmez", bölüm 6 (saat/hafta), bölüm 7 (eşleştirme)
- Test durumu: PASS (v3.83 geliştirme oturumu, Firebase emülatörü)

### BUG-45 — firestore.rules oyuncu güncelleme kuralı Firebase'in 1000 ifade sınırına dayanıyordu
- Öncelik: P0
- Alan: kurallar
- Durum: FIXED (emülatörde) — canlıda **BLOCKED** (Makas konsolunda yayın bekliyor)
- Bulunduğu sürüm: v3.82 ve öncesi. Düzeltildiği sürüm: v3.83 (commit d6d66b1)
- Belirti: Bazı puan kayıtları "izin yok" hatasıyla reddedilebiliyordu; puan cihazda bekliyor kalıyordu.
- Kök neden: `players/{uid}` oyuncu güncelleme kuralı (`validMoney`, `validStats`, `validWeekDay` ve diğer denetimler birlikte) bir istekte Firebase'in değerlendirdiği ifade sayısı sınırına (1000) dayanıyordu; sınır aşılınca kural reddediyor.
- Düzeltme: Kural sadeleştirildi: ortak ara değerler (`closing()`, `runScore()`) `selfUpd(uid)` içinde bir kez hesaplanıp `validMoney`, `validStats`, `validWeekDay`'e veriliyor (önce her denetim bunları ayrı ayrı yeniden hesaplıyordu); ayrıca eşleşmiş eski hesap (`links/{uid}` var) artık güncelleme ve kayıt yapamaz; bağlantı kaydında eski hesabın birebir yedeği (`snap`) tutulabilir.
- Test: `tests/emu` (points.test.mjs ve account.test.mjs gerçek `firestore.rules` ile çalışır)
- Test durumu: PASS (emülatör, v3.83 geliştirme oturumu). Canlı: NOT TESTED / BLOCKED.
- Canlı durum: mm konsolunda yayın durumu doğrulanmalı; **Makas tarafında kurallar Firebase konsolundan yayınlanmalı ve canlıda doğrulanmalı** (yeni hesapla bir koşu kaydedip puanın, haftalık ve günlük sayacın yazıldığına bakılmalı).

### BUG-22 … BUG-30, BUG-34 … BUG-44 — açık maddeler
- Durum: OPEN
- Başlık, öncelik ve ayrıntılar plan metnindedir; buraya aktarılmalı.
- Planın P1 listesinde geçen ve bu maddelerle eşleşebilecek konular (numara eşlemesi plan metninden doğrulanmalı): benzersiz kullanıcı adı rezervasyonu (atomik), liderlik/eşleştirme için onaylı e-posta, yasaklı ad filtresi, başarım kontrolleri, mod başına liderlik, FPS ölçümü, ekran yönü, kontrol modu geçişi, pitte fizik sıfırlama, trafikte boş şerit kuralı (NPC şerit değiştirmede de), el freni/debriyaj, çevrimdışı service worker, motosiklet online senkronu (pitch/lean), displayMass ile physicsMass, online sürüm denetimi, yeniden bağlanma.


## v3.84 gece çalışması (20 Aralık 2026, 8 paralel görevli + birleştirme)

Bütün dallar `integ384`'te birleştirildi; birleşmeden sonra şu testler bu kodda yeniden çalıştırıldı ve hepsi geçti: tests/emu points 38/38, account 27/27, economy 36/36 (Firebase emülatörü, yeni kurallar); tests/unit/physfix 16/16; tests/bh1 (8 dosya) hepsi; tests/sw 15/15; tests/ui 13/13; tests/phys/accel (12 aracın 0-100/0-150/azami hızı önceki ölçümle aynı); scripts/check_syntax, check_build.
Tarayıcıda (görsel, ses, dokunmatik, gerçek Firestore/WebRTC) hiçbiri denenmedi: o kalemler NOT TESTED.
Canlı durum: mm'ye v3.84 olarak gönderildi; firestore.rules mm ve Makas konsollarında YAYINLANMADI (sabah). Makas'a taşınmadı.

| ID | Başlık | Alan | Test durumu |
|---|---|---|---|
| P0-1 (=BUG-45) | Oyuncu güncelleme kuralı 1000 ifade sınırına dayanıyordu, kayıtlar reddedilebiliyordu | kurallar | PASS emülatör |
| P0-2 (=A5) | Yedek yol toplamı yazıp haftalık/günlüğü yazmıyordu | hesap/puan | PASS emülatör |
| P0-3 (=BUG-31..33) | Çıkış yaparken bekleyen puan kaybı / iki işlemin yarışması | hesap/puan | PASS emülatör |
| P0-4 | Eşleştirmede haftalık/günlük puan kayboluyordu | hesap/puan | PASS emülatör |
| P0-5 | Eşleştirmede eski hesabın bekleyen puanı taşınmıyordu | hesap/puan | PASS emülatör |
| P0-6 | Eşleştirilen eski hesap hâlâ yazabiliyordu | kurallar | PASS emülatör |
| EC-01 (=BUG-41) | Koleksiyon başarımı tek kademe, 8 aracın hepsinde açılıyordu | başarım | PASS node + emülatör |
| LN-01 (=BUG-22) | Tüm zamanlar "senin sıran" yasaklıları da sayıyordu | liderlik | PASS node; sorgu NOT TESTED |
| LN-02 | Yasaklılar yüzünden liste 100'ün altına düşüyordu | liderlik | PASS node |
| LN-03 | Yasaklı oyuncuya yanlış mesaj/sıra | liderlik | NOT TESTED (tarayıcı) |
| LN-04 | Sekme hızlı değişince yanlış tablo | liderlik | NOT TESTED (tarayıcı) |
| LN-05 | Eşit puanda liste sırası ile "senin sıran" farklı | liderlik | PASS node |
| LN-06 (=BUG-40) | Online'da sürüm kontrolü yoktu | online | PASS node (sahte PeerJS) |
| LN-07 | Online araç senkronu dizi sırasıyla (yanlış araç/kütle) | online | PASS node |
| LN-08 | Lobide arkadaşlar eski arabayı görüyordu | online | NOT TESTED (tarayıcı) |
| PH-01 (=BUG-24) | Otomatik kalite kırpılmış dt ile ölçülüyordu, 10 FPS'i 20 görüyordu | çizim | PASS node |
| PH-02 | 90 Hz telefonda 60 yerine 45 FPS | çizim | PASS node |
| PH-03 (=BUG-38) | Pitte fizik durumu tam sıfırlanmıyordu (R250 şahlanmış başlıyordu) | fizik | PASS node (gerçek stepCar) |
| PH-04 | Pitte çarpışma beklemesi ve kamera yönü kalıyordu | fizik | NOT TESTED (tarayıcı) |
| PH-05 (=BUG-37) | R250 modifiye ekranı fizik kütlesini gösteriyordu | arayüz | PASS node |
| PH-06 | Kilometre sayacı duraklatmada artıyor, düşük FPS'te eksik sayıyordu | arayüz | NOT TESTED (tarayıcı) |
| MD-01..MD-13 | Dış modellerde gömülü/yüzen parçalar (çamurluk kaplaması, tavan/A direği şekli, kaput detayları, Mustang şeritleri, P106 mod görselleri, F458 kapak, antenler, rozetler, Toros bagaj çizgisi, sürücü başının tavanı delmesi, anten tabanı) — 13 kalem | çizim | Geometri node+three ile ölçüldü; görsel NOT TESTED |
| IN-02 | Düşük hızda duruş sönümü kare hızına bağlıydı | fizik | PASS node (30/60 fps) |
| IN-03 | FC5 manuel 7. vites kolu kapının dışına gidiyordu | iç mekân | NOT TESTED (tarayıcı) |
| IN-04 | FC5/FE1 devir saati rakamları kayıktı | iç mekân | NOT TESTED (tarayıcı) |
| IN-05 | Koşu başında rastgele egzoz patlaması | ses | NOT TESTED (işitsel) |
| BH1-01 | Çölde sis (kum fırtınası) x2 yerine x1 puan | puan | PASS node |
| BH1-02 | Drift sürerken HUD puanı bitince geri düşüyordu | puan | PASS node |
| BH1-03 | Kazasız mod pite dönerek uzatılabiliyordu | puan | PASS node |
| BH1-04 | Kazasız modda kaza ekranı yanlış yazı | arayüz | NOT TESTED (tarayıcı) |
| BH1-05 | Zamana karşı modda süre biterken drift puanı kayboluyordu | puan | PASS node |
| BH1-06 | Yeni koşu gündüzken "gece x1,5" yazıyordu | arayüz | PASS node |
| BH1-07 | Ana menüde gece/sabah bildirimi | arayüz | PASS node |
| BH1-08 | Trafik ilk aday şeride takılınca diğer şeridi denemiyordu | trafik | PASS node |
| BH1-09 (=BUG-43) | 7 km/h altında el freni debriyaj gibi çalışıyordu | fizik | PASS node (gerçek fizik) |
| BH1-10 (=BUG-43) | Motosiklette el freni iki tekeri frenliyordu | fizik | PASS node |
| BH1-11 | Kareye yakın ekranda "yan çevir" perdesi açıkken oyun akıyordu | arayüz | NOT TESTED (tarayıcı) |
| BH1-12 | HUD çarpanı kazasız modun x1,5'ini göstermiyordu | arayüz | PASS node |
| BH2-01 (=BUG-44) | sw: eksik dosyayla "hazır", eski önbelleği siliyordu | PWA | PASS node |
| BH2-02 | 404 sayfası çevrimdışı kopyanın yerine geçiyordu | PWA | PASS node |
| BH2-03 | ver.json istekleri önbelleğe yığılıyordu | PWA | PASS node |
| BH2-04 | Bozuk/eski ayar menüyü çökertiyordu | ayarlar | PASS node |
| BH2-05 | Satın alınan araba/yol/hava seçimi her açılışta sıfırlanıyordu | ayarlar | PASS node; uçtan uca NOT TESTED |
| BH2-06 | Menüdeki bildirimler sonraki sürüşte tekrar çıkıyordu | arayüz | PASS node |
| BH2-07 | Menü şeridi bildirim süresini yok sayıyordu | arayüz | NOT TESTED (tarayıcı) |
| BH2-08 | Online garaj trafik açıklaması görünmüyordu | arayüz | NOT TESTED (tarayıcı) |
| BH2-09 | Modifiye bölümü kilitli arabayı gösteriyordu | arayüz | NOT TESTED (tarayıcı) |
| BH2-10 | Giriş ekranı garajdan açılınca ana menüye atıyordu | arayüz | NOT TESTED (tarayıcı) |
| BH2-11 | Başarılı işlemden sonra giriş düğmesi kapalı kalıyordu | arayüz | NOT TESTED (tarayıcı) |
| BH2-12 | iPhone yatayda menüler çentiğin altında | arayüz | NOT TESTED (tarayıcı) |

Sayım: 62 düzeltme (MD 13 kalem ayrı sayıldı; MD-13 küçük). Otomatik testle doğrulanan 33, sadece tarayıcıda görülebilecek 29 (NOT TESTED). IN-01 PH-03 ile aynı olduğu için sayılmadı.
Ayrıntılı kök neden ve düzeltme açıklamaları dalların raporlarında; birleştirme commit'leri `integ384`.

### BF-03…BF-08 — Adını değiştirmiş eski tip hesaplar (v3.88 ad değiştirme)
v3.88 girişte yeni addan eski giriş adına (key) çeviriyordu, ama aynı çeviri eşleştirme ve "Şifremi unuttum"da yoktu.
Düzeltme: çeviri `renamedKey(name,key)` yardımcısına alındı (acc-core); accSignIn, accLink ve accReset aynı yolu kullanır.
Ad eski bir hesabı eşleştirmiş yeni hesaba aitse (merged dolu) girişte `linked-login`, istek beklerken `reset-wait` söylenir.
nameUsed oyuncunun kendi yasaklı taşınmış kopyasını (movedTo = kendisi) onun sayar; başkası için ad yine alınmış.
Yasaklı oyuncuda "Adı değiştir" düğmesi gösterilmez. Kurallar (firestore.rules) değişmedi.
Testler: emülatörde names2 8/8 (önce 2/8), points 40, account 27, economy 36, ach 28, names 36 PASS.
Düzeltilmedi, not: çevrimdışı ad değiştirmede "(timeout)" metni; ad benzersizliği sunucuda zorlanmıyor; yanlış şifreli girişte ≤600 oyuncuda bütün liste okunuyor (ücretsiz okuma kotası); çıkıştan sonra online lobide eski ad.

### BF-13 — Ayar kaydı ad belgesi bayrağını siliyordu (feat/unames)
Admin panelindeki "Kaydet" (puan tavanı, şüpheli eşiği) `config/game` belgesine `setDoc` ile merge olmadan yazıyordu.
"Ad belgelerini doldur" `config/game.unames=true` koyduktan sonra bu kayıt bayrağı siliyor, oyuncular eski iki sorguluk ad aramasına dönüyordu (bayrak açılınca kaldırılması gereken yavaş yol).
Düzeltme: `setDoc(..., {merge:true})`. Kurallar değişmedi (config yazımı yalnız admin).
Test: tests/bh1/cfgmerge.test.mjs, gerçek düğme işleyicisini sahte Firestore ile çalıştırır: 4/4 (önce 3/4). Emülatör points, account, economy, ach, names, names2, unames PASS.

### BF-09 / BF-12 ayrıntı (Bug Finder oturum 3)
- BF-09 kök neden: accRename çevrimdışıyken updateDoc'u Firestore kuyruğuna bırakıyordu; tmo 12 sn sonra 'timeout' atıyor, fbErr bunu tanımıyordu. Düzeltme: yazmadan önce `getDocFromServer` ile sunucuya ulaşılıyor mu bakılıyor (8 sn); ulaşılamazsa yazma hiç kuyruğa girmez. fbErr 'timeout' kodunu da "İnternete ulaşılamadı" mesajına bağlıyor (acClaim gibi başka tmo kullananlar da düzelir).
- BF-12 kök neden: accUser(null) cfg.name'i sıfırlamıyordu; online varlık ve sohbet cfg.name kullanıyor. Düzeltme: çıkışta cfg.name boşaltılıyor (lobide 'Oyuncu', başlatınca 'Misafir' görünür).

BF-12 inceleme notu (Mmaakkaass test görevi): çıkış satırı hiç giriş yapmamış misafirin adını da siliyordu, lobide "Misafir" yerine "Oyuncu" görünüyordu. Artık çıkışta (ya da süresi dolmuş oturumla açılışta) hesabın adı "Misafir" olur, misafirin adına dokunulmaz. Test: tests/bh1/cikisad.test.mjs 4/4 (önce 2/4), oturum3 5/5.

### v4.68 · Fiorino dikiz aynası

Yük bölmesinin tek parça sacı arka görüşü kapatıyordu. models/fiorino.py iki kademede de çerçeve ve alt sac üretir. tests/unit/fiorinomodel.test.mjs ayna ile iki arka cam arasında altı ışını ve alt sacı denetler.
