<p align="center">
  <img src="docs/logo.png" alt="YANKI logosu" width="140">
</p>

<h1 align="center">YANKI</h1>

<p align="center"><b>Afet anında, internet olmadan da sesin duyulsun.</b></p>

<p align="center">
  <a href="https://github.com/boragorkemsel/YANKI/releases/latest"><img alt="Son sürüm" src="https://img.shields.io/github/v/release/boragorkemsel/YANKI?color=FF7A1F&label=son%20s%C3%BCr%C3%BCm"></a>
  <img alt="Android 8.0+" src="https://img.shields.io/badge/Android-8.0%2B-0B1220">
  <img alt="İnternet gerekmez" src="https://img.shields.io/badge/internet-gerekmez-FF7A1F">
</p>

YANKI, deprem ve diğer afetlerde internet ve cep telefonu şebekesi çöktüğünde yakındaki telefonların birbirine doğrudan bağlanmasını sağlayan bir Android uygulamasıdır. Telefonlar Bluetooth ve Wi-Fi ile bir ağ kurar. Mesajlar ve yardım çağrıları bu ağda telefondan telefona ilerler. Baz istasyonu, internet ya da hesap açmak gerekmez.

## Neden var?

Büyük bir depremde baz istasyonları ve internet çoğu zaman ilk saatlerde çalışmaz. Aynı anda enkaz altındaki biri, yakınındaki bir telefona ulaşabilirse yardım gelebilir. YANKI bu boşluğu doldurmak için yapıldı. Yakınındaki telefonlar bir ağ olur ve çağrı bu ağ üzerinden zincirleme ilerler.

## Ne yapar?

**Yardım çağrısı.** Yardım düğmesini basılı tutarsan çevrendeki YANKI kullanıcılarına ve kayıtlı yakınlarına durumun ve konumunla birlikte haber gider. Düğmeden sonra 20 saniye ekrana dokunmazsan çağrı kendiliğinden gönderilir. Çağrı, aradaki telefonlar üzerinden en fazla 6 atlama ilerleyebilir, böylece menzil tek telefonun menzilinden daha uzağa ulaşır.

**Şifreli mesajlaşma.** Bağlandığın kişilerle yazışırsın. Mesajlar uçtan uca şifrelidir, aradaki telefonlar içeriği okuyamaz. Fotoğraf ve ses kaydı da gönderebilirsin.

**Telsiz ve arama.** Basılı tutup konuşursun, kısa ses kaydı doğrudan bağlı kişilere gider. Doğrudan bağlı kişilerle sesli arama da yapabilirsin.

**İnternetsiz harita.** İlini internet varken indirirsen sokaklar, hastaneler, eczaneler ve açık alanlar internetsiz de görünür. Yakınındaki kişilerin konumu haritada mesafe ve yönle gösterilir. En yakın hastane, eczane, itfaiye, polis ve toplanma alanını bulur, yürüyüş rotası çizer.

**Kurtarma ekibi ekranı.** Destek sekmesi yardım çağrılarını önem ve yakınlık sırasına dizer. Yardıma giden "Yoldayım", ulaşan "Ulaştım" der; bu işaret ağda yayılır, böylece yardımcılar aynı yere ikişer kişi gitmez. Haritada çağrılar durumuna göre renklenir, yoğun bölgeler sayılı baloncukta toplanır. Yardım isteyen de kaç kişinin yolda olduğunu görür. İşaretler çağrıyı asla silmez, sadece etiketler.

**Enkaz arama araçları.** Sıcak-soğuk yön bulucu, birine doğru ilerlemeni sağlar. Arama haritasında taranan yerleri işaretlersin.

**Kayıp kişi bildirimi.** Küçük bir fotoğrafla kayıp ilanı ağda yayılır. Gören kişi "Gördüm" notu bırakır, not geri döner.

**Acil araçlar.** Yüksek sesli düdük, fener ve SOS ışığı, tam ekran beyaz ışık ve internetsiz çalışan deprem rehberi tek yerde.

