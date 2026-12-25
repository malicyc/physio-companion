# Physio Companion — Clinical Edition

Türkçe, mobil öncelikli ortopedik fizyoterapi klinik başvuru prototipi.

## Bölümler
- **Ortopedik Hastalıklar:** Klinik değerlendirme, hedefler, fazlara göre müdahaleler, ilerleme ölçütleri, dikkat/kaçınılacak durumlar ve ilişkili ölçümler.
- **Anatomi:** Kas ve sinir profilleri; origo, insertio, innervasyon, fonksiyon, biyomekanik ve klinik ilişkiler.
- **Egzersiz Grupları:** Bölge ve klinik hedefe göre düzenlenmiş hareketler; her hareket için ayrıntılı uygulama kartı ve video arama bağlantısı.
- **Kaynakça:** Klinik kılavuzlar, konsensüsler ve ilgili bilimsel yayınlar.

## Kapsam
Ortopedik ve kas-iskelet sistemi rehabilitasyonu. El/el bileği rehabilitasyonu ve nörorehabilitasyon bu sürümün kapsamı dışındadır.

## Klinik kullanım notları
Bu içerik eğitim ve klinik başvuru desteğidir; bireysel değerlendirme veya hekim/cerrah talimatının yerine geçmez. Cerrahi sonrası uygulamada ameliyat notu, onarım tipi, greft, eşlik eden işlemler, fiksasyon stabilitesi ve cerraha özgü kısıtlar genel zaman çizelgelerinden önceliklidir. Faz süreleri örnektir; ilerleme kriter temelli olmalıdır. Kılavuz bulunmayan alanlarda konsensüs, derleme veya klinik çıkarım açıkça ayrıştırılmalıdır.

## Teknik
Statik HTML/CSS/JavaScript. GitHub Pages üzerinde barındırılabilir. `data.js` klinik içeriği, `app.js` arayüz davranışını, `style.css` görünümü içerir.


Son klinik denetim notu (v30): Aşil rüptürü modülüne 2026 modified Delphi koşuya dönüş kriterleri eklendi. Uzlaşı maddeleri prospektif doğrulanmadığından tek başına clearance kuralı olarak sunulmaz. Peroneal tendon onarımında SPR ve eşlik eden işlemler ayrımı, ayak bileği ORIF sonrası yüksek etkili yükleme için kaynama/cerrah izni koşulu belirginleştirildi.


## İlaçlar ve klinik güvenlik
İlaç sınıflarının egzersiz yanıtı, kanama/düşme riski, sedasyon ve izlem gereksinimleri ayrı bir arama yapılabilir bölümde sunulur. İçerik ilaç başlama, kesme veya doz değiştirme önerisi değildir.

## Hasta değerlendirme ve seans takibi (v56)
Yeni hasta dosyası; rumuz/kod, değerlendirme tarihi, tanı/cerrahi, öykü, objektif bulgular, ölçümler, hedefler, cerrahi kısıtlar ve başlangıç planı alanlarını içerir. Hasta dosyası içinden tarihli seans kayıtları eklenebilir; her seansta öznel yanıt, uygulama/doz, seans yanıtı, RPE ve sonraki plan kaydedilir.

**Veri mahremiyeti:** Bu prototip kayıtları yalnızca kullanılan tarayıcının `localStorage` alanında tutar; buluta senkronize etmez ve şifrelemez. Gerçek ad, T.C. kimlik numarası, telefon, adres veya hastayı tanımlayabilecek bilgi girilmemelidir. JSON dışa aktarma kullanıcı tarafından başlatılır. Tarayıcı verilerinin silinmesi kayıtları kaybettirebilir. Bu özellik kurumsal/uyumlu elektronik sağlık kaydı yerine geçmez.

## Erişilebilirlik ve kullanım denetimi
Klinik kartlar klavye ile Tab, Enter ve Boşluk tuşları üzerinden açılabilir; arama alanlarına erişilebilir adlar eklendi. Ayrıntı penceresi başlıkla ilişkilendirildi ve kapatma kontrolüne açıklayıcı etiket eklendi. Hasta seans formunda RPE girişi 0–10 aralığıyla sınırlandırılır. Bu güncellemeler statik/sözdizimi ve veri bütünlüğü kontrollerinden geçirilmiştir; gerçek iOS Safari ve yardımcı teknoloji testi ayrıca yapılmalıdır.

