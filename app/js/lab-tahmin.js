/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * lab-tahmin.js: deneylerin tahmin soruları (deney.js gösterir, ilk deneyde iner).
 * Deney → [[soru, seçenekler, doğru seçeneğin sırası, neden, deneyde nasıl bakılır], …]; her deneyde iki soru.
 * Doğru cevap deneyde görülebilen bir şey olmalı: kişi önce tahmin eder, sonra kendi gözüyle bulur.
 */
'use strict';

const LAB_TAHMIN = {
  /* ---------- biyoloji ---------- */
  hucre: [
    ["Bitki hücresinde olup hayvan hücresinde hiç bulunmayan iki yapı hangisidir?", ["Mitokondri ve ribozom", "Hücre duvarı ve kloroplast", "Golgi ve ER", "Çekirdek ve koful"], 1, "Hücre duvarı ve kloroplast hayvan hücresinde yoktur. Koful ikisinde de vardır; bitkide az sayıda ve büyüktür.", "“Bitki hücresi”ne geç, organel listesini hayvan hücresininkiyle karşılaştır."],
    ["Hangi organelin zarı yoktur?", ["Mitokondri", "Ribozom", "Golgi cisimciği", "Lizozom"], 1, "Ribozom zarsızdır, bu yüzden bakteride de bulunur. Sentrozom da zarsızdır.", "Organellere tek tek dokun, “Zar yapısı” satırını oku."]
  ],
  dna: [
    ["Bir DNA'da adenin oranı %30 ise guanin oranı kaçtır?", ["%30", "%20", "%40", "%70"], 1, "A = T olduğu için ikisi %60 eder. Kalan %40'ı G ile C eşit paylaşır: %20.", "Adenin oranını %30 yap; sonra değiştirip guanini izle."],
    ["Guanin ve sitozin oranı artarsa iki zinciri tutan hidrojen bağı sayısı ne olur?", ["Azalır", "Değişmez", "Artar"], 2, "A ile T arasında 2, G ile C arasında 3 hidrojen bağı vardır. G–C çoğalınca toplam bağ da artar.", "Adenin oranını azalt (guanin artar), “Hidrojen bağı” satırına bak."]
  ],
  bolunme: [
    ["4 kromozomlu (2n = 4) bir hücre mayoz geçirirse oluşan hücrelerde kaçar kromozom olur?", ["8", "4", "2", "1"], 2, "Mayozda homolog kromozomlar birbirinden ayrılır, sayı yarıya iner: 2n = 4 → n = 2. Mitozda sayı değişmez.", "Mayozu seç, evre kaydırıcısını sona götür."],
    ["Mayozda kardeş kromatitler hangi evrede birbirinden ayrılır?", ["Anafaz I", "Metafaz I", "Anafaz II", "Telofaz I"], 2, "Anafaz I'de homolog kromozomlar, Anafaz II'de kardeş kromatitler ayrılır.", "Mayozda evreleri yavaş ilerlet, iki anafazı karşılaştır."]
  ],
  osmoz: [
    ["Alyuvar saf suya konursa ne olur?", ["Büzülür", "Şişip patlar", "Değişmez"], 1, "Ortam hipotonik olduğu için su hücreye girer. Hücre duvarı olmayan alyuvar patlar; buna hemoliz denir.", "Hayvan hücresinde tuz derişimini 0 yap."],
    ["Bitki hücresi saf suda neden patlamaz?", ["İçine su girmediği için", "Hücre duvarı dayandığı için", "Kofulu olmadığı için"], 1, "Su girer ve turgor basıncı artar, ama sert hücre duvarı karşı koyar. Turgor otsu bitkileri dik tutar.", "Bitki hücresini seç, derişimi 0 yap, turgor basıncına bak."]
  ],
  caprazlama: [
    ["İkisi de Mm olan anne babanın çocuğunda çekinik fenotip (mm) olasılığı kaçtır?", ["1/2", "1/3", "1/4", "0"], 2, "Mm × Mm: MM, Mm, Mm, mm. Dört olasılıktan yalnız biri mm'dir.", "Anne ve babayı Mm yap, tabloyu oku, 100 yavru üret."],
    ["Mm × Mm çaprazında 100 yavru üretince her seferinde tam 75'e 25 mi çıkar?", ["Evet, her seferinde", "Yakın çıkar ama tam olması gerekmez", "Hayır, 50'ye 50 çıkar"], 1, "Oranlar her doğum için olasılıktır. Sayı büyüdükçe sonuç beklenen orana yaklaşır, ama tam tutması gerekmez.", "“100 yavru üret” düğmesine birkaç kez dokun."]
  ],
  fotosentez: [
    ["Işık çok, karbondioksit az. Fotosentezi hızlandırmak için hangisini artırmalı?", ["Işığı", "Karbondioksiti", "İkisi de işe yaramaz"], 1, "Hızı en az bulunan etken sınırlar (minimum yasası). Zaten bol olanı artırmak bir şey değiştirmez.", "Işığı 100, karbondioksiti 20 yap; sonra ikisini ayrı ayrı artır."],
    ["Aynı şiddette, hangi renk ışıkta fotosentez en yavaştır?", ["Mor-mavi", "Kırmızı", "Yeşil"], 2, "Klorofil yeşil ışığın çoğunu yansıtır, yaprak bu yüzden yeşil görünür. En çok mor-maviyi ve kırmızıyı soğurur.", "Işığın rengini değiştir, hızı karşılaştır."]
  ],
  enzim: [
    ["Enzimi 80 °C'ye ısıtıp yeniden 37 °C'ye soğutursan ne olur?", ["Eskisi gibi çalışır", "Çalışmaz, yapısı bozulmuştur", "Eskisinden hızlı çalışır"], 1, "Enzim proteindir. Yüksek sıcaklıkta üç boyutlu yapısı bozulur (denatürasyon) ve soğuyunca geri gelmez. Düşük sıcaklık ise yalnızca yavaşlatır.", "Sıcaklığı 80'e çıkar, sonra 37'ye indir."],
    ["Mide enzimi pepsin hangi ortamda en iyi çalışır?", ["pH 2", "pH 7", "pH 10"], 0, "Mide özsuyu kuvvetli asidiktir, pepsin bu ortama uyumludur. Her enzimin kendine özgü bir optimum pH'ı vardır.", "Pepsini seç, pH'ı değiştir, etkinliğe bak."]
  ],
  vucut: [
    ["Karaciğer vücudun daha çok hangi yanındadır?", ["Sağ yanında", "Sol yanında", "Tam ortada"], 0, "Karaciğer karnın sağ üst bölümünde, diyaframın hemen altındadır. Mide daha çok soldadır.", "Sindirim sistemini aç. Dikkat: sana bakan modelin sağı, senin solunda kalır."],
    ["Akciğer atardamarı nasıl kan taşır?", ["Oksijeni bol (temiz)", "Oksijeni az (kirli)"], 1, "Atardamar, kanı kalpten götüren damardır. Akciğer atardamarı kirli kanı akciğere götürür; temiz kan akciğer toplardamarıyla kalbe döner.", "Dolaşım sistemini aç, akciğer atardamarına dokun, rengine bak."]
  ],
  /* ---------- kimya ---------- */
  atom3d: [
    ["Sodyum atomu bir elektron verirse hangisi değişir?", ["Proton sayısı", "Hangi element olduğu", "Elektron sayısı", "Nötron sayısı"], 2, "İyon oluşurken yalnızca elektron sayısı değişir. Proton sayısı aynı kaldığı için element hâlâ sodyumdur: Na⁺.", "Atom numarası 11 iken iyon yükünü +1 yap."],
    ["Atom numarası 17 olan klor, kararlı olmak için ne yapar?", ["1 elektron alır", "7 elektron verir", "1 elektron verir", "2 elektron alır"], 0, "Katman dizilimi 2-8-7'dir. Son katmanı 8'e tamamlamak için 1 elektron alır, Cl⁻ olur.", "Atom numarasını 17 yap, yükü değiştirip “Kararlı mı?” satırına bak."]
  ],
  molekul: [
    ["CO₂'nin bağları polardır. Peki molekülün kendisi?", ["Polar", "Apolar", "İyonik"], 1, "CO₂ doğrusaldır. İki bağın etkisi zıt yönlerde olup birbirini götürür, molekül apolar olur.", "CO₂'yi seç, “Molekül polarlığı” satırını oku; H₂O ile karşılaştır."],
    ["Bağ açısı en küçük olan hangisidir?", ["CH₄", "NH₃", "H₂O", "BF₃"], 2, "Ortaklanmamış elektron çiftleri bağları iter: CH₄ 109,5°, NH₃ 107°, H₂O 104,5°. BF₃'te açı 120°'dir.", "Bağ açısını göster, dört molekülü sırayla aç."]
  ],
  kristal: [
    ["Sofra tuzu (NaCl) hangi hâlde elektriği iletmez?", ["Katıyken", "Eritilince", "Suda çözününce"], 0, "Katıda iyonlar yerinde kilitlidir. Eriyince ya da çözününce serbest kalır ve akımı taşır.", "Tuzu seç, “Elektrik iletkenliği” satırını oku."],
    ["Elmas da grafit de yalnız karbondur. Elektriği hangisi iletir?", ["Elmas", "Grafit", "İkisi de", "Hiçbiri"], 1, "Grafitte her karbon üç bağ yapar, dördüncü elektronu serbest dolaşır. Elmasta dört elektronun hepsi bağdadır.", "İki yapıyı sırayla aç, iletkenlik satırını karşılaştır."]
  ],
  orbital: [
    ["n = 1 katmanında p orbitali olur mu?", ["Olur, 3 tane", "Olur, 1 tane", "Olmaz"], 2, "ℓ en çok n − 1 olabilir. n = 1 için ℓ yalnız 0'dır, yani sadece 1s vardır. p orbitalleri n = 2'den başlar.", "p seçiliyken n değerini 1 yap."],
    ["Bir d alt kabuğu en çok kaç elektron alır?", ["2", "6", "10", "14"], 2, "d alt kabuğunda 5 orbital vardır, her biri 2 elektron alır: 10.", "d'yi seç, alt kabuk satırını oku."]
  ],
  ph: [
    ["Kuvvetli asit HCl, kuvvetli baz NaOH ile tam nötrleşince pH kaç olur?", ["1", "5", "7", "9"], 2, "Eşdeğerlik noktasında H⁺ ile OH⁻ tam eşleşir, geriye nötr tuz çözeltisi kalır: 25 °C'de pH = 7.", "HCl'yi seç, eşdeğerlik noktası olan 50 mL'ye kadar baz ekle."],
    ["Zayıf asit CH₃COOH, NaOH ile eşdeğerlik noktasına gelince pH nasıl olur?", ["7'den küçük", "Tam 7", "7'den büyük"], 2, "Oluşan asetat iyonu suyla tepkimeye girip OH⁻ üretir (hidroliz). Çözelti hafif bazik olur, fenolftalein bu yüzden uygundur.", "Asidi değiştir, eşdeğerlik noktasında pH'ı oku."]
  ],
  hiz: [
    ["Katalizör eklersen ne olur?", ["Hızlanır, sonunda daha çok ürün oluşur", "Hızlanır, sonundaki ürün miktarı aynı kalır", "Hız aynı kalır, ürün artar"], 1, "Katalizör eşik enerjisi daha düşük bir yol açar. Oluşabilecek ürünü ise başlangıçtaki tanecikler belirler.", "Katalizörsüz ve katalizörlü başlat; hıza ve üst sınıra bak."],
    ["Sıcaklık artınca tepkime neden hızlanır?", ["Eşik enerjisi düşer", "Etkin çarpışmalar artar", "Tanecik sayısı artar"], 1, "Sıcaklık eşik enerjisini değiştirmez. Daha çok tanecik eşiği aşacak enerjiye ulaşır, çarpışmalar da sıklaşır.", "300 K ve 500 K'de başlat, “Etkin çarpışma” oranını karşılaştır."]
  ],
  haller: [
    ["Su kaynayıp gaz olunca tanecikler ne yapar?", ["Büyür", "Birbirinden uzaklaşır", "Sayıca artar"], 1, "Taneciklerin büyüklüğü ve sayısı değişmez. Aralarındaki boşluk çok artar, birbirinden bağımsız uçarlar.", "Sıcaklığı 100 °C'nin üstüne çıkar, taneciklere bak."],
    ["Belirli hacmi olan ama belirli şekli olmayan hâl hangisidir?", ["Katı", "Sıvı", "Gaz"], 1, "Sıvı tanecikleri birbirinin üstünden kayar, kabın şeklini alır. Aralarındaki uzaklık pek değişmediği için hacmi bellidir.", "Üç hâlde “Belirli şekli” ve “Belirli hacmi” satırlarını karşılaştır."]
  ],
  iyonik: [
    ["Magnezyum ile klorun bileşiği neden MgCl₂'dir?", ["Mg 2 elektron verir, her Cl 1 elektron alır", "Cl 2 elektron verir, Mg alır", "Elektronları ortaklaşa kullanırlar"], 0, "Verilen ve alınan elektron sayısı eşit olmalıdır: bir Mg²⁺ için iki Cl⁻ gerekir.", "MgCl₂'yi seçip oynat, elektronları say."],
    ["İyonik bağ oluşurken metal atomu ne olur?", ["Elektron alır, anyon olur", "Elektron verir, katyon olur", "Hiç değişmez"], 1, "Metaller son katmanındaki elektronları verip artı yüklü iyona, yani katyona dönüşür.", "NaCl'yi oynat, sodyumun yüküne bak."]
  ],
  kovalent: [
    ["HCl'de ortak elektronlar hangi atoma daha yakındır?", ["Hidrojene", "Klora", "Tam ortadadır"], 1, "Klorun elektronegatifliği hidrojeninkinden büyüktür, bağ polar kovalenttir. Cl₂'de ise tam ortadadır.", "HCl ile Cl₂'yi karşılaştır, elektronegatifliklere bak."],
    ["Bağları polar olduğu hâlde kendisi apolar olan hangisidir?", ["H₂O", "NH₃", "CO₂", "H₂"], 2, "CO₂ doğrusal ve simetriktir, bağların etkisi birbirini götürür. H₂'nin ise bağı da apolardır.", "Dördünde “Bağ türü” ve “Molekül” satırlarını oku."]
  ],
  periyodik: [
    ["Aynı periyotta soldan sağa gidildikçe atom yarıçapı ne olur?", ["Artar", "Azalır", "Değişmez"], 1, "Katman sayısı aynı kalır, proton sayısı artar. Çekirdek elektronları daha güçlü çeker, atom küçülür.", "“Atom yarıçapı” eğilimini aç, 3. periyotta soldan sağa dokun."],
    ["1. iyonlaşma enerjisi en büyük olan hangisidir?", ["Na", "K", "Cl", "Ne"], 3, "Soy gazların son katmanı doludur, elektron koparmak çok zordur. En küçüğü ise K'nindir.", "“İyonlaşma enerjisi” eğilimini aç, dört elemente dokun."]
  ],
  zayif: [
    ["Su, HCl ve CH₄ içinde kaynama noktası en yüksek olan hangisidir?", ["Su", "HCl", "CH₄"], 0, "Su molekülleri arasında hidrojen bağı vardır. Etkileşim güçlendikçe molekülleri ayırmak zorlaşır, kaynama noktası yükselir.", "Üç maddenin kaynama noktasını karşılaştır."],
    ["HCl molekülleri arasında hidrojen bağı olur mu?", ["Olur, çünkü H içerir", "Olmaz, çünkü H; F, O ya da N'ye bağlı değil", "Olmaz, çünkü HCl apolar"], 1, "Hidrojen bağı için H atomunun F, O ya da N'ye bağlı olması gerekir. HCl polardır, molekülleri dipol–dipol etkileşimi yapar.", "HCl'yi seç, “Baskın etkileşim” satırını oku."]
  ],
  /* ---------- fizik ---------- */
  kaldirma: [
    ["Suda yüzen bir cismi cıvaya koyarsan batan kısmı ne olur?", ["Artar", "Azalır", "Değişmez"], 1, "Yüzen cisimde batan hacim oranı d(cisim) / d(sıvı) kadardır. Cıva çok yoğundur, az bir kısmın batması yeter.", "Sıvıyı cıva yap, batan hacme bak."],
    ["Suda batan bir cismin yoğunluğu aynı kalsın, hacmini büyütelim. Yüzer mi?", ["Yüzer", "Yine batar", "Askıda kalır"], 1, "Yüzme hacme değil yoğunluğa bağlıdır. Hacim büyüyünce ağırlık da aynı oranda artar.", "Yoğunluğu 2 yap, hacmi artır, yeniden bırak."]
  ],
  sivi: [
    ["Sıvı yüksekliği aynıyken kabın üstü genişlerse tabandaki basınç ne olur?", ["Artar", "Azalır", "Değişmez"], 2, "P = h·d·g: basınç yalnız derinliğe ve sıvının yoğunluğuna bağlıdır. Kabın şekli ve sıvının miktarı etkilemez.", "Kabın şeklini değiştir, tabandaki basıncı oku."],
    ["Kabın yanındaki üç delikten su en hızlı hangisinden çıkar?", ["En üsttekinden", "Ortadakinden", "En alttakinden"], 2, "Derinlik arttıkça basınç artar, su daha hızlı fışkırır.", "Yan delikleri aç, hız yazılarını karşılaştır."]
  ],
  kati: [
    ["Tuğlayı en dar yüzüne çevirirsen yere yaptığı basınç ne olur?", ["Artar", "Azalır", "Değişmez"], 0, "Ağırlık aynı kalır, temas yüzeyi küçülür: P = G / A büyür.", "Tuğlanın üstüne konduğu yüzeyi değiştir."],
    ["Üstüne aynı tuğladan bir tane daha koyarsan basınç ne olur?", ["Değişmez", "2 katına çıkar", "4 katına çıkar"], 1, "Ağırlık 2 katına çıkar, temas yüzeyi değişmez.", "Üst üste tuğla sayısını 2 yap."]
  ],
  gaz: [
    ["Sıcaklık sabitken gazın hacmini yarıya indirirsen basınç ne olur?", ["Yarıya iner", "Değişmez", "2 katına çıkar", "4 katına çıkar"], 2, "Sabit sıcaklıkta P·V değişmez. Tanecikler kabın yüzeyine iki kat sık çarpar.", "Hacmi 40 L'den 20 L'ye indir."],
    ["Kapalı kapta sıcaklık 300 K'den 600 K'e çıkarsa basınç ne olur?", ["Değişmez", "2 katına çıkar", "4 katına çıkar"], 1, "Hacim sabitken basınç mutlak sıcaklıkla doğru orantılıdır. Hesabı Celsius ile yaparsan yanılırsın.", "Hacme dokunma, sıcaklığı 600 K yap."]
  ],
  enerji: [
    ["Sürtünme yokken kütleyi 5 katına çıkarırsan en alttaki hız ne olur?", ["Artar", "Azalır", "Değişmez"], 2, "m·g·h = ½·m·v²: kütle iki tarafta da vardır, sadeleşir. Hız yalnız yüksekliğe bağlıdır; enerjiler ise 5 katına çıkar.", "Kütleyi 1 ve 5 kg yapıp bırak, en alttaki hıza bak."],
    ["Sürtünme varken azalan mekanik enerjiye ne olur?", ["Yok olur", "Isıya dönüşür", "Potansiyel enerjiye dönüşür"], 1, "Enerji yok olmaz. Sürtünmenin yaptığı iş ısıya dönüşür, toplam aynı kalır.", "Sürtünmeyi artır; “Isıya dönüşen” ve “Toplam” satırlarını izle."]
  ],
  isi: [
    ["Eşit kütlede 90 °C bakır ile 20 °C su temas ederse denge sıcaklığı hangisine yakın olur?", ["Bakırın 90 °C'sine", "Tam ortaya, 55 °C'ye", "Suyun 20 °C'sine"], 2, "Suyun öz ısısı bakırınkinin yaklaşık 11 katıdır, bu yüzden sıcaklığı zor değişir. Denge 26 °C dolayında kurulur.", "Kütleleri eşit yap, temas ettir, denge sıcaklığını oku."],
    ["Sıcak cismin verdiği ısı ile soğuk cismin aldığı ısı nasıldır?", ["Verilen daha büyüktür", "Alınan daha büyüktür", "Eşittir"], 2, "Dışarıyla ısı alışverişi yoksa verilen ısı alınana eşittir. Sıcaklık değişimlerinin eşit olması gerekmez.", "Temas ettir, iki ısı satırını karşılaştır."]
  ],
  yogunluk: [
    ["Alüminyum parçasının hacmini 2 katına çıkarırsan yoğunluğu ne olur?", ["2 katına çıkar", "Yarıya iner", "Değişmez"], 2, "Kütle de 2 katına çıkar, m / V aynı kalır. Yoğunluk miktara bağlı değildir.", "Hacmi 40'tan 80 cm³'e çıkar."],
    ["Kütle-hacim grafiğinde çizgisi en dik olan madde hangisidir?", ["Yoğunluğu en büyük olan", "Yoğunluğu en küçük olan", "Hacmi en büyük olan"], 0, "Grafiğin eğimi m / V'dir, yani yoğunluğun kendisidir.", "Maddeleri değiştir, çizgilerin dikliğini karşılaştır."]
  ],
  devre: [
    ["Seri bağlı 4 Ω ve 8 Ω lambalardan hangisi daha parlak yanar?", ["4 Ω olan", "8 Ω olan", "Eşit yanarlar"], 1, "Seride akım aynıdır, P = i²·R büyük dirençte büyüktür. Paralelde ise P = V²/R olduğundan küçük dirençli olan parlaktır.", "Seri bağla, parlaklığa bak; sonra paralele geç."],
    ["Paralel bağlı iki lambadan birini sökersen öbürü ne olur?", ["Söner", "Aynı parlaklıkta yanar", "Daha parlak yanar", "Daha sönük yanar"], 1, "Kalan lambanın uçlarındaki gerilim hâlâ pilin gerilimidir, gücü değişmez. Ana kol akımı ise azalır.", "Paralele geç, “2. lambayı sök” kutusunu işaretle."]
  ],
  optik: [
    ["Cisim, çukur ayna ile odağı arasındayken görüntü nasıldır?", ["Gerçek, ters, büyük", "Sanal, düz, büyük", "Sanal, düz, küçük", "Gerçek, ters, küçük"], 1, "Yansıyan ışınlar birbirinden ayrılır, uzantıları aynanın arkasında kesişir. Makyaj aynası böyle kullanılır.", "Çukur aynayı seç, cismi odaktan içeri sürükle."],
    ["Kalın kenarlı mercekte cismi merceğe yaklaştırırsan görüntü ne olur?", ["Ters döner", "Büyür ama cisimden küçük kalır", "Cisimden büyük olur"], 1, "Kalın kenarlı mercekte görüntü her zaman sanal, düz ve cisimden küçüktür. Yaklaştıkça büyür ama cismin boyuna ulaşamaz.", "Kalın kenarlı merceği seç, cismi uzaktan yakına sürükle."]
  ],
  kirilma: [
    ["Işık havadan suya eğik geçerken ne yapar?", ["Normale yaklaşır", "Normalden uzaklaşır", "Doğrultusunu değiştirmez"], 0, "Su daha kırıcıdır, ışık yavaşlar ve normale yaklaşır: kırılma açısı gelme açısından küçüktür.", "Havadan suya gönder, iki açıyı karşılaştır."],
    ["Tam yansıma hangi geçişte olabilir?", ["Havadan cama", "Sudan havaya", "Havadan suya", "Sudan cama"], 1, "Işık çok kırıcıdan az kırıcıya geçmeli ve gelme açısı sınır açısını (su–hava için yaklaşık 49°) aşmalıdır.", "Dört geçişi de dene, gelme açısını 80° yap."]
  ],
  atis: [
    ["Yerden 20 m/s ile atılan top hangi açıda en uzağa gider?", ["30°", "45°", "60°", "90°"], 1, "Menzil v²·sin 2θ / g'dir. sin 2θ en büyük değerini 2θ = 90° iken alır, yani θ = 45°'de (hava direnci yokken, yerden atışta).", "Üç açıyla da at, izleri karşılaştır."],
    ["Aynı hızla 30° ve 60° ile atılan toplardan hangisi daha uzağa gider?", ["30° olan", "60° olan", "Eşit uzağa giderler"], 2, "Toplamı 90° olan açıların menzili eşittir. 60° ile atılan daha yükseğe çıkar ve havada daha uzun kalır.", "Atıldığı yükseklik 0 iken ikisini art arda at, menzile bak."]
  ],
  dalga: [
    ["Aynı ortamda frekansı 2 katına çıkarırsan dalga boyu ne olur?", ["2 katına çıkar", "Yarıya iner", "Değişmez"], 1, "Hızı ortam belirler. v = λ·f sabit kalınca frekans artarsa dalga boyu aynı oranda azalır.", "Yayılma hızına dokunma, frekansı 1 Hz'ten 2 Hz'e çıkar."],
    ["Dalga daha hızlı yayıldığı bir ortama geçerse hangisi değişmez?", ["Dalga boyu", "Frekans", "Hız"], 1, "Frekansı kaynak belirler. Hız artınca dalga boyu da aynı oranda artar.", "Yayılma hızını artır; dalga boyuna ve periyoda bak."]
  ],
  harmonik: [
    ["Basit sarkaçta kütleyi 4 katına çıkarırsan periyot ne olur?", ["2 katına çıkar", "4 katına çıkar", "Yarıya iner", "Değişmez"], 3, "T = 2π√(L/g): sarkacın periyodu yalnız ipin boyuna ve yer çekimi ivmesine bağlıdır.", "Basit sarkacı seç, kütleyi 1 kg'den 4 kg'ye çıkar."],
    ["Yaya asılı kütleyi 4 katına çıkarırsan periyot ne olur?", ["Değişmez", "2 katına çıkar", "4 katına çıkar", "Yarıya iner"], 1, "T = 2π√(m/k): kütle 4 katına çıkınca karekökü 2 katına çıkar.", "Yaylı kütleyi seç, kütleyi 1 kg'den 4 kg'ye çıkar."]
  ],
  manyetik: [
    ["Düz telden uzaklığı 2 katına çıkarırsan manyetik alan ne olur?", ["Aynı kalır", "Yarıya iner", "Dörtte birine iner", "2 katına çıkar"], 1, "B = K·2i / d: düz telin alanı uzaklıkla ters orantılıdır.", "Düz teli seç, uzaklığı 4'ten 8'e çıkar."],
    ["Akımı ters çevirirsen, büyüklüğünü değiştirmeden, alan ne olur?", ["Yok olur", "Büyüklüğü değişir", "Yalnız yönü ters döner"], 2, "Sağ el kuralında başparmak ters dönünce parmaklar da öbür yöne kıvrılır. Büyüklüğü akımın şiddeti belirler.", "Akımı 5 A'den −5 A'e getir."]
  ],
  /* ---------- matematik ---------- */
  parabol: [
    ["a eksi olursa parabolün tepe noktası neyi gösterir?", ["En küçük değeri", "En büyük değeri", "Kökü"], 1, "a < 0 iken kollar aşağı bakar, tepe noktası grafiğin en yüksek yeridir.", "a'yı eksi yap, son satırları oku."],
    ["Yalnız c'yi artırırsan parabol ne yapar?", ["Sağa kayar", "Yukarı kayar", "Daralır", "Sola kayar"], 1, "c her noktanın y değerine eklenir. Biçim değişmez, grafik yukarı kayar; y eksenini hep c'de keser.", "a ve b'ye dokunma, c'yi değiştir."]
  ],
  birim: [
    ["Açı 90°'den 180°'ye giderken kosinüs ne olur?", ["0'dan −1'e iner", "1'den 0'a iner", "0'dan 1'e çıkar"], 0, "Kosinüs, noktanın x koordinatıdır. 2. bölgede nokta sola gider, x eksi olur ve −1'e ulaşır.", "Noktayı 2. bölgede gezdir, kosinüsü izle."],
    ["sin 30° ile sin 150° arasında nasıl bir ilişki var?", ["sin 30° büyüktür", "sin 150° büyüktür", "Eşittir"], 2, "İki nokta y eksenine göre simetriktir, y koordinatları aynıdır: sin(180° − x) = sin x.", "Önce 30°'ye, sonra 150°'ye dokun."]
  ],
  turev: [
    ["Δx küçüldükçe kesen doğrunun eğimi neye yaklaşır?", ["Sıfıra", "Teğetin eğimine", "Sonsuza"], 1, "Türevin tanımı budur: Δx sıfıra giderken kesenin eğiminin yaklaştığı değer teğetin eğimidir.", "Δx'i 1,2'den 0,01'e indir, iki eğimi karşılaştır."],
    ["f(x) = x³ − 3x fonksiyonunun x = 1'deki türevi kaçtır?", ["−3", "0", "1", "3"], 1, "f′(x) = 3x² − 3 olduğundan f′(1) = 0'dır. Teğet yataydır, orada yerel en küçük değer vardır.", "x³ − 3x'i seç, x₀'ı 1 yap."]
  ],
  zar: [
    ["İki zarın toplamında en çok hangisi gelir?", ["2", "6", "7", "12"], 2, "36 durumun 6'sında toplam 7'dir. 2 ve 12 ise yalnız birer durumda gelir.", "İki zarın toplamını seç, 1000 kez at."],
    ["Atış sayısı arttıkça deneydeki oranlar ne yapar?", ["Kuramsal olasılığa yaklaşır", "Ondan uzaklaşır", "Hiç değişmez"], 0, "Az atışta sapma büyük olabilir. Sayı büyüdükçe deneysel olasılık kuramsal olana yaklaşır.", "Önce 10, sonra 1000 kez at; en büyük sapmaya bak."]
  ],
  mutlak: [
    ["|x − 2| < 3 eşitsizliğini sağlayan kaç tam sayı vardır?", ["3", "5", "6", "7"], 1, "−3 < x − 2 < 3, yani −1 < x < 5: 0, 1, 2, 3, 4. Uçlar dahil değildir.", "“<” sorusunu seç, a = 2 ve r = 3 yap, aralığa bak."],
    ["|x − a| sayı doğrusunda neyi gösterir?", ["x ile a arasındaki uzaklığı", "x ile 0 arasındaki uzaklığı", "x ile a'nın toplamını"], 0, "Uzaklık eksi olamayacağı için mutlak değer de hiçbir zaman eksi olmaz.", "a'yı değiştir, x noktasını sürükle, uzaklığı izle."]
  ],
  ebob: [
    ["İki sayının EBOB'u ile EKOK'unun çarpımı neye eşittir?", ["Sayıların toplamına", "Sayıların çarpımına", "Büyük sayının karesine"], 1, "Ortak çarpanlar EBOB'da, kalan çarpanlarla birlikte hepsi EKOK'ta bulunur. İkisinin çarpımı a · b eder.", "a ve b'yi değiştir, “Kontrol” satırına bak."],
    ["8 ile 9 aralarında asaldır. EKOK'ları kaçtır?", ["1", "9", "17", "72"], 3, "Ortak asal çarpanları yoktur, EBOB 1'dir. EKOK bütün çarpanları içerir: 8 · 9 = 72.", "a = 8, b = 9 yap."]
  ],
  terazi: [
    ["Terazide x'i bulmak için ilk adımda ne yapılır?", ["x'li kefeye ağırlık eklenir", "İki kefeden eşit ağırlık çıkarılır", "Kefelerin yeri değiştirilir"], 1, "İki taraftan aynı sayı çıkınca denge bozulmaz. Önce x'in yanındaki sayı atılır, sonra katsayıya bölünür.", "“Sonraki adım”a dokun, kefelere bak."],
    ["Adımlar ilerlerken hangisi hiç değişmez?", ["Kefelerdeki ağırlık", "x'in değeri", "x'li kutuların sayısı"], 1, "Her adımda denklem sadeleşir ama çözümü aynı kalır. Bulduğun x'i ilk denklemde yerine koyarak kontrol edebilirsin.", "Adımları sonuna kadar izle, bulduğun x'i ilk denklemde dene."]
  ],
  kesir: [
    ["1/2 ile 1/3 toplanırken ortak payda kaç olur?", ["2", "3", "5", "6"], 3, "Paydaların EKOK'u 6'dır: 3/6 + 2/6 = 5/6. Paydalar toplanmaz.", "Kesirleri 1/2 ve 1/3 yap, ortak paydaya genişlet."],
    ["1/3 mü büyüktür, 1/4 mü?", ["1/3", "1/4", "Eşittirler"], 0, "Paylar eşitken paydası küçük olan büyüktür: bütün daha az parçaya bölünmüştür, parçalar daha iridir.", "“Karşılaştır”ı seç, iki kesri gir."]
  ],
  asal: [
    ["91 asal mıdır?", ["Asaldır", "Asal değildir"], 1, "91 = 7 · 13. Bir sayının asallığını sınamak için kareköküne kadar olan asallara bölmek yeter.", "Tabloda 91'e dokun ya da elemeyi başlat."],
    ["1 ile 100 arasında kaç tane çift asal sayı vardır?", ["Hiç yok", "1", "24", "50"], 1, "Tek çift asal 2'dir. Öbür bütün çift sayılar 2'ye bölünür.", "Elemeyi başlat, 2'nin katlarının silinişini izle."]
  ],
  /* ---------- geometri ---------- */
  cisimler: [
    ["Tabanı ve yüksekliği aynı olan koninin hacmi silindirinkinin kaçta kaçıdır?", ["Yarısı", "Üçte biri", "Dörtte biri", "Üçte ikisi"], 1, "Koni ve piramidin hacmi, taban alanı ile yüksekliğin çarpımının üçte biridir.", "Silindirin hacmini oku; yarıçap ve yüksekliğe dokunmadan koniye geç."],
    ["Kürenin yarıçapını 1'den 2'ye çıkarırsan hacmi kaç katına çıkar?", ["2", "4", "6", "8"], 3, "Hacim yarıçapın küpüyle büyür: 2³ = 8. Yüzey alanı ise 4 katına çıkar.", "Küreyi seç, r = 1 ve r = 2 için hacmi karşılaştır."]
  ],
  dogru: [
    ["Doğru soldan sağa aşağı iniyorsa eğimi nasıldır?", ["Artı", "Eksi", "Sıfır"], 1, "x artarken y azalır, m = Δy / Δx eksi çıkar. Yatay doğruda eğim 0'dır, düşey doğruda tanımsızdır.", "Sağdaki noktayı aşağı sürükle."],
    ["Eğimi 1 olan doğru x ekseniyle kaç derecelik açı yapar?", ["30°", "45°", "60°", "90°"], 1, "m = tan α ve tan 45° = 1'dir.", "Noktaları eğim 1 olana kadar sürükle, eğim açısını oku."]
  ],
  cember: [
    ["Aynı yayı gören merkez açı, çevre açının kaç katıdır?", ["Eşittir", "2 katıdır", "3 katıdır", "Yarısıdır"], 1, "Merkez açı yaya eşittir, çevre açı yayın yarısıdır.", "Noktaları sürükle, iki açıyı karşılaştır."],
    ["Çapı gören çevre açı kaç derecedir?", ["45°", "60°", "90°", "180°"], 2, "Çapın ayırdığı yay 180°'dir, çevre açı bunun yarısıdır: 90°.", "A ve B'yi yay 180° olana kadar sürükle."]
  ],
  pisagor: [
    ["Dik kenarları 6 ve 8 olan üçgenin hipotenüsü kaçtır?", ["9", "10", "12", "14"], 1, "36 + 64 = 100 ve √100 = 10. Bu, 3-4-5 üçgeninin 2 katıdır.", "6-8-10'u seç ya da kenarları kendin ayarla."],
    ["Hipotenüsün üstündeki karenin alanı neye eşittir?", ["Dik kenarların karelerinin alanları toplamına", "Üçgenin alanının iki katına", "Dik kenarların toplamına"], 0, "a² + b² = c² tam olarak bunu söyler.", "Birim kareleri göster ve say."]
  ],
  ucgen: [
    ["Köşeleri sürükleyip üçgeni büyütürsen iç açıların toplamı ne olur?", ["Artar", "180° kalır", "Azalır"], 1, "Düzlemdeki her üçgende iç açıların toplamı 180°'dir.", "Köşeleri sürükle, “Toplam” satırına bak."],
    ["C'deki dış açı neye eşittir?", ["A ile B'nin toplamına", "A ile C'nin toplamına", "C'nin iki katına"], 0, "Dış açı 180° − C'dir. A + B de 180° − C olduğundan ikisi eşittir.", "“C'deki dış açıyı göster” kutusunu işaretle."]
  ],
  /* ---------- coğrafya ---------- */
  mevsim: [
    ["Dünya'nın ekseni eğik olmasaydı Türkiye'de ne olurdu?", ["Hep yaz olurdu", "Mevsimler oluşmazdı", "Gece olmazdı", "Mevsimler sertleşirdi"], 1, "Işınlar her gün Ekvator'a dik gelir, gündüz süresi yıl boyu değişmezdi. Mevsimlerin nedeni uzaklık değil, eksen eğikliğidir.", "“Eksen eğik olmasaydı” kutusunu işaretle, tarihi değiştir."],
    ["21 Aralık'ta kuzeyden güneye gidildikçe gündüz süresi ne olur?", ["Kısalır", "Uzar", "Değişmez"], 1, "21 Aralık'ta Güney Yarım Küre'de yaz vardır, ışınlar Oğlak Dönencesi'ne dik gelir. Güneye gittikçe gündüz uzar.", "Tarihi 21 Aralık yap, enlemi kuzeyden güneye kaydır."]
  ],
  izohips: [
    ["Haritada izohipslerin sıklaştığı yer nasıl bir yerdir?", ["Daha yüksek", "Daha dik", "Daha düz", "Daha çukur"], 1, "Komşu eğriler arasındaki yükselti farkı hep aynıdır. Kısa mesafede çok eğri varsa yükselti çabuk değişiyordur.", "Tepenin batı ve doğu yamacını haritada karşılaştır."],
    ["İzohips aralığını 100 m'den 200 m'ye çıkarırsan haritadaki eğri sayısı ne olur?", ["Artar", "Azalır", "Değişmez"], 1, "Eğriler daha seyrek yükseltilerden geçirilir. Arazi aynı kalır, yalnız gösterim değişir.", "İzohips aralığını değiştir, haritaya bak."]
  ]
};
