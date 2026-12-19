## Ne değişti

<!-- Kısa özet. Hangi sürüm? (index.html MAKAS_BUILD, sw.js, ver.json birlikte arttı mı?) -->

- Sürüm: v3.__ / build `____________`
- İlgili bug / plan maddesi: <!-- ör. BUG-31, A5, P1 trafik boş şerit kuralı -->

## Test durumu

Her satıra dürüst bir durum yaz. Gerçekte çalıştırılmayan teste **PASS** yazılmaz.

| Durum | Anlamı |
|---|---|
| **PASS** | Gerçekten çalıştırıldı ve geçti (neyle: CI işi, komut, cihaz/tarayıcı) |
| **FAIL** | Çalıştırıldı ve geçmedi |
| **NOT TESTED** | Çalıştırılmadı (nedenini yaz: ör. tarayıcı yok, telefon yok) |
| **BLOCKED** | Çalıştırılamıyor (neye takıldı: ör. canlı kural yayını bekliyor, emülatör açılmıyor) |

| Kontrol | Durum | Neyle / not |
|---|---|---|
| G1 sözdizimi (`node scripts/check_syntax.mjs`) | | |
| G7 sürüm tutarlılığı (`node scripts/check_build.mjs`) | | |
| G3/G4 emülatör testleri (`cd tests/emu && npm test`) | | |
| Bu değişiklik için önce hatayı yeniden üreten test yazıldı | | |
| mm (mmaakkaass) canlıda bilgisayar tarayıcısı | | |
| mm canlıda telefon (yatay ekran, dokunmatik) | | |
| Online (2 cihaz, PeerJS) etkileniyorsa | | |
| firestore.rules değiştiyse: emülatörde test | | |
| firestore.rules değiştiyse: Makas konsolunda yayın + canlıda doğrulama | | |

## Definition of Done (bitti sayılma koşulları)

- [ ] Önce mm'de geliştirildi ve test edildi; Makas'a sadece mm'de geçen değişiklik taşınıyor
- [ ] Her düzeltilen bug için önce hatayı yeniden üreten bir test yazıldı (otomatik olamıyorsa elle adımları `docs/BUG_REGISTER.md`'de)
- [ ] CI yeşil: G1 sözdizimi, G7 sürüm tutarlılığı, G3/G4 emülatör testleri
- [ ] Sürüm numarası üç yerde birlikte arttı: `index.html` `window.MAKAS_BUILD`, `sw.js` `const V`, `ver.json` `v`
- [ ] Oyuncu verisi, puan ve satın alımlar korunuyor; Firestore şeması geriye uyumlu (eski kayıtlar okunabiliyor)
- [ ] Canlı veri değişikliği varsa: önce yedek alındı, geri yükleme denendi, Arda onay verdi
- [ ] `firestore.rules` değiştiyse: emülatörde test edildi, Makas tarafında konsoldan yayınlandı ve canlıda doğrulandı (ya da BLOCKED olarak işaretli)
- [ ] Ücretli Firebase servisi (Blaze, Cloud Functions vb.) eklenmedi; gerekiyorsa karar Arda'ya soruldu
- [ ] Mevcut sürüş hissi (hızlanma, tutuş, araç karakteri) istenmeden değişmedi
- [ ] Oyun metinleri Türkçe
- [ ] `CHANGELOG.md`, `docs/BUG_REGISTER.md` ve gerekiyorsa `docs/TEST_MATRIX.md` güncellendi
- [ ] Tarayıcıda gözle görülmesi gerekenler "Sabah kontrol listesi" olarak aşağıda yazılı

## Tarayıcıda / telefonda kontrol edilecekler

<!-- Adım adım, kısa. Ör. 1) Garajdan Toros'u seç 2) 150 km/s'e çık 3) ... -->

## Riskler / emin olunmayan noktalar
