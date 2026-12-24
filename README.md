# Home Assistant Kullanıcı Menüsü • V1.0.0

Home Assistant sol alt köşedeki mevcut kullanıcı/profil bağlantısından açılan, özel tasarımlı bir hızlı işlem menüsü. Ayrı bir Lovelace kartı değildir; Home Assistant'ın ön yüz modülü olarak yüklenir.

## Gerçek Home Assistant test görünümü

![Home Assistant Kullanıcı Menüsü — gerçek kullanıcı testi](docs/kullanici-menusu-test.webp)

*24 Aralık 2026 tarihinde proje sahibi Ümit AKIN'ın paylaştığı gerçek kurulum ekranı. Sol alt kullanıcı bağlantısından açılan menü, yönetici hesabında profil, sistem, yeniden başlatma, durdurma, sunucu kapatma ve oturum çıkışı seçenekleriyle görüntülenmiştir.*

## İndir ve dene

- [**V1.0.0 kurulum paketi (ZIP)**](downloads/HA-Hizli-Menu-V1-Kurulum.zip) — GitHub sayfasında Download raw file ile indir.
- [**Etkileşimli HTML önizleme**](onizleme.html) — bilgisayarına indirip tarayıcıda aç. Gerçek cihazlara komut göndermez.
- [YAML yapılandırma örneği](examples/configuration.yaml)
- [Test notları](docs/TEST.md)
- [Sürüm notları](CHANGELOG.md)

Alternatif olarak **Code → Download ZIP** seçeneğiyle tüm depoyu indirebilirsin.

## Menü işlevleri

| Seçenek | İşlem |
|---|---|
| Profil | Home Assistant'ın orijinal profil sayfasını açar. |
| Sistem | Yönetici için Ayarlar → Sistem sayfası; orijinal sistem ayarları korunur. |
| Yeniden başlat | Yönetici için `homeassistant.restart`, mevcut HA örneğini yeniden başlatır. |
| Home Assistant'ı durdur | Yönetici için `homeassistant.stop`, yalnızca HA uygulamasını durdurur. |
| Sunucuyu kapat | Yönetici için yalnızca bu servis varsa `hassio.host_shutdown`, HA sistemini tamamen kapatır. Özellikle HA OS için geçerlidir. |
| Oturumu kapat | HA'nın yerleşik oturum kapatma olayı; sunucuyu durdurmaz. |

Güç işlemleri yalnızca yönetici hesabında ve ilgili servis sunuluyorsa menüde görünür. Üç güç işlemi ve çıkış için ayrıca onay istenir; Vazgeç hiçbir komut göndermez. İşlem sonuçlanırken bağlantı kesilirse arayüz başarının kesin olduğunu iddia etmez. Otomatik tekrar gönderim yapılmaz. Fiziksel sunucu kapatma veya HA durdurma, otomasyonların da çalışmasını engeller. Başka erişim yöntemin/yerel erişimin yoksa kapatma işlemini deneme.

**Önce HTML demosunu aç: `onizleme.html`.** Demo gerçek Home Assistant'a bağlı değildir; düğmeler ve onaylar yalnızca örnek işlem kaydı oluşturur.

## 1. Kurulum