**Tatbikat.** Deneme sinyali gerçek yardım çağrısıyla aynı yoldan gider. Kaç telefona, kaç atlamayla ulaştığını görürsün; kimsede alarm çalmaz, SMS gitmez.

**Buluşma noktası.** Ailenle bir yer seçersiniz. Nokta yakınlarına şifreli gider ve internet yokken yol gösterir.

**Sağlık kartı.** Kan grubu, alerji, ilaç ve özel durum telefonda şifreli durur. İstersen yardım çağrına eklenir; o zaman çağrıyı alan herkes okuyabilir.

**İnternetsiz paylaşma.** Uygulamayı Quick Share ya da Bluetooth ile yanındaki telefona gönderirsin.

**Pil dostu.** Pil düşünce arama ve konum güncelleme seyrekleşir. Otomatik, açık ve kapalı modları var.

## Nasıl çalışır?

YANKI, Google'ın Nearby Connections altyapısını kullanır ve telefonları kümeler hâlinde birbirine bağlar. Yakındaki YANKI telefonları kendiliğinden bağlanır, yakınlarını listene sen eklersin. Yardım çağrıları imzalı paketler olarak komşu telefonlara iletilir; aradaki telefonlar çağrıyı değiştiremez. İmza, çağıranın kim olduğunu kanıtlamaz, bu yüzden tanımadığın çağrılar "doğrulanmamış" görünür. Paketler eski ya da fazla sık gelirse atılır.

Mesajların ve konumun internete gitmez. İnternet yalnızca harita indirmek ve yeni sürümü denetlemek için kullanılır.

## Kurulum

1. [Releases](https://github.com/boragorkemsel/YANKI/releases/latest) sayfasından son `.apk` dosyasını indir.
2. Dosyayı aç ve "bilinmeyen kaynaklardan yükleme" iznini ver. Play Protect uyarırsa "Yine de yükle" de.
3. Açılışta adını yaz ve izinleri ver: yakındaki cihazlar, konum, bildirim, mikrofon.
4. **Afet olmadan önce** yakınlarına da uygulamayı kurdur, birbirinizi yakın olarak ekleyin, buluşma noktası seçin, ilinin haritasını indir ve bir tatbikat yap.

Ağın çalışması için telefonunda Bluetooth ve Wi-Fi açık olmalı. Uygulama Google Play hizmetleri ister, Google hizmeti olmayan Huawei cihazlarında çalışmaz.

## Sınırlar

- YANKI 112'nin ve resmi acil servislerin yerine geçmez. Ulaşmayı garanti etmez.
- Menzil telefonlar arasındaki mesafeye ve ağdaki cihaz sayısına bağlıdır. Ağda ne kadar çok YANKI telefonu varsa o kadar iyi çalışır.
- Telefon pil tasarrufu uygulamayı arka planda kapatabilir. Uygulamayı açık tutmak en güvenli yoldur.
- Henüz Google Play'de yok, kurulum yukarıdaki gibi yapılır.

## Güncelleme

Yeni sürümler uygulamanın içinden gelir. İndirilen dosya kurulmadan önce denetlenir ve yalnızca aynı imzayla hazırlanmışsa kurulur. Verilerin silinmez. Sürüm geçmişi: [Releases](https://github.com/boragorkemsel/YANKI/releases).

Harita verisi © OpenStreetMap katkıcıları (ODbL). Temel harita: Natural Earth.

---

## English

**YANKI** is an offline emergency network for Android. When cell towers and internet are down after an earthquake, nearby phones connect directly over Bluetooth and Wi-Fi (Google Nearby Connections) and relay end-to-end encrypted messages and signed help calls hop by hop, with no internet, account or server. It also has an offline map, push-to-talk radio, voice calls, a missing-person board, a family meeting point, an optional health card, a drill mode, a hot/cold direction finder, and emergency tools (siren, flashlight SOS, quake guide). It does not replace 112 or official services, and delivery is not guaranteed. Install the APK from [Releases](https://github.com/boragorkemsel/YANKI/releases/latest).