## Mobil gezinme ve klavye erişimi (v62)
Ana bölümler ARIA tablist/tabpanel ilişkileriyle eşleştirildi. Klavyede sağ/sol ok, Home ve End ile bölüm değiştirme; odak görünürlüğü ve ana içeriğe atlama bağlantısı eklendi. Mobil yatay gezinme alanı iyileştirildi ve işletim sisteminin azaltılmış hareket tercihi desteklendi. Bunlar kod düzeyindeki iyileştirmelerdir; gerçek cihaz ve ekran okuyucu doğrulaması yerine geçmez.


## Veri kaydı dayanıklılığı ve seans karşılaştırması (v63)
Hasta kayıtlarında bozuk/uyumsuz yerel JSON verisi güvenli biçimde filtrelenir; tarayıcı depolama alanı doluysa veya erişilemiyorsa kayıt işlemi başarılıymış gibi devam etmez ve kullanıcıya uyarı verir. İki seans arasında sayısal ölçüm karşılaştırması yalnızca ölçüm adı eşleştiğinde gösterilir; farklı ölçümler yanlışlıkla aynı metrikmiş gibi karşılaştırılmaz. JSON dışa aktarmada indirme bağlantısı mobil tarayıcıların dosyayı işlemesine zaman tanıyacak şekilde gecikmeli temizlenir. Kod düzeyinde test edilmiştir; gerçek iOS Safari testi ayrıca gereklidir.

## Bağlantı ve çıktı güvenliği (v64)
Kaynakça, egzersiz video bağlantıları ve klinik kaynak bağlantıları HTML'e yerleştirilmeden önce yalnızca HTTP/HTTPS protokollerine izin verecek şekilde doğrulanır. Bölge filtreleri ve hastalık kartı kimlikleri HTML özniteliklerine yazılmadan önce kaçışlanır. Böylece beklenmeyen/bozuk veri bir `javascript:` bağlantısı veya işaretleme enjeksiyonu oluşturamaz. Statik veri bağlantıları ve JavaScript sözdizimi yeniden denetlenmiştir.

## Hedef ilerleme hesabı (v65)
Ölçülebilir hasta hedeflerinde ilerleme yönü seçilebilir: artması veya azalması beklenen ölçümler ayrı hesaplanır. Böylece örneğin ROM/kuvvet artışı ile ağrı, süre veya semptom puanı azalması aynı formülle değerlendirilmez. Eski hasta kayıtlarında yön bilgisi bulunmuyorsa geriye dönük uyumluluk için varsayılan yön artış olarak kabul edilir; mevcut kayıtlar silinmez.


## Seans karşılaştırma doğruluğu (v66)
Seanslar, kayıt giriş sırasına değil seans tarihine göre kronolojik değerlendirilir. Sayısal ölçüm karşılaştırması için ölçüm adının ve biriminin eşleşmesi ve iki değerin de sayısal olması gerekir; böylece aynı isimle farklı birimlerde girilen veriler yanlış kıyaslanmaz. Formların varsayılan tarihi UTC yerine cihazın yerel takvim tarihinden oluşturulur.


## Bulgudan tedaviye klinik eşleştirme (v69)

Değerlendirme bulgusu–tedavi kararı–yeniden ölçüm–klinik sınırlama eşleştirmeleri 10 ek ortopedik modüle genişletildi: menisküs tamiri, TKA, THA, lateral ayak bileği burkulması, nonspesifik bel ağrısı, adheziv kapsülit, diz osteoartriti, lateral dirsek tendinopatisi, Aşil rüptürü ve rotator cuff tendinopatisi. Eşleştirmeler tanı koydurucu algoritma değildir; cerrahi kısıtlar ve bireysel değerlendirme önceliklidir.

## Bulgudan tedaviye eşleştirme kapsamının genişletilmesi (v69)

Ek olarak patellofemoral ağrı, plantar topuk ağrısı, patellar ve Aşil tendinopatisi, ACL konservatif yönetim, parsiyel menisektomi, GTPS/gluteal tendinopati, lomber füzyon, MCL ve PCL modüllerine bulgu–karar–yeniden ölçüm–klinik sınır eşleştirmeleri eklendi. Eşleştirmeler klinik karar desteğidir; tek başına tanı veya tedavi reçetesi değildir.


