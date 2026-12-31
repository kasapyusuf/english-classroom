<img src="logo-192.png" alt="" width="72">

# English Classroom

[English](#english)

İngilizce öğretmenleri için Türkçe arayüzlü bir ders planlama ve sınıf yönetimi uygulaması. Özel ders modunda ödevleri, ders notlarını ve ödemeleri takip edebilir, sınıf modunda yoklama alabilir ve grup etkinlikleri düzenleyebilirsiniz.

## Yerelde çalıştırma

Proje klasöründe Python 3 ile bir sunucu başlatın ve [uygulamayı açın](http://127.0.0.1:8080/).

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

- **Müfredat → Örnek Temalar** bölümünde okul öncesi ve ortaokul için hazırlanmış 40 örnek temayı inceleyin. Kelime listelerini düzenleyebilir veya **Özel Üniteler** altında kendi listenizi oluşturabilirsiniz.
- **Sınıf Moduna Geç → Sınıf Araçları → Kelime Avcısı** yolunu izleyin. Öğrenciler görselin İngilizce karşılığını tahmin ettikten sonra **Göster** düğmesine basın. Ses dosyası gerekmez.

## Veriler ve sınırlar

Deneme için kurgusal kayıtlar kullanın. Tarayıcı kayıtları ve **Ayarlar → Yedek İndir** ile oluşturulan JSON dosyaları şifrelenmez. PIN yalnızca ekranı kilitler. Site verilerini temizlemek yerel kayıtları siler. Yalnızca güvendiğiniz yedekleri yükleyin.

Uygulama açıkken beş dakikada bir değişiklikleri kontrol eder ve son üç otomatik yedeği aynı tarayıcıda tutar. Cihaz değiştirmeden önce bir JSON yedeği indirin. **Ayarlar → Yedek Yükle** seçtiğiniz dosyayı kontrol eder ve kayıtların üzerine yazmadan önce onay ister. PIN ve görünüm ayarları dosyaya eklenmez.

Örnek temalar resmî müfredat yerine geçmez. Uygulama dosyaları önbelleğe alınır. Dış kaynaklardan yüklenen yazı tipleri, simgeler ve bazı kütüphaneler çevrimdışıyken kullanılamayabilir.

## English

English Classroom is a Turkish-language teaching app for individual lessons and groups. Track homework, lesson notes and payments, take attendance, and run classroom activities.

From the project directory, run the Python 3 command above and [open the app](http://127.0.0.1:8080/). No build step or account is required.

- Open **Müfredat → Örnek Temalar** to explore 40 original sample themes for preschool and middle school. Edit a word list or create a unit under **Özel Üniteler**. These examples are independent teaching materials.
- Choose **Sınıf Moduna Geç → Sınıf Araçları → Kelime Avcısı**. Ask learners to name the picture in English, then select **Göster** to reveal the answer. The activity needs no audio.

Use fictional data for demos. Records stay in browser storage. Both local records and JSON backups from **Ayarlar → Yedek İndir** are unencrypted. The PIN locks the interface only. Clearing site data erases local records. Import only trusted backups.

While open, the app checks for changes every five minutes and keeps up to three automatic backups in the same browser. Download a JSON backup before switching devices. **Ayarlar → Yedek Yükle** checks the selected file and asks before replacing your records. PIN and appearance preferences stay on the device.

The service worker caches local app files. Fonts, icons and JavaScript libraries from external providers may be unavailable offline.
