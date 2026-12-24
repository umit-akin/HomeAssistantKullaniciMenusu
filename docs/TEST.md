# V1.0.0 test sonuçları

## Gerçek kurulum ekranı

![Home Assistant Kullanıcı Menüsü gerçek kurulum](kullanici-menusu-test.webp)

Proje sahibi Ümit AKIN, 24 Aralık 2026 tarihinde kendi Home Assistant kurulumunda menüyü denediğini ve beğendiğini bildirdi; ekran görüntüsünü proje için paylaştı. Görselde yönetici hesabına ait menünün açıldığı, Profil ve Sistem kısayollarının, üç güç seçeneğinin ve Oturumu kapat seçeneğinin görüntülendiği görülmektedir.

Bu ekran, menünün bir gerçek Home Assistant kurulumunda açıldığını gösterir. Yeniden başlatma, sunucu kapatma ve oturum sonlandırma komutlarının her birinin fiilen gerçekleştiğini ayrı ayrı belgelememektedir. HA sürümü ve kurulum türü bu ekran üzerinden kesin olarak belirlenemiyor.

## Otomatik testler

```bash
node --check www/ha-hizli-menu.js
node tests/menu.test.cjs
```

- Sol sidebar içindeki profil bağlantısının doğru tanınması, diğer bağlantıların yakalanmaması.
- Yönetici yetkisinin ve servis uygunluğunun değerlendirilmesi.
- İptal edilen işlemde komut gönderilmemesi.
- Onaydan sonra yalnızca ilgili sabit Home Assistant servisine çağrı yapılması.
- Tekrar gönderimin engellenmesi, oturum/yetki değişikliğinin yeniden kontrolü.
- Hata durumlarının yönetilmesi ve yerleşik oturum kapatma olayının kullanılması.

Bu Node testleri gerçek Home Assistant cihazına komut göndermez. Sürüm kaynak kodu, kullanıcıya verilen V1.0.0 paketindeki modülle aynıdır.

## Güvenli deneme sırası

HTML önizlemesi gerçek sistemden bağımsızdır. Canlı sistemde önce menü, profil kısayolu ve Vazgeç seçeneğini kontrol edin. Güç işlemlerini yalnızca kullanıma uygun zamanda ve Home Assistant'a yeniden erişim sağlayabileceğinizden emin olarak deneyin. Uygulamayı durdurma veya sunucuyu kapatma sırasında otomasyonlar kesilir.
