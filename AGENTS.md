# AGENTS.md — yapay zekâ geliştirici için kalıcı kurallar

Bu dosya Makas / mmaakkaass deposunda çalışan her yapay zekâ geliştiricinin (ve insan geliştiricinin) uyması gereken kalıcı kurallardır. Ayrıntılı standart: `docs/QUALITY_STANDARD.md`. Test listesi: `docs/TEST_MATRIX.md`. Kodun haritası: `docs/ARCHITECTURE.md`. Hatalar: `docs/BUG_REGISTER.md`.

## 1. İki depo, tek yön: önce mm, sonra Makas

- **mmaakkaass (mm)** test sürümüdür. Her yeni özellik ve her düzeltme önce mm'de geliştirilir ve test edilir.
- Sadece mm'de testi geçen değişiklik **Makas**'a taşınır. Makas'ta doğrudan deneme yapılmaz.
- İki oyunun Firebase projeleri ayrıdır. mm'de geçen bir kural (firestore.rules) değişikliği Makas'ta otomatik yayınlanmaz (bkz. madde 7).
- Makas'a taşırken farklar (sayfa başlığı, localStorage öneki — mm'de `mm.` —, sw.js önbellek adı, Firebase ayarları) korunur; sadece özellik kodu taşınır.

## 2. Oyuncu verisi, puan ve satın alımlar kutsaldır

- Puan, haftalık/günlük sayaçlar, açılmış arabalar, haritalar, modifiyeler, başarımlar ve ileride gelecek satın alımlar **hiçbir değişiklikte kaybolmamalı ve iki kez sayılmamalı**.
- Cihazda bekleyen puan (localStorage `acPend_<uid>`) sunucu onaylamadan silinmez. Her kayıt tek seferlik sayılır (onaysız kayıt `acFly_<uid>`).
- Firestore veri şeması geriye uyumlu değiştirilir: eski kayıtlar okunabilmeli. Alan silmek veya anlamını değiştirmek yerine yeni alan eklenir; gerekiyorsa `schemaVersion` ile göç yazılır.
- Oyuncuya dürüst mesaj verilir: kaydedilmeyen puan için "kaydedildi" denmez.

## 3. Test dürüstlüğü

- Durumlar: **PASS / FAIL / NOT TESTED / BLOCKED**. Anlamları `docs/QUALITY_STANDARD.md`'de.
- **Gerçekte çalıştırılmayan teste asla PASS verilmez.** Tarayıcı, WebGL, ses, dokunmatik, telefon gibi bu ortamda çalışmayan şeyler "NOT TESTED (tarayıcı)" yazılır.
- PASS yazarken neyle geçtiği yazılır (CI işi, komut, cihaz).
- Başkasının çalıştırdığı testin sonucu aktarılıyorsa kim/nerede çalıştırdığı belirtilir.

## 3a. Araç görüntü testi (kalıcı standart, 21 Aralık 2026)

Her yeni ya da değişen araba için (gövde, ışık, plaka, çıkartma, renk):

