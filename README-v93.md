# Physio Companion V93 — Egzersizleri anatomik bölgelere göre gruplama

## Değişiklik
- Egzersiz Grupları bölümüne Anatomi ve Ortopedik Hastalıklar bölümleriyle aynı görsel dilde bir "Bölge seç" filtre satırı eklendi.
- Egzersiz grupları mevcut grup başlıkları korunarak Kalça, Sırt / Omurga, Omuz, Dirsek, Diz, Uyluk, Baldır, Ayak bileği, Ayak ve Diğer kategorilerine ayrıldı.
- "Tümü" seçeneği tüm egzersiz gruplarını gösterir.
- Arama, seçili bölge içinde egzersiz adı, hedef ve açıklama metinlerinde çalışır.
- Egzersiz kartı ve ayrıntı penceresinin mevcut yapısı korundu; filtrelenmiş kartların doğru detay kaydını açması için orijinal grup/egzersiz indeksleri kullanılır.
- Egzersiz içeriği veya klinik doz metinleri değiştirilmedi.

## Doğrulama
- `node --check app.js`: başarılı
- `node --check data.js`: başarılı
- Filtre arayüzü ve kategori işlevi için yapısal kontroller: başarılı
- Egzersiz grup ve hareket sayısı: veri dosyası değişmedi; toplam 298 hareket korunur.
