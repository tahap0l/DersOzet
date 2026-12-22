/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * yt-sec.js: konuya uyan YouTube videosunu seçer. Hem uygulama hem sunucu (functions/api/yt.js) bunu kullanır.
 * Önce videonun başlığı konuyla gerçekten eşleşiyor mu diye bakılır; izlenme ve tarih ancak eşleşenler
 * arasında sıralama yapar. KPSS, LGS, başka ders, soru çözümü ve 2. bölüm videoları geriye düşer.
 */
'use strict';

var YTS = (function(){
  var TR = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
  var duz = function(s){ return String(s || '').replace(/İ/g, 'i').toLocaleLowerCase('tr').replace(/['’`´]/g, '').replace(/[çğıöşüâîû]/g, function(c){ return TR[c]; }).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  /* konu adında ve başlıkta anlam taşımayan sözcükler */
  var BOS = {}; ('ve ile icin bir bu da de ne nedir nasil the of to konu konusu konular konulari anlatim anlatimi anlatimli ders dersi dersleri video videosu tyt ayt ydt yks sinif unite tema bolum kisim part gun gunde hafta kamp kampi tekrar genel temel temelleri kavram kavramlar kavramlari '
    + 'ozellik ozellikler ozellikleri tur turler turleri giris yeni maarif model modeli hoca hocam full tek parca bilgi bilgisi donem donemi').split(' ').forEach(function(w){ BOS[w] = 1; });
  /* aynı şeyin farklı yazımı: konu listemizdeki söz → başlıklarda geçen sözler */
  var ES = { karbonhidrat: ['karbohidrat'], lipit: ['yag', 'lipid'], ekok: ['obeb', 'okek'], ebob: ['obeb', 'okek'], devinim: ['hareket'], servet: ['servetifunun'], fecr: ['fecriati'], islamiyet: ['islam'], islam: ['islamiyet'], kenarortay: ['kenarortay'], uslu: ['us'], koklu: ['kok'], ingilizce: ['english', 'ydt', 'yds'],
    kinematik: ['hareket'], elektrostatik: ['statik'], sozcuk: ['kelime'], kelime: ['sozcuk', 'vocabulary'], isim: ['ad'], sifat: ['onad'], zamir: ['adil'], zarf: ['belirtec'], oge: ['oge'], medeniyet: ['uygarlik'], uygarlik: ['medeniyet'], milli: ['kurtulus'], kurtulus: ['milli'], mucadele: ['savas'], savas: ['mucadele'], etkilesim: ['bag'], turev: ['turev'],
    dil: ['grammar', 'gramer'], cloze: ['cloze'], sulh: ['baris'], tepkime: ['reaksiyon'], reaksiyon: ['tepkime'], bilesik: ['bilesik'], nukleik: ['dna', 'rna'], endokrin: ['hormon'], hormon: ['endokrin'], ceviri: ['translation'], atis: ['atis'], momentum: ['momentum'], sembolik: ['mantik'], simge: ['sembolik'], ati: ['fecriati'], funun: ['servetifunun'], yuzyil: ['yy'], dunya: ['dunya'],
    pozitif: ['tam'], negatif: ['tam'], dogal: ['dogal'], devre: ['devre'], isik: ['optik'], optik: ['isik'], mercek: ['mercek'], hucre: ['hucre'], kalitim: ['genetik', 'mendel'], genetik: ['kalitim'], turk: ['turk'], cumle: ['cumle'], unlem: ['unlem'], roman: ['roman'], hikaye: ['hikaye', 'oyku'] };
  /* küçük ek ayırıcı: basıncı, basınçta, basınçlar → basinc */
  function kok(w){
    var a = w; if (a.length < 4) return a;
    a = a.replace(/(lar|ler)(i|in|a|e|da|de|dan|den|imiz|iniz|inda|inde|indan|inden|inin|ina|ine|dir)?$/, function(m){ return a.length - m.length >= 2 ? '' : m; });
    if (a === w || a.length > 4) a = a.replace(/(sinin|sinda|sinde|sindan|nin|nun|inda|inde|indan|inden|dan|den|tan|ten|da|de|ta|te|in|un|si|su|yi|yu|ye|ya|i|u|e|a)$/, function(m){ return a.length - m.length >= 4 ? '' : m; });
    return a;
  }
  function sozler(s){ return duz(s).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean); }
  function ham(s){ return sozler(s).filter(function(w){ return !/^\d+$/.test(w); }).map(kok); }
  function anahtar(q){ var k = kokler(q); return k.length ? k : ham(q); } // "Temel Kavramlar" gibi yalnız genel sözden oluşan konu
  function kokler(s){ var o = [], g = {}; sozler(s).forEach(function(w){ if (BOS[w] || /^\d+$/.test(w)) return; var k = kok(w); if (!g[k]){ g[k] = 1; o.push(k); } }); return o; }
  function ayni(a, b){ // a konu kökü, b başlık kökü
    if (a === b) return true;
    var n = Math.min(a.length, b.length), f = Math.abs(a.length - b.length); if (n < 4) return false;
    if (a.slice(0, n) === b.slice(0, n)) return f <= (n < 5 ? 1 : n < 6 ? 2 : 3); // logaritma / logaritmik
    // son sesi yumuşayan sözcük (elektrik / elektriği); "elektron", "elektrot" ve "elektrostatik" ayrı sözlerdir
    return n >= 5 && f <= 2 && a.slice(0, n - 1) === b.slice(0, n - 1) && YUM.indexOf(a.charAt(n - 1) + b.charAt(n - 1)) >= 0;
  }
  var YUM = ['kg', 'gk', 'pb', 'bp', 'td', 'dt'];
  function yakin(a, b){ return ayni(a, b) || !!ES[a] && ES[a].some(function(e){ return ayni(e, b); }) || !!ES[b] && ES[b].some(function(e){ return ayni(e, a); }); }
  function gecer(k, l){ return l.some(function(b){ return ayni(k, b); }) || !!ES[k] && ES[k].some(function(e){ return l.indexOf(e) >= 0 || l.some(function(b){ return ayni(e, b); }); }); }
  /* dersler: başlıkta başka bir dersin adı varsa video o dersindir */
  var DERS = { 'Matematik': /matematik|\bmat\b/, 'Geometri': /geometri|matematik/, 'Fizik': /fizik/, 'Kimya': /kimya/, 'Biyoloji': /biyoloji/, 'Türkçe': /turkce|dil bilgisi|paragraf/, 'Edebiyat': /edebiyat|turk dili/, 'Tarih': /tarih|inkilap/, 'Coğrafya': /cografya/, 'Felsefe': /felsefe|mantik|psikoloji|sosyoloji/, 'Din Kültürü': /din kulturu|\bdkab\b|\bdin\b/, 'İngilizce': /ingilizce|english|yds|ydt|yokdil/ };
  function dersi(t, subject){ // 1: doğru ders yazıyor, -1: başka ders, 0: belli değil
    if (!subject || !DERS[subject]) return 0; if (DERS[subject].test(t)) return 1;
    for (var s in DERS) if (s !== subject && DERS[s].test(t) && !(subject === 'Türkçe' && s === 'Edebiyat') && !(subject === 'Matematik' && s === 'Geometri')) return -1;
    return 0;
  }
  var GENEL = /full ?tekrar|fulleten|son tekrar|genel tekrar|hizli tekrar|tum konular|butun konular|tek video|garanti gelecek|kesin gelecek|kritik konular|\d+ ?dakikada tyt|\d+ ?saatte/;
  var SORU = /soru cozum|soru cozel|sorulari|cikmis soru|soru bankasi|test cozum|deneme cozum|deneme analiz|\bsoru\b.{0,12}\bcoz|yeni nesil|osym sorulari/;
  var BASKA = /\bkpss\b|\bags\b|\blgs\b|\bdgs\b|\bales\b|\bekpss\b|\bmsu\b|\boabt\b|\bdhbt\b|\bmbsts\b|\btus\b|\bdus\b|\bpmyo\b|\b[1-8]\.? ?sinif|ortaokul|ilkokul|universite 1|calculus|ilitam|auzef|yediiklim|pegem|uzman kariyer|\baof\b|acikogretim|onlisans|vize final|\bvize\b/;
  var BOSV = /motivasyon|vlog|nasil calis|taktik|kitap oneri|program(im|imiz)|tanitim|fragman|on kayit|siralama yap|tercih|kac net|strateji/;

  /* aranan şey: { q: konu, s: ders, x: TYT|AYT|YDT|'', g: sınıf, n: kaçıncı bölüm, k: konu|soru|tekrar,
     rakip: aynı dersin öbür konularının kökleri (yalnız uygulama verir) } */
  function puan(v, o){
    var t = duz(v.title), kanal = duz(v.ch), k = o.k_ || (o.k_ = anahtar(o.q)), l = kokler(o.q).length ? kokler(v.title) : ham(v.title), i, var_ = 0, dizi = 0;
    for (i = 0; i < k.length; i++) if (gecer(k[i], l)) var_++;
    var uy = k.length ? var_ / k.length : 0;
    if (k.length > 1) for (i = 0; i + 1 < l.length; i++) if (ayni(k[0], l[i]) && ayni(k[1], l[i + 1])){ dizi = 1; break; }
    var tek = o.k === 'tekrar', p = uy * 14 + dizi * 1.5, d = dersi(t, o.s), dd = v.days == null ? 900 : v.days, sn = v.sec || 0;
    // konu dışı sözü az olan başlık daha hedefli
    var fazla = l.filter(function(b){ return !k.some(function(a){ return ayni(a, b); }); }).length; p -= Math.min(3, fazla * .18);
    // konu başlığın başında geçiyorsa dersin asıl konusu odur
    if (k.length){ var ilk = -1; for (i = 0; i < l.length; i++) if (ayni(k[0], l[i])){ ilk = i; break; } if (ilk === 0) p += .8; }
    if (o.e){ var ek = kokler(o.e), eg = 0; ek.forEach(function(a){ if (gecer(a, l)) eg++; }); if (ek.length) p += 3 * eg / ek.length; }
    if (d > 0) p += 1.2; else if (d < 0) p -= 7;
    var baska = (BASKA.test(t) || BASKA.test(kanal)) && !BASKA.test(duz(o.q)); if (baska) p -= 6;
    // başlık aynı dersin başka bir konusunu anlatıyorsa ("İlk Türk Devletleri" ararken "Türk-İslam Devletleri")
    if (o.rakip){ var ceza = 0; o.rakip.forEach(function(r){ if (r.some(function(a){ return !k.some(function(b){ return yakin(a, b); }); }) && r.every(function(a){ return l.some(function(b){ return ayni(a, b); }); })) ceza = Math.max(ceza, r.some(function(a){ return k.some(function(b){ return ayni(a, b); }); }) ? 3 : 1.6); }); p -= ceza; }
    var tyt = /\btyt\b/.test(t), ayt = /\bayt\b/.test(t), sn2 = t.match(/\b(9|10|11|12)\.? ?sinif/);
    if (o.x === 'TYT') p += tyt ? 1.8 : ayt ? -3 : 0; else if (o.x === 'AYT') p += ayt ? 1.8 : tyt ? -2.5 : 0; else if (tyt || ayt) p += 1;
    if (sn2) p += o.g && String(o.g) === sn2[1] ? 2.5 : tyt || ayt ? 0 : -1.6;
    if (/konu anlat|ders anlat/.test(t)) p += .9;
    if (o.k === 'soru') p += SORU.test(t) ? 3 : 0; else if (SORU.test(t) && !/konu anlat/.test(t)) p -= 4.5;
    if (GENEL.test(t)) p += tek ? 5 : uy < 1 ? -7 : -3;
    if (BOSV.test(t)) p -= 6;
    // çok bölümlü anlatımda istenen bölüm (söylenmediyse ilki)
    var b = bolum(t, k), is = o.n || 1; if (b) p += b === is ? (is > 1 ? 4 : .9) : -Math.min(4, 1.6 + Math.abs(b - is) * .4); else if (is > 1) p -= .5;
    p += Math.log(((v.views || 0) + 10) / 10) / Math.LN10 * .55 - dd / 365 * .45; if (dd > 365 * 6) p -= 2.5;
    if (sn < 360) p -= 3; else if (sn < 600) p -= 1; else if (sn > 5 * 3600) p -= 4; else if (sn > 9000) p -= 1.4;
    if (v.live) p -= 3;
    if (o.mine && o.mine(v)) p += uy >= .5 ? 9 : 1;
    // Yeni olsa da yanlış bölüm veya sınava ait bir video öne geçmesin.
    var uygun = !(o.x === 'TYT' && ayt && !tyt || o.x === 'AYT' && tyt && !ayt) &&
      !(o.k === 'konu' && (SORU.test(t) || /\btekrar(i)?\b/.test(t)) && !/konu anlat/.test(t)) &&
      !(o.k === 'soru' && !SORU.test(t) && !/soru|cozum|test/.test(t));
    var numara = nolar(t, k);
    var bolumUy = is > 1 ? [numara.video, numara.ders, numara.gun].indexOf(is) >= 0 : !b || b === 1;
    return { p: p, uy: uy, bolumUy: bolumUy, iyi: uygun && d >= 0 && !baska && !BOSV.test(t) && (tek ? GENEL.test(t) || /tekrar/.test(t) : uy >= .6 && !(GENEL.test(t) && uy < 1)) };
  }
  /* "Mutlak Değer - 2", "Türev 3. video", "Bölüm 2", "II" */
  function bolum(t, k){
    // önce konunun kendi numarası: "71.Gün 1.Video | Türev-11" on birinci bölümdür
    var m, re = /([a-z)]{3,})\s*[-–(#]?\s*#?(\d{1,2})\b(?!\.? ?(gun|sinif|hafta|unite|tema|ders|saat|dakika|dk|soru|net|\/|\.|yy|yuzyil|da\b|de\b))/g;
    while ((m = re.exec(t))){ var once = kok(m[1].replace(/[^a-z]+/g, '')); if (k.some(function(a){ return ayni(a, once); }) && +m[2] < 25) return +m[2]; }
    m = t.match(/\b(\d{1,2})\. ?(video|bolum|kisim|part|parca)\b/) || t.match(/\b(?:video|bolum|kisim|part|parca|ders) ?[-–:]? ?(\d{1,2})\b/); if (m) return +m[1];
    m = k.indexOf('ii') < 0 && t.match(/[a-z]{3,}\s*[-–]?\s*\b(ii|iii|iv)\b(?!\.)/); return m ? { ii: 2, iii: 3, iv: 4 }[m[1]] : 0;
  }
  /* başlıktaki numaralar: konunun bölümü, "12. ders", "5. gün", "#7" */
  function nolar(t, k){
    var m, o = { video: bolum(t, k) || 0, ders: 0, gun: 0 };
    if ((m = t.match(/\b(\d{1,3}) ?\. ?(?:ders|konu)\b/) || t.match(/\bders ?[-–:#]? ?(\d{1,3})\b/))) o.ders = +m[1];
    if ((m = t.match(/\b(\d{1,3}) ?\. ?gun\b/) || t.match(/\bgun ?[-–:#]? ?(\d{1,3})\b/))) o.gun = +m[1];
    if (!o.video && !o.ders && !o.gun && (m = t.match(/(?:^|[ |(])#? ?(\d{1,3})(?: ?[-–.):|]| *$)/))) o.video = +m[1]; // "07 - Türev", "Türev | 3"
    return o;
  }
  /* "Sinir Sistemi 1-2-3. video": aynı kanalın aynı adlı dizisinden istenen numaralar.
     list: sirala'dan geçmiş sonuçlar, L: [1, 2, 3], tur: video | ders | gun → { ch, v: { 1: video, 3: video }, eksik: [2] } */
  function seri(list, o, L, tur){
    var k = anahtar(o.q), g = {}, en = null; tur = tur === 'ders' || tur === 'gun' ? tur : 'video';
    list.forEach(function(v){
      if (!v.iyi) return; var t = duz(v.title), n = nolar(t, k), no = n[tur] || n.video || n.ders || n.gun, c = duz(v.ch), a = g[c] = g[c] || { ch: v.ch, v: {}, p: 0, n: 0, bos: null };
      if (!no){ if (!a.bos) a.bos = v; return; } if (L.indexOf(no) < 0 || a.v[no]) return;
      a.v[no] = v; a.n++; a.p += (v.score || 0) + (v.mine ? 12 : 0);
    });
    Object.keys(g).forEach(function(c){ var a = g[c]; if (L.indexOf(1) >= 0 && !a.v[1] && a.bos && a.n){ a.v[1] = a.bos; a.n++; } // ilk bölümün başlığında numara olmayabilir
      if (a.n && (!en || a.n * 6 + a.p / a.n > en.n * 6 + en.p / en.n)) en = a; });
    return en ? { ch: en.ch, v: en.v, eksik: L.filter(function(n){ return !en.v[n]; }) } : null;
  }
  // YouTube göreli yayımlama tarihini verir. Başlıktaki sınav yılı tarih sayılmaz.
  function guncel(v){ return !!v && typeof v.days === 'number' && v.days >= 0 && v.days < 365; }
  function sirala(list, o){
    return list.map(function(v){ var r = puan(v, o); return Object.assign({}, v, { score: Math.round(r.p * 100) / 100, uy: Math.round(r.uy * 100) / 100, bolumUy: r.bolumUy, iyi: r.iyi }); })
      .sort(function(a, b){
        return (b.iyi - a.iyi) || (guncel(b) - guncel(a)) || (b.bolumUy - a.bolumUy) || (b.uy - a.uy) ||
          ((a.days == null ? Infinity : a.days) - (b.days == null ? Infinity : b.days)) ||
          (b.score - a.score);
      });
  }
  /* görev metninden arama sözü: "MATEMATİK: Mutlak Değer 2. video izle (sayfa 20-34)" → "Mutlak Değer", bölüm 2 */
  var ATIL = /^(izle|izlenecek|dinle|hallet|bitir|calis|calisma|calismasi|yap|yapilacak|coz|cozumu|cozulecek|oku|tekrar|tekrari|et|genel|video|videosu|videolari|konu|konusu|konusunu|konulari|konularini|konular|anlatimi|anlatim|anlatimini|anlatimli|ders|dersi|dersleri|dershane|okul|not|notlari|cikar|soru|sorulari|sorusu|test|testi|testleri|sayfa|sf|foy|fasikul|kitap|kitabi|kitabindan|bankasi|bankasindan|odev|odevi|eksik|eksikleri|bolum|kisim|part|youtube|tyt|ayt|yks|ydt|ile|devam|devami|basla|baslangic|hoca|hocadan|kanalindan|adet|tane|dk|dakika|saat|deneme|denemesi|brans|yayin|yayinlari|apotemi|limit yayin|ve|ardindan|sonra|sonrasinda|once|oncesinde|ayrica|mutlaka|lutfen|biraz|bugun|yarin|aksam|sabah|\d+|[-–:.,/+&]+)$/;
  function temiz(text, subject){
    var s = ' ' + String(text || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim() + ' ', n = 0, m = duz(s).match(/\b(\d{1,2})\. ?(video|bolum|kisim|part)\b/) || duz(s).match(/\b(?:video|bolum|kisim|part)[ -]?(\d{1,2})\b/);
    if (m) n = +m[1];
    s = s.replace(/https?:\S+/g, ' ').replace(/^\s*[^:]{2,22}:\s*/, ' ').replace(/\d+\s*[-–]\s*\d+/g, ' ').replace(/\d+\s*\.?\s*(soru|test|sayfa|sf|deneme|tane|dk|dakika|saat|video|bölüm|kısım|gün|adet)[a-zçğıöşü]*/gi, ' ').replace(/(\d)\s*\/\s*\d+/g, ' ');
    var w = s.trim().split(/[\s]+/).map(function(x){ return x.replace(/^[^A-Za-zÇĞİÖŞÜçğıöşüâîû0-9]+|[^A-Za-zÇĞİÖŞÜçğıöşüâîû0-9.]+$/g, '').replace(/([a-zçğıöşü])\.$/i, '$1'); }).filter(function(x){ return x && !ATIL.test(duz(x)); });
    while (w.length && /^ve$/i.test(w[0])) w.shift(); while (w.length && /^ve$/i.test(w[w.length - 1])) w.pop();
    if (subject){ var sd = duz(subject).split(' '); var w2 = w.filter(function(x){ return !(sd.indexOf(duz(x)) >= 0 && (w.length > 1 || sd.length === 1)); }); if (!w2.length || !/^ve$/i.test(w2[0]) && !/^ve$/i.test(w2[w2.length - 1])) w = w2; } // "Tarih ve Zaman" bozulmasın
    return { q: w.join(' ').slice(0, 90), n: n };
  }
  /* saklanan video hâlâ bu konuya uyuyor mu (eski sürümlerin yanlış seçimleri ayıklanır) */
  function uyar(title, o){ return !!title && puan({ title: title, days: 0, views: 0, sec: 1500 }, Object.assign({}, o, { mine: null })).iyi && !BASKA.test(duz(title)); }
  function sorgu(o){ return [(o.x || 'TYT AYT') + ' ' + (o.s || '') + ' ' + (o.k === 'tekrar' && !kokler(o.q).length ? '' : o.q) + (o.e ? ' ' + o.e : '') + (o.k === 'tekrar' ? ' genel tekrar' : o.k === 'soru' ? ' soru çözümü' : ' konu anlatımı') + (o.n > 1 ? ' ' + o.n : '')].map(function(s){ return s.replace(/\s+/g, ' ').trim(); })[0]; }
  function baskasi(t){ return BASKA.test(duz(t)); }
  return { guncel: guncel, nolar: nolar, seri: seri, baskasi: baskasi, sirala: sirala, puan: puan, temiz: temiz, uyar: uyar, sorgu: sorgu, kokler: kokler, anahtar: anahtar, ham: ham, duz: duz, ayni: ayni };
})();
if (typeof globalThis !== 'undefined') globalThis.YTS = YTS;
