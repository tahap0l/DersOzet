# Ders Özetim: yapılacaklar

Kurallar: mevcut mimari, tasarım dili ve kullanıcı verisi korunur. Sahte veri, çalışmayan düğme ve yer tutucu yok.
Her aşama test edilir, sonra sıradakine geçilir. `[x]` bitti ve test edildi · `[~]` sürüyor · `[ ]` sırada.

## Devam özeti
- Yayında: 3.19.1, veritabanı `0022` dahil (22 Aralık 2026).
- Aşama 0–7 bitti, bütün testler geçti, yayımlandı. Veritabanı dosyaları `0020` ve `0021` canlıda (22 Aralık 2026).
- Laboratuvar: `lab.js` (çerçeve, liste), `lab3d.js` (3B), `deney.js` (tahmin, görev, XP, deney defteri, odada ortak deney), `lab-tahmin.js` (sorular), `kur.js` (kurmalı deneylerin araçları), `sims-devre/-optik/-alan/-cekim/-fonk/-3b-vucut.js`. Kayıtlar `DB.d.dny`'de; soru konusu–deney eşlemesi `soru.js` `TS_LAB`.
- Sosyal: `sosyal.js` (arkadaşlar, durum, eşleştirme, duyuru, özellik anahtarları `SOS`), `sinif.js` (forum, hocaya soru, hedef), `sinav.js` (canlı sınav), `tahta.js` (ortak tahta), `yonetim.js` (yönetici paneli, `admin.js` yükler). Sunucu tarafı `supabase/migrations/0021_sosyal.sql`; çalıştırılmadan bu bölümler gizli kalır, uygulama eskisi gibi çalışır.
- Çalışma ekranı: `calisma.js` (bölmeler), `kalem.js` (ortak kalem), `pdfoku.js`, `sure.js` (sayaçlar). Çalışma günlüğü `DB.d.log`, his `DB.d.konf`, soru süreleri `DB.d.qt`, deneme süreleri `DB.d.exT`.
- Kebelek: `koc.js` (alışkanlık, yeniden planlama, hafta), `ses.js` (sesli konuşma), `gezen.js` (yüzen maskot).
- Analiz: `hedef.js` + `data/bolumler.json` (ÖSYM 2026 tabanları; üreten `tools/bolumler.js`), `analiz.js` (takvim, konu haritası, nedenler, süre), `belge.js` + `vendor/ocr` (sonuç belgesi okuma), `grafik.js`.
- Arayüz: `ana.js` (Bugün sayfasının sağ sütunu, soru kartı), `tema.js` (tema tasarımı), `menu.js` `navDar` (dar menü).
- 3.19 eklenenler: `konu.js` (`KNU`: görev metninden ders, konu, video numarası; öğrenilen düzeltmeler `DB.d.kno`), `kamp.js` (`KMP`: oynatma listesi ve kamp takibi, `DB.d.kamp`, listeler `do-liste-<id>`), `kayit.js` (`KYD`: unutulan sayaç, çakışan kayıt, `#/kayit`), `kitap.js` + `barkod.js` (`KTP`, `DB.d.ktp`, `#/kitap/<id>`), `deneme.js` (`DNM`: optik form `optKur`, `CAL_T.optik` bölmesi, `#/deneme`, anahtar kontrolü `dnmAnahtar`, `DB.d.dnm`) + `anahtar.js` (`ANH`: anahtar okuma, PDF'te soru yerleri), `koc.js` `kcTasma/kcDagit` (kapasite `profile.kap`), `yt.js` `?list= ?pq= &l=`, `anlat.js` (`ANL`: Kebelek öğretmen modu, `#/anlat`, `#/sozlu`, `DB.d.anl`) + `anlat-bilgi.js` (özeti olmayan konuların bilgileri; `# Ders|Konu`, `Ad: açıklama`, `? soru | cevap | yanlışlar`), `agac.js` + `agac-veri.js` (`AGC`: ön koşullu konu ağacı, `#/ilerleme/agac/<konu>`; ayrı kayıt yok, durum `topicsDone` ve `test.t`'den). `odam.js` (`ODM`, `#/odam`: XP ile döşenen oda, `DB.d.oda` = { a: alınanlar, s: seçimler, i: ışık, ses }) + `oda-ciz.js` (90 eşyanın çizimi, sayfa açılınca iner), `ortam.js` (`ORTAM`: ortam sesi çaları ve karıştırıcısı, `#/odam/ses`) + `ortam-uret.js` (13 sesi cihazda üretir; işçi olarak da çalışır). `aktar.js` (`AKT`, `AKC`: iki cihaz arası şifreli aktarım, canlı çizim, `aktBtn(seçici, tür)` her fotoğraf kutusuna "Telefonla çek" düğmesi koyar), `qr.js` (`QRK.svg(metin)`, gerektiğinde iner). `sdeneme.js` (`SD`: sınıf denemesi, `#/sdeneme/<id>`; kâğıt `DB.d.dnm` kaydıdır, `x.sd` deneme numarası, `x.sq` sunucudaki sürümü; bu cihaza özel durum `dersozetim.sd` `sdC`; eşitlemede işaret kaybını `sdKoru` önler) + `sdeneme-hoca.js` (`SDH`: hocanın formu, canlı tablo, sınıf ekranı, rapor, PDF ve Excel; hoca açınca iner). Sunucu tarafı `0022_sinif_denemesi.sql` (`ce_*` işlevleri, `app_config` v 22); çalıştırılmadan bu bölüm görünmez.
- Evrim: `canli.js` (bütün maskot çizimleri), `evrim.js` (XP, seviye, evrim sahnesi, `#/kebelek`). XP ayrı tutulmaz, kayıtlı çalışmadan hesaplanır; seçimler `DB.d.evr`.

