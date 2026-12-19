# Test matrisi

Bugünkü durum: **v3.83 (build 202612200120)**, 19–20 Aralık 2026.

> Not: Planın J1/J2/J4 tablolarının tam metni bu depoya kopyalanmadı. Satırlar plan özetinden (P0 A1–A5, P1 listesi) ve `tests/emu`'daki mevcut testlerden kuruldu. `points.test.mjs` başlığı J2'yi P0 veri bütünlüğü senaryoları olarak tanımlıyor. Plan metninde burada olmayan bir satır varsa eklenmeli; bu belge ile plan çelişirse plan geçerlidir.

**Otomasyon** sütunu:
- **otomatik** — `tests/emu`'da var, CI'da (`.github/workflows/ci.yml`, G3/G4) her push'ta çalışır.
- **kısmen** — çekirdek mantık otomatik, ama arayüz/tarayıcı kısmı elle.
- **elle / henüz yok** — otomatik test yok; tarayıcıda ya da telefonda elle bakılmalı.

**Son sonuç** sütunu: sadece gerçekten çalıştırılmış sonuç yazılır. v3.83'ün emülatör sonuçları v3.83 geliştiricisinin çalıştırmasıdır (65 test, hepsi PASS bildirildi); bu belgeyi yazan dalda yeniden çalıştırılmadı.

## J1 — Hesap ve giriş

