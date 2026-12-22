# Ders Özetim: yapılacaklar

Kurallar: mevcut mimari, tasarım dili ve kullanıcı verisi korunur. Sahte veri, çalışmayan düğme ve yer tutucu yok.
Her aşama test edilir, sonra sıradakine geçilir. `[x]` bitti ve test edildi · `[~]` sürüyor · `[ ]` sırada.

## Devam özeti
- Sürüm: 3.18.0 (22 Aralık 2026).
- Aşama 0–7 bitti, bütün testler geçti. Kalan işler aşağıda, "Yayın" başlığında.
- Laboratuvar: `lab.js` (çerçeve, liste), `lab3d.js` (3B), `deney.js` (tahmin, görev, XP, deney defteri, odada ortak deney), `lab-tahmin.js` (sorular), `kur.js` (kurmalı deneylerin araçları), `sims-devre/-optik/-alan/-cekim/-fonk/-3b-vucut.js`. Kayıtlar `DB.d.dny`'de; soru konusu–deney eşlemesi `soru.js` `TS_LAB`.
- Sosyal: `sosyal.js` (arkadaşlar, durum, eşleştirme, duyuru, özellik anahtarları `SOS`), `sinif.js` (forum, hocaya soru, hedef), `sinav.js` (canlı sınav), `tahta.js` (ortak tahta), `yonetim.js` (yönetici paneli, `admin.js` yükler). Sunucu tarafı `supabase/migrations/0021_sosyal.sql`; çalıştırılmadan bu bölümler gizli kalır, uygulama eskisi gibi çalışır.
- Çalışma ekranı: `calisma.js` (bölmeler), `kalem.js` (ortak kalem), `pdfoku.js`, `sure.js` (sayaçlar). Çalışma günlüğü `DB.d.log`, his `DB.d.konf`, soru süreleri `DB.d.qt`, deneme süreleri `DB.d.exT`.
- Kebelek: `koc.js` (alışkanlık, yeniden planlama, hafta), `ses.js` (sesli konuşma), `gezen.js` (yüzen maskot).
- Analiz: `hedef.js` + `data/bolumler.json` (ÖSYM 2026 tabanları; üreten `tools/bolumler.js`), `analiz.js` (takvim, konu haritası, nedenler, süre), `belge.js` + `vendor/ocr` (sonuç belgesi okuma), `grafik.js`.
- Arayüz: `ana.js` (Bugün sayfasının sağ sütunu, soru kartı), `tema.js` (tema tasarımı), `menu.js` `navDar` (dar menü).
- Evrim: `canli.js` (bütün maskot çizimleri), `evrim.js` (XP, seviye, evrim sahnesi, `#/kebelek`). XP ayrı tutulmaz, kayıtlı çalışmadan hesaplanır; seçimler `DB.d.evr`.

## Aşama 0: önce hatalar
- [x] Haftalık programdaki YouTube videoları yanlış açılıyor (video konuya bakılmadan, izlenmeye göre seçiliyor)
- [x] Satranç hataları

## Aşama 1: çalışma ekranı
- [x] Yeniden boyutlandırılabilir bölünmüş ekran
- [x] Video, PDF, çizim defteri, Kebelek, kronometre, deney aynı ekranda
- [x] iPad, Apple Pencil, dokunmatik
- [x] Otomatik kaydetme, kaldığın yerden devam
- [x] Görevden tek dokunuşla ilgili ortamı açma
- [x] Kronometreyi yenile

## Aşama 2: Kebelek 2.0
- [x] Çalışma alışkanlığı ve verimli saat analizi
- [x] Tamamlanmayan görevleri otomatik yeniden planlama
- [x] Haftalık kişisel değerlendirme, proaktif öneriler
- [x] Sesli konuşma
- [x] Hareketli, küçültülebilir, sürüklenebilir masaüstü maskotu

## Aşama 3: gelişmiş analiz
- [x] Üniversite ve bölüm hedefi
- [x] Hedefe göre tahmini net ihtiyacı
- [x] Konu bazlı başarı ısı haritası
- [x] Deneme sonuç belgesinden OCR
- [x] Yanlış nedenleri ve soru başına süre
- [x] Yıllık çalışma takvimi

## Aşama 4: UI/UX
- [x] Ana ekranın sağında kişisel gelişim grafikleri
- [x] Daraltılabilir sol menü
- [x] Tekrarlanan "Günün 5 sorusu" kartı
- [x] Görevlerde tahmini süre ve "Çalışmaya başla"
- [x] Türkçe ek ve yazım hataları
- [x] Mikro animasyonlar, responsive
- [x] Kişiye özel tema tasarımı

## Aşama 5: Kebelek evrimi
- [x] XP ve 1–100 seviye (yumurta, tırtıl, koza, kebelek, kristal, efsanevi)
- [x] Animasyonlu evrim
- [x] Kostüm, kanat, renk, profil çerçevesi
- [x] Ekstra sevimli maskotlar

## Aşama 6: sosyal, dershane, yönetim
- [x] Arkadaşlık ve isteğe bağlı çalışma durumu
- [x] Ortak canlı çizim tahtası
- [x] Öğretmene soru gönderme, sınıf forumu
- [x] Haftalık sınıf hedefleri
- [x] Canlı mini sınavlar
- [x] Çalışma arkadaşı eşleştirme
- [x] Odaları güncelle
- [x] Yönetici panelini geliştir

## Aşama 7: laboratuvar
- [x] Mevcut deneyleri kontrol et (tekrar oluşturma)
- [x] Serbest deney, elektrik devresi, optik masası, kütle çekimi, anatomi, grafik editörü
- [x] Deney öncesi tahmin, sonuç değerlendirme, XP
- [x] Eş zamanlı ortak deney

## Yayın
- [x] Sürüm (3.18.0), eski telefon kopyası, bütün testler
- [x] Güvenlik: başkasından gelen metin, kod ve canlı mesajlar sayfada kod olarak çalışamaz (odadaki ortak sayaçta açık vardı, kapatıldı)
- [x] Tanıtım sayfası: yeni ekran görüntüleri ve özellikler
- [x] Yayımla
- [ ] Veritabanı dosyaları (elle, bu sırayla): `0020_quiz_tekrar_yok.sql`, `0021_sosyal.sql`. Çalıştırılana kadar arkadaşlar, forum, mini sınav, eşleştirme ve yeni yönetici paneli görünmez; gerisi çalışır
- [ ] Veritabanından sonra: tanıtım sayfasına arkadaşlar, forum ve mini sınav yazılır
