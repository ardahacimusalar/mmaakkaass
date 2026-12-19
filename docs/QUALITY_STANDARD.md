# Kalite standardı (Makas / mmaakkaass)

Kaynak: Arda'nın 19 Aralık 2026 tarihli "MAKAS v3.81 Revize Geliştirme ve Yazılım Kalite Planı". Bu belge planın kalıcı "sürekli kalite" bölümünün depodaki karşılığıdır. Planın tam metni bu depoya kopyalanmadı; aşağıdakiler plan özetinden ve depodaki mevcut altyapıdan yazıldı. Plan metniyle çelişen bir yer olursa plan geçerlidir ve bu belge düzeltilir.

Kısa kurallar için: `AGENTS.md`.

## 1. Öncelik sırası

| Seviye | Konu | Örnekler |
|---|---|---|
| P0 | Veri bütünlüğü ve hesaplar | A1 çıkışta puan güvenliği, A2/A3 hesap eşleştirme (haftalık/günlük, bekleyen puan, güvenilirlik), A4 eski UID'nin bekleyen puanı, A5 haftalık/günlük toplamla aynı işlemde |
| P1 | Oyuncuyu etkileyen hatalar | benzersiz kullanıcı adı, onaylı e-posta, yasaklı filtre, başarım kontrolleri, mod başına liderlik, FPS ölçümü, ekran yönü, kontrol modu geçişi, pitte fizik sıfırlama, trafikte boş şerit kuralı, el freni/debriyaj, çevrimdışı SW, motosiklet online senkron, displayMass/physicsMass, online sürüm denetimi, yeniden bağlanma |
| P2 | Ekonomi | ownedMods/activeMods, fiyatlar tek merkezden %30 indirim (kurallar da aynı), koleksiyoncu başarımları |
| P3 | Yeni içerik | Yamaha R25, şahlanma puanı, motosiklet kontrol/başarımları, online yarışlar |

Bir üst seviyede açık bug varken alt seviyeye geçilmez; istisna Arda'nın açık kararıdır.

## 2. Test durumları

| Durum | Ne zaman yazılır | Kanıt |
|---|---|---|
| **PASS** | Test gerçekten çalıştırıldı ve geçti | Komut/CI işi/cihaz ve tarih |
| **FAIL** | Çalıştırıldı, geçmedi | Hata çıktısı |
| **NOT TESTED** | Çalıştırılmadı | Neden (ör. "tarayıcı yok", "telefon yok") |
| **BLOCKED** | Çalıştırılamıyor, bir şeye takılı | Neye takılı (ör. "Makas konsolunda kural yayını bekliyor") |

Gerçekte çalıştırılmayan teste PASS verilmez. Başkasının sonucu aktarılıyorsa kaynağı yazılır.

## 3. Kalite kapıları (CI)

`.github/workflows/ci.yml` her push ve pull request'te çalışır. Ücretli servis yoktur.

| Kapı | Durum | Ne kontrol eder | Komut |
|---|---|---|---|
| G1 sözdizimi | CI'da var | index.html'deki en uzun `<script type="module">` bloğu ve sw.js `node --check` ile ayrışıyor mu | `node scripts/check_syntax.mjs` |
| G3/G4 emülatör | CI'da var | Gerçek `@acc-core` kodu gerçek `firestore.rules` ile: hesap açma, giriş, eşleştirme, puan kaydı, çıkış, iki sekme, saat/hafta | `cd tests/emu && npm install && npm test` |
| G7 sürüm | CI'da var | `MAKAS_BUILD` = sw.js `V` = ver.json `v` (12 haneli) | `node scripts/check_build.mjs` |
| G2, G5, G6 | Henüz yok | Planda ESLint, Vitest birim testleri ve Playwright tarayıcı testleri öngörülüyor (numara eşlemesi plan metninden doğrulanmalı) | — |

Emülatör testlerinin çıktısı CI'da `emu-test-output` artifact'ı olarak 14 gün saklanır ve iş özetine PASS/FAIL satırları yazılır.

### Sonraki adımlar (önerilen sıra)

1. **Ana dal koruması**: GitHub'da main için "CI yeşil olmadan birleştirme yok" kuralı (ücretsiz, depo ayarı; Arda yapar).
2. **Saf fonksiyon birim testleri** (node:test ya da Vitest): `stepCar`, `tyre`, `torqueF`, puanlama (`passPts`, `weave`, `scoring`), trafik boş şerit kuralı. Bunun için ilgili fonksiyonlar `@acc-core` gibi işaretli bölgelere alınabilir ve `build.mjs` benzeri bir çıkarıcıyla test edilebilir.
3. **ESLint** (tanımsız değişken, kullanılmayan değişken, yanlışlıkla global) — çıkarılmış modül üzerinde.
4. **Playwright** duman testi: sayfa açılıyor, menü görünüyor, konsolda hata yok (headless Chromium, WebGL için SwiftShader).

## 4. Değişiklik akışı

1. Bug ya da özellik `docs/BUG_REGISTER.md`'ye (bug ise) yazılır.
2. Önce yeniden üreten test (FAIL görülür).
3. mm'de düzeltme; sürüm üç yerde artar.
4. CI yeşil; PR şablonu doldurulur; tarayıcı/telefon kontrolü yapılır ya da NOT TESTED yazılır.
5. mm canlıda doğrulanır (Arda'nın Chrome'u, telefon).
6. Makas'a taşınır; kurallar değiştiyse Makas konsolunda yayınlanır ve canlıda doğrulanır.
7. `CHANGELOG.md` ve BUG_REGISTER güncellenir.

## 5. Veri güvenliği kuralları

- Bekleyen puan sunucu onayına kadar cihazda kalır; her kayıt tek seferlik sayılır.
- Haftalık/günlük sayaçlar toplamla aynı işlemde (transaction) ve sunucu saatine göre yazılır (İstanbul haftası/günü).
- Eşleştirmede eski hesabın yedeği bağlantı kaydında (`links/{eskiUid}.snap`) tutulur; eski hesap bir daha puan yazamaz.
- Şema değişikliği geriye uyumludur; gerekiyorsa `schemaVersion` ile göç.
- Canlı veri değişikliği: yedek → geri yükleme denemesi → emülatörde prova → Arda onayı → uygulama.
- Ücretli Firebase (Blaze/Functions) kullanılmaz; karar Arda'dadır.

## 6. Definition of Done

`AGENTS.md` madde 12 ve `.github/pull_request_template.md` ile aynıdır.
