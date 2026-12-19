# Bug kaydı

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
| BUG-22 | plan metninde | — | OPEN | — | — |
| BUG-23 | plan metninde | — | OPEN | — | — |
| BUG-24 | plan metninde | — | OPEN | — | — |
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
| BUG-37 | plan metninde | — | OPEN | — | — |
| BUG-38 | plan metninde | — | OPEN | — | — |
| BUG-39 | plan metninde | — | OPEN | — | — |
| BUG-40 | plan metninde | — | OPEN | — | — |
| BUG-41 | plan metninde | — | OPEN | — | — |
| BUG-42 | plan metninde | — | OPEN | — | — |
| BUG-43 | plan metninde | — | OPEN | — | — |
| BUG-44 | plan metninde | — | OPEN | — | — |
| BUG-45 | firestore.rules oyuncu güncelleme kuralı 1000 ifade sınırına dayanıyordu | P0 | FIXED (emülatör) / BLOCKED (canlı) | v3.83 | PASS — emülatör; canlıda yayın bekliyor |

BUG-45 numarası planın listesinin devamı olarak verildi; plan 44'ten fazla madde içeriyorsa yeniden numaralandırın.

Test sonuçları hakkında: v3.83'ün emülatör sonuçları (65 test, hepsi PASS) v3.83'ü geliştiren oturumun çalıştırmasıdır. Bu dosyanın yazıldığı dalda emülatör testleri yeniden çalıştırılmadı; bundan sonra her push'ta CI (`.github/workflows/ci.yml`, G3/G4) çalıştıracak.

## Ayrıntılar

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
