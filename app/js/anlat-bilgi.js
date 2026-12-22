/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * anlat-bilgi.js: hazır özeti olmayan konuların temel fikirleri ve sözlü soruları (öğretmen modu, anlat.js).
 * Biçim: "# Ders|Konu / Ders|Konu" başlık, "Ad: açıklama" temel fikir, "? soru | cevap/öbür söyleyişi" sözlü soru.
 */
'use strict';

const ANL_BILGI = `
# Türkçe|Ses Bilgisi
Büyük ünlü uyumu: Sözcükte kalın ünlüden sonra kalın, ince ünlüden sonra ince ünlü gelir.
Ünsüz yumuşaması: Sondaki p, ç, t, k ünsüzleri ünlüyle başlayan ek alınca b, c, d, ğ olur: kitap, kitabı.
Ünsüz benzeşmesi: Sert ünsüzle biten sözcüğe gelen ekin c, d, g sesi ç, t, k olur: sınıfta, ağaççı.
Ünlü düşmesi: İkinci hecedeki dar ünlü, ünlüyle başlayan ek gelince düşer: burun, burnu.
Ünlü daralması: Sondaki a ve e, -yor ekinden önce daralıp ı, i, u, ü olur: bekliyor.
Kaynaştırma: İki ünlü yan yana gelince araya y, ş, s, n ünsüzlerinden biri girer.
Ulama: Ünsüzle biten sözcüğü, ünlüyle başlayan sözcüğe bağlayarak okumaktır.
? "Kitabı" sözcüğünde hangi ses olayı vardır? | Ünsüz yumuşaması
? "Ağzım" sözcüğünde hangi ses olayı vardır? | Ünlü düşmesi
? "Söylüyor" sözcüğünde hangi ses olayı vardır? | Ünlü daralması
? "Sokakta" sözcüğünde hangi ses olayı vardır? | Ünsüz benzeşmesi
# Türkçe|Yazım Kuralları
De bağlacı: Cümleden çıkarılınca anlam bozulmuyorsa bağlaçtır ve ayrı yazılır; ek olan -de bitişiktir.
Ki bağlacı: Bağlaç olan ki ayrı, ek olan -ki bitişik yazılır; sanki, oysaki, mademki kalıplaştığı için bitişiktir.
Soru eki: Mı, mi her zaman ayrı yazılır; ondan sonra gelen ekler soru ekine bitişir.
Büyük harf: Cümle başları, özel adlar ve belirli bir tarihi bildiren ay ve gün adları büyük harfle başlar.
Sayıların yazımı: Birden çok sözcükten oluşan sayılar ayrı yazılır: yirmi beş.
Birleşik sözcük: Ses düşmesi, ses türemesi ya da anlam kayması varsa bitişik yazılır: kaybolmak, hissetmek, hanımeli.
Kesme işareti: Özel adlara gelen çekim ekleri kesmeyle ayrılır; kurum adlarına gelen ekler ayrılmaz.
? "Sen de gel" cümlesindeki "de" ayrı mı yazılır, bitişik mi? | Ayrı
? Soru eki "mi" ayrı mı yazılır, bitişik mi? | Ayrı
? "Hissetmek" sözcüğünün bitişik yazılmasının nedeni hangi ses olayıdır? | Ses türemesi/Ünsüz türemesi | Ses düşmesi/Ünsüz yumuşaması/Ünsüz benzeşmesi/Ünlü düşmesi
# Türkçe|Fiilimsiler
Fiilimsi: Fiilden türeyip cümlede isim, sıfat ya da zarf görevi yapan sözcüktür; kip ve kişi eki almaz.
İsim-fiil: -ma, -ış, -mak ekleriyle kurulur: okumak, gülüş.
Sıfat-fiil: -an, -ası, -mez, -ar, -dik, -ecek, -miş ekleriyle kurulur ve bir ismi niteler: gelen yolcu.
Zarf-fiil: -ıp, -arak, -ınca, -ken, -madan gibi eklerle kurulur; eylemin zamanını ya da durumunu bildirir.
Yan cümlecik: Fiilimsi bir yan cümle kurar, cümle girişik birleşik cümle olur.
Kalıcı isim: Dondurma, çakmak gibi sözcükler nesne adı olduğu için fiilimsi sayılmaz.
? "Koşarak geldi" cümlesindeki "koşarak" hangi fiilimsi türüdür? | Zarf-fiil/Ulaç
? "Gülen çocuk" sözündeki "gülen" hangi fiilimsi türüdür? | Sıfat-fiil/Ortaç
? "Yüzmeyi severim" cümlesindeki "yüzmeyi" hangi fiilimsi türüdür? | İsim-fiil
# Türkçe|Cümle Türleri
Yüklemin türü: Yüklemi çekimli fiil olan cümle fiil cümlesi, ek fiil almış isim olan cümle isim cümlesidir.
Yüklemin yeri: Yüklem sondaysa kurallı, sonda değilse devrik, hiç yoksa eksiltili cümledir.
Basit cümle: Tek yüklemi olan, içinde fiilimsi bulunmayan cümledir.
Birleşik cümle: Bir temel cümleyle en az bir yan cümleden oluşur; fiilimsiyle kurulana girişik birleşik denir.
Sıralı cümle: Birden çok yargının virgül ya da noktalı virgülle sıralanmasıdır.
Bağlı cümle: Yargıların ve, ama, çünkü gibi bağlaçlarla bağlanmasıdır.
Anlamına göre cümle: Olumlu, olumsuz, soru ve ünlem cümlesi diye ayrılır.
? Yüklemi sonda olmayan cümleye ne denir? | Devrik cümle
? Yüklemi söylenmemiş cümleye ne denir? | Eksiltili cümle
? Yargıları bağlaçla bağlanmış cümleye ne denir? | Bağlı cümle
# Matematik|Sayı Basamakları
Basamak değeri: Rakamın, bulunduğu basamağın değeriyle çarpımıdır; 352'de 5'in basamak değeri 50'dir.
Sayı değeri: Rakamın, basamağına bakılmadan kendi değeridir.
Çözümleme: İki basamaklı ab sayısı 10a + b, üç basamaklı abc sayısı 100a + 10b + c diye yazılır.
Rakamların yer değiştirmesi: ab ile ba sayılarının toplamı 11 · (a + b), farkı 9 · (a − b) olur.
İlk rakam: Bir sayının ilk rakamı sıfır olamaz.
? 352 sayısında 5'in basamak değeri kaçtır? | 50
? Rakamları farklı en küçük üç basamaklı doğal sayı kaçtır? | 102
? İki basamaklı kaç doğal sayı vardır? | 90
# Matematik|Üslü Sayılar
Üs: Bir sayının kendisiyle kaç kez çarpılacağını gösterir.
Sıfırıncı kuvvet: Sıfırdan farklı her sayının sıfırıncı kuvveti 1'dir.
Negatif üs: Sayının çarpmaya göre tersi alınır, üs pozitif olur.
Üslülerde çarpma: Tabanlar aynıysa üsler toplanır; üsler aynıysa tabanlar çarpılır.
Üslülerde bölme: Tabanlar aynıysa payın üssünden paydanın üssü çıkarılır.
Üssün üssü: Üsler birbiriyle çarpılır.
Negatif taban: Çift kuvveti pozitif, tek kuvveti negatiftir.
Üslü denklem: Tabanlar eşitlenince üsler de eşitlenir.
? Sıfırdan farklı bir sayının sıfırıncı kuvveti kaçtır? | 1
? 2 üzeri 10 kaçtır? | 1024
? 3 üzeri 4 kaçtır? | 81
? Tabanları aynı iki üslü sayı çarpılırken üslere ne yapılır? | Toplanır
# Matematik|Köklü Sayılar
Karekök: Karesi verilen sayıya eşit olan, negatif olmayan sayıdır.
Rasyonel üs: Köklü sayı üslü sayı olarak yazılabilir; kökün derecesi üssün paydası olur.
Kök dışına çıkarma: Kök içi tam kare bir çarpana ayrılır, tam karenin kökü dışarı çıkar.
Köklülerde toplama: Yalnız kök içleri ve dereceleri aynı olan terimler toplanıp çıkarılır.
Köklülerde çarpma: Dereceler aynıysa kök içleri çarpılır.
Eşlenik: Paydayı kökten kurtarmak için pay ve payda eşlenikle çarpılır, iki kare farkı oluşur.
Karenin kökü: x² ifadesinin karekökü, x'in mutlak değeridir.
? 144'ün karekökü kaçtır? | 12
? Paydayı kökten kurtarmak için pay ve payda neyle çarpılır? | Eşlenikle/Eşleniğiyle
? Karekök 50, kök dışına çıkarılınca kaç kök 2 olur? | 5
# Matematik|Çarpanlara Ayırma
Ortak çarpan: Bütün terimlerde bulunan çarpan parantez dışına alınır.
Gruplandırma: Terimler ikişerli gruplanır, sonra ortak parantez dışarı alınır.
İki kare farkı: a² − b² = (a − b) · (a + b)
Tam kare: (a + b)² = a² + 2ab + b²; ortadaki terim çarpımın iki katıdır.
İki küp toplamı: a³ + b³ = (a + b) · (a² − ab + b²)
Üç terimli: x² + bx + c ifadesinde çarpımları c, toplamları b olan iki sayı aranır.
Sadeleştirme: Pay ve payda çarpanlara ayrılınca ortak çarpanlar birbirini götürür.
? a² − b² ifadesi hangi özdeşlikle çarpanlarına ayrılır? | İki kare farkı | İki küp farkı/Tam kare/İki kare toplamı
? Toplamları 7, çarpımları 12 olan iki sayı hangileridir? | 3 ve 4
? 99 çarpı 101 kaçtır? İki kare farkını düşün. | 9999
# Matematik|Oran ve Orantı
Oran: Aynı türden iki çokluğun bölünerek karşılaştırılmasıdır, birimsizdir.
Orantı: İki ya da daha çok oranın eşitliğidir; içler çarpımı dışlar çarpımına eşittir.
Doğru orantı: Biri artarken öbürü aynı oranda artar, bölümleri sabittir.
Ters orantı: Biri artarken öbürü aynı oranda azalır, çarpımları sabittir.
Orantı sabiti: Eşit oranların ortak değeridir, k ile gösterilir.
Aritmetik ortalama: Sayıların toplamının sayı adedine bölümüdür.
Geometrik ortalama: İki sayının çarpımının kareköküdür.
? Bölümleri sabit olan iki çokluk doğru mu orantılıdır, ters mi? | Doğru orantılı
? Çarpımları sabit olan iki çokluk doğru mu orantılıdır, ters mi? | Ters orantılı
? 4 ile 9'un geometrik ortalaması kaçtır? | 6
# Matematik|Sayı Problemleri
Denklem kurma: Bilinmeyene x denir, cümle matematik diline çevrilir.
Katı ve fazlası: Bir sayının 3 katının 5 fazlası 3x + 5 diye yazılır.
İki bilinmeyen: İki koşul varsa iki denklem kurulur; yok etme ya da yerine koymayla çözülür.
Ağaç dikme: Yolun başına ve sonuna da dikilirse ağaç sayısı aralık sayısından bir fazladır.
Sıra soruları: Baştan ve sondan sırası toplanır, 1 çıkarılırsa sıradaki kişi sayısı bulunur.
Sağlama: Bulunan değer problemde yerine konur, asıl ne sorulduğuna bir daha bakılır.
? Baştan 5., sondan 8. sırada olan birinin sırasında kaç kişi vardır? | 12
? 3 katının 4 eksiği 11 olan sayı kaçtır? | 5
? 20 metrelik yola, başına ve sonuna da olmak üzere 4 metre arayla kaç ağaç dikilir? | 6
# Matematik|Kesir Problemleri
Uygun değer verme: Bilinmeyene paydaların ortak katı verilirse kesirli işlem kalmaz.
Kalanın kesri: "Kalanın" denince kesir bütünden değil, geriye kalandan alınır.
Bir sayının kesri: Sayı paydaya bölünür, payla çarpılır.
Bütünü bulma: Verilen parça paya bölünür, paydayla çarpılır.
Kalan kesir: Harcanan kesir 1'den çıkarılır.
? 60'ın dörtte üçü kaçtır? | 45
? Üçte ikisi 40 olan sayı kaçtır? | 60
? 90 liranın önce üçte biri, sonra kalanın yarısı harcanırsa kaç lira kalır? | 30
# Matematik|Yaş Problemleri
Yaş farkı: İki kişinin yaş farkı yıllar geçse de değişmez.
Yaşlar toplamı: n kişinin yaşları toplamı her yıl n artar.
Geçmiş ve gelecek: t yıl önceki yaş x − t, t yıl sonraki yaş x + t olur.
Yaş tablosu: Kişiler satırlara, zamanlar sütunlara yazılınca denklem kolay kurulur.
Doğum yılı: İçinde bulunulan yıldan yaş çıkarılarak bulunur.
? 3 kişinin yaşları toplamı 5 yılda kaç artar? | 15
? İki kardeşin yaş farkı 4 ise 10 yıl sonra yaş farkları kaç olur? | 4
? Anne 35, kızı 11 yaşında. Kaç yıl sonra annenin yaşı kızının yaşının 3 katı olur? | 1
# Matematik|Yüzde, Kâr ve Zarar Problemleri
Yüzde: Bir sayının yüzde a'sı, sayının a bölü 100 ile çarpımıdır.
Maliyet: Ürünün satıcıya geliş fiyatıdır; kâr ve zarar yüzdesi maliyet üzerinden hesaplanır.
Kâr: Satış fiyatından maliyet çıkarılarak bulunur.
İndirim: Etiket fiyatı üzerinden hesaplanır.
Art arda değişim: Yüzde 20 zam ile yüzde 20 indirim birbirini götürmez, sonuç yüzde 4 azalır.
Fiyata 100 deme: Fiyat verilmemişse 100 alınıp işlem yapılır.
? 200'ün yüzde 15'i kaçtır? | 30
? 80 liraya alınıp 100 liraya satılan üründe kâr yüzde kaçtır? | 25
? Yüzde 20 zamdan sonra yüzde 20 indirim yapılırsa fiyat ilk hâline göre yüzde kaç azalır? | 4
# Matematik|Karışım Problemleri
Karışım oranı: Karışımdaki maddenin toplam miktara bölümüdür.
Saf madde miktarı: Toplam miktar yüzdeyle çarpılınca bulunur.
Karıştırma denklemi: Her kabın miktarı yüzdesiyle çarpılıp toplanır; toplam miktar çarpı son yüzdeye eşittir.
Su ekleme: Tuz miktarı değişmez, tuz yüzdesi azalır.
Buharlaştırma: Yalnız su azalır, tuz aynı kalır, tuz yüzdesi artar.
Saf madde ekleme: Eklenen maddenin yüzdesi 100 alınır.
? 200 gram yüzde 10'luk tuzlu suda kaç gram tuz vardır? | 20
? Eşit miktarda yüzde 20'lik ve yüzde 40'lık tuzlu su karışırsa yüzde kaçlık olur? | 30
? Tuzlu suya su eklenirse tuz yüzdesi artar mı, azalır mı? | Azalır
# Matematik|Hareket Problemleri
Yol formülü: Yol, hız ile zamanın çarpımıdır.
Karşılıklı hareket: Birbirine doğru giden araçların hızları toplanır; aradaki yol hızlar toplamına bölünür.
Aynı yönlü hareket: Arkadaki öndekine hızların farkıyla yaklaşır.
Ortalama hız: Toplam yolun toplam zamana bölümüdür, hızların ortalaması değildir.
Tünel geçme: Tren, tünelin boyu ile kendi boyunun toplamı kadar yol alınca tünelden çıkar.
Akıntı: Akıntı yönünde hızlar toplanır, akıntıya karşı çıkarılır.
? Saatte 80 kilometre hızla 3 saatte kaç kilometre yol alınır? | 240
? Aralarında 300 kilometre olan araçlar 60 ve 90 kilometre hızla birbirine giderse kaç saat sonra karşılaşır? | 2
? Aynı yolu saatte 60 ile gidip 30 ile dönen aracın ortalama hızı kaçtır? | 40
# Matematik|İşçi ve Havuz Problemleri
Birim iş: Bir işi a günde bitiren kişi, bir günde işin a'da birini yapar.
Birlikte çalışma: Bir günde yapılan işler toplanır: 1/a + 1/b.
Boşaltan musluk: Havuzu boşaltan musluğun payı çıkarılır.
Ortak kat verme: İşin tamamına günlerin ortak katı verilirse kesirden kurtulunur.
İşçi ve süre: Ters orantılıdır; işçi sayısı artınca süre azalır.
? Bir işi biri 6, öbürü 3 günde bitiriyorsa birlikte kaç günde bitirirler? | 2
? Dolduran musluk 4, boşaltan 12 saatte işini yapıyorsa ikisi açıkken boş havuz kaç saatte dolar? | 6
? 5 işçinin 12 günde bitirdiği işi 6 işçi kaç günde bitirir? | 10
# Matematik|Grafik Problemleri
Sütun grafiği: Çoklukları karşılaştırmak için kullanılır.
Çizgi grafiği: Bir çokluğun zamanla değişimini gösterir.
Daire grafiği: Bütünün parçalarını gösterir; bütün 360 derecedir.
Dilimin açısı: Parçanın bütüne oranı 360 ile çarpılır.
Eksenleri okuma: Önce eksenlerin neyi gösterdiğine ve birimlerine bakılır.
Grafiğin eğimi: Çizgi grafiğinde değişim hızını verir.
? Daire grafiğinde dörtte birlik dilimin açısı kaç derecedir? | 90
? Zamanla değişimi en iyi hangi grafik gösterir? | Çizgi grafiği | Sütun grafiği/Daire grafiği
? Daire grafiğinde 72 derecelik dilim bütünün yüzde kaçıdır? | 20
# Matematik|Kümeler
Küme: İyi tanımlanmış, birbirinden farklı nesnelerin topluluğudur.
Alt küme: Bütün elemanları başka bir kümede bulunan kümedir; n elemanlı kümenin 2 üssü n alt kümesi vardır.
Öz alt küme: Kümenin kendisi dışındaki alt kümeleridir.
Birleşim: İki kümenin bütün elemanlarıdır; eleman sayısı, toplamdan kesişim çıkarılarak bulunur.
Kesişim: İki kümede ortak olan elemanlardır.
Fark: Birinci kümede olup ikincide olmayan elemanlardır.
Tümleyen: Evrensel kümede olup kümede olmayan elemanlardır.
Boş küme: Elemanı olmayan kümedir, her kümenin alt kümesidir.
? 5 elemanlı kümenin kaç alt kümesi vardır? | 32
? Elemanı olmayan kümeye ne denir? | Boş küme
? Ortak elemanı olmayan iki kümeye ne denir? | Ayrık kümeler
# Matematik|Mantık / Felsefe|Sembolik Mantık
Önerme: Doğru ya da yanlış kesin bir hüküm bildiren ifadedir.
Önermenin değili: Olumsuzudur, doğruluk değerini tersine çevirir.
Ve bağlacı: İki önerme de doğruysa doğru, yoksa yanlıştır.
Veya bağlacı: En az biri doğruysa doğrudur, ikisi de yanlışsa yanlıştır.
Koşullu önerme: Yalnız birinci doğru, ikinci yanlışken yanlıştır; ise bağlacıyla kurulur.
İki yönlü koşul: İki önermenin doğruluk değeri aynıysa doğrudur; ancak ve ancak diye okunur.
De Morgan kuralı: "p ve q" önermesinin değili, "p değil veya q değil" önermesidir.
Niceleyici: Her ve bazı sözcükleridir; "her" ile kurulan önermenin değili "bazı" ile kurulur.
? 3 önermenin doğruluk tablosunda kaç satır vardır? | 8
? "İse" bağlacıyla kurulan önerme yanlışsa birinci önerme doğru mudur, yanlış mıdır? | Doğru
? Her durumda doğru olan bileşik önermeye ne denir? | Totoloji
? Her durumda yanlış olan bileşik önermeye ne denir? | Çelişki
# Matematik|Fonksiyonlar
Fonksiyon: Tanım kümesindeki her elemanı, değer kümesinde yalnız bir elemana eşleyen bağıntıdır.
Görüntü kümesi: Tanım kümesindeki elemanların eşlendiği değerlerin kümesidir.
Bire bir fonksiyon: Farklı elemanların görüntüleri de farklıdır.
Örten fonksiyon: Değer kümesinde açıkta eleman kalmaz.
Bileşke fonksiyon: Bir fonksiyonun sonucu öbür fonksiyonun girdisi olur; sıra değişirse sonuç değişebilir.
Ters fonksiyon: Girdi ile çıktının yerini değiştirir; yalnız bire bir ve örten fonksiyonlarda vardır.
Düşey doğru testi: Her düşey doğru grafiği en çok bir noktada kesiyorsa grafik bir fonksiyona aittir.
Birim fonksiyon: Her elemanı kendisine eşler.
? Her elemanı kendisine eşleyen fonksiyona ne denir? | Birim fonksiyon | Sabit fonksiyon/Doğrusal fonksiyon/Ters fonksiyon
? Bir grafiğin fonksiyon olup olmadığı hangi doğrularla anlaşılır? | Düşey doğrularla | Yatay doğrularla
? f(x) = 2x + 3 ise f(4) kaçtır? | 11
# Matematik|Polinomlar
Polinom: Değişkenin üsleri doğal sayı olan terimlerin toplamıdır.
Polinomun derecesi: Değişkenin en büyük üssüdür.
Baş katsayı: En büyük dereceli terimin katsayısıdır.
Sabit terim: x yerine 0 yazılarak bulunur.
Katsayılar toplamı: x yerine 1 yazılarak bulunur.
Kalan teoremi: P(x) polinomunun x − a ile bölümünden kalan P(a) olur.
Çarpan: P(a) sıfırsa x − a, polinomun bir çarpanıdır.
? Katsayılar toplamını bulmak için x yerine kaç yazılır? | 1
? Sabit terimi bulmak için x yerine kaç yazılır? | 0
? x² − 3x + 5 polinomunun x − 2 ile bölümünden kalan kaçtır? | 3
# Matematik|İkinci Dereceden Denklemler
Genel biçim: ax² + bx + c = 0; burada a sıfır olamaz.
Diskriminant: Δ = b² − 4ac; köklerin varlığını ve sayısını belirler, delta diye okunur.
Kök durumu: Delta pozitifse iki farklı kök, sıfırsa çakışık kök vardır; negatifse gerçek kök bulunmaz.
Kökler toplamı: −b/a kadardır.
Kökler çarpımı: c/a kadardır.
Çarpanlara ayırarak çözme: Çarpım sıfırsa çarpanlardan en az biri sıfırdır.
? Delta sıfırsa denklemin kaç farklı gerçek kökü vardır? | 1
? x² − 7x + 10 = 0 denkleminin kökler toplamı kaçtır? | 7
? x² − 7x + 10 = 0 denkleminin kökler çarpımı kaçtır? | 10
# Matematik|İkinci Dereceden Eşitsizlikler
İşaret tablosu: Kökler sayı doğrusuna yazılır, aralıkların işareti belirlenir.
Baş katsayının işareti: Kökler arasında ifade baş katsayıyla ters, köklerin dışında aynı işaretlidir.
Çift katlı kök: Bu kökün iki yanında işaret değişmez.
Negatif delta: İfade her x için baş katsayıyla aynı işaretlidir.
Paydanın kökü: Paydayı sıfır yapan değer çözüm kümesine alınmaz.
Eşitliğin katılması: Küçük eşit ya da büyük eşit varsa payın kökleri çözüme katılır.
? Köklerin arasında ifade baş katsayıyla aynı mı işaretlidir, ters mi? | Ters işaretli | Aynı işaretli
? İki yanında işaret değişmeyen kök hangi köktür? | Çift katlı kök | Tek katlı kök
? x² < 9 eşitsizliğini kaç tam sayı sağlar? | 5
# Matematik|Parabol
Parabol: İkinci dereceden fonksiyonun grafiğidir.
Kolların yönü: Baş katsayı pozitifse yukarı, negatifse aşağı bakar.
Tepe noktası: Apsisi −b/2a olur; fonksiyonun en küçük ya da en büyük değerini verir.
Simetri ekseni: Tepe noktasından geçen düşey doğrudur.
x eksenini kesme: Delta pozitifse iki noktada keser, sıfırsa teğettir, negatifse kesmez.
y eksenini kesme: x yerine 0 yazılarak bulunur, c değerini verir.
? x² − 6x + 5 parabolünün tepe noktasının apsisi kaçtır? | 3
? Baş katsayısı negatif olan parabolün kolları ne yöne bakar? | Aşağı
? Parabol x eksenine teğetse delta kaçtır? | 0
# Matematik|Permütasyon
Toplama yoluyla sayma: Ayrı seçeneklerden yalnız biri seçilecekse sayılar toplanır.
Çarpma yoluyla sayma: Art arda yapılan seçimlerin sayıları çarpılır.
Faktöriyel: 1'den n'ye kadar doğal sayıların çarpımıdır; sıfır faktöriyel 1'dir.
Permütasyon: Sıranın önemli olduğu dizilişlerdir.
Yan yana dizilme: Yan yana olacaklar tek kişi sayılır, kendi aralarında da sıralanır.
Tekrarlı permütasyon: Toplam dizilişin sayısı, aynı olan ögelerin faktöriyeline bölünür.
? 4 kişi yan yana kaç farklı şekilde dizilir? | 24
? Sıfır faktöriyel kaçtır? | 1
? 3 gömlek ve 4 pantolonla kaç farklı kıyafet oluşur? | 12
# Matematik|Kombinasyon
Kombinasyon: Sıranın önemsiz olduğu seçimlerdir.
Kombinasyon formülü: n faktöriyel, r faktöriyel ile n − r faktöriyelin çarpımına bölünür.
Permütasyondan farkı: Kombinasyonda yalnız seçim, permütasyonda hem seçim hem sıralama vardır.
Tamamlayan seçim: n kişiden r kişi seçmek, n − r kişiyi dışarıda bırakmakla aynı sayıdadır.
En az bir: Bütün durumlardan hiç bulunmadığı durum çıkarılarak bulunur.
Alt küme sayısı: n elemanlı kümenin r elemanlı alt kümeleri kombinasyonla sayılır.
? 5 kişiden 2 kişi kaç farklı şekilde seçilir? | 10
? 6 kişiden 4 kişi kaç farklı şekilde seçilir? | 15
? Sıranın önemsiz olduğu seçime ne denir? | Kombinasyon
# Matematik|Permütasyon, Kombinasyon, Binom
Permütasyon: Sıranın önemli olduğu dizilişlerdir.
Kombinasyon: Sıranın önemsiz olduğu seçimlerdir.
Faktöriyel: 1'den n'ye kadar doğal sayıların çarpımıdır; sıfır faktöriyel 1'dir.
Binom açılımı: (a + b) ifadesinin n. kuvvetinin açılımıdır, n + 1 terim bulunur.
Binom katsayısı: Kombinasyonla ya da Pascal üçgeniyle bulunur.
Katsayılar toplamı: Değişkenlerin yerine 1 yazılarak bulunur.
? (x + y) ifadesinin 5. kuvvetinin açılımında kaç terim vardır? | 6
? (2x + 1) ifadesinin küpünün açılımında katsayılar toplamı kaçtır? | 27
? 5'in 2'li kombinasyonu kaçtır? | 10
# Matematik|Olasılık
Örnek uzay: Bir deneyin bütün sonuçlarının kümesidir.
Olay: Örnek uzayın bir alt kümesidir.
Olasılık: İstenen durum sayısının bütün durumların sayısına bölümüdür; 0 ile 1 arasındadır.
Tümleyen olay: Olasılığı, 1'den olayın olasılığı çıkarılarak bulunur.
Bağımsız olaylar: Birinin gerçekleşmesi öbürünü etkilemez, olasılıkları çarpılır.
Ayrık olaylar: Birlikte gerçekleşemez, olasılıkları toplanır.
Koşullu olasılık: Bir olayın gerçekleştiği bilinirken öbürünün olasılığıdır; örnek uzay küçülür.
? İki zar atılınca örnek uzay kaç elemanlıdır? | 36
? Kesin olayın olasılığı kaçtır? | 1
? 3 para birlikte atıldığında kaç farklı sonuç vardır? | 8
# Matematik|Veri ve İstatistik
Aritmetik ortalama: Verilerin toplamının veri sayısına bölümüdür.
Medyan: Sıralanmış verilerde ortadaki değerdir; veri sayısı çiftse ortadaki ikisinin ortalamasıdır.
Mod: En çok tekrar eden değerdir, tepe değer de denir.
Açıklık: En büyük değer ile en küçük değerin farkıdır.
Standart sapma: Verilerin ortalamadan ne kadar uzaklaştığını gösterir; küçükse veriler birbirine yakındır.
Çeyrekler açıklığı: Üst çeyrek ile alt çeyreğin farkıdır.
? En çok tekrar eden değere ne denir? | Mod/Tepe değer
? 2, 3, 7, 8, 10 verilerinin medyanı kaçtır? | 7
? Verilerin ortalamadan uzaklaşmasını gösteren ölçü hangisidir? | Standart sapma
# Matematik|Trigonometri
Birim çember: Merkezi orijin, yarıçapı 1 olan çemberdir; noktanın apsisi kosinüs, ordinatı sinüstür.
Sinüs: Dik üçgende karşı dik kenarın hipotenüse oranıdır.
Kosinüs: Komşu dik kenarın hipotenüse oranıdır.
Tanjant: Karşı dik kenarın komşu dik kenara oranıdır; sinüsün kosinüse bölümüdür.
Temel özdeşlik: Aynı açının sinüsünün karesi ile kosinüsünün karesinin toplamı 1'dir.
Radyan: Yarıçap uzunluğundaki yayı gören açının ölçüsüdür; pi radyan 180 derecedir.
Sinüs teoremi: Her kenarın, karşısındaki açının sinüsüne oranı aynıdır.
Kosinüs teoremi: a² = b² + c² − 2bc · cos A; iki kenar ve aradaki açıdan üçüncü kenarı verir.
Periyot: Fonksiyonun kendini tekrar ettiği en küçük aralıktır; sinüs ve kosinüste 2 pi'dir.
? 30 derecenin sinüsü kaçtır? | Yarım/1 bölü 2/0,5
? Pi radyan kaç derecedir? | 180
? Aynı açının sinüsünün karesi ile kosinüsünün karesinin toplamı kaçtır? | 1
# Matematik|Logaritma
Logaritma: Tabanın hangi kuvvetinin verilen sayıya eşit olduğunu bulur.
Tanım koşulu: Taban pozitif ve 1'den farklı, logaritması alınan sayı pozitif olmalıdır.
Çarpımın logaritması: Logaritmaların toplamıdır.
Bölümün logaritması: Logaritmaların farkıdır.
Üssün öne gelmesi: Logaritması alınan sayının üssü katsayı olarak öne geçer.
Taban değiştirme: Logaritma, yeni bir ortak tabanda iki logaritmanın bölümü olarak yazılır.
Doğal logaritma: Tabanı e sayısı olan logaritmadır, ln ile gösterilir.
? 2 tabanında 32'nin logaritması kaçtır? | 5
? 1'in her tabanda logaritması kaçtır? | 0
? Tabanı yazılmayan logaritmanın tabanı kaçtır? | 10
# Matematik|Diziler
Dizi: Tanım kümesi pozitif tam sayılar olan fonksiyondur.
Genel terim: Terimin sırasından değerini veren kuraldır.
Aritmetik dizi: Ardışık terimler arasındaki fark sabittir.
Geometrik dizi: Ardışık terimlerin oranı sabittir.
Aritmetik dizinin toplamı: İlk ve son terimin toplamı, terim sayısının yarısıyla çarpılır.
Fibonacci dizisi: Her terim, kendinden önceki iki terimin toplamıdır.
Ortadaki terim: Aritmetik dizide, kendisine eşit uzaklıktaki iki terimin ortalamasıdır.
? İlk terimi 3, ortak farkı 4 olan aritmetik dizinin 5. terimi kaçtır? | 19
? Ardışık terimlerinin oranı sabit olan dizi hangisidir? | Geometrik dizi | Aritmetik dizi/Sabit dizi
? 1'den 20'ye kadar olan doğal sayıların toplamı kaçtır? | 210
# Matematik|Limit ve Süreklilik
Limit: x bir değere yaklaşırken fonksiyonun yaklaştığı değerdir.
Sağdan ve soldan limit: İkisi eşitse o noktada limit bulunur, eşit değilse bulunmaz.
Süreklilik: Fonksiyonun o noktadaki limiti görüntüsüne eşitse fonksiyon süreklidir.
Belirsizlik: Sıfır bölü sıfır çıkarsa çarpanlara ayırıp sadeleştirilir.
Polinomun limiti: x yerine değer doğrudan yazılır.
Süreksiz nokta: Grafikte kopma, sıçrama ya da delik olan yerdir.
? x, 2'ye giderken x² + 1 ifadesinin limiti kaçtır? | 5
? x, 3'e giderken x² − 9 bölü x − 3 ifadesinin limiti kaçtır? | 6
? Sıfır bölü sıfır çıkan limit durumuna ne denir? | Belirsizlik
# Matematik|Türev
Türev: Fonksiyonun bir noktadaki anlık değişim oranıdır.
Teğetin eğimi: Türev, grafiğe o noktada çizilen teğetin eğimini verir.
Kuvvet kuralı: Üs katsayı olarak öne gelir, üs bir azalır.
Sabitin türevi: Sabit sayının türevi sıfırdır.
Çarpımın türevi: Birincinin türevi çarpı ikinci, artı birinci çarpı ikincinin türevidir.
Bölümün türevi: Payın türevi çarpı payda eksi pay çarpı paydanın türevi, paydanın karesine bölünür.
Zincir kuralı: Bileşke fonksiyonda dıştakinin türevi içtekinin türeviyle çarpılır.
Hız ve ivme: Konumun türevi hızı, hızın türevi ivmeyi verir.
? Sabit bir sayının türevi kaçtır? | 0
? x³ fonksiyonunun x = 2 noktasındaki türevi kaçtır? | 12
? Konumun zamana göre türevi neyi verir? | Hızı
# Matematik|Türevin Uygulamaları
Artan fonksiyon: Türevin pozitif olduğu aralıkta fonksiyon artar.
Azalan fonksiyon: Türevin negatif olduğu aralıkta fonksiyon azalır.
Kritik nokta: Türevin sıfır olduğu ya da bulunmadığı noktadır.
Yerel maksimum: Türev pozitiften negatife geçerken oluşur.
Yerel minimum: Türev negatiften pozitife geçerken oluşur.
Teğet denklemi: Eğim türevle bulunur, nokta ve eğimle doğru yazılır.
En büyük ve en küçük değer problemi: Büyüklük tek değişkenle yazılır, türevi sıfıra eşitlenir.
? Türevi pozitif olan aralıkta fonksiyon artar mı, azalır mı? | Artar
? Çevresi 20 olan dikdörtgenin alanı en çok kaçtır? | 25
? Türev pozitiften negatife geçerse o noktada ne oluşur? | Yerel maksimum | Yerel minimum
# Matematik|İntegral
Belirsiz integral: Türevi verilen fonksiyonun kendisini bulmaktır.
İntegral sabiti: Sabitin türevi sıfır olduğu için sonuca C eklenir.
İntegralde kuvvet kuralı: Üs bir artırılır, ifade yeni üsse bölünür.
Değişken değiştirme: Karmaşık ifadeye u denir, du bulunur, integral u'ya göre alınır.
Türevle ilişkisi: Türev ile integral birbirinin tersi işlemlerdir.
? Belirsiz integralin sonuna ne eklenir? | İntegral sabiti/C sabiti
? Türevin tersi olan işlem hangisidir? | İntegral
? 4x³ ifadesinin integralinde x'in üssü kaç olur? | 4
# Matematik|Belirli İntegral ve Alan
Belirli integral: Bulunan fonksiyonda üst sınırın değerinden alt sınırın değeri çıkarılır.
Eğri altındaki alan: Eğri ile x ekseni arasındaki bölgenin alanı integralle bulunur.
Eksenin altındaki bölge: İntegral negatif çıkar, alan için işareti değiştirilir.
İki eğri arasındaki alan: Üstteki fonksiyondan alttaki çıkarılıp integrali alınır.
Sınırların yer değiştirmesi: Alt ve üst sınır yer değiştirirse integralin işareti değişir.
Riemann toplamı: Bölge ince dikdörtgenlere ayrılır, alanları toplanır.
? 0'dan 3'e kadar 2x fonksiyonunun integrali kaçtır? | 9
? Alt ve üst sınırı aynı olan integral kaçtır? | 0
? x ekseninin altındaki bölgede belirli integral pozitif mi çıkar, negatif mi? | Negatif
# Matematik|Karmaşık Sayılar
Sanal birim: Karesi −1 olan sayıdır, i ile gösterilir.
Karmaşık sayı: a + bi biçiminde yazılır; a gerçek kısım, b sanal kısımdır.
i sayısının kuvvetleri: Dörtte bir tekrar eder.
Eşlenik: Sanal kısmın işareti değiştirilerek bulunur.
Modül: Sayının başlangıç noktasına uzaklığıdır; a² + b² toplamının kareköküdür.
Karmaşık sayılarda toplama: Gerçek kısımlar kendi arasında, sanal kısımlar kendi arasında toplanır.
? i üzeri 4 kaçtır? | 1
? 3 + 4i sayısının modülü kaçtır? | 5
? Karmaşık sayının sanal kısmının işareti değişince ne elde edilir? | Eşleniği
# Geometri|Doğruda ve Üçgende Açılar / Geometri|Üçgende Açı
Ters açılar: Kesişen iki doğruda karşılıklı duran, ölçüleri eşit açılardır.
Tümler açılar: Ölçüleri toplamı 90 derece olan iki açıdır.
Bütünler açılar: Ölçüleri toplamı 180 derece olan iki açıdır.
Yöndeş açılar: Paralel iki doğruyu kesen doğruyla aynı yöne bakan eşit açılardır.
İç ters açılar: Paralel doğruların arasında, kesenin iki yanında kalan eşit açılardır.
Üçgenin iç açıları: Toplamları 180 derecedir.
Dış açı: Kendisine komşu olmayan iki iç açının toplamına eşittir.
İkizkenar üçgen: Eşit kenarların karşısındaki taban açıları eşittir.
? Üçgenin iç açıları toplamı kaç derecedir? | 180
? Eşkenar üçgenin bir iç açısı kaç derecedir? | 60
? Toplamları 90 derece olan iki açıya ne denir? | Tümler açılar | Bütünler açılar/Komşu açılar/Ters açılar
? Üçgenin dış açıları toplamı kaç derecedir? | 360
# Geometri|Üçgende Alan
Üçgenin alanı: Taban ile o tabana ait yüksekliğin çarpımının yarısıdır.
Sinüslü alan: İki kenar ile aralarındaki açının sinüsünün çarpımının yarısıdır.
Eşit yükseklikli üçgenler: Alanlarının oranı tabanlarının oranına eşittir.
Kenarortay ve alan: Kenarortay üçgeni eşit alanlı iki parçaya, üç kenarortay altı eşit parçaya böler.
Dik üçgenin alanı: Dik kenarların çarpımının yarısıdır.
Benzer üçgenlerin alanı: Alanlar oranı, benzerlik oranının karesidir.
? Tabanı 10, yüksekliği 6 olan üçgenin alanı kaçtır? | 30
? Dik kenarları 6 ve 8 olan dik üçgenin alanı kaçtır? | 24
? Benzerlik oranı 3 olan iki üçgenin alanları oranı kaçtır? | 9
# Geometri|Üçgende Benzerlik
Benzer üçgenler: Karşılıklı açıları eşit, karşılıklı kenarları orantılı üçgenlerdir.
Açı-açı benzerliği: İki açısı eşit olan üçgenler benzerdir.
Kenar-açı-kenar benzerliği: İki kenarı orantılı ve aradaki açısı eşit olan üçgenler benzerdir.
Temel benzerlik teoremi: Bir kenara paralel çizilen doğru öbür iki kenarı orantılı böler.
Kelebek benzerliği: Paralel iki doğru arasında çapraz kesişen doğruların oluşturduğu benzerliktir.
Tales teoremi: Paralel doğrular, kendilerini kesen doğrular üzerinde orantılı parçalar ayırır.
Benzerlik oranı: Çevreler oranı benzerlik oranına, alanlar oranı benzerlik oranının karesine eşittir.
? İki üçgenin benzer olması için en az kaç açısının eşit olması yeter? | 2
? Benzerlik oranı 2 olan üçgenlerin alanları oranı kaçtır? | 4
? Paralel iki doğru arasında çapraz oluşan benzerliğe ne ad verilir? | Kelebek benzerliği
# Geometri|Açı ve Kenar Bağıntıları
Büyük açı: Karşısında büyük kenar bulunur.
Üçgen eşitsizliği: Bir kenar, öbür iki kenarın toplamından küçük, farkından büyüktür.
Dar açı: Açı 90 dereceden küçükse karşısındaki kenarın karesi, öbür kenarların kareleri toplamından küçüktür.
Geniş açı: Açı 90 dereceden büyükse karşısındaki kenarın karesi, kareler toplamından büyüktür.
En kısa uzaklık: Bir noktanın doğruya en kısa uzaklığı dikmenin uzunluğudur.
Hipotenüs: Dik üçgenin en uzun kenarıdır, dik açının karşısındadır.
? Kenarları 5 ve 8 olan üçgenin üçüncü kenarı en çok hangi tam sayı olabilir? | 12
? Kenarları 5 ve 8 olan üçgenin üçüncü kenarı en az hangi tam sayı olabilir? | 4
? Dik üçgenin en uzun kenarına ne denir? | Hipotenüs
# Geometri|Çokgenler
Çokgenin iç açıları: Kenar sayısından 2 çıkarılıp 180 ile çarpılır.
Çokgenin dış açıları: Toplamları her çokgende 360 derecedir.
Düzgün çokgen: Bütün kenarları ve bütün açıları eşit olan çokgendir.
Köşegen sayısı: n · (n − 3) çarpımının yarısıdır.
Düzgün altıgen: Altı eşkenar üçgenden oluşur, bir iç açısı 120 derecedir.
? Düzgün altıgenin bir iç açısı kaç derecedir? | 120
? Beşgenin kaç köşegeni vardır? | 5
? Çokgenin dış açıları toplamı kaç derecedir? | 360
? Düzgün beşgenin bir iç açısı kaç derecedir? | 108
# Geometri|Dörtgenler
Dörtgenin iç açıları: Toplamları 360 derecedir.
Köşegenlerle alan: Köşegenler ile aralarındaki açının sinüsünün çarpımının yarısıdır.
Kenarların orta noktaları: Birleştirilince paralelkenar oluşur.
Köşegenleri dik dörtgen: Karşılıklı kenarların kareleri toplamı birbirine eşittir.
Deltoid: Ardışık ikişer kenarı eşit dörtgendir, köşegenleri dik kesişir.
İki açıortayın açısı: Ardışık iki köşenin açıortayları arasındaki açı, öbür iki açının toplamının yarısıdır.
? Dörtgenin iç açıları toplamı kaç derecedir? | 360
? Bir dörtgenin kenarlarının orta noktaları birleşince hangi şekil oluşur? | Paralelkenar
? Köşegenleri dik kesişen ve 6 ile 10 olan dörtgenin alanı kaçtır? | 30
# Geometri|Yamuk
Yamuk: En az bir çift karşılıklı kenarı paralel olan dörtgendir.
Yamuğun alanı: Alt ve üst taban toplanır, yükseklikle çarpılır, ikiye bölünür.
Orta taban: Yan kenarların orta noktalarını birleştirir, uzunluğu tabanların ortalamasıdır.
İkizkenar yamuk: Yan kenarları, taban açıları ve köşegenleri eşit yamuktur.
Dik yamuk: Bir yan kenarı tabanlara dik olan yamuktur.
Yan kenardaki açılar: Aynı yan kenara bitişik iki açının toplamı 180 derecedir.
? Tabanları 6 ve 10 olan yamuğun orta tabanı kaçtır? | 8
? Tabanları 4 ve 8, yüksekliği 5 olan yamuğun alanı kaçtır? | 30
? Köşegenleri eşit olan yamuk hangisidir? | İkizkenar yamuk | Dik yamuk
# Geometri|Paralelkenar
Paralelkenar: Karşılıklı kenarları paralel ve eşit olan dörtgendir.
Paralelkenarın açıları: Karşılıklı açılar eşittir, ardışık açılar 180 dereceye tamamlanır.
Paralelkenarın köşegenleri: Birbirini ortalar.
Paralelkenarın alanı: Taban ile yüksekliğin çarpımıdır.
Köşegenlerin böldüğü alan: Köşegenler alanı dört eşit parçaya ayırır.
? Bir açısı 70 derece olan paralelkenarın ardışık açısı kaç derecedir? | 110
? Paralelkenarın köşegenleri alanı kaç eşit parçaya böler? | 4
? Tabanı 9, yüksekliği 4 olan paralelkenarın alanı kaçtır? | 36
# Geometri|Eşkenar Dörtgen
Eşkenar dörtgen: Bütün kenarları eşit olan paralelkenardır.
Eşkenar dörtgenin köşegenleri: Dik kesişir, birbirini ortalar ve açıortaydır.
Eşkenar dörtgenin alanı: Köşegenlerin çarpımının yarısıdır.
Eşkenar dörtgenin yüksekliği: Bütün kenarlara ait yükseklikler eşittir.
Kenarı bulma: Yarım köşegenlerle kurulan dik üçgende Pisagor uygulanır.
? Köşegenleri 6 ve 8 olan eşkenar dörtgenin alanı kaçtır? | 24
? Köşegenleri 6 ve 8 olan eşkenar dörtgenin bir kenarı kaçtır? | 5
? Eşkenar dörtgenin köşegenleri kaç derecelik açıyla kesişir? | 90
# Geometri|Dikdörtgen ve Kare
Dikdörtgen: Bütün açıları 90 derece olan paralelkenardır.
Dikdörtgenin köşegenleri: Uzunlukları eşittir ve birbirini ortalar.
Kare: Bütün kenarları ve bütün açıları eşit olan dörtgendir.
Karenin köşegeni: Kenar uzunluğunun kök 2 katıdır, köşegenler dik kesişir.
Dikdörtgenin alanı: İki kenarının çarpımıdır.
Köşegen uzunluğu: Kenarlara Pisagor uygulanarak bulunur.
? Kenarları 5 ve 12 olan dikdörtgenin köşegeni kaçtır? | 13
? Alanı 49 olan karenin çevresi kaçtır? | 28
? Köşegeni 10 olan karenin alanı kaçtır? | 50
# Geometri|Çember ve Daire
Çember: Merkeze eşit uzaklıktaki noktaların kümesidir; daire iç bölgeyi de kapsar.
Merkez açı: Köşesi merkezdedir, ölçüsü gördüğü yayın ölçüsüne eşittir.
Çevre açı: Köşesi çemberin üzerindedir, ölçüsü gördüğü yayın yarısıdır.
Çapı gören çevre açı: 90 derecedir.
Teğet: Çembere bir noktada değer, değme noktasındaki yarıçapa diktir.
Teğet parçaları: Dıştaki bir noktadan çizilen iki teğet parçasının uzunluğu eşittir.
Dairenin alanı: Pi sayısı ile yarıçapın karesinin çarpımıdır.
Çemberin çevresi: 2 çarpı pi çarpı yarıçaptır.
Kiriş: Çemberin iki noktasını birleştirir; merkezden inen dikme kirişi ortalar.
? Çapı gören çevre açı kaç derecedir? | 90
? 80 derecelik yayı gören çevre açı kaç derecedir? | 40
? Teğet ile değme noktasındaki yarıçap arasındaki açı kaç derecedir? | 90
? Çemberin en uzun kirişine ne denir? | Çap
# Geometri|Noktanın ve Doğrunun Analitiği / Geometri|Doğrunun Analitiği
İki nokta arasındaki uzaklık: Apsisler farkı ile ordinatlar farkının kareleri toplamının kareköküdür.
Orta nokta: Koordinatların ayrı ayrı ortalaması alınır.
Eğim: Ordinatlar farkının apsisler farkına bölümüdür; doğrunun x ekseniyle yaptığı açının tanjantıdır.
Paralel doğrular: Eğimleri eşittir.
Dik doğrular: Eğimlerinin çarpımı −1 olur.
Doğru denklemi: Bir nokta ve eğim bilinirse yazılır.
Noktanın doğruya uzaklığı: Nokta denklemde yerine yazılır, mutlak değeri katsayıların kareleri toplamının kareköküne bölünür.
? (1, 2) ile (4, 6) noktaları arasındaki uzaklık kaçtır? | 5
? Paralel doğruların eğimleri eşit midir, farklı mıdır? | Eşittir
? y = 3x + 5 doğrusunun eğimi kaçtır? | 3
? (2, 4) ile (6, 10) noktalarının orta noktasının ordinatı kaçtır? | 7
# Geometri|Katı Cisimler
Dik prizma: Hacmi, taban alanı ile yüksekliğin çarpımıdır.
Silindir: Hacmi taban dairesinin alanı ile yüksekliğin çarpımıdır; yan yüzü açılınca dikdörtgen olur.
Piramit: Hacmi, taban alanı ile yüksekliğin çarpımının üçte biridir.
Koni: Hacmi, aynı taban ve yükseklikteki silindirin üçte biridir; yan yüzü daire dilimidir.
Küre: Hacmi üçte dört çarpı pi çarpı yarıçapın küpü, yüzey alanı dört pi çarpı yarıçapın karesidir.
Küp: Bütün ayrıtları eşittir, hacmi ayrıtın küpüdür.
Cisim köşegeni: Dikdörtgenler prizmasında üç ayrıtın kareleri toplamının kareköküdür.
? Bir ayrıtı 3 olan küpün hacmi kaçtır? | 27
? Koninin hacmi, aynı taban ve yükseklikteki silindirin kaçta kaçıdır? | Üçte biri/1 bölü 3
? Ayrıtları 1, 2 ve 2 olan dikdörtgenler prizmasının cisim köşegeni kaçtır? | 3
# Geometri|Dönüşümler
Öteleme: Şeklin her noktası aynı yönde ve aynı miktarda kaydırılır, boyutu değişmez.
Yansıma: Şeklin bir doğruya göre simetriği alınır, uzaklıklar korunur.
x eksenine göre yansıma: Ordinatın işareti değişir.
y eksenine göre yansıma: Apsisin işareti değişir.
y = x doğrusuna göre yansıma: Apsis ile ordinat yer değiştirir.
Dönme: Şekil bir nokta çevresinde belirli bir açıyla döndürülür; saat yönünün tersi pozitif yöndür.
Orijine göre simetri: İki koordinatın da işareti değişir, 180 derece dönmeyle aynıdır.
? x eksenine göre yansımada hangi koordinatın işareti değişir? | Ordinatın
? Orijine göre simetri kaç derecelik dönmeyle aynıdır? | 180
? (3, 5) noktasının y = x doğrusuna göre yansımasının apsisi kaçtır? | 5
# Geometri|Çemberin Analitiği
Standart çember denklemi: (x − a)² + (y − b)² = r²; merkez (a, b), yarıçap r olur.
Merkezil çember: Merkezi orijinde olan çemberdir, x² + y² = r² ile gösterilir.
Genel çember denklemi: x² + y² + Dx + Ey + F = 0; merkezin koordinatları −D/2 ve −E/2 olur.
Doğru ile çember: Merkezin doğruya uzaklığı yarıçaptan küçükse doğru çemberi keser, eşitse teğettir, büyükse kesişmez.
Eksene teğet çember: x eksenine teğetse yarıçap, merkezin ordinatının mutlak değeridir.
? x² + y² = 36 çemberinin yarıçapı kaçtır? | 6
? Merkezin doğruya uzaklığı yarıçapa eşitse doğru çembere göre nasıldır? | Teğettir
? (x − 2)² + (y − 5)² = 9 çemberinin merkezinin ordinatı kaçtır? | 5
# Fizik|Hareket ve Kuvvet
Yer değiştirme: Son konum ile ilk konum arasındaki farktır, vektöreldir; alınan yol skalerdir.
Hız ve sürat: Hız yer değiştirmenin, sürat alınan yolun zamana bölümüdür.
İvme: Hızın birim zamandaki değişimidir.
Eylemsizlik yasası: Net kuvvet sıfırsa cisim durur ya da sabit hızla gider.
Temel yasa: Net kuvvet, kütle ile ivmenin çarpımıdır.
Etki-tepki yasası: Kuvvetler eşit büyüklükte ve zıt yönlüdür, farklı cisimlere uygulanır.
Sürtünme kuvveti: Kaymaya zıt yöndedir; yüzeylerin cinsine ve tepki kuvvetine bağlıdır, temas alanına bağlı değildir.
? Kuvvetin birimi nedir? | Newton
? Hızın birim zamandaki değişimine ne denir? | İvme
? 2 kilogramlık cisme 10 newton net kuvvet uygulanırsa ivmesi kaç olur? | 5
? Yer değiştirme skaler midir, vektörel midir? | Vektörel
# Fizik|Elektrostatik
Elektrik yükü: Elektron fazlası eksi, elektron eksikliği artı yük demektir.
Elektriklenme: Sürtünme, dokunma ve etkiyle olur; yalnız elektronlar yer değiştirir.
Etkiyle elektriklenme: Yüklü cisim dokunmadan yaklaşınca karşıdaki cismin yükleri ayrışır.
Coulomb kuvveti: Yüklerin çarpımıyla doğru, uzaklığın karesiyle ters orantılıdır.
İtme ve çekme: Aynı cins yükler birbirini iter, zıt yükler çeker.
Topraklama: Cismin toprağa bağlanıp yükünün dengelenmesidir.
Elektroskop: Bir cismin yüklü olup olmadığını ve yükünün cinsini gösterir.
İletken ve yalıtkan: İletkende yük serbestçe yayılır, yalıtkanda bulunduğu yerde kalır.
? Elektriklenmede hangi tanecikler yer değiştirir? | Elektronlar
? İki yük arasındaki uzaklık 2 katına çıkarsa kuvvet kaçta birine iner? | Dörtte birine/4
? Cismin yüklü olup olmadığını gösteren araç hangisidir? | Elektroskop
# Fizik|Elektrik Akımı ve Devreler
Elektrik akımı: Birim zamanda iletkenin kesitinden geçen yük miktarıdır, birimi amperdir.
Potansiyel fark: Akımı sağlayan gerilimdir, birimi volttur.
Direnç: Akıma karşı gösterilen zorluktur; telin boyuyla doğru, kesit alanıyla ters orantılıdır.
Ohm yasası: Gerilim, akım ile direncin çarpımıdır.
Seri bağlama: Akım her yerde aynıdır, dirençler toplanır.
Paralel bağlama: Gerilimler eşittir, akım kollara ayrılır, eş değer direnç küçülür.
Elektriksel güç: Gerilim ile akımın çarpımıdır, birimi watt'tır.
Ampermetre ve voltmetre: Ampermetre devreye seri, voltmetre paralel bağlanır.
? Akımın birimi nedir? | Amper
? 12 volt gerilim altında 4 ohm dirençten kaç amper geçer? | 3
? Voltmetre devreye seri mi bağlanır, paralel mi? | Paralel
? Evdeki elektrikli aletler seri mi bağlanır, paralel mi? | Paralel
# Fizik|Vektörler
Vektörel büyüklük: Büyüklüğü, doğrultusu ve yönü olan niceliktir: kuvvet, hız.
Skaler büyüklük: Yalnız sayı ve birimle anlatılır: kütle, sıcaklık.
Uç uca ekleme: Vektörler art arda eklenir; ilkinin başından sonuncunun ucuna çizilen vektör bileşkedir.
Paralelkenar yöntemi: Başlangıçları aynı iki vektörden paralelkenar çizilir, köşegeni bileşkedir.
Bileşenlere ayırma: Vektör, kosinüsle yatay, sinüsle düşey bileşenine ayrılır.
Bileşkenin sınırları: Vektörler aynı yöndeyse en büyük, zıt yöndeyse en küçüktür.
? Birbirine dik 3 ve 4 newtonluk kuvvetlerin bileşkesi kaç newtondur? | 5
? Kütle skaler midir, vektörel midir? | Skaler
? 8 ve 5 newtonluk iki kuvvetin bileşkesi en az kaç newton olabilir? | 3
# Fizik|Bağıl Hareket
Bağıl hız: Bir gözlemciye göre ölçülen hızdır; cismin hızından gözlemcinin hızı vektörel çıkarılır.
Aynı yönde gidenler: Birbirlerini hızlarının farkıyla görür.
Zıt yönde gidenler: Birbirlerini hızlarının toplamıyla görür.
Nehirde kayık: Yere göre hız, suya göre hız ile akıntı hızının vektörel toplamıdır.
Karşıya geçme süresi: Nehrin genişliğinin kıyıya dik hız bileşenine bölümüdür; akıntı süreyi değiştirmez.
Sürüklenme: Akıntı hızı ile geçiş süresinin çarpımıdır.
? 60 ve 80 kilometre hızla zıt yönde giden araçlar birbirini hangi hızla görür? | 140
? Aynı yönde 90 ve 70 kilometre hızla giden araçlar birbirini hangi hızla görür? | 20
? Kıyıya dik yüzen yüzücünün karşıya geçme süresini akıntı değiştirir mi? | Değiştirmez/Hayır
# Fizik|Newton'un Hareket Yasaları
Newton'un birinci yasası: Net kuvvet sıfırsa cisim durur ya da sabit hızla gider; buna eylemsizlik denir.
Newton'un ikinci yasası: Net kuvvet, kütle ile ivmenin çarpımıdır; ivme net kuvvetle aynı yöndedir.
Newton'un üçüncü yasası: Her etkiye eşit büyüklükte ve zıt yönde bir tepki vardır.
Sürtünme kuvveti: Sürtünme katsayısı ile yüzeyin tepki kuvvetinin çarpımıdır.
Eğik düzlem: Ağırlık, yüzeye paralel ve dik bileşenlerine ayrılır; paralel bileşen cismi kaydırır.
Asansör: Yukarı doğru hızlanırken tartı ağırlıktan büyük, aşağı doğru hızlanırken küçük değer gösterir.
Serbest cisim diyagramı: Cisme etki eden bütün kuvvetlerin çizildiği şekildir.
? 20 newton net kuvvet 5 kilogramlık cisme kaç ivme kazandırır? | 4
? Aşağı doğru hızlanan asansörde tartı ağırlıktan büyük mü, küçük mü gösterir? | Küçük
? Etki ile tepki kuvveti aynı cisme mi uygulanır, farklı cisimlere mi? | Farklı cisimlere | Aynı cisme
# Fizik|Sabit İvmeli Hareket
Sabit ivme: Hız, eşit zaman aralıklarında eşit miktarda değişir.
Hız denklemi: Son hız, ilk hız ile ivme çarpı zamanın toplamıdır.
Konum denklemi: x = v₀t + ½at²; duruştan başlayan cisimde yol zamanın karesiyle artar.
Zamansız hız denklemi: Son hızın karesi, ilk hızın karesi artı iki çarpı ivme çarpı yoldur.
Hız-zaman grafiği: Eğimi ivmeyi, altındaki alan yer değiştirmeyi verir.
Konum-zaman grafiği: Eğimi hızı verir.
İvme-zaman grafiği: Altındaki alan hız değişimini verir.
? Hız-zaman grafiğinin altındaki alan neyi verir? | Yer değiştirmeyi
? Hız-zaman grafiğinin eğimi neyi verir? | İvmeyi
? Duruştan 3 m/s² ivmeyle hızlanan aracın 4 saniye sonraki hızı kaçtır? | 12
# Fizik|Atışlar
Serbest düşme: Cisim ilk hızsız bırakılır, yer çekimi ivmesiyle hızlanır; kütlesi süreyi etkilemez.
Yukarı düşey atış: Cisim yavaşlayarak çıkar, tepe noktasında hızı sıfır olur.
Yatay atış: Yatayda sabit hızla, düşeyde serbest düşme gibi hareket eder.
Eğik atış: Hız yatay ve düşey bileşenlerine ayrılır; yatay hız sabit kalır.
Menzil: Yatayda alınan yoldur; aynı ilk hızda 45 derecede en büyüktür.
Limit hız: Hava direnci ağırlığa eşit olunca cisim sabit hızla düşer.
Uçuş süresi: Yalnız düşey harekete bağlıdır.
? Eğik atışta menzil kaç derecelik açıda en büyüktür? | 45
? Yukarı atılan cismin tepe noktasındaki hızı kaçtır? | 0
? Serbest bırakılan cismin 3 saniye sonraki hızı, yer çekimi ivmesi 10 alınırsa kaçtır? | 30
? Yatay atışta yatay hız değişir mi? | Değişmez/Hayır/Sabittir
# Fizik|İş, Enerji ve Korunum
İş: Kuvvet ile kuvvet yönünde alınan yolun çarpımıdır; kuvvet harekete dikse iş yapılmaz.
Güç: Birim zamanda yapılan iştir, birimi watt'tır.
Kinetik enerji: ½mv²; hız iki katına çıkarsa kinetik enerji dört katına çıkar.
Çekim potansiyel enerjisi: Kütle, yer çekimi ivmesi ve yüksekliğin çarpımıdır.
Esneklik potansiyel enerjisi: Yay sabiti ile sıkışma miktarının karesinin çarpımının yarısıdır.
İş-enerji teoremi: Net kuvvetin yaptığı iş, kinetik enerjideki değişime eşittir.
Mekanik enerjinin korunumu: Sürtünme olmazsa kinetik ile potansiyel enerjinin toplamı değişmez.
Verim: Alınan yararlı enerjinin verilen enerjiye oranıdır.
? Enerjinin birimi nedir? | Joule/Jul
? Hız 2 katına çıkarsa kinetik enerji kaç katına çıkar? | 4
? Harekete dik kuvvetin yaptığı iş kaçtır? | 0
? Birim zamanda yapılan işe ne denir? | Güç
# Fizik|İtme ve Momentum
Momentum: Kütle ile hızın çarpımıdır, vektörel bir büyüklüktür.
İtme: Kuvvet ile etki süresinin çarpımıdır, momentum değişimine eşittir.
Momentumun korunumu: Dışarıdan net kuvvet etki etmezse toplam momentum değişmez.
Esnek çarpışma: Hem momentum hem kinetik enerji korunur.
Esnek olmayan çarpışma: Momentum korunur, kinetik enerji azalır.
Kuvvet-zaman grafiği: Altındaki alan itmeyi verir.
Hava yastığı: Çarpışma süresini uzatarak etki eden kuvveti azaltır.
? İtme hangi büyüklüğün değişimine eşittir? | Momentumun
? Kuvvet-zaman grafiğinin altındaki alan neyi verir? | İtmeyi
? 4 kilogramlık cismin hızı 5 m/s ise momentumu kaçtır? | 20
# Fizik|Tork ve Denge
Tork: Kuvvetin döndürme etkisidir; kuvvet ile dönme noktasına dik uzaklığın çarpımıdır.
Torkun yönü: Sağ el kuralıyla bulunur.
Denge koşulu: Net kuvvet de net tork da sıfır olmalıdır.
Kuvvet kolu: Dönme noktasından kuvvetin doğrultusuna indirilen dikmenin uzunluğudur.
Dönme noktasından geçen kuvvet: Döndürme etkisi oluşturmaz.
Tork alma noktası: Bilinmeyen kuvvetlerin geçtiği nokta seçilirse işlem kısalır.
? Kuvvetin döndürme etkisine ne denir? | Tork/Moment
? 10 newtonluk kuvvet dönme noktasına 2 metre dik uzaklıktaysa tork kaçtır? | 20
? Dengedeki cisimde net tork kaçtır? | 0
# Fizik|Kütle Merkezi
Kütle merkezi: Cismin bütün kütlesinin toplandığı kabul edilen noktadır.
Ağırlık merkezi: Yer çekimi kuvvetinin uygulandığı noktadır; yer çekimi her yerde aynıysa kütle merkeziyle çakışır.
Düzgün türdeş cisim: Kütle merkezi geometrik merkezidir.
Üçgen levha: Kütle merkezi kenarortayların kesiştiği noktadır.
İki parçalı sistem: Kütle merkezi ağır olan parçaya daha yakındır.
Parça çıkarma: Çıkarılan parça eksi kütle gibi hesaba katılır.
Asılı cisim: Dengedeyken kütle merkezi asılma noktasının düşeyindedir.
? Üçgen levhanın kütle merkezi hangi doğruların kesişimindedir? | Kenarortayların
? Kütle merkezi ağır parçaya mı daha yakındır, hafif parçaya mı? | Ağır parçaya | Hafif parçaya
? Düzgün türdeş bir çubuğun kütle merkezi neresindedir? | Ortasında
# Fizik|Basit Makineler
Basit makine: İş yapmayı kolaylaştırır; kuvvetten kazanç varsa yoldan kayıp vardır, işten kazanç olmaz.
Kaldıraç: Kuvvet ile kuvvet kolunun çarpımı, yük ile yük kolunun çarpımına eşittir.
Sabit makara: Kuvvetten kazanç sağlamaz, kuvvetin yönünü değiştirir.
Hareketli makara: Kuvvetten iki kat kazanç sağlar, yoldan iki kat kaybettirir.
Eğik düzlem: Eğim azaldıkça daha az kuvvet, daha uzun yol gerekir.
Çıkrık: Kolun yarıçapı silindirin yarıçapından büyük olduğu için kuvvetten kazanç sağlar.
Dişli çarklar: Dönme sayısı diş sayısıyla ters orantılıdır.
Vida: Bir tam dönüşte vida adımı kadar ilerler.
? Basit makineler işten kazanç sağlar mı? | Sağlamaz/Hayır
? Kuvvetin yalnız yönünü değiştiren makara hangisidir? | Sabit makara | Hareketli makara
? Hareketli makara kuvvetten kaç kat kazanç sağlar? | 2
# Fizik|Elektrik Alan ve Potansiyel
Elektrik alan: Birim artı yüke etki eden elektriksel kuvvettir.
Alan çizgileri: Artı yükten çıkar, eksi yüke girer; sık olduğu yerde alan daha güçlüdür.
Noktasal yükün alanı: Yükle doğru, uzaklığın karesiyle ters orantılıdır.
Elektriksel potansiyel: Birim yük başına düşen potansiyel enerjidir, skalerdir, uzaklıkla ters orantılıdır.
Düzgün elektrik alan: Yüklü paralel levhalar arasında oluşur; gerilimin levhalar arası uzaklığa bölümüdür.
Yüklü iletken küre: İçinde elektrik alan sıfır, potansiyel sabittir.
? Elektrik alan çizgileri artı yükten mi çıkar, eksi yükten mi? | Artı yükten | Eksi yükten
? Yüklü iletken kürenin içinde elektrik alan kaçtır? | 0
? Elektriksel potansiyel skaler midir, vektörel midir? | Skaler
# Fizik|Sığaçlar
Sığaç: Yük ve elektrik enerjisi depolayan devre elemanıdır.
Sığa: Depolanan yükün gerilime oranıdır, birimi faraddır.
Düzlem sığaç: Sığası levha alanıyla doğru, levhalar arasındaki uzaklıkla ters orantılıdır.
Yalıtkan madde: Levhalar arasına konursa sığayı artırır; buna dielektrik denir.
Sığacın enerjisi: Sığa ile gerilimin karesinin çarpımının yarısıdır.
Dolma ve boşalma: Sığaç dolarken akım azalır, dolunca devreden akım geçmez.
? Sığanın birimi nedir? | Farad
? Levhalar birbirinden uzaklaşırsa sığa artar mı, azalır mı? | Azalır
? Levha alanı artarsa sığa artar mı, azalır mı? | Artar
# Fizik|Manyetik Alan ve Kuvvet
Akım geçen düz tel: Çevresinde çember biçiminde manyetik alan oluşur; yönü sağ el kuralıyla bulunur.
Düz telin alanı: Akımla doğru, telden uzaklıkla ters orantılıdır.
Selenoit: İçinde düzgün manyetik alan oluşan sarımlı bobindir; alan akım ve sarım sıklığıyla artar.
Akım geçen tele etki eden kuvvet: Manyetik alan, akım ve telin uzunluğuyla artar; tel alana paralelse sıfırdır.
Paralel teller: Akımlar aynı yönlüyse teller birbirini çeker, zıt yönlüyse iter.
Yüklü parçacık: Manyetik alana dik girerse çembersel yörüngede dolanır, sürati değişmez.
? Aynı yönlü akım geçen paralel teller birbirini iter mi, çeker mi? | Çeker
? Akım geçen telin manyetik alanının yönü hangi kuralla bulunur? | Sağ el kuralı | Sol el kuralı
? Manyetik alana paralel giren yüke etki eden manyetik kuvvet kaçtır? | 0
# Fizik|İndüksiyon ve Alternatif Akım
Manyetik akı: Bir yüzeyden dik geçen manyetik alanın ölçüsüdür, birimi weberdir.
İndüksiyon: Manyetik akı değişince devrede gerilim ve akım oluşur.
Faraday yasası: İndüksiyon gerilimi, akının değişme hızıyla orantılıdır.
Lenz yasası: İndüksiyon akımı, kendisini oluşturan değişime karşı koyacak yöndedir.
Alternatif akım: Yönü ve şiddeti zamanla düzenli olarak değişen akımdır.
Etkin değer: Alternatif akımla aynı ısıyı veren doğru akımın değeridir.
Jeneratör: Hareket enerjisini elektrik enerjisine çevirir.
? Manyetik akının birimi nedir? | Weber
? İndüksiyon akımının yönünü açıklayan yasa hangisidir? | Lenz yasası
? Türkiye'de şehir elektriğinin frekansı kaç hertzdir? | 50
# Fizik|Transformatörler
Transformatör: Alternatif gerilimi yükselten ya da düşüren araçtır.
Çalışma ilkesi: Birinci bobindeki değişen akım, çekirdekte değişen manyetik akı, ikinci bobinde gerilim oluşturur.
Sarım oranı: Gerilimlerin oranı, sarım sayılarının oranına eşittir.
Doğru akımda çalışmama: Akı değişmediği için ikinci bobinde gerilim oluşmaz.
İdeal transformatör: Giriş gücü çıkış gücüne eşittir; gerilim artarsa akım azalır.
Enerji iletimi: Gerilim yükseltilince akım azalır, tellerdeki ısı kaybı düşer.
? Transformatör doğru akımla mı çalışır, alternatif akımla mı? | Alternatif akımla | Doğru akımla
? Birinci bobin 100, ikinci bobin 500 sarımsa 20 volt kaç volta çıkar? | 100
? Elektrik uzak yerlere yüksek gerilimle mi iletilir, düşük gerilimle mi? | Yüksek gerilimle | Düşük gerilimle
# Fizik|Düzgün Çembersel Hareket
Periyot: Bir tam dolanımın süresidir.
Frekans: Birim zamandaki dolanım sayısıdır, periyodun tersidir.
Çizgisel hız: Yörüngeye teğettir; büyüklüğü sabit kalır, yönü sürekli değişir.
Açısal hız: Birim zamanda taranan açıdır.
Merkezcil ivme: Merkeze doğrudur, hızın karesinin yarıçapa bölümüdür.
Merkezcil kuvvet: Cismi yörüngede tutan, merkeze yönelik net kuvvettir.
Yatay viraj: Merkezcil kuvveti sürtünme kuvveti sağlar.
? Merkezcil ivme hangi yöne doğrudur? | Merkeze
? Saniyede 4 dolanım yapan cismin frekansı kaç hertzdir? | 4
? Bir tam dolanımın süresine ne denir? | Periyot
# Fizik|Basit Harmonik Hareket
Basit harmonik hareket: Denge noktası çevresinde, geri çağırıcı kuvvetle yapılan periyodik harekettir.
Genlik: Denge noktasına en büyük uzaklıktır.
Geri çağırıcı kuvvet: Uzanımla doğru orantılı, uzanıma zıt yönlüdür.
Yaylı sarkaç: Periyodu kütle arttıkça artar, yay sabiti arttıkça azalır; yer çekimine bağlı değildir.
Basit sarkaç: Periyodu ip uzunluğuna ve yer çekimi ivmesine bağlıdır, kütleye bağlı değildir.
Denge noktası: Hız en büyük, ivme sıfırdır.
Uç noktalar: Hız sıfır, ivme en büyüktür.
? Basit sarkacın periyodu kütleye bağlı mıdır? | Bağlı değildir/Hayır | Bağlıdır
? Denge noktasından geçerken ivme kaçtır? | 0
? İp uzunluğu 4 katına çıkarsa basit sarkacın periyodu kaç katına çıkar? | 2
# Fizik|Dalga Mekaniği
Kırınım: Dalganın dar aralıktan geçerken bükülerek yayılmasıdır; dalga boyu büyüdükçe belirginleşir.
Girişim: İki dalganın üst üste binip birbirini güçlendirmesi ya da söndürmesidir.
Çift yarık deneyi: Young yapmıştır; aydınlık ve karanlık saçaklar ışığın dalga yapısını gösterir.
Saçak aralığı: Dalga boyu ve ekran uzaklığıyla artar, yarıklar arasındaki uzaklıkla azalır.
Doppler olayı: Kaynak yaklaşınca algılanan frekans artar, uzaklaşınca azalır.
Elektromanyetik dalga: Birbirine dik titreşen elektrik ve manyetik alandan oluşur; boşlukta ışık hızıyla yayılır.
? Dalganın dar aralıktan geçerken bükülmesine ne denir? | Kırınım
? Yaklaşan ambulansın sirenini daha ince mi duyarız, daha kalın mı? | İnce
? Elektromanyetik dalgalardan dalga boyu en küçük olan hangisidir? | Gama ışını | X ışını/Kızılötesi ışın/Morötesi ışın
# Fizik|Atom Fiziği
Bohr atom modeli: Elektronlar belirli enerji düzeylerinde, ışıma yapmadan dolanır.
Enerji düzeyleri: Elektron üst düzeye çıkarken enerji alır, alt düzeye inerken foton yayar.
Radyoaktiflik: Kararsız çekirdeğin kendiliğinden ışıma yapmasıdır.
Alfa ışıması: Kütle numarası 4, atom numarası 2 azalır.
Beta eksi ışıması: Atom numarası 1 artar, kütle numarası değişmez.
Gama ışıması: Kütle ve atom numarası değişmez, çekirdek enerji kaybeder.
Fisyon: Ağır bir çekirdeğin bölünmesidir, nükleer santrallerde kullanılır.
Füzyon: Hafif çekirdeklerin birleşmesidir, Güneş'in enerji kaynağıdır.
? Alfa ışımasında kütle numarası kaç azalır? | 4
? Hafif çekirdeklerin birleşmesine ne denir? | Füzyon
? Elektron alt enerji düzeyine inerken ne yayar? | Foton/Işık
# Fizik|Özel Görelilik
Birinci postülat: Fizik yasaları bütün eylemsiz gözlem çerçevelerinde aynıdır.
İkinci postülat: Işığın boşluktaki hızı, kaynağın ve gözlemcinin hareketinden bağımsız olarak sabittir.
Zaman genişlemesi: Hızlı giden saat, duran gözlemciye göre yavaş işler.
Boy kısalması: Hızlı giden cismin boyu, hareket doğrultusunda kısalmış ölçülür.
Kütle-enerji eş değerliği: Enerji, kütle ile ışık hızının karesinin çarpımıdır.
Michelson-Morley deneyi: Işığın yayılması için esir denen bir ortamın bulunmadığını gösterdi.
? Özel görelilik kuramını kim ortaya koymuştur? | Einstein
? Hızlı giden saat, duran gözlemciye göre hızlı mı işler, yavaş mı? | Yavaş
? Bütün gözlemciler için aynı olan hız hangisidir? | Işık hızı | Ses hızı
# Kimya|Kimyanın Temel Kanunları
Kütlenin korunumu: Tepkimeye girenlerin kütlesi ürünlerin kütlesine eşittir; Lavoisier ortaya koymuştur.
Sabit oranlar kanunu: Bir bileşikte elementlerin kütleleri arasında değişmeyen bir oran vardır; Proust bulmuştur.
Katlı oranlar kanunu: İki element birden çok bileşik oluşturuyorsa, birinin aynı kütlesiyle birleşen öbürünün kütleleri arasında basit bir oran bulunur; Dalton ortaya koymuştur.
Artan madde: Birleşme oranının dışında kalan madde tepkimeye girmeden artar.
Birleşen hacim oranları: Aynı koşullarda gazlar basit hacim oranlarıyla tepkimeye girer.
? Kütlenin korunumu kanununu kim bulmuştur? | Lavoisier
? Sabit oranlar kanununu kim bulmuştur? | Proust
? Katlı oranlar kanunu kime aittir? | Dalton
# Kimya|Mol Kavramı
Mol: 6,02 · 10²³ tane tanecik içeren madde miktarıdır.
Avogadro sayısı: Bir mol maddedeki tanecik sayısıdır.
Mol kütlesi: Bir mol maddenin gram cinsinden kütlesidir.
Molden kütleye geçiş: Kütle, mol sayısı ile mol kütlesinin çarpımıdır.
Gazların mol hacmi: Normal koşullarda bir mol gaz 22,4 litre yer kaplar.
Bağıl atom kütlesi: Karbon-12 atomunun kütlesi ölçü alınarak bulunur.
? Mol kütlesi 18 olan sudan 36 gram kaç moldür? | 2
? Normal koşullarda 1 mol gaz kaç litredir? | 22,4
? Bir mol maddedeki tanecik sayısına ne ad verilir? | Avogadro sayısı
# Kimya|Kimyasal Tepkimeler
Denklem denkleştirme: Girenlerde ve ürünlerde her elementin atom sayısı eşitlenir.
Tepkimede korunanlar: Atomların cinsi ve sayısı, toplam kütle ve toplam yük korunur.
Yanma tepkimesi: Maddenin oksijenle verdiği tepkimedir, çoğunlukla ısı ve ışık çıkar.
Sentez tepkimesi: Birden çok madde birleşip tek madde oluşturur.
Analiz tepkimesi: Bir bileşik daha basit maddelere ayrışır.
Asit-baz tepkimesi: Tuz ve su oluşur.
Çökelme tepkimesi: İki çözelti karışınca suda çözünmeyen bir katı oluşur.
Sınırlayıcı bileşen: Önce tükenip tepkimeyi durduran maddedir.
? Tepkimede ilk tükenen maddeye ne denir? | Sınırlayıcı bileşen | Artan bileşen
? Bir bileşiğin daha basit maddelere ayrılmasına ne denir? | Analiz/Ayrışma
? Hidrokarbonlar tam yanınca su ile birlikte hangi gaz oluşur? | Karbondioksit
# Kimya|Asitler, Bazlar ve Tuzlar
Asit: Suda hidrojen iyonu verir, tadı ekşidir, mavi turnusol kâğıdını kırmızıya çevirir.
Baz: Suda hidroksit iyonu verir, ele kayganlık verir, kırmızı turnusol kâğıdını maviye çevirir.
pH ölçeği: 7 nötrdür; 7'den küçük değer asidik, büyük değer baziktir.
Nötralleşme: Asit ile bazın tuz ve su oluşturmasıdır, ısı açığa çıkar.
Asit ile metal: Aktif metallerle tepkimede hidrojen gazı çıkar.
Amfoter metal: Hem asitle hem kuvvetli bazla tepkime verir: alüminyum, çinko.
Kral suyu: Derişik hidroklorik asit ile nitrik asidin karışımıdır, altını çözer.
Tuz: Asidin anyonu ile bazın katyonundan oluşan iyonik bileşiktir.
? Nötr bir çözeltinin pH değeri kaçtır? | 7
? Asitler aktif metallerle hangi gazı çıkarır? | Hidrojen
? Asit ile bazın tepkimesine ne denir? | Nötralleşme
? Asitler mavi turnusol kâğıdını hangi renge çevirir? | Kırmızı
# Kimya|Modern Atom Teorisi
Orbital: Elektronun bulunma olasılığının yüksek olduğu bölgedir.
Baş kuantum sayısı: Elektronun enerji düzeyini ve çekirdeğe uzaklığını belirtir.
Aufbau kuralı: Elektronlar önce düşük enerjili orbitallere yerleşir.
Pauli ilkesi: Bir orbitalde en çok iki elektron bulunur ve spinleri zıttır.
Hund kuralı: Eş enerjili orbitallere elektronlar önce birer birer, aynı spinle yerleşir.
Elektron dizilimi: Elektronların orbitallere dağılımıdır; elementin grubunu ve periyodunu gösterir.
Değerlik elektronu: En dış katmandaki elektronlardır, kimyasal özellikleri belirler.
? p orbitalleri toplam en çok kaç elektron alır? | 6
? Bir orbitalde en çok kaç elektron bulunur? | 2
? Elektronların eş enerjili orbitallere önce birer birer yerleşmesi hangi kuraldır? | Hund kuralı
# Kimya|Gazlar
Gaz basıncı: Taneciklerin kabın çeperine çarpmasıyla oluşur.
Boyle yasası: Sıcaklık sabitken basınç ile hacim ters orantılıdır.
Charles yasası: Basınç sabitken hacim mutlak sıcaklıkla doğru orantılıdır.
Gay-Lussac yasası: Hacim sabitken basınç mutlak sıcaklıkla doğru orantılıdır.
Avogadro yasası: Aynı sıcaklık ve basınçta gazların eşit hacimlerinde eşit sayıda tanecik bulunur.
İdeal gaz denklemi: PV = nRT; basınç, hacim, mol sayısı ve sıcaklığı birbirine bağlar.
Kısmi basınç: Karışımdaki her gazın kendi yaptığı basınçtır, mol oranıyla bulunur.
Yayılma hızı: Gazın mol kütlesi arttıkça difüzyon hızı azalır.
? Gaz yasalarında sıcaklık hangi birimle yazılır? | Kelvin
? Sıcaklık sabitken hacim yarıya inerse basınç kaç katına çıkar? | 2
? 27 santigrat derece kaç kelvindir? | 300
# Kimya|Sıvı Çözeltiler ve Çözünürlük
Çözelti: Çözücü ile çözünenden oluşan homojen karışımdır.
Çözünürlük: Belirli sıcaklıkta 100 gram suda çözünebilen en çok madde miktarıdır.
Doymuş çözelti: O sıcaklıkta çözebileceği kadar maddeyi çözmüş çözeltidir.
Molarite: Bir litre çözeltideki çözünenin mol sayısıdır.
Kütlece yüzde: Çözünenin kütlesinin çözeltinin kütlesine oranının 100 katıdır.
Kaynama noktası yükselmesi: Uçucu olmayan madde çözününce kaynama noktası yükselir, donma noktası düşer.
Gazların çözünürlüğü: Basınç artınca artar, sıcaklık artınca azalır.
Ozmotik basınç: Suyun yarı geçirgen zardan geçişini durdurmak için gereken basınçtır.
? 2 litre çözeltide 4 mol tuz varsa molarite kaçtır? | 2
? Sıcaklık artınca gazların sudaki çözünürlüğü artar mı, azalır mı? | Azalır
? Suya tuz eklenince kaynama noktası yükselir mi, düşer mi? | Yükselir
# Kimya|Tepkimelerde Enerji
Ekzotermik tepkime: Dışarı ısı verir, entalpi değişimi negatiftir; yanma örnektir.
Endotermik tepkime: Isı alır, entalpi değişimi pozitiftir.
Entalpi değişimi: Ürünlerin entalpisi ile girenlerin entalpisinin farkıdır.
Oluşum entalpisi: Bir mol bileşiğin elementlerinden oluşmasındaki ısı değişimidir; elementlerin kararlı hâli için sıfırdır.
Bağ enerjisi: Bağ kırılırken enerji alınır, bağ oluşurken enerji verilir.
Hess yasası: Tepkimenin entalpisi, basamakların entalpileri toplamına eşittir.
? Yanma tepkimeleri ısı alır mı, verir mi? | Verir
? Bağ kırılırken enerji alınır mı, verilir mi? | Alınır
? Basamakların entalpilerini toplayarak sonucu bulmak hangi yasadır? | Hess yasası
# Kimya|Tepkime Hızı
Tepkime hızı: Birim zamanda harcanan ya da oluşan madde miktarıdır.
Etkin çarpışma: Yeterli enerji ve uygun doğrultuyla gerçekleşen, ürün oluşturan çarpışmadır.
Aktivasyon enerjisi: Tepkimenin başlaması için gereken en az enerjidir.
Katalizör: Aktivasyon enerjisini düşürerek tepkimeyi hızlandırır, sonunda değişmeden kalır.
Derişim ve hız: Derişim artınca çarpışma sayısı, dolayısıyla hız artar.
Sıcaklık ve hız: Sıcaklık artınca eşik enerjisini aşan tanecik sayısı ve hız artar.
Temas yüzeyi: Katı madde küçük parçalara ayrılınca hız artar.
Hız belirleyen basamak: Mekanizmalı tepkimede en yavaş basamaktır.
? Aktivasyon enerjisini düşürüp tepkimeyi hızlandıran maddeye ne denir? | Katalizör
? Mekanizmalı tepkimede hızı en hızlı basamak mı belirler, en yavaş basamak mı? | En yavaş basamak | En hızlı basamak
? Katalizör tepkime entalpisini değiştirir mi? | Değiştirmez/Hayır
# Kimya|Kimyasal Denge
Denge: İleri ve geri tepkime hızları eşittir; derişimler sabit kalır ama tepkime sürer.
Denge sabiti: Ürün derişimlerinin çarpımının girenlerinkine oranıdır; saf katı ve sıvılar yazılmaz.
Le Chatelier ilkesi: Dengeye bir etki yapılırsa sistem etkiyi azaltacak yöne kayar.
Derişimin etkisi: Giren madde eklenirse denge ürünlere, ürün eklenirse girenlere kayar.
Basıncın etkisi: Hacim küçülürse denge gaz mol sayısı az olan yöne kayar.
Sıcaklığın etkisi: Denge sabitini yalnız sıcaklık değiştirir; endotermik tepkimede sıcaklık artınca denge ürünlere kayar.
Katalizörün etkisi: Dengeye ulaşma süresini kısaltır, dengeyi kaydırmaz.
? Denge sabitini hangi etken değiştirir? | Sıcaklık
? Dengede ileri tepkime hızı ile geri tepkime hızı eşit midir, farklı mıdır? | Eşittir
? Dengenin yapılan etkiyi azaltacak yöne kayması hangi ilkedir? | Le Chatelier ilkesi
# Kimya|Asit-Baz Dengesi
Suyun iyonlaşması: 25 derecede hidrojen ve hidroksit iyonu derişimlerinin çarpımı 10⁻¹⁴ olur.
pH: Hidrojen iyonu derişiminin eksi logaritmasıdır.
pH ve pOH: 25 derecede toplamları 14'tür.
Kuvvetli asit: Suda tamamen iyonlaşır: hidroklorik asit, nitrik asit.
Zayıf asit: Suda kısmen iyonlaşır ve denge kurulur: asetik asit.
Brønsted-Lowry tanımı: Proton veren madde asit, proton alan madde bazdır.
Tampon çözelti: Az miktarda asit ya da baz eklenince pH değeri pek değişmeyen çözeltidir.
Titrasyon: Derişimi bilinen çözeltiyle, bilinmeyen çözeltinin derişimini bulmaktır.
? pH değeri 3 olan çözeltinin pOH değeri 25 derecede kaçtır? | 11
? Proton veren maddeye asit mi denir, baz mı? | Asit
? pH değişimine direnen çözeltiye ne denir? | Tampon çözelti | Doymuş çözelti/Derişik çözelti
# Kimya|Çözünürlük Dengesi
Çözünürlük çarpımı: Doymuş çözeltideki iyon derişimlerinin, katsayıları üs alınarak çarpımıdır; Kçç ile gösterilir.
Doymamış çözelti: İyonlar çarpımı çözünürlük çarpımından küçükse çökelme olmaz.
Çökelme koşulu: İyonlar çarpımı çözünürlük çarpımından büyükse katı çöker.
Ortak iyon etkisi: Çözeltide ortak iyon bulunursa tuzun çözünürlüğü azalır.
Sıcaklığın etkisi: Çözünürlük çarpımının değeri yalnız sıcaklıkla değişir.
? Ortak iyon tuzun çözünürlüğünü artırır mı, azaltır mı? | Azaltır
? İyonlar çarpımı çözünürlük çarpımını aşarsa çözeltinin dibinde ne oluşur? | Çökelti/Çökelek/Katı
? Çözünürlük çarpımı hangi etkenle değişir? | Sıcaklık
# Kimya|Elektrokimya
Yükseltgenme: Elektron vermektir, anotta gerçekleşir.
İndirgenme: Elektron almaktır, katotta gerçekleşir.
Galvanik pil: Kendiliğinden olan tepkimeyle kimyasal enerjiyi elektrik enerjisine çevirir.
Elektroliz: Elektrik enerjisiyle kendiliğinden olmayan bir tepkimeyi gerçekleştirir.
Tuz köprüsü: Yarı hücrelerdeki yük dengesini sağlar.
Aktif metal: Elektron verme eğilimi büyük olan metaldir.
Pil gerilimi: Katot ile anodun standart indirgenme potansiyellerinin farkıdır.
Korozyon: Metalin çevrenin etkisiyle yükseltgenip aşınmasıdır.
? Elektron vermeye ne denir? | Yükseltgenme
? İndirgenme anotta mı olur, katotta mı? | Katotta
? Elektrik enerjisiyle bir bileşiği ayrıştırmaya ne denir? | Elektroliz
# Kimya|Enerji Kaynakları
Fosil yakıtlar: Kömür, petrol ve doğal gazdır; milyonlarca yılda oluşur, yenilenemez.
Yenilenebilir kaynaklar: Güneş, rüzgâr, jeotermal, hidroelektrik ve biyokütle enerjisidir.
Sera etkisi: Fosil yakıtlardan çıkan karbondioksit ısıyı tutar, küresel ısınmaya yol açar.
Doğal gaz: Büyük bölümü metandan oluşur.
Petrolün damıtılması: Bileşenleri kaynama noktalarının farkıyla ayrılır: benzin, mazot.
Nükleer enerji: Ağır çekirdeklerin bölünmesiyle elde edilir; radyoaktif atık sorunu vardır.
Biyodizel: Bitkisel ve hayvansal yağlardan elde edilen yakıttır.
? Doğal gazın ana bileşeni hangi gazdır? | Metan
? Kömür yenilenebilir bir kaynak mıdır, yenilenemez mi? | Yenilenemez
? Petrol bileşenlerine hangi yöntemle ayrılır? | Ayrımsal damıtma | Basit damıtma
# Biyoloji|Mitoz ve Eşeysiz Üreme
Mitoz: Bir hücreden kalıtımı aynı iki hücre oluşur, kromozom sayısı değişmez.
İnterfaz: DNA eşlenir, hücre büyür ve bölünmeye hazırlanır.
Profaz: Kromatin iplikler kısalıp kalınlaşır, çekirdek zarı parçalanır.
Metafaz: Kromozomlar hücrenin ortasında dizilir.
Anafaz: Kardeş kromatitler zıt kutuplara çekilir.
Telofaz: Yeni çekirdekler oluşur.
Sitoplazma bölünmesi: Hayvan hücresinde boğumlanmayla, bitki hücresinde ara lamelle olur.
Eşeysiz üreme: Tek atadan kalıtımı aynı yavrular oluşur: bölünme, tomurcuklanma, vejetatif üreme, sporla üreme.
? Mitoz sonunda kaç hücre oluşur? | 2
? Kardeş kromatitler hangi evrede birbirinden ayrılır? | Anafaz
? DNA hangi evrede eşlenir? | İnterfaz
? Kromozomlar hangi evrede hücrenin ortasında dizilir? | Metafaz
# Biyoloji|Mayoz ve Eşeyli Üreme
Mayoz: Kromozom sayısı yarıya iner, kalıtımı birbirinden farklı dört hücre oluşur.
Homolog kromozom: Biri anneden, öbürü babadan gelen, aynı özelliklerin genlerini taşıyan kromozom çiftidir.
Krossing over: Homolog kromozomlar arasındaki parça değişimidir, kalıtsal çeşitliliği artırır.
Birinci mayoz: Homolog kromozomlar ayrılır, kromozom sayısı yarıya iner.
İkinci mayoz: Kardeş kromatitler ayrılır.
Döllenme: Sperm ile yumurtanın birleşmesidir, kromozom sayısı yeniden 2n olur.
Eşeyli üreme: İki atanın genleri birleşir, çeşitlilik sağlar.
Partenogenez: Döllenmemiş yumurtadan yeni canlı gelişmesidir; erkek arılar böyle oluşur.
? Mayoz sonunda kaç hücre oluşur? | 4
? Homolog kromozomlar arasındaki parça değişimine ne denir? | Krossing over
? 46 kromozomlu hücre mayoz geçirirse oluşan hücrelerde kaç kromozom bulunur? | 23
# Biyoloji|Kalıtım
Gen: Kalıtsal bir özelliği belirleyen DNA parçasıdır.
Alel: Bir genin farklı biçimlerinden her biridir.
Baskın ve çekinik: Baskın alel tek başına, çekinik alel yalnız iki tane olunca etkisini gösterir.
Genotip: Canlının genetik yapısıdır.
Fenotip: Genotip ile çevrenin etkisiyle ortaya çıkan dış görünüştür.
Homozigot ve heterozigot: Homozigotta iki alel aynı, heterozigotta farklıdır.
Kontrol çaprazlaması: Baskın görünüşlü bireyin genotipini bulmak için çekinik bireyle çaprazlamaktır.
Eş baskınlık: İki alelin etkisi de fenotipte görülür: AB kan grubu.
Eşeye bağlı kalıtım: Geni X kromozomunda taşınan özelliklerdir: renk körlüğü, hemofili.
? Canlının genetik yapısına ne denir? | Genotip
? İki heterozigot bireyin yavrusunun çekinik olma olasılığı yüzde kaçtır? | 25
? AB kan grubu hangi kalıtım biçimine örnektir? | Eş baskınlık | Tam baskınlık/Eksik baskınlık
? Renk körlüğünün geni X kromozomunda mı taşınır, Y kromozomunda mı? | X kromozomunda | Y kromozomunda
# Biyoloji|Nükleik Asitler ve Protein Sentezi
Nükleotit: Baz, beş karbonlu şeker ve fosfattan oluşan yapı birimidir.
DNA: Çift zincirlidir; deoksiriboz şekeri ve timin bazı bulunur, kalıtım bilgisini taşır.
RNA: Tek zincirlidir; riboz şekeri ve urasil bazı bulunur.
Baz eşleşmesi: Adenin timinle, guanin sitozinle eşleşir.
DNA eşlenmesi: Yarı korunumludur; yeni DNA'nın bir zinciri eski, bir zinciri yenidir.
Transkripsiyon: DNA'daki bilginin mRNA'ya aktarılmasıdır, ökaryotlarda çekirdekte olur.
Translasyon: Ribozomda mRNA'daki şifreye göre amino asitlerin birleşip protein oluşturmasıdır.
tRNA: Amino asitleri ribozoma taşır.
? DNA'da adeninin karşısına hangi baz gelir? | Timin
? RNA'da timin yerine hangi baz bulunur? | Urasil
? Protein sentezi hangi organelde olur? | Ribozom
? DNA'daki bilginin mRNA'ya aktarılmasına ne denir? | Transkripsiyon
# Biyoloji|Genetik Şifre ve Biyoteknoloji
Genetik şifre: Üçlü nükleotit gruplarından oluşur, her grup bir amino asidi belirler; bütün canlılarda ortaktır.
Kodon: mRNA üzerindeki üçlü nükleotit grubudur.
Antikodon: tRNA üzerindeki, kodona uyan üçlü nükleotit grubudur.
Başlama ve bitirme kodonu: AUG sentezi başlatır; UAA, UAG ve UGA bitirir.
Rekombinant DNA: Farklı canlılardan alınan DNA parçalarının birleştirilmesiyle elde edilir.
Klonlama: Kalıtımı aynı canlıların ya da genlerin kopyasını üretmektir.
Gen tedavisi: Hastalığa yol açan genin yerine sağlam genin verilmesidir.
Transgenik canlı: Başka türden gen aktarılmış canlıdır.
? Toplam kaç çeşit kodon vardır? | 64
? Bir kodon kaç nükleotitten oluşur? | 3
? Kodon mRNA'da mı bulunur, tRNA'da mı? | mRNA'da | tRNA'da/rRNA'da
? Başka türden gen aktarılan canlıya ne denir? | Transgenik canlı/GDO
# Biyoloji|Fotosentez ve Kemosentez
Fotosentez: Işık enerjisiyle karbondioksit ve sudan organik besin ve oksijen üretilmesidir.
Klorofil: Işığı soğuran yeşil renk maddesidir, kloroplastın granasında bulunur.
Işığa bağımlı tepkimeler: Granada olur; su parçalanır, oksijen çıkar, ATP ve NADPH üretilir.
Işıktan bağımsız tepkimeler: Stromada olur; ATP ve NADPH harcanır, karbondioksitten glikoz yapılır.
Oksijenin kaynağı: Fotosentezde açığa çıkan oksijen sudan gelir.
Fotosentez hızı: Işık şiddeti, karbondioksit miktarı, sıcaklık, su ve klorofil miktarından etkilenir.
Kemosentez: İnorganik maddelerin oksitlenmesinden elde edilen enerjiyle besin üretimidir; ışık gerekmez.
? Fotosentezde çıkan oksijen sudan mı gelir, karbondioksitten mi? | Sudan
? Işığa bağımlı tepkimeler kloroplastın neresinde olur? | Granada
? Işıktan bağımsız tepkimeler kloroplastın neresinde olur? | Stromada
? Kemosentez için ışık gerekir mi? | Gerekmez/Hayır
# Biyoloji|Hücresel Solunum
Hücresel solunum: Organik besinlerdeki enerjinin ATP'ye aktarılmasıdır.
Glikoliz: Sitoplazmada glikozun pirüvata parçalanmasıdır; oksijen gerekmez, net 2 ATP kazanılır.
Krebs döngüsü: Mitokondrinin matriksinde olur, karbondioksit çıkar.
Elektron taşıma sistemi: Mitokondrinin iç zarında elektronlar oksijene aktarılır; ATP'nin çoğu burada üretilir, su oluşur.
Fermantasyon: Besinin oksijen kullanılmadan kısmen parçalanmasıdır, enerji kazancı azdır.
Laktik asit fermantasyonu: Yorulan kaslarda ve yoğurt bakterilerinde olur.
Etil alkol fermantasyonu: Mayalarda olur; etil alkol ve karbondioksit oluşur.
Oksijenli solunum: Besin karbondioksit ve suya kadar parçalanır, çok ATP üretilir.
? Glikoliz hücrenin neresinde olur? | Sitoplazma
? Elektron taşıma sisteminde elektronların son alıcısı hangi maddedir? | Oksijen
? Hamurun kabarmasını sağlayan fermantasyon hangisidir? | Etil alkol fermantasyonu | Laktik asit fermantasyonu
? Yoğun egzersizde kaslarda hangi asit oluşur? | Laktik asit | Asetik asit/Pirüvik asit/Etil alkol
# Tarih|Yumuşama Dönemi
Yumuşama: 1960'larda ve 1970'lerde iki blok arasındaki gerginliğin azalmasıdır.
Küba Krizi: 1962'de nükleer savaş tehlikesini gösterdi, iki süper gücü görüşmeye yöneltti.
SALT görüşmeleri: ABD ile SSCB'nin stratejik silahları sınırlandırma görüşmeleridir.
Helsinki Konferansı: 1975'te Avrupa'da sınırların tanınması ve insan hakları konusunda uzlaşıldı.
Bağlantısızlar Hareketi: İki bloka da katılmayan ülkelerin oluşturduğu gruptur.
Kıbrıs Barış Harekâtı: 1974'te Türkiye garantörlük hakkını kullanarak adaya müdahale etti.
Petrol krizi: 1973 Arap-İsrail Savaşı'nın ardından petrol fiyatları hızla yükseldi.
? Kıbrıs Barış Harekâtı hangi yıl yapıldı? | 1974
? ABD ile SSCB'nin stratejik silahları sınırlandırma görüşmelerine ne ad verilir? | SALT görüşmeleri
? Küba Krizi hangi yıl yaşandı? | 1962
# Coğrafya|Türkiye'nin Yer Şekilleri
Yükselti: Türkiye'nin ortalama yükseltisi yaklaşık 1132 metredir, batıdan doğuya doğru artar.
Kıvrım dağları: Kuzey Anadolu ve Toros dağlarıdır, kıyıya paralel uzanır.
Kırık dağlar: Ege'de kıyıya dik uzanan dağlardır; aralarında çöküntü ovaları bulunur.
Volkanik dağlar: Ağrı, Erciyes, Hasan ve Nemrut dağlarıdır.
Plato: Akarsularla derin yarılmış yüksek düzlüktür: Haymana, Erzurum-Kars.
Delta ovaları: Akarsuyun taşıdığı alüvyonları denizde biriktirmesiyle oluşur: Çukurova, Bafra, Çarşamba.
Karstik şekiller: Kireç taşının suda çözünmesiyle oluşur, en çok Akdeniz Bölgesi'nde görülür.
Dağların uzanışı: Karadeniz ve Akdeniz'de kıyıya paralel olduğu için kıyı ile iç kesim arasında ulaşım zorlaşır, iklim farkı artar.
? Türkiye'de yükselti batıya doğru mu artar, doğuya doğru mu? | Doğuya
? Ege Bölgesi'nde dağlar kıyıya dik mi uzanır, paralel mi? | Dik
? Türkiye'nin en yüksek dağı hangisidir? | Ağrı Dağı
? Kireç taşının çözünmesiyle oluşan şekillere ne ad verilir? | Karstik şekiller | Volkanik şekiller
# Coğrafya|Ekonomik Faaliyetler / Coğrafya|Ekonomik Faaliyetler ve Doğal Kaynaklar
Birincil faaliyetler: Doğadan doğrudan yararlanır: tarım, hayvancılık, ormancılık, madencilik.
İkincil faaliyetler: Ham maddeyi işler: sanayi, inşaat.
Üçüncül faaliyetler: Hizmet sektörüdür: ticaret, turizm, ulaşım, eğitim.
Dördüncül faaliyetler: Bilgi üretimine dayanır: yazılım, araştırma ve geliştirme.
Üretim, dağıtım ve tüketim: Ekonominin birbirine bağlı üç temel etkinliğidir.
Yenilenebilir doğal kaynaklar: Güneş, rüzgâr, su ve jeotermal enerjidir.
Gelişmişlik ve sektörler: Gelişmiş ülkelerde hizmet sektöründe çalışanların oranı yüksektir.
? Madencilik hangi faaliyet grubuna girer? | Birincil faaliyetler
? Ticaret ve turizm hangi faaliyet grubuna girer? | Üçüncül faaliyetler/Hizmet sektörü
? Ham maddenin fabrikada işlenmesi hangi faaliyet grubuna girer? | İkincil faaliyetler/Sanayi
# Coğrafya|Doğal Afetler
Deprem: Yer kabuğunun kırılmasıyla oluşan ani sarsıntıdır; odak derinde, merkez üssü yüzeydedir.
Heyelan: Eğimli yamaçta suya doymuş toprağın kaymasıdır, Karadeniz'de sık görülür.
Sel: Şiddetli yağış ya da kar erimesiyle suyun taşmasıdır.
Çığ: Eğimli yamaçta biriken kar kütlesinin kaymasıdır.
Erozyon: Verimli üst toprağın su ve rüzgârla taşınmasıdır; bitki örtüsü bunu azaltır.
Kuraklık: Yağışın uzun süre normalin altında kalmasıdır.
Afetten korunma: Sağlam zemin, uygun yapı, ağaçlandırma, erken uyarı ve eğitim zararı azaltır.
Türkiye'nin deprem kuşakları: Kuzey Anadolu, Doğu Anadolu ve Batı Anadolu fay kuşaklarıdır.
? Depremin yer içinde başladığı noktaya ne denir? | Odak/İç merkez
? Türkiye'de heyelan en çok hangi bölgede görülür? | Karadeniz
? Eğimli yamaçta biriken karın kaymasına ne denir? | Çığ
# Coğrafya|Türkiye'nin İşlevsel Bölgeleri
İşlevsel bölge: Ekonomik ya da yönetimle ilgili bir işlevi olan, sınırlarını insanların belirlediği bölgedir.
GAP: Güneydoğu Anadolu'da sulama, enerji ve kalkınma projesidir; Fırat ve Dicle'den yararlanır.
DAP: Doğu Anadolu'da hayvancılığı ve altyapıyı geliştirip göçü azaltmayı amaçlar.
DOKAP: Doğu Karadeniz'de ulaşım, turizm ve tarımı geliştirmeyi amaçlar.
KOP: Konya Ovası'nda sulamayı ve su tasarrufunu amaçlar.
ZBK: Zonguldak, Bartın ve Karabük'te kömür ile demir çeliğe bağlı ekonomiyi çeşitlendirmeyi amaçlar.
Yeşilırmak Havza Projesi: Havzada taşkını, erozyonu ve kirliliği önlemeyi amaçlar.
? Fırat ve Dicle'den yararlanan bölgesel proje hangisidir? | GAP/Güneydoğu Anadolu Projesi
? Konya Ovası'nda sulamayı amaçlayan proje hangisidir? | KOP/Konya Ovası Projesi
? Doğu Karadeniz'i geliştirmeyi amaçlayan proje hangisidir? | DOKAP/Doğu Karadeniz Projesi
# Coğrafya|Küresel Ticaret
İhracat: Başka ülkelere mal satmaktır.
İthalat: Başka ülkelerden mal almaktır.
Dış ticaret açığı: İthalatın ihracattan fazla olmasıdır.
Ham madde, üretim ve pazar: Ticaretin yönünü bu üç alanın dünyadaki yeri belirler.
Ticaret yolları: Süveyş ve Panama kanalları ile Hürmüz ve Malakka boğazları deniz ticaretinde önemlidir.
Ticaret örgütleri: Dünya Ticaret Örgütü, Avrupa Birliği ve OPEC gibi kuruluşlar ticareti yönlendirir.
İpek Yolu: Çin'den başlayıp Orta Asya ve Anadolu üzerinden Avrupa'ya ulaşan tarihî ticaret yoludur.
? Başka ülkeden mal almaya ne denir? | İthalat
? Akdeniz'i Kızıldeniz'e bağlayan kanal hangisidir? | Süveyş Kanalı | Panama Kanalı/Kiel Kanalı
? Petrol ihraç eden ülkelerin örgütü hangisidir? | OPEC
# Felsefe|Psikolojinin Temel Süreçleri
Duyum: Uyaranın duyu organlarıyla alınıp beyne iletilmesidir.
Algı: Duyumların beyinde yorumlanıp anlam kazanmasıdır.
İllüzyon: Var olan bir uyaranın yanlış algılanmasıdır.
Halüsinasyon: Ortada uyaran yokken bir şey görmek ya da duymaktır.
Dikkat: Zihnin bir uyarana yönelmesidir.
Güdü: Organizmayı davranışa iten içsel güçtür, ihtiyaçtan doğar.
Bilinç: Kişinin kendisinin ve çevresinin farkında olmasıdır.
İhtiyaçlar hiyerarşisi: Maslow'a göre fizyolojik ihtiyaçlardan başlar, kendini gerçekleştirmeye doğru yükselir.
Duyusal uyum: Sürekli aynı uyarana karşı duyarlılığın azalmasıdır.
? Ortada uyaran yokken bir şey görmeye ya da duymaya ne denir? | Halüsinasyon/Varsanı
? Duyumların beyinde anlam kazanmasına ne denir? | Algı
? İhtiyaçlar hiyerarşisini kim ortaya koymuştur? | Maslow
# Felsefe|Toplumsal Kurumlar
Toplumsal kurum: Toplumun temel ihtiyaçlarını karşılayan, kalıcı ve düzenli ilişkiler bütünüdür.
Aile: Neslin devamını, korunmayı ve ilk toplumsallaşmayı sağlar.
Eğitim: Kültürü yeni kuşaklara aktarır, meslek kazandırır.
Din: Ortak inanç ve değerlerle toplumsal bütünleşmeyi güçlendirir.
Ekonomi: Üretim, dağıtım ve tüketimi düzenler.
Siyaset: Yönetme ve iktidar ilişkilerini düzenler.
Kurumların ilişkisi: Kurumlar birbirini etkiler; birindeki değişme öbürlerini de değiştirir.
? İlk toplumsallaşma hangi kurumda başlar? | Aile
? Anne, baba ve evlenmemiş çocuklardan oluşan aileye ne denir? | Çekirdek aile
? Kültürü yeni kuşaklara planlı biçimde aktaran kurum hangisidir? | Eğitim
# Felsefe|Felsefe Tarihi
İlk Çağ felsefesi: Doğa filozoflarıyla başlar, varlığın ana maddesi olan arkhe aranır; Sokrates, Platon ve Aristoteles öne çıkar.
Orta Çağ felsefesi: Felsefe din ile uzlaştırılmaya çalışılır; patristik ve skolastik dönemlerden oluşur.
İslam felsefesi: Farabi, İbn Sina, Gazali ve İbn Rüşd akıl ile vahyin ilişkisini tartışır.
Rönesans felsefesi: İnsanı merkeze alan hümanizm, bilim ve doğa araştırmaları öne çıkar.
Rasyonalizm: 17. yüzyılda öne çıkar, bilginin kaynağını akıl sayar; Descartes, Spinoza ve Leibniz temsilcisidir.
Aydınlanma: 18. yüzyılda akıl, özgürlük ve ilerleme düşüncesi yayılır; Kant, Hume ve Rousseau öne çıkar.
Pozitivizm: 19. yüzyılda Comte kurmuştur, bilginin yalnız deney ve gözlemle elde edileceğini savunur.
Varoluşçuluk: 20. yüzyılda Sartre ve Heidegger ile gelişir, insanın özgürlüğünü ve seçimlerini konu edinir.
? Varlığın ana maddesini su olarak gören filozof kimdir? | Thales
? "Aklını kullanma cesareti göster" diyen aydınlanma filozofu kimdir? | Kant
? Pozitivizmin kurucusu kimdir? | Auguste Comte
# Din Kültürü|İslam Düşüncesinde Yorumlar
Mezhep: Dinin anlaşılmasındaki görüş ayrılıklarından doğan düşünce okuludur.
Yorum farklılıklarının nedenleri: İnsanın yapısı, kültür, coğrafya, siyasi olaylar ve metinlerin yoruma açık olmasıdır.
İtikadi yorumlar: İnanç konularındaki mezheplerdir: Maturidilik, Eşarilik, Mutezile.
Fıkhi yorumlar: İbadet ve hukuk konularındaki mezheplerdir: Hanefilik, Şafiilik, Malikilik, Hanbelilik, Caferilik.
Tasavvufi yorumlar: Ahlakı ve manevi gelişimi öne çıkarır: Yesevilik, Mevlevilik, Kadirilik, Alevilik-Bektaşilik.
Maturidilik: İmam Maturidi'nin görüşlerine dayanan, akla önem veren itikadi mezheptir.
Hanefilik: Ebu Hanife'nin görüşlerine dayanan, Türkler arasında yaygın fıkhi mezheptir.
? Hanefilik kimin görüşlerine dayanır? | Ebu Hanife/İmam-ı Azam
? Maturidilik inanç konularında mı bir yorumdur, ibadet konularında mı? | İnanç konularında | İbadet konularında
? Mevlevilik itikadi, fıkhi, tasavvufi yorumlardan hangisine girer? | Tasavvufi yorum | İtikadi yorum/Fıkhi yorum
`;