| # | Senaryo | Otomasyon | Test | Son sonuç |
|---|---|---|---|---|
| J1.1 | Kullanıcı adı + şifreyle eski tip hesap açma | otomatik | account.test.mjs "Eski tip hesap açılır (kullanıcı adı)" | PASS (v3.83) |
| J1.2 | Alınmış kullanıcı adıyla kayıt engellenir (büyük/küçük harf dahil) | otomatik | account.test.mjs "Alınmış kullanıcı adıyla e-posta kaydı engellenir", "Büyük/küçük harf farkıyla da engellenir", "Yeni hesabın adı küçük harfle tekrar alınamaz" | PASS (v3.83) |
| J1.3 | E-postayla kayıt, onay maili, onay linki | otomatik | account.test.mjs "E-postayla kayıt…", "Onay maili gönderilir", "Onay linkiyle e-posta onaylanır" | PASS (v3.83) |
| J1.4 | E-postayla giriş, geçersiz e-posta uyarısı | otomatik | account.test.mjs "E-postayla giriş", "Geçersiz e-posta uyarısı" | PASS (v3.83) |
| J1.5 | Şifre sıfırlama maili, yeni şifreyle giriş, şifre değiştirme | otomatik | account.test.mjs "Şifre sıfırlama maili gider", "Yeni şifreyle giriş", "Şifre değiştirme" | PASS (v3.83) |
| J1.6 | Google ile ilk giriş ad sorar, alınmış ad engellenir, tekrar girişte sormaz | otomatik (emülatör Google'ı) | account.test.mjs "Google ilk girişte…", "Google adı…", "Google hesabı oyuncu kaydı", "Google ile tekrar giriş…" | PASS (v3.83) |
| J1.7 | Google girişi gerçek tarayıcıda (açılır pencere / yönlendirme, iOS Safari) | elle / henüz yok | — | NOT TESTED |
| J1.8 | Hesap eşleştirme: puan, araba, harita, modifiye, başarım, ad, rekor/oyun/süre taşınır; eski kayıt ve giriş silinir; ikinci kez eşleşmez | otomatik | account.test.mjs "Hesap eşleştir çalışır" … "Aynı eski hesap ikinci kez eşleşmez" | PASS (v3.83) |
| J1.9 | Eşleşmiş eski kullanıcı adıyla giriş kapanır, doğru mesaj | otomatik | account.test.mjs "Eşleşen eski kullanıcı adıyla giriş kapanır (mesaj)" | PASS (v3.83) |
| J1.10 | Google hesabına eşleştirme; başka kullanıcı sahte birleştirme yapamaz | otomatik | account.test.mjs "Google hesabına eşleştirme", "Kurallar: bağlantısız sahte birleştirme reddedilir" | PASS (v3.83) |
| J1.11 | Benzersiz kullanıcı adı rezervasyonu (atomik, iki cihaz aynı anda) | elle / henüz yok | — | NOT TESTED (P1, henüz yapılmadı) |
| J1.12 | Liderlik ve eşleştirme için onaylı e-posta şartı | elle / henüz yok | — | NOT TESTED (P1) |
| J1.13 | Yasaklı/küfürlü ad filtresi | elle / henüz yok | — | NOT TESTED (P1) |
| J1.14 | Giriş/çıkış arayüzü (hesap kutusu, mesajlar, butonlar) tarayıcıda | elle / henüz yok | — | NOT TESTED (tarayıcı) |

## J2 — Puan ve veri bütünlüğü (P0)

| # | Senaryo | Plan | Otomasyon | Test | Son sonuç |
|---|---|---|---|---|---|
| J2.1 | Bekleyen puanla çıkış: puan, oyun, süre kaydedilir; doğru mesajlar; bekleyen sıfırlanır | A1 | otomatik | points.test.mjs bölüm 1 (8 kontrol) | PASS (v3.83) |
| J2.2 | Sunucu tavanını aşan puan: yazılabilen kısım yazılır, kalanı o hesabın adına cihazda kalır; yanlış "hepsi kaydedildi" yok | A1 | otomatik | points.test.mjs bölüm 2 | PASS (v3.83) |
| J2.3 | Aynı cihazda başka hesap diğerinin bekleyen puanını görmez/silmez; ilk hesap dönünce bir kez kaydedilir | A1 | otomatik | points.test.mjs bölüm 2 | PASS (v3.83) |
| J2.4 | İnternet yokken çıkış: "offline", doğru mesaj, puan ve onaysız kayıt cihazda kalır; bağlanınca bir kez yazılır | A1 | otomatik | points.test.mjs bölüm 3 | PASS (v3.83) |
| J2.5 | Kayıt sunucuya ulaştı ama cevap gelmedi: tekrar denemede çift sayım yok (toplam ve haftalık) | A1 | otomatik | points.test.mjs bölüm 4 | PASS (v3.83) |
| J2.6 | Ulaşmamış kayıt "açık" bulunur, puan silinmez, sonra bir kez kaydedilir | A1 | otomatik | points.test.mjs bölüm 4 | PASS (v3.83) |
| J2.7 | İki sekme aynı hesapta: bekleyenler birbirini ezmez, aynı anda kayıtta puan tam bir kez eklenir | A1 | otomatik | points.test.mjs bölüm 5 | PASS (v3.83) |
| J2.8 | Haftalık ve günlük puan toplamla aynı kayıtta yazılır | A5 | otomatik | points.test.mjs "Haftalık ve günlük puan aynı kayıtta yazılır" | PASS (v3.83) |
| J2.9 | Saati yanlış cihaz: sunucu saatine göre doğru hafta; cihaz saati düzeltilir | A5 | otomatik | points.test.mjs bölüm 6 | PASS (v3.83) |
| J2.10 | Yeni hafta/gün: sayaç eski dönemin üstüne eklenmez | A5 | otomatik | points.test.mjs bölüm 6 | PASS (v3.83) |
| J2.11 | Eşleştirmede haftalık toplanır, günlükte sadece bugün taşınır | A2 | otomatik | points.test.mjs bölüm 7 | PASS (v3.83) |
| J2.12 | Eski hesabın cihazda bekleyen puanı yeni hesaba bir kez geçer | A4 | otomatik | points.test.mjs bölüm 7 | PASS (v3.83) |
| J2.13 | Yarıda kalan eşleştirme tamamlanır; bağlantı kaydında eski hesabın yedeği; sahte yedek reddedilir; ikinci deneme puanı tekrar eklemez | A3 | otomatik | points.test.mjs bölüm 7 | PASS (v3.83) |
| J2.14 | Bağlanmış eski hesap artık puan yazamaz | A3 | otomatik | points.test.mjs "Bağlanmış eski hesap artık puan yazamaz" | PASS (v3.83) |
| J2.15 | Firebase Auth hesabı silme ayrı ve tekrar denenebilir | A3 | kısmen | account.test.mjs "Eski hesabın girişi silinir" (başarılı yol); silme hatası + tekrar deneme yolu yok | PASS (başarılı yol, v3.83) / hata yolu NOT TESTED |
| J2.16 | Koşu sırasında kaza, pit, ana menüye dönüş: puan kaybı yok (oyun döngüsü + @acc-core birlikte) | A1 | elle / henüz yok | — | NOT TESTED (tarayıcı) |
| J2.17 | Puan tavanı (`config/game.maxRate`) ve koşu aç/kapa kuralları | — | kısmen | points.test.mjs bölüm 2 tavanı dolaylı sınar | PASS (v3.83, dolaylı) |
| J2.18 | Canlı Makas kurallarıyla gerçek kayıt (v3.83 kural sadeleştirmesi yayınlandıktan sonra) | — | elle / henüz yok | — | BLOCKED (Makas konsolunda yayın bekliyor) |
| J2.19 | Araba / harita / modifiye satın alma puanı doğru düşer, kurallar fiyatla aynı | P2 | elle / henüz yok | — | NOT TESTED |

## J4 — Oynanış, cihaz ve online

| # | Senaryo | Plan | Otomasyon | Son sonuç |
|---|---|---|---|---|
| J4.1 | index.html sözdizimi (ana modül + sw.js) | G1 | otomatik (CI static) | PASS (bu dalda `node scripts/check_syntax.mjs`, 20 Ara) |
| J4.2 | Sürüm numarası üç yerde aynı | G7 | otomatik (CI static) | PASS (bu dalda `node scripts/check_build.mjs`, 20 Ara) |
| J4.3 | Yeni sürüm denetimi (ver.json) menüde yeniler, oyun ortasında yenilemez | P1 | elle / henüz yok | NOT TESTED (tarayıcı) |
| J4.4 | Çevrimdışı açılış (service worker), tek kişilik oyun | P1 | elle / henüz yok | NOT TESTED (tarayıcı) |
| J4.5 | FPS ölçümü ve telefonda akıcılık | P1 | elle / henüz yok | NOT TESTED (telefon) |
| J4.6 | Ekran yönü (dik ekranda uyarı, yatayda oyun) | P1 | elle / henüz yok | NOT TESTED (telefon) |
| J4.7 | Kontrol modu geçişi (klavye / mouse / dokunmatik / eğme) oyun içinde ve ayarlarda | P1 | elle / henüz yok | NOT TESTED (tarayıcı + telefon) |
| J4.8 | Pite dönünce fizik durumu sıfırlanır (hız, kayma, vites, motosiklet duruşu) | P1 | elle / henüz yok | NOT TESTED |
| J4.9 | Trafik boş şerit kuralı (doğuş ve NPC şerit değiştirme) | P1 | elle / henüz yok (v3.82'de dev kancasıyla denendi, otomatik test yok) | NOT TESTED |
| J4.10 | El freni ve debriyaj (araba + R250) | P1 | elle / henüz yok | NOT TESTED |
| J4.11 | displayMass ile physicsMass ayrımı (garajda gösterilen kütle ile fizik) | P1 | elle / henüz yok | NOT TESTED |
| J4.12 | Online oda kur/katıl (PeerJS), 2–4 oyuncu, sohbet | P1 | elle / henüz yok | NOT TESTED (2 cihaz) |
| J4.13 | Online motosiklet senkronu (pitch / lean) | P1 | elle / henüz yok | NOT TESTED (2 cihaz) |
| J4.14 | Online sürüm denetimi (farklı build'ler aynı odada) | P1 | elle / henüz yok | NOT TESTED |
| J4.15 | Bağlantı kopunca yeniden bağlanma | P1 | elle / henüz yok | NOT TESTED |
| J4.16 | Başarım kontrolleri (hesaba göre, test sürüşünde verilmez) | P1 | elle / henüz yok | NOT TESTED |
| J4.17 | Mod başına liderlik tablosu | P1 | elle / henüz yok | NOT TESTED (henüz yapılmadı) |
| J4.18 | Araç hissi regresyonu (0–100, son hız, tutuş) her araç için | — | elle / henüz yok (öneri: `stepCar` için node simülasyon testi) | NOT TESTED |
| J4.19 | R250 şahlanma, yatış, düşme, kadran | P3 | elle / henüz yok | NOT TESTED (tarayıcı) |
| J4.20 | WebGL bağlamı kaybolunca toparlanma | — | elle / henüz yok | NOT TESTED (tarayıcı) |

## Otomasyon özeti

| Grup | Satır | Otomatik | Kısmen | Elle / henüz yok |
|---|---|---|---|---|
| J1 | 14 | 9 | 0 | 5 |
| J2 | 19 | 14 | 2 | 3 |
| J4 | 20 | 2 | 0 | 18 |
