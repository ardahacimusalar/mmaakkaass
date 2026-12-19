# Mmaakkaass

Makas'ın test kopyası. Burada denenen özellikler: kullanıcı adı ve şifreyle giriş (cihaz hatırlar), Firebase'de puan ve liderlik tablosu, oyun süresi, 700.000 puanla açılan arabalar (Şahin, Egea, Civic) ve admin paneli.

Canlı: https://ardahacimusalar.github.io/mmaakkaass/

- `index.html`: oyun (Makas v3.46 tabanlı) + hesap modülü.
- `firestore.rules`: Firestore güvenlik kuralları. Puan oyuncu tarafından doğrudan yazılamaz; her "koşu" sunucu saatiyle açılıp kapanır ve saniye başına tavanı (`config/game.maxRate`) aşan puan reddedilir. Araba sadece 700.000 puan düşülerek açılır (bütün fiyatlar `index.html`'deki `PRICE` tablosunda; kurallardaki `modP()`/`spent_()` aynı değerleri kullanır). Admin, `admins/{uid}` belgesi olan hesaptır.

Firebase web ayarları (apiKey vb.) gizli değildir; güvenliği kurallar sağlar.
