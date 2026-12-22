/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
var __async = (__this, __arguments, generator) => {
  return new Promise((resolve, reject) => {
    var fulfilled = (value) => {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    };
    var rejected = (value) => {
      try {
        step(generator.throw(value));
      } catch (e) {
        reject(e);
      }
    };
    var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
    step((generator = generator.apply(__this, __arguments)).next());
  });
};
const SES = { rec: null, tok: 0, sira: [], on: false, bit: null, el: null, hal: "", surekli: true };
const SES_SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const SES_HATA = { "not-allowed": "Mikrofon izni kapalı. Adres çubuğundaki kilit simgesinden mikrofona izin ver.", "service-not-allowed": "Bu tarayıcı burada konuşma tanımaya izin vermiyor. Uygulamayı Safari ya da Chrome sekmesinde açıp dene.", "audio-capture": "Mikrofon bulunamadı.", network: "Konuşma tanıma için internet gerekiyor.", "language-not-supported": "Bu cihazda Türkçe konuşma tanıma yok.", yok: "Bu tarayıcıda konuşma tanıma yok. Chrome, Edge ya da Safari ile konuşabilirsin; cevapları yine sesli dinleyebilirsin." };
function sesDinle(o) {
  if (!SES_SR) {
    o.hata("yok");
    return null;
  }
  sesSus();
  sesBirak();
  ortKis("mik", 1);
  const r = SES.rec = new SES_SR();
  r.lang = "tr-TR";
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  let tum = "", bitti = false;
  r.onresult = (e) => {
    let s = "";
    for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript + " ";
    tum = s.replace(/\s+/g, " ").trim();
    if (o.ara) o.ara(tum);
  };
  r.onerror = (e) => {
    if (bitti || e.error === "aborted") return;
    if (e.error === "no-speech" && tum) return;
    bitti = true;
    o.hata(e.error);
  };
  r.onend = () => {
    if (SES.rec === r || !SES.rec) {
      SES.rec = null;
      ortKis("mik", 0);
    }
    if (bitti) return;
    bitti = true;
    if (tum) o.son(tum);
    else o.hata("no-speech");
  };
  r.birak = () => {
    bitti = true;
    try {
      r.abort();
    } catch (e) {
    }
  };
  try {
    r.start();
  } catch (e) {
    bitti = true;
    SES.rec = null;
    o.hata("audio-capture");
  }
  return r;
}
function sesBirak() {
  if (SES.rec) {
    const r = SES.rec;
    SES.rec = null;
    r.birak();
  }
}
const SES_BR = { km: "kilometre", cm: "santimetre", mm: "milimetre", m: "metre", kg: "kilogram", mg: "miligram", g: "gram", sn: "saniye", s: "saniye", sa: "saat", h: "saat", dk: "dakika", N: "newton", J: "jul", W: "vat", V: "volt", K: "kelvin", L: "litre", Pa: "paskal", mol: "mol" };
const sesUs = (m) => m === "²" ? " kare" : m === "³" ? " küp" : !m ? "" : " üssü " + m.split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) >= 0 ? "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c) : c === "⁻" ? "eksi " : "").join("");
function sesMetin(t) {
  const bolu = (s) => s.replace(/(^|[^a-zA-ZğüşöçıİĞÜŞÖÇ])([a-zA-Z]|\d+|[)²³])\s*\/\s*(?=\d|\(|√|[a-zA-Z](?![a-zA-ZğüşöçıİĞÜŞÖÇ]))/g, "$1$2 bölü ");
  t = texLite(String(t || "")).replace(/(\d)\s*[–-]\s*(\d+)(?=\s+(?:ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık|soru|dakika|dk|saat|gün|hafta|ay|yıl|net|puan|sayfa|yaş|kişi|tane|cümle|kez|kere|saniye)(?![a-zğüşöçı]))/gi, "$1 ile $2").replace(/(\d)\s+(km|cm|mm|kg|mg|mol|Pa|sn|dk|sa|m|g|s|h|N|J|W|V|K|L)([²³]?)(?:\s*\/\s*(km|cm|mm|kg|mg|mol|sn|dk|sa|m|g|s|h|K|L)([²³]?))?(?![\wğüşöçıİ²³⁻(])/g, (m, n, a, u, b, v) => n + " " + SES_BR[a] + sesUs(u) + (b ? " bölü " + SES_BR[b] + sesUs(v) : "")).replace(/```[\s\S]*?```/g, " ").replace(/[*_`#>|]+/g, " ").replace(/^\s*[-•]\s+/gm, "").replace(/^\s*(\d+)[.)]\s+/gm, "$1. adım: ").replace(/https?:\/\/\S+/g, " bağlantı ").replace(/([\wğüşöçıİ)²³])\s*=\s*/gi, "$1 eşittir ").replace(/\s*[·×]\s*/g, " çarpı ").replace(/\s*÷\s*/g, " bölü ").replace(/([\w)²³])\s*\+\s*(?=[\w(√])/g, "$1 artı ").replace(/([\w)²³])\s+[−–-]\s+(?=[\w(√])/g, "$1 eksi ").replace(/(^|[\s(=])[−-](?=\d)/g, "$1eksi ").replace(/\^\(?(-?\w+)\)?/g, " üssü $1").replace(/∫/g, " integral ").replace(/∞/g, " sonsuz ").replace(new RegExp("[\\u{1F000}-\\u{1FAFF}☀-➿]", "gu"), "");
  t = bolu(bolu(t)).replace(/([a-zA-ZğüşöçıİĞÜŞÖÇ])\/(?=[a-zA-ZğüşöçıİĞÜŞÖÇ])/g, "$1, ").replace(/[⁰¹²³⁴-⁹⁻⁺]+/g, sesUs);
  return ttsSay(t.replace(/\n+/g, ". ").replace(/\s*\.(\s*\.)+/g, "."));
}
function sesSira() {
  const p = SES.sira.shift(), tok = SES.tok;
  ortKis("oku", !!p);
  if (!p) {
    SES.on = false;
    const b = SES.bit;
    SES.bit = null;
    if (b) b();
    return;
  }
  SES.on = true;
  const u = new SpeechSynthesisUtterance(p), v = TTS.voice || ttsPickVoice();
  u.lang = v ? v.lang : "tr-TR";
  if (v) {
    try {
      u.voice = v;
    } catch (e) {
    }
  }
  u.rate = TTS.rate();
  u.pitch = 1.08;
  let ok = false;
  const ileri = () => {
    if (ok) return;
    ok = true;
    clearTimeout(g);
    if (tok === SES.tok) sesSira();
  }, g = setTimeout(ileri, 5e3 + p.length * 150 / TTS.rate());
  u.onend = ileri;
  u.onerror = ileri;
  SES.u = u;
  setTimeout(() => {
    if (tok === SES.tok) speechSynthesis.speak(u);
  }, 30);
}
function sesSus() {
  SES.tok++;
  SES.sira = [];
  SES.bit = null;
  SES.on = false;
  ortKis("oku", 0);
  if (ttsOk()) try {
    speechSynthesis.cancel();
  } catch (e) {
  }
  $$(".ch-oku.on").forEach((b) => {
    b.classList.remove("on");
    b.textContent = "Sesli oku";
  });
}
function sesOku(t, bit) {
  if (typeof TTS !== "undefined" && TTS.on) ttsStop();
  sesSus();
  if (!ttsOk()) {
    if (bit) bit();
    return;
  }
  SES.sira = ttsChunks(sesMetin(t));
  SES.bit = bit || null;
  sesSira();
}
function sesAkis(bit) {
  sesSus();
  let n = 0;
  const tok = SES.tok;
  const at = (s) => {
    if (tok !== SES.tok || !s.trim()) return;
    SES.sira.push(...ttsChunks(sesMetin(s)));
    if (!SES.on && SES.sira.length) sesSira();
  };
  return { ekle: (t) => {
    const m = t.slice(n).match(/^[\s\S]*[.!?:](?=\s)|^[\s\S]*\n/);
    if (m) {
      n += m[0].length;
      at(m[0]);
    }
  }, bitir: (t) => {
    if (tok !== SES.tok) return;
    at(t.slice(n));
    n = t.length;
    if (SES.on) SES.bit = bit;
    else bit();
  } };
}
const sesAc = () => {
  if (ttsOk()) try {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
    ttsPickVoice();
  } catch (e) {
  }
};
const KM_GUN = { "bugün": 0, "yarın": 1, "öbür gün": 2 };
const kmAdi = () => "(?:kebelek|kelebek|" + (mAd().toLocaleLowerCase("tr").replace(/[^a-zçğıöşüâîû0-9 ]/g, "").trim() || "kebelek") + ")";
const kmDuz = (t) => String(t || "").toLocaleLowerCase("tr").replace(/[’'`]/g, "").replace(/[.,!?;:]+(?=\s|$)/g, " ").replace(new RegExp("^\\s*(hey |hadi |lütfen )?" + kmAdi() + "\\s+"), "").replace(new RegExp("\\s+(lütfen|" + kmAdi() + ")\\s*$"), "").replace(/\s+/g, " ").trim();
function kmGun(t) {
  let m = t.match(/(^|\s)(bugüne|bugün|yarına|yarın|öbür güne|öbür gün)(?=\s|$)/);
  if (m) return { n: /^bug/.test(m[2]) ? 0 : /^yar/.test(m[2]) ? 1 : 2, t: t.replace(m[0], " ").trim() };
  m = t.match(/(^|\s)(pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar)(ye|ya|sine|na|)( gününe| günü|)(?=\s|$)/);
  if (!m) return null;
  const i = ["pazartesi", "salı", "çarşamba", "perşembe", "cuma", "cumartesi", "pazar"].indexOf(m[2]);
  return { n: (i - todayIdx() + 7) % 7, t: t.replace(m[0], " ").trim() };
}
const kmYer = (n) => {
  const d = addDays(/* @__PURE__ */ new Date(), n);
  return { wk: wkKey(mondayOf(d)), day: (d.getDay() + 6) % 7, ad: n === 0 ? "bugün" : n === 1 ? "yarın" : DAYS[(d.getDay() + 6) % 7].toLocaleLowerCase("tr") };
};
const kmKonu = (t) => {
  const g = guessTask(t), m = libraryMatch([{ text: t, subject: g.subject || "" }], libIndex()).tasks[0] || {};
  return m.topic ? { s: m.subject, k: m.topic } : null;
};
const kmSayfa = [[/program/, "program", "Programını"], [/oda(lar|)/, "odalar", "Odaları"], [/laboratuvar/, "lab", "Laboratuvarı"], [/defter|notlar/, "defter", "Defterini"], [/ilerleme|analiz|istatistik/, "ilerleme", "İlerlemeni"], [/satranç/, "satranc", "Satrancı"], [/kitaplı[kğ]|özetler/, "kitaplik", "Kitaplığı"], [/profil|ayar/, "profil", "Profilini"], [/yarış|düello/, "yaris", "Yarışı"], [/dershane/, "dershane", "Dershaneyi"], [/çalışma ekran/, "calis", "Çalışma ekranını"], [/ana sayfa|bugün sayfa/, "bugun", "Ana sayfayı"]];
function kmDaha(ad) {
  const L = stemWords(ad);
  let e = null, n = 0;
  NAV_MORE.forEach((m) => {
    if (m[5] && !m[5]()) return;
    const w = stemWords(typeof m[0] === "function" ? m[0]() : m[0]);
    if (w.length > n && L.length <= w.length + 1 && w.every((x) => L.some((y) => anlKok(x, y)))) {
      e = m;
      n = w.length;
    }
  });
  return e;
}
function komut(ham) {
  const t = kmDuz(ham);
  if (!t || t.length > 140) return null;
  const d = DB.d, bu = thisWeek(), di = todayIdx(), hoca = isTeacher();
  let m, x;
  const gor = (n) => {
    const y = kmYer(n), w = DB.week(y.wk);
    return { y, l: w ? w.tasks.filter((z) => z.day === y.day && !z.tk) : [] };
  }, dur = () => {
    if (!sureNow()) return false;
    sureToggle();
    return true;
  };
  if (/^(sus|sessiz ol|konuşma|kapat|kapan|görüşürüz|hoşça kal|teşekkürler bu kadar)$/.test(t)) return { y: "Görüşürüz.", kapat: 1 };
  if (/^(ne(ler)? yapabil(ir|iyor)sin|yardım|komutlar)( bana)?$/.test(t)) return { y: 'Sayaç başlatabilir, görevlerini okuyabilir, programına görev ekleyebilir, konu özeti, deney ya da test açabilirim. Örneğin "yarına 40 soru matematik ekle" ya da "basınç özetini aç" diyebilirsin.' };
  if (sdSuruyor() && /(kronometre|sayaç|sayacı|süreyi|odak turu|pomodoro|mola|durdur|duraklat)/.test(t)) return { y: "Sınıf denemen sürüyor, ".concat(Math.max(1, Math.round(exLeft() / 60)), " dakikan var. Süre herkeste aynı anda işler.") };
  if (/^saat kaç$/.test(t)) {
    const n = /* @__PURE__ */ new Date();
    return { y: "Saat ".concat(n.getHours(), ".").concat(String(n.getMinutes()).padStart(2, "0"), ".") };
  }
  if (/(yks|sınav)\S*( \S+)? (kaç gün|ne kadar)( kaldı| var)?$|^kaç gün kaldı$/.test(t)) return { y: "Sınava ".concat(daysLeft(), " gün var.") };
  if ((m = t.match(/^(?:(\d{1,3}) ?(?:dakika(?:lık)?|dk(?:lık)?) )?(?:odak|pomodoro|çalışma)(?: turu| sayacı| sayacını| süresi| süresini)? (?:başlat|aç|kur|başlasın)$/)) || (m = t.match(/^(\d{1,3}) ?(?:dakika|dk)(?:lık)? (?:sayaç|süre|zamanlayıcı) (?:başlat|kur|aç)$/))) {
    if (m[1]) {
      d.focus.focus = Math.max(5, Math.min(120, Number(m[1])));
    }
    if (sureNow()) dur();
    pmSetMode("focus");
    ui.fmode = "pm";
    pmStart();
    DB.save();
    sureRepaint();
    return { y: "".concat(d.focus.focus, " dakikalık odak turunu başlattım. Kolay gelsin."), kapat: 1, git: "#/odak" };
  }
  if (x = ortKomut(t)) return x;
  if (aktVar() && /^(telefon|tablet|bilgisayar)\S*( \S+)? (bağla|eşle|aktar)$|^(kare ?kodu?|qr kodu?)( aç| göster|)$|^telefonla (fotoğraf )?çek$/.test(t)) return { y: "Aktarım sayfasını açıyorum.", git: "#/aktar", kapat: 1 };
  if (/^((çalışma )?odam(ı|)|odanı)( aç| göster|)$/.test(t)) return { y: "Odayı açıyorum.", git: "#/odam", kapat: 1 };
  if (/^(kronometre|kronometreyi|süreyi|süre|sayacı|sayaç) (başlat|aç|çalıştır|devam ettir|başlasın)$/.test(t)) {
    ui.fmode = "sw";
    if (!SW().running) sureToggle();
    return { y: "Kronometreyi başlattım.", kapat: 1, git: "#/odak" };
  }
  if (/^(kronometreyi|süreyi|sayacı|odağı|odak turunu)? ?(durdur|duraklat|beklet)$/.test(t)) return { y: dur() ? "Süreyi duraklattım." : "Çalışan bir sayaç yok." };
  if (/^(bir |kısa |)(mola|ara)( ver| verelim| başlat| zamanı|)$/.test(t)) {
    ACT["kc-mola"]();
    return { y: "".concat(d.focus.brk, " dakikalık mola başladı.") };
  }
  if (!hoca && (m = t.match(/(.+) (ekle|yaz|koy|not et)$/)) && (x = kmGun(m[1])) && x.t.length > 2 && !/deftere|nota/.test(t)) {
    const y = kmYer(x.n), txt = sentence(x.t.replace(/^(benim |programıma |programa )/, "").replace(/ (programıma|programa|görevi|görev)$/, "")), g = guessTask(txt), n = libraryMatch([{ text: txt, label: txt, day: y.day, subject: g.subject, topic: "", type: g.type }], libIndex()).tasks[0];
    DB.ensureWeek(y.wk).tasks.push(Object.assign({ id: "m" + uid(), done: false, src: "el" }, n));
    DB.save();
    if (/^(bugun|program)$/.test(route.page)) render();
    return { y: "Ekledim: ".concat(ek(y.ad, "e", 0), " ").concat(txt, ".") };
  }
  if (!hoca && /^(yarım )?(kalan|yarım|biten?meyen) görevler(im|)(i|imi|) (yerleştir|taşı|dağıt|planla)$/.test(t)) {
    const l = kcKalan();
    if (!l.length) return { y: "Yarım kalan görevin yok." };
    const n = kcUygula(kcPlan(l).yer);
    kc().son = dayKey();
    DB.save();
    render();
    return { y: n ? "".concat(n, " görevi boş günlerine yerleştirdim. Beğenmezsen geri al de.") : "Bu haftanın günleri dolu; yerleştiremedim." };
  }
  if (!hoca && /^(hedefim(e|)( ne| nedir| ne kadar| kaç)?( net| puan)?( kaldı| lazım| gerek| var)?|hedef bölümüm( ne| nedir|))$/.test(t)) return hdSoz() ? { y: hdSoz(), git: "#/ilerleme/hedef" } : { y: "Henüz hedef bölüm seçmedin. Listeyi açıyorum.", git: "#/hedef", kapat: 1 };
  if (/^geri al$/.test(t)) {
    const n = kcGeriAl();
    render();
    return { y: n ? "Geri aldım." : "Geri alınacak bir şey yok." };
  }
  if (!hoca && (x = kmGun(t)) && /^(ne(ler)? var|ne yapacağım|ne çalışacağım|görevlerim( ne(ler)?)?|programım( ne| nasıl)?|programda ne var|hangi dersler var|neler yapmalıyım)$/.test(x.t)) {
    const g = gor(x.n), ac = g.l.filter((z) => !z.done);
    return { y: !g.l.length ? "".concat(sentence(g.y.ad), " için görev yok.") : !ac.length ? "".concat(sentence(g.y.ad), " için ").concat(g.l.length, " görevin hepsi bitti.") : "".concat(sentence(g.y.ad), " ").concat(ac.length, " görevin var: ").concat(joinTr(ac.slice(0, 6).map((z) => z.label || sentence(z.text)))).concat(ac.length > 6 ? " ve diğerleri" : "", ".") };
  }
  if (!hoca && /(bu hafta|bugün).*(ne kadar|kaç dakika|kaç saat).*(çalış|odaklan)/.test(t)) {
    const h = /bu hafta/.test(t), v = haftaVeri(bu);
    return { y: h ? "Bu hafta ".concat(fmtMin(v.dk), " çalıştın, ").concat(v.bitti.length, " görev bitirdin.") : "Bugün ".concat(fmtMin((d.stats.days[dayKey()] || {}).focus || 0), " çalıştın. Hedefin ").concat(fmtMin(v.hedef), ".") };
  }
  if (!hoca && /^(haftam nasıl(dı| geçti|)|haftamı (değerlendir|göster|aç)|haftalık (rapor|değerlendirme)(mi|yi|)( aç| göster|))$/.test(t)) {
    const v = haftaVeri(di < 2 ? wkKey(addDays(fromKey(bu), -7)) : bu);
    return { y: haftaSoz(v), git: "#/hafta/" + v.wk, kapat: 1 };
  }
  if (!hoca && /^(çalışmaya başla(yalım|)|ilk görevi (başlat|aç)|sıradaki görevi (başlat|aç)|hadi başlayalım|başlayalım)$/.test(t)) {
    const g = gor(0).l.find((z) => !z.done);
    if (!g) return { y: "Bugün açık görevin yok. İstersen serbest çalışalım.", git: "#/calis", kapat: 1 };
    return { y: "".concat(g.label || sentence(g.text), " ile başlıyoruz."), kapat: 1, f: () => calGorev(bu, g.id) };
  }
  if (!hoca && (m = t.match(/^(.+?) (?:görevi |görevini |)(bitti|bitirdim|tamamladım|tamamlandı|yaptım)$/))) {
    const a = stemWords(m[1]), g = gor(0).l.filter((z) => !z.done).map((z) => ({ z, n: stemWords((z.label || z.text) + " " + z.topic + " " + z.subject).filter((q) => a.includes(q)).length })).sort((p, q) => q.n - p.n)[0];
    if (g && g.n && a.length <= 8) {
      taskDone(bu, g.z.id, true);
      DB.save();
      if (route.page === "bugun") render();
      return { y: "Harika, ".concat(g.z.label || sentence(g.z.text), " tamamlandı.") };
    }
  }
  if ((m = t.match(/^(.+?) (?:konusunun |)özetini? (?:aç|göster|oku)$/)) && (x = searchAll(m[1]).find((z) => z.h.startsWith("#/konu/")))) return { y: "".concat(x.t, " özetini açıyorum."), git: x.h, kapat: 1 };
  if ((m = t.match(/^(.+?) deneyini? (?:aç|başlat|göster|yapalım)$/)) && typeof LAB !== "undefined") {
    x = searchAll(m[1]).find((z) => z.h.startsWith("#/lab/"));
    if (x) return { y: "".concat(x.t, " deneyini açıyorum."), git: x.h, kapat: 1 };
  }
  if (/^(soru çözelim|test aç|test çözelim|beni sına|günün soruları(nı aç|))$/.test(t)) return { y: "Bugünün 5 sorusunu açıyorum.", git: "#/test/gun", kapat: 1 };
  if ((m = t.match(/^(.+?)(?:den|dan|ten|tan| konusundan| hakkında| dersinden) (?:soru çözelim|test aç|test çözelim|soru aç|test yap)$/)) && (x = kmKonu(m[1]) || (canonSubject(m[1]) && SUBJ_ORDER.includes(canonSubject(m[1])) ? { s: canonSubject(m[1]), k: "" } : null))) return { y: "".concat(x.k || x.s, " sorularını açıyorum."), kapat: 1, f: () => ACT["kc-konu"]({ dataset: { k: x.s + "|" + x.k } }) };
  if (!hoca && /^(beni )?(sözlü yap|sözlüye kaldır|sözlü sınav( yap)?)$/.test(t)) {
    const g = todayTopics()[0];
    return { y: g ? "".concat(g.name, " konusundan sözlü yapıyorum.") : "Hangi konudan sorayım? Konuyu seç, başlayalım.", git: g ? "#/sozlu/" + encodeURIComponent(anlKey(g.subject, g.name)) : "#/asistan/ogretmen", kapat: 1 };
  }
  if (!hoca && (m = t.match(/^(?:beni )?(.+?)(?:den|dan|ten|tan| konusundan| konusunda| hakkında) (?:beni )?(?:sözlü yap|sözlüye kaldır|sözlü sınav yap)$/)) && (x = kmKonu(m[1]))) return { y: "".concat(x.k, " konusundan sözlü yapıyorum."), git: "#/sozlu/" + encodeURIComponent(anlKey(x.s, x.k)), kapat: 1 };
  if (!hoca && (m = t.match(/^(?:sana )?(.+?)(?: konusunu|[ıiuü]|y[ıiuü]|n[ıiuü]|) (?:sana )?(?:anlatayım|anlatacağım|anlatmak istiyorum|anlatabilir miyim)$/)) && (x = kmKonu(m[1]))) return { y: "Dinliyorum. Bana ".concat(x.k, " konusunu anlat."), git: "#/anlat/" + encodeURIComponent(anlKey(x.s, x.k)), kapat: 1 };
  if (/^(maskotumu|maskotu|maskot|evrimi|evrimini|gardırobu|gardırop|kostümler|kostümleri|kostüm)( aç| göster| değiştir| izle|)$/.test(t)) return { y: "Gardırobumu açıyorum.", git: "#/kebelek", kapat: 1 };
  if (!hoca && /^(kaçıncı seviyedeyiz|kaçıncı seviyedeyim|seviyen kaç|seviyem kaç|seviyemiz kaç|kaç xp(m var|im var|imiz var|)|seviye)$/.test(t)) {
    const s = mkSev();
    return { y: "".concat(s.lv, ". seviyedeyiz.").concat(s.kal ? " ".concat(s.lv + 1, ". seviyeye ").concat(s.kal, " XP kaldı.") : ""), git: "#/kebelek" };
  }
  if (/^(temayı|temamı) (değiştir|tasarla|aç|düzenle)$|^(yeni tema|temalar|temaları)( yap| tasarla| aç| göster|)$/.test(t)) return { y: "Temaları açıyorum.", git: "#/tema", kapat: 1 };
  if (m = t.match(/^(koyu|karanlık|gece|açık|aydınlık|gündüz) (?:tema|tem|mod|görünüm)(?:a geç|ya geç|u aç|ı aç|yı aç|)(?: aç| geç| yap|)$/)) {
    d.profile.theme = /koyu|karanlık|gece/.test(m[1]) ? "dark" : "light";
    DB.save();
    applyTheme();
    return { y: d.profile.theme === "dark" ? "Koyu görünüme geçtim." : "Açık görünüme geçtim." };
  }
  if ((m = t.match(/^(.+?)( sayfasını| sayfası|) (aç|göster|git)$/)) && m[1].split(" ").length <= 3) {
    x = kmSayfa.find((z) => z[0].test(m[1]));
    if (x && NAV.some((n) => n.id === x[1])) return { y: "".concat(x[2], " açıyorum."), git: "#/" + x[1], kapat: 1 };
    if (x = kmDaha(m[1])) return { y: "Açıyorum.", git: x[1], kapat: 1 };
  }
  return null;
}
const komutGit = (r) => {
  if (r.f) r.f();
  else if (r.git) go(r.git);
};
const SES_DUR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2.6" style="fill:currentColor;stroke:none"/></svg>', SES_ORNEK = ["Yarın ne var?", "25 dakika odak başlat", "Yarına 20 soru kimya ekle", "Beni sına"];
const SES_MIK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
function sesHal(h, y) {
  const el = SES.el;
  if (!el) return;
  SES.hal = h;
  el.dataset.h = h;
  const m = { dinle: "ok", dusun: "think", konus: "happy", bekle: "ok", hata: "think" }[h];
  $(".ses-m", el).innerHTML = mascotSVG(m, 176);
  $(".ses-d", el).textContent = y || { dinle: "Dinliyorum…", dusun: "Düşünüyorum…", konus: "Konuşuyorum", bekle: "Konuşmak için dokun" }[h] || "";
  const b = $(".ses-b", el);
  b.innerHTML = h === "konus" || h === "dusun" ? SES_DUR : h === "dinle" ? '<span class="ses-ses" aria-hidden="true"><i></i><i></i><i></i></span>' : SES_MIK;
  b.setAttribute("aria-label", h === "dinle" ? "Dinlemeyi bitir" : h === "konus" ? "Sustur" : h === "dusun" ? "Durdur" : "Konuş");
}
function sesTur() {
  if (!SES.el) return;
  const sen = $(".ses-sen", SES.el);
  sen.textContent = "";
  sesHal("dinle");
  sesDinle({ ara: (t) => {
    sen.textContent = t;
  }, son: (t) => {
    sen.textContent = t;
    sesCevap(t);
  }, hata: (k) => {
    if (!SES.el) return;
    if (k === "no-speech") sesHal("bekle", "Seni duyamadım. Konuşmak için dokun");
    else sesHal("hata", SES_HATA[k] || "Şu an dinleyemiyorum. Yeniden dene.");
  } });
}
function sesDe(t, bit) {
  if (!SES.el) return;
  $(".ses-y", SES.el).innerHTML = mdLite(t);
  sesHal("konus");
  sesOku(t, bit || sesDevam);
}
function sesDevam() {
  if (!SES.el) return;
  if (SES.surekli && SES_SR && !document.hidden) sesTur();
  else sesHal("bekle");
}
function sesCevap(t) {
  return __async(this, null, function* () {
    if (!SES.el) return;
    SES.kes = null;
    const r = komut(t);
    if (r) {
      if (r.kapat && (r.git || r.f)) {
        sesDe(r.y, () => {
          sesKapat();
          komutGit(r);
        });
        return;
      }
      sesDe(r.y, r.kapat ? sesKapat : null);
      return;
    }
    if (!AI.ready()) {
      sesDe(Cloud.enabled && !Cloud.uid && DB.d.ai.engine === "bulut" ? "Bunu cevaplamam için hesabına giriş yapman gerekiyor. Sayaç, görev, özet ve test komutları hesapsız da çalışır." : "Bunu cevaplamam için önce yapay zekâyı seçmen gerekiyor.", () => sesHal("bekle"));
      return;
    }
    sesHal("dusun");
    const ak = sesAkis(sesDevam), kut = $(".ses-y", SES.el);
    kut.innerHTML = "";
    CH.ses = true;
    let kesik = false;
    SES.kes = () => {
      kesik = true;
    };
    const f = (s, son, err) => {
      if (!SES.el) return;
      if (err) {
        CH.akis = null;
        if (!kesik) sesDe(err, () => sesHal("bekle"));
        return;
      }
      if (s) kut.innerHTML = mdLite(s);
      if (s && !kesik) {
        if (SES.hal !== "konus") sesHal("konus");
        ak.ekle(s);
      }
      if (son) {
        CH.akis = null;
        if (!kesik) ak.bitir(s);
      }
    };
    if (CH.busy) {
      if (CH.ctrl) CH.ctrl.abort();
      for (let i = 0; i < 40 && CH.busy; i++) yield new Promise((r2) => setTimeout(r2, 50));
      if (!SES.el || kesik) return;
    }
    CH.akis = f;
    try {
      yield chSend(t);
    } finally {
      CH.ses = false;
      if (CH.akis === f) {
        CH.akis = null;
        if (SES.el && SES.hal === "dusun") sesHal("bekle");
      }
    }
  });
}
function sesKonus() {
  if (SES.el) return;
  sesAc();
  const el = SES.el = document.createElement("div");
  el.className = "ses";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", MASCOT.name + " ile konuşma");
  el.innerHTML = '<header><button class="icon-btn" data-act="ses-kapat" aria-label="Kapat">'.concat(I.close, "</button><strong>").concat(esc(MASCOT.name), ' ile konuş</strong><button class="icon-btn" data-act="ses-ayar" aria-label="Ses ayarları">').concat(I.gear, '</button></header>\n    <div class="ses-o"><div class="ses-m" aria-hidden="true"></div><p class="ses-d" role="status"></p><p class="ses-sen"></p><div class="ses-y"><p class="hint">Bir konu sor ya da şunları dene:</p><div class="ses-or">').concat(SES_ORNEK.map((o) => '<button class="fchip" data-act="ses-ornek">'.concat(o, "</button>")).join(""), '</div></div></div>\n    <footer><button class="ses-b" data-act="ses-dugme"></button><p class="hint">Sesini yazıya tarayıcın çevirir; Ders Özetim ses kaydı tutmaz. <a href="#/asistan/sor" data-act="ses-yaz">Yazarak sor</a></p></footer>');
  document.body.appendChild(el);
  document.body.classList.add("locked");
  SES.odak = document.activeElement;
  $(".ses-b", el).focus();
  if (SES_SR) sesTur();
  else sesHal("hata", SES_HATA.yok);
}
function sesKapat() {
  const el = SES.el;
  if (!el) return;
  SES.el = null;
  CH.akis = null;
  if (SES.hal === "dusun" && CH.ctrl) CH.ctrl.abort();
  sesBirak();
  sesSus();
  el.remove();
  if (!sheetEl) document.body.classList.remove("locked");
  if (SES.odak && SES.odak.isConnected) SES.odak.focus();
}
function sesAyar() {
  const vs = ttsOk() ? speechSynthesis.getVoices().filter((v) => /^tr([-_]|$)/i.test(v.lang)) : [], sv = (TTS.voice || vs.length && ttsPickVoice() || {}).name;
  const box = openSheet("Ses ayarları", '<p class="f-h">Okuma hızı</p><div class="seg small">'.concat(TTS_RATES.map((r) => '<button class="seg-b'.concat(TTS.rate() === r ? " on" : "", '" data-r="').concat(r, '">').concat(String(r).replace(".", ","), "×</button>")).join(""), '</div>\n    <p class="f-h">Ses</p>').concat(vs.length ? '<div class="opts">'.concat(vs.map((v) => '<label class="opt'.concat(sv === v.name ? " on" : "", '"><input type="radio" name="sesv" value="').concat(esc(v.name), '"').concat(sv === v.name ? " checked" : "", "><span><strong>").concat(esc(v.name.replace(/^Microsoft |\s*-\s*Turkish.*$/g, "")), "</strong></span></label>")).join(""), "</div>") : '<p class="hint">Bu cihazda Türkçe okuma sesi yok; varsayılan ses kullanılır. Cihazın dil ayarlarından Türkçe metin okuma sesini indirebilirsin.</p>', '\n    <label class="switch-row"><input type="checkbox" id="ses-sur"').concat(SES.surekli ? " checked" : "", '><span><strong>Cevaptan sonra yeniden dinle</strong><span class="hint">Kapatırsan her soruda düğmeye dokunursun.</span></span></label>'));
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-r]");
    if (b) {
      TTS.setRate(Number(b.dataset.r));
      $$("[data-r]", box).forEach((y) => y.classList.toggle("on", y === b));
    }
  });
  box.addEventListener("change", (e) => {
    if (e.target.name === "sesv") {
      TTS.voice = vs.find((v) => v.name === e.target.value) || TTS.voice;
      try {
        localStorage.setItem("dersozetim.tts.ses", TTS.voice.name);
      } catch (x) {
      }
      $$(".opt", box).forEach((l) => l.classList.toggle("on", l.querySelector("input").checked));
      sesOku("Merhaba, sesim böyle.");
    } else if (e.target.id === "ses-sur") SES.surekli = e.target.checked;
  });
}
function sesYaz(b) {
  if (SES.rec) {
    const r = SES.rec;
    try {
      r.stop();
    } catch (e) {
    }
    return;
  }
  const ta = $("#ch-t");
  if (!ta) return;
  const on = ta.value ? ta.value.replace(/\s*$/, " ") : "", yaz = (t) => {
    ta.value = on + t.charAt(0).toLocaleUpperCase("tr") + t.slice(1);
    ta.dispatchEvent(new Event("input"));
  }, bit = () => {
    b.classList.remove("on");
    b.setAttribute("aria-label", "Sesle yaz");
  };
  b.classList.add("on");
  b.setAttribute("aria-label", "Dinlemeyi bitir");
  sesDinle({ ara: yaz, son: (t) => {
    yaz(t);
    bit();
    ta.focus();
  }, hata: (k) => {
    bit();
    toast(k === "no-speech" ? "Seni duyamadım." : SES_HATA[k] || "Şu an dinleyemiyorum.");
  } });
}
Object.assign(ACT, {
  "ses-ac": () => sesKonus(),
  "ses-kapat": () => sesKapat(),
  "ses-ayar": () => {
    sesBirak();
    sesSus();
    sesHal("bekle");
    sesAyar();
  },
  "ses-yaz": (el, e) => {
    if (e) e.preventDefault();
    sesKapat();
    go("#/asistan/sor");
  },
  "ses-dugme": () => {
    const h = SES.hal;
    if (h === "dinle") {
      const r = SES.rec;
      if (r) try {
        r.stop();
      } catch (e) {
      }
    } else if (h === "konus") {
      if (SES.kes) SES.kes();
      sesSus();
      sesHal("bekle");
    } else if (h === "dusun") {
      if (SES.kes) SES.kes();
      CH.akis = null;
      if (CH.ctrl) CH.ctrl.abort();
      sesHal("bekle");
    } else sesTur();
  },
  "ses-ornek": (el) => {
    const t = el.textContent;
    sesBirak();
    sesAc();
    $(".ses-sen", SES.el).textContent = t;
    sesCevap(t);
  },
  "ch-mik": (el) => sesYaz(el),
  "ch-oku": (el) => {
    if (el.classList.contains("on")) {
      sesSus();
      return;
    }
    const m = CH.msgs[Number(el.dataset.i)];
    if (!m) return;
    sesAc();
    sesOku(m.text, () => {
      el.classList.remove("on");
      el.textContent = "Sesli oku";
    });
    el.classList.add("on");
    el.textContent = "Durdur";
  }
});
document.addEventListener("keydown", (e) => {
  if (SES.el && !sheetEl && e.key === "Escape") sesKapat();
}, true);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && SES.el) {
    sesBirak();
    sesSus();
    sesHal("bekle");
  }
});
window.addEventListener("hashchange", () => {
  if (!SES.el) sesSus();
});
if (ttsOk()) speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => {
  let ad = "";
  try {
    ad = localStorage.getItem("dersozetim.tts.ses") || "";
  } catch (e) {
  }
  const v = ad && speechSynthesis.getVoices().find((x) => x.name === ad);
  if (v) TTS.voice = v;
});
