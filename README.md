# Ders Özetim

YKS ve YDS'ye hazırlanan öğrenciler ve dershaneler için ücretsiz, açık kaynaklı bir çalışma uygulaması. Haftalık program, 1.800'den fazla soru, deneme analizi, 3B deneyler, konu özetleri, ortak ders odaları, odak sayacı ve maskot Kebelek tek yerde. Telefonda ve tablette tarayıcıdan açılır, ana ekrana uygulama olarak eklenir; internetsiz de çalışır, bağlanınca eşitlenir.

**Site:** https://tahap0l.github.io/DersOzet/ · **Uygulama:** https://tahap0l.github.io/DersOzet/app/

Geliştiren: **Esat Taha Polat** ([@tahap0l](https://github.com/tahap0l))

## Neler var

- **Hesap:** E-posta ve şifreyle giriş (Google isteğe bağlı açılır). Program ve işaretler her cihazda aynı. **Hesapsız dene** ile uygulama hesap açmadan da kullanılır; veriler cihazda kalır, sonra hesap açılınca o hesaba eklenir.
- **Bugün:** YKS'ye kalan gün ve ÖSYM takvimi (başvuru, sınav, sonuç), günlük seri, bugünkü görevler, günün 5 sorusu ve o günün konularını hatırlatan, konulardan soru soran maskot **Kebelek**.
- **Menü ve arama:** Telefonda altta 4 sayfa ve bütün sayfaları gösteren Menü; alt çubuktaki sayfalar değiştirilebilir. Bilgisayarda gruplu yan menü. Arama (bilgisayarda Ctrl K) sayfaları, konuları, deneyleri ve ayarları bulur.
- **Soru çöz:** TYT, AYT ve YDT'de 240'tan fazla konu. Elle yazılmış sorular, bilgi tablolarından üretilen sorular (yanlış şıkların da ne olduğu yazar) ve her seferinde sayıları değişen 167 soru türü. Günün 5 sorusu, konu testi, karışık test ve yanlışlar; yanlış yapılan soru doğru çözülene kadar geri gelir, çözülen soru hemen tekrar çıkmaz. Kebelek'e anlattırma, yanlış defterine ekleme ve arkadaşa gönderme var. İnternetsiz çalışır.
- **Hoca ya da öğrenci:** İlk açılışta seçilir. Hocaya sınıf ve alan sorulmaz; adının yanında branşı yazar. Hocanın Bugün sayfasında dershaneleri, sınıfların bu haftaki ilerlemesi ve derste kullanacağı araçlar (laboratuvar, konu özetleri, ders odaları) bulunur. Dershane kuran ya da hoca koduyla katılan hesap kendiliğinden hoca olur; kurucu dershane sayfasından herhangi bir üyeyi hoca ya da (bir sınıfta) öğrenci yapabilir. Yanlışlıkla hoca koduyla katılan öğrenci, sınıf kodunu yazarak kendisi de düzeltebilir.
- **Dershane:** Hoca dershaneyi ve sınıfları kurar, sınıf kodunu öğrencilere verir, Excel programını ya da kendi yazdığı haftayı sınıfa veya tek öğrenciye gönderir ve ilerlemeyi görür. Herkese ayrı program için: öğrenci adlarıyla kaydedilmiş birden çok Excel dosyası, öğrenci başına bir sayfa ya da öğrenci başına bir satır olan tek sayfa birlikte yüklenir; hangi programın kime gideceği adlardan bulunur. Öğrencinin menüsünden de gün gün "Program yaz" ya da "Son programdan başla" ile tek öğrenciye program gönderilir. Program öğrencinin uygulamasına kendiliğinden düşer.
- **Sınıf:** Sınıf sayfasında forum ve duyurular, fotoğraflı "Hocana sor" (istenirse yalnız hocalar görür), haftalık sınıf hedefleri ve aynı anda çözülen canlı mini sınavlar (hoca bankadan seçer ya da kendi yazar; sonuç, sıralama ve soru soru başarı).
- **Sınıf denemesi:** Hoca bir ya da birkaç sınıfa TYT, AYT, YDT ya da kendi kurduğu denemeyi açar. Herkes aynı anda kâğıttan çözer, telefonundaki optiğe işaretler; süre sunucudan gelir, internet kesilirse işaretler cihazda bekler. Hoca canlı tabloyu izler ve sınıf ekranını tahtaya yansıtır. Bitince sınıf, öğrenci, soru ve konu raporu, anahtarı hatalı olabilecek soruların uyarısı, Excel dosyası ve PDF karneler çıkar. Anahtar ve sonuçlar, hoca açana kadar öğrencinin cihazına gelmez.
- **Arkadaşlar:** Kodla ya da bağlantıyla arkadaş ekleme, isteğe bağlı "şu an çalışıyor" durumu, odaya çağırma. **Çalışma arkadaşı bul:** aynı anda çalışmak isteyen bir öğrenciyle ortak sayaç; yazışma yoktur, yalnız hazır cümleler vardır. Engelleme ve şikâyet her yerde.
- **Odalar:** Dershane ya da kodla girilen arkadaş odalarında ortak odak sayacı, sohbet, ortak canlı çizim tahtası, **ortak deney** (odadaki herkes aynı deneyi aynı anda kullanır, tahminlerini karşılaştırır; tahta ve deney tek düğmeyle büyür), tepkiler, isteğe bağlı ses ve görüntü (WebRTC). Şikâyet, sessize alma ve odadan çıkarma var. Odadan başka sayfaya geçince bağlantı kopmaz; üstteki şeritten mikrofonu açıp kapatabilir, odaya dönebilir ya da çıkabilirsin.
- **Program:** Koçunun gönderdiği Excel programını yükle (birden fazla hafta aynı anda), görevlerini kendin yaz ya da düzenle. Görevin dersi ve konusu yazısından bulunur ("elektron dizilimi" Modern Atom Teorisi'ne gider); yanlışsa düzeltirsin, benzer görevlerde bir daha sormaz. Günlük çalışma süreni aşan günler için görevleri yeniden dağıtmayı önerir.
- **Kişiye özel program:** Derslerdeki seviyeni, hafta içi ve hafta sonu boş zamanını, dershane günlerini ve deneme sayısını seç. Yanlış defterin ve son haftalarda bitirdiğin konular da hesaba katılır; yapay zekâ programı neden böyle kurduğunu da anlatır. Yapay zekâsız Hızlı plan da aynı bilgileri kullanır.
- **Konu videoları:** Program hazırlanınca her konuya YouTube'dan yeni ve çok izlenen bir konu anlatımı eklenir (Shorts ve çok eski videolar elenir). Profil > YouTube hocaların'dan her ders için en fazla 3 kanal seçersen önce onların videoları gelir. Görevdeki "YouTube'da izle" düğmesi videoyu doğrudan açar, "Diğer videolar" o dersin ve konunun birkaç videosunu listeler (seçilen göreve kaydedilir); dershaneden gelen izleme görevlerinde "YouTube'da aç" videoyu bulup açar. "12-15. videolar" ya da "5. ve 6. video" gibi numaraların hepsi sırayla eşleşir. Arama API anahtarsız çalışır (`functions/api/yt.js`).
- **Kamp ve oynatma listesi:** YouTube oynatma listesinin bağlantısını yapıştır; videolar, süreleri ve kaldığın yer tek sayfada durur. Kampı programına dağıtır, izleme hızına göre kalan süreyi ve bitiş gününü gösterir; geride kalınca kalan videoları yeniden dağıtır. Programdaki kamp görevi bitince videoları da izlendi sayılır.
- **Kitap takibi:** Kitabın barkodunu okut ya da elle ekle. Kaldığın sayfa, ünite ünite test sonuçların ve süren tutulur; sonuçlar konu haritana işlenir, yanlış numaraları yanlış defterine açılır, kalan sayfa ya da testler günlere dağıtılır.
- **Deneme çöz:** Deneme PDF'ini aç, yanındaki dijital optiğe işaretle; hangi teste ve soruya ne kadar süre verdiğin kendiliğinden yazılır. Cevap anahtarı fotoğraftan, PDF'ten ya da yapıştırılan yazıdan cihazda okunur; emin olunmayan harfleri sen onaylarsın. Netin denemelerine eklenir, yanlışların PDF'ten kesilmiş resimleriyle deftere gider. PDF ve fotoğraflar cihazdan çıkmaz.
- **Soru sor:** Asistan'da Kebelek'e yazıyla ya da sorunun fotoğrafını çekerek soru sor; çözüm adım adım, yazılırken ekrana akar. "Önce ipucu ver" açıksa yalnız ilk adımı söyler, çözümü sen isteyince gösterir. Bugün sayfasındaki "Soru çöz" fotoğrafı seçtirip doğrudan çözdürür. Fotoğraflı sorunun çözümü tek dokunuşla yanlış defterine eklenir ve aralıklı tekrara girer.
- **Öğretmen modu:** Asistan'da konuyu Kebelek'e yazarak ya da konuşarak anlat; neyi doğru anlattığını, neyi atladığını ya da karıştırdığını söyler. Sözlüde soruyu sesli sorar, cevabını dinler ve puanlar; karara katılmazsan düzeltirsin. Hesap ya da internet yokken anlatımını konu özetindeki kavramlarla karşılaştırır.
- **İlerleme:** Denemeler (TYT, AYT Sayısal/EA/Sözel, YDT netleri ders ders; gelişim grafiği, öncekine göre fark, "netin son 3 denemedir düşüyor" uyarısı), konu takibi (TYT-AYT-YDT müfredatı, alana göre; programdaki görev bitince ilgili konu kendiliğinden işaretlenir) ve haftalık sıralama (aynı sınıftaki ve aynı arkadaş odasındaki öğrencilerle odak süresi; istenirse kapatılır).
- **Konu ağacı:** İlerleme > Konular > Ağaç. TYT, AYT ve YDT'nin 272 konusu ön koşullarıyla bağlıdır: hangisi oturdu, hangisi sırada, bir konudan önce neyi bilmen gerekiyor, hepsi ağaçta görünür. Zorlandığın konunun eksik ön koşulunu Kebelek de hatırlatır.
- **Satranç:** Taşların gidişini yıldız toplayarak öğreten 13 ders (tahta, kale, fil, vezir, şah, at, piyon, şah çekme, rok, geçerken alma, terfi, mat, pat), 14 "1 hamlede mat" bulmacası, Kebelek'e karşı oyun (kolay/orta/zor; ipucu, geri al ve "bu hamle taş kaybettirir" uyarısı) ve arkadaşla kodla ya da bağlantıyla online oyun (sıra sende bildirimi, beraberlik teklifi, teslim, rövanş). Kurallar chess.js 0.13 (BSD-2) ile denetlenir. Alt menüde kendi sekmesi var; dersozet.pages.dev/satranc doğrudan açar.
- **Yarış:** Her gün herkese aynı **günün sorusu** (TYT/AYT). Bir soru bir daha günün sorusu olmaz, düelloda da iki oyuncunun görmediği sorular önce gelir (`0020_quiz_tekrar_yok.sql`). Soru açılınca süre sunucuda başlar, tek hak var; doğru günler art arda gidince seri büyür. Sınıf ve oda arkadaşları, satranç ve düello rakipleriyle günlük sıralama; yanlış yapılan soru tek dokunuşla yanlış defterine eklenir; ertesi gün dünün sorusu cevabıyla görünür. **Düello:** kodla ya da bağlantıyla 5 soruluk yarış (karışık, matematik, fen, sözel); her soru 20 saniye, doğru cevap 100 puan, hıza göre 50'ye kadar ek puan. İki oyuncunun aynı anda oynaması gerekmez; skor canlı güncellenir, rövanş tek dokunuş. Sorular ve doğru cevaplar sunucuda durur, cevap verilmeden tarayıcıya gelmez. Bugün sayfasında kartı, tahap0l.github.io/DersOzet/yaris kısa adresi var.
- **Özeti sesli dinle:** Konu özetinde "Dinle" cihazın Türkçe metin okuma sesiyle özeti baştan sona okur; okunan paragraf vurgulanır, duraklat, ileri/geri ve 0,8x-1,5x hız var. Bir paragrafa dokununca oradan devam eder. İnternet ve hesap gerekmez.
- **Puan ve sıralama tahmini:** İlerleme > Puan'da TYT ve AYT/YDT netlerini (ya da tek dokunuşla son denemeni) gir; TYT, SAY, EA, SÖZ ve DİL sınav ve yerleştirme puanını, ÖSYM'nin 2026 yerleştirme puanı dağılımına göre yaklaşık başarı sıranı gör. Hedef sıralamanı yazınca kaç puan ve hangi testlerden kaç net daha gerektiğini örnek bir planla söyler. Katsayılar 2026 sonuçlarından türetilmiştir; her şey tahmin olarak gösterilir.
- **Ezber kartları:** Defter > Kartlar. Konu özetlerindeki formüller ve terimler kendiliğinden deste olur; tarih olayları ve yılları, YDT'de sık çıkan kelime ve bağlaçlar hazır gelir; kendi kartını da eklersin. Bildiğin kart 1, 3, 7, 21 gün arayla seyrekleşir, bilemediğin ertesi gün yine gelir; her desteden günde 10 yeni kart açılır. Bugün sayfası bekleyen kartları hatırlatır.
- **Mini oyunlar:** Yarış > Mini oyunlar. Türkiye haritasında ili bul ya da bölgesini bil; tarih olaylarını eskiden yeniye sırala; paragraf okuma hızını ölç ve iki soruyla anladığını kontrol et. En iyi skorlar kaydedilir.
- **Haftanı paylaş:** Haftanın odak süresi, görevleri, serisi ve son deneme neti Instagram hikâyesi boyutunda (1080×1920) görsel olur; telefonda doğrudan paylaşılır.
- **Bildirimler:** Seçilen saatte günlük hatırlatma (kalan görevler, tekrar bekleyen yanlışlar ya da seri) ve hoca yeni program gönderince haber. iPhone'da ana ekrana eklenmiş uygulamada çalışır (iOS 16.4+).
- **Hoca raporu:** Sınıf sayfasında öğrencilerin son TYT/AYT netleri ve haftalık odak süresi; öğrenciye dokununca haftalık rapor (program, odak, aktif gün, seri, denemeler), veliye WhatsApp'tan paylaşılabilir.
- **Kitaplık:** Hazır YKS konu özetleri (konu anlatımı, formüller, kavramlar, sık yapılan hatalar, çözümlü sorular). Türkçe karakter yazmadan arayabilirsin.
- **Odak:** Odak ve mola sayacı (25/5 ya da kendi sürelerin), kronometre, son 7 günün odak grafiği. Sayaç ve kronometre hesapta durur; telefonda ve bilgisayarda aynı anda akar. Açık unutulan kronometreyi ve aynı dakikaları iki kez sayan kayıtları bulur, düzeltme önerir; sen onaylamadan hiçbir kayıt değişmez.
- **Odam:** Kazandığın XP ile çalışma odanı döşe: duvar, manzara, masa, halı, evcil dost… toplam 90 eşya; harcamak seviyeni düşürmez. Raftaki kitaplar bitirdiğin konular, bitkinin boyu serindir. 13 ortam sesi (yağmur, dalga, ateş, kafe, tren…) karıştırılır ve istersen sayaçla birlikte başlar; sesler indirilmez, cihazda üretilir, internetsiz çalışır.
- **Laboratuvar:** 54 dokunmatik deney. 12'si parmakla döndürülen **3B model**: insan vücudu (yedi sistem, 55 organ ve kemik; lokmanın, havanın, kanın, idrarın ve refleksin yolu adım adım), hayvan ve bitki hücresi, DNA ve eşlenme, mitoz ve mayoz, atom ve iyonlar, molekül şekilleri, katıların iç yapısı, orbitaller, katı cisimler ve açınımları, Dünya'nın hareketleri ve mevsimler, izohipsler, akımın manyetik alanı. Öbürleri: elektrik devresi, mercekler ve aynalar, kırılma, eğik atış, dalgalar, yay ve sarkaç, basınç, kaldırma kuvveti, enerji, ısı, titrasyon, tepkime hızı, kimyasal bağlar, periyodik sistem, osmoz, çaprazlama, fotosentez, enzimler, parabol, birim çember, türev ve integral, olasılık, doğrunun denklemi, çemberde açılar, Pisagor, EBOB-EKOK… **Kendin kur:** devre atölyesi (pil, lamba, direnç, anahtar, ampermetre, voltmetre), optik masası (lazer, mercek, ayna, prizma), serbest deney alanı (cisim, eğik düzlem, yay, ip), kütle çekimi ve yörüngeler, grafik çizer (kökler, tepe noktası, kesişim, teğet, alan). Her deneyde önce tahmin edilir, sonra denenir; kurmalı deneylerde görevler vardır, tamamlanan soru ve görev XP kazandırır. Kurduğun düzeni deney defterine kaydeder ya da bağlantıyla paylaşırsın. "Tam ekran" düğmesi akıllı tahta içindir: model solda büyük, kaydırıcılar sağda. Konu özetinin başında ve Kebelek'in günlük mesajında o konunun deneyi çıkar.
- **Defter:** Not defteri (yazı ve kalemle çizim; çizgili, kareli, noktalı kâğıt; kalem basıncı, fosforlu kalem, silgi, geri al) ve yanlış defteri (sorunun fotoğrafı, ders/konu, yanlış nedeni, üstüne çözüm, 1-3-7-14-30 gün aralıklı tekrar). Hepsi hesapta; internet yokken yazılanlar bağlanınca gönderilir.
- **Cihazlar arası aktarım:** Bir cihazdaki kare kodu öbürünün kamerasıyla okut. Telefonla çektiğin fotoğraf bilgisayardaki deftere düşer, iki cihazdan aynı sayfaya çizersin, bilgisayardaki test sorusunu telefonda çözersin. İkinci cihazda hesap gerekmez; gönderilenler uçtan uca şifrelidir ve sunucuda saklanmaz.
- **Ana ekrana ekle:** iPhone, iPad, Android ve bilgisayar için cihazı tanıyan adım adım rehber; destekleyen tarayıcıda tek dokunuşla yükleme.
- **Müzik ve video:** YouTube'daki ders videosunu ya da Spotify listesini uygulamanın içinde aç; oynatıcı sayfa değişince de çalmaya devam eder. Spotify hesabını bağlayınca listelerin, arama, çalan şarkı, başlat/durdur/sonraki, ses ve cihaz seçimi uygulamadan yönetilir; bilgisayarda müzik doğrudan uygulamanın içinde çalabilir (Spotify Premium gerekir). Spotify'ın Personal seviyesi kişisel kullanım içindir ve en fazla 5 hesaba izin verir; bu yüzden hesap bağlama düğmesi yalnızca `spotify_allow` tablosundaki hesaplara görünür, liste ve şarkı açmak herkes için çalışır. Kendi kopyanda `app/js/config.js` içindeki `spotifyClientId`'yi kendi Spotify uygulamanla değiştir.
- **Çalışma ekranı:** Video, PDF, çizim defteri, Kebelek, kronometre ve deneyler yan yana, boyutu değişen bölmelerde. Kalem basıncı ve avuç içi engelleme (iPad, Apple Pencil), kendiliğinden kayıt, kaldığın yerden devam. Görevdeki "Çalışmaya başla" doğru bölmeleri açar.
- **Analiz:** Üniversite ve bölüm hedefi (ÖSYM 2026 tabanları) ve hedefe kalan net, konu başarı haritası, yıllık çalışma takvimi, yanlış nedenleri, soru başına süre. Deneme sonuç belgesinin PDF'i ya da fotoğrafı cihazda okunur (Tesseract.js).
- **Kebelek:** Alışkanlık ve verimli saat analizi, bitmeyen görevleri yeniden planlama, haftalık değerlendirme, sesli konuşma, ekranda gezen maskot. Çalıştıkça XP kazanır ve yumurtadan efsaneviye altı evreden geçer; kostüm, kanat, renk ve çerçeve seçilir, istenirse 11 maskottan (kedi, baykuş, penguen, aksolotl, ejderha…) biri onun yerine geçer. Herkes kendi renk temasını tasarlayabilir.
- **Yönetici paneli:** Özet ve grafikler, kişiler, dershaneler, odalar, şikâyetler, forum, duyurular, özellik anahtarları, soru bankası, yapay zekâ hakkı, hata kayıtları ve işlem geçmişi. Yalnızca `app_admins` tablosundaki hesaplar açabilir; her işlem `admin_log` tablosuna yazılır.
- **PDF:** Tek konuyu ya da haftanın programını konu özetleriyle birlikte A4 PDF olarak indir.
- **Profil:** Ad, alan, hedef, sınav tarihi, şehir, renk teması, dershane üyelikleri, hesabı silme.

## Yapay zekâ (API anahtarı yok)

Varsayılan olarak **Ders Özetim yapay zekâsı** kullanılır: model sitenin kendi sunucusunda, Cloudflare Workers AI üzerinde çalışır (Google Gemma 4 26B; o meşgulse yedek modeller). Öğrenci hiçbir şey indirmez, kurmaz, anahtar girmez; hesabıyla giriş yapması yeter. Fotoğraflı soru çözer. Her öğrencinin günlük 60 kullanım hakkı vardır (fotoğraflı ve adım adım çözümler 2-3 hak sayılır). Kod: `functions/api/ai.js`, kota: `supabase/migrations/0006_ai_usage.sql`, bağlantı: `wrangler.toml`.

Ayarlar > Gelişmiş seçeneklerde şunlar da var:

1. **Tarayıcının içinde (WebLLM):** Model (Qwen 3.5 ya da Gemma 4) cihazın ekran kartında çalışır; ilk seferde birkaç GB indirilir. Güçlü bilgisayarlar içindir, çoğu telefonda çalışmaz.
2. **Ollama:** Bilgisayarına ücretsiz [Ollama](https://ollama.com) kurduysan onun modellerini kullanır. Siteye izin vermek için Ollama'yı `OLLAMA_ORIGINS="https://senin-adresin" ollama serve` ile başlat.
3. **Başka bir yapay zekâ:** Uygulama hazır bir metin verir; ChatGPT, Gemini, Copilot ya da Claude'un ücretsiz sürümüne yapıştırıp yanıtı geri yapıştırırsın.

Küçük modeller hata yapabilir. Yapay zekâyla hazırlanan özetler uygulamada ayrıca belirtilir; önemli bilgileri ders kitabınla karşılaştır.

## Gizlilik

Programın ve özetlerin yalnızca senin hesabında durur. Dershanendeki hocaların adını, hedefini, gönderdikleri programdaki ilerlemeni, deneme netlerini, haftalık odak süreni ve sınıf denemelerindeki cevaplarını görür. Sınıf ve oda arkadaşların yalnızca adını ve sıralamadaki haftalık odak süreni görür (İlerleme > Sıralama'dan kapatılabilir); çalışma durumun yalnızca sen açarsan arkadaşlarına görünür. Ayrıntılar: [gizlilik politikası](https://tahap0l.github.io/DersOzet/gizlilik.html). Her tablo satır düzeyi güvenlik kurallarıyla korunur (`supabase/migrations`). Ses ve görüntü kaydedilmez; tarayıcılar arasında doğrudan gider. Hava durumu için sadece seçtiğin şehrin koordinatları [Open-Meteo](https://open-meteo.com)'ya gönderilir. Profil > Hesabımı sil ile her şey kalıcı olarak silinir.

## Sunucu (Supabase)

Hesaplar, dershaneler, odalar ve sohbet [Supabase](https://supabase.com) üzerinde çalışır (ücretsiz plan yeterli).

1. Supabase'de bir proje aç; `supabase/migrations` içindeki SQL dosyalarını sırayla çalıştır.
2. `supabase/functions/turn` fonksiyonunu yayımla. Mobil veride görüntülü bağlantı için Cloudflare Realtime'da bir TURN anahtarı oluşturup `CF_TURN_KEY_ID` ve `CF_TURN_KEY_TOKEN` gizli değerlerini ekle (isteğe bağlı).
3. Authentication > URL Configuration'da sitenin adresini ve `https://senin-adresin/**` yönlendirme adresini ekle; Google ile giriş için Google sağlayıcısını aç.
4. `app/js/config.js` içine projenin adresini ve publishable anahtarını yaz.
5. Bildirimler için: `npx web-push generate-vapid-keys` ile anahtar çifti üret; açık anahtarı `config.js`'teki `vapidPublic`'e yaz, ikisini ve rastgele bir zamanlayıcı anahtarını Vault'a koy (`0012_push_cron.sql`'in başındaki komutlar), `supabase/functions/push` fonksiyonunu JWT doğrulaması kapalı yayımla.

## Yayımlama (Cloudflare Pages)

Derleme adımı yoktur; dosyalar olduğu gibi yayımlanır.

1. Cloudflare panelinde **Workers & Pages > Create > Pages > Connect to Git** seç ve bu depoyu bağla.
2. Framework: **None**. Build command: boş bırak. Build output directory: `/`.
3. **Save and Deploy**. Her `git push` sonrasında site kendiliğinden güncellenir.

Ana adres tanıtım sitesini, `/app/` uygulamayı açar. `_headers` güvenlik ve önbellek başlıklarını, `404.html` bulunamayan sayfaları ayarlar. Yeni sürüm yayımlarken `app/sw.js` içindeki `VERSION` değerini artır ki kullanıcıların uygulaması güncellensin. YKS tarihi (2027: 19-20 Haziran) `site/site.js` ve `app/js/core.js` içindedir; ÖSYM yeni yılın takvimini açıklayınca ikisini de güncelle.

Türkiye'de bazı ağlarda pages.dev adresleri engelli olduğu için uygulama GitHub Pages'te de yayında: https://tahap0l.github.io/DersOzet/app/ (aynı `main` dalı; `.nojekyll` ile). Bu adreste yapay zekâ ve YouTube araması Supabase'deki `api` köprüsünden (supabase/functions/api) sitenin sunucusuna gider.

Eski telefonlar (iOS 11-14 Safari, Android 7 ve güncellenmemiş Chrome 51+) için uygulamanın çevrilmiş bir kopyası `app/legacy/`'dedir: JS ES2015'e çevrilir, eksik işlevler `legacy/polyfill.js`'te, CSS yedekleri (flex gap, grid, aspect-ratio, max(), color-mix…) `tools/legacy-css.js` ile `legacy/legacy.css` ve `legacy/aspect.js`'e üretilir. Uygulama dosyalarını değiştirince `sh tools/build-legacy.sh` çalıştır. Açılmayan bir cihazda `/kontrol.html` sebebini gösterir.

Uygulama bir PWA olduğu için [PWABuilder](https://www.pwabuilder.com) ile Microsoft Store ve Android paketleri hazırlanabilir.

## Yerelde çalıştırma

```bash
python3 -m http.server 8080
# tanıtım sitesi: http://localhost:8080  uygulama: http://localhost:8080/app/
```

## Proje yapısı

```
index.html                 tanıtım sitesi
site/                      sitenin stili, betiği, ekran görüntüleri ve paylaşım görseli
404.html, robots.txt, _headers
app/index.html             uygulama
app/css/app.css            tema ve görünüm (renk temaları dahil)
app/js/config.js           sunucu adresi ve herkese açık anahtar
app/js/core.js             Excel okuma, konu eşleştirme, veri deposu, seri, hızlı plan, hava durumu
app/js/cloud.js            giriş, buluta eşitleme, dershane üyelikleri, hocanın programları
app/js/school.js           dershane paneli
app/js/rooms.js            ders odaları: ortak sayaç, sohbet, ses ve görüntü
app/js/menu.js             alt çubuk, menü, yan menü ve arama
app/js/mascot.js           maskot Kebelek
app/js/media.js            YouTube ve Spotify oynatıcı
app/js/spotify.js          Spotify hesabı bağlama ve çalma kumandası
app/js/notes.js            not defteri, yanlış defteri, kalemle çizim, aralıklı tekrar
app/js/install.js          ana ekrana ekleme rehberi
app/js/lab.js              laboratuvar: deney çerçevesi (tuval, kaydırıcılar, dokunma)
app/js/lab3d.js            3B deneylerin çerçevesi (three.js; döndürme, yaklaştırma, etiketler)
app/js/sims-*.js           deneyler: sims-3b-* üç boyutlu olanlar, sims-ek-* açılınca inenler, sims-devre, -optik, -alan, -cekim, -fonk kurmalı olanlar
app/js/deney.js            deneyde tahmin, görev, deney defteri ve odada ortak deney; kur.js kurmalı deneylerin araçları, lab-tahmin.js sorular
app/img/                   deney görselleri ve Dünya dokusu
tools/three-secim.js       three.js'in kullanılan parçalarından vendor/three.min.js'i üretir
app/js/soru.js             Soru çöz: test seçimi, ilerleme, yanlışlar
app/js/soru-uret.js        sayıları değişen soru türleri
app/js/soru-bilgi.js       bilgi tablolarından üretilen sorular
app/data/sorular.json      elle yazılmış sorular
app/js/admin.js            yönetici panelinin girişi; yonetim.js panelin kendisi (yalnız yönetici açınca iner)
app/js/calisma.js          çalışma ekranı: bölmeler, kayıt; pdfoku.js PDF okuyucu, kalem.js ortak kalem, sure.js sayaçlar
app/js/koc.js              Kebelek 2.0: alışkanlık, yeniden planlama, haftalık değerlendirme; ses.js sesli konuşma, gezen.js gezen maskot
app/js/konu.js             görev yazısından ders, konu ve video numarası bulma
app/js/kamp.js             YouTube oynatma listesi ve kamp takibi; kitap.js basılı kitaplar, barkod.js barkod okuma
app/js/kayit.js            çalışma kayıtlarının denetimi: unutulan sayaç, çakışan kayıt
app/js/deneme.js           deneme çözme, dijital optik ve analiz; anahtar.js cevap anahtarı okuma
app/js/anlat.js            öğretmen modu ve sözlü; anlat-bilgi.js özeti olmayan konuların kavramları
app/js/agac.js             ön koşullu konu ağacı; agac-veri.js konular ve bağları
app/js/odam.js             XP ile döşenen oda, oda-ciz.js çizimleri; ortam.js ortam sesleri, ortam-uret.js seslerin üretimi
app/js/aktar.js            cihazlar arası aktarım; qr.js kare kod üretici
app/js/sdeneme.js          sınıf denemesi; sdeneme-hoca.js hocanın ekranları ve raporlar
app/js/hedef.js            üniversite ve bölüm hedefi; analiz.js konu haritası, takvim ve nedenler, belge.js sonuç belgesi okuma, grafik.js grafikler
app/js/ana.js              Bugün sayfasının sağ sütunu; tema.js tema tasarımı, evrim.js seviye ve evrim, canli.js maskot çizimleri
app/js/sosyal.js           arkadaşlar, durum, eşleştirme, duyurular; sinif.js forum, soru ve hedefler, sinav.js canlı sınav, tahta.js ortak tahta
app/data/bolumler.json     üniversite bölümleri ve 2026 tabanları (tools/bolumler.js üretir); videolar.json konu videoları
app/vendor/ocr/            Tesseract.js ve Türkçe dil verisi (Apache-2.0), app/vendor/pdf.min.js pdf.js (Apache-2.0)
app/js/motivation.js       renk temaları, rozetler, günün sözü, hedefler
app/js/app.js              arayüz ve sayfalar
app/js/ai.js               sunucu yapay zekâsı, WebLLM, Ollama ve Claude bağlantısı, istemler
app/js/chat.js             Asistan > Soru sor (yazılı ve fotoğraflı soru)
app/js/plan.js             kişiye özel haftalık program
app/js/progress.js         İlerleme: denemeler, konu takibi, sıralama, paylaşım kartı, hoca raporu
app/js/mufredat.js         TYT-AYT-YDT konu listesi
app/js/push.js             bildirim aboneliği
app/js/chess.js            satranç: dersler, bulmacalar, Kebelek'e karşı, online oyun
app/js/chess-ai.js         Kebelek'in satranç motoru (Web Worker)
app/vendor/chess.min.js    chess.js 0.13.4 (BSD-2-Clause, Jeff Hlywa; lisansı vendor/chess-LICENSE)
app/js/quiz.js             Yarış: günün sorusu ve düello
app/js/listen.js           özeti sesli dinleme
app/js/puan.js             YKS puan ve sıralama tahmini
app/js/kart.js             ezber kartları; kart-data.js tarih olayları ve YDT kelimeleri
app/js/oyun.js             mini oyunlar: harita, sıraya diz, hızlı oku
app/data/turkiye.json      il sınırları, turkey-map-react'tan sadeleştirildi (MIT, Erdi Gökçe; lisansı data/turkiye.LICENSE.txt)
app/legacy/                eski tarayıcılar için çevrilmiş kopya (tools/build-legacy.sh üretir)
functions/api/ai.js        Cloudflare Workers AI'a giden sunucu fonksiyonu
functions/api/yt.js        YouTube'da konu videosu arayan sunucu fonksiyonu
app/js/youtube.js          görevlere video, hoca seçimi
app/js/llm-worker.js       modeli arka planda çalıştıran işçi
app/js/pdf.js              PDF oluşturma
app/data/library.json      konu özetleri kitaplığı
app/fonts/                 Bricolage Grotesque, Nunito, Atkinson Hyperlegible Next, Baloo 2, Lora, Patrick Hand (SIL OFL 1.1)
app/vendor/                supabase-js, fflate, html2canvas, jsPDF, three.js, pdf.js, Tesseract.js
supabase/                  veritabanı şeması, güvenlik kuralları, TURN ve bildirim (push) fonksiyonları
app/sw.js, app/manifest.webmanifest, app/icons/   çevrimdışı çalışma ve uygulama olarak yükleme
```

## Katkı

Yeni bir konu özeti eklemek için `app/data/library.json` içinde `summaries` ve `topics` alanlarına `ders--konu` anahtarıyla bir kayıt ekle (mevcut kayıtları örnek al) ve bir pull request aç.

Yeni soru eklemek için: `app/js/soru-bilgi.js` içindeki tablolara satır, `app/js/soru-uret.js` içine yeni bir tür ya da `app/data/sorular.json` içine mevcut kayıtlar gibi hazır soru ekle; ilk ikisinin biçimi dosyanın başında yazar.

## Lisans

Copyright (C) 2026 Esat Taha Polat

Bu proje [GNU Affero General Public License v3.0](LICENSE) ile lisanslanmıştır. Kodu kullanabilir, değiştirebilir ve paylaşabilirsin; ancak değiştirdiğin sürümü yayımlarsan ya da bir web sitesinde sunarsan kaynak kodunu aynı lisansla açman ve bu telif bildirimini koruman gerekir.

Yazı tipleri: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Nunito](https://fonts.google.com/specimen/Nunito), Atkinson Hyperlegible Next, Baloo 2, Lora ve Patrick Hand (SIL Open Font License 1.1; lisansları `app/fonts/OFL-*.txt`). Kullanılan açık kaynak kütüphaneler: [supabase-js](https://github.com/supabase/supabase-js) (MIT), [fflate](https://github.com/101arrowz/fflate) (MIT), [html2canvas](https://github.com/niklasvh/html2canvas) (MIT), [jsPDF](https://github.com/parallax/jsPDF) (MIT), [three.js](https://github.com/mrdoob/three.js) (MIT, lisansı vendor/three-LICENSE), [pdf.js](https://github.com/mozilla/pdf.js) (Apache-2.0, lisansı vendor/pdf-LICENSE), [Tesseract.js](https://github.com/naptha/tesseract.js) ve Türkçe dil verisi (Apache-2.0, lisansı vendor/ocr/LICENSE), [WebLLM](https://github.com/mlc-ai/web-llm) (Apache-2.0, yalnızca yapay zekâ açıldığında yüklenir). Mevsimler deneyindeki Dünya haritası [Natural Earth](https://www.naturalearthdata.com) verisinden çizildi (kamu malı).
