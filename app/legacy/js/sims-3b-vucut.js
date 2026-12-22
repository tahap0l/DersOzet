/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const VC_ORG = {
  kafatasi: ["Kafatası", "Beyni ve duyu organlarını korur.", "Yassı kemiklerden oluşur, aralarında oynamaz eklem vardır. Yalnız alt çene hareketlidir."],
  omurga: ["Omurga", "Gövdeyi dik tutar, omuriliği korur.", "33 omurdan oluşur. Aralarında kıkırdak diskler ve yarı oynar eklemler bulunur; omurlar düzensiz kemiktir."],
  kaburga: ["Kaburgalar", "Kalbi ve akciğerleri korur, soluk alıp vermeye yardım eder.", "12 çifttir ve yassı kemiktir. Soluk alırken kaburgalar arası kaslar kasılır, göğüs kafesi genişler."],
  gogus: ["Göğüs kemiği", "Kaburgaları önde birleştirir.", "Yassı kemiktir. Yetişkinde kan hücreleri özellikle yassı kemiklerdeki kırmızı ilikte üretilir."],
  omuz: ["Köprücük ve kürek kemiği", "Kolu gövdeye bağlar.", "Kürek kemiği yassı kemiktir. Omuz eklemi oynar eklemdir, vücudun en hareketli eklemidir."],
  pazu: ["Pazu kemiği", "Üst kolu taşır.", "Uzun kemiktir. Uzun kemikler, uçlarına yakın büyüme kıkırdağı sayesinde boyca uzar."],
  onkol: ["Ön kol ve dirsek kemiği", "Dirsekle bilek arasındaki iki kemiktir; bileği döndürmeyi sağlar.", "İkisi de uzun kemiktir. Dirsekte oynar eklem vardır."],
  el: ["El kemikleri", "Tutmayı ve kavramayı sağlar.", "Bilek kemikleri kısa, parmak kemikleri uzun kemiktir."],
  legen: ["Leğen kemiği", "Karın organlarını alttan destekler, bacakları gövdeye bağlar.", "Yassı kemiktir, kırmızı ilik bulundurur."],
  uyluk: ["Uyluk kemiği", "Vücudun ağırlığını taşır.", "Vücudun en uzun ve en güçlü kemiğidir. Kalçayla oynar eklem yapar."],
  diz: ["Diz kapağı kemiği", "Diz eklemini önden korur.", "Kas kirişinin içinde yer alan susamsı bir kemiktir."],
  kaval: ["Kaval ve baldır kemiği", "Dizle ayak bileği arasındaki iki kemiktir; ağırlığı kaval kemiği taşır.", "İkisi de uzun kemiktir. Öndeki kalın olan kaval kemiğidir."],
  ayak: ["Ayak kemikleri", "Vücudu dengede tutar, yürümeyi sağlar.", "Bilek kemikleri kısa, parmak kemikleri uzun kemiktir."],
  agiz: ["Ağız", "Besin çiğnenir ve tükürükle karışır.", "Nişastanın kimyasal sindirimi burada başlar. Protein ve yağ ağızda sindirilmez."],
  tukuruk: ["Tükürük bezleri", "Tükürük salgılar, lokmayı yumuşatır.", "Tükürükteki amilaz nişastayı parçalar. Sindirime yardımcı organdır: içinden besin geçmez."],
  yemekb: ["Yemek borusu", "Lokmayı mideye iletir.", "Enzim salgılamaz. Lokma, kasların dalga gibi kasılmasıyla (peristaltik hareket) ilerler."],
  mide: ["Mide", "Besini çalkalayıp bulamaca çevirir.", "Proteinin kimyasal sindirimi burada başlar. HCl, pepsinojeni pepsine çevirir; ortam asidiktir."],
  karaciger: ["Karaciğer", "Safra üretir, besin depolar, zararlı maddeleri etkisiz hâle getirir.", "Safrada enzim yoktur; yağı küçük damlalara ayırır (mekanik sindirim). Glikozu glikojen olarak depolar, amonyağı üreye çevirir."],
  safra: ["Safra kesesi", "Karaciğerin ürettiği safrayı depolar.", "Safrayı üretmez; depolar ve onikiparmak bağırsağına boşaltır."],
  pankreas: ["Pankreas", "Sindirim enzimlerini onikiparmak bağırsağına, hormonlarını kana verir.", "Karma bezdir. Başlıca enzimleri amilaz, lipaz ve tripsinojendir. İnsülin kan şekerini düşürür, glukagon yükseltir."],
  onikip: ["Onikiparmak bağırsağı", "İnce bağırsağın ilk bölümüdür; safra ve pankreas özsuyu buraya dökülür.", "Yağın kimyasal sindirimi burada, pankreasın lipaz enzimiyle başlar."],
  ince: ["İnce bağırsak", "Sindirimi tamamlar, besinleri emer.", "Karbonhidrat, protein ve yağın sindirimi burada biter. Villus ve mikrovilluslar emilim yüzeyini artırır."],
  kalin: ["Kalın bağırsak", "Su ve mineralleri emer, atığı dışarı verir.", "Kimyasal sindirim olmaz. Yararlı bakteriler B ve K vitamini üretir. Başındaki kör bağırsakta apandis bulunur."],
  burun: ["Burun boşluğu", "Havayı ısıtır, nemlendirir ve temizler.", "Kıllar ve mukus tozu tutar. Burundan soluk almak bu yüzden ağızdan almaktan sağlıklıdır."],
  yutak: ["Yutak", "Havayı gırtlağa, besini yemek borusuna yönlendirir.", "Solunum ve sindirim sisteminin ortak yoludur. Yutkunurken gırtlak kapağı soluk borusunu kapatır."],
  girtlak: ["Gırtlak", "Ses tellerini barındırır, havayı soluk borusuna geçirir.", "Kıkırdak yapılıdır. Burada gaz değişimi olmaz."],
  soluk: ["Soluk borusu", "Havayı akciğerlere iletir.", "C biçimli kıkırdak halkalar açık kalmasını sağlar. İç yüzeyindeki silli hücreler mukusu yukarı iter."],
  brons: ["Bronşlar", "Havayı akciğerlerin içine dağıtır.", "Dallanarak bronşçuklara, onlar da alveollere ulaşır. Bronşçuklarda kıkırdak yoktur."],
  akciger: ["Akciğerler", "Kanla hava arasında gaz değişimi yapar.", "Alveollerde difüzyonla O₂ kana, CO₂ alveole geçer. Sağ akciğer üç, sol akciğer iki lopludur; kendi kası yoktur."],
  diyafram: ["Diyafram", "Kasılıp gevşeyerek soluk alıp vermeyi sağlar.", "Soluk alırken kasılıp düzleşir, göğüs boşluğu genişler, iç basınç düşer. Soluk verirken gevşeyip kubbeleşir."],
  kalp: ["Kalp", "Kanı bütün vücuda pompalar.", "Dört odacıklıdır. Sağ yarısında oksijeni az, sol yarısında oksijeni bol kan bulunur. Sol karıncığın kası en kalındır."],
  aort: ["Aort", "Oksijeni bol kanı kalpten vücuda dağıtır.", "Sol karıncıktan çıkar. Vücudun en geniş atardamarıdır, kan basıncı en yüksek buradadır."],
  atar: ["Atardamarlar", "Kanı kalpten organlara götürür.", "Duvarı kalın ve esnektir, kan basıncı yüksektir. Nabız bu damarlarda hissedilir."],
  anatop: ["Ana toplardamarlar", "Vücuttan dönen, oksijeni az kanı sağ kulakçığa getirir.", "Üst ana toplardamar baş ve kollardan, alt ana toplardamar gövde ve bacaklardan gelen kanı taşır."],
  toplar: ["Toplardamarlar", "Kanı organlardan kalbe getirir.", "Kan basıncı düşüktür. Bacaklardaki kapakçıklar kanın geri kaçmasını önler, iskelet kasları yukarı itmeye yardım eder."],
  akatar: ["Akciğer atardamarı", "Oksijeni az (kirli) kanı kalpten akciğerlere götürür.", "Sağ karıncıktan çıkar ve mavi çizilir. Atardamarı atardamar yapan, taşıdığı kan değil kanı kalpten götürmesidir."],
  aktop: ["Akciğer toplardamarı", "Oksijeni bol (temiz) kanı akciğerlerden kalbe getirir.", "Dört tanedir ve sol kulakçığa açılır. Temiz kan taşıyan toplardamardır."],
  dalak: ["Dalak", "Yaşlı alyuvarları parçalar, kan depolar, bağışıklığa katılır.", "Vücudun en büyük lenf organıdır."],
  bobrek: ["Böbrekler", "Kanı süzer, idrar oluşturur.", "Görev birimi nefrondur: süzülme, geri emilim, salgılama. Sağ böbrek, üstündeki karaciğer yüzünden biraz daha aşağıdadır."],
  bobdamar: ["Böbrek damarları", "Atardamar süzülecek kanı getirir, toplardamar temizlenen kanı götürür.", "Üresi en az kan böbrek toplardamarındadır; ama oksijeni azdır, çünkü böbrek hücreleri onu kullanmıştır."],
  ureter: ["İdrar kanalları (üreter)", "İdrarı böbrekten idrar kesesine taşır.", "Her böbrekten bir tane çıkar. İdrar peristaltik hareketle ilerler, bileşimi artık değişmez."],
  kese: ["İdrar kesesi", "İdrarı toplar.", "Dolunca duvarındaki gerilme beyne bildirilir. İdrar burada değil, nefronda oluşur."],
  uretra: ["İdrar yolu (üretra)", "İdrarı vücudun dışına atar.", "Çıkışını halka biçimli kaslar denetler; dıştaki kas isteğimizle çalışır."],
  beyin: ["Beyin", "Düşünme, öğrenme, bellek, istemli hareket ve duyuların merkezidir.", "Dışında boz madde (hücre gövdeleri), içinde ak madde (miyelinli aksonlar) vardır. Omurilikte tam tersidir."],
  beyincik: ["Beyincik", "Dengeyi ve kasların uyumlu çalışmasını sağlar.", "Arka beyindedir. İç kulaktaki yarım daire kanallarıyla birlikte çalışır."],
  sogan: ["Omurilik soğanı", "Solunum, dolaşım, sindirim gibi yaşamsal olayları yönetir.", "Yutma, öksürme, hapşırma ve kusma refleksleri buradan yönetilir. Beyinden gelen sinirlerin çoğu burada çaprazlanır."],
  omurilik: ["Omurilik", "Beyinle vücut arasında bilgi taşır, refleksleri yönetir.", "Dışında ak madde, içinde boz madde vardır. Duyu siniri arka kökten girer, motor sinir ön kökten çıkar."],
  sinir: ["Çevresel sinirler", "Uyarıyı merkeze, emri kas ve bezlere taşır.", "12 çift kafa, 31 çift omurilik siniri vardır. Somatik bölüm iskelet kaslarını, otonom bölüm iç organları yönetir."],
  hipotalamus: ["Hipotalamus", "Hipofizi yönetir; vücut sıcaklığını, su dengesini, açlık ve susuzluğu düzenler.", "Sinir sistemiyle endokrin sistemi birbirine bağlar. ADH ve oksitosini üretir."],
  hipofiz: ["Hipofiz", "Öbür salgı bezlerini uyaran hormonlar salgılar.", "Ön lop: büyüme hormonu (STH), TSH, ACTH, FSH, LH, prolaktin. Arka lop: ADH ve oksitosini depolayıp kana verir."],
  epifiz: ["Epifiz", "Melatonin salgılar.", "Biyolojik saati, uyku ve uyanıklığı düzenler; karanlıkta daha çok melatonin salgılanır."],
  tiroit: ["Tiroit bezi", "Tiroksinle metabolizma hızını ayarlar.", "Tiroksinin yapısında iyot vardır. Kalsitonin, kandaki kalsiyumu kemiklere geçirerek düşürür."],
  paratiroit: ["Paratiroit bezleri", "Parathormonla kandaki kalsiyumu yükseltir.", "Tiroit bezinin arkasındaki dört küçük bezdir. Parathormonla kalsitonin zıt (antagonist) çalışır."],
  bobustu: ["Böbrek üstü bezleri", "Vücudu strese hazırlar, tuz dengesini ayarlar.", "Kabuk bölgesi kortizol ve aldosteron, öz bölgesi adrenalin ve noradrenalin salgılar."],
  esey: ["Eşeysel bezler", "Eşey hormonlarını ve üreme hücrelerini üretir.", "Yumurtalık östrojen ve progesteron, testis testosteron salgılar. Modelde yumurtalıkların yeri gösteriliyor."]
};
const VC_SIS = {
  iskelet: ["İskelet", "206 kemik vücuda biçim verir, organları korur, kaslarla birlikte hareketi sağlar. Kırmızı kemik iliği kan hücresi üretir.", ["kafatasi", "omurga", "kaburga", "gogus", "omuz", "pazu", "onkol", "el", "legen", "uyluk", "diz", "kaval", "ayak"], [], { yaw: 0.35, pitch: 0.06, dist: 13.8, ty: 0 }],
  sindirim: ["Sindirim", "Besini hücre zarından geçebilecek kadar küçük moleküllere ayırır ve kana geçirir.", ["agiz", "tukuruk", "yemekb", "mide", "karaciger", "safra", "pankreas", "onikip", "ince", "kalin"], [], { yaw: 0, pitch: 0.04, dist: 7, ty: 1.62 }],
  solunum: ["Solunum", "Oksijeni kana alır, karbondioksiti dışarı verir. Gaz değişimi yalnız alveollerde olur.", ["burun", "yutak", "girtlak", "soluk", "brons", "akciger", "diyafram"], [], { yaw: 0.3, pitch: 0.04, dist: 5.7, ty: 2.45 }],
  dolasim: ["Dolaşım", "Besin, gaz, hormon ve atık taşır. Küçük dolaşım kanı akciğerlerde temizler, büyük dolaşım hücrelere ulaştırır.", ["kalp", "aort", "atar", "anatop", "toplar", "akatar", "aktop", "dalak"], ["akciger", "bobrek"], { yaw: 0, pitch: 0.04, dist: 7.2, ty: 1.75 }],
  bosaltim: ["Boşaltım", "Metabolizma atıklarını ve suyun fazlasını atar, iç dengeyi (homeostazi) korur.", ["bobrek", "bobdamar", "ureter", "kese", "uretra"], [], { yaw: 0, pitch: 0.04, dist: 4.6, ty: 0.72 }],
  sinir: ["Sinir", "Uyarıları alır, değerlendirir ve hızlı yanıt verir. Merkezî sinir sistemi beyin ve omuriliktir.", ["beyin", "beyincik", "sogan", "omurilik", "sinir"], [], { yaw: 0.6, pitch: 0.06, dist: 9.4, ty: 1.55 }],
  endokrin: ["Endokrin", "Hormonları doğrudan kana verir; vücudu sinir sisteminden yavaş ama daha uzun süreli etkiler.", ["hipotalamus", "hipofiz", "epifiz", "tiroit", "paratiroit", "bobustu", "pankreas", "esey"], ["beyin", "bobrek"], { yaw: 0.5, pitch: 0.05, dist: 6.6, ty: 2.1 }],
  hepsi: ["Hepsi", "Organların birbirine göre yerini gör. Bir organa dokun ya da listeden seç.", ["beyin", "beyincik", "tiroit", "soluk", "akciger", "kalp", "aort", "yemekb", "karaciger", "mide", "dalak", "bobrek", "ince", "kalin", "kese"], [], { yaw: 0.2, pitch: 0.05, dist: 7.6, ty: 1.95 }, { yemekb: [0, 3.17, 0.05] }]
};
const VC_YOL = {
  sindirim: ["Lokmayı izle", [
    ["agiz", "Dişler besini parçalar (mekanik sindirim). Tükürükteki amilaz nişastayı parçalamaya başlar.", [[0, 3.36, 0.42], [0, 3.36, 0.2], [0, 3.32, 0.06]]],
    ["yemekb", "Lokma, kasların dalga gibi kasılmasıyla ilerler. Burada enzim salgılanmaz.", [[0, 3.24, 0.02], [0, 2.9, -0.05], [0, 2.4, -0.12], [0.02, 1.85, -0.1], [0.12, 1.56, 0.02]]],
    ["mide", "HCl ortamı asitleştirir, pepsin proteini parçalamaya başlar. Besin bulamaca döner.", [[0.16, 1.56, 0.05], [0.4, 1.5, 0.1], [0.4, 1.2, 0.14], [0.2, 1.03, 0.17], [-0.04, 1.04, 0.15]]],
    ["onikip", "Safra yağı küçük damlalara ayırır; pankreasın enzimleri karbonhidrat, protein ve yağı sindirir.", [[-0.06, 1.04, 0.14], [-0.21, 1, 0.1], [-0.25, 0.87, 0.07], [-0.13, 0.77, 0.08], [0.02, 0.8, 0.1]]],
    ["ince", "Sindirim biter. Glikoz ve amino asit kan kılcallarına, yağ asidi ve gliserol lenf kılcallarına geçer.", "ince"],
    ["kalin", "Su, mineral ve vitaminler emilir. Kimyasal sindirim olmaz, geriye kalan dışarı atılır.", "kalin"]
  ]],
  solunum: ["Havayı izle", [
    ["burun", "Hava burunda ısınır, nemlenir ve tozundan arınır.", [[0, 3.5, 0.62], [0, 3.58, 0.38], [0, 3.56, 0.12]]],
    ["yutak", "Yutak ortak yoldur: hava gırtlağa, besin yemek borusuna gider.", [[0, 3.54, 0.1], [0, 3.4, 0.02], [0, 3.2, 0.04]]],
    ["girtlak", "Hava ses tellerinin arasından geçer; konuşurken onları titreştirir.", [[0, 3.16, 0.05], [0, 3.04, 0.08], [0, 2.94, 0.07]]],
    ["soluk", "Kıkırdak halkalar yolu açık tutar, silli hücreler tozlu mukusu yukarı iter.", [[0, 2.92, 0.06], [0, 2.6, 0.02], [0, 2.32, -0.02]]],
    ["brons", "Soluk borusu iki bronşa ayrılır; bronşlar akciğerde dallanıp bronşçuk olur.", [[0, 2.32, -0.02], [-0.14, 2.2, -0.01], [-0.3, 2.02, 0], [-0.42, 1.8, 0.03]]],
    ["akciger", "Alveolde O₂ kana, CO₂ havaya difüzyonla geçer. Soluk verirken hava aynı yoldan döner.", [[-0.42, 1.8, 0.03], [-0.5, 1.66, 0.08], [-0.44, 1.86, 0.12], [-0.42, 1.8, 0.03]]]
  ]],
  dolasim: ["Kanı izle", [
    ["anatop", "Oksijeni az kan, ana toplardamarlarla sağ kulakçığa gelir.", [[-0.07, 0.7, -0.05], [-0.08, 1.4, -0.03], [-0.09, 1.9, 0.03], [-0.07, 2.04, 0.09]], 1],
    ["kalp", "Sağ kulakçık kasılır, kan sağ karıncığa geçer. Aradaki kapakçık geri dönmesini önler.", [[-0.07, 2.06, 0.1], [-0.02, 1.98, 0.17], [0.02, 1.84, 0.2]], 1],
    ["akatar", "Küçük dolaşım başlar: sağ karıncık kirli kanı akciğer atardamarıyla akciğerlere gönderir.", [[0.02, 1.95, 0.2], [0.05, 2.17, 0.19], [0.04, 2.26, 0.1], [-0.16, 2.24, 0.02], [-0.38, 2.14, 0]], 1],
    ["akciger", "Alveol kılcallarında kan CO₂ verir, O₂ alır: temizlenir.", [[-0.38, 2.14, 0], [-0.5, 2.02, 0.06], [-0.48, 1.94, 0.02], [-0.4, 1.98, -0.03]], 2],
    ["aktop", "Temiz kan akciğer toplardamarıyla sol kulakçığa döner. Küçük dolaşım biter.", [[-0.4, 1.98, -0.03], [-0.15, 2.03, -0.05], [0.1, 2.07, 0.02]], 0],
    ["kalp", "Sol kulakçıktan sol karıncığa geçer. Sol karıncığın duvarı en kalındır, çünkü kanı bütün vücuda o iter.", [[0.1, 2.08, 0.04], [0.13, 1.98, 0.12], [0.15, 1.83, 0.17]], 0],
    ["aort", "Büyük dolaşım başlar: sol karıncık temiz kanı aorta pompalar.", [[0.13, 1.9, 0.14], [0.06, 2.14, 0.11], [0.02, 2.36, 0.1], [0.09, 2.44, 0.01], [0.13, 2.32, -0.1], [0.08, 1.7, -0.14], [0.04, 0.7, -0.1]], 0],
    ["atar", "Atardamarlar kanı kılcallara ulaştırır. Dokular O₂ ve besin alır, CO₂ ve atık verir.", [[0.05, 0.62, -0.09], [0.22, 0.3, 0], [0.36, -0.2, 0.08], [0.38, -1, 0.06], [0.33, -1.9, -0.03]], 3],
    ["toplar", "Kirlenen kan toplardamarlarla ana toplardamara, oradan kalbe döner. Büyük dolaşım biter.", [[0.27, -1.9, -0.05], [0.31, -1, 0.02], [0.29, -0.2, 0.04], [0.16, 0.28, -0.03], [-0.05, 0.6, -0.07]], 1]
  ]],
  bosaltim: ["İdrarın yolunu izle", [
    ["bobdamar", "Böbrek atardamarı, içinde bol üre bulunan kanı böbreğe getirir.", [[0.04, 1.3, -0.12], [0.05, 1.14, -0.13], [0.16, 1.12, -0.14], [0.25, 1.1, -0.15]], 0],
    ["bobrek", "Nefronda önce kan süzülür, sonra glikoz ve suyun çoğu geri emilir, bazı atıklar da salgılanır. Kalan sıvı idrardır.", [[0.25, 1.1, -0.15], [0.34, 1.18, -0.14], [0.34, 1.02, -0.14], [0.24, 1.03, -0.13]], 4],
    ["ureter", "İdrar, kanalın kaslarıyla azar azar idrar kesesine iner.", [[0.23, 1.03, -0.13], [0.19, 0.8, -0.1], [0.17, 0.5, -0.07], [0.13, 0.24, 0.02], [0.08, 0.12, 0.1]], 5],
    ["kese", "İdrar burada birikir; kese dolunca sinirler beyne haber verir.", [[0.07, 0.12, 0.1], [-0.05, 0.13, 0.14], [0, 0.05, 0.13]], 5],
    ["uretra", "Halka kaslar gevşeyince idrar dışarı atılır.", [[0, 0.02, 0.13], [0, -0.1, 0.12], [0, -0.24, 0.12]], 5]
  ]],
  sinir: ["Refleksi izle", [
    ["sinir", "El sıcak bir cisme değer. Derideki reseptör uyarılır, duyu nöronu uyarıyı omuriliğe taşır.", [[1.42, -0.1, 0.18], [1.36, 0.1, 0.15], [1.14, 1.2, 0.02], [1.02, 1.85, 0], [0.88, 2.38, -0.02], [0.45, 2.52, -0.09], [0.04, 2.62, -0.14]]],
    ["omurilik", "Uyarı arka kökten girer. Boz maddedeki ara nöron, beyni beklemeden yanıtı verir.", [[0.05, 2.64, -0.16], [0, 2.62, -0.13], [0.04, 2.58, -0.1]]],
    ["sinir", "Motor nöron ön kökten çıkar, emri kol kasına götürür: kol çekilir.", [[0.04, 2.6, -0.12], [0.45, 2.5, -0.08], [0.88, 2.36, -0.01], [1, 1.95, 0.02]]],
    ["beyin", "Uyarı beyne de çıkar; acıyı ancak o zaman hissederiz. Refleks bu yüzden istemsiz ve çok hızlıdır.", [[0, 2.64, -0.13], [0, 3.2, -0.09], [0, 3.55, -0.08], [0.1, 3.95, 0]]]
  ]]
};
const VC_ILIK = [[0, 3.24, -0.08], [0, 2.95, -0.07], [0, 2.6, -0.13], [0, 2.05, -0.27], [0, 1.5, -0.24], [0, 1.05, -0.15], [0, 0.78, -0.16], [0, 0.52, -0.25]];
defSim({
  id: "vucut",
  aspect: 1.32,
  lead: "Bir sistem seç, organa dokun. Parmağınla çevir, iki parmakla yaklaş. Modelin sağı senin solundadır.",
  tries: ['Sindirim sistemini aç, "Lokmayı izle"ye dokun: protein nerede sindirilmeye başlıyor?', "Dolaşımda mavi çizilen atardamarı bul.", "Endokrin sistemde hem hormon hem enzim salgılayan bezi bul.", '"Beni sına" ile adı söylenen organa dokun.'],
  note: "<b>Nişasta</b> ağızda, <b>protein</b> midede, <b>yağ</b> ince bağırsakta sindirilmeye başlar; hepsi ince bağırsakta biter. <b>Küçük dolaşım:</b> sağ karıncık, akciğer, sol kulakçık. <b>Büyük dolaşım:</b> sol karıncık, vücut, sağ kulakçık. Biçimler sadeleştirildi, küçük bezler görünsün diye büyütüldü.",
  view: { yaw: 0.35, pitch: 0.06, dist: 13.8, min: 2, max: 17, lo: -1.2, hi: 1.2, auto: false, ty: 0 },
  init(S) {
    const T = S.T, V = S.V, org = {}, KAN = "#E2463C", KIR = "#4A74DA", KEM = "#EFE4CB", sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let g = null, oid = "", sel = "", quiz = null, yol = null, etiket = [], AK = [], kay = null, soluk = 0, anlik = "";
    S.sutun = 1.5;
    const root = S.group(), kucuk = new T.SphereGeometry(1, 12, 9);
    const mt = (c, op) => {
      const m = S.mat(c, { key: "vc-" + oid, op: op || 0.999, rough: 0.55 });
      if (!org[oid].m.includes(m)) {
        m.userData.op = op || 1;
        org[oid].m.push(m);
      }
      return m;
    };
    const top = (r, c, p, op) => {
      const m = S.ball(r, mt(c, op), p, null, g);
      if (Math.max(...[].concat(r)) < 0.075) m.geometry = kucuk;
      return m;
    };
    const orgu = (nokta, nu, nv, c, op) => {
      const pos = [], idx = [];
      for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) pos.push(...nokta(i / nu, j / nv * Math.PI * 2));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a = i * nv + j, b = i * nv + (j + 1) % nv;
        idx.push(a, a + nv, b, b, a + nv, b + nv);
      }
      const q = new T.BufferGeometry();
      q.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      q.setIndex(idx);
      q.computeVertexNormals();
      return S.mesh(q, c.isMaterial ? c : mt(c, op), null, g);
    };
    const kure = (f, c, op, u0, u1) => orgu((u, a) => {
      const t = Math.PI * lerp(u0 || 0, u1 == null ? 1 : u1, u), s = Math.sin(t);
      return f(s * Math.sin(a), Math.cos(t), s * Math.cos(a));
    }, 24, 30, c, op);
    const dal = (p, c, o) => {
      o = o || {};
      const E = new T.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2]))), n = o.n || (p.length - 1) * 7, nv = o.nv || 12, m = p.length - 1, r = (u) => {
        const k = u * m, i = Math.min(m - 1, Math.floor(k)), t = k - i, s = t * t * (3 - 2 * t);
        return (p[i][3] + (p[i + 1][3] - p[i][3]) * s) * (o.b ? o.b(u) : 1);
      }, H = [];
      const h = o.uc || 3;
      let N = null;
      for (let i = -h; i <= n + h; i++) {
        const u = clamp(i / n, 0, 1), P2 = E.getPoint(u), t = E.getTangent(u);
        if (!N) N = Math.abs(t.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0);
        N = N.clone().sub(t.clone().multiplyScalar(N.dot(t))).normalize();
        const B = t.clone().cross(N), uc2 = i < 0 ? -i / h : i > n ? (i - n) / h : 0, R = r(u) * Math.cos(uc2 * 1.52), k = r(u) * Math.sin(uc2 * 1.52) * (i < 0 ? -1 : 1);
        H.push([P2.addScaledVector(t, k), N, B, R]);
      }
      const L = H.length - 1;
      return orgu((u, a) => {
        const [P2, X, B, R] = H[Math.round(u * L)], x = Math.cos(a) * R, y = Math.sin(a) * R * (o.yas || 1);
        return [P2.x + X.x * x + B.x * y, P2.y + X.y * x + B.y * y, P2.z + X.z * x + B.z * y];
      }, L, nv, c, o.op);
    };
    const cift = (f) => {
      f(-1);
      f(1);
    };
    const birlestir = (q) => {
      const k = /* @__PURE__ */ new Map();
      q.updateMatrixWorld(true);
      const ters2 = q.matrixWorld.clone().invert();
      q.children.slice().forEach((m) => {
        if (!m.isMesh) return;
        const l = k.get(m.material) || [];
        l.push(m);
        k.set(m.material, l);
      });
      k.forEach((l, mat) => {
        const pos = [], nor = [], idx = [];
        l.forEach((m) => {
          const G = m.geometry, M = ters2.clone().multiply(m.matrixWorld), Nm = M.clone().invert().transpose(), P2 = G.attributes.position, R = G.attributes.normal, b = pos.length / 3, v = V(0, 0, 0);
          for (let i = 0; i < P2.count; i++) {
            v.fromBufferAttribute(P2, i).applyMatrix4(M);
            pos.push(v.x, v.y, v.z);
            v.fromBufferAttribute(R, i).transformDirection(Nm);
            nor.push(v.x, v.y, v.z);
          }
          const I = G.index;
          for (let i = 0; i < I.count; i++) idx.push(b + I.getX(i));
          q.remove(m);
          if (G !== kucuk && !Object.values(S.geo).includes(G)) G.dispose();
        });
        const N = new T.BufferGeometry();
        N.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
        N.setAttribute("normal", new T.Float32BufferAttribute(nor, 3));
        N.setIndex(idx);
        S.mesh(N, mat, null, q);
      });
    };
    const D = {
      aort: [[0.13, 1.92, 0.14], [0.06, 2.14, 0.11], [0.02, 2.36, 0.1], [0.09, 2.44, 0.01], [0.13, 2.32, -0.1], [0.08, 1.7, -0.14], [0.05, 1.1, -0.1], [0.04, 0.62, -0.1]],
      kol: (s) => [[0.06 + s * 0.06, 2.42, 0.03], [s * 0.4, 2.55, 0.06], [s * 0.82, 2.44, 0.06], [s * 0.98, 1.9, 0.05], [s * 1.1, 1.25, 0.07], [s * 1.23, 0.7, 0.12], [s * 1.36, 0.1, 0.18]],
      bas: (s) => [[0.05 + s * 0.04, 2.42, 0.04], [s * 0.11, 2.75, 0.05], [s * 0.13, 3.1, 0.06], [s * 0.17, 3.5, 0.06], [s * 0.22, 3.85, 0.1]],
      bacak: (s) => [[0.04, 0.62, -0.1], [s * 0.2, 0.34, -0.02], [s * 0.36, -0.1, 0.1], [s * 0.39, -1, 0.07], [s * 0.34, -1.95, -0.04], [s * 0.31, -2.9, 0.02], [s * 0.3, -3.85, 0.06]],
      ust: [[-0.1, 2.55, 0.06], [-0.1, 2.3, 0.07], [-0.08, 2.08, 0.08]],
      alt: [[-0.06, 0.58, -0.08], [-0.075, 1.1, -0.07], [-0.085, 1.6, -0.03], [-0.08, 2, 0.06]],
      vkol: (s) => [[-0.1, 2.52, 0.06], [s * 0.4, 2.47, 0.07], [s * 0.82, 2.35, 0.07], [s * 0.93, 1.88, 0.07], [s * 1.05, 1.24, 0.1], [s * 1.17, 0.7, 0.15], [s * 1.3, 0.1, 0.2]],
      vbas: (s) => [[-0.08, 2.5, 0.06], [s * 0.17, 2.78, 0.07], [s * 0.19, 3.1, 0.08], [s * 0.24, 3.5, 0.06], [s * 0.27, 3.8, 0.05]],
      vbacak: (s) => [[-0.06, 0.58, -0.08], [s * 0.15, 0.3, -0.05], [s * 0.3, -0.12, 0.06], [s * 0.32, -1, 0.03], [s * 0.28, -1.95, -0.06], [s * 0.25, -2.9, 0], [s * 0.24, -3.85, 0.04]],
      akA: (s) => [[0.02, 2, 0.2], [0.05, 2.17, 0.19], [0.04, 2.26, 0.1], [s * 0.18, 2.24, 0.02], [s * 0.4, 2.14, 0]],
      akT: (s, k) => [[s * (0.42 - k * 0.03), 2.02 - k * 0.16, -0.03 + k * 0.02], [s * 0.2 + 0.02, 2.05 - k * 0.07, -0.06], [0.09, 2.08 - k * 0.02, 0.01]],
      ure: (s) => [[s * 0.22, 1.05 + s * 0.05 - 0.03, -0.13], [s * 0.19, 0.8, -0.1], [s * 0.17, 0.5, -0.07], [s * 0.13, 0.24, 0.02], [s * 0.07, 0.12, 0.09]],
      sKol: (s) => [[s * 0.04, 2.62, -0.14], [s * 0.45, 2.52, -0.09], [s * 0.88, 2.38, -0.02], [s * 1.02, 1.85, 0], [s * 1.14, 1.2, 0.02], [s * 1.25, 0.65, 0.09], [s * 1.36, 0.1, 0.15]],
      sBacak: (s) => [[s * 0.04, 0.82, -0.18], [s * 0.18, 0.5, -0.24], [s * 0.36, 0.02, -0.2], [s * 0.38, -0.9, -0.07], [s * 0.33, -2, -0.08], [s * 0.31, -2.9, -0.05], [s * 0.3, -3.85, 0.02]]
    };
    const inceYol = (() => {
      const p = [[0.02, 0.8, 0.1]];
      for (let j = 0; j < 8; j++) {
        const y = 0.68 - j * 0.076, w = 0.3 + 0.06 * Math.sin(j * 1.1), s = j % 2 ? -1 : 1;
        [-1, -0.35, 0.35, 1].forEach((k, i) => p.push([s * k * w, y - i * 0.012 + 0.03 * Math.sin(j * 2 + i * 2.2), 0.15 + 0.09 * Math.cos(k * 1.2) + 0.03 * Math.sin(j * 1.7 + i)]));
      }
      p.push([-0.36, 0.22, 0.1], [-0.43, 0.3, 0.08]);
      return p;
    })();
    const kalinYol = [[-0.46, 0.2, 0.08], [-0.5, 0.5, 0.05], [-0.52, 0.8, 0.03], [-0.47, 0.98, 0.1], [-0.25, 0.87, 0.25], [0, 0.79, 0.28], [0.25, 0.88, 0.26], [0.47, 1.08, 0.1], [0.53, 0.85, 0.02], [0.52, 0.5, 0.01], [0.44, 0.24, 0.04], [0.22, 0.13, 0.03], [0.06, 0.17, -0.1], [0, 0.05, -0.18], [0, -0.12, -0.15]];
    const yolNok = (p) => p === "ince" ? inceYol : p === "kalin" ? kalinYol : p, kubbe = (x, z) => 1.3 + 0.36 * (1 - x / 0.68 * (x / 0.68) - z / 0.44 * (z / 0.44));
    const ciger = (s, a, b, c, op) => orgu((u, w) => {
      const t = Math.PI * lerp(a, b, u) + 0.16 * Math.cos(w) * (a > 0.02 && b > 0.02 ? 1 : 0) * (u < 0.5 ? a > 0.02 ? 1 - u * 2 : 0 : b < 0.98 ? u * 2 - 1 : 0), q = Math.sin(t), y = Math.cos(t), x = q * Math.sin(w), z = q * Math.cos(w), en = 1 - 0.4 * Math.pow(Math.max(0, y), 1.6), ic = x * s < 0 ? 0.72 : 1, cen = s > 0 && y < 0.15 && x < 0 && z > 0 ? 1 - 0.34 * z : 1, X = s * 0.4 + 0.255 * en * x * ic * (s > 0 ? 0.94 : 1) * cen, Z = -0.02 + 0.34 * (1 - 0.22 * Math.max(0, y)) * z;
      return [X, Math.max(1.98 + 0.56 * y, kubbe(X, Z) + 0.03), Z];
    }, 14, 30, c, op);
    const YAP = {
      kafatasi() {
        kure((x, y, z) => [0.33 * x * (1 - 0.1 * Math.max(0, z)), 3.86 + 0.33 * y, -0.03 + 0.41 * z - 0.03 * y], KEM);
        top([0.2, 0.22, 0.16], KEM, [0, 3.52, 0.22]);
        cift((s) => {
          top([0.085, 0.075, 0.06], "#3B3047", [s * 0.115, 3.62, 0.335]);
          top([0.07, 0.05, 0.09], KEM, [s * 0.2, 3.5, 0.22]);
        });
        top([0.036, 0.065, 0.03], "#3B3047", [0, 3.49, 0.372]);
        dal([[-0.24, 3.55, 0, 0.035], [-0.23, 3.36, 0.07, 0.05], [-0.13, 3.22, 0.27, 0.048], [0, 3.2, 0.34, 0.055], [0.13, 3.22, 0.27, 0.048], [0.23, 3.36, 0.07, 0.05], [0.24, 3.55, 0, 0.035]], KEM);
        for (let i = -4; i <= 4; i++) {
          const a = i * 0.2;
          top([0.018, 0.034, 0.014], "#FFFDF5", [Math.sin(a) * 0.19, 3.375, 0.2 + Math.cos(a) * 0.165]);
          top([0.017, 0.03, 0.014], "#FFFDF5", [Math.sin(a) * 0.18, 3.31, 0.195 + Math.cos(a) * 0.16]);
        }
      },
      omurga() {
        const E = new T.CatmullRomCurve3(VC_ILIK.map((p) => V(...p))), n = 24;
        for (let i = 0; i < n; i++) {
          const u = (i + 0.3) / n, p = E.getPoint(u), r = lerp(0.066, 0.118, u), h = lerp(0.034, 0.05, u);
          const c = S.mesh(S.geo.cyl, mt(KEM), null, g);
          c.scale.set(r, h * 1.5, r * 0.85);
          c.position.copy(p).setZ(p.z + 0.03);
          top([0.018, 0.02, 0.07], KEM, [0, p.y - 0.03, p.z - 0.11]);
          S.rod([-r - 0.055, p.y, p.z - 0.05], [r + 0.055, p.y, p.z - 0.05], 0.016, mt(KEM), null, g);
          if (i < n - 1) {
            const q = E.getPoint((i + 0.8) / n), d = S.mesh(S.geo.cyl, mt("#8FC6DC"), null, g);
            d.scale.set(r * 0.95, h * 0.62, r * 0.8);
            d.position.copy(q).setZ(q.z + 0.03);
          }
        }
        dal([[0, 0.5, -0.24, 0.13], [0, 0.32, -0.32, 0.11], [0, 0.14, -0.35, 0.06], [0, 0.02, -0.29, 0.025]], KEM, { yas: 0.6 });
      },
      kaburga() {
        const A = [0.34, 0.47, 0.56, 0.62, 0.66, 0.68, 0.69, 0.69, 0.67, 0.63, 0.56, 0.46], O = [0.24, 0.31, 0.36, 0.4, 0.43, 0.45, 0.46, 0.45, 0.42, 0.36, 0.1, -0.05];
        for (let k = 0; k < 12; k++) cift((s) => {
          const y = 2.6 - k * 0.112, zb = -0.3 + 0.1 * Math.abs(k - 6) / 6, on = O[k], ac = k < 10 ? 2.55 : k === 10 ? 1.75 : 1.4, p = [], m = 9;
          for (let i = 0; i <= m; i++) {
            const a = ac * i / m;
            p.push([s * (0.06 + A[k] * Math.sin(Math.min(a, 2.9)) * (1 - 0.06 * i / m)), y + 0.03 * Math.sin(a) - (0.2 + k * 0.022) * Math.pow(i / m, 1.25), (on + zb) / 2 - (on - zb) / 2 * Math.cos(a * 1.08), 0.027]);
          }
          dal(p, KEM, { nv: 7, n: 26 });
          if (k < 10) {
            const e = p[m], ys = k < 7 ? 2.42 - k * 0.095 : 1.8 - (k - 7) * 0.02;
            dal(k < 7 ? [[...e.slice(0, 3), 0.026], [s * 0.06, ys, 0.27 + k * 0.02, 0.024]] : [[...e.slice(0, 3), 0.026], [s * 0.2, 1.72 - (k - 7) * 0.05, 0.42, 0.024], [s * 0.07, 1.86 - (k - 7) * 0.01, 0.4, 0.022]], "#A9D3E2", { nv: 7, n: 8 });
          }
        });
      },
      gogus() {
        top([0.105, 0.1, 0.036], KEM, [0, 2.44, 0.25]);
        top([0.066, 0.3, 0.034], KEM, [0, 2.12, 0.335]).rotation.x = -0.2;
        top([0.03, 0.07, 0.02], KEM, [0, 1.79, 0.41]);
      },
      omuz() {
        cift((s) => {
          dal([[s * 0.08, 2.5, 0.24, 0.042], [s * 0.32, 2.58, 0.26, 0.03], [s * 0.58, 2.62, 0.12, 0.03], [s * 0.82, 2.62, 0, 0.042]], KEM);
          kure((x, y, z) => [s * (0.5 + 0.19 * x * (0.55 + 0.45 * y) + 0.06 * y), 2.2 + 0.33 * y, -0.36 + 0.025 * z - 0.05 * x * x], KEM);
          dal([[s * 0.4, 2.38, -0.4, 0.02], [s * 0.66, 2.5, -0.32, 0.03], [s * 0.85, 2.6, -0.08, 0.045]], KEM);
        });
      },
      pazu() {
        cift((s) => {
          top(0.1, KEM, [s * 0.86, 2.5, -0.02]);
          dal([[s * 0.88, 2.46, -0.02, 0.075], [s * 0.93, 2.2, -0.01, 0.05], [s * 1.04, 1.7, -0.01, 0.043], [s * 1.12, 1.34, -0.01, 0.055], [s * 1.135, 1.25, -0.01, 0.08]], KEM);
          top([0.1, 0.05, 0.055], KEM, [s * 1.14, 1.22, -0.01]);
        });
      },
      onkol() {
        cift((s) => {
          dal([[s * 1.09, 1.22, -0.07, 0.055], [s * 1.12, 1.08, -0.03, 0.04], [s * 1.24, 0.55, 0.05, 0.028], [s * 1.33, 0.13, 0.13, 0.032]], KEM);
          dal([[s * 1.19, 1.14, 0.02, 0.045], [s * 1.23, 0.9, 0.05, 0.028], [s * 1.32, 0.5, 0.1, 0.03], [s * 1.39, 0.13, 0.15, 0.048]], KEM);
        });
      },
      el() {
        cift((s) => {
          for (let i = 0; i < 8; i++) top(0.03, KEM, [s * (1.335 + i % 4 * 0.028), 0.06 - Math.floor(i / 4) * 0.045, 0.14 + i % 2 * 0.02]);
          for (let f = 0; f < 5; f++) {
            const b = f === 4, x0 = 1.33 + f * 0.032, x1 = b ? 1.36 : x0 + 0.01 + f * 0.012, boy = [0.3, 0.36, 0.4, 0.37, 0.22][f], xx = b ? -1 : 1;
            const P2 = (k) => b ? [s * (1.33 - k * 0.09), -0.02 - k * 0.2, 0.17 + k * 0.12] : [s * (x0 + (x1 - x0) * k * 2), -0.03 - k * (boy + 0.14), 0.14 + k * 0.07];
            [[0, 0.36], [0.4, 0.62], [0.66, 0.82], [0.86, 1]].forEach(([a, c], i) => {
              if (b && i === 3) return;
              dal([[...P2(a), 0.017], [...P2((a + c) / 2), 0.011], [...P2(c), 0.015]], KEM, { nv: 7, n: 6 });
            });
          }
        });
      },
      legen() {
        cift((s) => {
          kure((x, y, z) => {
            const e = 0.3 * x * (0.75 + 0.25 * y);
            return [s * (0.36 + e * 0.72 + 0.05 * y), 0.42 + 0.31 * y - 0.06 * x * x, -0.1 + 0.03 * z + 0.2 * e + 0.12 * x * x * (x > 0 ? 1.6 : -0.4)];
          }, KEM);
          const t = S.mesh(new T.TorusGeometry(0.13, 0.042, 9, 26), mt(KEM), null, g);
          t.position.set(s * 0.2, 0.02, 0.02);
          t.rotation.set(0.35, s * 0.55, 0);
          t.scale.set(1, 1.15, 1);
          top([0.1, 0.1, 0.1], KEM, [s * 0.38, 0.13, -0.01]);
        });
        top([0.05, 0.06, 0.035], "#A9D3E2", [0, 0.04, 0.13]);
      },
      uyluk() {
        cift((s) => {
          top(0.082, KEM, [s * 0.38, 0.12, 0.01]);
          dal([[s * 0.4, 0.11, 0.01, 0.05], [s * 0.53, 0.03, 0, 0.062], [s * 0.5, -0.3, 0.02, 0.056], [s * 0.43, -1, 0.05, 0.05], [s * 0.34, -1.75, 0.03, 0.062], [s * 0.32, -1.94, 0.01, 0.1]], KEM);
          top([0.125, 0.07, 0.095], KEM, [s * 0.315, -1.98, 0]);
        });
      },
      diz() {
        cift((s) => top([0.07, 0.08, 0.038], KEM, [s * 0.315, -2, 0.15]));
      },
      kaval() {
        cift((s) => {
          top([0.12, 0.055, 0.085], KEM, [s * 0.31, -2.12, 0]);
          dal([[s * 0.31, -2.14, 0, 0.09], [s * 0.305, -2.4, 0.02, 0.056], [s * 0.3, -3.1, 0.01, 0.044], [s * 0.29, -3.68, -0.02, 0.052], [s * 0.29, -3.78, -0.02, 0.066]], KEM);
          dal([[s * 0.42, -2.2, -0.05, 0.034], [s * 0.41, -3, -0.04, 0.02], [s * 0.37, -3.8, -0.04, 0.034]], KEM);
        });
      },
      ayak() {
        cift((s) => {
          top([0.062, 0.07, 0.12], KEM, [s * 0.3, -4, -0.12]);
          top([0.075, 0.055, 0.1], KEM, [s * 0.3, -3.9, 0.04]);
          for (let f = 0; f < 5; f++) {
            const x = 0.235 + f * 0.035, L = [0.34, 0.33, 0.3, 0.27, 0.23][f], r = f ? 0.015 : 0.024;
            dal([[s * x, -3.96, 0.12, r * 1.2], [s * (x + 3e-3 * f), -4.02, 0.12 + L * 0.45, r], [s * (x + 6e-3 * f), -4.05, 0.12 + L * 0.68, r * 1.2]], KEM, { nv: 7, n: 8 });
            dal([[s * (x + 7e-3 * f), -4.06, 0.14 + L * 0.7, r], [s * (x + 9e-3 * f), -4.07, 0.14 + L, r]], KEM, { nv: 7, n: 5 });
          }
        });
      },
      agiz() {
        top([0.13, 0.055, 0.13], "#E8798F", [0, 3.36, 0.24]);
        top([0.09, 0.035, 0.12], "#D9576F", [0, 3.32, 0.25]);
        dal([[-0.1, 3.36, 0.4, 0.022], [0, 3.39, 0.43, 0.026], [0.1, 3.36, 0.4, 0.022]], "#D9576F");
        dal([[-0.1, 3.35, 0.4, 0.022], [0, 3.31, 0.43, 0.028], [0.1, 3.35, 0.4, 0.022]], "#D9576F");
      },
      tukuruk() {
        cift((s) => {
          top([0.05, 0.1, 0.07], "#F2C879", [s * 0.27, 3.42, 0.06]);
          top([0.045, 0.035, 0.07], "#F2C879", [s * 0.14, 3.24, 0.2]);
        });
      },
      yemekb() {
        dal([[0, 3.26, 0.02, 0.05], [0, 2.9, -0.05, 0.042], [0, 2.4, -0.12, 0.042], [0.02, 1.85, -0.1, 0.042], [0.12, 1.56, 0.02, 0.055]], "#E29A86");
      },
      mide() {
        dal([[0.13, 1.56, 0.03, 0.06], [0.27, 1.66, 0.05, 0.15], [0.41, 1.5, 0.08, 0.21], [0.41, 1.24, 0.12, 0.2], [0.24, 1.05, 0.16, 0.145], [0.06, 1.02, 0.16, 0.09], [-0.05, 1.04, 0.14, 0.06]], "#E8899C", { nv: 20, n: 44 });
      },
      karaciger() {
        kure((x, y, z) => {
          const k = (x + 1) / 2, t = 1 - 0.62 * k;
          return [-0.22 + 0.5 * x, 1.4 + 0.13 * k + (y > 0 ? 0.25 : 0.33 - 0.1 * k) * t * y - 0.05 * t * z, 0.06 + 0.07 * k + 0.34 * t * z];
        }, "#8F3A32");
      },
      safra() {
        kure((x, y, z) => [-0.26 + 0.06 * x * (1 - 0.35 * y), 1.1 + 0.115 * y, 0.3 + 0.06 * z * (1 - 0.35 * y)], "#5BA24A");
        dal([[-0.26, 1.2, 0.28, 0.017], [-0.2, 1.2, 0.18, 0.015], [-0.21, 1.02, 0.11, 0.015]], "#5BA24A", { nv: 7 });
      },
      pankreas() {
        dal([[-0.17, 0.93, 0.06, 0.075], [-0.02, 0.98, 0.02, 0.07], [0.18, 1.06, -0.04, 0.062], [0.36, 1.16, -0.09, 0.052], [0.48, 1.24, -0.13, 0.03]], "#F0B04E", { b: (u) => 1 + 0.1 * Math.sin(u * 60), n: 50 });
      },
      onikip() {
        dal([[-0.06, 1.04, 0.14, 0.062], [-0.21, 1, 0.1, 0.06], [-0.25, 0.87, 0.07, 0.058], [-0.13, 0.77, 0.08, 0.056], [0.02, 0.8, 0.1, 0.054]], "#F3A683", { n: 34 });
      },
      ince() {
        dal(inceYol.map((p) => [...p, 0.047]), "#F6BD9C", { n: 230, nv: 10, b: (u) => 1 + 0.05 * Math.sin(u * 420) });
      },
      kalin() {
        dal(kalinYol.map((p, i) => [...p, i > 11 ? 0.062 : 0.08]), "#C9825F", { n: 170, nv: 14, b: (u) => 1 + 0.13 * Math.abs(Math.sin(u * 62)) });
        dal([[-0.44, 0.16, 0.09, 0.02], [-0.41, 0.06, 0.12, 0.018], [-0.36, 0.02, 0.13, 0.014]], "#C9825F", { nv: 8 });
      },
      burun() {
        kure((x, y, z) => [0.062 * x * (1 + 0.3 * (1 - y) / 2), 3.58 + 0.13 * y - 0.05 * z, 0.3 + 0.2 * z], "#EFA2B2");
      },
      yutak() {
        dal([[0, 3.56, 0.08, 0.055], [0, 3.4, 0.02, 0.062], [0, 3.22, 0.03, 0.056]], "#E47C93");
      },
      girtlak() {
        dal([[0, 3.17, 0.05, 0.06], [0, 3.06, 0.08, 0.085], [0, 2.95, 0.07, 0.066]], "#C7D98F");
        top([0.03, 0.07, 0.012], "#C7D98F", [0, 3.21, 0.1]).rotation.x = -0.5;
      },
      soluk() {
        dal([[0, 2.93, 0.06, 0.05], [0, 2.6, 0.02, 0.05], [0, 2.32, -0.02, 0.05]], "#D7EAF0");
        for (let i = 0; i < 9; i++) {
          const t = S.mesh(new T.TorusGeometry(0.053, 0.013, 8, 22, 4.6), mt("#7FB9D2"), null, g);
          t.position.set(0, 2.88 - i * 0.066, 0.055 - i * 85e-4);
          t.rotation.set(Math.PI / 2, 0, -0.73);
        }
      },
      brons() {
        const b = "#8CC3DA", B = (p, r) => dal(p.map((q, i) => [...q, r * (1 - 0.22 * i / (p.length - 1))]), b, { nv: 9 });
        [[-1, 0.046], [1, 0.04]].forEach(([s, r]) => {
          const k = s < 0 ? 0 : 0.03;
          B([[0, 2.33, -0.02], [s * 0.14, 2.21 + k, -0.01], [s * 0.28, 2.06 + k, 0]], r);
          B([[s * 0.2, 2.15 + k, -0.01], [s * 0.33, 2.24, 0.02], [s * 0.4, 2.38, 0.02]], r * 0.6);
          B([[s * 0.28, 2.06 + k, 0], [s * 0.4, 1.95, 0.05], [s * 0.5, 1.92, 0.14]], r * 0.55);
          B([[s * 0.28, 2.06 + k, 0], [s * 0.36, 1.88, -0.02], [s * 0.42, 1.7, -0.06]], r * 0.6);
          [[0.33, 2.24, 0.02, 0.46, 2.3, 0.1], [0.36, 2.3, 0.02, 0.32, 2.42, -0.08], [0.4, 1.95, 0.05, 0.53, 2.02, 0.02], [0.42, 1.94, 0.07, 0.46, 1.8, 0.18], [0.36, 1.88, -0.02, 0.5, 1.8, -0.12], [0.39, 1.78, -0.04, 0.32, 1.7, 0.06], [0.42, 1.7, -0.06, 0.5, 1.64, -0.02]].forEach((q) => B([[s * q[0], q[1], q[2]], [s * (q[0] + q[3]) / 2, (q[1] + q[4]) / 2 + 0.015, (q[2] + q[5]) / 2], [s * q[3], q[4], q[5]]], r * 0.34));
        });
      },
      akciger() {
        [[-1, 0, 0.37], [-1, 0.385, 0.56], [-1, 0.575, 1], [1, 0, 0.5], [1, 0.515, 1]].forEach(([s, a, b]) => ciger(s, a, b, "#F08C9E", 0.5));
      },
      diyafram() {
        orgu((u, a) => {
          const x = 0.66 * u * Math.sin(a), z = 0.43 * u * Math.cos(a);
          return [x, 0.36 * (1 - u * u) + (u > 0.97 ? -0.03 : 0), z];
        }, 16, 40, "#C95560", 0.82).material.side = T.DoubleSide;
        g.position.y = 1.3;
      },
      kalp() {
        kure((x, y, z) => [0.13 + 0.125 * x * (1 + 0.15 * y) + 0.035 * (1 - y), 1.92 + 0.19 * y, 0.13 + 0.12 * z + 0.03 * (1 - y)], KAN);
        kure((x, y, z) => [0.015 + 0.12 * x * (1 + 0.2 * y) + 0.05 * (1 - y), 1.92 + 0.165 * y, 0.19 + 0.1 * z + 0.015 * (1 - y)], "#5673D6");
        top([0.085, 0.1, 0.085], "#5673D6", [-0.07, 2.06, 0.1]);
        top([0.095, 0.08, 0.08], KAN, [0.11, 2.1, 0.03]);
        const M = V(0.1, 1.95, 0.14);
        g.children.forEach((c) => {
          c.scale.multiplyScalar(1.32);
          c.position.sub(M).multiplyScalar(1.32).add(M);
        });
      },
      aort() {
        dal(D.aort.map((p, i) => [...p, i < 5 ? 0.056 : 0.044]), KAN);
      },
      atar() {
        cift((s) => {
          dal(D.kol(s).map((p, i) => [...p, 0.03 - i * 3e-3]), KAN, { nv: 8 });
          dal(D.bas(s).map((p, i) => [...p, 0.027 - i * 3e-3]), KAN, { nv: 8 });
          dal(D.bacak(s).map((p, i) => [...p, 0.036 - i * 38e-4]), KAN, { nv: 8 });
          dal([[0.05, 1.13, -0.12, 0.024], [s * 0.18, 1.1 + s * 0.03, -0.15, 0.02], [s * 0.27, 1.06 + s * 0.05, -0.16, 0.018]], KAN, { nv: 8 });
        });
      },
      anatop() {
        dal(D.ust.map((p) => [...p, 0.05]), KIR);
        dal(D.alt.map((p) => [...p, 0.05]), KIR);
      },
      toplar() {
        cift((s) => {
          dal(D.vkol(s).map((p, i) => [...p, 0.032 - i * 32e-4]), KIR, { nv: 8 });
          dal(D.vbas(s).map((p, i) => [...p, 0.03 - i * 35e-4]), KIR, { nv: 8 });
          dal(D.vbacak(s).map((p, i) => [...p, 0.038 - i * 4e-3]), KIR, { nv: 8 });
        });
      },
      akatar() {
        cift((s) => {
          dal(D.akA(s).map((p, i) => [...p, i < 3 ? 0.046 : 0.034 - (i - 3) * 6e-3]), KIR);
          dal([[s * 0.4, 2.14, 0, 0.026], [s * 0.5, 2.22, 0.04, 0.013]], KIR, { nv: 8 });
          dal([[s * 0.4, 2.14, 0, 0.026], [s * 0.48, 1.98, 0.06, 0.013]], KIR, { nv: 8 });
        });
      },
      aktop() {
        cift((s) => [0, 1].forEach((k) => dal(D.akT(s, k).map((p, i) => [...p, 0.018 + i * 4e-3]), KAN, { nv: 8 })));
      },
      dalak() {
        kure((x, y, z) => [0.53 + 0.07 * x - 0.03 * y * y, 1.42 + 0.15 * y, -0.12 + 0.1 * z], "#7C2F55");
      },
      bobrek() {
        cift((s) => kure((x, y, z) => {
          const ic = x * s < 0;
          return [s * 0.28 + 0.1 * x * (ic ? 0.55 + 0.5 * y * y : 1) + s * 0.012, (s < 0 ? 1.02 : 1.12) + 0.175 * y, -0.15 + 0.075 * z];
        }, "#A2483C"));
      },
      bobdamar() {
        dal([[0.05, 1.42, -0.12, 0.044], [0.05, 1.1, -0.11, 0.044], [0.04, 0.7, -0.1, 0.044]], KAN);
        dal([[-0.075, 1.42, -0.08, 0.046], [-0.075, 1.1, -0.08, 0.046], [-0.06, 0.7, -0.08, 0.046]], KIR);
        cift((s) => {
          const y = s < 0 ? 1.04 : 1.14;
          dal([[0.05, 1.15, -0.13, 0.022], [s * 0.13, y + 0.02, -0.15, 0.02], [s * 0.24, y, -0.16, 0.018]], KAN, { nv: 8 });
          dal([[-0.075, 1.1, -0.07, 0.024], [s * 0.13, y - 0.03, -0.09, 0.022], [s * 0.24, y - 0.03, -0.12, 0.02]], KIR, { nv: 8 });
        });
      },
      ureter() {
        cift((s) => dal(D.ure(s).map((p) => [...p, 0.021]), "#E8B93E", { nv: 9 }));
      },
      kese() {
        kure((x, y, z) => [0.15 * x * (1 + 0.12 * y), 0.1 + 0.115 * y, 0.12 + 0.12 * z], "#F3CB55");
      },
      uretra() {
        dal([[0, 0, 0.13, 0.026], [0, -0.1, 0.125, 0.022], [0, -0.22, 0.12, 0.022]], "#D79B2C", { nv: 9 });
      },
      beyin() {
        cift((s) => kure((x, y, z) => {
          const k = 1 + 0.05 * Math.sin(11 * x + 7 * z) * Math.sin(12 * y + 5 * z) + 0.035 * Math.sin(19 * z + 6 * y), ic = x * s < 0 ? 0.22 : 1;
          return [s * 0.035 + 0.235 * x * ic * k, 3.87 + (y < 0 ? 0.19 : 0.235) * y * k, -0.02 + 0.355 * z * k];
        }, "#F0A3B2"));
      },
      beyincik() {
        kure((x, y, z) => {
          const k = 1 + 0.06 * Math.sin(34 * y);
          return [0.2 * x * k, 3.6 + 0.1 * y, -0.24 + 0.13 * z * k];
        }, "#D8687F");
      },
      sogan() {
        dal([[0, 3.68, -0.03, 0.07], [0, 3.56, -0.05, 0.085], [0, 3.42, -0.075, 0.058], [0, 3.28, -0.08, 0.042]], "#F0BE4A");
      },
      omurilik() {
        dal(VC_ILIK.slice(0, 7).map((p, i) => [p[0], p[1], p[2] - 0.015, i > 5 ? 0.014 : 0.034]), "#F4D35E", { n: 60 });
      },
      sinir() {
        const c = "#E9B62F";
        cift((s) => {
          dal(D.sKol(s).map((p, i) => [...p, 0.024 - i * 22e-4]), c, { nv: 7 });
          dal(D.sBacak(s).map((p, i) => [...p, 0.028 - i * 25e-4]), c, { nv: 7 });
          for (let f = 0; f < 4; f++) dal([[s * 1.36, 0.1, 0.15, 0.01], [s * (1.37 + f * 0.025), -0.12, 0.17, 9e-3], [s * (1.37 + f * 0.035), -0.36, 0.2, 6e-3]], c, { nv: 6, n: 8 });
          for (let k = 0; k < 10; k++) {
            const y = 2.45 - k * 0.13, z = -0.17 - 0.1 * Math.sin((2.7 - y) * 1.6);
            dal([[0, y + 0.05, z, 0.011], [s * 0.3, y - 0.02, z - 0.06, 9e-3], [s * 0.56, y - 0.12, -0.08, 7e-3], [s * 0.6, y - 0.2, 0.1, 5e-3]], c, { nv: 6, n: 14 });
          }
          dal([[s * 0.03, 3.5, -0.02, 0.012], [s * 0.2, 3.4, 0.12, 9e-3], [s * 0.26, 3.5, 0.26, 6e-3]], c, { nv: 6 });
        });
      },
      hipotalamus() {
        top([0.12, 0.085, 0.115], "#F29BC1", [0, 3.8, 0.03]);
      },
      hipofiz() {
        dal([[0, 3.74, 0.07, 0.022], [0, 3.66, 0.11, 0.022]], "#D9478F", { nv: 8 });
        top([0.085, 0.078, 0.078], "#D9478F", [0, 3.58, 0.14]);
      },
      epifiz() {
        top([0.065, 0.058, 0.076], "#8E72F0", [0, 3.77, -0.2]);
      },
      tiroit() {
        cift((s) => kure((x, y, z) => [s * 0.1 + 0.068 * x * (1 - 0.2 * y), 2.96 + 0.15 * y, 0.1 + 0.06 * z - 0.02 * Math.abs(x)], "#D65F38"));
        top([0.09, 0.042, 0.035], "#D65F38", [0, 2.9, 0.14]);
      },
      paratiroit() {
        cift((s) => [3.04, 2.88].forEach((y) => top(0.038, "#F5D04A", [s * 0.13, y, 0.02])));
      },
      bobustu() {
        cift((s) => kure((x, y, z) => [s * 0.26 + 0.13 * x * (1 - 0.55 * (y + 1) / 2), (s < 0 ? 1.24 : 1.34) + 0.085 * y - 0.06 * x * x, -0.14 + 0.065 * z], "#EE9A3A"));
      },
      esey() {
        cift((s) => top([0.09, 0.066, 0.066], "#C779D9", [s * 0.24, 0.22, 0.06]));
      }
    };
    const YER = { kafatasi: [0.2, 4.02, 0.16], omurga: [0, 0.98, -0.08], kaburga: [-0.7, 1.72, 0.1], gogus: [0, 2.16, 0.37], omuz: [0.42, 2.6, 0.24], pazu: [-1, 1.85, 0.03], onkol: [1.26, 0.7, 0.08], el: [-1.4, -0.22, 0.19], legen: [0.44, 0.5, 0.02], uyluk: [-0.44, -0.9, 0.1], diz: [0.315, -2, 0.18], kaval: [-0.3, -3, 0.05], ayak: [0.31, -4, 0.32], agiz: [0.07, 3.35, 0.43], tukuruk: [-0.29, 3.42, 0.1], yemekb: [0, 2.5, -0.07], mide: [0.5, 1.36, 0.26], karaciger: [-0.5, 1.42, 0.28], safra: [-0.27, 1.06, 0.36], pankreas: [-0.06, 0.94, 0.12], onikip: [-0.27, 0.86, 0.12], ince: [0.1, 0.44, 0.25], kalin: [0.53, 0.66, 0.1], burun: [0, 3.6, 0.46], yutak: [0, 3.4, 0.06], girtlak: [0.05, 3.06, 0.15], soluk: [0, 2.6, 0.07], brons: [0.3, 2.09, 0.03], akciger: [-0.56, 1.92, 0.2], diyafram: [0.3, 1.46, 0.26], kalp: [0.2, 1.84, 0.3], aort: [0.07, 1.38, -0.08], atar: [0.24, 0.28, -0.01], anatop: [-0.08, 1.42, 0.01], toplar: [-0.17, 0.28, -0.04], akatar: [0.36, 2.17, 0.03], aktop: [-0.33, 1.99, -0.02], dalak: [0.56, 1.42, -0.03], bobrek: [-0.33, 1, -0.08], bobdamar: [0.16, 1.15, -0.13], ureter: [0.18, 0.58, -0.06], kese: [0.07, 0.13, 0.24], uretra: [0, -0.15, 0.14], beyin: [0.17, 3.98, 0.2], beyincik: [0.1, 3.6, -0.34], sogan: [0, 3.5, 0], omurilik: [0, 1.75, -0.24], sinir: [0.3, 2.04, -0.28], hipotalamus: [0.04, 3.82, 0.13], hipofiz: [0, 3.57, 0.21], epifiz: [0, 3.77, -0.24], tiroit: [0.12, 2.99, 0.16], paratiroit: [-0.13, 2.88, 0.05], bobustu: [-0.27, 1.25, -0.08], esey: [0.25, 0.22, 0.12] };
    if (typeof S.vals.kem === "undefined") S.vals.kem = false;
    const yap = (id) => {
      if (org[id]) return org[id];
      const q = S.group(root);
      q.userData.id = id;
      org[id] = { g: q, m: [] };
      g = q;
      oid = id;
      YAP[id]();
      birlestir(q);
      q.visible = false;
      g = null;
      return org[id];
    };
    const deri = () => {
      const q = S.group(root), on = new T.MeshBasicMaterial({ colorWrite: false, transparent: true }), ust = new T.MeshStandardMaterial({ color: "#A796EE", roughness: 0.8, transparent: true, depthWrite: false });
      ust.onBeforeCompile = (s) => {
        s.fragmentShader = s.fragmentShader.replace(/}\s*$/, "  gl_FragColor.a = mix(.05, .62, pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.2));\n}");
      };
      org.deri = { g: q, m: [] };
      g = q;
      oid = "deri";
      const P2 = [[2.86, 0.2, 0.2, -0.02], [2.73, 0.37, 0.24, -0.03], [2.62, 0.64, 0.28, -0.03], [2.48, 0.82, 0.33, -0.02], [2.2, 0.86, 0.41, 0.01], [1.86, 0.8, 0.46, 0.03], [1.45, 0.71, 0.44, 0.03], [1, 0.62, 0.4, 0.02], [0.62, 0.67, 0.41, 0], [0.25, 0.74, 0.44, -0.03], [-0.08, 0.7, 0.42, -0.03], [-0.3, 0.4, 0.3, -0.02]], ara = (k, u2) => {
        const x = u2 * (P2.length - 1), i = Math.min(P2.length - 2, Math.floor(x)), t = x - i, a = P2[Math.max(0, i - 1)][k], b = P2[i][k], c = P2[i + 1][k], d = P2[Math.min(P2.length - 1, i + 2)][k];
        return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
      };
      orgu((u2, a) => {
        const s = Math.sin(a), c = Math.cos(a), us = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.86);
        return [ara(1, u2) * us(s), ara(0, u2), ara(3, u2) + ara(2, u2) * us(c)];
      }, 50, 44, on);
      kure((x, y, z) => [0.4 * x * (1 - 0.22 * Math.max(0, -y)), 3.7 + 0.53 * y, 0.02 + 0.46 * z * (1 - 0.1 * Math.max(0, -y)) + (y < 0 ? 0.06 * -y : 0)], on);
      dal([[0, 3.4, -0.02, 0.22], [0, 3.05, -0.04, 0.205], [0, 2.74, -0.04, 0.26]], on, { nv: 24 });
      dal([[0, 3.68, 0.47, 0.03], [0, 3.58, 0.53, 0.055]], on, { nv: 10 });
      cift((s) => {
        S.ball([0.04, 0.1, 0.07], on, [s * 0.41, 3.64, -0.02], null, g);
        dal([[s * 0.62, 2.35, -0.02, 0.2], [s * 0.86, 2.31, -0.015, 0.22], [s * 0.97, 2.1, 0, 0.195], [s * 1.02, 1.85, 0, 0.175], [s * 1.12, 1.25, 0, 0.125], [s * 1.2, 0.9, 0.04, 0.13], [s * 1.35, 0.12, 0.14, 0.08], [s * 1.385, 0, 0.15, 0.085]], on, { nv: 26, uc: 7 });
        S.ball([0.095, 0.2, 0.06], on, [s * 1.4, -0.12, 0.17], null, g).rotation.x = 0.12;
        for (let f = 0; f < 4; f++) dal([[s * (1.335 + f * 0.042), -0.24, 0.18, 0.032], [s * (1.34 + f * 0.05), -0.42 + Math.abs(f - 1.4) * 0.02, 0.21, 0.029], [s * (1.342 + f * 0.053), -0.55 + Math.abs(f - 1.4) * 0.035, 0.22, 0.024]], on, { nv: 10 });
        dal([[s * 1.31, -0.04, 0.2, 0.036], [s * 1.25, -0.18, 0.28, 0.034], [s * 1.24, -0.28, 0.32, 0.026]], on, { nv: 10 });
        dal([[s * 0.37, 0.02, -0.02, 0.37], [s * 0.39, -0.6, 0, 0.325], [s * 0.36, -1.35, 0.02, 0.25], [s * 0.32, -2, 0.02, 0.185], [s * 0.32, -2.55, -0.05, 0.2], [s * 0.3, -3.3, -0.04, 0.125], [s * 0.29, -3.85, -0.03, 0.1]], on, { nv: 24 });
        kure((x, y, z) => [s * 0.31 + 0.12 * x * (1 + 0.15 * z), Math.max(-4.13, -4 + 0.16 * y - 0.06 * z), 0.1 + 0.37 * z], on);
      });
      birlestir(q);
      const m = q.children[0];
      m.renderOrder = 5;
      const u = S.mesh(m.geometry, ust, null, q);
      u.renderOrder = 6;
      g = null;
    };
    const akis = (sis, l, c, n, r, hiz) => {
      oid = "akis";
      org.akis = org.akis || { g: null, m: [] };
      const m = new T.InstancedMesh(kucuk, S.mat(c, { key: "akis", glow: 0.35 }), n * l.length);
      m.renderOrder = 3;
      m.frustumCulled = false;
      root.add(m);
      AK.push({ sis, m, r, hiz, n, E: l.map((p) => new T.CatmullRomCurve3(p.map((q) => V(q[0], q[1], q[2])))) });
    }, M4 = new T.Matrix4(), ters = (p) => p.slice().reverse();
    const akisKur = () => {
      if (AK.length) return;
      akis("dolasim", [D.aort, D.kol(-1), D.kol(1), D.bas(-1), D.bas(1), D.bacak(-1), D.bacak(1), ters(D.akT(-1, 0)).reverse(), D.akT(1, 0)], "#FFB3A6", 7, 0.021, 0.16);
      akis("dolasim", [D.ust, D.alt, ters(D.vkol(-1)), ters(D.vkol(1)), ters(D.vbas(-1)), ters(D.vbas(1)), ters(D.vbacak(-1)), ters(D.vbacak(1)), D.akA(-1), D.akA(1)], "#B9CBFF", 7, 0.021, 0.12);
      akis("bosaltim", [D.ure(-1), D.ure(1)], "#FFF0A8", 5, 0.017, 0.14);
    };
    S.choice("sis", "Sistem", Object.keys(VC_SIS).map((k) => [k, VC_SIS[k][0]]), "iskelet");
    const liste = document.createElement("div");
    liste.className = "sc";
    $("#sim-ctl").appendChild(liste);
    S.toggle("ad", "Adları göster", true);
    S.toggle("kem", "İskeleti de göster", false);
    const cubuk = document.createElement("div");
    cubuk.className = "vc-b";
    S.arac("").appendChild(cubuk);
    const dugme = () => {
      const y = VC_YOL[S.vals.sis], son = yol && yol.i === y[1].length - 1, b = (k, ad, ana, kap) => '<button type="button" class="btn'.concat(ana ? " primary" : "", '" data-v="').concat(k, '"').concat(kap ? " disabled" : "", ">").concat(ad, "</button>"), f = cubuk.contains(document.activeElement) ? document.activeElement.dataset.v : "";
      cubuk.innerHTML = yol ? b("g", "Önceki", 0, !yol.i) + b("i", son ? "Bitir" : "Sonraki adım", 1) + (son ? "" : b("y", "Bırak")) : quiz ? (quiz.i < quiz.l.length ? "" : b("q", "Yeniden sına", 1)) + b("x", "Sınamayı bitir") : (y ? b("y", y[0], 1) : "") + b("q", "Beni sına");
      if (f) {
        const e = cubuk.querySelector('[data-v="'.concat(f, '"]:not(:disabled)')) || cubuk.querySelector(".btn:not(:disabled)");
        if (e) e.focus({ preventScroll: true });
      }
    };
    cubuk.addEventListener("click", (e) => {
      const b = e.target.closest("[data-v]"), k = b && b.dataset.v;
      if (!k) return;
      const n = VC_YOL[S.vals.sis] ? VC_YOL[S.vals.sis][1].length : 0;
      sel = "";
      if (k === "y") yol = yol ? null : { i: 0 };
      else if (k === "g") yol.i = Math.max(0, yol.i - 1);
      else if (k === "i") {
        if (++yol.i >= n) yol = null;
      } else if (k === "x") quiz = null;
      else {
        const l = VC_SIS[S.vals.sis][2].slice();
        for (let i = l.length - 1; i > 0; i--) {
          const j = Math.floor(S.rnd() * (i + 1));
          [l[i], l[j]] = [l[j], l[i]];
        }
        quiz = { l: l.slice(0, 6), i: 0, ok: 0, yan: 0, son: null };
      }
      goster();
      if (yol) odak();
      else tumu();
      labOyna("b", k);
    });
    const uc = (x, y, z, d) => {
      const v = S.view;
      v.auto = false;
      kay = { t: 0, a: [v.tx, v.ty, v.tz, v.dist], b: [x, y, z, d] };
      S.dirty = true;
    };
    const tumu = () => {
      const b = VC_SIS[S.vals.sis][4];
      uc(0, b.ty, 0, b.dist);
    };
    const odak = () => {
      const p = yolNok(VC_YOL[S.vals.sis][1][yol.i][2]), k = (i) => [Math.min(...p.map((q) => q[i])), Math.max(...p.map((q) => q[i]))], a = k(0), b = k(1);
      uc((a[0] + a[1]) / 2, (b[0] + b[1]) / 2, 0, clamp(Math.max((a[1] - a[0]) * 1.4, b[1] - b[0]) * 2.4 + 2.2, 3.3, 8));
    };
    const lokM = S.mat("#FFFFFF", { key: "lok", glow: 1 }), lok = [0, 1, 2, 3, 4].map(() => {
      const m = S.ball(0.05, lokM, null, null, root);
      m.renderOrder = 4;
      m.visible = false;
      return m;
    });
    let lokE = null;
    const boya = () => {
      const s = VC_SIS[S.vals.sis], ad = yol ? VC_YOL[S.vals.sis][1][yol.i][0] : sel;
      Object.keys(org).forEach((id) => {
        if (id === "deri" || id === "akis") return;
        const o = org[id], ic = s[2].includes(id), hay = !ic && s[3].includes(id), kem = !ic && S.vals.kem && VC_SIS.iskelet[2].includes(id);
        o.g.visible = ic || hay || kem;
        if (!o.g.visible) return;
        const on = id === ad;
        o.m.forEach((m) => {
          const b = m.userData.op, op = on ? yol ? 0.5 : Math.max(b, 0.8) : hay || kem ? 0.15 : ad ? (yol ? 0.13 : 0.2) * (b < 1 ? 0.8 : 1) : b;
          m.opacity = op;
          m.depthWrite = op > 0.95;
          if (m.emissive) {
            m.emissive.set(on ? m.color : "#000");
            m.emissiveIntensity = on ? 0.38 : 0;
          }
        });
        o.g.children.forEach((c) => {
          c.renderOrder = on ? 2 : hay || kem ? 0 : 1;
        });
      });
      etiket.forEach(([id, l]) => {
        l.first = id === ad;
        l.on = !quiz && (id === ad || S.vals.ad && !yol && !ad);
        l.el.classList.toggle("on", id === ad);
      });
      liste.querySelectorAll("[data-o]").forEach((b) => {
        b.classList.toggle("on", b.dataset.o === ad);
        b.disabled = !!quiz || !!yol;
      });
      S.dirty = true;
    };
    const goster = () => {
      const y = VC_YOL[S.vals.sis];
      dugme();
      lok.forEach((m) => {
        m.visible = !!yol;
      });
      if (yol) {
        const a = y[1][yol.i];
        if (yol.k !== yol.i) {
          yol.k = yol.i;
          yol.t = 0;
          lokE = new T.CatmullRomCurve3(yolNok(a[2]).map((p) => V(...p)));
        }
        S.read('<div class="sim-quiz"><strong>'.concat(esc(VC_ORG[a[0]][0]), '</strong> <span class="hint">').concat(yol.i + 1, "/").concat(y[1].length, "</span><p>").concat(esc(a[1]), "</p></div>"));
      } else if (quiz) {
        const [h, d] = quiz.son || [];
        S.read('<div class="sim-quiz">'.concat(quiz.i < quiz.l.length ? "<strong>".concat(esc(VC_ORG[quiz.l[quiz.i]][0]), '</strong> hangisi? Modelde dokun. <span class="hint">').concat(quiz.i + 1, "/").concat(quiz.l.length, ", ").concat(quiz.ok, " doğru</span>") : "<strong>".concat(quiz.l.length, " parçadan ").concat(quiz.ok, " tanesini ilk denemede buldun.</strong>")).concat(h ? '<p class="'.concat(h === d ? "ok-t" : "no-t", '">').concat(h === d ? "Doğru! ".concat(esc(VC_ORG[h][0]), ": ").concat(esc(VC_ORG[h][1])) : "Orası ".concat(esc(VC_ORG[d][0].toLocaleLowerCase("tr")), ". Bir daha dene."), "</p>") : "", "</div>"));
      } else {
        const s = VC_SIS[S.vals.sis], o = VC_ORG[sel];
        S.kv(o ? [[o[0], o[1], "hl wide"], ["Bilmen gereken", o[2], "wide"]] : [[s[0] === "Hepsi" ? "İç organlar" : s[0] + " sistemi", s[1], "hl wide"]]);
      }
      boya();
    };
    const sec = (id, git) => {
      sel = id === sel && !git ? "" : id;
      if (sel && git) {
        const p = YER[sel];
        uc(p[0] * 0.6, p[1], 0, /^(hip|epi|para|tiroit|safra|uretra|tukuruk)/.test(sel) ? 3 : Math.max(3.6, VC_SIS[S.vals.sis][4].dist * 0.72));
      }
      goster();
    };
    const sistem = () => {
      const s = VC_SIS[S.vals.sis];
      quiz = yol = null;
      sel = "";
      kay = null;
      s[2].concat(s[3], S.vals.kem ? VC_SIS.iskelet[2] : []).forEach(yap);
      if (/dolasim|bosaltim/.test(S.vals.sis)) akisKur();
      S.pick.length = 0;
      s[2].forEach((id) => S.pick.push(org[id].g));
      S.unlabel();
      etiket = s[2].map((id) => {
        const l = S.label(VC_ORG[id][0], (s[5] || {})[id] || YER[id], "mini sut");
        l.id = id;
        return [id, l];
      });
      anlik = "";
      liste.innerHTML = '<span class="sl-h"><span>' + (S.vals.sis === "iskelet" ? "Kemikler" : "Organlar") + '</span></span><div class="chips">' + s[2].map((id) => '<button type="button" class="fchip" data-o="'.concat(id, '">').concat(esc(VC_ORG[id][0]), "</button>")).join("") + "</div>";
      AK.forEach((a) => {
        a.m.visible = a.sis === S.vals.sis;
      });
      S.look(Object.assign({ tx: 0, tz: 0, auto: false }, s[4]));
      goster();
    };
    liste.addEventListener("click", (e) => {
      const b = e.target.closest("[data-o]");
      if (!b || quiz || yol) return;
      sec(b.dataset.o, true);
      labOyna("t", b.dataset.o);
    });
    S.changed = (id) => {
      if (id === "sis") sistem();
      else if (id === "kem") {
        if (S.vals.kem) VC_SIS.iskelet[2].forEach(yap);
        boya();
      } else boya();
    };
    deri();
    sistem();
    const cevap = (id) => {
      if (!id || quiz.i >= quiz.l.length) return;
      const h = quiz.l[quiz.i];
      quiz.son = [h, id];
      if (id === h) {
        if (!quiz.yan) quiz.ok++;
        quiz.i++;
        quiz.yan = 0;
      } else quiz.yan = 1;
      goster();
    };
    const kim = (h) => {
      let x = h && h.object;
      while (x && x.userData.id == null) x = x.parent;
      return x ? x.userData.id : "";
    };
    S.vurus = (l) => kim(l[0]) === "akciger" && l.find((h) => /^(kalp|brons|soluk|aort|yemekb)$/.test(kim(h))) || l[0];
    const P = V(0, 0, 0);
    return {
      /* küçük bezlere tam isabet zor: 24 pikselden yakın organ seçilir */
      tap(id, hit, nd) {
        if (yol) return;
        if (!id && nd) {
          const w = S.scene && $("#sim-cv"), W = w ? w.clientWidth : 0, Hh = w ? w.clientHeight : 0;
          let m = 24;
          VC_SIS[S.vals.sis][2].forEach((k) => {
            org[k].g.children.forEach((c) => {
              c.geometry.computeBoundingSphere();
              P.copy(c.geometry.boundingSphere.center);
              org[k].g.localToWorld(P).project(S.cam);
              const d = Math.hypot((P.x - nd.x) * W / 2, (P.y - nd.y) * Hh / 2);
              if (d < m && c.geometry.boundingSphere.radius < 0.4) {
                m = d;
                id = k;
              }
            });
          });
          if (id) labOyna("t", id);
        }
        if (quiz) return cevap(id);
        if (id && !VC_ORG[id]) return;
        if (id) sec(id, !hit && !nd);
        else if (sel) sec(sel);
      },
      /* odada ortak: sistem, seçili organ, izlenen adım ve sınama iki tarafta da aynı; kayıtta yalnız sistem ve organ */
      al: () => ({ s: S.vals.sis, o: sel, a: !!S.vals.ad, k: !!S.vals.kem, y: yol ? yol.i : -1, q: quiz ? { l: quiz.l, i: quiz.i, o: quiz.ok, y: quiz.yan, s: quiz.son } : null }),
      ver(d, uzak) {
        if (!d || !VC_SIS[d.s]) return;
        const var_ = (k) => typeof k === "string" && VC_SIS[d.s][2].includes(k), once = sel, y = VC_YOL[d.s], n = Number.isInteger(d.y) && y && d.y >= 0 && d.y < y[1].length ? d.y : -1, q = d.q, eski = yol ? yol.i : -1;
        S.set_ad(d.a !== false);
        S.set_kem(d.k === true);
        if (d.s !== S.vals.sis || S.vals.kem) {
          if (d.s !== S.vals.sis) {
            S.set_sis(d.s);
            sistem();
          } else VC_SIS.iskelet[2].forEach(yap);
        }
        sel = var_(d.o) ? d.o : "";
        yol = uzak && n >= 0 ? yol && eski === n ? yol : { i: n } : null;
        quiz = uzak && !yol && q && Array.isArray(q.l) && q.l.length && q.l.length <= 6 && q.l.every(var_) && Number.isInteger(q.i) && q.i >= 0 && q.i <= q.l.length ? { l: q.l.slice(), i: q.i, ok: clamp(Math.round(Number(q.o)) || 0, 0, q.i), yan: q.y ? 1 : 0, son: Array.isArray(q.s) && var_(q.s[0]) && var_(q.s[1]) ? [q.s[0], q.s[1]] : null } : null;
        goster();
        if (uzak) {
          if (yol) {
            if (n !== eski) odak();
          } else if (sel) {
            if (sel !== once) sec(sel, true);
          } else if (eski >= 0) tumu();
        } else if (sel) {
          const p = YER[sel], v = S.view;
          v.tx = p[0] * 0.6;
          v.ty = p[1];
        }
      },
      live: () => !!yol || !!kay || !sakin && /solunum|dolasim|bosaltim|hepsi/.test(S.vals.sis),
      gor: () => ({ sel, sis: S.vals.sis, yol, quiz, org }),
      draw(dt, t) {
        const s = S.vals.sis;
        if (kay) {
          kay.t = Math.min(1, kay.t + dt / 0.7);
          const k = kay.t * kay.t * (3 - 2 * kay.t), v = S.view;
          ["tx", "ty", "tz", "dist"].forEach((a, i) => {
            v[a] = lerp(kay.a[i], kay.b[i], k);
          });
          if (kay.t >= 1) kay = null;
        }
        if (org.akciger && !sakin) {
          soluk = 0.5 - 0.5 * Math.cos(t * Math.PI / 2);
          const k = 1 + 0.045 * soluk, a = org.akciger.g;
          a.scale.set(k, k, k);
          a.position.set(0, 2.1 * (1 - k) - 0.03 * soluk, 0);
          if (org.diyafram) {
            org.diyafram.g.scale.y = 1 - 0.42 * soluk;
          }
        }
        if (s === "solunum" && !sakin) {
          const al = Math.sin(t * Math.PI / 2) >= 0 ? "al" : "ver";
          if (al !== anlik) {
            anlik = al;
            etiket.forEach(([id, l]) => {
              if (id === "diyafram") l.set(al === "al" ? "Diyafram kasılıyor, iniyor" : "Diyafram gevşiyor, yükseliyor");
              if (id === "akciger") l.set(al === "al" ? "Akciğerler doluyor" : "Akciğerler boşalıyor");
            });
          }
        }
        if (org.kalp && !sakin) {
          const f = t * 1.15 % 1, v = 1 + 0.055 * Math.exp(-Math.pow((f - 0.18) / 0.07, 2)) - 0.05 * Math.exp(-Math.pow((f - 0.38) / 0.1, 2)), a = org.kalp.g;
          a.scale.set(v, v, v);
          a.position.set(0.1 * (1 - v), 1.95 * (1 - v), 0.14 * (1 - v));
        }
        if (!sakin) AK.forEach((a) => {
          if (!a.m.visible) return;
          let i = 0;
          a.E.forEach((E, k) => {
            for (let j = 0; j < a.n; j++) {
              E.getPoint((j / a.n + t * a.hiz + k * 0.037) % 1, P);
              M4.makeScale(a.r, a.r, a.r).setPosition(P);
              a.m.setMatrixAt(i++, M4);
            }
          });
          a.m.material.opacity = 1;
          a.m.instanceMatrix.needsUpdate = true;
        });
        if (yol && lokE) {
          const a = VC_YOL[s][1][yol.i], uz = lokE.getLength();
          yol.t += dt * clamp(0.62 / uz, 0.07, 0.55);
          const u = yol.t % 1.12, k = clamp(u, 0, 1);
          lok.forEach((m, i) => {
            const q = k - i * clamp(0.075 / uz, 8e-3, 0.09);
            m.visible = q >= 0 && u <= 1.06;
            if (m.visible) lokE.getPoint(q, m.position);
            m.scale.setScalar((s === "bosaltim" ? 0.038 : 0.055) * (1 - i * 0.17));
          });
          const r = [KAN, KIR, null, null, null, "#F2C230"][a[3]], c = a[3] == null ? { sindirim: "#FFD23F", solunum: "#5CC8F2", sinir: "#FFE34D" }[s] : r;
          const C = lokM;
          if (a[3] === 2) C.color.set(KIR).lerp(new T.Color(KAN), k);
          else if (a[3] === 3) C.color.set(KAN).lerp(new T.Color(KIR), clamp(k * 1.6 - 0.5, 0, 1));
          else if (a[3] === 4) C.color.set(KAN).lerp(new T.Color("#F2C230"), k);
          else C.color.set(c);
          C.emissive.copy(C.color);
          C.emissiveIntensity = 0.75;
        }
      }
    };
  }
});
