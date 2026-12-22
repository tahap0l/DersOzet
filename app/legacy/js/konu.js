/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const KNU_ES = {
  "TYT|Türkçe": {
    "Sözcükte Anlam": "kelimede anlam|sözcük anlamı|söz öbekleri|deyimler|atasözleri|sözcükte yorum",
    "Cümlede Anlam": "cümle anlamı|cümle yorumu|cümlede yorum",
    "Paragraf": "paragrafta anlam|ana düşünce|anlatım biçimleri|düşünceyi geliştirme yolları|paragraf rutini",
    "Ses Bilgisi": "ses olayları|ünlü düşmesi|ünsüz benzeşmesi|ünsüz yumuşaması",
    "Yazım Kuralları": "yazım yanlışları|imla kuralları|imla|yazım kuralı",
    "Noktalama İşaretleri": "noktalama",
    "Sözcük Yapısı": "sözcükte yapı|kelime yapısı|kelimede yapı|yapım ekleri|çekim ekleri|yapım çekim ekleri|kök ek",
    "İsimler": "isim|adlar|isim tamlaması|ad tamlaması|tamlamalar",
    "Sıfatlar": "sıfat|ön ad|sıfat tamlaması",
    "Zamirler": "zamir|adıl",
    "Zarflar": "zarf|belirteç",
    "Edat, Bağlaç, Ünlem": "edat|bağlaç|ünlem|edat bağlaç|ilgeç",
    "Fiiller ve Ek Fiil": "fiil|fiiller|ek fiil|eylem|ek eylem|fiilde kip|kip ve kişi|fiilde anlam",
    "Fiilimsiler": "fiilimsi|eylemsi|eylemsiler|isim fiil|sıfat fiil|zarf fiil",
    "Fiil Çatısı": "çatı|fiilde çatı|eylem çatısı|fiil çatı",
    "Cümlenin Ögeleri": "öge|ögeler|öğe|öğeler|cümlenin öğeleri|cümle ögeleri",
    "Cümle Türleri": "cümle çeşitleri|cümlede yapı|cümle yapısı",
    "Anlatım Bozuklukları": "anlatım bozukluğu"
  },
  "TYT|Matematik": {
    "Temel Kavramlar": "temel işlem|dört işlem|işlem yeteneği|işlem önceliği|sayı kümeleri|tek çift sayılar|ardışık sayılar|sayılara giriş",
    "Sayı Basamakları": "basamak kavramı|basamak analizi|basamak|taban aritmetiği",
    "Bölme ve Bölünebilme": "bölünebilme|bölme|bölünebilme kuralları|kalanlı bölme",
    "EBOB ve EKOK": "ebob|ekok|obeb|okek",
    "Rasyonel Sayılar": "rasyonel|ondalık|ondalıklı sayılar|devirli sayılar",
    "Basit Eşitsizlikler": "eşitsizlik|eşitsizlikler|birinci dereceden eşitsizlikler",
    "Mutlak Değer": "mutlak değerli denklemler",
    "Üslü Sayılar": "üslü ifadeler|üslü|üslü denklemler",
    "Köklü Sayılar": "köklü ifadeler|köklü",
    "Çarpanlara Ayırma": "çarpanlar|özdeşlikler|özdeşlik|tam kare",
    "Oran ve Orantı": "orantı|ters orantı",
    "Denklem Çözme": "denklem|denklemler|birinci dereceden denklemler|iki bilinmeyenli denklemler",
    "Sayı Problemleri": "sayı kesir problemleri|sayı problemi|denklem kurma problemleri|denklem kurma",
    "Kesir Problemleri": "kesir|kesirler",
    "Yaş Problemleri": "yaş problemi",
    "Yüzde, Kâr ve Zarar Problemleri": "yüzde|yüzdeler|yüzde problemleri|kar zarar|kar zarar problemleri|faiz problemleri",
    "Karışım Problemleri": "karışım problemi",
    "Hareket Problemleri": "hız problemleri|hareket problemi|hız hareket problemleri",
    "İşçi ve Havuz Problemleri": "işçi problemleri|havuz problemleri|iş problemleri|işçi havuz",
    "Grafik Problemleri": "tablo grafik|grafik soruları|rutin olmayan problemler",
    "Kümeler": "küme|kartezyen çarpım|kümelerde işlemler",
    "Mantık": "önermeler|önerme|bileşik önermeler|matematiksel mantık",
    "Fonksiyonlar": "fonksiyon|bileşke fonksiyon|ters fonksiyon|fonksiyon grafikleri",
    "Polinomlar": "polinom|polinomlarda bölme",
    "İkinci Dereceden Denklemler": "ikinci derece denklemler|diskriminant",
    "Permütasyon": "sayma yöntemleri|saymanın temel ilkeleri|tekrarlı permütasyon",
    "Kombinasyon": "",
    "Olasılık": "koşullu olasılık",
    "Veri ve İstatistik": "istatistik|veri analizi|standart sapma|merkezi eğilim ölçüleri"
  },
  "AYT|Matematik": {
    "Fonksiyonlar": "fonksiyonlarda uygulamalar",
    "İkinci Dereceden Eşitsizlikler": "eşitsizlik sistemleri|işaret tablosu|ikinci derece eşitsizlikler",
    "Parabol": "ikinci dereceden fonksiyonlar",
    "Trigonometri": "trigonometrik|sinüs|kosinüs|tanjant|birim çember|toplam fark formülleri|yarım açı|trigonometrik denklemler|sinüs teoremi|kosinüs teoremi",
    "Logaritma": "üstel fonksiyonlar|üstel logaritmik|doğal logaritma|logaritmik fonksiyon",
    "Diziler": "dizi|aritmetik dizi|geometrik dizi",
    "Limit ve Süreklilik": "limit|süreklilik",
    "Türev": "türev alma kuralları|teğet normal",
    "Türevin Uygulamaları": "türev uygulamaları|maksimum minimum|artan azalan fonksiyonlar|ekstremum|türevde grafik|optimizasyon problemleri",
    "İntegral": "belirsiz integral|integral alma kuralları|değişken değiştirme",
    "Belirli İntegral ve Alan": "belirli integral|integralde alan|integral alan|riemann|integral uygulamaları",
    "Permütasyon, Kombinasyon, Binom": "binom|binom açılımı|pascal üçgeni|permütasyon kombinasyon",
    "Karmaşık Sayılar": "karmaşık|kompleks sayılar"
  },
  "TYT|Geometri": {
    "Doğruda ve Üçgende Açılar": "doğruda açılar|doğruda açı|açılar|üçgenler|üçgen|üçgende açılar",
    "Dik Üçgen ve Pisagor": "pisagor|öklid|dik üçgende bağıntılar",
    "Özel Üçgenler": "özel üçgen",
    "Açıortay ve Kenarortay": "açıortay|kenarortay|kenarortaylar",
    "Üçgende Alan": "üçgenin alanı|üçgende alanlar",
    "Üçgende Benzerlik": "benzerlik|eşlik benzerlik|üçgende eşlik|tales|thales",
    "Açı ve Kenar Bağıntıları": "açı kenar bağıntıları|üçgen eşitsizliği",
    "Çokgenler": "çokgen|altıgen|beşgen|düzgün altıgen",
    "Dörtgenler": "dörtgen|deltoid",
    "Yamuk": "ikizkenar yamuk|dik yamuk",
    "Paralelkenar": "paralel kenar",
    "Eşkenar Dörtgen": "eş kenar dörtgen",
    "Dikdörtgen ve Kare": "dikdörtgen|kare|dik dörtgen",
    "Çember ve Daire": "çember|daire|çemberde açılar|çemberde uzunluk|dairede alan",
    "Noktanın ve Doğrunun Analitiği": "analitik|analitik geometri|noktanın analitiği|analitik düzlem|doğrunun eğimi|eğim|nokta analitiği",
    "Katı Cisimler": "katı cisim|prizma|prizmalar|piramit|silindir|koni|küre|uzay geometri"
  },
  "AYT|Geometri": { "Doğrunun Analitiği": "doğru analitiği|doğrunun denklemi|analitik geometri", "Dönüşümler": "dönüşüm geometrisi|öteleme|dönme yansıma|simetri", "Çemberin Analitiği": "çember analitiği|çemberin denklemi|çember denklemi|çemberin analitik incelenmesi" },
  "TYT|Fizik": {
    "Fizik Bilimine Giriş": "fizik bilimi|fiziğin doğası|fiziğin alt dalları|fiziksel nicelikler",
    "Madde ve Özellikleri": "özkütle|öz kütle|dayanıklılık|adezyon kohezyon|yüzey gerilimi|kılcallık",
    "Hareket ve Kuvvet": "hareket|kuvvet|kuvvet hareket|düzgün doğrusal hareket|konum hız|sürtünme kuvveti|sürtünme",
    "İş, Güç ve Enerji": "iş güç enerji|iş enerji|enerji|mekanik enerji|kinetik potansiyel enerji|enerjinin korunumu",
    "Isı ve Sıcaklık": "ısı|sıcaklık|genleşme|ısı aktarımı",
    "Elektrostatik": "elektrik yükü|elektrik yükleri|yüklü cisimler|elektriklenme|coulomb|durgun elektrik|elektroskop",
    "Elektrik Akımı ve Devreler": "elektrik|elektrik akımı|elektrik devreleri|devreler|ohm yasası|ohm|direnç|dirençler|lambalar|elektriksel güç|elektrik manyetizma",
    "Manyetizma": "mıknatıs|mıknatıslar|manyetik|pusula",
    "Basınç": "açık hava basıncı|pascal prensibi|bernoulli|akışkanlar",
    "Kaldırma Kuvveti": "kaldırma|arşimet|yüzme batma",
    "Dalgalar": "dalga|yay dalgaları|su dalgaları|ses dalgaları|deprem dalgaları",
    "Optik": "ayna|aynalar|düzlem ayna|küresel aynalar|mercek|mercekler|kırılma|gölge|aydınlanma|yansıma|ışık|renkler"
  },
  "AYT|Fizik": {
    "Vektörler": "vektör|bileşke kuvvet",
    "Bağıl Hareket": "bağıl hız|nehir problemleri|bağıl",
    "Newton'un Hareket Yasaları": "newton|newton yasaları|newtonun yasaları|dinamik",
    "Sabit İvmeli Hareket": "ivmeli hareket|kinematik|bir boyutta hareket|tek boyutta hareket|bir boyutta sabit ivmeli hareket",
    "Atışlar": "atış|eğik atış|yatay atış|düşey atış|serbest düşme|iki boyutta hareket",
    "İş, Enerji ve Korunum": "enerji hareket|iş enerji teoremi",
    "İtme ve Momentum": "itme|momentum|çizgisel momentum|çarpışmalar|itme momentum",
    "Tork ve Denge": "tork|moment|denge koşulları|kuvvet denge",
    "Kütle Merkezi": "ağırlık merkezi|kütle ağırlık merkezi",
    "Basit Makineler": "basit makine|kaldıraç|makara|makaralar|palanga|eğik düzlem|dişliler|çıkrık",
    "Elektrik Alan ve Potansiyel": "elektrik alan|elektriksel alan|elektriksel kuvvet|elektriksel potansiyel|paralel levhalar|elektriksel kuvvet elektrik alan",
    "Sığaçlar": "sığaç|sığa|kondansatör|kondansatörler",
    "Manyetik Alan ve Kuvvet": "manyetik alan|manyetik kuvvet|manyetizma elektromanyetik",
    "İndüksiyon ve Alternatif Akım": "indüksiyon|alternatif akım|elektromanyetik indüksiyon|özindüksiyon|manyetik akı",
    "Transformatörler": "transformatör|trafo",
    "Düzgün Çembersel Hareket": "çembersel hareket|merkezcil kuvvet|açısal momentum|kütle çekimi|kepler|dönerek öteleme",
    "Basit Harmonik Hareket": "harmonik hareket|harmonik|basit sarkaç|yay sarkacı",
    "Dalga Mekaniği": "kırınım|girişim|doppler|çift yarık|elektromanyetik dalgalar",
    "Atom Fiziği": "atom fiziğine giriş|bohr atom|bohr|radyoaktivite|büyük patlama|atom altı parçacıklar",
    "Özel Görelilik": "görelilik|izafiyet",
    "Kuantum ve Fotoelektrik Olay": "fotoelektrik|compton|siyah cisim ışıması|kuantum fiziği|kuantum",
    "Modern Fiziğin Uygulamaları": "modern fizik|görüntüleme teknolojileri|yarı iletkenler|nanoteknoloji|süper iletkenler|lazer"
  },
  "TYT|Kimya": {
    "Kimya Bilimi": "simyadan kimyaya|kimya disiplinleri|element bileşik|laboratuvar güvenliği",
    "Atom ve Periyodik Sistem": "atom|atomun yapısı|atom modeli|atom modelleri|periyodik|periyodik tablo|periyodik cetvel|periyodik özellikler|elektron dizilimi|elektron dağılımı|elektron dizilişi|katman elektron|iyonlaşma enerjisi|elektronegatiflik|elektron ilgisi|atom yarıçapı|izotop|proton nötron elektron",
    "Kimyasal Türler Arası Etkileşimler": "kimyasal türler|türler arası etkileşim|zayıf etkileşimler|iyonik bağ|kovalent bağlar|metalik bağ|hidrojen bağı|hidrojen bağları|van der waals|kimyasal bağlar|kimyasal bağ|lewis yapısı",
    "Maddenin Halleri": "hal değişimi|hal değişimleri|plazma|viskozite|buhar basıncı|sıvılar",
    "Doğa ve Kimya": "su ve hayat|sert su|çevre kimyası",
    "Kimyanın Temel Kanunları": "temel kanunlar|kimya kanunları|kütlenin korunumu|sabit oranlar|katlı oranlar|kimyasal kanunlar",
    "Mol Kavramı": "mol|mol hesapları|mol hesaplamaları|avogadro",
    "Kimyasal Tepkimeler": "tepkimeler|kimyasal hesaplamalar|kimyasal denklemler|denklem denkleştirme|tepkime denkleştirme|tepkime türleri|sınırlayıcı bileşen|stokiyometri|kimyasal tepkimelerde hesaplamalar|kimyasal denklem",
    "Karışımlar": "karışım|homojen heterojen|ayırma teknikleri|çözünme",
    "Asitler, Bazlar ve Tuzlar": "asit baz|asit|asitler|baz|bazlar|tuzlar|asitler bazlar|nötralleşme|asit baz tuz",
    "Kimya Her Yerde": "temizlik maddeleri|polimer|polimerler|kozmetik|sabun deterjan"
  },
  "AYT|Kimya": {
    "Modern Atom Teorisi": "modern atom|atomun kuantum modeli|kuantum modeli|kuantum sayıları|orbital|orbitaller|elektron dizilimi|elektron dağılımı|elektron dizilişi|periyodik sistem elektron dizilimleri|yükseltgenme basamakları|hund pauli",
    "Gazlar": "gaz|ideal gaz|gaz yasaları|gaz kanunları|gazların özellikleri|kısmi basınç|gaz karışımları|gerçek gazlar|kinetik teori",
    "Sıvı Çözeltiler ve Çözünürlük": "sıvı çözeltiler|çözeltiler|çözelti|çözünürlük|derişim|derişim birimleri|molarite|koligatif özellikler|koligatif",
    "Tepkimelerde Enerji": "kimyasal tepkimelerde enerji|entalpi|hess|hess yasası|bağ enerjisi|bağ enerjileri|endotermik ekzotermik|termokimya|tepkime ısısı",
    "Tepkime Hızı": "tepkimelerde hız|kimyasal tepkimelerde hız|tepkime hızları|reaksiyon hızı|aktivasyon enerjisi|katalizör",
    "Kimyasal Denge": "tepkimelerde denge|kimyasal tepkimelerde denge|le chatelier|denge sabiti|denge",
    "Asit-Baz Dengesi": "sulu çözelti dengeleri|titrasyon|tampon çözelti|tampon çözeltiler|ph poh|sulu çözeltilerde denge",
    "Çözünürlük Dengesi": "çözünürlük çarpımı|kçç|ortak iyon",
    "Elektrokimya": "kimya elektrik|redoks|indirgenme yükseltgenme|pil|piller|elektroliz|galvanik|elektrot|elektrot potansiyeli|korozyon|elektrokimyasal piller",
    "Karbon Kimyasına Giriş": "karbon kimyası|hibritleşme|vsepr|molekül geometrisi",
    "Organik Bileşikler": "organik|organik kimya|hidrokarbon|hidrokarbonlar|alkan|alkanlar|alken|alkin|alkol|alkoller|eter|eterler|aldehit|keton|karboksilik asit|karboksilik asitler|ester|esterler|fonksiyonel gruplar|aromatik",
    "Enerji Kaynakları": "fosil yakıtlar|alternatif enerji"
  },
  "TYT|Biyoloji": {
    "Canlıların Ortak Özellikleri": "canlıların özellikleri|biyoloji bilimi",
    "Canlıların Temel Bileşenleri": "temel bileşenler|canlıların yapısındaki bileşikler|organik moleküller|karbonhidrat|protein|lipit|yağlar|enzim|vitamin|mineral|atp|nükleik asit",
    "Hücre ve Organeller": "hücre|organel|organeller|hücrenin yapısı|prokaryot|ökaryot|hücre zarı|mitokondri",
    "Hücre Zarından Madde Geçişi": "madde geçişi|madde geçişleri|difüzyon|osmoz|ozmoz|aktif taşıma|endositoz|ekzositoz",
    "Canlıların Sınıflandırılması": "sınıflandırma|canlılar alemi|canlı alemleri|alemler|bakteri|bakteriler|mantarlar|hayvanlar alemi|bitkiler alemi|omurgalılar|omurgasızlar|virüs",
    "Mitoz ve Eşeysiz Üreme": "mitoz|eşeysiz üreme|hücre döngüsü|hücre bölünmesi|hücre bölünmeleri|mitoz bölünme",
    "Mayoz ve Eşeyli Üreme": "mayoz|eşeyli üreme|mayoz bölünme|mitoz mayoz",
    "Kalıtım": "genetik|mendel|çaprazlama|kan grupları|soyağacı|kalıtımın genel ilkeleri|kalıtım ilkeleri",
    "Ekosistem Ekolojisi": "ekosistem|ekoloji|besin zinciri|madde döngüleri|azot döngüsü|besin piramidi",
    "Güncel Çevre Sorunları": "çevre sorunları|sera etkisi|biyolojik çeşitlilik"
  },
  "AYT|Biyoloji": {
    "Sinir Sistemi": "nöron|nöronlar|refleks|sinir doku",
    "Endokrin Sistem": "endokrin|hormon|hipofiz|tiroit",
    "Duyu Organları": "duyu|duyu organı",
    "Destek ve Hareket Sistemi": "destek hareket|kemik|kas sistemi|iskelet|iskelet sistemi|kaslar|eklem",
    "Sindirim Sistemi": "sindirim|sindirim organları",
    "Dolaşım ve Bağışıklık": "dolaşım|dolaşım sistemi|bağışıklık|bağışıklık sistemi|kan dolaşımı|lenf|lenf sistemi",
    "Solunum Sistemi": "akciğer|akciğerler|solunum gazları",
    "Boşaltım Sistemi": "boşaltım|üriner|üriner sistem|böbrek|nefron",
    "Üreme Sistemi ve Gelişim": "üreme sistemi|embriyonik gelişim|embriyo",
    "Komünite ve Popülasyon Ekolojisi": "komünite|popülasyon|komünite ekolojisi|popülasyon ekolojisi",
    "Nükleik Asitler ve Protein Sentezi": "nükleik asitler|protein sentezi|dna|rna|dna rna|genden proteine|replikasyon|transkripsiyon|translasyon|dna replikasyonu",
    "Genetik Şifre ve Biyoteknoloji": "genetik şifre|biyoteknoloji|genetik mühendisliği|klonlama",
    "Fotosentez ve Kemosentez": "fotosentez|kemosentez|kloroplast|enerji dönüşümleri|canlılarda enerji dönüşümleri|hücrede enerji",
    "Hücresel Solunum": "solunum|oksijenli solunum|oksijensiz solunum|fermantasyon|glikoliz|krebs|hücre solunumu",
    "Bitki Biyolojisi": "bitkiler|bitki|bitkilerde taşıma|bitkisel dokular|bitkilerde üreme|bitki hormonları|bitkilerin yapısı|bitkilerde hareket|tropizma",
    "Canlılar ve Çevre": "adaptasyon|doğal seçilim"
  },
  "AYT|Edebiyat": {
    "Anlam Bilgisi ve Şiir Bilgisi": "şiir bilgisi|şiir|nazım birimi|kafiye|uyak|redif|aruz|hece ölçüsü|ölçü uyak",
    "Edebi Sanatlar": "söz sanatları|edebi sanat|teşbih|istiare",
    "Nazım Biçimleri ve Türleri": "nazım biçimleri|nazım şekilleri|nazım türleri|nazım|gazel|kaside|koşma|mesnevi",
    "İslamiyet Öncesi Türk Edebiyatı": "islamiyet öncesi edebiyat|islamiyet öncesi|destan dönemi|destanlar|orhun yazıtları|göktürk yazıtları",
    "Geçiş Dönemi Edebiyatı": "geçiş dönemi|geçiş dönemi eserleri|kutadgu bilig|dede korkut",
    "Halk Edebiyatı": "halk şiiri|aşık edebiyatı|tekke edebiyatı|anonim halk|yunus emre",
    "Divan Edebiyatı": "divan|divan şiiri|fuzuli",
    "Tanzimat Edebiyatı": "tanzimat|tanzimat dönemi|namık kemal|şinasi",
    "Servet-i Fünun": "servetifünun|servet i fünun edebiyatı|edebiyat ı cedide|tevfik fikret",
    "Fecr-i Ati": "fecriati|ahmet haşim",
    "Milli Edebiyat": "milli edebiyat dönemi|ömer seyfettin",
    "Cumhuriyet Dönemi Şiiri": "cumhuriyet şiiri|cumhuriyet dönemi|cumhuriyet edebiyatı|cumhuriyet dönemi edebiyatı|garip akımı|ikinci yeni|beş hececiler|yedi meşaleciler",
    "Cumhuriyet Dönemi Roman ve Hikâye": "cumhuriyet romanı|cumhuriyet dönemi roman|cumhuriyet dönemi hikaye|roman|hikaye|roman özetleri",
    "Tiyatro": "geleneksel türk tiyatrosu|modern tiyatro|karagöz|orta oyunu",
    "Edebi Akımlar": "edebiyat akımları|batı edebiyatı|akımlar|edebi akım",
    "Düzyazı Türleri": "düz yazı|düzyazı|öğretici metinler|makale fıkra|nesir"
  },
  "TYT|Tarih": {
    "Tarih ve Zaman": "tarih bilimine giriş|takvim|takvimler|tarih zaman",
    "İlk Çağ Uygarlıkları": "ilk çağ|ilkçağ|ilk çağ medeniyetleri|mezopotamya|anadolu uygarlıkları|ilk uygarlıklar|insanlığın ilk dönemleri|orta çağda dünya|orta çağ",
    "İlk Türk Devletleri": "islamiyet öncesi türk devletleri|islamiyet öncesi türk tarihi|asya hun|göktürkler|uygurlar|hunlar|orta çağlarda türk dünyası|türk dünyası",
    "İslam Tarihi ve Uygarlığı": "islam tarihi|islam uygarlığı|islam medeniyeti|islam medeniyetinin doğuşu|dört halife|emeviler|abbasiler",
    "Türk-İslam Devletleri": "türk islam|ilk türk islam devletleri|karahanlılar|gazneliler|büyük selçuklu",
    "Türkiye Selçuklu Devleti": "türkiye selçuklu|anadolu selçuklu|türkiye tarihi|haçlı seferleri|anadolu beylikleri|selçuklu",
    "Osmanlı Kuruluş Dönemi": "osmanlı kuruluş|kuruluş dönemi|beylikten devlete|beylikten devlete osmanlı",
    "Osmanlı Yükselme Dönemi": "osmanlı yükselme|yükselme dönemi|dünya gücü osmanlı|fatih dönemi|kanuni dönemi",
    "Osmanlı Kültür ve Medeniyeti": "osmanlı kültür|osmanlı medeniyeti|osmanlı devlet teşkilatı|osmanlı toplum yapısı|tımar sistemi",
    "Değişen Dünya Dengeleri": "duraklama dönemi|osmanlı duraklama|gerileme dönemi|osmanlı gerileme|rönesans|reform|rönesans reform|coğrafi keşifler|değişim çağında avrupa|aydınlanma çağı",
    "Osmanlı Dağılma Dönemi": "dağılma dönemi|osmanlı dağılma|tanzimat fermanı|ıslahat fermanı|meşrutiyet|fransız ihtilali",
    "20. Yüzyıl Başında Osmanlı": "birinci dünya savaşı|trablusgarp|balkan savaşları|yirminci yüzyıl osmanlı",
    "Milli Mücadele": "kongreler|cepheler|muharebeler|birinci meclis",
    "Atatürk İlke ve İnkılapları": "atatürk ilkeleri|inkılaplar|inkılap|atatürkçülük|inkılap tarihi"
  },
  "AYT|Tarih": { "Tarih Bilimi": "tarih biliminin konusu", "Osmanlı Siyasi Tarihi": "osmanlı siyasi|osmanlı tarihi", "En Uzun Yüzyıl": "on dokuzuncu yüzyıl", "20. Yüzyıl Başlarında Osmanlı": "yirminci yüzyıl başları", "Kurtuluş Savaşı": "kurtuluş savaşı cepheler", "Atatürk Dönemi İç ve Dış Politika": "atatürk dönemi dış politika|atatürk dönemi iç politika|atatürk dönemi", "II. Dünya Savaşı": "ikinci dünya savaşı", "Soğuk Savaş Dönemi": "soğuk savaş", "Yumuşama Dönemi": "yumuşama|detant", "Küreselleşen Dünya": "küreselleşme" },
  "TYT|Coğrafya": {
    "Doğa ve İnsan": "doğa insan etkileşimi|coğrafyaya giriş|doğal sistemler",
    "Dünya'nın Şekli ve Hareketleri": "dünyanın şekli|dünyanın hareketleri|dünyanın günlük hareketi|dünyanın yıllık hareketi|eksen eğikliği|mevsimler",
    "Harita Bilgisi": "harita|haritalar|ölçek|izohips",
    "Coğrafi Konum": "mutlak konum|göreceli konum|özel konum|paralel meridyen|enlem boylam|yerel saat",
    "Atmosfer ve İklim": "iklim|iklim bilgisi|atmosfer|rüzgarlar|rüzgar|yağış|nem yağış|iklim tipleri|basınç rüzgarlar",
    "İç ve Dış Kuvvetler": "iç kuvvetler|dış kuvvetler|yer şekilleri|levha hareketleri|volkanizma|akarsular|buzullar|karstik|kayaçlar",
    "Su, Toprak ve Bitki": "toprak|topraklar|bitki örtüsü|toprak tipleri|su kaynakları|bitki toplulukları",
    "Nüfus": "nüfus piramitleri|nüfus artışı|nüfusun dağılışı",
    "Göç": "göçler",
    "Yerleşme": "yerleşmeler|kırsal yerleşme|yerleşim",
    "Türkiye'nin Yer Şekilleri": "türkiyede yer şekilleri|türkiyenin dağları|türkiyenin ovaları",
    "Ekonomik Faaliyetler": "ekonomik faaliyet türleri",
    "Bölgeler ve Ülkeler": "bölge türleri|bölgeler",
    "Doğal Afetler": "afetler|afet|deprem"
  },
  "AYT|Coğrafya": { "Ekosistemler": "biyomlar|biyoçeşitlilik|ekosistemlerin işleyişi", "Türkiye'de Nüfus ve Yerleşme": "türkiyede nüfus|türkiyede yerleşme|türkiyede göç", "Ekonomik Faaliyetler ve Doğal Kaynaklar": "üretim dağıtım tüketim|doğal kaynaklar", "Türkiye Ekonomisi": "türkiyede tarım|türkiyede sanayi|türkiyede hayvancılık|türkiyede madenler|türkiyede ulaşım|türkiyede turizm|türkiyede ticaret", "Türkiye'nin İşlevsel Bölgeleri": "işlevsel bölgeler|kalkınma projeleri|bölgesel kalkınma", "Küresel Ticaret": "uluslararası ticaret|ticaret", "Çevre ve Toplum": "çevre politikaları|çevre örgütleri" },
  "TYT|Felsefe": { "Felsefeyi Tanıma": "felsefenin konusu|felsefeye giriş|felsefe ile düşünme|felsefeyle tanışma", "Bilgi Felsefesi": "epistemoloji", "Varlık Felsefesi": "ontoloji|metafizik", "Ahlak Felsefesi": "ahlak|etik", "Sanat Felsefesi": "estetik", "Siyaset Felsefesi": "siyaset", "Bilim Felsefesi": "", "Din Felsefesi": "" },
  "AYT|Felsefe": { "Klasik Mantık": "kıyas|mantığa giriş", "Sembolik Mantık": "modern mantık|çözümleyici çizelge", "Psikolojinin Temel Süreçleri": "psikoloji|psikoloji bilimi|duyum algı|güdülenme", "Öğrenme, Bellek, Düşünme": "öğrenme psikolojisi|bellek|koşullanma", "Ruh Sağlığı": "savunma mekanizmaları", "Birey ve Toplum": "sosyoloji|sosyolojiye giriş|toplumsal yapı", "Toplumsal Kurumlar": "toplumsal kurum", "Kültür ve Toplumsal Değişme": "toplumsal değişme", "Felsefe Tarihi": "islam felsefesi|ilk çağ felsefesi|antik yunan felsefesi|aydınlanma felsefesi|yüzyıl felsefesi" },
  "TYT|Din Kültürü": { "Bilgi ve İnanç": "", "Din ve İslam": "", "İslam ve İbadet": "ibadet|ibadetler", "Gençlik ve Değerler": "gençlik değerler", "Hz. Muhammed": "hz muhammedin hayatı|peygamber", "Allah İnsan İlişkisi": "allah insan|kader" },
  "AYT|Din Kültürü": { "Dünya ve Ahiret": "ahiret", "Kur'an'a Göre Hz. Muhammed": "kurana göre hz muhammed", "İnançla İlgili Meseleler": "deizm|ateizm|inançla ilgili", "Yahudilik ve Hristiyanlık": "yahudilik|hristiyanlık|hinduizm budizm", "İslam Düşüncesinde Yorumlar": "mezhepler|tasavvuf|islam düşüncesinde yorum", "Anadolu'da İslam": "" },
  "YDT|İngilizce": { "Kelime Bilgisi": "kelime|vocabulary|phrasal verbs|kelime ezberi|kelimeler|vocab", "Dil Bilgisi": "grammar|gramer|tenses|modals|relative clause|noun clause|gerund|infinitive|conditionals|passive|prepositions|conjunctions|ingilizce dil bilgisi", "Cloze Test": "cloze", "Cümle Tamamlama": "sentence completion", "İngilizceden Türkçeye Çeviri": "çeviri|translation", "Türkçeden İngilizceye Çeviri": "", "Okuduğunu Anlama": "reading|okuma parçası|okuma parçaları", "Diyalog Tamamlama": "dialogue|diyalog", "Anlamca En Yakın Cümle": "restatement|yakın anlamlı cümle", "Paragraf Tamamlama": "paragraph completion", "Anlam Bütünlüğünü Bozan Cümle": "irrelevant sentence|irrelevant|anlamı bozan cümle" }
};
const KNU_DERS = [
  ["Geometri", /\bgeometri|\bgeo\b/],
  ["Matematik", /\bmatemati[kg]|\bmat\b|\bmath\b/],
  ["Fizik", /\bfizi[kg]\w*|\bfiz\b|\bfzk\b/],
  ["Kimya", /\bkimya(?!sal)|\bkim\b|\bkmy\b/],
  ["Biyoloji", /\bbiyoloji|\bbiyo\b|\bbio\b|\bbiosem\b/],
  ["Türkçe", /\bturkce(?!ye|den)|\btrkc\b/],
  ["Edebiyat", /\bedebiyat|\bedb\b|\btde\b|\bturk dili\b/],
  ["Tarih", /\btarih(?!li|inde|ine kadar)|\btar\b|\binkilap/],
  ["Coğrafya", /\bcografya|\bcog\b/],
  ["Felsefe", /\bfelsefe|\bfel\b|\bpsikoloji|\bsosyoloji/],
  ["Din Kültürü", /\bdin kultur|\bdkab\b|\bdin\b(?! (felsefesi|ve islam))/],
  ["İngilizce", /\bingilizce|\benglish|\bing\b|\bydt\b|\byds\b|\byokdil\b/]
];
const KNU_ZAYIF = [["Matematik", /\bproblem(ler|leri|lere)?\b|\bislem yetenegi/], ["Türkçe", /\bparagraf|\bdil ?bilgisi|\bsozcuk turleri|\bkelime turleri|\banlam bilgisi/], ["Kimya", /\bkimyasal\b/], ["Tarih", /\bosmanli|\batatur[kg]/], ["Biyoloji", /\bcanlilar/], ["Fizik", /\bfiziksel\b/]];
const KNU_YAKIN = { Geometri: ["Matematik"], Matematik: ["Geometri"], "Türkçe": ["Edebiyat"], Edebiyat: ["Türkçe"] };
const KNU_AD = /\blimit (yayin\w*|kafasi)|\bkarekok( yayin\w*)?\b|\bapotemi\b|\bacil( yayin\w*)?\b|\b(bilgi )?sarmal\b|\borijinal( yayin\w*)?\b|\bpalme\b|\bhiz ve renk( yayin\w*)?\b|\bparaf( yayin\w*)?\b|\b345\b|\buc dort bes\b|\b3d( yayin\w*)?\b|\bendemik\b|\bderece yayin\w*|\bokyanus\b|\bcap yayin\w*|\bsupara\b|\btoprak yayin\w*|\bbirey yayin\w*|\bankara yayin\w*|\besen yayin\w*|\bmebi\b/g;
const KNU_GUNLUK = "hareket|enerji|takvim|isim|veri|kader|ticaret|bölme|kare|ses|göz|kan|dil|harita|ölçü|ışık|yağ|kural|bölge|deprem|göç|dalga|roman|hikaye|şiir|gaz|toprak|kemik|kas|böbrek|dizi|pil|sabun|vitamin|mineral|protein|hormon|virüs|bakteri|mantar|bitki|tiyatro|nüfus|iklim|rüzgar|yağış|yerleşme|ahlak|siyaset|bellek|kelime|reform|kongre|cephe|kuvvet|denge|moment|ayna|gölge|mercek|lamba|direnç|atış|itme|optik|küre|koni|piramit|çember|daire|açı|limit|küme|mantık|devre|dönüşüm|eğim|duyu|dolaşım|eklem|iskelet|destan|akım|renk|yansıma|kütle|makara|hal|sıvı|etik|akarsu|afet|solunum|kozmetik|alkol|refleks|cümle|sıcaklık|basamak|kesir|peygamber|ibadet|estetik|ulaşım|turizm|sanat|öge|zarf|sıfat|fiil|dönem";
const KNU_DEGIL = /\bdizi(ye|yi|m|mi)? (film )?(izle|seyret|bak|keyfi|molasi|saati|gecesi)\w*|\bfilm\w*|\bdis hekimi|\bgoz (doktoru|muayenesi)|\bses kaydi|\bspor hareketleri|\b(kitap|roman|hikaye|siir|dergi|gazete) oku\w*( (roman|hikaye|siir)\w*)?|\bbazi\b/g;
const KNU_CALIS = /\b(video\w*|konu\w*|soru\w*|test\w*|coz\w*|izle\w*|calis\w*|tekrar\w*|anlat\w*|ders\w*|fasikul\w*|foy\w*|unite\w*|tyt|ayt|yks|sayfa|not\w*|ozet\w*|kamp\w*|bitir\w*|hallet)\b/;
const KNU = {
  l: null,
  im: "",
  memo: {},
  n: 0,
  gun: null,
  gunluk(k) {
    if (!this.gun) this.gun = new Set(KNU_GUNLUK.split("|").map((w) => YTS.ham(w)[0]));
    return this.gun.has(k);
  },
  /* yazım sadeleştirme; rakamlı sıralar yazıya döner ("2. dereceden" → "ikinci dereceden") */
  duz(s) {
    return " " + YTS.duz(s).replace(/\b(?:ii|2)\.? ?dunya savas/g, "ikinci dunya savas").replace(/\b(?:i|1)\.? ?dunya savas/g, "birinci dunya savas").replace(/\b2\.? ?derece/g, "ikinci derece").replace(/\b1\.? ?derece/g, "birinci derece").replace(/\b(?:20|xx)\.? ?(?:yuzyil|yy)/g, "yirminci yuzyil").replace(/\b(?:19|xix)\.? ?(?:yuzyil|yy)/g, "on dokuzuncu yuzyil").replace(/\besnekar|\bes kenar/g, "eskenar").replace(/[^a-z0-9]+/g, " ").trim() + " ";
  },
  /* bir söyleyişin aranacak kökleri; "Ses Bilgisi"nde olduğu gibi geriye tek kısa söz kalıyorsa genel sözler de aranır */
  soz(ad) {
    const d = this.duz(ad), k = YTS.kokler(d), h = YTS.ham(d);
    return !k.length || h.length > k.length && k.length === 1 && (k[0].length <= 4 || /^(felsefe|kimya|fizik|biyoloji|matematik|geometri|tarih|cografya|edebiyat|turkce|ingilizce)$/.test(k[0])) ? h : k;
  },
  /* bilinen bütün konular: müfredat, başka söylenişleri, kitaplık ve öğrencinin kendi özetleri */
  liste() {
    const im = Object.keys(LIB.topics || {}).length + "|" + Object.keys(DB.d.userSums || {}).join("|").length;
    if (this.l && im === this.im) return this.l;
    const m = {}, l = [], koy = (s, ad, x, f, lib) => {
      const k = s + "|" + normName(ad);
      let t = m[k];
      if (!t) {
        t = m[k] = { s, ad, x: [], lib: 0, f: [] };
        l.push(t);
      }
      if (x && !t.x.includes(x)) t.x.push(x);
      if (lib) {
        t.lib = 1;
        t.ad = ad;
      }
      f.forEach((y, i) => {
        const z = this.soz(y), v = z.length && t.f.find((a) => a.k.join() === z.join());
        if (z.length && !v) t.f.push({ k: z, es: i > 0, x: i > 0 ? x : "" });
      });
    };
    Object.keys(MUF).forEach((x) => Object.keys(MUF[x]).forEach((s) => MUF[x][s].forEach((ad) => koy(s, ad, x, [ad].concat(((KNU_ES[x + "|" + s] || {})[ad] || "").split("|").filter(Boolean))))));
    Object.values(libIndex()).forEach((t) => {
      if (t && t.name && t.subject && !/^(genel tekrar|dershane dersleri)$/i.test(t.name)) koy(t.subject, t.name, "", [t.match || t.name], 1);
    });
    l.forEach((t) => {
      if (t.x.length) return;
      const ad = typeof TS_KN !== "undefined" && (TS_KN[t.s] || {})[t.ad], u = ad && l.find((y) => y.s === t.s && y.x.length && normName(y.ad) === normName(ad)) || l.find((y) => y.x.length && y.s === t.s && y.f.some((a) => a.k.every((b) => t.f.some((c) => c.k.some((d) => YTS.ayni(b, d))))));
      if (u) {
        t.x = u.x.slice();
        t.ust = u.ad;
      }
    });
    this.im = im;
    this.memo = {};
    return this.l = l;
  },
  /* metinde adı geçen dersler, geçiş sırasıyla */
  dersler(d, L) {
    return (L || KNU_DERS).map((r) => {
      const m = d.match(r[1]);
      return m ? [r[0], m.index] : null;
    }).filter(Boolean).sort((a, b) => a[1] - b[1]).map((r) => r[0]);
  },
  /* öğrencinin öğrettikleri: { "biosem": ['Biyoloji', ''] } */
  ogr() {
    const o = DB.d.kno;
    return o && typeof o === "object" && !Array.isArray(o) ? o : DB.d.kno = {};
  },
  imza(text) {
    return YTS.kokler(this.duz(text)).filter((w) => w.length > 1 && !/^(izle|izlen|dinle|hallet|bitir|calis|calisma|yap|coz|cozum|oku|soru|test|say|sayfa|adet|tane|dakika|saat|not|cikar|et|fasikul|foy|devam|bak|basla|deneme)/.test(w)).slice(0, 8).join(" ");
  },
  ogren(text, s, k) {
    const i = this.imza(text);
    if (!i || !s) return "";
    const o = this.ogr();
    delete o[i];
    o[i] = [s, k || ""];
    const a = Object.keys(o);
    if (a.length > 200) a.slice(0, a.length - 200).forEach((y) => delete o[y]);
    this.memo = {};
    return i;
  },
  ogrenilen(d) {
    const o = this.ogr(), im = YTS.kokler(d);
    return Object.keys(o).filter((k) => Array.isArray(o[k]) && k.split(" ").every((a) => im.some((b) => YTS.ayni(a, b)))).sort((a, b) => b.length - a.length)[0] || "";
  },
  /* metnin dersi ve konusu: { s, k, x: sınavlar, p: puan, es: başka söylenişiyle mi bulundu, kesin } ya da null */
  bul(text, o) {
    this.liste();
    const mk = [text, o && o.s || "", o && o.x || ""].join("|");
    if (mk in this.memo) return this.memo[mk];
    if (++this.n > 900) {
      this.memo = {};
      this.n = 0;
    }
    return this.memo[mk] = this.bak(String(text || ""), o || {});
  },
  bak(text, o) {
    const d0 = this.duz(text), d = d0.replace(KNU_AD, " ").replace(KNU_DEGIL, " "), ds = o.s ? [o.s] : this.dersler(d), x = o.x || (/\bayt\b/.test(d) ? "AYT" : /\btyt\b/.test(d) ? "TYT" : "");
    const og = this.ogrenilen(d0), [os, ok] = og ? this.ogr()[og] : [], uy = og && (!ds.length || ds.includes(os) || (KNU_YAKIN[ds[0]] || []).includes(os));
    if (uy && ok) return { s: os, k: ok, x: (this.liste().find((t) => t.s === os && t.ad === ok) || { x: [] }).x, p: 99, kesin: 1, ogr: 1 };
    const izin = uy ? [os].concat(KNU_YAKIN[os] || []) : ds.length ? Array.from(new Set(ds.concat(...ds.map((s2) => KNU_YAKIN[s2] || [])))) : null, b = this.ara(d, izin, x, uy ? [os] : ds);
    if (b) return { s: b.t.s, k: b.t.ad, x: b.t.x, p: b.p, es: b.es, kk: b.k, lib: b.t.lib, ust: b.t.ust || "", ogr: uy ? 1 : 0, diger: b.diger.length ? b.diger.map((t) => ({ s: t.s, k: t.ad })) : null, kesin: uy || ds.length || b.k.length > 1 || !this.gunluk(b.k[0]) || KNU_CALIS.test(d) || !d.trim().split(" ").some((w) => /[a-z]/.test(w) && !/^(ve|ile|veya|da|de)$/.test(w) && !YTS.ham(w).some((z) => this.liste().some((t) => t.s === b.t.s && t.f.some((f) => f.k.some((a) => YTS.ayni(a, z)))))) ? 1 : 0 };
    const s = uy ? os : ds[0] || this.dersler(d, KNU_ZAYIF)[0];
    return s ? { s, k: "", x: x ? [x] : [], p: 0, kesin: 1, ogr: uy ? 1 : 0 } : null;
  },
  ara(d, izin, x, ds) {
    const l = YTS.ham(d), l2 = d.trim().split(" "), p0 = DB.d.profile || {}, g = String(p0.grade || ""), T = MUF_TRACK[p0.track] || MUF_TRACK.SAY, alan = Object.keys(T).reduce((a, k) => a.concat(T[k]), []);
    let best = null;
    this.liste().forEach((t) => {
      if (izin && !izin.includes(t.s)) return;
      const ing = t.s === "İngilizce" && !ds.includes("İngilizce") && p0.track !== "DIL", tr = ing && KNU_ZAYIF[1][1].test(d);
      t.f.forEach((f) => {
        if (tr && /^(dil|kel|paragraf)/.test(f.k[0])) return;
        const yer = f.k.map((a) => {
          const i = l.findIndex((b) => YTS.ayni(a, b));
          return i < 0 ? l2.indexOf(a) : i;
        });
        if (yer.some((i) => i < 0)) return;
        let p = f.k.reduce((n, a) => n + 3 + Math.min(9, a.length), 0);
        if (f.k.length > 1 && yer.every((i, j) => !j || Math.abs(i - yer[j - 1]) === 1)) p += 2;
        const sx = f.x || (t.x.length === 1 ? t.x[0] : "");
        if (x && sx) p += sx === x ? 4 : t.x.includes(x) ? 1 : -5;
        else if (sx) p += g === "9" || g === "10" ? sx === "TYT" ? 1 : 0 : f.es && sx === "AYT" ? 0.2 : 0;
        if (ds.length) p += ds[0] === t.s ? 3 : ds.includes(t.s) ? 2 : 0;
        else if (sx === "AYT" && !alan.includes(t.s)) p -= 0.6;
        if (t.lib) p += 0.5;
        if (!f.es) p += 0.3;
        if (!best || p > best.p + 0.01) best = { t, p, es: f.es, k: f.k, diger: [] };
        else if (p > best.p - 0.01 && t !== best.t && t.s !== best.t.s && !best.diger.includes(t)) best.diger.push(t);
      });
    });
    return best;
  },
  /* ---------- video numaraları ----------
     "1-2-3. video" → [1,2,3]; "5. ve 6. ders" → [5,6]; "12-15. videolar" → [12,13,14,15]; "3 video izle" → sıradaki 3 video */
  sayilar(s) {
    const o = [];
    s.split(/\s*(?:,|&|\+|\bve\b)\s*/).forEach((p) => {
      const n = p.split(/\s*(?:-|\bile\b)\s*/).map((y) => parseInt(y, 10)).filter((y) => y > 0);
      if (n.length === 2 && n[1] > n[0] && n[1] - n[0] < 25) for (let i = n[0]; i <= n[1]; i++) o.push(i);
      else n.forEach((y) => o.push(y));
    });
    return Array.from(new Set(o)).filter((y) => y < 400).slice(0, 25);
  },
  videolar(text) {
    const t = " " + YTS.duz(text).replace(/https?:\S+/g, " ").replace(/[–—]/g, "-").replace(/\b(\d{1,3})\.\s?(?=\d{1,3}\s*\.)/g, "$1, ").replace(/\s+/g, " ") + " ", izle = /\bizle|\bdinle|\bvideo|\byoutube|\bkamp|\bkanal/.test(t), yok = { l: [], tur: "" };
    const N = "\\d{1,3}(?:\\s*\\.)?", A = N + "(?:\\s*(?:-|,|&|\\+|\\bve\\b|\\bile\\b)\\s*" + N + ")*", B = "(?:\\s*\\/\\s*\\d+)?";
    const tamam = (l, tur) => tur === "gun" && !/\bkamp|\bgunde\b/.test(t) || tur === "ders" && !izle || !l.length ? null : { l, tur };
    let m = t.match(new RegExp("(?:^|[^\\d.,/-])(" + A + ")" + B + "\\s*(video|bolum|kisim|part|ders|gun)(?!de\\b|luk)[a-z]*(?!\\s*\\d)"));
    if (m) {
      const l = this.sayilar(m[1]), sira = /\.\s*$/.test(m[1].trim()) || /[-,&+]|\bve\b|\bile\b/.test(m[1]) || /\/\s*\d/.test(m[0]);
      if (!sira && l.length === 1) {
        if (m[2] === "video" && l[0] <= 12) return { adet: l[0], l: [], tur: "video" };
      } else {
        const r = tamam(l, m[2]);
        if (r) return r;
      }
    }
    const SON = "(?!\\s*\\.?\\s*(?:soru|test|sayfa|sf\\b|dk\\b|dakika|saat|adet|tane|deneme|hafta|sinif|derece|dunya|yuzyil|yy\\b|unite|fasikul|foy|kez|defa|\\d))";
    m = t.match(new RegExp("\\b(video|bolum|kisim|part|ders|gun)(?:lar|ler)?\\s*[-:.]?\\s*(?:no\\s*[:.]?\\s*)?(" + A + ")" + B + SON));
    if (m) {
      const r = tamam(this.sayilar(m[2]), m[1]);
      if (r) return r;
    }
    if (izle) {
      m = t.match(new RegExp("([a-z)]{3,})\\s+(" + A + ")" + B + SON + "(?=\\s|$|[).,;])"));
      if (m && !/^(sayfa|sf|test|soru|unite|hafta|fasikul|foy|sinif|tyt|ayt|yks)/.test(m[1])) {
        const l = this.sayilar(m[2]);
        if (l.length && l.every((y) => y < 100)) return { l, tur: "video" };
      }
    }
    return yok;
  },
  /* ---------- eski sürümün yanlış eşleştirdiği görevler ----------
     Yalnız kendiliğinden konmuş ders ve konu değişir; öğrencinin elle seçtiğine (km) dokunulmaz. */
  eskiMi(t) {
    const w = wordsOf(t.text), st = w.map((y) => y.slice(0, 5));
    return Object.values(libIndex()).some((x) => {
      if (!x || x.name !== t.topic) return false;
      const k = topicKey(x.match || x.name);
      return k.some((a) => a.exact ? w.includes(a.w) : st.includes(a.w));
    });
  },
  geciyor(t) {
    const c = this.liste().find((x) => x.ad === t.topic && x.s === t.subject), l = YTS.ham(this.duz(t.text).replace(KNU_AD, " "));
    return !!c && c.f.some((f) => f.k.every((a) => l.some((z) => YTS.ayni(a, z))));
  },
  duzelt(t) {
    if (!t || !t.text || t.km || t.src === "focus") return null;
    const b = this.bul(t.text);
    let y = null;
    if (t.topic) {
      if (!this.eskiMi(t) || this.geciyor(t)) return null;
      y = b ? { s: b.s, k: b.k } : { s: this.dersler(this.duz(t.text))[0] || "", k: "" };
    } else if (!t.subject) {
      if (b && b.kesin) y = { s: b.s, k: b.k };
    } else {
      const oto = dersEski(t.text) === t.subject;
      if (oto && !(b && b.kesin)) y = { s: "", k: "" };
      else if (oto && b.s !== t.subject) y = { s: b.s, k: b.k };
      else {
        const c = this.bul(t.text, { s: t.subject });
        if (c && c.k) y = { s: c.s, k: c.k };
      }
    }
    return y && (y.s !== (t.subject || "") || y.k !== (t.topic || "")) ? y : null;
  },
  /* 3.18 ve öncesinde görev bitince konu takibinde işaretlenen konu ("elektron" ile "elektrostatik" aynı sanılıyordu) */
  eskiMuf(t) {
    const s = canonSubject(t.subject || dersEski(t.text || "")), w = wordsOf(t.topic || t.text || ""), st = w.map((y) => y.slice(0, 5));
    let best = null, bw = 0;
    mufList((DB.d.profile || {}).track).forEach((g) => {
      if (s && g.subject !== s) return;
      g.topics.forEach((x) => {
        const k = topicKey(x.name);
        if (!k.length || !k.every((a) => a.exact ? w.includes(a.w) : st.includes(a.w))) return;
        const n = k.reduce((a, b) => a + b.w.length, 0);
        if (n > bw) {
          bw = n;
          best = { id: x.id, name: x.name, s: g.subject };
        }
      });
    });
    return best;
  },
  /* bütün haftalar bir kez gözden geçirilir; ne değiştiği DB.d.knd içinde kalır, geri alınabilir */
  yenile() {
    if (DB.d.knv >= 1 || !Object.keys(LIB.topics || {}).length) return 0;
    const d = [], isaret = [], td = DB.d.topicsDone = DB.d.topicsDone || {};
    let yan = 0;
    Object.keys(DB.d.weeks || {}).forEach((wk) => ((DB.d.weeks[wk] || {}).tasks || []).forEach((t) => {
      if (t.done && t.doneOn && !t.km) {
        const e = this.eskiMuf(t);
        if (e && td[e.id] === t.doneOn && !this.geciyor({ text: t.text || "", topic: e.name, subject: e.s })) isaret.push([e.id, t.doneOn]);
      }
      const y = this.duzelt(t);
      if (!y) return;
      if (t.topic || t.subject) yan++;
      d.push([wk, t.id, t.subject || "", t.topic || "", y.s, y.k]);
      t.subject = y.s;
      t.topic = y.k;
    }));
    isaret.forEach(([id]) => {
      delete td[id];
    });
    if (isaret.length) Object.keys(DB.d.weeks || {}).forEach((wk) => ((DB.d.weeks[wk] || {}).tasks || []).forEach((t) => {
      const e = t.done && t.doneOn && mufEs(t);
      if (e && !td[e.id] && isaret.some((x) => x[0] === e.id)) td[e.id] = t.doneOn;
    }));
    DB.d.knv = 1;
    if (d.length || isaret.length) DB.d.knd = { g: d.slice(-400), i: isaret };
    DB.save();
    return { n: d.length, yan, i: isaret.length };
  },
  geriAl() {
    const k = DB.d.knd || {}, td = DB.d.topicsDone || {};
    (k.g || []).forEach((r) => {
      const t = DB.task(r[0], r[1]);
      if (t && (t.subject || "") === r[4] && (t.topic || "") === r[5]) {
        t.subject = r[2];
        t.topic = r[3];
      }
    });
    (k.i || []).forEach(([id, on]) => {
      td[id] = on;
    });
    delete DB.d.knd;
    DB.save();
  }
};
function knuElle(text, s, k) {
  if (!s) return false;
  const b = KNU.bul(text);
  if (b && b.s === s && (!k || b.k === k)) return false;
  if (!KNU.ogren(text, s, k)) return true;
  const l = [];
  Object.keys(DB.d.weeks).filter((w) => w >= thisWeek()).forEach((w) => DB.d.weeks[w].tasks.forEach((t) => {
    if (t.km || t.done) return;
    const y = KNU.bul(t.text);
    if (y && y.ogr && (t.subject !== y.s || y.k && t.topic !== y.k)) l.push([t, y]);
  }));
  if (l.length) setTimeout(() => toast("Buna benzeyen ".concat(l.length, " görev daha var"), { label: "Onları da düzelt", fn: () => {
    l.forEach(([t, y]) => {
      t.subject = y.s;
      t.topic = y.k;
    });
    DB.save();
    render();
    toast(l.length + " görev düzeltildi");
  } }), 700);
  return true;
}
const knuBelirsiz = (wk) => {
  const w = DB.week(wk);
  return w ? w.tasks.filter((t) => !t.subject && !t.tk && t.src !== "focus" && !t.km && !/deneme/i.test(t.text || "")) : [];
};
const knuSerit = (wk) => {
  const n = knuBelirsiz(wk).length;
  return n ? '<button class="knu-serit" data-act="knu-sec" data-w="'.concat(wk, '"><span>').concat(n === 1 ? "Bir görevin" : n + " görevin", " dersi belli değil</span><strong>Dersini seç</strong></button>") : "";
};
function knuSheet(wk) {
  const l = knuBelirsiz(wk);
  if (!l.length) {
    toast("Bütün görevlerin dersi belli.");
    return;
  }
  const box = openSheet("Görevlerin dersi", '<p class="hint">Bir kez seçmen yeter. Aynı kitap ya da ders sonraki haftalarda kendiliğinden tanınır.</p><ul class="knu-l">'.concat(l.map((t, i) => '<li><label for="knu-'.concat(i, '">').concat(esc(t.label || sentence(t.text)), '<span class="hint">').concat(DAYS[t.day], '</span></label><select id="knu-').concat(i, '" data-id="').concat(esc(t.id), '"><option value="">Seç</option>').concat(SUBJ_ORDER.map((s) => "<option>".concat(esc(s), "</option>")).join(""), '<option value="-">Ders değil</option></select></li>')).join(""), '</ul><div class="row"><button class="btn primary" id="knu-ok">Tamam</button></div>'));
  const L = Array.from(box.querySelectorAll("select[data-id]"));
  L.forEach((e) => e.addEventListener("change", () => {
    const t = DB.task(wk, e.dataset.id), v = e.value;
    if (!t || !v) return;
    if (v === "-") t.km = 1;
    else {
      delete t.km;
      KNU.ogren(t.text, v, "");
      const b = KNU.bul(t.text, { s: v });
      t.subject = b && b.k ? b.s : v;
      t.topic = b && b.k || "";
      L.forEach((o) => {
        if (o === e || o.value) return;
        const u = DB.task(wk, o.dataset.id), y = u && KNU.bul(u.text);
        if (y && y.ogr) {
          u.subject = y.s;
          u.topic = y.k;
          o.value = y.s;
          o.closest("li").classList.add("ok");
        }
      });
    }
    e.closest("li").classList.add("ok");
    DB.save();
  }));
  $("#knu-ok", box).addEventListener("click", () => {
    closeSheet();
    render();
  });
}
function knuSecenek(s, sec) {
  const l = KNU.liste().filter((t) => t.s === s), op = (t) => "<option".concat(t.ad === sec ? " selected" : "", ">").concat(esc(t.ad), "</option>"), g = ["TYT", "AYT", "YDT"].map((x) => {
    const a = l.filter((t) => !t.ust && t.x[0] === x);
    return a.length ? '<optgroup label="'.concat(x, '">').concat(a.map(op).join(""), "</optgroup>") : "";
  }).join("");
  const alt = l.filter((t) => t.ust || !t.x.length);
  return g + (alt.length ? '<optgroup label="Alt konular">'.concat(alt.map(op).join(""), "</optgroup>") : "") + (sec && !l.some((t) => t.ad === sec) ? "<option selected>".concat(esc(sec), "</option>") : "");
}