1. Mevcut Home Assistant yapılandırmanı yedekle. File Editor ile yapılandırma dizinini aç (genellikle `/config` veya File Editor'da `/homeassistant` adıyla görülebilir).
2. ZIP içindeki `www/ha-hizli-menu.js` dosyasını yapılandırma klasörünün `www` dizinine kopyala. Dosyanın yolu `/config/www/ha-hizli-menu.js` olmalı. `www` yoksa oluştur.
3. `configuration.yaml` dosyasında **global frontend modülü** tanımla. Bu bir Lovelace kaynağı değildir; pano kartı olarak ekleme.

```yaml
frontend:
  extra_module_url:
    - /local/ha-hizli-menu.js?v=1.0.0
```

Mevcut tema veya diğer modüller varsa aynı `frontend:` bölümünü koru. Örneğin:

```yaml
frontend:
  themes: !include_dir_merge_named themes
  extra_module_url:
    - /local/mevcut-modul.js
    - /local/ha-hizli-menu.js?v=1.0.0
```

Üstteki tema ve mevcut modül satırları **yalnızca örnek**. Sende olmayan satırları ekleme. `frontend:` veya `extra_module_url:` zaten tanımlıysa aynı anahtarı ikinci kez yazma; mevcut listeye yeni satırı ekle.

4. Geliştirici Araçları → YAML → Yapılandırmayı kontrol et. Hata yoksa Home Assistant'ı normal yöntemle yeniden başlat. Ardından Ctrl+F5 veya tarayıcıyı tamamen yenile.
5. Sol alt köşede kullanıcı adını/profil simgesini **normal şekilde tıkla**. Hızlı menü açılmalı. Profil düğmesinden orijinal kullanıcı ayarlarına dönülebilir.
6. İlk denemede önce yalnızca menüyü aç, Profil'i ve Vazgeç düğmesini kontrol et. Yeniden başlatma veya kapatma işlemini uygun zamanda ve kullanıcı onayıyla dene. Sunucuyu kapatma işleminden sonra cihazı tekrar nasıl açacağını bildiğinden emin ol.

## 2. Hangi kapatma seçenekleri görünür?

- HA OS / Supervisor kurulumu ilgili servisleri sağlıyorsa hem uygulamayı durdur hem sunucuyu kapat seçenekleri görünür.
- Container/Core veya diğer kurulumlarda `hassio.host_shutdown` mevcut değilse sunucuyu kapat düğmesi gösterilmez. Başka bir işletim sistemi veya SSH komutu çalıştırılmaz.
- Yönetici olmayan kullanıcıda yalnızca profil ve oturum çıkışı vardır; backend izinleri değiştirilmez.

Kapanma ve yeniden başlatma işlemlerini HA'nın [resmî sistem menüsünden](https://www.home-assistant.io/common-tasks/general/restarting/) de yapabilirsin; bu özellikle yedekleme gibi devam eden işlemleri kontrol etmek için tercih edilmelidir.

## 3. Sorun giderme ve geri alma

| Sorun | Yapılacak |
|---|---|
| Profil normal sayfaya gidiyor | Dosya yolunu, YAML'daki global `frontend.extra_module_url` ayarını, yeniden başlatma ve Ctrl+F5'i kontrol et. |
| Dosya 404 | Tarayıcıda kendi HA adresindeki `/local/ha-hizli-menu.js` yolunu açmayı dene (JS metni görünmeli). Doğru `www` klasörünü kontrol et. |
| Menüde güç seçenekleri yok | Yönetici hesabında olduğundan, HA servislerinin yüklendiğinden ve Geliştirici Araçları → Eylemler kısmında ilgili eylemlerin bulunmasından emin ol. |
| Sunucuyu kapat görünmüyor | `hassio.host_shutdown` hizmeti bu kurulumda kullanılabilir değil. Bu beklenen bir davranıştır. |
| Oturum kapatma çalışmıyor | Orijinal profil sayfasından çıkış yap. HA sürümü ve tarayıcı bilgisiyle hata bildir. |
| Kullanıcı menüsü değişiklikten sonra çalışmıyor | `configuration.yaml` içindeki yalnızca bu modül satırını kaldır, yapılandırmayı doğrula, HA'yı yeniden başlat. |
| HA güncellemesinden sonra menü açılmıyor | HA'nın sidebar iç yapısı değişmiş olabilir. Bu modülün sonraki uyumlu sürümünü kullan veya modül satırını kaldırarak orijinal davranışa dön. |

Modülü kaldırmak için `extra_module_url` listesinden yalnızca `/local/ha-hizli-menu.js?v=1.0.0` satırını sil. Liste tamamen boş kalıyorsa yalnızca boş `extra_module_url` bölümünü kaldır. Var olan tema ayarlarına dokunma. Yeniden başlatıp tarayıcıyı yenile.

## 4. Teknik tasarım

- Belgelenmiş `frontend.extra_module_url` yükleme yöntemi; Lovelace veya HACS bağımlılığı yoktur.
- Yalnızca gerçek `ha-sidebar` içindeki profil bağlantısını yakalar. Normal tıklama dışında Ctrl/tıklama gibi değiştirilmiş bağlantı davranışına dokunmaz. Menüyü açamazsa normal profil bağlantısı çalışır.
- Açılır pencere ayrı bir Shadow DOM kullanır. Profil sayfası, HA sunucu kodu ve diğer panolar değiştirilmez.
- Güç çağrıları doğrudan hass.callService ile sabit izinli HA servislerine gider. Yönetici ve servis kontrolü onay anında tekrar yapılır. Yerleşik `hass-logout` olayı HA'nın oturum yönetimi tarafından ele alınır.
- Modül erişim belirteçlerini okumaz, depolamaz veya dışarıya göndermez. Harici servis veya kütüphane yoktur.
- Sidebar seçicileri ve yerleşik logout olayı HA ön yüzünün iç uygulama ayrıntılarıdır; resmî bir kullanıcı menüsü eklenti API'si değildir. HA sürüm güncellemelerinde uyarlama gerekebilir.

## 5. Test

```sh
node --check www/ha-hizli-menu.js
node tests/menu.test.cjs
```

Örnek durumlarla yetkiler, servislerin varlığı, yanlış bağlantının yakalanmaması, onay/iptal, tekrar gönderim engeli, servis hatası ve logout olayının kullanımı test edilmiştir. Proje sahibi kendi Home Assistant ortamında başarılı bir deneme yaptığını bildirdi ve yukarıdaki gerçek menü ekranını paylaştı. Tek tek güç ve oturum komutlarının son durumları bağımsız olarak doğrulanmamıştır. Farklı Home Assistant sürümlerinde uyumluluk değişebilir.

## Resmî kaynaklar

- [Frontend extra_module_url](https://www.home-assistant.io/integrations/frontend/)
- [Restart Home Assistant](https://www.home-assistant.io/actions/homeassistant.restart/)
- [Stop Home Assistant](https://www.home-assistant.io/actions/homeassistant.stop/)
- [Supervisor servisleri](https://www.home-assistant.io/integrations/hassio/)
- [Yeniden başlatma ve kapatma](https://www.home-assistant.io/common-tasks/general/restarting/)
- [HA frontend sidebar kaynak kodu](https://github.com/home-assistant/frontend/blob/dev/src/components/ha-sidebar.ts)
- [HA frontend oturum yönetimi](https://github.com/home-assistant/frontend/blob/dev/src/state/auth-mixin.ts)


## Depo içeriği

| Dosya | Kullanım |
|---|---|
| [www/ha-hizli-menu.js](www/ha-hizli-menu.js) | Kurulacak global frontend modülü |
| [examples/configuration.yaml](examples/configuration.yaml) | Mevcut configuration.yaml dosyasına eklenecek frontend örneği |
| [onizleme.html](onizleme.html) | Bağımsız, güvenli etkileşimli önizleme |
| [docs/kullanici-menusu-test.webp](docs/kullanici-menusu-test.webp) | Proje sahibinin gerçek Home Assistant test ekranı |
| [docs/TEST.md](docs/TEST.md) | Otomatik testler ve kullanıcı testinin kapsamı |
| [tests/menu.test.cjs](tests/menu.test.cjs) | Yetki, onay, komut ve iptal senaryoları |
| [CHANGELOG.md](CHANGELOG.md) | Sürüm geçmişi |
| [downloads/](downloads/) | Hazır kurulum paketi |
