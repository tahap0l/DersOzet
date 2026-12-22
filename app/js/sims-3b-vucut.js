/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * sims-3b-vucut.js: insan vücudu (3B). Saydam gövdenin içinde yedi sistem; organa dokununca görevi ve YKS bilgisi,
 * “izle” düğmeleriyle lokmanın, havanın, kanın, idrarın ve refleksin yolu adım adım, "Beni sına".
 * Hazır model dosyası yoktur, bütün biçimler burada hesaplanır. Birim: gövde 8,4 birim boyunda; +x modelin SOLU (bakanın sağı), +z ön.
 */
'use strict';

/* kimlik: [ad, görevi, YKS'de bilinmesi gereken] */
const VC_ORG = {
  kafatasi: ['Kafatası', 'Beyni ve duyu organlarını korur.', 'Yassı kemiklerden oluşur, aralarında oynamaz eklem vardır. Yalnız alt çene hareketlidir.'],
  omurga: ['Omurga', 'Gövdeyi dik tutar, omuriliği korur.', '33 omurdan oluşur. Aralarında kıkırdak diskler ve yarı oynar eklemler bulunur; omurlar düzensiz kemiktir.'],
  kaburga: ['Kaburgalar', 'Kalbi ve akciğerleri korur, soluk alıp vermeye yardım eder.', '12 çifttir ve yassı kemiktir. Soluk alırken kaburgalar arası kaslar kasılır, göğüs kafesi genişler.'],
  gogus: ['Göğüs kemiği', 'Kaburgaları önde birleştirir.', 'Yassı kemiktir. Yetişkinde kan hücreleri özellikle yassı kemiklerdeki kırmızı ilikte üretilir.'],
  omuz: ['Köprücük ve kürek kemiği', 'Kolu gövdeye bağlar.', 'Kürek kemiği yassı kemiktir. Omuz eklemi oynar eklemdir, vücudun en hareketli eklemidir.'],
  pazu: ['Pazu kemiği', 'Üst kolu taşır.', 'Uzun kemiktir. Uzun kemikler, uçlarına yakın büyüme kıkırdağı sayesinde boyca uzar.'],
  onkol: ['Ön kol ve dirsek kemiği', 'Dirsekle bilek arasındaki iki kemiktir; bileği döndürmeyi sağlar.', 'İkisi de uzun kemiktir. Dirsekte oynar eklem vardır.'],
  el: ['El kemikleri', 'Tutmayı ve kavramayı sağlar.', 'Bilek kemikleri kısa, parmak kemikleri uzun kemiktir.'],
  legen: ['Leğen kemiği', 'Karın organlarını alttan destekler, bacakları gövdeye bağlar.', 'Yassı kemiktir, kırmızı ilik bulundurur.'],
  uyluk: ['Uyluk kemiği', 'Vücudun ağırlığını taşır.', 'Vücudun en uzun ve en güçlü kemiğidir. Kalçayla oynar eklem yapar.'],
  diz: ['Diz kapağı kemiği', 'Diz eklemini önden korur.', 'Kas kirişinin içinde yer alan susamsı bir kemiktir.'],
  kaval: ['Kaval ve baldır kemiği', 'Dizle ayak bileği arasındaki iki kemiktir; ağırlığı kaval kemiği taşır.', 'İkisi de uzun kemiktir. Öndeki kalın olan kaval kemiğidir.'],
  ayak: ['Ayak kemikleri', 'Vücudu dengede tutar, yürümeyi sağlar.', 'Bilek kemikleri kısa, parmak kemikleri uzun kemiktir.'],
  agiz: ['Ağız', 'Besin çiğnenir ve tükürükle karışır.', 'Nişastanın kimyasal sindirimi burada başlar. Protein ve yağ ağızda sindirilmez.'],
  tukuruk: ['Tükürük bezleri', 'Tükürük salgılar, lokmayı yumuşatır.', 'Tükürükteki amilaz nişastayı parçalar. Sindirime yardımcı organdır: içinden besin geçmez.'],
  yemekb: ['Yemek borusu', 'Lokmayı mideye iletir.', 'Enzim salgılamaz. Lokma, kasların dalga gibi kasılmasıyla (peristaltik hareket) ilerler.'],
  mide: ['Mide', 'Besini çalkalayıp bulamaca çevirir.', 'Proteinin kimyasal sindirimi burada başlar. HCl, pepsinojeni pepsine çevirir; ortam asidiktir.'],
  karaciger: ['Karaciğer', 'Safra üretir, besin depolar, zararlı maddeleri etkisiz hâle getirir.', 'Safrada enzim yoktur; yağı küçük damlalara ayırır (mekanik sindirim). Glikozu glikojen olarak depolar, amonyağı üreye çevirir.'],
  safra: ['Safra kesesi', 'Karaciğerin ürettiği safrayı depolar.', 'Safrayı üretmez; depolar ve onikiparmak bağırsağına boşaltır.'],
  pankreas: ['Pankreas', 'Sindirim enzimlerini onikiparmak bağırsağına, hormonlarını kana verir.', 'Karma bezdir. Başlıca enzimleri amilaz, lipaz ve tripsinojendir. İnsülin kan şekerini düşürür, glukagon yükseltir.'],
  onikip: ['Onikiparmak bağırsağı', 'İnce bağırsağın ilk bölümüdür; safra ve pankreas özsuyu buraya dökülür.', 'Yağın kimyasal sindirimi burada, pankreasın lipaz enzimiyle başlar.'],
  ince: ['İnce bağırsak', 'Sindirimi tamamlar, besinleri emer.', 'Karbonhidrat, protein ve yağın sindirimi burada biter. Villus ve mikrovilluslar emilim yüzeyini artırır.'],
  kalin: ['Kalın bağırsak', 'Su ve mineralleri emer, atığı dışarı verir.', 'Kimyasal sindirim olmaz. Yararlı bakteriler B ve K vitamini üretir. Başındaki kör bağırsakta apandis bulunur.'],
  burun: ['Burun boşluğu', 'Havayı ısıtır, nemlendirir ve temizler.', 'Kıllar ve mukus tozu tutar. Burundan soluk almak bu yüzden ağızdan almaktan sağlıklıdır.'],
  yutak: ['Yutak', 'Havayı gırtlağa, besini yemek borusuna yönlendirir.', 'Solunum ve sindirim sisteminin ortak yoludur. Yutkunurken gırtlak kapağı soluk borusunu kapatır.'],
  girtlak: ['Gırtlak', 'Ses tellerini barındırır, havayı soluk borusuna geçirir.', 'Kıkırdak yapılıdır. Burada gaz değişimi olmaz.'],
  soluk: ['Soluk borusu', 'Havayı akciğerlere iletir.', 'C biçimli kıkırdak halkalar açık kalmasını sağlar. İç yüzeyindeki silli hücreler mukusu yukarı iter.'],
  brons: ['Bronşlar', 'Havayı akciğerlerin içine dağıtır.', 'Dallanarak bronşçuklara, onlar da alveollere ulaşır. Bronşçuklarda kıkırdak yoktur.'],
  akciger: ['Akciğerler', 'Kanla hava arasında gaz değişimi yapar.', 'Alveollerde difüzyonla O₂ kana, CO₂ alveole geçer. Sağ akciğer üç, sol akciğer iki lopludur; kendi kası yoktur.'],
  diyafram: ['Diyafram', 'Kasılıp gevşeyerek soluk alıp vermeyi sağlar.', 'Soluk alırken kasılıp düzleşir, göğüs boşluğu genişler, iç basınç düşer. Soluk verirken gevşeyip kubbeleşir.'],
  kalp: ['Kalp', 'Kanı bütün vücuda pompalar.', 'Dört odacıklıdır. Sağ yarısında oksijeni az, sol yarısında oksijeni bol kan bulunur. Sol karıncığın kası en kalındır.'],
  aort: ['Aort', 'Oksijeni bol kanı kalpten vücuda dağıtır.', 'Sol karıncıktan çıkar. Vücudun en geniş atardamarıdır, kan basıncı en yüksek buradadır.'],
  atar: ['Atardamarlar', 'Kanı kalpten organlara götürür.', 'Duvarı kalın ve esnektir, kan basıncı yüksektir. Nabız bu damarlarda hissedilir.'],
  anatop: ['Ana toplardamarlar', 'Vücuttan dönen, oksijeni az kanı sağ kulakçığa getirir.', 'Üst ana toplardamar baş ve kollardan, alt ana toplardamar gövde ve bacaklardan gelen kanı taşır.'],
  toplar: ['Toplardamarlar', 'Kanı organlardan kalbe getirir.', 'Kan basıncı düşüktür. Bacaklardaki kapakçıklar kanın geri kaçmasını önler, iskelet kasları yukarı itmeye yardım eder.'],
  akatar: ['Akciğer atardamarı', 'Oksijeni az (kirli) kanı kalpten akciğerlere götürür.', 'Sağ karıncıktan çıkar ve mavi çizilir. Atardamarı atardamar yapan, taşıdığı kan değil kanı kalpten götürmesidir.'],
  aktop: ['Akciğer toplardamarı', 'Oksijeni bol (temiz) kanı akciğerlerden kalbe getirir.', 'Dört tanedir ve sol kulakçığa açılır. Temiz kan taşıyan toplardamardır.'],
  dalak: ['Dalak', 'Yaşlı alyuvarları parçalar, kan depolar, bağışıklığa katılır.', 'Vücudun en büyük lenf organıdır.'],
  bobrek: ['Böbrekler', 'Kanı süzer, idrar oluşturur.', 'Görev birimi nefrondur: süzülme, geri emilim, salgılama. Sağ böbrek, üstündeki karaciğer yüzünden biraz daha aşağıdadır.'],
  bobdamar: ['Böbrek damarları', 'Atardamar süzülecek kanı getirir, toplardamar temizlenen kanı götürür.', 'Üresi en az kan böbrek toplardamarındadır; ama oksijeni azdır, çünkü böbrek hücreleri onu kullanmıştır.'],
  ureter: ['İdrar kanalları (üreter)', 'İdrarı böbrekten idrar kesesine taşır.', 'Her böbrekten bir tane çıkar. İdrar peristaltik hareketle ilerler, bileşimi artık değişmez.'],
  kese: ['İdrar kesesi', 'İdrarı toplar.', 'Dolunca duvarındaki gerilme beyne bildirilir. İdrar burada değil, nefronda oluşur.'],
  uretra: ['İdrar yolu (üretra)', 'İdrarı vücudun dışına atar.', 'Çıkışını halka biçimli kaslar denetler; dıştaki kas isteğimizle çalışır.'],
  beyin: ['Beyin', 'Düşünme, öğrenme, bellek, istemli hareket ve duyuların merkezidir.', 'Dışında boz madde (hücre gövdeleri), içinde ak madde (miyelinli aksonlar) vardır. Omurilikte tam tersidir.'],
  beyincik: ['Beyincik', 'Dengeyi ve kasların uyumlu çalışmasını sağlar.', 'Arka beyindedir. İç kulaktaki yarım daire kanallarıyla birlikte çalışır.'],
  sogan: ['Omurilik soğanı', 'Solunum, dolaşım, sindirim gibi yaşamsal olayları yönetir.', 'Yutma, öksürme, hapşırma ve kusma refleksleri buradan yönetilir. Beyinden gelen sinirlerin çoğu burada çaprazlanır.'],
  omurilik: ['Omurilik', 'Beyinle vücut arasında bilgi taşır, refleksleri yönetir.', 'Dışında ak madde, içinde boz madde vardır. Duyu siniri arka kökten girer, motor sinir ön kökten çıkar.'],
  sinir: ['Çevresel sinirler', 'Uyarıyı merkeze, emri kas ve bezlere taşır.', '12 çift kafa, 31 çift omurilik siniri vardır. Somatik bölüm iskelet kaslarını, otonom bölüm iç organları yönetir.'],
  hipotalamus: ['Hipotalamus', 'Hipofizi yönetir; vücut sıcaklığını, su dengesini, açlık ve susuzluğu düzenler.', 'Sinir sistemiyle endokrin sistemi birbirine bağlar. ADH ve oksitosini üretir.'],
  hipofiz: ['Hipofiz', 'Öbür salgı bezlerini uyaran hormonlar salgılar.', 'Ön lop: büyüme hormonu (STH), TSH, ACTH, FSH, LH, prolaktin. Arka lop: ADH ve oksitosini depolayıp kana verir.'],
  epifiz: ['Epifiz', 'Melatonin salgılar.', 'Biyolojik saati, uyku ve uyanıklığı düzenler; karanlıkta daha çok melatonin salgılanır.'],
  tiroit: ['Tiroit bezi', 'Tiroksinle metabolizma hızını ayarlar.', 'Tiroksinin yapısında iyot vardır. Kalsitonin, kandaki kalsiyumu kemiklere geçirerek düşürür.'],
  paratiroit: ['Paratiroit bezleri', 'Parathormonla kandaki kalsiyumu yükseltir.', 'Tiroit bezinin arkasındaki dört küçük bezdir. Parathormonla kalsitonin zıt (antagonist) çalışır.'],
  bobustu: ['Böbrek üstü bezleri', 'Vücudu strese hazırlar, tuz dengesini ayarlar.', 'Kabuk bölgesi kortizol ve aldosteron, öz bölgesi adrenalin ve noradrenalin salgılar.'],
  esey: ['Eşeysel bezler', 'Eşey hormonlarını ve üreme hücrelerini üretir.', 'Yumurtalık östrojen ve progesteron, testis testosteron salgılar. Modelde yumurtalıkların yeri gösteriliyor.']
};
/* sistem: [ad, özet, organlar, soluk duran yardımcı organlar, bakış] */
const VC_SIS = {
  iskelet: ['İskelet', '206 kemik vücuda biçim verir, organları korur, kaslarla birlikte hareketi sağlar. Kırmızı kemik iliği kan hücresi üretir.', ['kafatasi', 'omurga', 'kaburga', 'gogus', 'omuz', 'pazu', 'onkol', 'el', 'legen', 'uyluk', 'diz', 'kaval', 'ayak'], [], { yaw: .35, pitch: .06, dist: 13.8, ty: 0 }],
  sindirim: ['Sindirim', 'Besini hücre zarından geçebilecek kadar küçük moleküllere ayırır ve kana geçirir.', ['agiz', 'tukuruk', 'yemekb', 'mide', 'karaciger', 'safra', 'pankreas', 'onikip', 'ince', 'kalin'], [], { yaw: 0, pitch: .04, dist: 7, ty: 1.62 }],
  solunum: ['Solunum', 'Oksijeni kana alır, karbondioksiti dışarı verir. Gaz değişimi yalnız alveollerde olur.', ['burun', 'yutak', 'girtlak', 'soluk', 'brons', 'akciger', 'diyafram'], [], { yaw: .3, pitch: .04, dist: 5.7, ty: 2.45 }],
  dolasim: ['Dolaşım', 'Besin, gaz, hormon ve atık taşır. Küçük dolaşım kanı akciğerlerde temizler, büyük dolaşım hücrelere ulaştırır.', ['kalp', 'aort', 'atar', 'anatop', 'toplar', 'akatar', 'aktop', 'dalak'], ['akciger', 'bobrek'], { yaw: 0, pitch: .04, dist: 7.2, ty: 1.75 }],
  bosaltim: ['Boşaltım', 'Metabolizma atıklarını ve suyun fazlasını atar, iç dengeyi (homeostazi) korur.', ['bobrek', 'bobdamar', 'ureter', 'kese', 'uretra'], [], { yaw: 0, pitch: .04, dist: 4.6, ty: .72 }],
  sinir: ['Sinir', 'Uyarıları alır, değerlendirir ve hızlı yanıt verir. Merkezî sinir sistemi beyin ve omuriliktir.', ['beyin', 'beyincik', 'sogan', 'omurilik', 'sinir'], [], { yaw: .6, pitch: .06, dist: 9.4, ty: 1.55 }],
  endokrin: ['Endokrin', 'Hormonları doğrudan kana verir; vücudu sinir sisteminden yavaş ama daha uzun süreli etkiler.', ['hipotalamus', 'hipofiz', 'epifiz', 'tiroit', 'paratiroit', 'bobustu', 'pankreas', 'esey'], ['beyin', 'bobrek'], { yaw: .5, pitch: .05, dist: 6.6, ty: 2.1 }],
  hepsi: ['Hepsi', 'Organların birbirine göre yerini gör. Bir organa dokun ya da listeden seç.', ['beyin', 'beyincik', 'tiroit', 'soluk', 'akciger', 'kalp', 'aort', 'yemekb', 'karaciger', 'mide', 'dalak', 'bobrek', 'ince', 'kalin', 'kese'], [], { yaw: .2, pitch: .05, dist: 7.6, ty: 1.95 }, { yemekb: [0, 3.17, .05] }]
};
/* adım adım yollar: [organ, anlatım, yol noktaları, topun rengi] */
const VC_YOL = {
  sindirim: ['Lokmayı izle', [
    ['agiz', 'Dişler besini parçalar (mekanik sindirim). Tükürükteki amilaz nişastayı parçalamaya başlar.', [[0, 3.36, .42], [0, 3.36, .2], [0, 3.32, .06]]],
    ['yemekb', 'Lokma, kasların dalga gibi kasılmasıyla ilerler. Burada enzim salgılanmaz.', [[0, 3.24, .02], [0, 2.9, -.05], [0, 2.4, -.12], [.02, 1.85, -.1], [.12, 1.56, .02]]],
    ['mide', 'HCl ortamı asitleştirir, pepsin proteini parçalamaya başlar. Besin bulamaca döner.', [[.16, 1.56, .05], [.4, 1.5, .1], [.4, 1.2, .14], [.2, 1.03, .17], [-.04, 1.04, .15]]],
    ['onikip', 'Safra yağı küçük damlalara ayırır; pankreasın enzimleri karbonhidrat, protein ve yağı sindirir.', [[-.06, 1.04, .14], [-.21, 1, .1], [-.25, .87, .07], [-.13, .77, .08], [.02, .8, .1]]],
    ['ince', 'Sindirim biter. Glikoz ve amino asit kan kılcallarına, yağ asidi ve gliserol lenf kılcallarına geçer.', 'ince'],
    ['kalin', 'Su, mineral ve vitaminler emilir. Kimyasal sindirim olmaz, geriye kalan dışarı atılır.', 'kalin']]],
  solunum: ['Havayı izle', [
    ['burun', 'Hava burunda ısınır, nemlenir ve tozundan arınır.', [[0, 3.5, .62], [0, 3.58, .38], [0, 3.56, .12]]],
    ['yutak', 'Yutak ortak yoldur: hava gırtlağa, besin yemek borusuna gider.', [[0, 3.54, .1], [0, 3.4, .02], [0, 3.2, .04]]],
    ['girtlak', 'Hava ses tellerinin arasından geçer; konuşurken onları titreştirir.', [[0, 3.16, .05], [0, 3.04, .08], [0, 2.94, .07]]],
    ['soluk', 'Kıkırdak halkalar yolu açık tutar, silli hücreler tozlu mukusu yukarı iter.', [[0, 2.92, .06], [0, 2.6, .02], [0, 2.32, -.02]]],
    ['brons', 'Soluk borusu iki bronşa ayrılır; bronşlar akciğerde dallanıp bronşçuk olur.', [[0, 2.32, -.02], [-.14, 2.2, -.01], [-.3, 2.02, 0], [-.42, 1.8, .03]]],
    ['akciger', 'Alveolde O₂ kana, CO₂ havaya difüzyonla geçer. Soluk verirken hava aynı yoldan döner.', [[-.42, 1.8, .03], [-.5, 1.66, .08], [-.44, 1.86, .12], [-.42, 1.8, .03]]]]],
  dolasim: ['Kanı izle', [
    ['anatop', 'Oksijeni az kan, ana toplardamarlarla sağ kulakçığa gelir.', [[-.07, .7, -.05], [-.08, 1.4, -.03], [-.09, 1.9, .03], [-.07, 2.04, .09]], 1],
    ['kalp', 'Sağ kulakçık kasılır, kan sağ karıncığa geçer. Aradaki kapakçık geri dönmesini önler.', [[-.07, 2.06, .1], [-.02, 1.98, .17], [.02, 1.84, .2]], 1],
    ['akatar', 'Küçük dolaşım başlar: sağ karıncık kirli kanı akciğer atardamarıyla akciğerlere gönderir.', [[.02, 1.95, .2], [.05, 2.17, .19], [.04, 2.26, .1], [-.16, 2.24, .02], [-.38, 2.14, 0]], 1],
    ['akciger', 'Alveol kılcallarında kan CO₂ verir, O₂ alır: temizlenir.', [[-.38, 2.14, 0], [-.5, 2.02, .06], [-.48, 1.94, .02], [-.4, 1.98, -.03]], 2],
    ['aktop', 'Temiz kan akciğer toplardamarıyla sol kulakçığa döner. Küçük dolaşım biter.', [[-.4, 1.98, -.03], [-.15, 2.03, -.05], [.1, 2.07, .02]], 0],
    ['kalp', 'Sol kulakçıktan sol karıncığa geçer. Sol karıncığın duvarı en kalındır, çünkü kanı bütün vücuda o iter.', [[.1, 2.08, .04], [.13, 1.98, .12], [.15, 1.83, .17]], 0],
    ['aort', 'Büyük dolaşım başlar: sol karıncık temiz kanı aorta pompalar.', [[.13, 1.9, .14], [.06, 2.14, .11], [.02, 2.36, .1], [.09, 2.44, .01], [.13, 2.32, -.1], [.08, 1.7, -.14], [.04, .7, -.1]], 0],
    ['atar', 'Atardamarlar kanı kılcallara ulaştırır. Dokular O₂ ve besin alır, CO₂ ve atık verir.', [[.05, .62, -.09], [.22, .3, 0], [.36, -.2, .08], [.38, -1, .06], [.33, -1.9, -.03]], 3],
    ['toplar', 'Kirlenen kan toplardamarlarla ana toplardamara, oradan kalbe döner. Büyük dolaşım biter.', [[.27, -1.9, -.05], [.31, -1, .02], [.29, -.2, .04], [.16, .28, -.03], [-.05, .6, -.07]], 1]]],
  bosaltim: ['İdrarın yolunu izle', [
    ['bobdamar', 'Böbrek atardamarı, içinde bol üre bulunan kanı böbreğe getirir.', [[.04, 1.3, -.12], [.05, 1.14, -.13], [.16, 1.12, -.14], [.25, 1.1, -.15]], 0],
    ['bobrek', 'Nefronda önce kan süzülür, sonra glikoz ve suyun çoğu geri emilir, bazı atıklar da salgılanır. Kalan sıvı idrardır.', [[.25, 1.1, -.15], [.34, 1.18, -.14], [.34, 1.02, -.14], [.24, 1.03, -.13]], 4],
    ['ureter', 'İdrar, kanalın kaslarıyla azar azar idrar kesesine iner.', [[.23, 1.03, -.13], [.19, .8, -.1], [.17, .5, -.07], [.13, .24, .02], [.08, .12, .1]], 5],
    ['kese', 'İdrar burada birikir; kese dolunca sinirler beyne haber verir.', [[.07, .12, .1], [-.05, .13, .14], [0, .05, .13]], 5],
    ['uretra', 'Halka kaslar gevşeyince idrar dışarı atılır.', [[0, .02, .13], [0, -.1, .12], [0, -.24, .12]], 5]]],
  sinir: ['Refleksi izle', [
    ['sinir', 'El sıcak bir cisme değer. Derideki reseptör uyarılır, duyu nöronu uyarıyı omuriliğe taşır.', [[1.42, -.1, .18], [1.36, .1, .15], [1.14, 1.2, .02], [1.02, 1.85, 0], [.88, 2.38, -.02], [.45, 2.52, -.09], [.04, 2.62, -.14]]],
    ['omurilik', 'Uyarı arka kökten girer. Boz maddedeki ara nöron, beyni beklemeden yanıtı verir.', [[.05, 2.64, -.16], [0, 2.62, -.13], [.04, 2.58, -.1]]],
    ['sinir', 'Motor nöron ön kökten çıkar, emri kol kasına götürür: kol çekilir.', [[.04, 2.6, -.12], [.45, 2.5, -.08], [.88, 2.36, -.01], [1, 1.95, .02]]],
    ['beyin', 'Uyarı beyne de çıkar; acıyı ancak o zaman hissederiz. Refleks bu yüzden istemsiz ve çok hızlıdır.', [[0, 2.64, -.13], [0, 3.2, -.09], [0, 3.55, -.08], [.1, 3.95, 0]]]]]
};
const VC_ILIK = [[0, 3.24, -.08], [0, 2.95, -.07], [0, 2.6, -.13], [0, 2.05, -.27], [0, 1.5, -.24], [0, 1.05, -.15], [0, .78, -.16], [0, .52, -.25]]; // omurganın kıvrımı