## 3.19.1 (yayında)
- [x] Eski kopyası kalan tarayıcıda, ekrana dokunulduysa eski sürüm (3.16, "Mürek") açık kalıyordu: yeni sürüm inince kendiliğinden geçiyor
- [x] Yeni sürüm hazır haberi ve "Yenile"; oda, sınav, açık pencere, çalan ses bölünmez (`yeniBolunur`)
- [x] Yayın anında karışan dosyalar: `sw.js` dosya özetiyle bakar (`tools/sw-ozet.js`), kopan bağlantıda yeniden dener
- [x] Satranç adresindeki eski ad
- [x] Yayımla
- [ ] Telefon bildirimindeki eski ad: `push` fonksiyonu Supabase'de yenilenecek (elle)

## 3.19.0 (yayında)
Kural: var olan sistem ve kayıtlar korunur, yalnız eksik tamamlanır. Her aşama test edilip işaretlenir.

### A. Düzeltmeler
- [x] Ders, konu ve video sınıflandırması (elektron dizilimi ≠ elektrostatik)
- [x] Görevdeki birden çok video numarası (1-2-3, 5. ve 6.) ve seri eşleştirme
- [x] Açık unutulan sayaç ve çakışan çalışma kaydı: bul, düzeltme öner
- [x] Günlük kapasiteyi aşan görevler: yeniden dağıtım öner
- [x] "Diğer"deki görevlerin dersini bulma
- [x] Yayındaki 3.18.0 hatası: Denemeler sayfasında ders adları daire içine giriyordu (`es-s`, `yn-d` sınıf adı çakışması)
- [x] Yayındaki hata (3.16.0'dan beri): odada "Şikâyet et" hiçbir şey yapmıyordu (`reportSheet` adı iki dosyada vardı; odadaki artık `odaSikayet`)
- [x] Yayındaki açık: sınıfın haftalık hedef toplamları, sınıf numarasını bilen üye olmayan birine görünüyordu (`goal_list`, `0022` ile kapanır)
- [x] Küçük renkli yazılar açık temada soluktu (etiketler, değişim rozetleri, bitmiş görevin videosu); renkler `--ok-t`, `--danger-t`, `--gold`

### B. Yeni özellikler
- [x] 1. YouTube oynatma listesi ve kamp ilerleme takibi
- [x] 2. Kitap takibi (barkod, sayfa, test, soru)
- [x] 3. PDF deneme, dijital optik, cevap anahtarı okuma, otomatik analiz
- [x] 4. Kebelek öğretmen modu: anlatımı değerlendirme, sözlü sınav
- [x] 5. Ön koşullu konu ağacı
- [x] 6. XP ile döşenen sanal çalışma odası, ortam sesleri
- [x] 7. QR ile cihazlar arası soru, fotoğraf, canlı çizim
- [x] 8. Sınıfça eş zamanlı YKS denemesi, öğretmen raporu

### C. Yayın
- [x] Sürüm, eski telefon kopyası, bütün testler (3.18'den güncelleme, eski cihazla aynı hesap ve 0022 çalışmadan önceki hâl de denendi)
- [x] Yayımla
- [x] Veritabanı dosyası `0022` (elle; dışarıdan kontrol edildi)

---

# 3.18.0 (bitti)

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
- [x] Veritabanı dosyaları (elle, bu sırayla): `0020_quiz_tekrar_yok.sql`, `0021_sosyal.sql`
- [x] Tanıtım sayfasına arkadaşlar, forum ve mini sınav
