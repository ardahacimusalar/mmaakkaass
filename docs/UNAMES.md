# Ad tutma belgesi (unames)

`unames/{accKey(ad)}` = `{uid}`. Bir kullanıcı adı, büyük/küçük ve Türkçe harf farkı gözetmeden
(`İstanbul` = `ISTANBUL` = `istanbul`), tek oyuncuda olur. Bunu kurallar zorlar; oyunun kontrolü yalnız hata metni içindir.

## Ne değişti
- Kayıt (e-posta, Google, eski tip), ad değiştirme: oyuncu kaydı ile ad belgesi aynı toplu yazımda gider.
  Ad değişince eski adın belgesi aynı yazımda silinir, eski ad boşa çıkar.
- Kurallar: kayıt ve ad değiştirme, yeni adın belgesi bu oyuncunun değilse reddedilir; ad değiştirmede eski adın belgesi silinmemişse reddedilir.
  Belge yalnız `!exists` iken oluşturulur; başkasının belgesi ancak boştaysa (sahibinin kaydı yok, taşınmış ya da adı artık başka)
  ya da eski sahibi bu hesaba eşleştirildiyse devralınır.
- Kurallardaki `nk()` oyundaki `accKey()` ile aynı anahtarı verir. Emülatörde `lower()` büyük `İ`yi küçültmedi; bu yüzden
  büyük Türkçe harfler ayrıca çevrilir (testi: `tests/emu/unames.test.mjs`).
- Eşleştirme: eski hesabın ad belgesi yeni hesaba geçer, yeni hesabın önceki adı boşa çıkar.
- Şifre yenileme onayı (admin): ad belgesi yeni hesaba yazılır.
- Arama: `nameUsed` boş adda 1 okuma, alınmış adda 2 okuma (belge + sahibinin kaydı, boşta belgeyi ayırmak için).
  Yanlış şifreyle girişte `renamedKey` en çok 2 okuma. Tam taramalar (`getCountFromServer` + bütün oyuncular) kalktı.
  Doldurma bitene kadar (`config/game.unames` yokken) belgesi olmayan eski kayıtlar için iki küçük sorgu (en çok 2'şer belge) çalışır.

## Yayına alma sırası (Makas tarafı, onaydan sonra)
1. Kuralları yedekle.
2. Kuralları ve oyunu birlikte yayınla. Eski sürümü açık kalan biri sayfayı yenileyene kadar kayıt olamaz ve adını değiştiremez (izin hatası alır); puan kaydı etkilenmez.
3. Hemen ardından admin panelinde **Ad belgelerini doldur**: ilk basış sayar ve aynı ada düşen oyuncuları listeler, ikinci basış yazar ve `config/game.unames` açar.
   Bütün oyuncular bir kez okunur (oyuncu sayısı kadar okuma).
   Bu sürümde BF-13 düzeltmesi (ayar kaydı `merge:true`) olmalı; yoksa sonradan puan tavanını kaydetmek `unames` bayrağını siler.
4. Listelenen çakışmalar varsa (aynı ada iki oyuncu), belge ilk kayıt olandadır; ötekinin adı değiştirilir.