defSim({
  id: 'vucut', aspect: 1.32,
  lead: 'Bir sistem seç, organa dokun. Parmağınla çevir, iki parmakla yaklaş. Modelin sağı senin solundadır.',
  tries: ['Sindirim sistemini aç, "Lokmayı izle"ye dokun: protein nerede sindirilmeye başlıyor?', 'Dolaşımda mavi çizilen atardamarı bul.', 'Endokrin sistemde hem hormon hem enzim salgılayan bezi bul.', '"Beni sına" ile adı söylenen organa dokun.'],
  note: '<b>Nişasta</b> ağızda, <b>protein</b> midede, <b>yağ</b> ince bağırsakta sindirilmeye başlar; hepsi ince bağırsakta biter. <b>Küçük dolaşım:</b> sağ karıncık, akciğer, sol kulakçık. <b>Büyük dolaşım:</b> sol karıncık, vücut, sağ kulakçık. Biçimler sadeleştirildi, küçük bezler görünsün diye büyütüldü.',
  view: { yaw: .35, pitch: .06, dist: 13.8, min: 2, max: 17, lo: -1.2, hi: 1.2, auto: false, ty: 0 },
  init(S){
    const T = S.T, V = S.V, org = {}, KAN = '#E2463C', KIR = '#4A74DA', KEM = '#EFE4CB', sakin = matchMedia('(prefers-reduced-motion: reduce)').matches; let g = null, oid = '', sel = '', quiz = null, yol = null, etiket = [], AK = [], kay = null, soluk = 0, anlik = '';
    S.sutun = 1.5; const root = S.group(), kucuk = new T.SphereGeometry(1, 12, 9);
    /* her organın malzemesi kendine ait: seçilince öbürleri solar */
    const mt = (c, op) => { const m = S.mat(c, { key: 'vc-' + oid, op: op || .999, rough: .55 }); if (!org[oid].m.includes(m)){ m.userData.op = op || 1; org[oid].m.push(m); } return m; };
    const top = (r, c, p, op) => { const m = S.ball(r, mt(c, op), p, null, g); if (Math.max(...[].concat(r)) < .075) m.geometry = kucuk; return m; };
    const orgu = (nokta, nu, nv, c, op) => { const pos = [], idx = []; for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) pos.push(...nokta(i / nu, j / nv * Math.PI * 2)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const a = i * nv + j, b = i * nv + (j + 1) % nv; idx.push(a, a + nv, b, b, a + nv, b + nv); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return S.mesh(q, c.isMaterial ? c : mt(c, op), null, g); };
    /* biçimi bozulmuş küre: f(x, y, z) birim küre noktasını yerine taşır */
    const kure = (f, c, op, u0, u1) => orgu((u, a) => { const t = Math.PI * lerp(u0 || 0, u1 == null ? 1 : u1, u), s = Math.sin(t); return f(s * Math.sin(a), Math.cos(t), s * Math.cos(a)); }, 24, 30, c, op);
    /* kalınlığı değişen, uçları yuvarlak boru: [x, y, z, yarıçap] */
    const dal = (p, c, o) => {
      o = o || {}; const E = new T.CatmullRomCurve3(p.map(q => V(q[0], q[1], q[2]))), n = o.n || (p.length - 1) * 7, nv = o.nv || 12, m = p.length - 1, r = u => { const k = u * m, i = Math.min(m - 1, Math.floor(k)), t = k - i, s = t * t * (3 - 2 * t); return (p[i][3] + (p[i + 1][3] - p[i][3]) * s) * (o.b ? o.b(u) : 1); }, H = [];
      const h = o.uc || 3; let N = null; for (let i = -h; i <= n + h; i++){ const u = clamp(i / n, 0, 1), P = E.getPoint(u), t = E.getTangent(u); if (!N) N = Math.abs(t.y) < .9 ? V(0, 1, 0) : V(1, 0, 0); N = N.clone().sub(t.clone().multiplyScalar(N.dot(t))).normalize(); const B = t.clone().cross(N), uc = i < 0 ? -i / h : i > n ? (i - n) / h : 0, R = r(u) * Math.cos(uc * 1.52), k = r(u) * Math.sin(uc * 1.52) * (i < 0 ? -1 : 1); H.push([P.addScaledVector(t, k), N, B, R]); }
      const L = H.length - 1; return orgu((u, a) => { const [P, X, B, R] = H[Math.round(u * L)], x = Math.cos(a) * R, y = Math.sin(a) * R * (o.yas || 1); return [P.x + X.x * x + B.x * y, P.y + X.y * x + B.y * y, P.z + X.z * x + B.z * y]; }, L, nv, c, o.op);
    };
    const cift = f => { f(-1); f(1); };
    /* bir organın parçalarını malzemeye göre tek gövdede birleştir (çizim yükü azalsın) */
    const birlestir = q => {
      const k = new Map(); q.updateMatrixWorld(true); const ters = q.matrixWorld.clone().invert(); q.children.slice().forEach(m => { if (!m.isMesh) return; const l = k.get(m.material) || []; l.push(m); k.set(m.material, l); });
      k.forEach((l, mat) => { const pos = [], nor = [], idx = []; l.forEach(m => { const G = m.geometry, M = ters.clone().multiply(m.matrixWorld), Nm = M.clone().invert().transpose(), P = G.attributes.position, R = G.attributes.normal, b = pos.length / 3, v = V(0, 0, 0); for (let i = 0; i < P.count; i++){ v.fromBufferAttribute(P, i).applyMatrix4(M); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(R, i).transformDirection(Nm); nor.push(v.x, v.y, v.z); } const I = G.index; for (let i = 0; i < I.count; i++) idx.push(b + I.getX(i)); q.remove(m); if (G !== kucuk && !Object.values(S.geo).includes(G)) G.dispose(); }); const N = new T.BufferGeometry(); N.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); N.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); N.setIndex(idx); S.mesh(N, mat, null, q); });
    };
    /* --- damar ve sinir yolları (hem boru hem akış bunları kullanır) --- */
    const D = {
      aort: [[.13, 1.92, .14], [.06, 2.14, .11], [.02, 2.36, .1], [.09, 2.44, .01], [.13, 2.32, -.1], [.08, 1.7, -.14], [.05, 1.1, -.1], [.04, .62, -.1]],
      kol: s => [[.06 + s * .06, 2.42, .03], [s * .4, 2.55, .06], [s * .82, 2.44, .06], [s * .98, 1.9, .05], [s * 1.1, 1.25, .07], [s * 1.23, .7, .12], [s * 1.36, .1, .18]], bas: s => [[.05 + s * .04, 2.42, .04], [s * .11, 2.75, .05], [s * .13, 3.1, .06], [s * .17, 3.5, .06], [s * .22, 3.85, .1]], bacak: s => [[.04, .62, -.1], [s * .2, .34, -.02], [s * .36, -.1, .1], [s * .39, -1, .07], [s * .34, -1.95, -.04], [s * .31, -2.9, .02], [s * .3, -3.85, .06]],
      ust: [[-.1, 2.55, .06], [-.1, 2.3, .07], [-.08, 2.08, .08]], alt: [[-.06, .58, -.08], [-.075, 1.1, -.07], [-.085, 1.6, -.03], [-.08, 2, .06]],
      vkol: s => [[-.1, 2.52, .06], [s * .4, 2.47, .07], [s * .82, 2.35, .07], [s * .93, 1.88, .07], [s * 1.05, 1.24, .1], [s * 1.17, .7, .15], [s * 1.3, .1, .2]], vbas: s => [[-.08, 2.5, .06], [s * .17, 2.78, .07], [s * .19, 3.1, .08], [s * .24, 3.5, .06], [s * .27, 3.8, .05]], vbacak: s => [[-.06, .58, -.08], [s * .15, .3, -.05], [s * .3, -.12, .06], [s * .32, -1, .03], [s * .28, -1.95, -.06], [s * .25, -2.9, 0], [s * .24, -3.85, .04]],
      akA: s => [[.02, 2, .2], [.05, 2.17, .19], [.04, 2.26, .1], [s * .18, 2.24, .02], [s * .4, 2.14, 0]], akT: (s, k) => [[s * (.42 - k * .03), 2.02 - k * .16, -.03 + k * .02], [s * .2 + .02, 2.05 - k * .07, -.06], [.09, 2.08 - k * .02, .01]],
      ure: s => [[s * .22, 1.05 + s * .05 - .03, -.13], [s * .19, .8, -.1], [s * .17, .5, -.07], [s * .13, .24, .02], [s * .07, .12, .09]],
      sKol: s => [[s * .04, 2.62, -.14], [s * .45, 2.52, -.09], [s * .88, 2.38, -.02], [s * 1.02, 1.85, 0], [s * 1.14, 1.2, .02], [s * 1.25, .65, .09], [s * 1.36, .1, .15]], sBacak: s => [[s * .04, .82, -.18], [s * .18, .5, -.24], [s * .36, .02, -.2], [s * .38, -.9, -.07], [s * .33, -2, -.08], [s * .31, -2.9, -.05], [s * .3, -3.85, .02]]
    };
    const inceYol = (() => { const p = [[.02, .8, .1]]; for (let j = 0; j < 8; j++){ const y = .68 - j * .076, w = .3 + .06 * Math.sin(j * 1.1), s = j % 2 ? -1 : 1; [-1, -.35, .35, 1].forEach((k, i) => p.push([s * k * w, y - i * .012 + .03 * Math.sin(j * 2 + i * 2.2), .15 + .09 * Math.cos(k * 1.2) + .03 * Math.sin(j * 1.7 + i)])); } p.push([-.36, .22, .1], [-.43, .3, .08]); return p; })();
    const kalinYol = [[-.46, .2, .08], [-.5, .5, .05], [-.52, .8, .03], [-.47, .98, .1], [-.25, .87, .25], [0, .79, .28], [.25, .88, .26], [.47, 1.08, .1], [.53, .85, .02], [.52, .5, .01], [.44, .24, .04], [.22, .13, .03], [.06, .17, -.1], [0, .05, -.18], [0, -.12, -.15]];
    const yolNok = p => p === 'ince' ? inceYol : p === 'kalin' ? kalinYol : p, kubbe = (x, z) => 1.3 + .36 * (1 - (x / .68) * (x / .68) - (z / .44) * (z / .44));
    const ciger = (s, a, b, c, op) => orgu((u, w) => { const t = Math.PI * lerp(a, b, u) + .16 * Math.cos(w) * (a > .02 && b > .02 ? 1 : 0) * (u < .5 ? (a > .02 ? 1 - u * 2 : 0) : (b < .98 ? u * 2 - 1 : 0)), q = Math.sin(t), y = Math.cos(t), x = q * Math.sin(w), z = q * Math.cos(w), en = 1 - .4 * Math.pow(Math.max(0, y), 1.6), ic = x * s < 0 ? .72 : 1, cen = s > 0 && y < .15 && x < 0 && z > 0 ? 1 - .34 * z : 1, X = s * .4 + .255 * en * x * ic * (s > 0 ? .94 : 1) * cen, Z = -.02 + .34 * (1 - .22 * Math.max(0, y)) * z; return [X, Math.max(1.98 + .56 * y, kubbe(X, Z) + .03), Z]; }, 14, 30, c, op);
    /* --- organlar --- */
    const YAP = {
      kafatasi(){
        kure((x, y, z) => [.33 * x * (1 - .1 * Math.max(0, z)), 3.86 + .33 * y, -.03 + .41 * z - .03 * y], KEM); top([.2, .22, .16], KEM, [0, 3.52, .22]); cift(s => { top([.085, .075, .06], '#3B3047', [s * .115, 3.62, .335]); top([.07, .05, .09], KEM, [s * .2, 3.5, .22]); }); top([.036, .065, .03], '#3B3047', [0, 3.49, .372]);
        dal([[-.24, 3.55, .0, .035], [-.23, 3.36, .07, .05], [-.13, 3.22, .27, .048], [0, 3.2, .34, .055], [.13, 3.22, .27, .048], [.23, 3.36, .07, .05], [.24, 3.55, .0, .035]], KEM); for (let i = -4; i <= 4; i++){ const a = i * .2; top([.018, .034, .014], '#FFFDF5', [Math.sin(a) * .19, 3.375, .2 + Math.cos(a) * .165]); top([.017, .03, .014], '#FFFDF5', [Math.sin(a) * .18, 3.31, .195 + Math.cos(a) * .16]); }
      },
      omurga(){
        const E = new T.CatmullRomCurve3(VC_ILIK.map(p => V(...p))), n = 24; for (let i = 0; i < n; i++){ const u = (i + .3) / n, p = E.getPoint(u), r = lerp(.066, .118, u), h = lerp(.034, .05, u); const c = S.mesh(S.geo.cyl, mt(KEM), null, g); c.scale.set(r, h * 1.5, r * .85); c.position.copy(p).setZ(p.z + .03); top([.018, .02, .07], KEM, [0, p.y - .03, p.z - .11]); S.rod([-r - .055, p.y, p.z - .05], [r + .055, p.y, p.z - .05], .016, mt(KEM), null, g); if (i < n - 1){ const q = E.getPoint((i + .8) / n), d = S.mesh(S.geo.cyl, mt('#8FC6DC'), null, g); d.scale.set(r * .95, h * .62, r * .8); d.position.copy(q).setZ(q.z + .03); } }
        dal([[0, .5, -.24, .13], [0, .32, -.32, .11], [0, .14, -.35, .06], [0, .02, -.29, .025]], KEM, { yas: .6 });
      },
      kaburga(){
        const A = [.34, .47, .56, .62, .66, .68, .69, .69, .67, .63, .56, .46], O = [.24, .31, .36, .4, .43, .45, .46, .45, .42, .36, .1, -.05]; for (let k = 0; k < 12; k++) cift(s => {
          const y = 2.6 - k * .112, zb = -.3 + .1 * Math.abs(k - 6) / 6, on = O[k], ac = k < 10 ? 2.55 : k === 10 ? 1.75 : 1.4, p = [], m = 9; for (let i = 0; i <= m; i++){ const a = ac * i / m; p.push([s * (.06 + A[k] * Math.sin(Math.min(a, 2.9)) * (1 - .06 * i / m)), y + .03 * Math.sin(a) - (.2 + k * .022) * Math.pow(i / m, 1.25), (on + zb) / 2 - (on - zb) / 2 * Math.cos(a * 1.08), .027]); } dal(p, KEM, { nv: 7, n: 26 });
          if (k < 10){ const e = p[m], ys = k < 7 ? 2.42 - k * .095 : 1.8 - (k - 7) * .02; dal(k < 7 ? [[...e.slice(0, 3), .026], [s * .06, ys, .27 + k * .02, .024]] : [[...e.slice(0, 3), .026], [s * .2, 1.72 - (k - 7) * .05, .42, .024], [s * .07, 1.86 - (k - 7) * .01, .4, .022]], '#A9D3E2', { nv: 7, n: 8 }); }
        });
      },
      gogus(){ top([.105, .1, .036], KEM, [0, 2.44, .25]); top([.066, .3, .034], KEM, [0, 2.12, .335]).rotation.x = -.2; top([.03, .07, .02], KEM, [0, 1.79, .41]); },
      omuz(){ cift(s => { dal([[s * .08, 2.5, .24, .042], [s * .32, 2.58, .26, .03], [s * .58, 2.62, .12, .03], [s * .82, 2.62, .0, .042]], KEM); kure((x, y, z) => [s * (.5 + .19 * x * (.55 + .45 * y) + .06 * y), 2.2 + .33 * y, -.36 + .025 * z - .05 * x * x], KEM); dal([[s * .4, 2.38, -.4, .02], [s * .66, 2.5, -.32, .03], [s * .85, 2.6, -.08, .045]], KEM); }); },
      pazu(){ cift(s => { top(.1, KEM, [s * .86, 2.5, -.02]); dal([[s * .88, 2.46, -.02, .075], [s * .93, 2.2, -.01, .05], [s * 1.04, 1.7, -.01, .043], [s * 1.12, 1.34, -.01, .055], [s * 1.135, 1.25, -.01, .08]], KEM); top([.1, .05, .055], KEM, [s * 1.14, 1.22, -.01]); }); },
      onkol(){ cift(s => { dal([[s * 1.09, 1.22, -.07, .055], [s * 1.12, 1.08, -.03, .04], [s * 1.24, .55, .05, .028], [s * 1.33, .13, .13, .032]], KEM); dal([[s * 1.19, 1.14, .02, .045], [s * 1.23, .9, .05, .028], [s * 1.32, .5, .1, .03], [s * 1.39, .13, .15, .048]], KEM); }); },
      el(){ cift(s => { for (let i = 0; i < 8; i++) top(.03, KEM, [s * (1.335 + (i % 4) * .028), .06 - Math.floor(i / 4) * .045, .14 + (i % 2) * .02]); for (let f = 0; f < 5; f++){ const b = f === 4, x0 = 1.33 + f * .032, x1 = b ? 1.36 : x0 + .01 + f * .012, boy = [.3, .36, .4, .37, .22][f], xx = b ? -1 : 1; const P = k => b ? [s * (1.33 - k * .09), -.02 - k * .2, .17 + k * .12] : [s * (x0 + (x1 - x0) * k * 2), -.03 - k * (boy + .14), .14 + k * .07]; void xx; [[0, .36], [.4, .62], [.66, .82], [.86, 1]].forEach(([a, c], i) => { if (b && i === 3) return; dal([[...P(a), .017], [...P((a + c) / 2), .011], [...P(c), .015]], KEM, { nv: 7, n: 6 }); }); } }); },
      legen(){ cift(s => { kure((x, y, z) => { const e = .3 * x * (.75 + .25 * y); return [s * (.36 + e * .72 + .05 * y), .42 + .31 * y - .06 * x * x, -.1 + .03 * z + .2 * e + .12 * x * x * (x > 0 ? 1.6 : -.4)]; }, KEM); const t = S.mesh(new T.TorusGeometry(.13, .042, 9, 26), mt(KEM), null, g); t.position.set(s * .2, .02, .02); t.rotation.set(.35, s * .55, 0); t.scale.set(1, 1.15, 1); top([.1, .1, .1], KEM, [s * .38, .13, -.01]); }); top([.05, .06, .035], '#A9D3E2', [0, .04, .13]); },
      uyluk(){ cift(s => { top(.082, KEM, [s * .38, .12, .01]); dal([[s * .4, .11, .01, .05], [s * .53, .03, 0, .062], [s * .5, -.3, .02, .056], [s * .43, -1, .05, .05], [s * .34, -1.75, .03, .062], [s * .32, -1.94, .01, .1]], KEM); top([.125, .07, .095], KEM, [s * .315, -1.98, .0]); }); },
      diz(){ cift(s => top([.07, .08, .038], KEM, [s * .315, -2, .15])); },
      kaval(){ cift(s => { top([.12, .055, .085], KEM, [s * .31, -2.12, .0]); dal([[s * .31, -2.14, .0, .09], [s * .305, -2.4, .02, .056], [s * .3, -3.1, .01, .044], [s * .29, -3.68, -.02, .052], [s * .29, -3.78, -.02, .066]], KEM); dal([[s * .42, -2.2, -.05, .034], [s * .41, -3, -.04, .02], [s * .37, -3.8, -.04, .034]], KEM); }); },
      ayak(){ cift(s => { top([.062, .07, .12], KEM, [s * .3, -4, -.12]); top([.075, .055, .1], KEM, [s * .3, -3.9, .04]); for (let f = 0; f < 5; f++){ const x = .235 + f * .035, L = [.34, .33, .3, .27, .23][f], r = f ? .015 : .024; dal([[s * x, -3.96, .12, r * 1.2], [s * (x + .003 * f), -4.02, .12 + L * .45, r], [s * (x + .006 * f), -4.05, .12 + L * .68, r * 1.2]], KEM, { nv: 7, n: 8 }); dal([[s * (x + .007 * f), -4.06, .14 + L * .7, r], [s * (x + .009 * f), -4.07, .14 + L, r]], KEM, { nv: 7, n: 5 }); } }); },
      agiz(){ top([.13, .055, .13], '#E8798F', [0, 3.36, .24]); top([.09, .035, .12], '#D9576F', [0, 3.32, .25]); dal([[-.1, 3.36, .4, .022], [0, 3.39, .43, .026], [.1, 3.36, .4, .022]], '#D9576F'); dal([[-.1, 3.35, .4, .022], [0, 3.31, .43, .028], [.1, 3.35, .4, .022]], '#D9576F'); },
      tukuruk(){ cift(s => { top([.05, .1, .07], '#F2C879', [s * .27, 3.42, .06]); top([.045, .035, .07], '#F2C879', [s * .14, 3.24, .2]); }); },
      yemekb(){ dal([[0, 3.26, .02, .05], [0, 2.9, -.05, .042], [0, 2.4, -.12, .042], [.02, 1.85, -.1, .042], [.12, 1.56, .02, .055]], '#E29A86'); },
      mide(){ dal([[.13, 1.56, .03, .06], [.27, 1.66, .05, .15], [.41, 1.5, .08, .21], [.41, 1.24, .12, .2], [.24, 1.05, .16, .145], [.06, 1.02, .16, .09], [-.05, 1.04, .14, .06]], '#E8899C', { nv: 20, n: 44 }); },
      karaciger(){ kure((x, y, z) => { const k = (x + 1) / 2, t = 1 - .62 * k; return [-.22 + .5 * x, 1.4 + .13 * k + (y > 0 ? .25 : .33 - .1 * k) * t * y - .05 * t * z, .06 + .07 * k + .34 * t * z]; }, '#8F3A32'); },
      safra(){ kure((x, y, z) => [-.26 + .06 * x * (1 - .35 * y), 1.1 + .115 * y, .3 + .06 * z * (1 - .35 * y)], '#5BA24A'); dal([[-.26, 1.2, .28, .017], [-.2, 1.2, .18, .015], [-.21, 1.02, .11, .015]], '#5BA24A', { nv: 7 }); },
      pankreas(){ dal([[-.17, .93, .06, .075], [-.02, .98, .02, .07], [.18, 1.06, -.04, .062], [.36, 1.16, -.09, .052], [.48, 1.24, -.13, .03]], '#F0B04E', { b: u => 1 + .1 * Math.sin(u * 60), n: 50 }); },
      onikip(){ dal([[-.06, 1.04, .14, .062], [-.21, 1, .1, .06], [-.25, .87, .07, .058], [-.13, .77, .08, .056], [.02, .8, .1, .054]], '#F3A683', { n: 34 }); },
      ince(){ dal(inceYol.map(p => [...p, .047]), '#F6BD9C', { n: 230, nv: 10, b: u => 1 + .05 * Math.sin(u * 420) }); },
      kalin(){ dal(kalinYol.map((p, i) => [...p, i > 11 ? .062 : .08]), '#C9825F', { n: 170, nv: 14, b: u => 1 + .13 * Math.abs(Math.sin(u * 62)) }); dal([[-.44, .16, .09, .02], [-.41, .06, .12, .018], [-.36, .02, .13, .014]], '#C9825F', { nv: 8 }); },
      burun(){ kure((x, y, z) => [.062 * x * (1 + .3 * (1 - y) / 2), 3.58 + .13 * y - .05 * z, .3 + .2 * z], '#EFA2B2'); },
      yutak(){ dal([[0, 3.56, .08, .055], [0, 3.4, .02, .062], [0, 3.22, .03, .056]], '#E47C93'); },
      girtlak(){ dal([[0, 3.17, .05, .06], [0, 3.06, .08, .085], [0, 2.95, .07, .066]], '#C7D98F'); top([.03, .07, .012], '#C7D98F', [0, 3.21, .1]).rotation.x = -.5; },
      soluk(){ dal([[0, 2.93, .06, .05], [0, 2.6, .02, .05], [0, 2.32, -.02, .05]], '#D7EAF0'); for (let i = 0; i < 9; i++){ const t = S.mesh(new T.TorusGeometry(.053, .013, 8, 22, 4.6), mt('#7FB9D2'), null, g); t.position.set(0, 2.88 - i * .066, .055 - i * .0085); t.rotation.set(Math.PI / 2, 0, -.73); } },
      brons(){ const b = '#8CC3DA', B = (p, r) => dal(p.map((q, i) => [...q, r * (1 - .22 * i / (p.length - 1))]), b, { nv: 9 }); [[-1, .046], [1, .04]].forEach(([s, r]) => { const k = s < 0 ? 0 : .03; B([[0, 2.33, -.02], [s * .14, 2.21 + k, -.01], [s * .28, 2.06 + k, 0]], r); B([[s * .2, 2.15 + k, -.01], [s * .33, 2.24, .02], [s * .4, 2.38, .02]], r * .6); B([[s * .28, 2.06 + k, 0], [s * .4, 1.95, .05], [s * .5, 1.92, .14]], r * .55); B([[s * .28, 2.06 + k, 0], [s * .36, 1.88, -.02], [s * .42, 1.7, -.06]], r * .6); [[.33, 2.24, .02, .46, 2.3, .1], [.36, 2.3, .02, .32, 2.42, -.08], [.4, 1.95, .05, .53, 2.02, .02], [.42, 1.94, .07, .46, 1.8, .18], [.36, 1.88, -.02, .5, 1.8, -.12], [.39, 1.78, -.04, .32, 1.7, .06], [.42, 1.7, -.06, .5, 1.64, -.02]].forEach(q => B([[s * q[0], q[1], q[2]], [s * (q[0] + q[3]) / 2, (q[1] + q[4]) / 2 + .015, (q[2] + q[5]) / 2], [s * q[3], q[4], q[5]]], r * .34)); }); },
      akciger(){ [[-1, 0, .37], [-1, .385, .56], [-1, .575, 1], [1, 0, .5], [1, .515, 1]].forEach(([s, a, b]) => ciger(s, a, b, '#F08C9E', .5)); },
      diyafram(){ orgu((u, a) => { const x = .66 * u * Math.sin(a), z = .43 * u * Math.cos(a); return [x, .36 * (1 - u * u) + (u > .97 ? -.03 : 0), z]; }, 16, 40, '#C95560', .82).material.side = T.DoubleSide; g.position.y = 1.3; },
      kalp(){ kure((x, y, z) => [.13 + .125 * x * (1 + .15 * y) + .035 * (1 - y), 1.92 + .19 * y, .13 + .12 * z + .03 * (1 - y)], KAN); kure((x, y, z) => [.015 + .12 * x * (1 + .2 * y) + .05 * (1 - y), 1.92 + .165 * y, .19 + .1 * z + .015 * (1 - y)], '#5673D6'); top([.085, .1, .085], '#5673D6', [-.07, 2.06, .1]); top([.095, .08, .08], KAN, [.11, 2.1, .03]); const M = V(.1, 1.95, .14); g.children.forEach(c => { c.scale.multiplyScalar(1.32); c.position.sub(M).multiplyScalar(1.32).add(M); }); },
      aort(){ dal(D.aort.map((p, i) => [...p, i < 5 ? .056 : .044]), KAN); },
      atar(){ cift(s => { dal(D.kol(s).map((p, i) => [...p, .03 - i * .003]), KAN, { nv: 8 }); dal(D.bas(s).map((p, i) => [...p, .027 - i * .003]), KAN, { nv: 8 }); dal(D.bacak(s).map((p, i) => [...p, .036 - i * .0038]), KAN, { nv: 8 }); dal([[.05, 1.13, -.12, .024], [s * .18, 1.1 + s * .03, -.15, .02], [s * .27, 1.06 + s * .05, -.16, .018]], KAN, { nv: 8 }); }); },
      anatop(){ dal(D.ust.map(p => [...p, .05]), KIR); dal(D.alt.map(p => [...p, .05]), KIR); },
      toplar(){ cift(s => { dal(D.vkol(s).map((p, i) => [...p, .032 - i * .0032]), KIR, { nv: 8 }); dal(D.vbas(s).map((p, i) => [...p, .03 - i * .0035]), KIR, { nv: 8 }); dal(D.vbacak(s).map((p, i) => [...p, .038 - i * .004]), KIR, { nv: 8 }); }); },
      akatar(){ cift(s => { dal(D.akA(s).map((p, i) => [...p, i < 3 ? .046 : .034 - (i - 3) * .006]), KIR); dal([[s * .4, 2.14, 0, .026], [s * .5, 2.22, .04, .013]], KIR, { nv: 8 }); dal([[s * .4, 2.14, 0, .026], [s * .48, 1.98, .06, .013]], KIR, { nv: 8 }); }); },
      aktop(){ cift(s => [0, 1].forEach(k => dal(D.akT(s, k).map((p, i) => [...p, .018 + i * .004]), KAN, { nv: 8 }))); },
      dalak(){ kure((x, y, z) => [.53 + .07 * x - .03 * y * y, 1.42 + .15 * y, -.12 + .1 * z], '#7C2F55'); },
      bobrek(){ cift(s => kure((x, y, z) => { const ic = x * s < 0; return [s * .28 + .1 * x * (ic ? .55 + .5 * y * y : 1) + s * .012, (s < 0 ? 1.02 : 1.12) + .175 * y, -.15 + .075 * z]; }, '#A2483C')); },
      bobdamar(){ dal([[.05, 1.42, -.12, .044], [.05, 1.1, -.11, .044], [.04, .7, -.1, .044]], KAN); dal([[-.075, 1.42, -.08, .046], [-.075, 1.1, -.08, .046], [-.06, .7, -.08, .046]], KIR); cift(s => { const y = s < 0 ? 1.04 : 1.14; dal([[.05, 1.15, -.13, .022], [s * .13, y + .02, -.15, .02], [s * .24, y, -.16, .018]], KAN, { nv: 8 }); dal([[-.075, 1.1, -.07, .024], [s * .13, y - .03, -.09, .022], [s * .24, y - .03, -.12, .02]], KIR, { nv: 8 }); }); },
      ureter(){ cift(s => dal(D.ure(s).map(p => [...p, .021]), '#E8B93E', { nv: 9 })); },
      kese(){ kure((x, y, z) => [.15 * x * (1 + .12 * y), .1 + .115 * y, .12 + .12 * z], '#F3CB55'); },
      uretra(){ dal([[0, 0, .13, .026], [0, -.1, .125, .022], [0, -.22, .12, .022]], '#D79B2C', { nv: 9 }); },
      beyin(){ cift(s => kure((x, y, z) => { const k = 1 + .05 * Math.sin(11 * x + 7 * z) * Math.sin(12 * y + 5 * z) + .035 * Math.sin(19 * z + 6 * y), ic = x * s < 0 ? .22 : 1; return [s * .035 + .235 * x * ic * k, 3.87 + (y < 0 ? .19 : .235) * y * k, -.02 + .355 * z * k]; }, '#F0A3B2')); },
      beyincik(){ kure((x, y, z) => { const k = 1 + .06 * Math.sin(34 * y); return [.2 * x * k, 3.6 + .1 * y, -.24 + .13 * z * k]; }, '#D8687F'); },
      sogan(){ dal([[0, 3.68, -.03, .07], [0, 3.56, -.05, .085], [0, 3.42, -.075, .058], [0, 3.28, -.08, .042]], '#F0BE4A'); },
      omurilik(){ dal(VC_ILIK.slice(0, 7).map((p, i) => [p[0], p[1], p[2] - .015, i > 5 ? .014 : .034]), '#F4D35E', { n: 60 }); },
      sinir(){ const c = '#E9B62F'; cift(s => { dal(D.sKol(s).map((p, i) => [...p, .024 - i * .0022]), c, { nv: 7 }); dal(D.sBacak(s).map((p, i) => [...p, .028 - i * .0025]), c, { nv: 7 }); for (let f = 0; f < 4; f++) dal([[s * 1.36, .1, .15, .01], [s * (1.37 + f * .025), -.12, .17, .009], [s * (1.37 + f * .035), -.36, .2, .006]], c, { nv: 6, n: 8 }); for (let k = 0; k < 10; k++){ const y = 2.45 - k * .13, z = -.17 - .1 * Math.sin((2.7 - y) * 1.6); dal([[0, y + .05, z, .011], [s * .3, y - .02, z - .06, .009], [s * .56, y - .12, -.08, .007], [s * .6, y - .2, .1, .005]], c, { nv: 6, n: 14 }); } dal([[s * .03, 3.5, -.02, .012], [s * .2, 3.4, .12, .009], [s * .26, 3.5, .26, .006]], c, { nv: 6 }); }); },
      hipotalamus(){ top([.12, .085, .115], '#F29BC1', [0, 3.8, .03]); },
      hipofiz(){ dal([[0, 3.74, .07, .022], [0, 3.66, .11, .022]], '#D9478F', { nv: 8 }); top([.085, .078, .078], '#D9478F', [0, 3.58, .14]); },
      epifiz(){ top([.065, .058, .076], '#8E72F0', [0, 3.77, -.2]); },
      tiroit(){ cift(s => kure((x, y, z) => [s * .1 + .068 * x * (1 - .2 * y), 2.96 + .15 * y, .1 + .06 * z - .02 * Math.abs(x)], '#D65F38')); top([.09, .042, .035], '#D65F38', [0, 2.9, .14]); },
      paratiroit(){ cift(s => [3.04, 2.88].forEach(y => top(.038, '#F5D04A', [s * .13, y, .02]))); },
      bobustu(){ cift(s => kure((x, y, z) => [s * .26 + .13 * x * (1 - .55 * (y + 1) / 2), (s < 0 ? 1.24 : 1.34) + .085 * y - .06 * x * x, -.14 + .065 * z], '#EE9A3A')); },
      esey(){ cift(s => top([.09, .066, .066], '#C779D9', [s * .24, .22, .06])); }
    };
    /* etiket çizgisinin gösterdiği nokta (organın üstünde) */
    const YER = { kafatasi: [.2, 4.02, .16], omurga: [0, .98, -.08], kaburga: [-.7, 1.72, .1], gogus: [0, 2.16, .37], omuz: [.42, 2.6, .24], pazu: [-1, 1.85, .03], onkol: [1.26, .7, .08], el: [-1.4, -.22, .19], legen: [.44, .5, .02], uyluk: [-.44, -.9, .1], diz: [.315, -2, .18], kaval: [-.3, -3, .05], ayak: [.31, -4, .32], agiz: [.07, 3.35, .43], tukuruk: [-.29, 3.42, .1], yemekb: [0, 2.5, -.07], mide: [.5, 1.36, .26], karaciger: [-.5, 1.42, .28], safra: [-.27, 1.06, .36], pankreas: [-.06, .94, .12], onikip: [-.27, .86, .12], ince: [.1, .44, .25], kalin: [.53, .66, .1], burun: [0, 3.6, .46], yutak: [0, 3.4, .06], girtlak: [.05, 3.06, .15], soluk: [0, 2.6, .07], brons: [.3, 2.09, .03], akciger: [-.56, 1.92, .2], diyafram: [.3, 1.46, .26], kalp: [.2, 1.84, .3], aort: [.07, 1.38, -.08], atar: [.24, .28, -.01], anatop: [-.08, 1.42, .01], toplar: [-.17, .28, -.04], akatar: [.36, 2.17, .03], aktop: [-.33, 1.99, -.02], dalak: [.56, 1.42, -.03], bobrek: [-.33, 1, -.08], bobdamar: [.16, 1.15, -.13], ureter: [.18, .58, -.06], kese: [.07, .13, .24], uretra: [0, -.15, .14], beyin: [.17, 3.98, .2], beyincik: [.1, 3.6, -.34], sogan: [0, 3.5, 0], omurilik: [0, 1.75, -.24], sinir: [.3, 2.04, -.28], hipotalamus: [.04, 3.82, .13], hipofiz: [0, 3.57, .21], epifiz: [0, 3.77, -.24], tiroit: [.12, 2.99, .16], paratiroit: [-.13, 2.88, .05], bobustu: [-.27, 1.25, -.08], esey: [.25, .22, .12] };
    if (typeof S.vals.kem === 'undefined') S.vals.kem = false;
    const yap = id => { if (org[id]) return org[id]; const q = S.group(root); q.userData.id = id; org[id] = { g: q, m: [] }; g = q; oid = id; YAP[id](); birlestir(q); q.visible = false; g = null; return org[id]; };
    /* saydam gövde: önce yalnız derinlik, sonra kenarları koyulaşan ince renk; içteki dikişler görünmez */
    const deri = () => {
      const q = S.group(root), on = new T.MeshBasicMaterial({ colorWrite: false, transparent: true }), ust = new T.MeshStandardMaterial({ color: '#A796EE', roughness: .8, transparent: true, depthWrite: false }); ust.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace(/}\s*$/, '  gl_FragColor.a = mix(.05, .62, pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2));\n}'); };
      org.deri = { g: q, m: [] }; g = q; oid = 'deri'; const P = [[2.86, .2, .2, -.02], [2.73, .37, .24, -.03], [2.62, .64, .28, -.03], [2.48, .82, .33, -.02], [2.2, .86, .41, .01], [1.86, .8, .46, .03], [1.45, .71, .44, .03], [1, .62, .4, .02], [.62, .67, .41, .0], [.25, .74, .44, -.03], [-.08, .7, .42, -.03], [-.3, .4, .3, -.02]], ara = (k, u) => { const x = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), t = x - i, a = P[Math.max(0, i - 1)][k], b = P[i][k], c = P[i + 1][k], d = P[Math.min(P.length - 1, i + 2)][k]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
      orgu((u, a) => { const s = Math.sin(a), c = Math.cos(a), us = v => Math.sign(v) * Math.pow(Math.abs(v), .86); return [ara(1, u) * us(s), ara(0, u), ara(3, u) + ara(2, u) * us(c)]; }, 50, 44, on);
      kure((x, y, z) => [.4 * x * (1 - .22 * Math.max(0, -y)), 3.7 + .53 * y, .02 + .46 * z * (1 - .1 * Math.max(0, -y)) + (y < 0 ? .06 * -y : 0)], on); dal([[0, 3.4, -.02, .22], [0, 3.05, -.04, .205], [0, 2.74, -.04, .26]], on, { nv: 24 }); dal([[0, 3.68, .47, .03], [0, 3.58, .53, .055]], on, { nv: 10 });
      cift(s => { S.ball([.04, .1, .07], on, [s * .41, 3.64, -.02], null, g); dal([[s * .62, 2.35, -.02, .2], [s * .86, 2.31, -.015, .22], [s * .97, 2.1, 0, .195], [s * 1.02, 1.85, 0, .175], [s * 1.12, 1.25, 0, .125], [s * 1.2, .9, .04, .13], [s * 1.35, .12, .14, .08], [s * 1.385, .0, .15, .085]], on, { nv: 26, uc: 7 }); S.ball([.095, .2, .06], on, [s * 1.4, -.12, .17], null, g).rotation.x = .12; for (let f = 0; f < 4; f++) dal([[s * (1.335 + f * .042), -.24, .18, .032], [s * (1.34 + f * .05), -.42 + Math.abs(f - 1.4) * .02, .21, .029], [s * (1.342 + f * .053), -.55 + Math.abs(f - 1.4) * .035, .22, .024]], on, { nv: 10 }); dal([[s * 1.31, -.04, .2, .036], [s * 1.25, -.18, .28, .034], [s * 1.24, -.28, .32, .026]], on, { nv: 10 }); dal([[s * .37, .02, -.02, .37], [s * .39, -.6, .0, .325], [s * .36, -1.35, .02, .25], [s * .32, -2, .02, .185], [s * .32, -2.55, -.05, .2], [s * .3, -3.3, -.04, .125], [s * .29, -3.85, -.03, .1]], on, { nv: 24 }); kure((x, y, z) => [s * .31 + .12 * x * (1 + .15 * z), Math.max(-4.13, -4 + .16 * y - .06 * z), .1 + .37 * z], on); });
      birlestir(q); const m = q.children[0]; m.renderOrder = 5; const u = S.mesh(m.geometry, ust, null, q); u.renderOrder = 6; g = null;
    };
    /* --- akan kan ve idrar --- */
    const akis = (sis, l, c, n, r, hiz) => { oid = 'akis'; org.akis = org.akis || { g: null, m: [] }; const m = new T.InstancedMesh(kucuk, S.mat(c, { key: 'akis', glow: .35 }), n * l.length); m.renderOrder = 3; m.frustumCulled = false; root.add(m); AK.push({ sis, m, r, hiz, n, E: l.map(p => new T.CatmullRomCurve3(p.map(q => V(q[0], q[1], q[2])))) }); }, M4 = new T.Matrix4(), ters = p => p.slice().reverse();
    const akisKur = () => { if (AK.length) return; akis('dolasim', [D.aort, D.kol(-1), D.kol(1), D.bas(-1), D.bas(1), D.bacak(-1), D.bacak(1), ters(D.akT(-1, 0)).reverse(), D.akT(1, 0)], '#FFB3A6', 7, .021, .16); akis('dolasim', [D.ust, D.alt, ters(D.vkol(-1)), ters(D.vkol(1)), ters(D.vbas(-1)), ters(D.vbas(1)), ters(D.vbacak(-1)), ters(D.vbacak(1)), D.akA(-1), D.akA(1)], '#B9CBFF', 7, .021, .12); akis('bosaltim', [D.ure(-1), D.ure(1)], '#FFF0A8', 5, .017, .14); };
    /* --- denetimler --- */
    S.choice('sis', 'Sistem', Object.keys(VC_SIS).map(k => [k, VC_SIS[k][0]]), 'iskelet'); const liste = document.createElement('div'); liste.className = 'sc'; $('#sim-ctl').appendChild(liste); S.toggle('ad', 'Adları göster', true); S.toggle('kem', 'İskeleti de göster', false);
    /* izleme ve sınama düğmeleri: modelin hemen altında */
    const cubuk = document.createElement('div'); cubuk.className = 'vc-b'; S.arac('').appendChild(cubuk);
    const dugme = () => {
      const y = VC_YOL[S.vals.sis], son = yol && yol.i === y[1].length - 1, b = (k, ad, ana, kap) => `<button type="button" class="btn${ana ? ' primary' : ''}" data-v="${k}"${kap ? ' disabled' : ''}>${ad}</button>`, f = cubuk.contains(document.activeElement) ? document.activeElement.dataset.v : '';
      cubuk.innerHTML = yol ? b('g', 'Önceki', 0, !yol.i) + b('i', son ? 'Bitir' : 'Sonraki adım', 1) + (son ? '' : b('y', 'Bırak')) : quiz ? (quiz.i < quiz.l.length ? '' : b('q', 'Yeniden sına', 1)) + b('x', 'Sınamayı bitir') : (y ? b('y', y[0], 1) : '') + b('q', 'Beni sına');
      if (f){ const e = cubuk.querySelector(`[data-v="${f}"]:not(:disabled)`) || cubuk.querySelector('.btn:not(:disabled)'); if (e) e.focus({ preventScroll: true }); }
    };
    cubuk.addEventListener('click', e => {
      const b = e.target.closest('[data-v]'), k = b && b.dataset.v; if (!k) return; const n = VC_YOL[S.vals.sis] ? VC_YOL[S.vals.sis][1].length : 0; sel = '';
      if (k === 'y') yol = yol ? null : { i: 0 }; else if (k === 'g') yol.i = Math.max(0, yol.i - 1); else if (k === 'i'){ if (++yol.i >= n) yol = null; }
      else if (k === 'x') quiz = null; else { const l = VC_SIS[S.vals.sis][2].slice(); for (let i = l.length - 1; i > 0; i--){ const j = Math.floor(S.rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } quiz = { l: l.slice(0, 6), i: 0, ok: 0, yan: 0, son: null }; }
      goster(); if (yol) odak(); else tumu(); labOyna('b', k);
    });
    /* kamera: yolun geçtiği yere ya da sistemin tamamına */
    const uc = (x, y, z, d) => { const v = S.view; v.auto = false; kay = { t: 0, a: [v.tx, v.ty, v.tz, v.dist], b: [x, y, z, d] }; S.dirty = true; };
    const tumu = () => { const b = VC_SIS[S.vals.sis][4]; uc(0, b.ty, 0, b.dist); };
    const odak = () => { const p = yolNok(VC_YOL[S.vals.sis][1][yol.i][2]), k = i => [Math.min(...p.map(q => q[i])), Math.max(...p.map(q => q[i]))], a = k(0), b = k(1); uc((a[0] + a[1]) / 2, (b[0] + b[1]) / 2, 0, clamp(Math.max((a[1] - a[0]) * 1.4, b[1] - b[0]) * 2.4 + 2.2, 3.3, 8)); };
    const lokM = S.mat('#FFFFFF', { key: 'lok', glow: 1 }), lok = [0, 1, 2, 3, 4].map(() => { const m = S.ball(.05, lokM, null, null, root); m.renderOrder = 4; m.visible = false; return m; }); let lokE = null;
    /* hangi organ ne kadar görünsün */
    const boya = () => {
      const s = VC_SIS[S.vals.sis], ad = yol ? VC_YOL[S.vals.sis][1][yol.i][0] : sel; Object.keys(org).forEach(id => { if (id === 'deri' || id === 'akis') return; const o = org[id], ic = s[2].includes(id), hay = !ic && s[3].includes(id), kem = !ic && S.vals.kem && VC_SIS.iskelet[2].includes(id); o.g.visible = ic || hay || kem; if (!o.g.visible) return; const on = id === ad;
        o.m.forEach(m => { const b = m.userData.op, op = on ? (yol ? .5 : Math.max(b, .8)) : hay || kem ? .15 : ad ? (yol ? .13 : .2) * (b < 1 ? .8 : 1) : b; m.opacity = op; m.depthWrite = op > .95; if (m.emissive){ m.emissive.set(on ? m.color : '#000'); m.emissiveIntensity = on ? .38 : 0; } }); o.g.children.forEach(c => { c.renderOrder = on ? 2 : hay || kem ? 0 : 1; }); });
      etiket.forEach(([id, l]) => { l.first = id === ad; l.on = !quiz && (id === ad || (S.vals.ad && !yol && !ad)); l.el.classList.toggle('on', id === ad); }); liste.querySelectorAll('[data-o]').forEach(b => { b.classList.toggle('on', b.dataset.o === ad); b.disabled = !!quiz || !!yol; }); S.dirty = true;
    };
    const goster = () => {
      const y = VC_YOL[S.vals.sis]; dugme(); lok.forEach(m => { m.visible = !!yol; });
      if (yol){ const a = y[1][yol.i]; if (yol.k !== yol.i){ yol.k = yol.i; yol.t = 0; lokE = new T.CatmullRomCurve3(yolNok(a[2]).map(p => V(...p))); } S.read(`<div class="sim-quiz"><strong>${esc(VC_ORG[a[0]][0])}</strong> <span class="hint">${yol.i + 1}/${y[1].length}</span><p>${esc(a[1])}</p></div>`); }
      else if (quiz){ const [h, d] = quiz.son || []; S.read(`<div class="sim-quiz">${quiz.i < quiz.l.length ? `<strong>${esc(VC_ORG[quiz.l[quiz.i]][0])}</strong> hangisi? Modelde dokun. <span class="hint">${quiz.i + 1}/${quiz.l.length}, ${quiz.ok} doğru</span>` : `<strong>${quiz.l.length} parçadan ${quiz.ok} tanesini ilk denemede buldun.</strong>`}${h ? `<p class="${h === d ? 'ok-t' : 'no-t'}">${h === d ? `Doğru! ${esc(VC_ORG[h][0])}: ${esc(VC_ORG[h][1])}` : `Orası ${esc(VC_ORG[d][0].toLocaleLowerCase('tr'))}. Bir daha dene.`}</p>` : ''}</div>`); }
      else { const s = VC_SIS[S.vals.sis], o = VC_ORG[sel]; S.kv(o ? [[o[0], o[1], 'hl wide'], ['Bilmen gereken', o[2], 'wide']] : [[s[0] === 'Hepsi' ? 'İç organlar' : s[0] + ' sistemi', s[1], 'hl wide']]); }
      boya();
    };
    const sec = (id, git) => { sel = id === sel && !git ? '' : id; if (sel && git){ const p = YER[sel]; uc(p[0] * .6, p[1], 0, /^(hip|epi|para|tiroit|safra|uretra|tukuruk)/.test(sel) ? 3 : Math.max(3.6, VC_SIS[S.vals.sis][4].dist * .72)); } goster(); };
    const sistem = () => {
      const s = VC_SIS[S.vals.sis]; quiz = yol = null; sel = ''; kay = null; s[2].concat(s[3], S.vals.kem ? VC_SIS.iskelet[2] : []).forEach(yap); if (/dolasim|bosaltim/.test(S.vals.sis)) akisKur(); S.pick.length = 0; s[2].forEach(id => S.pick.push(org[id].g)); S.unlabel(); etiket = s[2].map(id => { const l = S.label(VC_ORG[id][0], (s[5] || {})[id] || YER[id], 'mini sut'); l.id = id; return [id, l]; }); anlik = '';
      liste.innerHTML = '<span class="sl-h"><span>' + (S.vals.sis === 'iskelet' ? 'Kemikler' : 'Organlar') + '</span></span><div class="chips">' + s[2].map(id => `<button type="button" class="fchip" data-o="${id}">${esc(VC_ORG[id][0])}</button>`).join('') + '</div>'; AK.forEach(a => { a.m.visible = a.sis === S.vals.sis; }); S.look(Object.assign({ tx: 0, tz: 0, auto: false }, s[4])); goster();
    };
    liste.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b || quiz || yol) return; sec(b.dataset.o, true); labOyna('t', b.dataset.o); });
    S.changed = id => { if (id === 'sis') sistem(); else if (id === 'kem'){ if (S.vals.kem) VC_SIS.iskelet[2].forEach(yap); boya(); } else boya(); };
    deri(); sistem();
    const cevap = id => { if (!id || quiz.i >= quiz.l.length) return; const h = quiz.l[quiz.i]; quiz.son = [h, id]; if (id === h){ if (!quiz.yan) quiz.ok++; quiz.i++; quiz.yan = 0; } else quiz.yan = 1; goster(); };
    /* saydam akciğerin içinden görünen organa dokunulursa o seçilsin */
    const kim = h => { let x = h && h.object; while (x && x.userData.id == null) x = x.parent; return x ? x.userData.id : ''; }; S.vurus = l => kim(l[0]) === 'akciger' && l.find(h => /^(kalp|brons|soluk|aort|yemekb)$/.test(kim(h))) || l[0];
    const P = V(0, 0, 0);
    return {
      /* küçük bezlere tam isabet zor: 24 pikselden yakın organ seçilir */
      tap(id, hit, nd){ if (yol) return; if (!id && nd){ const w = S.scene && $('#sim-cv'), W = w ? w.clientWidth : 0, Hh = w ? w.clientHeight : 0; let m = 24; VC_SIS[S.vals.sis][2].forEach(k => { org[k].g.children.forEach(c => { c.geometry.computeBoundingSphere(); P.copy(c.geometry.boundingSphere.center); org[k].g.localToWorld(P).project(S.cam); const d = Math.hypot((P.x - nd.x) * W / 2, (P.y - nd.y) * Hh / 2); if (d < m && c.geometry.boundingSphere.radius < .4){ m = d; id = k; } }); }); if (id) labOyna('t', id); } if (quiz) return cevap(id); if (id && !VC_ORG[id]) return; if (id) sec(id, !hit && !nd); else if (sel) sec(sel); },
      /* odada ortak: sistem, seçili organ, izlenen adım ve sınama iki tarafta da aynı; kayıtta yalnız sistem ve organ */
      al: () => ({ s: S.vals.sis, o: sel, a: !!S.vals.ad, k: !!S.vals.kem, y: yol ? yol.i : -1, q: quiz ? { l: quiz.l, i: quiz.i, o: quiz.ok, y: quiz.yan, s: quiz.son } : null }),
      ver(d, uzak){
        if (!d || !VC_SIS[d.s]) return; const var_ = k => typeof k === 'string' && VC_SIS[d.s][2].includes(k), once = sel, y = VC_YOL[d.s], n = Number.isInteger(d.y) && y && d.y >= 0 && d.y < y[1].length ? d.y : -1, q = d.q, eski = yol ? yol.i : -1; S.set_ad(d.a !== false); S.set_kem(d.k === true); if (d.s !== S.vals.sis || S.vals.kem){ if (d.s !== S.vals.sis){ S.set_sis(d.s); sistem(); } else VC_SIS.iskelet[2].forEach(yap); }
        sel = var_(d.o) ? d.o : ''; yol = uzak && n >= 0 ? (yol && eski === n ? yol : { i: n }) : null; quiz = uzak && !yol && q && Array.isArray(q.l) && q.l.length && q.l.length <= 6 && q.l.every(var_) && Number.isInteger(q.i) && q.i >= 0 && q.i <= q.l.length ? { l: q.l.slice(), i: q.i, ok: clamp(Math.round(Number(q.o)) || 0, 0, q.i), yan: q.y ? 1 : 0, son: Array.isArray(q.s) && var_(q.s[0]) && var_(q.s[1]) ? [q.s[0], q.s[1]] : null } : null;
        goster(); if (uzak){ if (yol){ if (n !== eski) odak(); } else if (sel){ if (sel !== once) sec(sel, true); } else if (eski >= 0) tumu(); } else if (sel){ const p = YER[sel], v = S.view; v.tx = p[0] * .6; v.ty = p[1]; }
      },
      live: () => !!yol || !!kay || (!sakin && /solunum|dolasim|bosaltim|hepsi/.test(S.vals.sis)), gor: () => ({ sel, sis: S.vals.sis, yol, quiz, org }),
      draw(dt, t){
        const s = S.vals.sis; if (kay){ kay.t = Math.min(1, kay.t + dt / .7); const k = kay.t * kay.t * (3 - 2 * kay.t), v = S.view; ['tx', 'ty', 'tz', 'dist'].forEach((a, i) => { v[a] = lerp(kay.a[i], kay.b[i], k); }); if (kay.t >= 1) kay = null; }
        /* soluk: 4 saniyede bir al ve ver; diyafram inerken akciğer genişler */
        if (org.akciger && !sakin){ soluk = .5 - .5 * Math.cos(t * Math.PI / 2); const k = 1 + .045 * soluk, a = org.akciger.g; a.scale.set(k, k, k); a.position.set(0, 2.1 * (1 - k) - .03 * soluk, 0); if (org.diyafram){ org.diyafram.g.scale.y = 1 - .42 * soluk; } }
        if (s === 'solunum' && !sakin){ const al = Math.sin(t * Math.PI / 2) >= 0 ? 'al' : 'ver'; if (al !== anlik){ anlik = al; etiket.forEach(([id, l]) => { if (id === 'diyafram') l.set(al === 'al' ? 'Diyafram kasılıyor, iniyor' : 'Diyafram gevşiyor, yükseliyor'); if (id === 'akciger') l.set(al === 'al' ? 'Akciğerler doluyor' : 'Akciğerler boşalıyor'); }); } }
        if (org.kalp && !sakin){ const f = (t * 1.15) % 1, v = 1 + .055 * Math.exp(-Math.pow((f - .18) / .07, 2)) - .05 * Math.exp(-Math.pow((f - .38) / .1, 2)), a = org.kalp.g; a.scale.set(v, v, v); a.position.set(.1 * (1 - v), 1.95 * (1 - v), .14 * (1 - v)); }
        if (!sakin) AK.forEach(a => { if (!a.m.visible) return; let i = 0; a.E.forEach((E, k) => { for (let j = 0; j < a.n; j++){ E.getPoint((j / a.n + t * a.hiz + k * .037) % 1, P); M4.makeScale(a.r, a.r, a.r).setPosition(P); a.m.setMatrixAt(i++, M4); } }); a.m.material.opacity = 1; a.m.instanceMatrix.needsUpdate = true; });
        if (yol && lokE){ const a = VC_YOL[s][1][yol.i], uz = lokE.getLength(); yol.t += dt * clamp(.62 / uz, .07, .55); const u = yol.t % 1.12, k = clamp(u, 0, 1); lok.forEach((m, i) => { const q = k - i * clamp(.075 / uz, .008, .09); m.visible = q >= 0 && u <= 1.06; if (m.visible) lokE.getPoint(q, m.position); m.scale.setScalar((s === 'bosaltim' ? .038 : .055) * (1 - i * .17)); }); const r = [KAN, KIR, null, null, null, '#F2C230'][a[3]], c = a[3] == null ? { sindirim: '#FFD23F', solunum: '#5CC8F2', sinir: '#FFE34D' }[s] : r; const C = lokM; if (a[3] === 2) C.color.set(KIR).lerp(new T.Color(KAN), k); else if (a[3] === 3) C.color.set(KAN).lerp(new T.Color(KIR), clamp(k * 1.6 - .5, 0, 1)); else if (a[3] === 4) C.color.set(KAN).lerp(new T.Color('#F2C230'), k); else C.color.set(c); C.emissive.copy(C.color); C.emissiveIntensity = .75; }
      }
    };
  }
});
