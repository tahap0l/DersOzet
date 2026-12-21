/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * soru-bilgi.js: bilgi tablolarından üretilen sorular. Her satır bir soru olur; yanlış seçenekler aynı tablonun
 * öbür satırlarından gelir, çözümde onların da ne olduğu yazar. Yalnız "Soru çöz" sayfası açılınca yüklenir.
 *
 * es(sınav, ders, konu, soru, tablo, ayar): satır "karşılık | ipucu | (isteğe bağlı) konu". Soruda {} yerine ipucu gelir.
 *   ayar.ters: tek sıradaki satırlar tersinden sorulur ({} yerine karşılık gelir). ayar.ek: fazladan [yanlış seçenek, notu].
 *   "Teşbih [benzetme]": köşeli ayraçtaki öbür ad seçenekte görünmez, çözümde yazar.
 *   ayar.yok: [['a', 'b']]: bu ikisi aynı soruda şık olmaz (anlamları yakın ya da biri öbürünü eler).
 *   ayar.sira: seçenekler küçükten büyüğe. ayar.ham: baş harfi büyütme. ayar.ac: çözüm, ayar.n: şık notu kalıbı ({a} karşılık, {i} ipucu).
 * kat(sınav, ders, konu, soru, tablo, ayar): satır "tür: örnek; örnek = ayrıntı". Doğru örnek o türden, yanlışlar öbür türlerden gelir.
 *   Cümlede *yıldız* içindeki sözcük notta gösterilir.
 * Her soruda n: şıkların altında, cevaptan sonra görünen kısa notlar; b: tablo numarası (aynı testte hep aynı kalıp gelmesin).
 * Yeni satır eklerken: aynı tablodaki iki satır aynı ipucuna uymamalı. Satırın karşılığı ya da ipucu değişirse kimliği de değişir.
 */
'use strict';