## Kaynak referansı temizliği (v74)
Ortopedik modüllerin kaynak listeleri tekrar açısından tarandı. Aynı modül içinde yinelenen kaynak etiketleri kaldırıldı; farklı başlıklı ancak ayrı kapsamı olan kaynaklar korunarak kaynak kataloğundaki kayıtlarla eşleşmeleri yeniden kontrol edildi. Bu işlem kaynakların klinik iddiaları bağımsız olarak doğrulandığı anlamına gelmez; kaynak–iddia uygunluğu modül bazında ayrıca denetlenmelidir.

## Arama geri bildirimi ve ekran okuyucu duyuruları (v75)
Arama ile güncellenen klinik içerik listelerine nazik canlı bölge duyuruları eklendi. Sonuç bulunmadığında boş ekran yerine Türkçe açıklayıcı mesaj gösterilir. Böylece özellikle ekran okuyucu kullanan kişiler arama sonucunun değiştiğini ve eşleşme bulunmadığını anlayabilir. Bu kod düzeyindeki iyileştirme gerçek cihaz/yardımcı teknoloji testi yerine geçmez.

## v75 veri ve bağlantı denetimi
70 ortopedik modülün tamamında değerlendirme–tedavi eşleştirme alanı mevcut; toplam 211 bulgu/karar eşleştirmesi yapısal olarak gerekli dört alanı (bulgu, karar, yeniden ölçüm, klinik sınır) içeriyor. Modül kaynak etiketleri katalogla eşleşiyor. 60 egzersiz grubundaki tüm hareket kayıtları 242 ayrıntı kartına bağlanıyor; her kartın uygulama, hata, regresyon, progresyon, dikkat ve klinik hedef alanları dolu. Bu yapısal kontroller klinik iddiaların bağımsız uzman doğrulaması anlamına gelmez.


## Klavye odağı ve modal erişilebilirliği (v77)
Ayrıntı penceresi kapatıldığında odak, pencereyi açan karta veya anatomik terime geri döndürülür. Anatomi terimi açılır bilgi balonu Escape ile kapatılabilir ve odak tetikleyiciye döner. Seans RPE değeri 0 olduğunda geçmiş ve karşılaştırma görünümünde artık boş değer gibi gösterilmez. Bu düzenlemeler kod düzeyinde kontrol edilmiştir; VoiceOver ve gerçek iOS Safari testi ayrıca gereklidir.

## Statik veri doğrulaması

Projede `validate-data.js` yardımcı kontrol betiği bulunur. Node.js kurulu bir ortamda proje klasöründe `node validate-data.js` komutuyla ortopedik modül şemaları ve fazları, klinik eşleştirme alanları, anatomi profilleri, egzersiz kayıtlarının ayrıntı kartlarına bağlanması, kaynak referansları ve HTTP/HTTPS bağlantı biçimleri kontrol edilir. Bu betik yapısal veri bütünlüğünü denetler; klinik önerilerin bilimsel doğruluğunu veya bağlantıların çevrimiçi erişilebilirliğini doğrulamaz.

## Genişletilmiş doğrulama kapsamı (v81)
`validate-data.js` artık yalnızca ortopedik modül kaynaklarını değil; ilaç güvenliği, fiziksel ajan güvenliği ve klinik ölçüm araçlarının kaynak etiketlerini de doğrular. Ayrıca egzersiz grubu adlarının benzersizliğini, detay referanslarının varlığını ve anatomi ayrıntı penceresinde kullanılan sabit kaynakların katalogda bulunmasını kontrol eder. Bu testler kaynakların içerik olarak ilgili olduğunu, bağlantıların çevrimiçi çalıştığını veya klinik önerilerin doğruluğunu kanıtlamaz.

## Egzersiz kütüphanesi erişilebilirlik denetimi (v83)
Egzersiz detay sözlüğündeki tüm kartların en az bir egzersiz grubundan erişilebilir olması doğrulanır. Önceki denetimde grup listelerinde görünmeyen yedi ayrıntı kartı bulundu; squat, öne lunge, leg extension, decline squat, Y-Balance reach ve lateral dirsek ekstansör egzersizleri ilgili klinik gruplara eklendi. Böylece 242 detay kartının tamamı arayüzde erişilebilir durumdadır. Video bağlantıları doğrudan belirli bir videoyu onaylamaz; arama sonuçlarına yönlendirir.

