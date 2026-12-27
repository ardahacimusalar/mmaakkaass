# Gökyüzü resimleri

Hepsi [Poly Haven](https://polyhaven.com), lisans [CC0](https://polyhaven.com/license): ücretsiz, atıf zorunlu değil, değiştirilebilir.

| Dosya (`sky/`) | Kaynak HDRI | Kullanım |
|---|---|---|
| `gunduz` | [syferfontein_18d_clear_puresky](https://polyhaven.com/a/syferfontein_18d_clear_puresky) | gündüz |
| `aksam` | [belfast_sunset_puresky](https://polyhaven.com/a/belfast_sunset_puresky) | akşam ve sabah |
| `gece` | [qwantani_moonrise_puresky](https://polyhaven.com/a/qwantani_moonrise_puresky) | gece |
| `kapali` | [overcast_soil_puresky](https://polyhaven.com/a/overcast_soil_puresky) | yağmur |

- `sky/sky.py`, 2K `.hdr` dosyalarını oyunun biçimine çevirir: yalnız üst yarı, güneş ve ay oyundaki yönünde, parlaklık `sqrt(x/M)` ile 8 bit JPEG. Ham `.hdr` 4-5 MB olduğu için depoda durmaz.
- `sky/sky.json`: her resmin `M` değeri ve ufuk rengi. Betik yeniden çalışırsa `index.html` içindeki `skyU.pm` ve `SKYP.hc` bu değerlerle aynı olmalı (`tests/unit/sky.test.mjs` denetler).
- Bilgisayar 2048x512, telefon 1024x256 (`-1k`) dosyasını yükler. Orta ve piksel modu resim yüklemez.