const SB = (() => {
  const list = [], gor = {}, T = 'TYT', Y = 'AYT', D = 'YDT'; let tablo = 0;
  const satir = t => t.trim().split('\n').map(x => x.trim()).filter(Boolean);
  const bas = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
  const nok = s => /[.!?…]"?$/.test(s) ? s : s + '.';
  const gecer = (q, s) => { s = s.toLocaleLowerCase('tr').replace(/ \(.*/, ''); return s.length > 3 && !/\d/.test(s) && (' ' + q.toLocaleLowerCase('tr')).includes(' ' + s); }; // adı soruda geçen seçenek kendini eler
  /* w: [seçenek, notu] listesi; dördü seçilir. Aynı kimlik her cihazda aynı soruyu verir. */
  function koy(exam, subject, topic, key, q, a, w, e, o){
    const id = 'b' + SU.hash(subject + '|' + key + '|' + a).toString(36); if (gor[id]) throw new Error('aynı soru: ' + key + ' ' + a); gor[id] = 1;
    const r = SU.rng(SU.hash(id)), u = [[a, '']]; w = r.s(w); w.filter(x => !gecer(q, x[0])).concat(w).forEach(x => { if (u.length < 5 && !u.some(y => y[0] === x[0])) u.push(x); });
    if (u.length < 5) throw new Error('seçenek az: ' + key + ' ' + a);
    const f = o && o.ham ? x => x : bas, l = r.s(u); if (o && o.sira) l.sort((x, y) => parseFloat(x[0]) - parseFloat(y[0]));
    const s = { id, exam, subject, topic, q, choices: l.map(x => f(x[0])), answer: l.findIndex(x => x[0] === a), expl: e, b: tablo };
    if (l.some(x => x[1])) s.n = l.map(x => x[1] || '');
    list.push(s);
  }
  const doldur = (k, a, i) => k.replace('{a}', a).replace('{i}', i);
  /* çözüm ve not kalıbı sorudan çıkar: "... hangisi {}?" → "karşılık ipucu"; "{} X aşağıdakilerden hangisidir?" → "karşılık: ipucu X" */
  function kalip(soru, o){
    let ac = '{a}: {i}', n = '{i}', m = soru.match(/hangisi (.*)\?$/);
    if (m && m[1].includes('{}')){ ac = '{a} ' + m[1].replace('{}', '{i}'); n = m[1].replace('{}', '{i}'); }
    else if ((m = soru.match(/^(.*?)("?\{\}"?)(.*?),? aşağıda(?:kilerden hangisidir|ki kavramlardan hangisiyle adlandırılır)\?$/))){ ac = '{a}: ' + m[1] + m[2].replace('{}', '{i}') + m[3]; n = m[2].replace('{}', '{i}') + m[3]; }
    return { ac: o.ac || ac, n: o.n || n };
  }
  function es(exam, subject, topic, soru, metin, o){
    tablo++; o = o || {}; const l = satir(metin).map(x => { const y = x.split('|').map(z => z.trim()), m = y[0].match(/^(.+?) \[(.+)\]$/); if (m){ y[0] = m[1]; y.ad = m[2]; } return y; });
    const ek = o.ek || [], k = kalip(soru, o), not = y => [y[0], (y.ad ? y.ad + ': ' : '') + doldur(k.n, y[0], y[1])];
    l.forEach((x, i) => {
      const uyar = y => y[0] !== x[0] && !(o.yok || []).some(p => p.includes(x[0]) && p.includes(y[0])), obur = l.filter(uyar);
      const ters = o.ters && i % 2, q = (ters ? o.ters : soru).replace('{}', ters ? x[0] : x[1]), e = nok(bas(doldur(k.ac, x.ad ? `${x[0]} (${x.ad})` : x[0], x[1])));
      if (ters) koy(exam, subject, x[2] || topic, soru + '<', q, x[1], obur.map(y => [y[1], y[0]]), e, o);
      else koy(exam, subject, x[2] || topic, soru + x[1], q, x[0], obur.map(not).concat(ek.filter(uyar)), e, o);
    });
  }
  function kat(exam, subject, topic, soru, metin, o){
    tablo++; o = o || {}; const k = kalip(soru, o), ek = o.ek || [];
    const l = satir(metin).map(x => { const i = x.indexOf(':'), ad = x.slice(0, i).trim();
      return [ad, x.slice(i + 1).split(';').map(y => y.trim()).filter(Boolean).map(y => { const [c, d] = y.split('=').map(z => z.trim()), v = (c.match(/\*(.+?)\*/) || [])[1]; return [c.replace(/\*/g, ''), v ? '"' + v + '": ' + ad : doldur(k.n, c, ad) + (d ? ' (' + d + ')' : ''), v, d]; })]; });
    l.forEach(([ad, orn]) => orn.slice(0, o.max || 99).forEach(([a, , v, d]) => {
      const w = l.reduce((t, [b, y]) => b === ad ? t : t.concat(y.map(z => [z[0], z[1]])), []);
      koy(exam, subject, topic, soru + ad, soru.replace('{}', ad), a, w.concat(ek), nok(bas(v ? '"' + v + '" ' + o.v.replace('{}', ad) : doldur(k.ac, a, ad)) + (d ? ' (' + d + ')' : '')), o);
    }));
  }
  /* cümle içinde bir sözcük: "cümle | sözcük | karşılık | açıklama"; seçenekler sabit listeden */
  function cum(exam, subject, topic, soru, sec, metin){
    tablo++; satir(metin).forEach(x => { const [c, s, a, e, u] = x.split('|').map(y => y.trim()); // u: bu cümlede şık olmayacak karşılık
      koy(exam, subject, topic, c + s, soru.replace('{c}', c).replace('{s}', s), a, sec.filter(y => y !== u).map(y => [y, '']), nok((s ? '"' + s + '": ' : '') + (s ? a.toLocaleLowerCase('tr') : a) + (e ? '. ' + bas(e) : '')), {});
    });
  }

  /* ═════════ Türkçe ═════════ */
  const TR = 'Türkçe';
  kat(T, TR, 'Ses Bilgisi', 'Aşağıdaki sözcüklerin hangisinde {} vardır?', `
ünlü düşmesi: burnu = burun + u; ağzı = ağız + ı; şehri = şehir + i; gönlü = gönül + ü; karnı = karın + ı; oğlu = oğul + u; emretmek = emir + etmek; sabretmek = sabır + etmek
ünsüz yumuşaması: kitabı = kitap + ı; ağacı = ağaç + ı; kanadı = kanat + ı; rengi = renk + i; yaprağı = yaprak + ı; dolabı = dolap + ı; sokağı = sokak + ı; ekmeği = ekmek + i
ünsüz benzeşmesi: kitapçı = kitap + cı; sınıfta = sınıf + da; ağaçtan = ağaç + dan; sokakta = sokak + da; simitçi = simit + ci; uçakta = uçak + da; çiçekçi = çiçek + ci
ünsüz türemesi: hissi = his + i; hakkı = hak + ı; affetmek = af + etmek; hissetmek = his + etmek; zannetmek = zan + etmek; sırrı = sır + ı
ünlü daralması: bekliyor = bekle + yor; söylüyor = söyle + yor; anlıyor = anla + yor; özlüyor = özle + yor; başlıyor = başla + yor; gizliyor = gizle + yor
ünsüz düşmesi: küçücük = küçük + cük; ufacık = ufak + cık; yükselmek = yüksek → yüksel-; alçalmak = alçak → alçal-`, { ac: '"{a}" sözcüğünde {i} vardır' });

  /* yazım: doğru | yaygın yanlış */
  tablo++;
  const YZ = satir(`
herkes | herkez
yalnız | yanlız
yanlış | yalnış
kılavuz | klavuz
orijinal | orjinal
şoför | şöför
sürpriz | süpriz
entelektüel | entellektüel
tıraş | traş
pantolon | pantalon
laboratuvar | laboratuar
eşofman | eşortman
çikolata | çukulata
ambulans | ambülans
stajyer | stajer
müteahhit | mütahit
inisiyatif | insiyatif
espri | espiri
egzersiz | ekzersiz
antrenman | antreman
hoparlör | oparlör
şarj | şarz
fasulye | fasülye
kibrit | kirbit
profesör | profösör
psikoloji | pisikoloji
satranç | santranç
dinozor | dinazor
aferin | aferim
asansör | asansor
birkaç | bir kaç
birçok | bir çok
hiçbir | hiç bir
herhangi | her hangi
her şey | herşey
ya da | yada
art arda | ardarda
fark etmek | farketmek
pek çok | pekçok
kravat | kıravat
egzoz | egzos
metot | metod
poğaça | poaça
parantez | parentez
alışveriş | alış veriş
hoşça kal | hoşçakal
affetmek | af etmek
hissetmek | his etmek
reddetmek | red etmek
birdenbire | birden bire
kahverengi | kahve rengi
gökyüzü | gök yüzü`).map(x => x.split('|').map(y => y.trim()));
  YZ.forEach(([d, y], i) => {
    const ot = YZ.filter(x => x[0] !== d);
    if (i % 2) koy(T, TR, 'Yazım Kuralları', 'yanlış', 'Aşağıdakilerden hangisinin yazımı yanlıştır?', y, ot.map(x => [x[0], '']), `Doğrusu "${d}".`, { ham: 1 });
    else koy(T, TR, 'Yazım Kuralları', 'doğru', 'Aşağıdakilerden hangisi doğru yazılmıştır?', d, ot.map(x => [x[1], `doğrusu: ${x[0]}`]), `"${d}" doğru yazılmıştır.`, { ham: 1 });
  });
  /* "de", "ki", "mi": birinci satır yanlış yazılanlar, ikinci satır doğrular */
  tablo++;
  [['bağlaç olan "de"nin', `Bende seninle geleceğim. > Ben de; Bizde sizinle aynı fikirdeyiz. > Biz de; Oda sınava girecekmiş. > O da; Kardeşimde resim yapmayı sever. > Kardeşim de`,
    `Sen de bizimle gelir misin?; Kitabım okulda kalmış.; Evde kimse yoktu.; O da bu filmi izlemiş.; Arabada yer kalmadı.; Ne söylediysem de inanmadı.`],
  ['"ki"nin', `Duydumki taşınmışsınız. > duydum ki; Öyle yoruldumki hemen uyudum. > yoruldum ki; Görüyorumki çok çalışmışsın. > görüyorum ki; Bahçede ki ağaçlar çiçek açtı. > bahçedeki`,
    `Yarınki sınava çalıştın mı?; Sizinki daha güzelmiş.; Baktım ki kimse kalmamış.; Mademki geldin, biraz otur.; Akşamki maçı izledin mi?; Evdeki hesap çarşıya uymaz.`],
  ['soru eki "mi"nin', `Yemeğini yedinmi? > yedin mi; Bu soru zormu? > zor mu; Yarın gelecekmisin? > gelecek misin; Tatlımı tatlı bir kedi. > tatlı mı`,
    `Yarın bize gelecek misin?; Bu yol okula çıkar mı?; Güzel mi güzel bir ev almışlar.; Eve gittin mi beni ara.; Sen de duydun mu?; Hava soğuk muydu?`]].forEach(([ad, y, d]) => {
    y.split(';').forEach(x => { const [c, g] = x.split('>').map(z => z.trim()); koy(T, TR, 'Yazım Kuralları', ad, `Aşağıdaki cümlelerin hangisinde ${ad} yazımı yanlıştır?`, c, d.split(';').map(z => [z.trim(), '']), `Doğrusu "${g}" olmalıydı.`, {}); });
  });

  es(T, TR, 'Noktalama İşaretleri', 'Aşağıdaki noktalama işaretlerinden hangisi {} kullanılır?', `
virgül (,) | eş görevli sözcükleri ve söz öbeklerini birbirinden ayırmak için
noktalı virgül (;) | ögeleri arasında virgül bulunan sıralı cümleleri birbirinden ayırmak için
iki nokta (:) | kendisinden sonra örnek ya da açıklama verilecek cümlenin sonunda
tırnak işareti (" ") | başka birinden olduğu gibi aktarılan sözleri göstermek için
yay ayraç ( ) | cümlenin anlamını tamamlayan ama cümlenin dışında kalan ek bilgiler için
kesme işareti (') | özel adlara getirilen iyelik ve durum eklerini ayırmak için
kısa çizgi (-) | satır sonuna sığmayan sözcükleri bölmek için
uzun çizgi (—) | satır başına alınan karşılıklı konuşmaları göstermek için
üç nokta (…) | tamamlanmamış cümlelerin sonunda
ünlem işareti (!) | sevinç, acı, korku gibi duyguları anlatan cümlelerin sonunda
eğik çizgi (/) | yan yana yazılan şiir dizelerinin arasında
nokta (.) | sıra bildiren sayılardan sonra "-ıncı" ekinin yerine`, { ac: '{a}: {i} kullanılır', n: '{i}' });

  const FL = `
isim-fiil: Sabahları *yürümek* ona iyi geliyor.; Erken *kalkmayı* hiç sevmezdi.; Kardeşimin *gülüşü* herkesi neşelendirir.; Kitap *okumak* ufkumuzu genişletir.
sıfat-fiil: *Koşan* çocuk birden durdu.; *Okunacak* kitaplar masanın üzerinde.; *Kırılmış* vazo hâlâ rafta duruyor.; Bahçede *oynayan* çocuklar bizim mahalleden.
zarf-fiil: *Gülerek* yanımıza geldi.; Eve *varınca* seni ararım.; *Konuşurken* ellerini oynatır.; Kapıyı *açıp* içeri girdi.`;
  const FY = [['Dolmanın tadı çok güzeldi.', 'fiilimsi yok, "dolma" bir yemeğin adı'], ['Çakmak çekmecede duruyor.', 'fiilimsi yok, "çakmak" bir eşyanın adı'], ['Dondurma en çok yazın satılır.', 'fiilimsi yok, "dondurma" bir yiyeceğin adı'], ['Bugün hava çok sıcak.', 'fiilimsi yok']];
  kat(T, TR, 'Fiilimsiler', 'Aşağıdaki cümlelerin hangisinde {} vardır?', FL, { ek: FY, v: 'sözcüğü {}dir' });
  FY.slice(0, 3).forEach((c, i) => koy(T, TR, 'Fiilimsiler', 'yok', 'Aşağıdaki cümlelerin hangisinde fiilimsi yoktur?', c[0], satir(FL).reduce((a, x) => a.concat(x.slice(x.indexOf(':') + 1).split(';').map(y => [y.trim().replace(/\*/g, ''), '"' + y.match(/\*(.+?)\*/)[1] + '": ' + x.split(':')[0]])), []), `"${['Dolma', 'Çakmak', 'Dondurma'][i]}" bir varlığın kalıcı adı olmuştur, artık fiilimsi sayılmaz.`, {}));

  cum(T, TR, 'Sözcük Türleri', '"{c}" cümlesindeki "{s}" sözcüğünün türü aşağıdakilerden hangisidir?', ['İsim', 'Sıfat', 'Zarf', 'Zamir', 'Edat', 'Bağlaç', 'Ünlem'], `
Yeşil elbisesini çok sever. | Yeşil | Sıfat | "elbise" isminin rengini bildirir
Toplantıya üç öğretmen katıldı. | üç | Sıfat | ismin sayısını belirtir
Hangi filmi izleyelim? | Hangi | Sıfat | "film" ismini soru yoluyla belirtir
Bu ev bize dar geliyor. | Bu | Sıfat | "ev" ismini gösterir; ismin yerini tutsaydı zamir olurdu
Birkaç soru daha çözdüm. | Birkaç | Sıfat | ismi belirsiz sayıyla belirtir
Yavaş yürürsen geç kalırız. | Yavaş | Zarf | "yürümek" eyleminin nasıl yapıldığını bildirir
Dün park çok kalabalıktı. | Dün | Zarf | zaman bildirir
Beni kapıda çok beklettin. | çok | Zarf | eylemin miktarını bildirir
Neden ödevini yapmadın? | Neden | Zarf | eylemin nedenini sorar
İçeri girince kapıyı kapat. | İçeri | Zarf | ek almadan eylemin yönünü bildirir
Bunu sana kim söyledi? | Bunu | Zamir | ismin yerini tutar, ek alabilir
Herkes sınavı konuşuyor. | Herkes | Zamir | kişileri belirsiz biçimde karşılar
Kendisi toplantıya gelmedi. | Kendisi | Zamir | kişinin adının yerini tutar
Bazıları erken çıktı. | Bazıları | Zamir | ismin yerini tutan belgisiz sözcüktür
Arı gibi çalışıyor. | gibi | Edat | benzerlik ilgisi kurar
Senin için bir yer ayırdım. | için | Edat | tek başına anlamı yoktur, sözcükler arasında ilgi kurar
Akşama kadar ders çalıştı. | kadar | Edat | zaman bakımından sınır ilgisi kurar
Bana göre en güzel mevsim bahardır. | göre | Edat | görüş bildiren bir ilgi kurar
Aradım ama telefonu açmadı. | ama | Bağlaç | iki cümleyi karşıtlıkla bağlar
Defterini ve kalemini masada unutmuş. | ve | Bağlaç | eş görevli iki sözcüğü bağlar
Geç kaldım çünkü otobüs gelmedi. | çünkü | Bağlaç | cümleyi nedenine bağlar
Eyvah, otobüsü kaçırdık! | Eyvah | Ünlem | üzüntü ve telaş duygusu bildirir
Sevgi paylaşıldıkça çoğalır. | Sevgi | İsim | soyut bir kavramın adıdır
Kapının önünde bir kedi vardı. | Kapının | İsim | bir varlığın adıdır`);

  cum(T, TR, 'Cümlenin Ögeleri', '"{c}" cümlesinde "{s}" hangi ögedir?', ['Özne', 'Belirtili nesne', 'Belirtisiz nesne', 'Dolaylı tümleç', 'Zarf tümleci', 'Yüklem'], `
Annem bahçeye çiçek dikti. | bahçeye | Dolaylı tümleç | "nereye?" sorusunun cevabıdır
Annem bahçeye çiçek dikti. | çiçek | Belirtisiz nesne | belirtme eki almamıştır, "ne dikti?" sorusunun cevabıdır
Kardeşim soruyu beş dakikada çözdü. | soruyu | Belirtili nesne | belirtme eki almıştır, "neyi?" sorusunun cevabıdır
Kardeşim soruyu beş dakikada çözdü. | beş dakikada | Zarf tümleci | "ne kadar sürede?" sorusunun cevabıdır
Yaşlı adam yavaş yavaş merdivenleri çıktı. | Yaşlı adam | Özne | "çıkan kim?" sorusunun cevabıdır
Yaşlı adam yavaş yavaş merdivenleri çıktı. | merdivenleri | Belirtili nesne | "neyi çıktı?" sorusunun cevabıdır
Dün akşam bize misafir geldi. | misafir | Özne | "gelen kim?" sorusunun cevabıdır
Dün akşam bize misafir geldi. | bize | Dolaylı tümleç | "kime?" sorusunun cevabıdır
Bu kitabı kütüphaneden aldım. | kütüphaneden | Dolaylı tümleç | "nereden?" sorusunun cevabıdır
Yarınki sınavın konuları çok kolay. | çok kolay | Yüklem | yargıyı bildiren bölümdür
En sevdiğim mevsim sonbahardır. | sonbahardır | Yüklem | ek fiil almış isim, cümlenin yargısını bildirir
Çocuklar parkta uçurtma uçuruyor. | uçurtma | Belirtisiz nesne | "ne uçuruyor?" sorusunun cevabıdır, belirtme eki yoktur
Haberi duyunca çok sevindi. | Haberi duyunca | Zarf tümleci | "ne zaman?" sorusunun cevabıdır
Öğretmen sınıfa sessizce girdi. | sessizce | Zarf tümleci | "nasıl?" sorusunun cevabıdır
Sokaktaki bütün ışıklar birden söndü. | Sokaktaki bütün ışıklar | Özne | "sönen ne?" sorusunun cevabıdır`);

  /* cümle türleri: sorulan | uyanlar | uymayanlar */
  tablo++;
  [['devrik cümle', 'Özledim çocukluğumun geçtiği sokakları.; Bekliyor seni kapıda arkadaşların.; Güzeldi o yazın akşamları.', 'Dedem bize eski günleri anlattı.; Annem en yakın arkadaşımdır.; Kapı çaldı, kimse açmadı.; Çok çalıştı ama kazanamadı.; Sınavın sonucu henüz belli değil.', 'Yüklem sonda değildir.'],
  ['isim cümlesi', 'Annem en yakın arkadaşımdır.; Sınavın sonucu henüz belli değil.; Bu evin en güzel yeri bahçesiydi.', 'Dedem bize eski günleri anlattı.; Kapı çaldı, kimse açmadı.; Çok çalıştı ama kazanamadı.; Bekliyor seni kapıda arkadaşların.; Yağmur bütün gece yağdı.', 'Yüklem çekimli bir eylem değil, isim soylu bir sözcüktür.'],
  ['sıralı cümle', 'Kapı çaldı, kimse açmadı.; Yağmur dindi, güneş çıktı.', 'Çok çalıştı ama kazanamadı.; Dedem bize eski günleri anlattı.; Annem en yakın arkadaşımdır.; Aradım fakat ulaşamadım.; Defterini, kalemini ve silgisini aldı.', 'İki ayrı yüklem bağlaç olmadan virgülle sıralanmıştır.'],
  ['bağlı cümle', 'Çok çalıştı ama kazanamadı.; Aradım fakat ulaşamadım.', 'Kapı çaldı, kimse açmadı.; Dedem bize eski günleri anlattı.; Annem ve babam yarın geliyor.; Yağmur dindi, güneş çıktı.; Sınavın sonucu henüz belli değil.', 'İki cümle bir bağlaçla bağlanmıştır.']].forEach(([ad, e, h, n]) =>
    e.split(';').forEach(c => koy(T, TR, 'Cümle Türleri', ad, `Aşağıdakilerden hangisi ${ad}dir?`, c.trim(), h.split(';').map(x => [x.trim(), '']), n, {})));

  cum(T, TR, 'Anlatım Bozuklukları', '"{c}" cümlesindeki anlatım bozukluğunun nedeni aşağıdakilerden hangisidir?', ['Gereksiz sözcük kullanılması', 'Anlamca çelişen sözcüklerin birlikte kullanılması', 'Sözcüğün yanlış anlamda kullanılması', 'Nesne eksikliği', 'Dolaylı tümleç eksikliği', 'Tamlama yanlışlığı', 'Sözcüğün yanlış yerde kullanılması'], `
Törene yaklaşık yüz kadar kişi katıldı. | | Gereksiz sözcük kullanılması | "yaklaşık" ile "kadar" aynı işi görür, biri yeter
Aldığı kitabı geri iade etti. | | Gereksiz sözcük kullanılması | "iade etmek" zaten geri vermektir
Kesinlikle yarın gelebilir. | | Anlamca çelişen sözcüklerin birlikte kullanılması | "kesinlikle" kesinlik, "gelebilir" olasılık bildirir
Hiç kuşkusuz bu işi o yapmış olabilir. | | Anlamca çelişen sözcüklerin birlikte kullanılması | "hiç kuşkusuz" kesinlik, "olabilir" olasılık bildirir
Bu mağazadaki fiyatlar çok pahalı. | | Sözcüğün yanlış anlamda kullanılması | fiyat pahalı değil yüksek olur; pahalı olan üründür
Sigara sayesinde sağlığını kaybetti. | | Sözcüğün yanlış anlamda kullanılması | "sayesinde" olumlu durumlar içindir, "yüzünden" denmeliydi
Düzenli çalışması başarısına yol açtı. | | Sözcüğün yanlış anlamda kullanılması | "yol açmak" olumsuz sonuçlar için kullanılır, "sağladı" denmeliydi
Arkadaşına çok güvenir, hiç kırmak istemezdi. | | Nesne eksikliği | "kırmak" eylemi için "onu" nesnesi gerekir
Öğretmenini sever ve çok saygı duyardı. | | Dolaylı tümleç eksikliği | "saygı duymak" için "ona" gerekir
Çocukları çok sever, her fırsatta oyuncak alırdı. | | Dolaylı tümleç eksikliği | ikinci cümlede "onlara" gerekir
Özel ve devlet okulları bugün tatil. | | Tamlama yanlışlığı | biri sıfat, biri isim tamlaması: "özel okullar ve devlet okulları" denmeliydi
Kültürel ve eğitim etkinlikleri düzenlendi. | | Tamlama yanlışlığı | "kültürel etkinlikler ve eğitim etkinlikleri" denmeliydi
Yeni durağa gelmiştim ki otobüs kalktı. | | Sözcüğün yanlış yerde kullanılması | "durağa yeni gelmiştim" denmeliydi; yeni olan durak değil
İzinsiz inşaata girilmez. | | Sözcüğün yanlış yerde kullanılması | "inşaata izinsiz girilmez" denmeliydi; izinsiz olan inşaat değil`);

  kat(T, TR, 'Sözcük Yapısı', 'Aşağıdakilerden hangisi yapısı bakımından {} bir sözcüktür?', `
basit: masalar = yalnız çekim eki almış: masa-lar; kapıda = yalnız çekim eki almış: kapı-da; ağaçlar = yalnız çekim eki almış: ağaç-lar; evimiz = yalnız çekim eki almış: ev-imiz; suyu = yalnız çekim eki almış: su-y-u
türemiş: gözlük = göz-lük; yolcu = yol-cu; sevgi = sev-gi; susuz = su-suz; çalışkan = çalış-kan; tuzlu = tuz-lu
birleşik: hanımeli = hanım + eli; gecekondu = gece + kondu; kuşburnu = kuş + burnu; açıkgöz = açık + göz; gökdelen = gök + delen; aslanağzı = aslan + ağzı`, { ac: '"{a}" yapısı bakımından {i} bir sözcüktür', n: '{i}' });

  es(T, TR, 'Sözcükte Anlam', '"{}" anlamına gelen deyim aşağıdakilerden hangisidir?', `
ağzında bakla ıslanmamak | sır saklayamamak
kulak asmamak | söyleneni önemsememek
ağzı açık kalmak | çok şaşırmak
burnundan kıl aldırmamak | kendisine söz söyletmeyecek kadar kibirli olmak
eli ayağına dolaşmak | telaştan ne yapacağını şaşırmak
göz boyamak | gerçeği gizleyip iyi göstererek aldatmak
ipe un sermek | bahaneler bularak işten kaçınmak
dilinde tüy bitmek | aynı şeyi söylemekten bıkmak
pabucu dama atılmak | başkasının gelmesiyle eski ilgiyi görmez olmak
etekleri zil çalmak | çok sevinmek
burun kıvırmak | beğenmeyip küçümsemek
kılı kırk yarmak | en ince ayrıntıya kadar titizlikle incelemek
çam devirmek | karşısındakini kıracak yersiz bir söz söylemek
canına tak etmek | dayanamayacak duruma gelmek
diş bilemek | öç almak için fırsat kollamak
küplere binmek | çok öfkelenmek
suyuna gitmek | birini kızdırmamak için onun istediği gibi davranmak
kök söktürmek | çok uğraştırmak, güçlük çıkarmak
kulak kabartmak | belli etmeden dinlemeye çalışmak
gözünde büyütmek | bir şeyi olduğundan zor ya da önemli saymak`, { ters: '"{}" deyiminin anlamı aşağıdakilerden hangisidir?', ac: '{a}: {i}', n: '{i}', yok: [['ağzı açık kalmak', 'eli ayağına dolaşmak']] });

  cum(T, TR, 'İsimler', '"{c}" cümlesindeki "{s}" sözü aşağıdakilerden hangisine örnektir?', ['Belirtili isim tamlaması', 'Belirtisiz isim tamlaması', 'Zincirleme isim tamlaması', 'Sıfat tamlaması', 'İkileme'], `
Okulun bahçesi bugün çok kalabalıktı. | Okulun bahçesi | Belirtili isim tamlaması | Tamlayan da tamlanan da ek almıştır
Kapının kolu elimde kaldı. | Kapının kolu | Belirtili isim tamlaması | Tamlayan da tamlanan da ek almıştır
Masaya bir su bardağı koydu. | su bardağı | Belirtisiz isim tamlaması | Yalnız tamlanan ek almıştır
Annem çarşıdan çocuk arabası aldı. | çocuk arabası | Belirtisiz isim tamlaması | Yalnız tamlanan ek almıştır
Okul müdürünün odası ikinci kattaydı. | Okul müdürünün odası | Zincirleme isim tamlaması | Tamlayanın kendisi de bir isim tamlamasıdır
Evin bahçe kapısı bütün gece gıcırdadı. | Evin bahçe kapısı | Zincirleme isim tamlaması | Tamlananın kendisi de bir isim tamlamasıdır
Uzun yol hepimizi yordu. | Uzun yol | Sıfat tamlaması | "Uzun" sıfatı "yol" adını niteler
Yerdeki kırık camı süpürdüm. | kırık camı | Sıfat tamlaması | "Kırık" sıfatı "cam" adını niteler
Üstünde eski püskü bir ceket vardı. | eski püskü | İkileme | Anlamı güçlendirmek için iki sözcük birlikte kullanılmıştır
Kar bütün gece lapa lapa yağdı. | lapa lapa | İkileme | Anlamı güçlendirmek için sözcük yinelenmiştir`);
  cum(T, TR, 'Sıfatlar', '"{c}" cümlesindeki "{s}" sözcüğü sıfatın hangi türüne örnektir?', ['Niteleme sıfatı', 'İşaret sıfatı', 'Sayı sıfatı', 'Belgisiz sıfat', 'Soru sıfatı'], `
Dar sokakta iki kişi yan yana yürüyemez. | Dar | Niteleme sıfatı | Sokağın nasıl olduğunu bildirir
Eski defterlerimi kutuya koydum. | Eski | Niteleme sıfatı | Defterlerin durumunu bildirir
Bu kitabı bir gecede bitirdim. | Bu | İşaret sıfatı | Kitabı göstererek belirtir
Şu evde dedem oturuyordu. | Şu | İşaret sıfatı | Evi göstererek belirtir
Üç arkadaş aynı gün yola çıktı. | Üç | Sayı sıfatı | Arkadaşların sayısını bildirir
İkinci soruyu boş bıraktım. | İkinci | Sayı sıfatı | Sorunun sırasını bildirir
Birkaç öğrenci derse geç kaldı. | Birkaç | Belgisiz sıfat | Öğrencilerin sayısını kesin olmadan bildirir
Bazı sorular çok uzundu. | Bazı | Belgisiz sıfat | Hangi sorular olduğu belirsizdir
Hangi konuyu çalışıyorsun? | Hangi | Soru sıfatı | Konuyu soru yoluyla belirtir
Kaç soru çözdün? | Kaç | Soru sıfatı | Sorunun sayısını sorar`);
  cum(T, TR, 'Zamirler', '"{c}" cümlesindeki "{s}" sözcüğü zamirin hangi türüne örnektir?', ['Kişi zamiri', 'İşaret zamiri', 'Belgisiz zamir', 'Soru zamiri', 'Dönüşlülük zamiri'], `
Ben bu soruyu iki yoldan çözdüm. | Ben | Kişi zamiri | Konuşan kişinin adı yerine geçer
Sizi yarın istasyonda karşılayacağız. | Sizi | Kişi zamiri | Dinleyen kişilerin adı yerine geçer
Bunu sana pazardan aldım. | Bunu | İşaret zamiri | Gösterilen varlığın adı yerine geçer
Şunu bana uzatır mısın? | Şunu | İşaret zamiri | Gösterilen varlığın adı yerine geçer
Herkes sınav sonucunu bekliyor. | Herkes | Belgisiz zamir | Kişileri belirsiz biçimde karşılar
Bazıları toplantıya gelmedi. | Bazıları | Belgisiz zamir | Kişileri belirsiz biçimde karşılar
Kapıyı kim çaldı? | kim | Soru zamiri | Bir kişinin adını soru yoluyla karşılar
Pazardan ne aldın? | ne | Soru zamiri | Bir varlığın adını soru yoluyla karşılar
Bu resmi kendim yaptım. | kendim | Dönüşlülük zamiri | İşi yapanın yine kendisi olduğunu pekiştirir
Yolda kendine dikkat et. | kendine | Dönüşlülük zamiri | Yapılan iş, yapana döner`);
  cum(T, TR, 'Zarflar', '"{c}" cümlesinde "{s}" hangi zarf türüne örnektir?', ['Durum zarfı', 'Zaman zarfı', 'Miktar zarfı', 'Yer-yön zarfı', 'Soru zarfı'], `
Küçük çocuk sessizce ağladı. | sessizce | Durum zarfı | Eylemin nasıl yapıldığını bildirir
Kardeşim çok güzel konuşur. | güzel | Durum zarfı | Eylemin nasıl yapıldığını bildirir
Akşamleyin hava iyice serinledi. | Akşamleyin | Zaman zarfı | Eylemin zamanını bildirir
Yarın size uğrayacağız. | Yarın | Zaman zarfı | Eylemin zamanını bildirir
Dün akşam çok yoruldum. | çok | Miktar zarfı | Eylemin ölçüsünü bildirir
Bu hafta geçen haftadan fazla çalıştım. | fazla | Miktar zarfı | Eylemin ölçüsünü bildirir
Lütfen içeri girin. | içeri | Yer-yön zarfı | Eylemin yönünü bildirir ve ek almamıştır
Asansör bozulunca yukarı yürüyerek çıktık. | yukarı | Yer-yön zarfı | Eylemin yönünü bildirir ve ek almamıştır
Toplantıya neden gelmedin? | neden | Soru zarfı | Eylemin nedenini sorar
Kapıyı niçin açmadın? | niçin | Soru zarfı | Eylemin nedenini sorar`);
  cum(T, TR, 'Edat, Bağlaç, Ünlem', '"{c}" cümlesindeki "{s}" sözcüğünün türü aşağıdakilerden hangisidir?', ['Edat', 'Bağlaç', 'Ünlem', 'Zarf', 'Zamir'], `
Senin gibi çalışkan birini görmedim. | gibi | Edat | Sözcükler arasında benzerlik ilgisi kurar
Bu hediyeyi annem için aldım. | için | Edat | Sözcükler arasında özgülük ilgisi kurar
Sabaha kadar yağmur yağdı. | kadar | Edat | Zamanda sınır ilgisi kurar
Ankara'ya trenle değil, otobüs ile gittik. | ile | Edat | Araç ilgisi kurar; yerine "ve" gelemez
Defter ile kalemi çantaya koydum. | ile | Bağlaç | Yerine "ve" gelebilir
Geldi ama kimseyle konuşmadı. | ama | Bağlaç | İki yargıyı karşıtlıkla bağlar
Çok çalıştı fakat istediği puanı alamadı. | fakat | Bağlaç | İki yargıyı karşıtlıkla bağlar
Eyvah, anahtarı evde unuttum! | Eyvah | Ünlem | Telaş ve üzüntü bildirir
Aferin, soruyu çok hızlı çözdün! | Aferin | Ünlem | Beğenme bildirir`);
  cum(T, TR, 'Fiiller ve Ek Fiil', '"{c}" cümlesindeki "{s}" fiili hangi kiple çekimlenmiştir?', ['Görülen geçmiş zaman', 'Duyulan geçmiş zaman', 'Şimdiki zaman', 'Gelecek zaman', 'Geniş zaman', 'Gereklilik kipi', 'Dilek-şart kipi', 'İstek kipi', 'Emir kipi'], `
Dün akşam erken uyudum. | uyudum | Görülen geçmiş zaman | -dı eki almıştır
Meğer herkes beni beklemiş. | beklemiş | Duyulan geçmiş zaman | -mış eki almıştır
Kardeşim şu anda resim yapıyor. | yapıyor | Şimdiki zaman | -yor eki almıştır
Gelecek hafta yeni konuya başlayacağız. | başlayacağız | Gelecek zaman | -acak eki almıştır
Güneş her sabah doğudan doğar. | doğar | Geniş zaman | -ar eki almıştır
Her gün düzenli tekrar yapmalısın. | yapmalısın | Gereklilik kipi | -malı eki almıştır
Bir gün o köye yeniden dönsem. | dönsem | Dilek-şart kipi | -sa eki almıştır
Hadi, sahile kadar yürüyelim. | yürüyelim | İstek kipi | -e/-a istek ekiyle çekimlenmiştir
Defterlerinizi hemen kapatın. | kapatın | Emir kipi | Zaman eki almadan buyurma bildirir`);
  cum(T, TR, 'Fiil Çatısı', '"{c}" cümlesinin yüklemi, fiil çatısı bakımından aşağıdakilerden hangisidir?', ['Edilgen', 'Dönüşlü', 'İşteş', 'Oldurgan', 'Ettirgen'], `
Sınıfın camları dün silindi. | | Edilgen | İşi yapan belli değildir, camlar işten etkilenen sözde öznedir
Toplantıda önemli kararlar alındı. | | Edilgen | Kararları alanlar belli değildir
Bu köprü iki yılda yapıldı. | | Edilgen | Köprüyü yapanlar belli değildir
Küçük kız aynanın karşısında tarandı. | | Dönüşlü | Kız, tarama işini kendi üzerinde yapmıştır
Çocuk, duştan çıkınca havluyla kurulandı. | | Dönüşlü | Çocuk, kurulama işini kendi üzerinde yapmıştır
Yıllar sonra karşılaşan iki kardeş kucaklaştı. | | İşteş | İş karşılıklı yapılmıştır
Komşular apartmanın önünde selamlaştı. | | İşteş | İş karşılıklı yapılmıştır
Güneş, damdaki karları eritti. | | Oldurgan | Geçişsiz "erimek" fiili -t ekiyle geçişli olmuştur
Annesi bebeği ninniyle uyuttu. | | Oldurgan | Geçişsiz "uyumak" fiili -t ekiyle geçişli olmuştur
Anlattığı fıkra bütün sınıfı güldürdü. | | Oldurgan | Geçişsiz "gülmek" fiili -dür ekiyle geçişli olmuştur
Öğretmen, kâğıtları sınıf başkanına toplattı. | | Ettirgen | Geçişli "toplamak" fiili -t eki almış, iş başkasına yaptırılmıştır
Terzi, gömleğin düğmelerini çırağına diktirdi. | | Ettirgen | Geçişli "dikmek" fiili -tir eki almış, iş başkasına yaptırılmıştır`);
  cum(T, TR, 'Cümlede Anlam', '"{c}" cümlesinde aşağıdakilerden hangisi vardır?', ['Neden-sonuç ilişkisi', 'Amaç-sonuç ilişkisi', 'Koşul', 'Karşılaştırma', 'Tanımlama', 'Olasılık', 'Öneri', 'Varsayım', 'Ön yargı', 'Pişmanlık'], `
Yağmur yağdığı için maç ertelendi. | | Neden-sonuç ilişkisi | Maçın ertelenme nedeni yağmurdur
Gece geç yattığından derste uyukladı. | | Neden-sonuç ilişkisi | Uyuklamanın nedeni geç yatmaktır
Tıp fakültesini kazanmak için her gün altı saat çalışıyor. | | Amaç-sonuç ilişkisi | Çalışmanın amacı fakülteyi kazanmaktır ve henüz gerçekleşmemiştir
Kitapları geri vermek üzere kütüphaneye gitti. | | Amaç-sonuç ilişkisi | Gitmenin amacı kitapları geri vermektir
Düzenli tekrar yaparsan konuyu unutmazsın. | | Koşul | Unutmamak, tekrar yapma koşuluna bağlanmıştır
Akşam dokuzda evde olmak şartıyla konsere gitmene izin veriyorum. | | Koşul | Konsere gitmek, eve dönüş saatine bağlanmıştır
Bu roman, yazarın önceki kitabından daha akıcı. | | Karşılaştırma | İki kitap akıcılık bakımından karşılaştırılmıştır
En çok sorunun geldiği konu, bu yıl da paragraf oldu. | | Karşılaştırma | "En" sözcüğü konuyu öbürleriyle karşılaştırır
Deneme, yazarın bir konudaki düşüncelerini kanıtlama amacı gütmeden anlattığı yazıdır. | | Tanımlama | "Deneme nedir?" sorusunun yanıtıdır
Bu saatte otobüs belki de çoktan gitmiştir. | | Olasılık | Kesin olmayan bir durum anlatılmıştır
Akşama doğru hava bozabilir. | | Olasılık | "-abilir" eki burada olasılık bildirir
Bence bu şiiri bir de yüksek sesle okumalısın. | | Öneri | Konuşan kişi yapılmasını yararlı bulduğu şeyi söylemiştir
Diyelim ki sınav yarın yapılacak, hangi konulara bakardın? | | Varsayım | Gerçekleşmemiş bir durum bir an için gerçek sayılmıştır | Koşul
Tut ki son treni kaçırdık, geceyi nerede geçireceğiz? | | Varsayım | Gerçekleşmemiş bir durum bir an için gerçek sayılmıştır | Koşul
Bu yönetmenin daha görmediğim yeni filmi de kesin sıkıcıdır. | | Ön yargı | Film görülmeden olumsuz yargıya varılmıştır
Keşke o gün onun sözünü dinleseydim. | | Pişmanlık | Yapılmamış bir şeye üzülme anlatılmıştır
O sözleri ona hiç söylememeliydim. | | Pişmanlık | Yapılmış bir şeye üzülme anlatılmıştır`);

  /* ═════════ Edebiyat (AYT) ═════════ */
  const ED = 'Edebiyat';
  es(Y, ED, 'Edebi Sanatlar', 'Aşağıdaki söz sanatlarından hangisinde amaç {}?', `
Teşbih [benzetme] | aralarında ilgi bulunan iki şeyden zayıf olanı güçlü olana benzetmektir
İstiare [eğretileme] | yalnız benzeyeni ya da yalnız kendisine benzetileni söyleyerek benzetme yapmaktır
Teşhis [kişileştirme] | insan dışındaki varlıklara insana özgü nitelikler vermektir
İntak [konuşturma] | insan dışındaki varlıkları konuşturmaktır
Tezat [karşıtlık] | karşıt kavramları ya da düşünceleri bir arada kullanmaktır
Tenasüp [uygunluk] | anlamca birbiriyle ilgili sözcükleri bir arada kullanmaktır
Mübalağa [abartma] | bir durumu olduğundan çok büyük ya da çok küçük göstermektir
Hüsnütalil [güzel nedene bağlama] | gerçek nedeni bilinen bir olayı hayalî ve hoş bir nedene bağlamaktır
Telmih [anımsatma] | herkesin bildiği bir olayı ya da kişiyi hatırlatmaktır
Tecahüliarif [bilmezden gelme] | bilinen bir şeyi bilmiyormuş gibi söylemektir
Tevriye | iki gerçek anlamı olan bir sözcüğün uzak anlamını kastetmektir
Kinaye | hem gerçek hem mecaz anlama gelen bir sözün mecaz anlamını kastetmektir
Mecazımürsel [ad aktarması] | bir sözü, benzetme amacı gütmeden, ilgili olduğu başka bir sözün yerine kullanmaktır
Cinas | yazılışı ve okunuşu aynı, anlamı ayrı sözcükleri bir arada kullanmaktır
Seci | düzyazıda cümle içinde uyak yapmaktır
İrsalimesel | şiirde bir atasözüne ya da özlü söze yer vermektir
İstifham [soru sorma] | cevap beklemeden, anlatımı güçlendirmek için soru sormaktır
Aliterasyon | aynı ünsüzü yineleyerek ahenk sağlamaktır`);

  es(Y, ED, 'Nazım Biçimleri ve Türleri', 'Aşağıdaki nazım biçimlerinden hangisi {}?', `
Gazel | genellikle 5-15 beyitten oluşur ve daha çok aşk, güzellik, şarap konularını işler
Kaside | din ve devlet büyüklerini övmek için yazılır; nesip, methiye, fahriye gibi bölümlerden oluşur
Mesnevi | beyitleri kendi arasında uyaklanan (aa, bb, cc), uzun konuların işlenmesine elverişli biçimdir
Rubai | kendine özgü 24 aruz kalıbıyla yazılan, en ünlü ustası Ömer Hayyam olan tek dörtlüktür
Tuyuğ | divan şiirine Türklerin kazandırdığı, tek dörtlükten oluşan biçimdir
Şarkı | bestelenmek üzere dörtlüklerle yazılır ve en güzel örneklerini Nedim'le vermiştir
Müstezat | gazelin dizelerine kısa birer dize eklenmesiyle oluşur
Terkibibent | bentleri birbirine bağlayan vasıta beytinin her bentte değiştiği biçimdir
Terciibent | vasıta beytinin her bendin sonunda aynen yinelendiği biçimdir
Koşma | 11'li hece ölçüsüyle söylenir ve âşık edebiyatının en çok kullanılan biçimidir
Varsağı | 8'li hece ölçüsüyle, "bre, hey, behey" gibi ünlemlerle yiğitçe söylenir
Mani | 7'li hece ölçüsüyle söylenen, tek dörtlükten oluşan anonim bir biçimdir
Türkü | ezgiyle söylenir; bent ve kavuştak bölümlerinden oluşur`);

  es(Y, ED, 'Nazım Biçimleri ve Türleri', '{} şiir türü aşağıdakilerden hangisidir?', `
Güzelleme | Âşık edebiyatında doğa ve insan güzelliğini öven
Koçaklama | Âşık edebiyatında yiğitlik ve savaş konularını coşkuyla işleyen
Taşlama | Âşık edebiyatında kişi ya da toplumun kusurlarını eleştiren
Ağıt | Halk edebiyatında bir ölümün ya da felaketin acısını dile getiren
Tevhit | Divan edebiyatında Allah'ın birliğini ve büyüklüğünü anlatan
Münacat | Divan edebiyatında Allah'a yakarış için yazılan
Naat | Divan edebiyatında Hz. Muhammed'i övmek için yazılan
Mersiye | Divan edebiyatında bir ölümün ardından duyulan acıyı anlatan
Hicviye | Divan edebiyatında birini yermek için yazılan
Nefes | Bektaşi şairlerinin tarikat görüşlerini anlatan
Şathiye | Tekke edebiyatında dinî konuları alaycı, nükteli bir dille işleyen
Devriye | Tekke edebiyatında varlığın Tanrı'dan gelip yine Tanrı'ya dönüşünü anlatan
Nutuk | Tekke edebiyatında pirlerin dervişlere yol göstermek için söylediği`);

  es(Y, ED, 'İslamiyet Öncesi Türk Edebiyatı', 'İslamiyet öncesi Türk edebiyatında {} aşağıdakilerden hangisidir?', `
Sagu | bir ölümün ardından duyulan acıyı anlatan şiir
Koşuk | sığır ve şölen törenlerinde söylenen, doğa, aşk ve yiğitlik konulu şiir
Sav | bugünkü atasözlerinin karşılığı olan özlü söz
Yuğ | ölen kişinin ardından düzenlenen tören
Sığır | sürek avı biçiminde düzenlenen tören
Kopuz | ozanların şiir söylerken çaldığı saz`);
  kat(Y, ED, 'İslamiyet Öncesi Türk Edebiyatı', 'Aşağıdaki destanlardan hangisi {} aittir?', `
Sakalara: Alp Er Tunga Destanı; Şu Destanı
Hunlara: Oğuz Kağan Destanı
Göktürklere: Bozkurt Destanı; Ergenekon Destanı
Uygurlara: Türeyiş Destanı; Göç Destanı`);
  es(Y, ED, 'Nazım Biçimleri ve Türleri', '{} aşağıdaki milletlerden hangisinin destanıdır?', `
Kırgız | Manas
Fin | Kalevala
Yunan | İlyada
Fars (İran) | Şehname
Hint | Mahabharata
Alman | Nibelungen
İngiliz | Beowulf
Fransız | Chanson de Roland
İspanyol | El Cid`, { ac: '{i} {a} destanıdır' });

  es(Y, ED, 'Geçiş Dönemi Edebiyatı', '{} eser aşağıdakilerden hangisidir?', `
Kutadgu Bilig | Geçiş döneminde yazılan, ideal devlet yönetimini anlatan ve adı "mutluluk veren bilgi" anlamına gelen
Divanü Lugati't-Türk | Geçiş döneminde Araplara Türkçe öğretmek amacıyla hazırlanan ve ilk Türkçe sözlük sayılan
Atabetü'l-Hakayık | Geçiş döneminde yazılan, ahlak öğütleri veren ve adı "gerçeklerin eşiği" anlamına gelen
Divan-ı Hikmet | Geçiş döneminde hece ölçüsü ve dörtlüklerle yazılan, dinî-tasavvufi öğütler veren
Dede Korkut Kitabı | Destandan halk hikâyesine geçiş ürünü sayılan, 15. yüzyılda yazıya geçirilen ve Oğuzların yaşamını anlatan`);
  es(Y, ED, 'Geçiş Dönemi Edebiyatı', '"{}" adlı eserin yazarı kimdir?', `
Yusuf Has Hacip | Kutadgu Bilig
Kaşgarlı Mahmut | Divanü Lugati't-Türk
Edip Ahmet Yükneki | Atabetü'l-Hakayık
Ahmet Yesevi | Divan-ı Hikmet
Yunus Emre | Risaletü'n-Nushiyye | Halk Edebiyatı`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur', ek: [['Ali Şir Nevai', '"Muhakemetü\'l-Lugateyn" adlı eserin yazarı'], ['Hacı Bektaş Veli', '"Makalat" adlı eserin yazarı']] });

  es(Y, ED, 'Halk Edebiyatı', '{} halk şairi aşağıdakilerden hangisidir?', `
Köroğlu | Bolu Beyi'ne başkaldırısıyla bilinen, koçaklamalarıyla ünlü
Karacaoğlan | 17. yüzyılda Güney Anadolu'da yaşamış; doğa ve aşk konulu koşma ve semaileriyle tanınan
Dadaloğlu | "Ferman padişahın, dağlar bizimdir." diyen Avşar boyundan
Pir Sultan Abdal | 16. yüzyılda yaşamış, nefesleriyle tanınan Sivaslı
Kaygusuz Abdal | Şathiyeleriyle tanınan
Âşık Veysel | "Uzun İnce Bir Yoldayım" şiiriyle tanınan 20. yüzyıl
Seyrani | Toplumun bozuk yanlarını eleştiren taşlamalarıyla tanınan Develili`);

  es(Y, ED, 'Divan Edebiyatı', '"{}" adlı eser aşağıdakilerden hangisine aittir?', `
Fuzuli | Su Kasidesi
Fuzuli | Şikâyetname
Şeyh Galip | Hüsn ü Aşk
Nabi | Hayriyye
Nef'i | Siham-ı Kaza
Baki | Kanuni Mersiyesi
Şeyhi | Harname
Evliya Çelebi | Seyahatname
Kâtip Çelebi | Cihannüma
Sinan Paşa | Tazarruname
Süleyman Çelebi | Vesiletü'n-Necat (Mevlit)
Ali Şir Nevai | Muhakemetü'l-Lugateyn`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur' });

  es(Y, ED, 'Tanzimat Edebiyatı', '"{}" adlı eserin yazarı aşağıdakilerden hangisidir?', `
Namık Kemal | İntibah
Namık Kemal | Vatan yahut Silistre
Şinasi | Şair Evlenmesi
Ahmet Mithat Efendi | Felatun Bey ile Rakım Efendi
Recaizade Mahmut Ekrem | Araba Sevdası
Samipaşazade Sezai | Sergüzeşt
Nabizade Nazım | Karabibik
Şemsettin Sami | Taaşşuk-ı Talat ve Fitnat
Abdülhak Hamit Tarhan | Makber
Ziya Paşa | Harabat`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur' });
  es(Y, ED, 'Tanzimat Edebiyatı', '{} aşağıdakilerden hangisidir?', `
Taaşşuk-ı Talat ve Fitnat | Türk edebiyatında ilk yerli roman
Şair Evlenmesi | Türk edebiyatında Batılı anlamda yazılan ilk tiyatro eseri
Tercüman-ı Ahval | Türk basınında ilk özel gazete
Takvim-i Vekayi | Türk basınında ilk resmî gazete
Ceride-i Havadis | Türk basınında ilk yarı resmî gazete
Telemak | Türk edebiyatında Batı'dan çevrilen ilk roman
Cezmi | Türk edebiyatında ilk tarihî roman
Eylül | Türk edebiyatında ilk psikolojik roman | Servet-i Fünun`);

  es(Y, ED, 'Servet-i Fünun', '"{}" adlı eserin sahibi aşağıdakilerden hangisidir?', `
Halit Ziya Uşaklıgil | Mai ve Siyah
Halit Ziya Uşaklıgil | Aşk-ı Memnu
Mehmet Rauf | Eylül
Tevfik Fikret | Rübab-ı Şikeste
Cenap Şahabettin | Hac Yolunda
Hüseyin Cahit Yalçın | Hayal İçinde
Ahmet Hikmet Müftüoğlu | Çağlayanlar`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur' });

  es(Y, ED, 'Milli Edebiyat', '"{}" adlı eserin yazarı kimdir?', `
Ömer Seyfettin | Kaşağı
Ziya Gökalp | Kızıl Elma
Mehmet Emin Yurdakul | Türkçe Şiirler
Yakup Kadri Karaosmanoğlu | Yaban
Yakup Kadri Karaosmanoğlu | Kiralık Konak
Halide Edip Adıvar | Ateşten Gömlek
Halide Edip Adıvar | Sinekli Bakkal
Reşat Nuri Güntekin | Çalıkuşu
Refik Halit Karay | Memleket Hikâyeleri
Mehmet Akif Ersoy | Safahat
Yahya Kemal Beyatlı | Kendi Gök Kubbemiz
Ahmet Haşim | Göl Saatleri | Fecr-i Ati
Ahmet Haşim | Piyale | Fecr-i Ati`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur' });

  es(Y, ED, 'Cumhuriyet Dönemi Şiiri', '{} topluluk aşağıdakilerden hangisidir?', `
Genç Kalemler | "Yeni Lisan" makalesiyle dilde sadeleşmeyi savunan | Milli Edebiyat
Fecr-i Ati | "Sanat şahsi ve muhteremdir." ilkesini benimseyen | Fecr-i Ati
Servet-i Fünun | Tevfik Fikret'in yönettiği dergide "sanat için sanat" anlayışıyla toplanan | Servet-i Fünun
Beş Hececiler | Faruk Nafiz, Orhan Seyfi, Yusuf Ziya, Halit Fahri ve Enis Behiç'ten oluşan | Milli Edebiyat
Yedi Meşaleciler | 1928'de ortak bir kitap çıkarıp "canlılık, samimiyet ve daima yenilik" ilkesini savunan
Garip (Birinci Yeni) | Ölçüye, uyağa ve şairaneliğe karşı çıkan; Orhan Veli, Melih Cevdet ve Oktay Rifat'ın kurduğu
İkinci Yeni | Anlam kapalılığına, imgeye ve alışılmamış bağdaştırmalara yönelen
Hisarcılar | Gelenekten yararlanmayı savunan ve adını çıkardığı dergiden alan
Maviciler | Attila İlhan'ın öncülüğünde Garip şiirine karşı çıkan`);
  es(Y, ED, 'Cumhuriyet Dönemi Şiiri', '"{}" adlı eserin şairi kimdir?', `
Nazım Hikmet | Memleketimden İnsan Manzaraları
Necip Fazıl Kısakürek | Çile
Cahit Sıtkı Tarancı | Otuz Beş Yaş
Faruk Nafiz Çamlıbel | Han Duvarları
Orhan Veli Kanık | Vazgeçemediğim
Attila İlhan | Ben Sana Mecburum
Cemal Süreya | Üvercinka
Turgut Uyar | Dünyanın En Güzel Arabistanı
Edip Cansever | Yerçekimli Karanfil
Ahmet Muhip Dıranas | Fahriye Abla
Fazıl Hüsnü Dağlarca | Çocuk ve Allah
Arif Nihat Asya | Bir Bayrak Rüzgâr Bekliyor`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur' });

  es(Y, ED, 'Cumhuriyet Dönemi Roman ve Hikâye', '"{}" adlı eserin yazarı kimdir?', `
Ahmet Hamdi Tanpınar | Huzur
Ahmet Hamdi Tanpınar | Saatleri Ayarlama Enstitüsü
Peyami Safa | Dokuzuncu Hariciye Koğuşu
Peyami Safa | Fatih-Harbiye
Sabahattin Ali | Kuyucaklı Yusuf
Yaşar Kemal | İnce Memed
Orhan Kemal | Bereketli Topraklar Üzerinde
Kemal Tahir | Devlet Ana
Sait Faik Abasıyanık | Lüzumsuz Adam
Oğuz Atay | Tutunamayanlar
Yusuf Atılgan | Anayurt Oteli
Tarık Buğra | Küçük Ağa
Memduh Şevket Esendal | Ayaşlı ile Kiracıları
Adalet Ağaoğlu | Ölmeye Yatmak`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur' });

  es(Y, ED, 'Tiyatro', 'Geleneksel Türk tiyatrosunda {} aşağıdakilerden hangisidir?', `
Hayalî | Karagöz oyununda tasvirleri oynatan ve konuşturan kişi
Yardak | Karagöz oynatan kişinin yardımcısı
Palanga | orta oyununun oynandığı alan
Pişekâr | orta oyununu başlatan ve yöneten, Hacivat'ın karşılığı olan kişi
Kavuklu | orta oyununda Karagöz'ün karşılığı olan, güldürüyü sağlayan kişi
Meddah | bir hikâyeyi taklitler yaparak tek başına canlandıran kişi
Zenne | kadın rolüne çıkan oyuncu`);
  es(Y, ED, 'Tiyatro', '"{}" adlı oyunun yazarı kimdir?', `
Haldun Taner | Keşanlı Ali Destanı
Namık Kemal | Gülnihal
Musahipzade Celal | Aynaroz Kadısı
Güngör Dilmen | Midas'ın Kulakları
Necati Cumalı | Nalınlar
Cevat Fehmi Başkut | Paydos
Orhan Asena | Hürrem Sultan
Ahmet Kutsi Tecer | Köşebaşı`, { ac: '"{i}" {a} tarafından yazılmıştır', n: '"{i}" onundur' });

  es(Y, ED, 'Edebi Akımlar', 'Aşağıdaki akımlardan hangisi {}?', `
Klasisizm | akla ve sağduyuya dayanır, eski Yunan ve Latin edebiyatını örnek alır, üç birlik kuralına uyar
Romantizm | klasisizme tepki olarak doğmuş, duygu ve hayali öne çıkarmıştır
Realizm | romantizme tepki olarak doğmuş, gözleme ve belgeye dayanarak gerçeği anlatmayı amaçlamıştır
Natüralizm | deneysel yöntemi edebiyata uygular, insanı soyaçekim ve çevreyle açıklar
Parnasizm | şiirde biçim kusursuzluğunu arar, "sanat için sanat" anlayışını savunur
Sembolizm | şiirde musikiyi, çağrışımı ve anlam kapalılığını öne çıkarır
Sürrealizm | bilinçaltını, rüyaları ve otomatik yazıyı temel alır
Dadaizm | I. Dünya Savaşı yıllarında her türlü kuralı reddederek doğmuştur
Fütürizm | makineyi, hızı ve geleceği yüceltir
Egzistansiyalizm | insanın kendi özünü özgür seçimleriyle yarattığını savunur`);
  es(Y, ED, 'Edebi Akımlar', 'Aşağıdaki sanatçılardan hangisi {} akımının temsilcilerindendir?', `
Molière | klasisizm
Victor Hugo | romantizm
Gustave Flaubert | realizm
Émile Zola | natüralizm
José-Maria de Heredia | parnasizm
Arthur Rimbaud | sembolizm
Salvador Dalí | sürrealizm
Tristan Tzara | dadaizm
Filippo Marinetti | fütürizm
Jean-Paul Sartre | egzistansiyalizm`);

  es(Y, ED, 'Düzyazı Türleri', '{} yazı türü aşağıdakilerden hangisidir?', `
Makale | Bir görüşü kanıtlar göstererek savunan, bilimsel nitelikli
Fıkra (köşe yazısı) | Güncel konuları kanıtlama kaygısı olmadan kişisel görüşle ele alan, gazetelerde yayımlanan
Deneme | Yazarın kendi kendisiyle konuşur gibi yazdığı, kesin sonuçlara varmayan
Sohbet (söyleşi) | Okurla karşılıklı konuşuyormuş gibi senli benli bir anlatımla yazılan
Eleştiri | Bir sanat eserinin olumlu ve olumsuz yanlarını değerlendiren
Anı (hatıra) | Yaşanmış olayları, üzerinden zaman geçtikten sonra anlatan
Günlük | Yaşananların günü gününe, tarih atılarak yazıldığı
Gezi yazısı | Gezilip görülen yerleri anlatan
Biyografi | Tanınmış bir kişinin hayatını başkasının anlattığı
Otobiyografi | Kişinin kendi hayatını anlattığı`);

  es(Y, ED, 'Anlam Bilgisi ve Şiir Bilgisi', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Redif | Dize sonlarında aynı görevdeki eklerin ya da aynı anlamdaki sözcüklerin yinelenmesi
Yarım uyak | Dize sonlarındaki tek ses benzerliğine dayanan uyak
Tam uyak | Dize sonlarındaki iki ses benzerliğine dayanan uyak
Zengin uyak | Dize sonlarındaki üç ya da daha çok ses benzerliğine dayanan uyak
Cinaslı uyak | Yazılışı aynı, anlamı farklı sözcüklerle kurulan uyak
Hece ölçüsü | Dizelerdeki hece sayısının eşit olmasına dayanan ölçü
Aruz ölçüsü | Hecelerin uzunluğuna ve kısalığına dayanan ölçü
Nakarat | Şiirde belli aralıklarla yinelenen dize ya da dizeler`);

  /* ═════════ Tarih ═════════ */
  const TA = 'Tarih';
  es(T, TA, 'Tarih ve Zaman', 'Tarihe yardımcı bilimlerden hangisi {} inceler?', `
Arkeoloji | kazılarla ortaya çıkarılan kalıntıları
Nümizmatik | eski paraları
Paleografya | eski yazıları ve alfabeleri
Epigrafi | taş ve maden üzerindeki yazıtları
Kronoloji | olayların zamanını ve oluş sırasını
Diplomatik | ferman, berat gibi resmî belgeleri
Heraldik | armaları
Filoloji | dilleri ve dillerin akrabalıklarını
Etnografya | toplumların gelenek ve göreneklerini`, { ac: '{a}, {i} inceler' });
  es(T, TA, 'Tarih ve Zaman', 'Aşağıdaki takvimlerden hangisi {}?', `
On İki Hayvanlı Türk Takvimi | İslamiyet öncesinde Türklerin kullandığı, yılları hayvan adlarıyla adlandıran takvimdir
Hicri Takvim | Ay yılını esas alır ve Hz. Muhammed'in Medine'ye göç ettiği yılla başlar
Celali Takvim | Büyük Selçuklu Sultanı Melikşah döneminde hazırlanmıştır
Rumi Takvim | Osmanlı Devleti'nde mali işlerde kullanılmak üzere düzenlenmiştir
Miladi Takvim | Türkiye'de 1926'dan beri kullanılmaktadır`);

  es(T, TA, 'İlk Çağ Uygarlıkları', 'Aşağıdaki uygarlıklardan hangisi {}?', `
Sümerler | çivi yazısını bulmuştur
Lidyalılar | madenî parayı ilk kez kullanmıştır
Fenikeliler | harf yazısını (alfabeyi) geliştirip Akdeniz çevresine yaymıştır
Hititler | Mısır'la Kadeş Antlaşması'nı imzalamıştır
Frigler | başkent Gordion'u kurmuş ve tarımı korumak için ağır yasalar koymuştur
Urartular | başkenti Tuşpa (Van) olan devleti kurmuştur
Babiller | Hammurabi Kanunları'nı hazırlamıştır
Asurlular | Anadolu'da ticaret kolonileri kurmuş, Ninova'da büyük bir kütüphane oluşturmuştur
Persler | ülkeyi satraplıklara ayırarak yönetmiştir
Mısırlılar | hiyeroglif yazısını kullanmış ve piramitleri yapmıştır
İyonyalılar | Efes ve Milet gibi şehir devletlerinde yaşamış, felsefede öncü olmuştur`, { yok: [['Hititler', 'Mısırlılar']] });

  es(T, TA, 'İlk Türk Devletleri', 'İlk Türk devletlerinde {} aşağıdaki kavramlardan hangisiyle anlatılır?', `
kut | hükümdara yönetme yetkisinin Gök Tanrı tarafından verildiği inancı
kurultay | devlet işlerinin görüşüldüğü meclis
kam | dinî törenleri yöneten kişi
balbal | mezarların başına dikilen, ölen kişinin öldürdüğü düşmanları simgeleyen taş
kurgan | üzerine toprak yığılarak yapılan mezar
töre | yazısız hukuk kuralları
tigin | hükümdarın erkek çocuğu
hatun | hükümdarın eşi
yabgu | ülkenin batı kanadını yöneten hanedan üyesi`);
  es(T, TA, 'İlk Türk Devletleri', 'Aşağıdaki Türk devlet ve topluluklarından hangisi {}?', `
Asya Hun Devleti | tarihte bilinen ilk teşkilatlı Türk devletidir
I. Göktürk Devleti | "Türk" adını devlet adı olarak ilk kez kullanmıştır
II. Göktürk (Kutluk) Devleti | Orhun Yazıtları'nı bırakmıştır
Uygurlar | yerleşik hayatı benimsemiş, Maniheizm'i kabul etmiştir
Avarlar | İstanbul'u kuşatan ilk Türk topluluğudur
Hazarlar | yöneticileri Museviliği benimsediği hâlde farklı dinlere hoşgörü göstermiştir
Karluklar | Talas Savaşı'nda Müslüman Arapların yanında yer almıştır
Kırgızlar | 840'ta Uygur Devleti'ne son vermiştir`);

  es(T, TA, 'İslam Tarihi ve Uygarlığı', '{} aşağıdakilerden hangisinin döneminde olmuştur?', `
Hz. Ebu Bekir | Kur'an-ı Kerim'in kitap hâline getirilmesi
Hz. Ebu Bekir | Dinden dönenlerle yapılan Ridde Savaşları
Hz. Ömer | Hicri takvimin düzenlenmesi
Hz. Ömer | Mısır'ın ve İran'ın büyük bölümünün fethedilmesi
Hz. Osman | Kur'an-ı Kerim'in çoğaltılarak büyük şehirlere gönderilmesi
Hz. Ali | Cemel ve Sıffin savaşları
Muaviye | Halifeliğin saltanata dönüşmesi`, { ac: '{i}: {a} dönemi' });
  es(T, TA, 'İslam Tarihi ve Uygarlığı', '{} aşağıdakilerden hangisidir?', `
Bedir Savaşı | Müslümanların Mekkelilere karşı kazandığı ilk büyük savaş
Uhud Savaşı | Okçuların yerlerini terk etmesi yüzünden Müslümanların zor duruma düştüğü savaş
Hendek Savaşı | Selman-ı Farisi'nin önerisiyle Medine'nin, çevresi kazılarak savunulduğu savaş
Mute Savaşı | Müslümanların Bizans ordusuyla yaptığı ilk savaş
Hayber'in Fethi | Şam ticaret yolunun güvenliği için Yahudilere karşı yapılan askerî harekât
Tebük Seferi | Hz. Muhammed'in katıldığı son askerî harekât`);

  es(T, TA, 'Türk-İslam Devletleri', 'Aşağıdaki devletlerden hangisi {}?', `
Karahanlılar | Orta Asya'da kurulan ilk Müslüman Türk devletidir
Gazneliler | Hindistan'a on yedi sefer düzenleyerek İslamiyet'i burada yaymıştır
Büyük Selçuklu Devleti | Dandanakan Savaşı'nın ardından kurulmuş, Nizamiye medreselerini açmıştır
Tolunoğulları | Mısır'da kurulan ilk Türk devletidir
Eyyubiler | Hıttin Savaşı'nın ardından Kudüs'ü Haçlılardan geri almıştır
Memlükler | Ayn Calut Savaşı'nda Moğolları yenmiştir
Harzemşahlar | Yassıçemen Savaşı'nda Türkiye Selçuklularına yenilmiştir`);
  es(T, TA, 'Türk-İslam Devletleri', 'Aşağıdaki savaşlardan hangisi {}?', `
Talas Savaşı | Türklerin İslamiyet'i yakından tanımasını sağlamıştır
Dandanakan Savaşı | Büyük Selçuklu Devleti'nin kurulmasını sağlamıştır
Malazgirt Savaşı | Anadolu'nun kapılarını Türklere açmıştır
Katvan Savaşı | Büyük Selçukluların Karahitaylara yenilip yıkılış sürecine girdiği savaştır
Miryokefalon Savaşı | Bizans'ın Anadolu'yu Türklerden geri alma umudunu bitirmiştir | Türkiye Selçuklu Devleti
Kösedağ Savaşı | Türkiye Selçuklularının Moğol egemenliğine girmesine yol açmıştır | Türkiye Selçuklu Devleti`);
  es(T, TA, 'Türkiye Selçuklu Devleti', 'Türkiye Selçuklu sultanlarından hangisi {}?', `
Süleyman Şah | İznik'i başkent yaparak devleti kurmuştur
I. Kılıç Arslan | I. Haçlı Seferi'yle karşılaşmış ve başkenti Konya'ya taşımıştır
II. Kılıç Arslan | Miryokefalon Savaşı'nı kazanmıştır
I. Gıyaseddin Keyhüsrev | 1207'de Antalya'yı fethederek Akdeniz ticaretine açılmıştır
I. İzzeddin Keykavus | Sinop'u fethederek Karadeniz ticaretine açılmıştır
I. Alaeddin Keykubad | Alanya'yı fethetmiş, devlete en parlak dönemini yaşatmıştır
II. Gıyaseddin Keyhüsrev | Kösedağ Savaşı'nda Moğollara yenilmiştir`);
  es(T, TA, 'Türkiye Selçuklu Devleti', 'Selçuklular döneminde aşağıdakilerden hangisi {}?', `
Kervansaray | kervanların ticaret yollarında güvenle konaklamasını sağlamıştır
Darüşşifa | hastaların tedavi edilmesi için kurulmuştur
Ahi teşkilatı | esnaf ve zanaatkârlar arasındaki dayanışmayı sağlamıştır
İkta | toprak gelirinin hizmet karşılığı asker ve görevlilere bırakılmasına dayanır
Atabey | şehzadelerin yetiştirilmesinden sorumludur
Medrese | eğitim ve öğretim için kurulmuştur`, { ek: [['Vezir', 'sultandan sonraki en yetkili devlet görevlisi'], ['Subaşı', 'şehirlerin güvenliğinden sorumlu görevli'], ['Vakıf', 'gelirini hayır işlerine ayıran kurum']] });

  es(T, TA, 'Osmanlı Kuruluş Dönemi', 'Aşağıdaki Osmanlı padişahlarından hangisinin döneminde {}?', `
Osman Bey | Koyunhisar (Bafeus) Savaşı kazanılmıştır
Orhan Bey | yaya ve müsellem adıyla ilk düzenli ordu kurulmuştur
Orhan Bey | Çimpe Kalesi alınarak Rumeli'ye geçilmiştir
I. Murat | Sazlıdere Savaşı'nın ardından Edirne alınmıştır
I. Murat | I. Kosova Savaşı yapılmıştır
Yıldırım Bayezid | Niğbolu Savaşı kazanılmıştır
Yıldırım Bayezid | Timur'la Ankara Savaşı yapılmıştır
Çelebi Mehmet | Fetret Devri sona ermiş, devletin birliği yeniden sağlanmıştır
II. Murat | Varna Savaşı kazanılmıştır`, { ac: '{a} döneminde {i}', n: '{i}' });
  es(T, TA, 'Osmanlı Yükselme Dönemi', 'Aşağıdaki Osmanlı padişahlarından hangisinin döneminde {}?', `
II. Mehmet (Fatih) | İstanbul fethedilmiştir
II. Mehmet (Fatih) | Otlukbeli Savaşı'nda Akkoyunlular yenilmiştir
II. Bayezid | Cem Sultan olayı yaşanmıştır
Yavuz Sultan Selim | Çaldıran Savaşı'nda Safeviler yenilmiştir
Yavuz Sultan Selim | Mercidabık ve Ridaniye savaşlarıyla Memlük Devleti'ne son verilmiştir
Kanuni Sultan Süleyman | Mohaç Savaşı kazanılmıştır
Kanuni Sultan Süleyman | Preveze Deniz Savaşı kazanılmıştır
II. Selim | Kıbrıs fethedilmiştir
II. Selim | İnebahtı Deniz Savaşı kaybedilmiştir`, { ac: '{a} döneminde {i}', n: '{i}' });
  es(T, TA, 'Osmanlı Kültür ve Medeniyeti', 'Osmanlı Devleti\'nde {} aşağıdakilerden hangisidir?', `
Defterdar | mali işlerden sorumlu divan üyesi
Nişancı | padişahın tuğrasını çeken ve resmî yazışmaları yürüten divan üyesi
Kazasker | kadı ve müderrislerin atamasını yapan divan üyesi
Şeyhülislam | alınan kararların dine uygunluğu konusunda fetva veren kişi
Kadı | kazalarda davalara bakan ve yönetim işlerini yürüten görevli
Kaptanıderya | donanmanın komutanı
Sadrazam | padişahın mührünü taşıyan mutlak vekili`);
  es(T, TA, 'Osmanlı Kültür ve Medeniyeti', 'Osmanlı Devleti\'nde {} aşağıdakilerden hangisidir?', `
Tımar | yıllık geliri en az olan dirlik toprağı
Has | yıllık geliri 100.000 akçeden fazla olan dirlik toprağı
Zeamet | yıllık geliri 20.000 ile 100.000 akçe arasında olan dirlik toprağı
Vakıf arazi | geliri cami, medrese, hastane gibi hizmetlere ayrılan toprak
Mukataa | geliri doğrudan devlet hazinesine giden toprak
Paşmaklık | geliri padişahın eş ve kızlarına bırakılan toprak`);
  es(T, TA, 'Osmanlı Kültür ve Medeniyeti', 'Osmanlı Devleti\'nde {} vergi aşağıdakilerden hangisidir?', `
Öşür | Müslüman çiftçilerden ürün üzerinden alınan
Haraç | gayrimüslim çiftçilerden toprak ve ürün üzerinden alınan
Cizye | askerlik yapmayan gayrimüslim erkeklerden alınan
Avarız | savaş gibi olağanüstü durumlarda toplanan
Ağnam | küçükbaş hayvan üzerinden alınan
Çiftbozan | toprağını izinsiz terk eden köylüden alınan`);

  es(T, TA, 'Değişen Dünya Dengeleri', 'Aşağıdaki antlaşmalardan hangisi {}?', `
Zitvatorok Antlaşması | Avusturya arşidükünü protokolde Osmanlı padişahına denk saymıştır
Kasrışirin Antlaşması | bugünkü Türkiye-İran sınırını büyük ölçüde belirlemiştir
Karlofça Antlaşması | Osmanlı Devleti'nin batıda ilk kez büyük toprak kaybettiği antlaşmadır
Pasarofça Antlaşması | Lale Devri'nin başlangıcı sayılır
Prut Antlaşması | Çar I. Petro'nun kuşatılmasının ardından Rusya ile imzalanmıştır
Küçük Kaynarca Antlaşması | Kırım'ın Osmanlı Devleti'nden ayrılmasına yol açmıştır`);
  es(T, TA, 'Osmanlı Dağılma Dönemi', 'Aşağıdakilerden hangisi {}?', `
Sened-i İttifak | II. Mahmut ile ayanlar arasında imzalanmıştır
Tanzimat Fermanı | can, mal ve namus güvenliği ile kanun üstünlüğünü ilan eden 1839 tarihli belgedir
Islahat Fermanı | gayrimüslimlere geniş haklar tanıyan 1856 tarihli belgedir
Kanunuesasi | Osmanlı Devleti'nin ilk anayasasıdır
Balta Limanı Antlaşması | İngiltere'ye geniş ticari ayrıcalıklar vermiştir
Paris Antlaşması | Kırım Savaşı'nı bitirmiş ve Osmanlı'yı Avrupa devleti saymıştır
Berlin Antlaşması | 1878'de Sırbistan, Karadağ ve Romanya'nın bağımsızlığını tanımıştır
Edirne Antlaşması | 1829'da Yunanistan'ın bağımsızlığının yolunu açmıştır`);
  es(T, TA, 'Osmanlı Dağılma Dönemi', 'Aşağıdaki padişahlardan hangisinin döneminde {}?', `
III. Selim | Nizam-ı Cedit ordusu kurulmuştur
II. Mahmut | Yeniçeri Ocağı kaldırılmıştır
Abdülmecit | Tanzimat Fermanı ilan edilmiştir
II. Abdülhamit | I. Meşrutiyet ilan edilmiştir
III. Ahmet | İbrahim Müteferrika ilk Türk matbaasını kurmuştur | Değişen Dünya Dengeleri`, { ek: [['Abdülaziz', ''], ['I. Mahmut', '']], ac: '{a} döneminde {i}', n: '{i}' });

  es(T, TA, '20. Yüzyıl Başında Osmanlı', 'I. Dünya Savaşı\'nda {} cephe aşağıdakilerden hangisidir?', `
Kafkas Cephesi | Sarıkamış Harekâtı'nın yapıldığı
Kanal Cephesi | İngiltere'nin sömürge yolunu kesmek için Süveyş'te açılan
Çanakkale Cephesi | İtilaf Devletlerinin Rusya'ya yardım ulaştırmak ve İstanbul'u almak için açtığı
Irak Cephesi | Kut'ta kuşatılan İngiliz ordusunun teslim alındığı
Hicaz-Yemen Cephesi | Medine'nin Fahrettin Paşa tarafından savunulduğu
Galiçya Cephesi | Osmanlı askerinin müttefiklerine yardım için ülke dışında savaştığı`);
  es(T, TA, '20. Yüzyıl Başında Osmanlı', '{} aşağıdakilerden hangisidir?', `
Trablusgarp Savaşı | Uşi Antlaşması'yla sona eren savaş
I. Balkan Savaşı | Londra Antlaşması'yla sona eren ve Edirne'nin kaybedildiği savaş
II. Balkan Savaşı | Edirne'nin geri alındığı savaş
31 Mart Olayı | Meşrutiyet'e karşı çıkan ve Hareket Ordusu'nun bastırdığı ayaklanma
Babıali Baskını | İttihat ve Terakki'nin 1913'te yönetimi ele geçirdiği olay`);

  es(T, TA, 'Milli Mücadele', 'Aşağıdakilerden hangisi {}?', `
Havza Genelgesi | işgallere karşı mitingler düzenlenmesini isteyen belgedir
Amasya Genelgesi | "Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır." ifadesinin yer aldığı belgedir
Erzurum Kongresi | toplanış amacı bakımından bölgesel olduğu hâlde ulusal kararlar almış, manda ve himayeyi ilk kez reddetmiştir
Sivas Kongresi | bütün millî cemiyetleri tek çatı altında birleştirmiştir
Amasya Görüşmeleri | İstanbul Hükûmetinin Temsil Heyetini resmen tanıması anlamına gelir
Misakımillî | son Osmanlı Mebusan Meclisinde kabul edilmiştir`);
  es(T, TA, 'Milli Mücadele', 'Aşağıdaki muharebelerden hangisi {}?', `
I. İnönü Muharebesi | düzenli ordunun Batı Cephesi'ndeki ilk zaferidir
Kütahya-Eskişehir Muharebeleri | Türk ordusunun Sakarya Irmağı'nın doğusuna çekilmesiyle sonuçlanmıştır
Sakarya Meydan Muharebesi | Mustafa Kemal'e "gazi" unvanı ve "mareşal" rütbesi verilmesini sağlamıştır
Büyük Taarruz | Yunan ordusunun Anadolu'dan atılmasıyla sonuçlanmıştır
II. İnönü Muharebesi | Mustafa Kemal'in "Siz orada yalnız düşmanı değil, milletin makûs talihini de yendiniz." sözüyle kutladığı zaferdir`);
  es(T, TA, 'Milli Mücadele', 'Aşağıdaki antlaşmalardan hangisi {}?', `
Gümrü Antlaşması | TBMM'nin uluslararası alandaki ilk siyasi başarısıdır ve Ermenistan'la imzalanmıştır
Moskova Antlaşması | TBMM ile Sovyet Rusya arasında imzalanmıştır
Kars Antlaşması | doğu sınırına son biçimini vermiştir
Ankara Antlaşması (1921) | Fransa ile imzalanmış ve Güney Cephesi'ni kapatmıştır
Mudanya Ateşkes Antlaşması | Doğu Trakya'nın savaşılmadan kurtarılmasını sağlamıştır
Lozan Barış Antlaşması | kapitülasyonları tümüyle kaldırmıştır`);

  es(T, TA, 'Atatürk İlke ve İnkılapları', 'Atatürk ilkelerinden hangisi {}?', `
Cumhuriyetçilik | egemenliğin millete ait olmasını ve yöneticilerin seçimle gelmesini esas alır
Halkçılık | toplumda hiçbir kişiye ya da sınıfa ayrıcalık tanınmamasını savunur
Devletçilik | özel girişimin yetmediği alanlarda ekonomik yatırımları devletin yapmasını öngörür
Laiklik | din ve devlet işlerinin birbirinden ayrılmasını esas alır
Milliyetçilik | ortak dil, tarih ve kültüre bağlı millî birliği öne çıkarır
İnkılapçılık | yeniliklerin korunmasını ve çağa göre sürekli geliştirilmesini savunur`);
  es(T, TA, 'Atatürk İlke ve İnkılapları', '{} hangi yıl gerçekleşmiştir?', `
1922 | Saltanatın kaldırılması
1923 | Cumhuriyetin ilanı
1924 | Halifeliğin kaldırılması ve Tevhid-i Tedrisat Kanunu'nun kabulü
1925 | Tekke ve zaviyelerin kapatılması
1926 | Türk Medeni Kanunu'nun kabulü
1928 | Yeni Türk harflerinin kabulü
1930 | Kadınlara belediye seçimlerinde seçme ve seçilme hakkı verilmesi
1934 | Kadınlara milletvekili seçme ve seçilme hakkı verilmesi`, { sira: 1, ac: '{i}: {a}' });
  es(T, TA, 'Türk Dış Politikası', 'Aşağıdakilerden hangisi {}?', `
Balkan Antantı | 1934'te Türkiye, Yunanistan, Yugoslavya ve Romanya arasında imzalanmıştır
Sadabat Paktı | 1937'de Türkiye, İran, Irak ve Afganistan arasında imzalanmıştır
Montrö Boğazlar Sözleşmesi | Boğazların denetimini 1936'da Türkiye'ye bırakmıştır
Ankara Antlaşması (1926) | İngiltere ile imzalanmış, Musul'un Irak'ta kalmasıyla sonuçlanmıştır
Lozan Barış Antlaşması | yeni Türk devletinin bağımsızlığını 1923'te dünyaya kabul ettirmiştir`);

  es(Y, TA, 'II. Dünya Savaşı', 'II. Dünya Savaşı\'yla ilgili aşağıdaki gelişmelerden hangisi {}?', `
Pearl Harbor Baskını | ABD'nin savaşa girmesine yol açmıştır
Stalingrad Savaşı | Almanların Doğu Cephesi'nde üstünlüğü yitirmesine yol açmıştır
Normandiya Çıkarması | Haziran 1944'te Fransa'nın Alman işgalinden kurtarılmasını başlatmıştır
Münih Konferansı | 1938'de Südet bölgesinin Almanya'ya bırakılmasıyla sonuçlanmıştır
Yalta Konferansı | Şubat 1945'te Roosevelt, Churchill ve Stalin'i savaş sonrası düzeni görüşmek üzere bir araya getirmiştir
Atlantik Bildirisi | 1941'de Roosevelt ile Churchill'in savaş sonrası için benimsediği ilkeleri duyurmuştur`, { ek: [['Potsdam Konferansı', '1945 yazında Almanya\'nın geleceğinin görüşüldüğü konferans'], ['El Alameyn Savaşı', 'Almanların Kuzey Afrika\'da durdurulduğu savaş'], ['Barbarossa Harekâtı', 'Almanya\'nın 1941\'de SSCB\'ye saldırısı']] });
  es(Y, TA, 'Soğuk Savaş Dönemi', 'Soğuk Savaş yıllarındaki gelişmelerden hangisi {}?', `
NATO | 1949'da ABD ve Batılı devletlerin öncülüğünde kurulmuştur
Varşova Paktı | 1955'te SSCB önderliğinde NATO'ya karşı kurulmuştur
Marshall Planı | ABD'nin II. Dünya Savaşı'ndan sonra Avrupa ülkelerine yönelik ekonomik yardım programıdır
Truman Doktrini | ABD'nin 1947'de Türkiye ve Yunanistan'a yardım etmesini öngörmüştür
COMECON | Doğu Bloku ülkeleri arasında ekonomik dayanışmayı amaçlamıştır
Bağdat Paktı | 1955'te Türkiye ile Irak'ın öncülüğünde Orta Doğu'da kurulmuştur
Küba Füze Krizi | 1962'de ABD ile SSCB'yi nükleer savaşın eşiğine getirmiştir
Kore Savaşı | Türkiye'nin asker gönderip NATO'ya alınmasının yolunu açmıştır
Helsinki Nihai Senedi | 1975'te 35 devletçe imzalanmış, sınırların değişmezliğine ve insan haklarına yer vermiştir | Yumuşama Dönemi
SALT I Antlaşması | 1972'de ABD ile SSCB'nin stratejik silahlarını sınırlandırmıştır | Yumuşama Dönemi
Bağlantısızlar Hareketi | Doğu ve Batı bloklarına katılmak istemeyen ülkeleri bir araya getirmiştir | Yumuşama Dönemi`);
  es(Y, TA, 'Küreselleşen Dünya', 'Soğuk Savaş\'ın sonunda ve sonrasında ortaya çıkan aşağıdaki gelişmelerden hangisi {}?', `
Glasnost | Gorbaçov'un "açıklık" anlamına gelen politikasıdır
Perestroyka | Gorbaçov'un "yeniden yapılanma" anlamına gelen politikasıdır
Dayton Antlaşması | 1995'te Bosna Savaşı'na son vermiştir
Maastricht Antlaşması | 1992'de imzalanarak Avrupa Birliğinin kurulmasını sağlamıştır
Bağımsız Devletler Topluluğu | SSCB'nin dağılmasının ardından eski Sovyet cumhuriyetlerinin çoğunu bir araya getirmiştir`, { ek: [['Körfez Savaşı', 'Irak\'ın Kuveyt\'i işgalinin ardından 1991\'de yapılan savaş'], ['Schengen Antlaşması', 'Avrupa ülkeleri arasındaki sınır denetimlerini kaldıran antlaşma'], ['G20', 'büyük ekonomilerin 1999\'da oluşturduğu topluluk']] });

  /* ═════════ Coğrafya ═════════ */
  const CO = 'Coğrafya';
  es(T, CO, 'Atmosfer ve İklim', 'Aşağıdaki iklimlerden hangisinde {}?', `
Ekvatoral iklim | her mevsim yağış düşer ve yıllık sıcaklık farkı çok azdır
Savan iklimi | yazlar yağışlı, kışlar kurak geçer ve uzun boylu otlar yetişir
Muson iklimi | yağışlar yazın denizden, kuraklık kışın karadan esen mevsimlik rüzgârlara bağlıdır
Çöl iklimi | yağış çok az, günlük sıcaklık farkı çok fazladır
Akdeniz iklimi | yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır
Ilıman okyanusal iklim | yazlar serin, kışlar ılık, her mevsim yağışlıdır
Tundra iklimi | en sıcak ayda bile ortalama sıcaklık 10 °C'yi geçmez ve yosunlarla likenler yetişir`, { ac: '{a}: {i}' });
  es(T, CO, 'Atmosfer ve İklim', '{} doğal bitki örtüsü aşağıdakilerden hangisidir?', `
Maki | Yazları sıcak ve kurak, kışları ılık ve yağışlı olan Akdeniz ikliminin
Tayga [iğne yapraklı orman] | Kışları çok soğuk ve uzun geçen sert karasal iklimin
Bozkır | İlkbaharı yağışlı, yazı kurak olan yarı kurak karasal iklimin
Yağmur ormanı | Her mevsim sıcak ve yağışlı olan ekvatoral iklimin
Savan | 10°-20° enlemleri çevresinde görülen, yazı yağışlı, kışı kurak sıcak iklimin
Yosun ve liken | Yazı çok kısa ve serin geçen tundra ikliminin`, { ac: '{i} bitki örtüsü: {a}', n: '{i} bitki örtüsü', yok: [['Tayga', 'Bozkır']] });
  es(T, CO, 'Atmosfer ve İklim', 'Türkiye\'de {} yönünden esen rüzgâr aşağıdakilerden hangisidir?', `
Yıldız | kuzey
Poyraz | kuzeydoğu
Karayel | kuzeybatı
Kıble | güney
Lodos | güneybatı
Keşişleme | güneydoğu`, { ac: '{a}, {i} yönünden eser' });

  kat(T, CO, 'İç ve Dış Kuvvetler', 'Aşağıdaki yer şekillerinden hangisi {} oluşur?', `
rüzgâr aşındırmasıyla: mantar kaya; şahit kaya; tafoni
rüzgâr biriktirmesiyle: barkan
akarsu aşındırmasıyla: çentik vadi; dev kazanı; kırgıbayır
akarsu biriktirmesiyle: delta; birikinti konisi; ırmak adası
buzul aşındırmasıyla: sirk; hörgüç kaya; tekne vadi
karstik aşınmayla: lapya; dolin; obruk; polye
karstik birikimle: traverten; sarkıt; dikit
dalga aşındırmasıyla: falez
dalga ve akıntı biriktirmesiyle: tombolo; kıyı kordonu; lagün
yanardağ etkinliğiyle: kaldera; maar; krater`);
  es(T, CO, 'İç ve Dış Kuvvetler', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Epirojenez | Kıtaların geniş alanlar hâlinde yavaş yavaş alçalıp yükselmesi
Orojenez | Tortul tabakaların yan basınçlarla sıkışıp dağ sıralarını oluşturması
Antiklinal | Kıvrımlı yapıda yukarı doğru kubbeleşen bölüm
Senklinal | Kıvrımlı yapıda aşağı doğru çukurlaşan bölüm
Horst | Kırıklı yapıda çevresine göre yüksekte kalan blok
Graben | Kırıklı yapıda çevresine göre alçakta kalan çöküntü alanı
Transgresyon | Denizin karaya doğru ilerlemesi
Regresyon | Denizin çekilmesiyle kara alanının genişlemesi`);

  es(T, CO, 'Harita Bilgisi', 'Haritalarda {} birleştiren eğriler aşağıdakilerden hangisidir?', `
İzohips | aynı yükseltideki noktaları
İzobat | aynı derinlikteki noktaları
İzoterm | aynı sıcaklıktaki noktaları
İzobar | aynı basınçtaki noktaları
İzohyet | aynı miktarda yağış alan noktaları`, { ac: '{a}, {i} birleştirir' });
  es(T, CO, 'Harita Bilgisi', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Kroki | Bir yerin kuş bakışı görünüşünün ölçeksiz, kabataslak çizimi
Plan | Dar bir alanı çok büyük ölçekle, ayrıntılı gösteren çizim
Profil | Yer şekillerinin yandan görünüşünü veren çizim
Projeksiyon | Yerin küre biçimindeki yüzeyini düzleme aktarma yöntemi
Lejant | Haritada kullanılan özel işaretlerin anlamını gösteren bölüm
Ölçek | Haritadaki uzunluğun gerçek uzunluğa oranı`);

  kat(T, CO, 'Dünya\'nın Şekli ve Hareketleri', 'Aşağıdakilerden hangisi {}?', `
Dünya'nın günlük hareketinin sonucudur: Gece ile gündüzün birbirini izlemesi; Aynı anda farklı boylamlarda yerel saatlerin farklı olması; Sürekli rüzgârların yönünün sapması; Gün içinde sıcaklığın değişmesi
Dünya'nın yıllık hareketi ve eksen eğikliğinin sonucudur: Mevsimlerin oluşması; Gece ile gündüz sürelerinin yıl içinde değişmesi; Güneş'in doğuş ve batış saatlerinin yıl boyunca değişmesi
Dünya'nın küreye benzeyen şeklinin sonucudur: Ekvator'dan kutuplara gidildikçe sıcaklığın genel olarak azalması; Paralel çevrelerinin kutuplara doğru kısalması; Ay tutulmasında Ay'a düşen gölgenin kenarının yuvarlak olması`);
  es(T, CO, 'Dünya\'nın Şekli ve Hareketleri', '{} tarih aşağıdakilerden hangisidir?', `
21 Mart | Kuzey Yarım Küre'de ilkbaharın başladığı, gece ile gündüzün eşit olduğu
21 Haziran | Kuzey Yarım Küre'de en uzun gündüzün yaşandığı
23 Eylül | Kuzey Yarım Küre'de sonbaharın başladığı, gece ile gündüzün eşit olduğu
21 Aralık | Kuzey Yarım Küre'de en uzun gecenin yaşandığı`, { ek: [['3 Ocak', 'Dünya\'nın Güneş\'e en yakın olduğu günler'], ['4 Temmuz', 'Dünya\'nın Güneş\'e en uzak olduğu günler']] });

  kat(T, CO, 'Türkiye\'nin Yer Şekilleri', 'Aşağıdaki akarsulardan hangisi {} dökülür?', `
Karadeniz'e: Kızılırmak; Yeşilırmak; Sakarya; Çoruh
Ege Denizi'ne: Gediz; Bakırçay; Büyük Menderes; Meriç
Akdeniz'e: Seyhan; Ceyhan; Göksu; Asi
Basra Körfezi'ne: Fırat; Dicle
Hazar Denizi'ne: Kura; Aras`);
  kat(T, CO, 'Türkiye\'nin Yer Şekilleri', 'Aşağıdaki göllerden hangisi {}?', `
tektonik bir göldür: Tuz Gölü; Sapanca Gölü; İznik Gölü
volkanik set gölüdür: Erçek Gölü; Nazik Gölü
krater ya da kaldera gölüdür: Nemrut Gölü
heyelan set gölüdür: Tortum Gölü; Sera Gölü
alüvyal set gölüdür: Mogan Gölü; Eymir Gölü
kıyı set gölüdür: Büyükçekmece Gölü; Küçükçekmece Gölü`);
  kat(T, CO, 'Türkiye\'nin Yer Şekilleri', 'Aşağıdaki dağlardan hangisi {} oluşmuştur?', `
yanardağ etkinliğiyle: Erciyes Dağı; Ağrı Dağı; Süphan Dağı; Hasan Dağı
kırılmayla (horst): Bozdağlar; Aydın Dağları; Kaz Dağı
kıvrılmayla: Toros Dağları; Küre Dağları; Canik Dağları`);

  es(T, CO, 'Su, Toprak ve Bitki', '{} toprak türü aşağıdakilerden hangisidir?', `
Laterit | Sıcak ve çok yağışlı ekvatoral bölgelerde görülen, demir oksitten dolayı kızıl renkli
Çernezyom | Sert karasal iklimin çayır alanlarında görülen, humusça zengin kara
Terra rossa | Akdeniz ikliminde kireç taşı üzerinde oluşan kırmızı renkli
Podzol | Soğuk ve nemli iğne yapraklı orman alanlarında görülen, yıkanmış ve verimsiz
Alüvyal | Akarsuların taşıyıp biriktirdiği, verimli
Lös | Rüzgârların taşıyıp biriktirdiği`);
  es(T, CO, 'Su, Toprak ve Bitki', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Akım (debi) | Akarsuyun bir noktasından bir saniyede geçen su miktarı
Rejim | Akarsuyun akımında yıl boyunca görülen değişme
Havza | Akarsuyun kollarıyla birlikte sularını topladığı alan
Karstik (voklüz) kaynak | Kireç taşı alanlarında yer altı boşluklarından çıkan kaynak
Gayzer | Belirli aralıklarla sıcak su ve buhar fışkırtan kaynak
Artezyen | İki geçirimsiz tabaka arasındaki basınçlı suyun açılan kuyudan kendiliğinden çıkması`);

  es(T, CO, 'Nüfus', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Aritmetik nüfus yoğunluğu | Toplam nüfusun ülkenin yüz ölçümüne bölünmesiyle bulunan değer
Tarımsal nüfus yoğunluğu | Tarımla geçinen nüfusun tarım alanına bölünmesiyle bulunan değer
Fizyolojik nüfus yoğunluğu | Toplam nüfusun tarım alanına bölünmesiyle bulunan değer
Doğal nüfus artışı | Doğumlarla ölümler arasındaki fark
Gerçek nüfus artışı | Doğal artışın yanında göçlerin de hesaba katıldığı artış`);
  es(T, CO, 'Göç', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Beyin göçü | İyi eğitimli kişilerin başka ülkelere yerleşmesi
Mübadele | İki ülkenin anlaşarak nüfuslarını karşılıklı değiştirmesi
Mevsimlik göç | Tarım ya da turizmde çalışmak için yılın belli zamanında yapılan göç
Zorunlu göç | Savaş, afet ya da baskı yüzünden kişinin isteği dışında yapılan göç
Transit göç | Asıl hedef ülkeye ulaşmak için başka bir ülkede geçici olarak bulunma`);
  es(T, CO, 'Yerleşme', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Yayla | Hayvan otlatmak ve serinlemek için yazın çıkılan yüksek yerleşme
Mezra | Tarım amacıyla kurulan, birkaç evden oluşabilen köy altı yerleşmesi
Kom | Doğu Anadolu'da hayvancılık için kurulan, ağıl ve evlerden oluşan köy altı yerleşmesi
Dalyan | Balık avlamak ve üretmek için kıyılarda kurulan yerleşme
Oba | Göçebelerin çadırlarından oluşan geçici yerleşme`);
  kat(T, CO, 'Yerleşme', 'Aşağıdakilerden hangisi yerleşmeyi etkileyen {} etkenlerden biridir?', `
doğal: Su kaynakları; İklim; Yer şekilleri; Toprak verimi`, { ek: ['Sanayi', 'Ulaşım', 'Turizm', 'Ticaret', 'Madencilik', 'Eğitim kurumları'].map(x => [x, 'beşerî etken']), max: 2 });

  kat(T, CO, 'Ekonomik Faaliyetler', 'Aşağıdakilerden hangisi {} ekonomik faaliyettir?', `
birincil: Tarım; Balıkçılık; Ormancılık; Madencilik
ikincil: Otomobil üretimi; İnşaat; Dokuma sanayisi
üçüncül: Ulaşım; Perakende satış; Otelcilik; Bankacılık
dördüncül: Yazılım geliştirme; Bilimsel araştırma; Veri analizi`);
  kat(T, CO, 'Doğal Afetler', 'Aşağıdaki afetlerden hangisi {} kökenlidir?', `
jeolojik (yer): Deprem; Volkanik patlama; Heyelan
meteorolojik (hava): Hortum; Dolu; Kasırga; Yıldırım
biyolojik: Salgın hastalık; Çekirge istilası; Böcek istilası`);
  es(T, CO, 'Bölgeler ve Ülkeler', '{} bölge türü aşağıdakilerden hangisidir?', `
Fiziki bölge | İklim, yer şekli ya da toprak gibi doğal özelliklere göre belirlenen
Beşerî bölge | Nüfus, din ya da dil gibi insan özelliklerine göre belirlenen
İşlevsel bölge | Bir merkezin sunduğu hizmetin ulaştığı alana göre belirlenen
Siyasi bölge | Devletlerin kurduğu birlik ve ittifaklara göre belirlenen
Planlama bölgesi | Kalkınma ve yatırım amacıyla oluşturulan`, { ek: [['İklim bölgesi', 'fiziki bölgelerin bir türü']], yok: [['Siyasi bölge', 'Beşerî bölge'], ['Planlama bölgesi', 'İşlevsel bölge'], ['Fiziki bölge', 'İklim bölgesi']] });
  es(T, CO, 'Doğa ve İnsan', 'Coğrafyanın alt dallarından hangisi {} inceler?', `
Jeomorfoloji | yer şekillerini
Klimatoloji | iklimleri
Hidrografya | akarsu, göl, deniz ve yer altı sularını
Biyocoğrafya | bitki ve hayvanların dağılışını
Toprak coğrafyası | toprakların oluşumunu ve dağılışını
Kartografya | harita yapımını
Nüfus coğrafyası | nüfusun dağılışını ve özelliklerini`, { ac: '{a}, {i} inceler' });
  es(T, CO, 'Coğrafi Konum', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Enlem | Bir noktanın Ekvator'a açı cinsinden uzaklığı
Boylam | Bir noktanın başlangıç meridyenine açı cinsinden uzaklığı
Mutlak konum | Bir yerin paralel ve meridyenlere göre konumu
Göreceli (özel) konum | Bir yerin denizlere, komşularına ve yer şekillerine göre konumu
Dönence | Güneş ışınlarının yılda bir kez dik geldiği 23° 27' paralelleri`);

  es(Y, CO, 'Çevre ve Toplum', 'Aşağıdaki uluslararası belgelerden hangisi {}?', `
Ramsar Sözleşmesi | sulak alanların korunmasını amaçlar
CITES Sözleşmesi | nesli tehlikede olan türlerin uluslararası ticaretini düzenler
Montreal Protokolü | ozon tabakasını incelten maddeleri sınırlandırır
Kyoto Protokolü | gelişmiş ülkelerin sera gazı salımını azaltmasını öngörür
Barselona Sözleşmesi | Akdeniz'in kirlenmeye karşı korunmasını amaçlar
Bern Sözleşmesi | Avrupa'nın yaban hayatını ve yaşama ortamlarını korumayı amaçlar`);
  es(Y, CO, 'Türkiye Ekonomisi', '{} çıkarılan yer altı kaynağı aşağıdakilerden hangisidir?', `
Taş kömürü | Zonguldak çevresinde
Demir | Sivas'ın Divriği ilçesinde
Bakır | Artvin'in Murgul ilçesinde
Fosfat | Mardin'in Mazıdağı ilçesinde
Petrol | Batman çevresinde
Lüle taşı | Eskişehir'de, süs eşyası yapımında kullanılmak üzere`, { ac: '{a}: {i} çıkarılır' });
  es(Y, CO, 'Ekosistemler', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Biyosfer | Canlıların yaşadığı hava, su ve toprak katmanlarının tümü
Biyom | Benzer iklim ve canlı topluluklarına sahip geniş alan
Endemik tür | Yalnız belirli bir bölgede yaşayan tür
Relikt tür | Eski iklim koşullarından günümüze kalan tür
Kozmopolit tür | Yeryüzünde çok geniş alanlara yayılmış tür`);

  es(Y, CO, 'Bölgeler ve Ülkeler', 'Aşağıdaki uluslararası kuruluşlardan hangisi {}?', `
OPEC | petrol ihraç eden ülkelerin kurduğu örgüttür
ASEAN | Güneydoğu Asya ülkelerinin kurduğu birliktir
KEİ | merkezi İstanbul'da bulunan, Karadeniz çevresindeki ülkelerin ekonomik iş birliği örgütüdür
UNESCO | Birleşmiş Milletlerin eğitim, bilim ve kültür alanında çalışan kuruluşudur
UNICEF | Birleşmiş Milletlerin çocukların sağlığı ve eğitimi için çalışan kuruluşudur
FAO | Birleşmiş Milletlerin gıda ve tarım alanında çalışan kuruluşudur
NATO | üyelerinin ortak savunmasını amaçlayan askerî ittifaktır
IMF | üye ülkelerin para istikrarını destekleyen ve onlara borç veren kuruluştur`);

  /* ═════════ Felsefe ═════════ */
  const FE = 'Felsefe';
  es(T, FE, 'Felsefeyi Tanıma', '"{}" sorusu felsefenin hangi alanına aittir?', `
Varlık felsefesi (ontoloji) | Evrenin ana maddesi nedir?
Bilgi felsefesi (epistemoloji) | Kesin bilgiye ulaşmak mümkün müdür?
Ahlak felsefesi (etik) | İyi bir eylemin ölçütü nedir?
Sanat felsefesi (estetik) | Güzelliğin ortak bir ölçütü var mıdır?
Siyaset felsefesi | İktidar meşruluğunu nereden alır?
Bilim felsefesi | Bilimsel kuramlar doğrulanabilir mi, yoksa yalnızca yanlışlanabilir mi?
Din felsefesi | Tanrı'nın varlığı akılla kanıtlanabilir mi?`, { ac: '"{i}" sorusu {a} alanına girer', n: 'sorduğu soru: {i}' });
  es(T, FE, 'Felsefeyi Tanıma', 'Felsefi düşüncenin özelliklerinden hangisi "{}" anlamına gelir?', `
Eleştirel olma | söylenenleri hemen kabul etmeyip sorgulama
Yığılımlı olma | önceki görüşler silinmeden yenilerinin eklenerek birikmesi
Tutarlı olma | düşüncelerin kendi içinde çelişmemesi
Evrensel olma | yalnız bir kişiyi ya da toplumu değil bütün insanlığı ilgilendirmesi
Sistemli olma | düşüncelerin bir düzen ve bütünlük içinde ortaya konması`, { ac: '{a}: {i}', n: '{i}' });
  es(T, FE, 'Bilgi Felsefesi', 'Aşağıdaki görüşlerden hangisine göre {}?', `
Rasyonalizm [akılcılık] | doğru bilginin kaynağı akıldır
Empirizm [deneycilik] | bütün bilgilerimiz deneyden gelir, insan zihni doğuştan boş bir levhadır
Kritisizm [eleştiricilik] | bilgi, deneyden gelen malzemenin aklın kalıplarıyla işlenmesiyle oluşur
Entüisyonizm [sezgicilik] | gerçeğin bilgisine akılla değil sezgiyle ulaşılır
Pozitivizm [olguculuk] | geçerli bilgi yalnız olgulara dayanan bilimsel bilgidir
Pragmatizm [faydacılık] | bir bilginin doğruluğu sağladığı yararla ölçülür
Septisizm [şüphecilik] | kesin ve doğru bilgiye ulaşmak mümkün değildir`);
  es(T, FE, 'Bilgi Felsefesi', '{} filozof aşağıdakilerden hangisidir?', `
René Descartes | "Düşünüyorum, öyleyse varım." diyen
John Locke | İnsan zihnini doğuştan boş bir levhaya (tabula rasa) benzeten
Immanuel Kant | "Algısız kavramlar boş, kavramsız algılar kördür." görüşünü savunan
Henri Bergson | Gerçeğin ancak sezgiyle kavranabileceğini savunan
Auguste Comte | "Üç hâl yasası"nı öne süren, pozitivizmin kurucusu
Protagoras | "İnsan her şeyin ölçüsüdür." diyen
Sokrates | "Bildiğim tek şey, hiçbir şey bilmediğimdir." diyen`);
  es(T, FE, 'Varlık Felsefesi', 'Aşağıdaki filozoflardan hangisine göre {}?', `
Thales | varlığın ana maddesi (arkhe) sudur
Herakleitos | varlığın temeli ateştir ve her şey sürekli değişir
Demokritos | varlık bölünemeyen atomlardan oluşur
Empedokles | varlık, sevgi ve nefretin birleştirip ayırdığı su, hava, toprak ve ateşten oluşur
Platon | gerçek varlıklar idealardır, duyularla algılanan dünya onların gölgesidir
Aristoteles | varlık, madde ile formun birleşmesinden oluşur
Parmenides | varlık birdir, değişmez; değişim bir yanılsamadır`);
  es(T, FE, 'Varlık Felsefesi', 'Aşağıdaki görüşlerden hangisi {}?', `
Materyalizm | varlığın temelinin madde olduğunu savunur
İdealizm | varlığın temelinin madde değil, düşünce olduğunu savunur
Düalizm | varlığın madde ve ruh olmak üzere iki ayrı temeli olduğunu savunur
Nihilizm | hiçbir şeyin gerçekten var olmadığını savunur
Fenomenoloji | varlığın, bilince görünen öz olduğunu savunur`);
  es(T, FE, 'Ahlak Felsefesi', 'Aşağıdaki görüşlerden hangisine göre {}?', `
Hedonizm [hazcılık] | iyi eylem, haz veren eylemdir
Ödev ahlakı | bir eylemi ahlaklı kılan, sonucu değil ardındaki iyi niyettir
Utilitarizm [ahlakta faydacılık] | iyi eylem, en çok sayıda insana en çok mutluluğu sağlayandır
Egoizm [bencillik] | insan her zaman kendi çıkarını gözetir, iyi olan da budur
Determinizm | insanın eylemleri nedenlerce belirlenmiştir, özgür değildir
Fatalizm [kadercilik] | insanın bütün eylemleri önceden yazılmıştır, değiştirilemez`);
  es(T, FE, 'Ahlak Felsefesi', '{} filozof aşağıdakilerden hangisidir?', `
Epikuros | Mutluluğu acıdan uzak durmakta ve ruh dinginliğinde bulan
Immanuel Kant | "Öyle davran ki eyleminin ilkesi herkes için geçerli bir yasa olabilsin." diyen
Jeremy Bentham | "En çok sayıda insanın en büyük mutluluğu" ilkesini savunan
Jean-Paul Sartre | "Varoluş özden önce gelir." diyen
Friedrich Nietzsche | "Üstinsan" kavramıyla geleneksel ahlakı eleştiren
Aristoteles | Erdemi iki aşırı uç arasındaki "orta yol"da bulan`);
  es(T, FE, 'Sanat Felsefesi', 'Aşağıdaki görüşlerden hangisi {}?', `
Taklit kuramı | sanatı, doğadaki varlıkların yansıtılması (mimesis) olarak görür
Yaratma kuramı | sanatı, sanatçının hayal gücüyle yeni bir şey ortaya koyması olarak görür
Oyun kuramı | sanatı, insanın hiçbir çıkar gözetmeden özgürce yaptığı bir etkinlik olarak görür`, { ek: [['Haz kuramı', 'ahlak felsefesine ait'], ['Ödev kuramı', 'ahlak felsefesine ait'], ['Toplum sözleşmesi kuramı', 'siyaset felsefesine ait']] });
  es(T, FE, 'Din Felsefesi', 'Aşağıdaki görüşlerden hangisi {}?', `
Teizm | evreni yaratan ve yarattıklarıyla ilişkisini sürdüren bir Tanrı'nın varlığını kabul eder
Deizm | Tanrı'nın evreni yarattığını ama sonra ona karışmadığını savunur
Panteizm | Tanrı ile evrenin bir ve aynı olduğunu savunur
Ateizm | Tanrı'nın varlığını reddeder
Agnostisizm | Tanrı'nın var olup olmadığının bilinemeyeceğini savunur
Politeizm | birden çok tanrının varlığını kabul eder`);
  es(T, FE, 'Siyaset Felsefesi', '{} düşünür aşağıdakilerden hangisidir?', `
Thomas Hobbes | "İnsan insanın kurdudur." diyen, mutlak yetkili bir egemeni savunan
Jean-Jacques Rousseau | "Toplum Sözleşmesi" adlı eserinde genel irade kavramını savunan
Farabi | "Erdemli Şehir" (el-Medinetü'l-Fazıla) adlı eserinde ideal toplumu anlatan
Platon | "Devlet" adlı eserinde filozofların yönettiği bir toplum tasarlayan
Thomas More | "Ütopya" adlı eserinde eşitlikçi bir ada toplumu tasarlayan
Montesquieu | "Kanunların Ruhu Üzerine" adlı eserinde kuvvetler ayrılığını savunan
Tommaso Campanella | "Güneş Ülkesi" adlı eserinde ideal bir toplum tasarlayan`);
  es(T, FE, 'Bilim Felsefesi', '{} düşünür aşağıdakilerden hangisidir?', `
Karl Popper | Bilimsel olmanın ölçütünü yanlışlanabilirlik olarak gören
Thomas Kuhn | Bilimin "paradigma" değişimleri ve bilimsel devrimlerle ilerlediğini savunan
Hans Reichenbach | Bilimi bitmiş bir ürün olarak ele alan ve doğrulanabilirliği savunan
Francis Bacon | Bilimde tümevarım yöntemini savunan, "Bilgi güçtür." sözüyle tanınan`, { ek: [['Epikuros', 'ahlak felsefesinde hazcılığın temsilcisi'], ['Protagoras', '"İnsan her şeyin ölçüsüdür." diyen sofist'], ['Sokrates', 'soru-cevap yöntemiyle tanınan filozof']] });
  es(T, FE, 'Mantık', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Tümdengelim | Genel bir yargıdan özel bir sonuca varan akıl yürütme
Tümevarım | Tek tek örneklerden genel bir yargıya varan akıl yürütme
Analoji [benzeşim] | İki şey arasındaki benzerlikten yola çıkarak sonuca varan akıl yürütme
Önerme | Doğru ya da yanlış bir yargı bildiren cümle
Argüman | Öncüllerden ve bu öncüllere dayanan bir sonuçtan oluşan yargılar grubu`);

  es(Y, FE, 'Klasik Mantık', '"{}" ifadesi aklın hangi ilkesini anlatır?', `
Özdeşlik ilkesi | Bir şey ne ise odur.
Çelişmezlik ilkesi | Bir şey aynı anda hem A hem de A olmayan olamaz.
Üçüncü hâlin olanaksızlığı ilkesi | Bir şey ya A'dır ya da A değildir, başka bir durum yoktur.
Yeter-sebep ilkesi | Hiçbir şey nedensiz değildir.`, { ek: [['Tümevarım ilkesi', 'akıl ilkesi değil, akıl yürütme yolu'], ['Yanlışlanabilirlik ilkesi', 'akıl ilkesi değil, Popper\'ın bilim ölçütü']] });
  es(Y, FE, 'Öğrenme, Bellek, Düşünme', '{} aşağıdakilerden hangisidir?', `
Klasik koşullanma | Pavlov'un köpeklerle yaptığı deneylerde ortaya koyduğu, nötr bir uyarıcının tepki doğurmaya başladığı öğrenme
Edimsel koşullanma | Skinner'ın incelediği, davranışın ödül ya da cezayla biçimlendiği öğrenme
İçgörüsel öğrenme | Köhler'in maymunlarda gözlediği, çözümün birden kavrandığı öğrenme
Model alarak öğrenme | Bandura'nın incelediği, başkalarının gözlenmesiyle gerçekleşen öğrenme
Alışma | Sürekli yinelenen uyarıcıya verilen tepkinin zamanla azalması`);
  es(Y, FE, 'Ruh Sağlığı', '{} savunma mekanizması aşağıdakilerden hangisidir?', `
Bastırma | Rahatsız eden bir anıyı bilinçaltına itme biçimindeki
Yansıtma | Kendi kusurunu ya da isteğini başkasında görme biçimindeki
Mantığa bürüme | Başarısızlığa akla uygun görünen bahaneler bulma biçimindeki
Yüceltme | Onaylanmayan bir dürtüyü sanat ya da spor gibi beğenilen bir etkinliğe çevirme biçimindeki
Ödünleme | Bir alandaki eksikliği başka bir alandaki başarıyla kapatma biçimindeki
Yön değiştirme | Öfkeyi asıl kaynağı yerine daha güçsüz birine yöneltme biçimindeki
Gerileme | Zorlanınca önceki bir gelişim döneminin davranışlarına dönme biçimindeki
Özdeşim kurma | Kendini hayran olunan birinin yerine koyma biçimindeki`);
  es(Y, FE, 'Birey ve Toplum', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Toplumsal statü | Kişinin toplum içindeki yeri, konumu
Toplumsal rol | Kişinin konumu gereği kendisinden beklenen davranışlar
Toplumsal norm | Toplumun uyulmasını beklediği, yaptırımı olan kurallar
Toplumsallaşma | Kişinin toplumun değerlerini öğrenerek ona uyum sağlaması
Toplumsal değer | Toplumun neyin iyi ve istenir olduğuna ilişkin ortak ölçütleri
Toplumsal sapma | Kişinin toplumca benimsenen kurallara aykırı davranması`);
  es(Y, FE, 'Kültür ve Toplumsal Değişme', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Alt kültür | Genel kültürün içinde bir grubun kendine özgü yaşam biçimi
Kültürleşme | Farklı toplumların etkileşimiyle kültürlerin karşılıklı değişmesi
Kültürleme | Toplumun kendi kültürünü bireylerine aktarması
Asimilasyon | Bir kültürün baskın kültür içinde eriyip kendi özelliklerini yitirmesi
Kültür şoku | Yabancı bir kültüre giren kişinin uyum sağlamakta zorlanması
Kültürel gecikme | Maddi kültürdeki değişmeye manevi kültürün ayak uyduramaması`);

  /* ═════════ Din Kültürü ═════════ */
  const DK = 'Din Kültürü';
  es(T, DK, 'Bilgi ve İnanç', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Tevhit | Allah'ın bir ve tek olduğuna inanma
Şirk | Allah'a ortak koşma
Taklidî iman | Araştırmadan, çevreden görülüp öğrenilerek benimsenen iman
Tahkikî iman | Araştırıp düşünerek, delile dayanarak ulaşılan iman
Vahiy | Allah'ın emir ve mesajlarını peygamberlerine bildirmesi
Tasdik | Bir şeyin doğruluğunu kalpten kabul etme`);
  es(T, DK, 'Din ve İslam', '{} indirilen kutsal kitap aşağıdakilerden hangisidir?', `
Tevrat | Hz. Musa'ya
Zebur | Hz. Davud'a
İncil | Hz. İsa'ya
Kur'an-ı Kerim | Hz. Muhammed'e`, { ek: [['Suhuf', 'bazı peygamberlere gönderilen sayfalar']], ac: '{a}, {i} indirilmiştir', n: '{i} indirilmiştir' });
  es(T, DK, 'Din ve İslam', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Sure | Kur'an-ı Kerim'in ayetlerden oluşan 114 bölümünden her biri
Cüz | Kur'an-ı Kerim'in yirmişer sayfalık otuz bölümünden her biri
Mushaf | Kur'an-ı Kerim'in iki kapak arasında toplanmış, kitap hâlindeki biçimi
Hafız | Kur'an-ı Kerim'in tamamını ezberleyen kişi
Meal | Kur'an-ı Kerim'in anlamının başka bir dile aktarılması
Tefsir | Kur'an-ı Kerim'in ayetlerini ayrıntılı biçimde açıklama ve yorumlama`);
  es(T, DK, 'İslam ve İbadet', '{} davranış aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Farz | Dinin yapılmasını kesin olarak istediği
Haram | Dinin yapılmasını kesin olarak yasakladığı
Mübah | Yapılması ya da yapılmaması kişinin isteğine bırakılan
Mekruh | Haram kadar kesin yasaklanmamakla birlikte yapılması hoş görülmeyen
Sünnet | Farz ve vacip olmadığı hâlde Hz. Muhammed'in yaptığı ve öğütlediği`);
  kat(T, DK, 'İslam ve İbadet', 'Aşağıdaki ibadetlerden hangisi {} yapılır?', `
yalnız bedenle: Namaz; Oruç
yalnız malla: Zekât; Fitre
hem bedenle hem malla: Hac; Umre`);
  es(T, DK, 'İslam ve İbadet', 'Hac ibadetinde {} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
İhram | niyet edip bazı davranışlardan uzak durmaya başlama
Tavaf | Kâbe'nin çevresinde yedi kez dönme
Sa'y | Safa ile Merve tepeleri arasında yedi kez gidip gelme
Vakfe | Arafat'ta belirli bir süre bulunma
Telbiye | "Lebbeyk Allahümme lebbeyk" sözleriyle başlayan duayı okuma`);
  es(T, DK, 'Gençlik ve Değerler', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Adalet | Herkese hakkını verme ve ölçülü davranma
İffet | İstek ve arzularını ahlak ölçüleri içinde tutma
Hikmet | Bilgiyle doğruyu yanlıştan ayırıp yerinde davranma
Cömertlik | Elindekini gönül hoşluğuyla başkalarıyla paylaşma
İsraf | Eldekini gereksiz yere ve ölçüsüzce harcama
Emanet | Korunması için birine güvenilerek bırakılan şey`);
  es(T, DK, 'Hz. Muhammed', '{} aşağıdakilerden hangisiyle adlandırılır?', `
Hicret | Hz. Muhammed ve Müslümanların 622'de Mekke'den Medine'ye göç etmesi
Hilfü'l-Fudûl | Hz. Muhammed'in gençliğinde katıldığı, haksızlığa uğrayanları koruyan topluluk
Medine Sözleşmesi | Medine'de yaşayan toplulukların bir arada yaşama kurallarını belirleyen belge
Hudeybiye Antlaşması | Mekkelilerin, Müslümanların varlığını resmen tanıdığı 628 tarihli belge
Veda Hutbesi | Hz. Muhammed'in 632'deki haccında yaptığı, insan haklarına yer veren konuşma
Akabe Biatları | Medinelilerin hicretten önce Mekke yakınında Hz. Muhammed'e bağlılık sözü vermesi`);
  es(T, DK, 'Allah İnsan İlişkisi', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Tevekkül | Üzerine düşeni yaptıktan sonra sonucu Allah'a bırakma
Tövbe | Yaptığı yanlıştan pişman olup Allah'tan bağışlanma dileme
Dua | İstek ve dileklerini Allah'a yönelerek dile getirme
Şükür | Sahip olduğu nimetler için Allah'a minnet duyma
Sabır | Güçlükler karşısında dayanma, isyana düşmeme
İhlas | Yalnız Allah'ın hoşnutluğunu gözeterek, gösterişten uzak davranma`);
  es(Y, DK, 'Dünya ve Ahiret', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Kıyamet | Evrenin düzeninin bozulup dünya hayatının son bulması
Berzah | Ölümle yeniden diriliş arasındaki dönem
Ba's | Ölümden sonra yeniden dirilme
Haşir | Diriltilen insanların hesap için bir araya toplanması
Mizan | Ahirette insanların yaptıklarının tartılması
Amel defteri | İnsanın dünyada yaptıklarının yazıldığı ve ahirette kendisine verileceği bildirilen kayıt`);
  es(Y, DK, 'Kur\'an\'a Göre Hz. Muhammed', 'Peygamberlerin {} sıfatı aşağıdakilerden hangisidir?', `
Sıdk | özünün ve sözünün doğru olmasını anlatan
Emanet | her bakımdan güvenilir olmasını anlatan
Fetanet | akıllı, zeki ve anlayışlı olmasını anlatan
İsmet | günah işlemekten korunmuş olmasını anlatan
Tebliğ | aldığı vahyi insanlara eksiksiz iletmesini anlatan`);
  es(Y, DK, 'İnançla İlgili Meseleler', 'Aşağıdaki yaklaşımlardan hangisi {}?', `
Deizm | Tanrı'nın evreni yarattığını kabul eder ama vahyi ve peygamberliği reddeder
Ateizm | Tanrı'nın var olmadığını savunur
Agnostisizm | Tanrı'nın varlığının ya da yokluğunun bilinemeyeceğini savunur
Politeizm | birden çok tanrıya inanır
Reenkarnasyon inancı | ruhun ölümden sonra başka bir bedende yeniden dünyaya geldiğini ileri sürer`);
  es(Y, DK, 'Yahudilik ve Hristiyanlık', '{} aşağıdakilerden hangisidir?', `
Sinagog | Yahudilerin ibadet yeri
Kilise | Hristiyanların ibadet yeri`, { ek: [['Cami', 'Müslümanların ibadet yeri'], ['Pagoda', 'Budistlerin tapınağı'], ['Ateşgede', 'Zerdüştlerin ibadet yeri']] });
  es(Y, DK, 'Yahudilik ve Hristiyanlık', '{} aşağıdakilerden hangisidir?', `
Haham | Yahudilikteki din adamı
Papa | Katolik Kilisesi'nin başındaki din adamı`, { ek: [['İmam', 'camide namaz kıldıran görevli'], ['Rahip', 'Hristiyanlıktaki din adamı'], ['Patrik', 'Ortodoks kiliselerinin başındaki din adamı']] });
  es(Y, DK, 'Yahudilik ve Hristiyanlık', '{} aşağıdakilerden hangisidir?', `
Şabat | Yahudilerin her hafta çalışmayıp ibadete ayırdığı kutsal gün
Hamursuz Bayramı | Yahudilerin Mısır'daki kölelikten kurtuluşunu andığı bayram
Paskalya | Hz. İsa'nın dirildiği inancıyla kutlanan Hristiyan bayramı
Noel | Hz. İsa'nın doğumunu kutlayan Hristiyan bayramı`, { ek: [['Ramazan Bayramı', 'Ramazan ayının ardından kutlanan İslam bayramı']] });
  es(Y, DK, 'Yahudilik ve Hristiyanlık', '{} aşağıdakilerden hangisidir?', `
Vaftiz | Hristiyanlığa girişi simgeleyen, suyla yapılan tören
Evharistiya | Hz. İsa'nın son akşam yemeğini ekmek ve şarapla anan Hristiyan ayini`, { ek: [['Günah çıkarma', 'günahların bir din adamına itiraf edilmesi'], ['Bar Mitzva', 'Yahudi erkek çocuğun dinî sorumluluk yaşına girme töreni'], ['Nikâh', 'evlenme töreni']] });
  kat(Y, DK, 'İslam Düşüncesinde Yorumlar', 'Aşağıdakilerden hangisi İslam düşüncesindeki {} yorumlardan biridir?', `
itikadi (inançla ilgili): Maturidilik; Eşarilik
fıkhi (ibadet ve günlük yaşamla ilgili): Hanefilik; Şafiilik; Malikilik; Hanbelilik
tasavvufi: Yesevilik; Mevlevilik; Kadirilik`);
  es(Y, DK, 'Anadolu\'da İslam', 'Aşağıdaki kişilerden hangisi {}?', `
Ahmet Yesevi | hikmet adı verilen şiirleriyle Türkler arasında İslam'ın yayılmasında etkili olmuştur
Mevlana | "Mesnevi" adlı eserinde hoşgörü ve sevgiyi işlemiştir
Yunus Emre | "Risaletü'n-Nushiyye" adlı eserin ve sade Türkçeyle yazılmış ilahilerin şairidir
Hacı Bektaş Veli | Nevşehir yöresinde yaşamış ve "Makalat" adlı eseriyle tanınmıştır
Ahi Evran | esnafı ahlak ve dayanışma ilkeleriyle bir araya getiren örgütün kurucusudur
Hacı Bayram Veli | Ankara'da yaşamış, Akşemsettin'in hocası olmuştur`);

  /* ═════════ Biyoloji ═════════ */
  const BI = 'Biyoloji';
  es(T, BI, 'Hücre ve Organeller', '{} yapı aşağıdakilerden hangisidir?', `
Mitokondri | Hücrede oksijenli solunumla ATP üreten
Ribozom | Hücrede protein sentezinin gerçekleştiği
Kloroplast | Bitki hücrelerinde fotosentezin gerçekleştiği
Lizozom | Hücre içi sindirimi gerçekleştiren
Golgi aygıtı | Salgı maddelerini paketleyip hücre dışına gönderen
Granülsüz endoplazmik retikulum | Hücrede lipit sentezinin yapıldığı
Sentrozom | Hayvan hücrelerinde iğ ipliklerini oluşturan
Çekirdekçik | Hücrede ribozom alt birimlerinin yapıldığı`);
  kat(T, BI, 'Hücre ve Organeller', 'Aşağıdaki yapılardan hangisi {}?', `
bitki hücresinde bulunur ama hayvan hücresinde bulunmaz: Kloroplast; Selüloz çeper`, { ek: ['Mitokondri', 'Ribozom', 'Golgi aygıtı', 'Hücre zarı', 'Çekirdek', 'Endoplazmik retikulum'].map(x => [x, 'ikisinde de bulunur']) });
  es(T, BI, 'Canlıların Temel Bileşenleri', '{} vitamin aşağıdakilerden hangisidir?', `
A vitamini | Eksikliğinde gece körlüğü görülen
D vitamini | Eksikliğinde çocuklarda raşitizm görülen
C vitamini | Eksikliğinde skorbüt hastalığı görülen
K vitamini | Eksikliğinde kanın pıhtılaşması geciken
B₁₂ vitamini | Eksikliğinde bir tür kansızlık (pernisiyöz anemi) görülen
B₁ vitamini | Eksikliğinde beriberi hastalığı görülen`);
  es(T, BI, 'Canlıların Temel Bileşenleri', '{} karbonhidrat aşağıdakilerden hangisidir?', `
Nişasta | Bitkilerde glikozun depo edildiği
Glikojen | Hayvanlarda ve mantarlarda glikozun depo edildiği
Selüloz | Bitki hücrelerinin çeperini oluşturan
Kitin | Mantar hücresinin çeperinde ve böceklerin dış iskeletinde bulunan
Sükroz | Glikoz ile fruktozun birleşmesiyle oluşan
Laktoz | Glikoz ile galaktozun birleşmesiyle oluşan, sütte bulunan`);
  es(T, BI, 'Hücre Zarından Madde Geçişi', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Osmoz | Suyun yarı geçirgen zardan, suyun çok olduğu yerden az olduğu yere geçmesi
Basit difüzyon | Küçük moleküllerin enerji harcanmadan çok yoğun ortamdan az yoğun ortama yayılması
Kolaylaştırılmış difüzyon | Maddelerin enerji harcanmadan, taşıyıcı proteinlerle çok yoğun ortamdan az yoğun ortama geçmesi
Aktif taşıma | Küçük moleküllerin ATP harcanarak az yoğun ortamdan çok yoğun ortama taşınması
Fagositoz | Büyük katı parçacıkların yalancı ayaklarla hücreye alınması
Pinositoz | Suda çözünmüş büyük moleküllerin zarda oluşan ceple hücreye alınması
Ekzositoz | Büyük moleküllerin kesecikler içinde hücre dışına atılması`);
  es(T, BI, 'Canlıların Ortak Özellikleri', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Homeostazi | Canlının iç dengesini değişen koşullarda koruması
Adaptasyon | Canlının yaşama ve üreme şansını artıran kalıtsal özellikler
Metabolizma | Hücrede gerçekleşen yapım ve yıkım tepkimelerinin tümü
Anabolizma | Küçük moleküllerden büyük moleküllerin yapıldığı tepkimeler
Katabolizma | Büyük moleküllerin küçük moleküllere parçalandığı tepkimeler
Boşaltım | Metabolizma atıklarının vücuttan uzaklaştırılması`);
  kat(T, BI, 'Canlıların Sınıflandırılması', 'Aşağıdaki hayvanlardan hangisi {}?', `
memelidir: Yarasa; Balina; Fok; Kirpi
kuştur: Penguen; Deve kuşu
sürüngendir: Kaplumbağa; Timsah; Kertenkele
iki yaşamlıdır: Semender; Kurbağa
balıktır: Köpek balığı; Vatoz; Denizatı
omurgasızdır: Ahtapot; Denizyıldızı; Örümcek`);
  es(T, BI, 'Canlıların Sınıflandırılması', 'Aşağıdaki omurgasız gruplarından hangisi {}?', `
Süngerler | gerçek dokusu bulunmayan, vücudu gözeneklerle kaplı canlılardan oluşur
Sölenterler | yakıcı kapsülleri olan denizanası ve mercan gibi canlılardan oluşur
Yumuşakçalar | salyangoz, midye ve ahtapotu içine alır
Eklem bacaklılar | böcek, örümcek ve kabukluları içine alır
Derisi dikenliler | denizyıldızı ve denizkestanesini içine alır`);
  es(T, BI, 'Ekosistem Ekolojisi', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Popülasyon | Belirli bir alanda yaşayan aynı türden bireylerin oluşturduğu topluluk
Komünite | Belirli bir alanda yaşayan farklı popülasyonların oluşturduğu topluluk
Ekosistem | Bir alandaki canlılarla cansız çevrenin oluşturduğu bütün
Habitat | Bir türün doğal olarak yaşadığı yer
Ekolojik niş | Bir türün yaşadığı ortamdaki görevi, işlevi
Ekoton | İki farklı komünitenin kesiştiği geçiş bölgesi`);
  es(Y, BI, 'Komünite ve Popülasyon Ekolojisi', '{} ilişki aşağıdakilerden hangisidir?', `
Mutualizm | Likeni oluşturan alg ile mantar arasındaki, iki tarafın da yarar gördüğü
Kommensalizm | Köpek balığına tutunan vantuzlu balıkta olduğu gibi birinin yarar gördüğü, ötekinin etkilenmediği
Parazitlik | Bir canlının ötekinin üzerinde ya da içinde yaşayıp ona zarar verdiği
Rekabet | Aynı besini kullanan iki türün birbirini olumsuz etkilediği
Predasyon (av-avcı) | Bir canlının başka bir canlıyı öldürerek beslendiği`);

  es(Y, BI, 'Endokrin Sistem', '{} hormon aşağıdakilerden hangisidir?', `
İnsülin | Kandaki glikozu düşüren, pankreastan salgılanan
Glukagon | Kandaki glikozu yükselten, pankreastan salgılanan
Tiroksin | Metabolizma hızını düzenleyen ve yapısında iyot bulunan
Parathormon | Kandaki kalsiyumu yükselten
Kalsitonin | Kandaki kalsiyumu düşüren
Aldosteron | Böbreklerden sodyumun geri emilimini artıran
ADH (vazopressin) | Böbreklerden suyun geri emilimini artıran
Oksitosin | Doğumda rahim kasılmalarını sağlayan`);
  es(Y, BI, 'Sinir Sistemi', 'İnsanda {} bölüm aşağıdakilerden hangisidir?', `
Beyincik | denge ve kas hareketlerinin uyumunu sağlayan
Omurilik soğanı | solunum, dolaşım ve yutma gibi yaşamsal olayları denetleyen
Hipotalamus | vücut sıcaklığını, açlığı ve su dengesini düzenleyen
Omurilik | refleks merkezi olan ve beyinle çevresel sinirler arasında iletimi sağlayan
Talamus | koku dışındaki duyuları toplayıp beyin kabuğunun ilgili yerine ileten
Beyin kabuğu | düşünme, öğrenme ve istemli hareketleri yöneten`);
  es(Y, BI, 'Sindirim Sistemi', 'Sindirim sisteminde {} aşağıdakilerden hangisidir?', `
Karaciğer | safrayı üreten organ
Safra kesesi | safrayı depolayan organ
Pankreas | tripsinojen, amilaz ve lipaz gibi enzimleri ince bağırsağa gönderen organ
Mide | proteinlerin kimyasal sindiriminin başladığı organ
İnce bağırsak | besin emiliminin en çok yapıldığı organ
Kalın bağırsak | sindirim artıklarındaki su ve minerallerin geri emildiği bölüm`);
  es(Y, BI, 'Dolaşım ve Bağışıklık', 'İnsanda {} aşağıdakilerden hangisidir?', `
Alyuvar | hemoglobin taşıyan ve oksijen iletimini sağlayan hücre
Akyuvar | vücudu mikroplara karşı savunan hücre
Trombosit | kanın pıhtılaşmasında görev alan parçacık
Akciğer atardamarı | kalpten akciğere oksijence fakir kan taşıyan damar
Akciğer toplardamarı | akciğerden kalbe oksijence zengin kan getiren damar
Aort | sol karıncıktan çıkıp temiz kanı vücuda dağıtan damar`);
  es(Y, BI, 'Boşaltım Sistemi', '{} aşağıdakilerden hangisidir?', `
Glomerulus kılcalları | Böbreklerde kandan Bowman kapsülüne süzülmenin gerçekleştiği yer
Proksimal tüp | Böbreklerde glikoz ve amino asitlerin tümünün geri emildiği bölüm
Nefron | Böbreğin süzme ve idrar oluşturma işini yapan en küçük birimi
Havuzcuk (pelvis) | Böbreklerde oluşan idrarın üretere geçmeden önce toplandığı bölüm
Üreter (idrar borusu) | İdrarı böbrekten idrar kesesine taşıyan kanal`, { ek: [['Distal tüp', 'su ve sodyumun hormon denetiminde geri emildiği bölüm'], ['Üretra (idrar kanalı)', 'idrarı idrar kesesinden vücut dışına atan kanal']], yok: [['Nefron', 'Glomerulus kılcalları'], ['Nefron', 'Proksimal tüp']] });
  es(Y, BI, 'Solunum Sistemi', 'İnsanda {} aşağıdakilerden hangisidir?', `
Alveol | kan ile hava arasında gaz değişiminin yapıldığı kesecik
Diyafram | kasılınca düzleşip göğüs boşluğunu genişleten kas
Gırtlak | içinde ses tellerinin bulunduğu bölüm
Soluk borusu | kıkırdak halkalarla açık tutulan ve havayı bronşlara ileten boru
Hemoglobin | oksijeni akciğerlerden dokulara taşıyan protein`);
  es(Y, BI, 'Duyu Organları', 'İnsanda {} aşağıdakilerden hangisidir?', `
Koni hücreleri | renkli görmeyi ve aydınlıkta ayrıntılı görmeyi sağlayan hücreler
Çubuk hücreleri | az ışıkta siyah-beyaz görmeyi sağlayan hücreler
İris | göz bebeğinin büyüklüğünü ayarlayan yapı
Göz merceği | ışığı kırıp görüntünün ağ tabaka üzerine düşmesini sağlayan esnek yapı
Kör nokta | görme sinirinin gözden çıktığı ve görüntünün oluşmadığı yer
Salyangoz (kohlea) | işitme reseptörlerinin bulunduğu iç kulak yapısı
Yarım daire kanalları | dengeyle ilgili iç kulak yapısı`);
  kat(Y, BI, 'Destek ve Hareket Sistemi', 'Aşağıdaki eklemlerden hangisi {}?', `
oynamaz eklemdir: Kafatası kemikleri arasındaki eklem
yarı oynar eklemdir: Omurlar arasındaki eklem`, { ek: ['Omuz eklemi', 'Diz eklemi', 'Dirsek eklemi', 'Kalça eklemi', 'Parmak eklemi'].map(x => [x, 'oynar eklemdir']) });
  es(Y, BI, 'Destek ve Hareket Sistemi', '{} aşağıdakilerden hangisidir?', `
Çizgili (iskelet) kas | İsteğimizle çalışan, hızlı kasılıp çabuk yorulan kas
Düz kas | İç organların çeperinde bulunan, isteğimiz dışında yavaş ve düzenli çalışan kas
Kalp kası | Çizgili yapıda olduğu hâlde isteğimiz dışında çalışan kas
Tendon | Kası kemiğe bağlayan yapı
Ligament | Kemiği kemiğe bağlayan yapı`);
  es(Y, BI, 'Bitki Biyolojisi', 'Bitkilerde {} aşağıdakilerden hangisidir?', `
Ksilem (odun boruları) | su ve mineralleri kökten yapraklara taşıyan doku
Floem (soymuk boruları) | fotosentez ürünlerini bitkinin öbür bölümlerine taşıyan doku
Stoma | gaz alışverişini ve terlemeyi sağlayan, açılıp kapanabilen yapı
Kambiyum | enine büyümeyi sağlayan bölünür doku
Etilen | meyvenin olgunlaşmasını hızlandıran gaz hâlindeki hormon
Oksin | daha çok gövde ucunda üretilen, boyca uzamayı ve ışığa yönelmeyi sağlayan hormon
Absisik asit | su kıtlığında stomaların kapanmasını sağlayan, büyümeyi durduran hormon`);

  es(T, BI, 'Güncel Çevre Sorunları', '{} çevre sorunu aşağıdakilerden hangisidir?', `
Asit yağmurları | Havaya karışan kükürt ve azot oksitlerin su buharıyla birleşmesi sonucu oluşan
Ozon tabakasının incelmesi | Kloroflorokarbon (CFC) gazlarının yol açtığı
Küresel ısınma | Karbondioksit ve metan gibi sera gazlarının atmosferde artmasıyla görülen
Ötrofikasyon | Göllere azot ve fosforlu maddelerin karışmasıyla alglerin aşırı çoğaldığı
Erozyon | Bitki örtüsünün yok olmasıyla toprağın su ve rüzgârla taşındığı
Biyolojik birikim | Zehirli maddelerin, besin zincirinin üst basamaklarındaki canlıların dokularında giderek arttığı`, { yok: [['Ozon tabakasının incelmesi', 'Küresel ısınma']] });
  es(Y, BI, 'Üreme Sistemi ve Gelişim', 'İnsanda {} aşağıdakilerden hangisidir?', `
Döl yatağı (rahim) | embriyonun tutunup geliştiği organ
Yumurta kanalı (fallop tüpü) | döllenmenin gerçekleştiği yer
Yumurtalık (ovaryum) | yumurta hücresinin oluştuğu organ
Testis | sperm hücresinin ve testosteronun üretildiği organ
Epididimis | spermlerin olgunlaşıp hareket yeteneği kazandığı bölüm
Plasenta | anne ile fetüs arasında besin ve gaz alışverişini sağlayan yapı`);
  es(Y, BI, 'Üreme Sistemi ve Gelişim', '{} hormon aşağıdakilerden hangisidir?', `
Östrojen | Kadınlarda ikincil eşey özelliklerinin gelişmesini sağlayan
Testosteron | Erkeklerde ikincil eşey özelliklerinin gelişmesini sağlayan
LH | Kadınlarda yumurtlamayı (ovulasyon) başlatan
FSH | Kadınlarda folikül gelişimini uyaran
Progesteron | Gebeliğin sürmesi için rahim iç duvarının kalınlığını koruyan
HCG | Gebeliğin ilk haftalarında embriyo dokusundan salgılanan ve gebelik testlerinde aranan`, { yok: [['Progesteron', 'HCG']] });

  /* ═════════ Kimya ═════════ */
  const KI = 'Kimya';
  es(T, KI, 'Kimya Bilimi', 'Kimyanın alt dallarından hangisi {} inceler?', `
Organik kimya | karbon temelli bileşikleri
Analitik kimya | maddelerin bileşimini ve miktarını
Biyokimya | canlılardaki kimyasal olayları
Fizikokimya | tepkimelerdeki ısı, hız ve denge gibi fiziksel yanları
Anorganik kimya | organik olmayan bileşikleri, mineralleri ve metalleri
Polimer kimyası | çok sayıda küçük birimin birleşmesiyle oluşan büyük molekülleri`, { ac: '{a}, {i} inceler' });
  es(T, KI, 'Kimya Bilimi', '{} elementinin simgesi aşağıdakilerden hangisidir?', `
Na | Sodyum
K | Potasyum
Fe | Demir
Cu | Bakır
Ag | Gümüş
Au | Altın
Pb | Kurşun
Hg | Cıva
Sn | Kalay
Mg | Magnezyum
Mn | Mangan
P | Fosfor
S | Kükürt`, { ham: 1, ac: '{i}: {a}', n: '{i}' });
  es(T, KI, 'Kimya Bilimi', 'Yaygın adı "{}" olan bileşik aşağıdakilerden hangisidir?', `
NaCl | yemek tuzu
NaHCO₃ | yemek sodası
Na₂CO₃ | çamaşır sodası
CaO | sönmemiş kireç
Ca(OH)₂ | sönmüş kireç
CaCO₃ | kireç taşı
HCl | tuz ruhu
H₂SO₄ | zaç yağı
HNO₃ | kezzap
NaOH | sud kostik
NH₃ | amonyak`, { ham: 1, ac: '{a}: {i}', n: '{i}' });
  es(T, KI, 'Atom ve Periyodik Sistem', 'Aşağıdaki bilim insanlarından hangisi {}?', `
Dalton | atomları içi dolu, bölünemeyen küreler olarak tanımlamıştır
Thomson | atomu, içinde elektronların dağıldığı pozitif yüklü bir küreye (üzümlü keke) benzetmiştir
Rutherford | altın levha deneyiyle atomun çekirdeğini ortaya koymuştur
Bohr | elektronların belirli enerji düzeylerinde (yörüngelerde) bulunduğunu öne sürmüştür
Chadwick | nötronu keşfetmiştir`);
  kat(T, KI, 'Atom ve Periyodik Sistem', 'Aşağıdaki elementlerden hangisi {}?', `
alkali metaldir: Lityum; Sodyum; Potasyum
toprak alkali metaldir: Magnezyum; Kalsiyum
halojendir: Flor; Klor; İyot
soy gazdır: Helyum; Neon; Argon
geçiş metalidir: Demir; Bakır; Çinko`);
  es(T, KI, 'Maddenin Halleri', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Erime | Katının sıvıya dönüşmesi
Donma | Sıvının katıya dönüşmesi
Buharlaşma | Sıvının gaza dönüşmesi
Yoğuşma | Gazın sıvıya dönüşmesi
Süblimleşme | Katının sıvılaşmadan gaza dönüşmesi
Kırağılaşma | Gazın sıvılaşmadan katıya dönüşmesi`);
  kat(T, KI, 'Maddenin Halleri', 'Aşağıdakilerden hangisi {}?', `
iyonik katıdır: Sofra tuzu (NaCl); Kalsiyum oksit (CaO)
moleküler katıdır: Buz; Kuru buz (CO₂); Naftalin
kovalent (ağ örgülü) katıdır: Elmas; Grafit; Kuvars (SiO₂)
metalik katıdır: Bakır; Demir; Gümüş
amorf katıdır: Cam; Plastik; Kauçuk`);
  kat(T, KI, 'Kimyasal Türler Arası Etkileşimler', 'Aşağıdakilerden hangisi {}?', `
fiziksel bir değişimdir: Buzun erimesi; Camın kırılması; Şekerin suda çözünmesi; Naftalinin süblimleşmesi; Kâğıdın yırtılması
kimyasal bir değişimdir: Demirin paslanması; Sütün ekşimesi; Kâğıdın yanması; Yumurtanın pişmesi; Yaprağın sararması`);
  kat(T, KI, 'Asitler, Bazlar ve Tuzlar', 'Aşağıdakilerden hangisinin sulu çözeltisi {} özellik gösterir?', `
asidik: HCl; HNO₃; CH₃COOH; CO₂
bazik: NaOH; NH₃; Ca(OH)₂; KOH`, { ham: 1, ek: [['NaCl', 'nötr'], ['KNO₃', 'nötr']], ac: '{a} suda çözününce {i} özellik gösterir', n: '{i}' });
  es(T, KI, 'Karışımlar', '{} karışım türü aşağıdakilerden hangisidir?', `
Emülsiyon | Zeytinyağı ile suyun çalkalanmasındaki gibi bir sıvının başka bir sıvı içinde dağıldığı
Süspansiyon | Çamurlu sudaki gibi bir katının sıvı içinde çözünmeden dağıldığı
Aerosol | Sis ve dumandaki gibi sıvı ya da katının gaz içinde dağıldığı
Çözelti | Tuzlu sudaki gibi her yeri aynı özelliği gösteren (homojen)
Adi karışım | Salata ya da kum-çakıl karışımındaki gibi katıların gelişigüzel bir araya geldiği`);
  es(T, KI, 'Karışımlar', '{} için en uygun ayırma yöntemi aşağıdakilerden hangisidir?', `
Mıknatısla ayırma | Demir tozu ile kükürt tozu karışımını ayırmak
Ayırma hunisi | Birbirine karışmayan su ile zeytinyağını ayırmak
Ayrımsal damıtma | Kaynama noktaları farklı su ile alkolü ayırmak
Süzme | Suya karışmış kumu ayırmak
Buharlaştırma | Tuzlu sudan yalnız tuzu elde etmek`);
  es(T, KI, 'Kimya Her Yerde', '{} polimer aşağıdakilerden hangisidir?', `
Teflon | Yapışmaz tavaların kaplanmasında kullanılan
PET | Su ve içecek şişelerinin yapımında kullanılan
PVC | Su borusu ve pencere çerçevesi yapımında kullanılan
Polistiren (PS) | Köpük bardak ve ambalaj köpüğü yapımında kullanılan
Kauçuk | Araba lastiği yapımında kullanılan`);
  es(T, KI, 'Kimya Her Yerde', '{} aşağıdakilerden hangisidir?', `
Sabun | Yağ asitlerinin sodyum ya da potasyum tuzu olan temizlik maddesi
Deterjan | Petrol türevlerinden elde edilen ve sert suda da köpüren temizlik maddesi
Çamaşır suyu | Beyazlatıcı ve mikrop öldürücü olarak kullanılan sodyum hipoklorit çözeltisi
Tuz ruhu | Kireç sökücü olarak kullanılan hidroklorik asit çözeltisi
Çamaşır sodası | Suyun sertliğini gidermekte kullanılan sodyum karbonat`);
  es(T, KI, 'Doğa ve Kimya', '{} aşağıdakilerden hangisidir?', `
Sert su | İçinde kalsiyum ve magnezyum iyonları çok olan su
Yumuşak su | İçinde kalsiyum ve magnezyum iyonları az olan su`, { ek: [['Ağır su', 'hidrojen yerine döteryum içeren su'], ['Klorlu su', 'klorla mikropları öldürülmüş su'], ['Tuzlu su', 'içinde sodyum klorür çözünmüş su']] });
  es(T, KI, 'Doğa ve Kimya', '{} aşağıdakilerden hangisidir?', `
Klorlama | İçme suyundaki mikropların kimyasal bir maddeyle öldürülmesi işlemi
Çöktürme | Suya şap gibi maddeler katılarak asılı taneciklerin dibe indirilmesi işlemi
Havalandırma | Suda çözünmüş istenmeyen gazların uzaklaştırılması için uygulanan işlem
Süzme | Suyun kum ve çakıl tabakalarından geçirilmesi işlemi
Damıtma | Suyun buharlaştırılıp yeniden yoğunlaştırılmasıyla saflaştırılması işlemi`);
  es(Y, KI, 'Organik Bileşikler', 'Fonksiyonel grubu {} olan bileşik sınıfı aşağıdakilerden hangisidir?', `
Alkol | —OH (hidroksil)
Aldehit | —CHO (formil)
Karboksilik asit | —COOH (karboksil)
Eter | —OR (alkoksi)
Amin | —NH₂ (amino)
Keton | iki karbon arasında C═O (karbonil)`, { ac: '{a} bileşiklerinin fonksiyonel grubu {i} grubudur', n: 'grubu: {i}' });
  es(Y, KI, 'Karbon Kimyasına Giriş', '{} molekülünün biçimi aşağıdakilerden hangisidir?', `
Düzgün dörtyüzlü | CH₄
Üçgen piramit | NH₃
Kırık doğru (açısal) | H₂O
Düzlem üçgen | BF₃
Doğrusal | CO₂`, { ac: '{i}: {a}' });

  kat(Y, KI, 'Enerji Kaynakları', 'Aşağıdaki enerji kaynaklarından hangisi {}?', `
yenilenemez bir kaynaktır: Kömür; Petrol; Doğal gaz; Uranyum
yenilenebilir bir kaynaktır: Rüzgâr; Güneş; Jeotermal enerji; Biyokütle; Dalga enerjisi`);

  /* ═════════ Fizik ═════════ */
  const Fİ = 'Fizik';
  es(T, Fİ, 'Fizik Bilimine Giriş', 'Fiziğin alt dallarından hangisi {} inceler?', `
Mekanik | kuvvet, hareket ve denge konularını
Termodinamik | ısı, sıcaklık ve enerji dönüşümlerini
Optik | ışığın davranışını
Elektromanyetizma | elektrik yüklerini, akımı ve mıknatısları
Nükleer fizik | atom çekirdeğini ve radyoaktifliği
Katıhâl fiziği | kristalleri ve yarı iletken malzemeleri`, { ac: '{a}, {i} inceler' });
  es(T, Fİ, 'Fizik Bilimine Giriş', 'SI birim sisteminde {} birimi aşağıdakilerden hangisidir?', `
Newton (N) | kuvvetin
Joule (J) | enerjinin
Watt (W) | gücün
Pascal (Pa) | basıncın
Ohm (Ω) | elektrik direncinin
Coulomb (C) | elektrik yükünün
Volt (V) | potansiyel farkının`);
  kat(T, Fİ, 'Fizik Bilimine Giriş', 'Aşağıdakilerden hangisi {} büyüklüktür?', `
vektörel: Kuvvet; Hız; İvme; Yer değiştirme; Ağırlık
skaler: Kütle; Sıcaklık; Zaman; Enerji; Sürat`);
  kat(T, Fİ, 'Fizik Bilimine Giriş', 'Aşağıdakilerden hangisi SI birim sisteminde {} büyüklüktür?', `
temel: Kütle; Zaman; Uzunluk; Akım şiddeti
türetilmiş: Kuvvet; Hız; Hacim; Yoğunluk; Basınç`);
  es(T, Fİ, 'Fizik Bilimine Giriş', '{} ölçen araç aşağıdakilerden hangisidir?', `
Dinamometre | Kuvveti
Ampermetre | Elektrik akımını
Voltmetre | Potansiyel farkını
Termometre | Sıcaklığı
Barometre | Açık hava basıncını
Eşit kollu terazi | Kütleyi
Manometre | Kapalı kaptaki gazın basıncını`, { ac: '{a}: {i} ölçer' });
  es(T, Fİ, 'Madde ve Özellikleri', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Adezyon | Farklı cins moleküller arasındaki çekim (suyun camı ıslatması gibi)
Kohezyon | Aynı cins moleküller arasındaki çekim (cıvanın damla damla durması gibi)
Kılcallık | Sıvının ince borularda yükselmesi ya da alçalması
Yüzey gerilimi | Sıvı yüzeyinin gergin bir zar gibi davranması
Özkütle | Maddenin birim hacminin kütlesi
Dayanıklılık | Bir cismin kesit alanının hacmine oranıyla ilgili özelliği`);
  es(T, Fİ, 'Isı ve Sıcaklık', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
İletim | Isının katılarda taneciklerin titreşimiyle aktarılması
Konveksiyon | Isının sıvı ve gazlarda maddenin yer değiştirmesiyle taşınması
Işıma | Isının boşlukta da elektromanyetik dalgalarla yayılması
Öz ısı | Bir maddenin 1 gramının sıcaklığını 1 °C artırmak için gereken ısı
Hâl değiştirme ısısı | Sıcaklık değişmeden 1 gram maddenin hâlini değiştirmek için gereken ısı
Genleşme | Isınan maddenin boyutlarının büyümesi`);
  es(T, Fİ, 'Dalgalar', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Dalga boyu | Art arda gelen iki dalga tepesi arasındaki uzaklık
Frekans | Kaynağın bir saniyede ürettiği dalga sayısı
Periyot | Bir tam dalganın oluşması için geçen süre
Genlik | Dalga tepesinin denge konumuna uzaklığı
Rezonans | Dış etkinin frekansı cismin doğal frekansına eşit olunca titreşimin büyümesi`);
  kat(T, Fİ, 'Dalgalar', 'Aşağıdaki dalgalardan hangisi {}?', `
elektromanyetik dalgadır: Radyo dalgası; X-ışını; Mikrodalga; Kızılötesi ışın
mekanik dalgadır: Ses dalgası; Deprem dalgası; Su dalgası; Yay dalgası`);
  es(T, Fİ, 'Optik', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Yansıma | Işığın bir yüzeye çarpıp geldiği ortama dönmesi
Kırılma | Işığın saydam bir ortamdan başka bir saydam ortama geçerken doğrultu değiştirmesi
Tam yansıma | Işığın çok kırıcı ortamdan az kırıcı ortama sınır açısından büyük açıyla gelince geri dönmesi
Soğurulma | Işığın madde tarafından tutulup ısıya dönüşmesi
Renklere ayrılma | Beyaz ışığın prizmadan geçince gökkuşağı renklerini oluşturması`);
  es(T, Fİ, 'Manyetizma', '{} aşağıdakilerden hangisidir?', `
Elektromıknatıs | Demir çekirdeğe sarılı telden akım geçirilince mıknatıs özelliği gösteren araç
Pusula | Yerin manyetik alanına göre yön gösteren araç`, { ek: [['Elektroskop', 'cisimlerin elektrikle yüklü olup olmadığını gösteren araç'], ['Dinamometre', 'kuvvet ölçen araç'], ['Ampermetre', 'elektrik akımını ölçen araç']] });
  es(T, Fİ, 'Manyetizma', '{} madde türü aşağıdakilerden hangisidir?', `
Ferromanyetik madde | Demir, nikel ve kobalt gibi, mıknatısın güçlü biçimde çektiği
Paramanyetik madde | Alüminyum ve platin gibi, mıknatısın çok zayıf biçimde çektiği
Diyamanyetik madde | Cam, bakır ve su gibi, mıknatısın çok zayıf biçimde ittiği`, { ek: [['Yarı iletken madde', 'iletkenliği iletkenle yalıtkan arasında olan madde'], ['Süper iletken madde', 'çok düşük sıcaklıkta elektrik direnci sıfır olan madde']] });
  es(T, Fİ, 'Manyetizma', '{} aşağıdakilerden hangisidir?', `
Manyetik sapma | Coğrafi kuzey ile pusulanın gösterdiği kuzey arasındaki açı`, { ek: [['Manyetik eğilme', 'yerin manyetik alanı ile yatay düzlem arasındaki açı'], ['Sınır açısı', 'ışığın kırılma açısını 90° yapan gelme açısı'], ['Gelme açısı', 'gelen ışınla yüzeyin normali arasındaki açı'], ['Kırılma açısı', 'kırılan ışınla yüzeyin normali arasındaki açı']] });
  es(Y, Fİ, 'Modern Fiziğin Uygulamaları', '{} aşağıdakilerden hangisidir?', `
Ultrason | Yüksek frekanslı ses dalgalarıyla görüntü alan aygıt
MR (manyetik rezonans) | Güçlü manyetik alan ve radyo dalgalarıyla görüntü alan aygıt
Bilgisayarlı tomografi | X-ışınlarıyla kesit kesit görüntü alan aygıt
Termal kamera | Cisimlerin yaydığı kızılötesi ışınlarla görüntü alan aygıt
Radar | Radyo dalgalarının cisimlerden yansımasıyla konum belirleyen aygıt
Süper iletken | Kritik sıcaklığın altında elektrik direnci sıfır olan madde`);
  es(Y, Fİ, 'Kuantum ve Fotoelektrik Olay', '{} aşağıdaki kavramlardan hangisiyle adlandırılır?', `
Fotoelektrik olay | Işığın metal yüzeyden elektron koparması
Compton saçılması | X-ışını fotonunun bir elektrona çarpıp dalga boyu büyüyerek saçılması
Siyah cisim ışıması | Üzerine düşen bütün ışığı soğuran cismin sıcaklığına bağlı olarak ışıma yapması
De Broglie dalgası | Hareket eden bir parçacığa eşlik eden dalga
Radyoaktif bozunma | Kararsız çekirdeğin ışıma yaparak başka bir çekirdeğe dönüşmesi | Atom Fiziği`);

  /* ═════════ İngilizce (YDT) ═════════ */
  const EN = 'İngilizce';
  es(D, EN, 'Kelime Bilgisi', '"{}" sözcüğünün Türkçe karşılığı aşağıdakilerden hangisidir?', `
terk etmek | abandon
başarmak | achieve
satın alabilecek gücü olmak | afford
şaşırtmak | astonish
kaçınmak | avoid
davranmak | behave
iddia etmek | claim
şikâyet etmek | complain
azalmak | decrease
geciktirmek | delay
inkâr etmek | deny
keşfetmek | discover
teşvik etmek | encourage
var olmak | exist
ödünç almak | borrow
büyütmek, genişletmek | enlarge
taklit etmek | imitate
geliştirmek, iyileştirmek | improve
icat etmek | invent
yargılamak | judge
üretmek | produce
yasaklamak | prohibit
korumak | protect
satın almak | purchase
tanımak | recognize
pişman olmak | regret
yerine koymak | replace
gerektirmek | require
paylaşmak | share
hayatta kalmak | survive
tehdit etmek | threaten
uyarmak | warn`, { ham: 1, ters: '"{}" anlamına gelen İngilizce fiil aşağıdakilerden hangisidir?', ac: '"{i}": {a}', n: '{i}', yok: [['iddia etmek', 'gerektirmek'], ['inkâr etmek', 'kaçınmak'], ['büyütmek, genişletmek', 'geliştirmek, iyileştirmek']] });
  es(D, EN, 'Kelime Bilgisi', '"{}" sıfatının Türkçe karşılığı aşağıdakilerden hangisidir?', `
cesur | brave
dikkatsiz | careless
meraklı | curious
güvenilir | reliable
cömert | generous
kırılgan | fragile
eski, çok eski çağlardan kalma | ancient
gerekli | necessary
bol | abundant
dar | narrow
sığ | shallow
derin | deep
sabırlı | patient
uygun | suitable
geçici | temporary
kalıcı | permanent
zararsız | harmless
kıskanç | jealous`, { ham: 1, ters: '"{}" anlamına gelen İngilizce sıfat aşağıdakilerden hangisidir?', ac: '"{i}": {a}', n: '{i}' });
  es(D, EN, 'Kelime Bilgisi', '"{}" öbek fiilinin Türkçe karşılığı aşağıdakilerden hangisidir?', `
vazgeçmek, bırakmak | give up
bakmak, ilgilenmek | look after
ertelemek | put off
geri çevirmek, reddetmek | turn down
yürütmek, gerçekleştirmek | carry out
tüketip bitirmek | run out of
dört gözle beklemek | look forward to
iptal etmek | call off
iyi geçinmek | get along with
öğrenmek, ortaya çıkarmak | find out
çocuk yetiştirmek | bring up
bozulmak, arıza yapmak | break down
rastlamak | come across
aramak | look for
içeri zorla girmek | break into
hayal kırıklığına uğratmak | let down`, { ham: 1, ters: '"{}" anlamına gelen öbek fiil aşağıdakilerden hangisidir?', ac: '"{i}": {a}', n: '{i}', yok: [['ertelemek', 'iptal etmek'], ['ertelemek', 'vazgeçmek, bırakmak']] });
  tablo++;
  satir(`
She is afraid ---- spiders. | of | "afraid of": -den korkan
He is really good ---- mathematics. | at | "good at": -de iyi
I am interested ---- history. | in | "interested in": -e ilgi duyan
This book belongs ---- my sister. | to | "belong to": -e ait olmak
Water consists ---- hydrogen and oxygen. | of | "consist of": -den oluşmak
The success of the plan depends ---- the weather. | on | "depend on": -e bağlı olmak
She is responsible ---- the whole project. | for | "responsible for": -den sorumlu
He succeeded ---- passing the exam. | in | "succeed in": -i başarmak
They congratulated her ---- her success. | on | "congratulate on": -den dolayı kutlamak
My idea is similar ---- yours. | to | "similar to": -e benzer
The town is famous ---- its cheese. | for | "famous for": -ile ünlü
We are proud ---- our team. | of | "proud of": -ile gurur duyan
He insisted ---- paying the bill. | on | "insist on": -de ısrar etmek
She has been married ---- a doctor for ten years. | to | "married to": -ile evli
I apologized ---- being late. | for | "apologize for": -den dolayı özür dilemek
He was accused ---- stealing the money. | of | "accuse of": -ile suçlamak`).forEach(x => {
    const [c, a, e] = x.split('|').map(y => y.trim());
    koy(D, EN, 'Dil Bilgisi', c, c, a, [['of', ''], ['at', ''], ['in', ''], ['to', ''], ['on', ''], ['for', '']].filter(y => !(/famous|good/.test(c) && y[0] === 'in') && !(/succeeded/.test(c) && y[0] === 'at') && !(/congratulated/.test(c) && y[0] === 'for')), nok(e), { ham: 1 });
  });
  es(D, EN, 'Dil Bilgisi', 'Cümleye {} anlamı veren İngilizce bağlayıcı ifade aşağıdakilerden hangisidir?', `
although | "-e rağmen, her ne kadar"
because | "çünkü"
unless | "-medikçe"
as soon as | "-er -mez, hemen ardından"
until | "-e kadar"
therefore | "bu nedenle"`, { ham: 1, ac: '"{a}": {i}', n: '{i}' });

  return { list };
})();
