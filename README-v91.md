# Physio Companion V91 — Bölgesel Anatomi ve Hastalık Navigasyonu

V91, V90 temel alınarak anatomi ve ortopedik hastalıklar bölümlerine bölgesel gezinme filtreleri ekler.

## Kullanım
- **Anatomi & biyomekanik:** Bölge seç düğmelerinden Kalça, Sırt / Omurga, Omuz, Dirsek, Diz, Uyluk, Baldır, Ayak bileği veya Ayak seçilir. Seçilen bölgeye ait mevcut anatomi kartları aynı kart düzeninde listelenir. Tümü tüm kayıtları gösterir.
- **Ortopedik hastalıklar:** Aynı bölge seçimi hastalık kartlarını filtreler. Kalça ile ilişkili kalça/uyluk/kasık kayıtları Kalça altında birleştirilir; Omuz/Göğüs kayıtları Omuz altında, Omurga kayıtları Sırt / Omurga altında gösterilir.
- Her iki bölümde mevcut metin araması bölge filtresiyle birlikte çalışır.
- Kartlara dokununca mevcut ayrıntı pencereleri aynen açılır.

## Değişmeyenler
- `data.js` klinik veri dosyası değiştirilmedi.
- Mevcut hastalık, anatomi ve egzersiz içerikleri korunmuştur.
- Hasta dosyaları, seanslar, raporlama, yedekleme ve diğer bölümler V90'daki gibi bırakılmıştır.
- Egzersiz Grupları sekmesinin mevcut görünümü ve davranışı değiştirilmemiştir.

## Dosyalar
GitHub deposunun kök dizinine ZIP içindeki `index.html`, `app.js`, `style.css`, `data.js` ve diğer mevcut proje dosyalarını birlikte yükleyin. `index.html` kök dizinde kalmalıdır.

## Test
- JavaScript syntax check: `node --check app.js`
- V91 bölge filtreleri ve veri koruma kontrolü: `node validate-v91.js`