## Kaynakça kullanım denetimi (v84)
`audit-sources.js` kaynak kataloğundaki kayıtların hangi klinik modül veya güvenlik/ölçüm bölümünde kullanıldığını raporlar. Anatomi ayrıntı ekranında sabit kullanılan yedi kaynak ayrıca aktif referans olarak sayılır. Arayüzde aktif referansı olmayan kayıtlar silinmez; gelecekteki içerik veya editoryal temizlik için inceleme adayı olarak listelenir. Denetim, kaynakların içerik uygunluğunu, bibliyografik doğruluğunu veya URL'lerin çevrimiçi erişilebilirliğini doğrulamaz. `node audit-sources.js` komutuyla çalıştırılır.


## Kaynak kayıt kalitesi ve modül izlenebilirliği (v85)
`audit-source-quality.js`, 227 kaynak kaydının başlık/açıklama/tür alanlarını, URL biçimini, normalize başlık tekrarlarını ve ortopedik modül-katalog referans eşleşmesini denetler. `source-quality-v85.txt` özet ve alan adı/tür dağılımını; `source-module-map-v85.csv` her kaynak kaydının hangi ortopedik modüllerde referanslandığını gösterir. `validate-data.js` kaynak başlığı, kapsam notu ve kaynak türü alanlarının boş olmamasını da kontrol eder. Bu otomatik denetim URL'leri internette açmaz; yayın doğruluğu, güncellik, kaynak-iddia uygunluğu veya klinik doğruluk hakkında hüküm vermez.


## Yerel hasta yedeğini geri yükleme (v86)
Hasta Dosyası bölümüne JSON yedeğini içe aktarma eklendi. Uygulama hem önceki sürümlerin doğrudan hasta dizisini hem de `{ "patients": [...] }` biçimini kabul eder. Dosya 5 MB ve 1000 kayıt sınırıyla kontrol edilir; hasta kodu/ID'si eksik veya yinelenen kayıtlar atlanır. İçe aktarma mevcut kayıtların üzerine yazmaz; yalnızca yeni hasta kodu ve ID'si olan kayıtları ekler ve kullanıcıdan onay ister. Bu özellik yalnızca aynı tarayıcıdaki yerel depolamaya yazmayı sağlar; bulut senkronizasyonu veya şifreleme sağlamaz. Yedek dosyaları hassas sağlık verisi içerebilir; güvenli cihazda saklanmalıdır.

## Seans kayıtlarını düzenleme ve silme (v87)
Hasta dosyasındaki her seans kaydı artık doğrudan düzenlenebilir veya kullanıcı onayıyla silinebilir. Düzenleme, mevcut kaydı aynı dizin konumunda günceller; yeni seans oluşturmaz. İptal kontrolü formu temizleyerek yeni seans girişine döndürür. Silme işlemi yalnızca seçilen seansı kaldırır; hasta dosyası ve diğer seanslar korunur. Tarihe göre sıralanmış geçmişteki işlemler, özgün kayıt indeksini kullandığı için doğru kayda uygulanır. Bu sürümdeki kontroller JavaScript sözdizimi ve statik veri doğrulamasıdır; gerçek cihaz tarayıcısında etkileşim testi ayrıca yapılmalıdır.

## V88 — Klinik raporlama ve yazdırılabilir PDF çıktısı

- Hasta dosyasına **Raporu yazdır / PDF kaydet** eylemi eklendi.
- Rapor; hasta rumuzu, değerlendirme özeti, başlangıç ölçümleri, önlemler, tedavi planı, hedeflerin başlangıç/güncel/hedef değerleri ve kronolojik seans geçmişini içerir.
- Rapor ayrı bir yazdırma penceresinde açılır. Kullanıcı tarayıcının yazdır menüsünden PDF olarak kaydedebilir; uygulama arka planda dosya indirdiğini iddia etmez.
- Kullanıcı girdileri HTML olarak güvenli biçimde kaçışlanır. Rapor yalnızca açık kullanıcı eylemiyle oluşturulur.
- Gizlilik notu raporun içine eklenir; hasta adı veya doğrudan tanımlayıcı bilgi istenmez.
- iOS Safari'de açılır pencere engellenirse tarayıcı izinleri kontrol edilmelidir. Gerçek cihaz testi ayrıca yapılmalıdır.

### V88 doğrulama
`node --check app.js`, `node validate-data.js` ve `node validate-v88.js` çalıştırılmalıdır.