1. `node tests/shots/render.mjs <stil>` çalıştırılır (ilk seferde `cd tests/shots && npm install`). Araba önden, arkadan, sol ve sağ yandan, iki çapraz açıdan ve frende (stoplar yanık) çizilir: `tests/shots/out/<stil>.png` ve `<stil>_fren.png`. Aynı komut farların önde, stop ve arka lambaların arkada ve gövde yüksekliği içinde olduğunu otomatik kontrol eder (CI'da G8).
2. Görüntülere **tek tek bakılır**: farlar, stoplar, 3. stop lambası, logo, ızgara, aynalar, tamponlar doğru yerde mi.
3. Oyunda (`?dev`, `MMDEV.orb`) önden, arkadan, iki yandan ve frenleyerek ekran görüntüsü alınır; plaka ve çıkartma (bunlar çizimde yok) ile ışıkların yeri görüntüde kontrol edilir.
4. Bu üç adım yapılmadan raporda araba için **"test edildi" denmez**; yapılamayan adım NOT TESTED yazılır.

Neden: v3.88'de i20'nin 3. stop lambası arabanın önünde havada kaldı, kontrol edilmeden "test edildi" dendi.

## 4. Her bug için önce yeniden üreten test

1. Hatayı yeniden üreten test yazılır ve **FAIL** verdiği görülür.
2. Düzeltme yapılır, test **PASS** olur.
3. Bug `docs/BUG_REGISTER.md`'ye kaydedilir (test adıyla).
- Hesap/puan kodu için test `tests/emu` altına yazılır. Saf hesap fonksiyonları (fizik, puanlama) node ile ayrıca test edilebilir.
- Otomatik test yazılamıyorsa (görsel, ses, his) elle yeniden üretme adımları BUG_REGISTER'a yazılır.
- Bug sayısı şişirilmez: sadece kodda gerçekten görülen, oyuncuyu etkileyen hata "bug"dır. Kozmetik iyileştirme ayrı yazılır.

## 5. Ücretli Firebase yok (karar geliştiricide, yani Arda'da)

- Blaze planı, Cloud Functions, ücretli eklentiler ve ücretli dış servisler **kullanılmaz**. Gerekli görünürse yapay zekâ kendisi açmaz; gerekçesiyle Arda'ya sorar, karar Arda'nındır.
- Sunucu tarafı doğrulama ücretsiz planla yapılır: Firestore güvenlik kuralları + istemcide işlem (transaction).
- CI de ücretsizdir: GitHub Actions + yerel Firebase emülatörü (`demo-mm`, gerçek projeye bağlanmaz).

## 6. Canlı veri değişikliği: önce yedek, sonra geri yükleme kontrolü

- Canlı Firestore verisine dokunan her işlemden (göç, toplu düzeltme, fiyat değişikliği) önce **yedek** alınır.
- Yedeğin **geri yüklenebildiği** denenir (en azından bir kaydın geri yazılıp okunabildiği).
- İşlem önce emülatörde aynı veriyle denenir. Arda'nın onayı olmadan canlı veri değiştirilmez.

## 7. firestore.rules değişince

- Önce emülatör testleri (`tests/emu`) geçmeli.
- mm'de kural deposundaki `firestore.rules` ile canlıdaki aynı olmalı.
- **Makas tarafında kurallar Firebase konsolundan ayrıca yayınlanmalı ve canlıyla doğrulanmalı** (ör. yeni bir hesapla bir koşu kaydedilip puanın yazıldığı görülmeli). Yayınlanana kadar ilgili madde BUG_REGISTER'da "canlıda yayın bekliyor" (BLOCKED) kalır.
- Kurallar Firebase'in sınırlarına dikkat edilerek yazılır (ör. bir istekte değerlendirilen ifade sayısı sınırı 1000, `get()`/`exists()` çağrı sınırı). v3.83'te oyuncu güncelleme kuralı bu sınıra dayandığı için sadeleştirildi.

## 8. Sürüm numarası üç yerde birlikte artar

| Yer | Biçim |
|---|---|
| `index.html` | `<script>window.MAKAS_BUILD='YYYYAAGGSSDD'</script>` |
| `sw.js` | `const V='mmaakkaass-YYYYAAGGSSDD';` (Makas'ta kendi öneki) |
| `ver.json` | `{"v": "YYYYAAGGSSDD"}` |

Üçü aynı olmazsa oyun "yeni sürüm" denetimi ve önbellek yenileme yanlış çalışır. Kontrol: `node scripts/check_build.mjs` (CI'da G7).

## 9. Kod düzeni ve dokunulmaz alanlar

- Oyun tek dosyadır: `index.html` (three.js 0.160, Firebase 11.10.0, PeerJS). Satırlar sıkıştırılmıştır: değişiklikler küçük ve yerel olur, büyük bloklar baştan yazılmaz, yeniden biçimlendirme yapılmaz.
- `// @acc-core-begin` … `// @acc-core-end` arası hesap/puan çekirdeğidir; `tests/emu` bu bölümü olduğu gibi çalıştırır. Bu bölüme dışarıdan yeni bir bağımlılık eklenirse `tests/emu/head.mjs`'e taklidi de eklenmelidir.
- Mevcut sürüş hissi (hızlanma, tutuş, araç karakteri) istenmeden değiştirilmez; ayarlar küçük ve gerekçeli adımlarla yapılır.
- Oyundaki metinler Türkçedir. Kod yorumları kısa ve Türkçe olabilir.

## 10. tests/emu nasıl çalışır

```
cd tests/emu
npm install          # firebase 11.10.0 + firebase-tools (package.json)
npm test             # Java 21 + Node 22 gerekir; emülatör portları 9099 (auth) ve 8080 (firestore)
```

- `npm test` = `firebase emulators:exec --only auth,firestore --project demo-mm "node build.mjs && node points.test.mjs && node account.test.mjs"`.
- `build.mjs`: `index.html`'den `@acc-core` bölümünü olduğu gibi alır, `head.mjs` (tarayıcı taklitleri: localStorage, `notify`, emülatöre bağlanan Firebase) ve `tail.mjs` (test için `fbLoad`, dışa aktarımlar) ile birleştirip `game.mjs` yazar (git'e girmez).
- Kurallar `../../firestore.rules`'tan yüklenir (`firebase.json`). Yani testler **gerçek oyun kodunu gerçek kurallarla** çalıştırır.
- `common.mjs`: `ok()`, `done()` (FAIL varsa çıkış kodu 1), hazırlık için kurallara takılmayan `own()` (emülatörde `Bearer owner`).
- Bir sekmeyi taklit etmek için modül `?tab=2` ile ikinci kez yüklenir; sekmeler aynı localStorage'ı paylaşır.
- CI'da `.github/workflows/ci.yml` aynı komutu çalıştırır ve çıktıyı `emu-test-output` artifact'ı olarak saklar.

## 11. CI kapıları

| Kapı | Ne | Komut |
|---|---|---|
| G1 | index.html ana modülü ve sw.js sözdizimi | `node scripts/check_syntax.mjs` |
| G3/G4 | Hesap ve puan çekirdeği, kurallar (emülatör) | `cd tests/emu && npm test` |
| G7 | Sürüm tutarlılığı | `node scripts/check_build.mjs` |
| G8 | Araç görüntü testi: ışıklar doğru yerde, 6 açı + fren görüntüsü | `node tests/shots/render.mjs` |
| G9 | Telefon butonları: label içinde buton yok, :hover yalnız `@media(hover:hover)` içinde, dokunmatik tuşların işi ve bırakılması | `node tests/ui/buttons.test.mjs` |
| G10 | BF-28…31: satın alma onayı sıfırlanır, eski ECU Hard cut sayılır, telefonda tablo dokunuşu geçirir, online motor yatışı gönderilir | `node tests/ui/bf28_31.test.mjs` |
| G11 | BF-32…41: online wheelie ve ECU alevi, dizel alevi, çarpışma Enter, online menü dönüşü, test Özelleştir, Devam kaydırma, manuel vites koruması, direksiyon satırları, yolcu satırı | `node tests/ui/bf32_41.test.mjs` |

Diğer kapılar (lint, birim testleri, tarayıcı testleri) henüz yok; plan için `docs/QUALITY_STANDARD.md`.

## 12. Definition of Done

Bir değişiklik ancak şunların hepsi doğruysa "bitti" sayılır:

1. Önce mm'de geliştirildi ve test edildi.
2. Düzeltilen her bug için önce yeniden üreten test yazıldı.
3. CI yeşil (G1, G3/G4, G7, G8).
4. Sürüm numarası üç yerde birlikte arttı.
5. Oyuncu verisi, puan ve satın alımlar korunuyor; şema geriye uyumlu.
6. Canlı veri değiştiyse yedek alındı ve geri yükleme denendi.
7. firestore.rules değiştiyse Makas'ta konsoldan yayınlandı ve canlıda doğrulandı (değilse BLOCKED yazıldı).
8. Ücretli servis eklenmedi.
9. Test durumları dürüstçe yazıldı (PASS / FAIL / NOT TESTED / BLOCKED); tarayıcıda bakılacaklar listelendi.
10. `CHANGELOG.md` ve `docs/BUG_REGISTER.md` güncellendi.
11. Araba eklendi ya da değiştiyse 3a'daki görüntü testi yapıldı ve görüntülere bakıldı.

## 13. Git

- Commit mesajları Türkçe, başlıkta sürüm: `v3.84: …`.
- Ana dala doğrudan itme yerine dal + PR tercih edilir; PR şablonu (`.github/pull_request_template.md`) doldurulur.
