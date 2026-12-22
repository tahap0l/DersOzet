/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
Object.assign(I, {
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/></svg>',
  grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/></svg>',
  quiz: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="m7.5 9 1.3 1.3L11 8M13.5 9h3M7.5 15l1.3 1.3L11 14M13.5 15h3"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z"/></svg>',
  knight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20h11M8 20c0-4 2-5 3.5-7.5L9 12l-2 1.5L5.5 11 9 6.5C10 5 11.5 4 13.5 4c3 0 5 2.5 5 6v10"/></svg>',
  chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V4M4 20h16"/><path d="m7 15 4-4 3 3 5-6"/></svg>',
  cards: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7.5" y="3.5" width="12" height="14" rx="2.5"/><path d="M4.5 8v10a2.5 2.5 0 0 0 2.5 2.5h8"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.500L19 7.500"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'
});
const NAV = [
  { id: "bugun", label: "Bugün", icon: I.sun, g: "gun", t: "sinif", k: "ana sayfa anasayfa bugünkü görevler seri hava" },
  { id: "program", label: "Program", icon: I.cal, g: "gun", t: "ben", k: "haftalık plan excel görev takvim" },
  { id: "odak", label: "Odak", icon: I.timer, g: "gun", t: "ders", k: "pomodoro sayaç kronometre mola süre" },
  { id: "ilerleme", label: "İlerleme", icon: I.chart, g: "gun", t: "ben", k: "istatistik grafik konu takibi" },
  { id: "calis", label: "Çalışma ekranı", kisa: "Çalış", icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M12 4.5v15M12 12h8.5"/></svg>', g: "calis", t: "ders", k: "video pdf defter yan yana bölünmüş ekran masa çalışmaya başla" },
  { id: "test", label: "Soru çöz", kisa: "Soru", icon: I.quiz, g: "calis", t: "ders", k: "test soru bankası günün beş sorusu" },
  { id: "defter", label: "Defter", icon: I.notebook, g: "calis", t: "ben", k: "not notlar çizim" },
  { id: "kaynak", label: "Kaynaklarım", kisa: "Kaynak", icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.500h4v14H4zM8 5.500h4v14H8z"/><path d="m13 7.200 3.800-1.100 3.600 12.700-3.800 1.100z"/></svg>', g: "calis", t: "ben", k: "kamp oynatma listesi playlist youtube kitap soru bankası barkod sayfa test" },
  { id: "kitaplik", label: "Kitaplık", icon: I.book, g: "calis", t: "ders", k: "konu özetleri özet konu anlatımı" },
  { id: "lab", label: "Laboratuvar", kisa: "Lab", icon: I.flask, g: "calis", t: "ders", k: "deney deneyler animasyon 3b model simülasyon" },
  { id: "asistan", label: "Asistan", icon: I.spark, g: "calis", t: "ders", k: "yapay zeka kebelek soru sor fotoğraf" },
  { id: "arkadaslar", label: "Arkadaşlar", kisa: "Arkadaş", get icon() {
    return SI_ARK;
  }, g: "birlikte", t: "sinif", sos: "arkadas", k: "arkadaş ekle kod davet dürt birlikte çalışma durumu" },
  { id: "odalar", label: "Odalar", icon: I.rooms, g: "birlikte", t: "sinif", k: "çalışma odası arkadaş görüntülü sesli ders" },
  { id: "yaris", label: "Yarış", icon: I.bolt, g: "birlikte", t: "ben", k: "günün sorusu düello sıralama" },
  { id: "satranc", label: "Satranç", icon: I.knight, g: "birlikte", t: "ben", k: "oyun bulmaca" },
  { id: "dershane", label: "Dershane", icon: I.school, g: "birlikte", t: "sinif", k: "sınıf hoca kod okul kurs" },
  { id: "kebelek", get label() {
    return mAd();
  }, icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.500C10.500 5.500 6.500 3.500 4.300 4.700 2.200 6 3 11 5.600 12.600c-2.300 1.300-2.400 5 0 6.300 2.700 1.400 5.700-1.600 6.400-5M12 9.500c1.500-4 5.500-6 7.700-4.800 2.100 1.300 1.300 6.300-1.300 7.900 2.300 1.300 2.400 5 0 6.300-2.700 1.400-5.700-1.600-6.400-5M12 8v11M12 8 10.300 4.700M12 8l1.700-3.300"/></svg>', g: "diger", t: "diger", k: "kebelek maskot evrim seviye xp puan kostüm kıyafet gardırop kanat renk çerçeve yumurta tırtıl koza hayvan" },
  { id: "medya", label: "Müzik ve video", kisa: "Müzik", icon: I.music, g: "diger", t: "diger", k: "youtube spotify şarkı" },
  { id: "admin", label: "Yönetici", icon: I.shield, g: "diger", t: "diger", admin: true },
  { id: "profil", label: "Profil", icon: I.user, g: "diger", t: "diger", k: "hesap ayarlar şifre tema renk koyu bildirim yedek çıkış" }
];
const NAV_G = {
  student: [["gun", "Her gün"], ["calis", "Çalış"], ["birlikte", "Birlikte"], ["diger", "Diğer"]],
  teacher: [["sinif", "Sınıfın"], ["ders", "Derste kullan"], ["ben", "Kendin için"], ["diger", "Diğer"]]
};
const NAV_BAR = { student: ["bugun", "program", "test", "odalar"], teacher: ["bugun", "dershane", "odalar", "lab"] };
const SES_MIK_M = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
const NAV_MORE = [
  ["Yanlış defteri", "#/yanlis", I.pen, "Defter", "yanlışlarım tekrar hata"],
  ["Bilgi kartları", "#/kartlar", I.cards, "Defter", "kart ezber flashcard tekrar"],
  ["Kampların", "#/kaynak/kamp", I.play, "Kaynaklarım", "youtube oynatma listesi kamp video takip", () => !isTeacher()],
  ["Kitapların", "#/kaynak/kitap", I.book, "Kaynaklarım", "kitap barkod isbn soru bankası test sayfa takip", () => !isTeacher()],
  ["Deneme çöz", "#/deneme", I.check, "İlerleme", "dijital optik form pdf deneme cevap anahtarı işaretle net hesapla", () => !isTeacher()],
  ["Çalışma kayıtları", "#/kayit", I.timer, "Odak", "süre düzelt kayıt ekle unuttum sayaç"],
  ["Cihazlar arası aktar", "#/aktar", I.aktar, "Defter", "qr kare kod telefon tablet bilgisayar fotoğraf gönder yazı canlı çizim eşle bağla", () => Cloud.enabled],
  ["Odam", "#/odam", I.oda, "Odak", "sanal çalışma odası oda döşe eşya mobilya xp harca dekor"],
  ["Ortam sesleri", "#/odam/ses", I.music, "Odak", "yağmur dalga ateş kafe kuş rüzgar tren beyaz gürültü odak sesi lofi"],
  ["Günün sorusu", "#/yaris/gunun", I.bolt, "Yarış", "günlük soru"],
  [() => "".concat(mAd("e"), " sor"), "#/asistan/sor", I.spark, "Asistan", "yapay zeka sohbet fotoğraf çözüm chat"],
  [() => "Konuyu ".concat(mAd("e"), " anlat"), "#/asistan/ogretmen", I.chat, "Asistan", "öğretmen modu anlatım değerlendir feynman", () => !isTeacher()],
  ["Sözlü sınav", "#/asistan/ogretmen", SES_MIK_M, "Asistan", "sözlü sesli soru cevap öğretmen", () => !isTeacher()],
  ["Program oluştur", "#/asistan/plan", I.cal, "Asistan", "plan yap çalışma planı"],
  ["Özet çıkar", "#/asistan/ozet", I.book, "Asistan", "konu özeti yeni özet"],
  ["Yapay zekâ ayarları", "#/asistan/ayar", I.gear, "Asistan", "model ollama internetsiz"],
  ["Deneme netlerin", "#/ilerleme/deneme", I.chart, "İlerleme", "net deneme sınav gir"],
  ["Konu takibi", "#/ilerleme/konular", I.target, "İlerleme", "konular tyt ayt müfredat biten"],
  ["Konu ağacı", "#/ilerleme/agac", I.target, "İlerleme", "ön koşul önkoşul sıradaki konu nereden başlamalıyım temel eksik harita", () => !isTeacher()],
  ["Hedef bölümün", "#/ilerleme/hedef", I.target, "İlerleme", "üniversite bölüm hedef kaç net gerekli"],
  ["Taban puanları", "#/hedef", I.target, "Hedef", "üniversite bölüm sıralama tercih atlas kontenjan"],
  ["Puan hesaplama", "#/ilerleme/hedef", I.target, "İlerleme", "yks puanı tahmin hesapla obp"],
  ["Yıllık çalışma takvimi", "#/ilerleme/analiz", I.chart, "İlerleme", "analiz ısı haritası konu başarı yanlış nedenleri soru süresi"],
  ["Haftalık sıralama", "#/ilerleme/siralama", I.medal, "İlerleme", "arkadaş liderlik"],
  ["Çalışma arkadaşı bul", "#/esles", I.rooms, "Arkadaşlar", "eşleş eşleştirme birlikte çalış partner", () => sosVar("eslesme") && !isTeacher()],
  ["Sınıf denemesi", "#/sdeneme", I.quiz, "Dershane", "deneme sınavı canlı eş zamanlı simülasyon dijital optik rapor karne kurum", () => sdVar() && Cloud.school.some((m) => m.class_id || m.role !== "student")],
  ["Bekleyen öğrenci soruları", "#/sorular", I.chat, "Dershane", "hocaya soru cevapla öğrenci", () => sosVar("forum") && isTeacher()],
  ["Mini oyunlar", "#/oyun", I.play, "Yarış", "oyun mola"],
  ["Harita oyunu", "#/oyun/harita", I.play, "Mini oyunlar", "il iller türkiye şehir"],
  ["Hızlı okuma", "#/oyun/hiz", I.play, "Mini oyunlar", "paragraf okuma hızı"],
  ["Satranç bulmacaları", "#/satranc/bulmaca", I.knight, "Satranç", "mat"],
  ["Satranç dersleri", "#/satranc/ders", I.knight, "Satranç", "öğren kurallar"],
  ["Tema tasarla", "#/tema", I.spark, "Profil", "renk koyu açık karanlık görünüm arka plan duvar kağıdı yazı tipi desen"],
  ["Ana ekrana ekle", "#/kur", I.phone, "Profil", "yükle uygulama indir kur telefon"]
];
const navDar = () => {
  let v = "";
  try {
    v = localStorage.getItem("dersozetim.menu") || "";
  } catch (e) {
  }
  return v ? v === "dar" : innerWidth < 1100;
};
const RAIL_IC = (dar) => '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.500 4.500v15"/><path d="'.concat(dar ? "m13.500 9.500 2.500 2.500-2.500 2.500" : "M16 9.500 13.500 12l2.500 2.500", '"/></svg>');
const navWide = () => matchMedia("(min-width: 900px)").matches;
const navKind = () => isTeacher() ? "teacher" : "student";
function navPages() {
  return NAV.filter((t) => (t.id !== "odalar" && t.id !== "dershane" || Cloud.enabled) && (!t.admin || Cloud.isAdmin) && (!t.sos || sosVar(t.sos)));
}
function navBar() {
  const all = navPages(), saved = DB.d.profile.bar, ok = (id) => all.some((t) => t.id === id);
  const ids = (Array.isArray(saved) && saved.length ? saved : NAV_BAR[navKind()]).filter(ok).slice(0, 4);
  NAV_BAR[navKind()].concat(["bugun", "program", "odak", "defter"]).forEach((id) => {
    if (ids.length < 4 && ok(id) && !ids.includes(id)) ids.push(id);
  });
  return ids.map((id) => all.find((t) => t.id === id));
}
function navActive() {
  const p = route.page;
  return p === "konu" ? "kitaplik" : /^(kamp|kitap)$/.test(p) ? "kaynak" : /^(kayit|odam)$/.test(p) ? "odak" : p === "deneme" ? "ilerleme" : /^(anlat|sozlu)$/.test(p) ? "asistan" : /^(oda|katil)$/.test(p) ? "odalar" : /^(esles|ekle)$/.test(p) ? "arkadaslar" : /^(gonderi|sinav|sdeneme|sorular)$/.test(p) ? "dershane" : /^(yanlis|not|tekrar|kartlar)$/.test(p) ? "defter" : p === "aktar" ? "defter" : p === "oyun" ? "yaris" : /^(kur|tema)$/.test(p) ? "profil" : /^(hafta|hedef)$/.test(p) ? "ilerleme" : p;
}
function navCount(id) {
  if (id === "arkadaslar" || id === "dershane") return sosSayi(id);
  if (id === "defter" && !isTeacher()) return (typeof NT !== "undefined" ? NT.due().length : 0) + (typeof ktDueAll === "function" ? ktDueAll() : 0);
  if (id === "yaris" && !isTeacher() && typeof QZ !== "undefined" && QZ.st && !QZ.st.answered) return 1;
  return 0;
}
const navBadge = (id) => {
  const n = navCount(id);
  return n ? '<b class="nav-n" aria-label="'.concat(n, ' bekliyor">').concat(n > 99 ? "99+" : n, "</b>") : "";
};
const ODAK_B = '<span class="tab-b" id="tab-odak-b" hidden></span>';
function renderNav(show) {
  const nav = $("#tabbar");
  renderNav.on = !!show;
  document.body.classList.toggle("has-nav", !!show);
  const dar = navWide() && navDar();
  document.body.classList.toggle("dar", !!show && dar);
  if (!show) {
    nav.hidden = true;
    return;
  }
  nav.hidden = false;
  const on = navActive();
  if (navWide()) {
    const p = DB.d.profile, top = nav.querySelector(".rail-list"), keep = top ? top.scrollTop : 0, ip = (t) => dar ? ' data-tip="'.concat(esc(t), '" data-yan') : "";
    nav.innerHTML = '<div class="rail-top"><a class="rail-brand" href="#/bugun" aria-label="Ders Özetim">'.concat(mascotSVG("ok", 34, 1), '<span>Ders Özetim</span></a><button class="rail-tg" data-act="menu-dar" aria-expanded="').concat(!dar, '" aria-label="').concat(dar ? "Menüyü genişlet" : "Menüyü daralt", '"').concat(ip("Menüyü genişlet"), ">").concat(RAIL_IC(dar), '</button></div>\n      <button class="rail-find" data-act="menu-find"').concat(ip("Ara (Ctrl K)"), ">").concat(I.search, '<span>Ara</span><kbd>Ctrl K</kbd></button>\n      <div class="rail-list">').concat(NAV_G[navKind()].map(([g, name]) => {
      const ts = navPages().filter((t) => t[isTeacher() ? "t" : "g"] === g && t.id !== "profil");
      return ts.length ? '<p class="rail-h">'.concat(name, "</p>") + ts.map((t) => '<a class="tab'.concat(on === t.id ? " on" : "", '" href="#/').concat(t.id, '"').concat(on === t.id ? ' aria-current="page"' : "").concat(ip(t.label), ">").concat(t.icon, "<span>").concat(t.label, "</span>").concat(t.id === "odak" ? ODAK_B : navBadge(t.id), "</a>")).join("") : "";
    }).join(""), '</div>\n      <a class="rail-me').concat(on === "profil" ? " on" : "", '" href="').concat(isGuest() ? "#/giris" : "#/profil", '"').concat(on === "profil" ? ' aria-current="page"' : "").concat(ip(isGuest() ? "Giriş yap ya da hesap aç" : "Profil ve ayarlar"), ">").concat(avBen(), "<span><strong>").concat(esc(p.name ? firstName(p.name) : "Profil"), "</strong><span>").concat(isGuest() ? "Giriş yap ya da hesap aç" : "Profil ve ayarlar", "</span></span></a>");
    const list = nav.querySelector(".rail-list");
    list.scrollTop = keep;
    const cur = nav.querySelector(".tab.on");
    if (cur && !keep && cur.offsetTop + cur.offsetHeight > list.clientHeight + list.offsetTop) list.scrollTop = cur.offsetTop - list.offsetTop - 80;
    return;
  }
  const bar = navBar(), inBar = bar.some((t) => t.id === on), odak = bar.some((t) => t.id === "odak");
  const rest = navPages().filter((t) => !bar.includes(t)).reduce((n, t) => n + navCount(t.id), 0);
  nav.innerHTML = bar.map((t) => '<a class="tab'.concat(on === t.id ? " on" : "", '" href="#/').concat(t.id, '"').concat(on === t.id ? ' aria-current="page"' : "", ">").concat(t.icon, "<span>").concat(t.kisa || t.label, "</span>").concat(t.id === "odak" ? ODAK_B : navBadge(t.id), "</a>")).join("") + '<button class="tab'.concat(inBar ? "" : " on", '" data-act="menu-open" aria-haspopup="dialog">').concat(I.grid, "<span>Menü</span>").concat(odak ? "" : ODAK_B).concat(rest ? '<b class="nav-n dot" aria-hidden="true"></b>' : "", "</button>");
}
matchMedia("(min-width: 900px)").addEventListener("change", () => {
  renderNav(renderNav.on);
  surePaint();
});
let navIdx = null;
function searchIndex() {
  const out = [], add = (t, h, icon, s, k, w) => out.push({ t, h, icon, s, w, tw: stemWords(t), kw: stemWords((s || "") + " " + (k || "")) });
  navPages().forEach((p) => add(p.label, "#/" + p.id, p.icon, "Sayfa", p.k, 3));
  NAV_MORE.filter((m) => !m[5] || m[5]()).forEach((m) => add(typeof m[0] === "function" ? m[0]() : m[0], m[1], m[2], m[3], m[4], 3));
  allTopics().forEach((t) => add(t.name, "#/konu/" + encodeURIComponent(t.slug), I.book, (t.subject ? t.subject + ", " : "") + "konu özeti", "", 2));
  if (typeof LAB !== "undefined") LAB.sims.forEach((x) => add(x.title, "#/lab/" + x.id, I.flask, x.subject + ", deney", (x.blurb || "") + (x.d3 ? " 3b model" : ""), 2));
  if (typeof tsTopics === "function") tsTopics().forEach((x) => add(x.topic, "#/test/" + encodeURIComponent(x.subject + "|" + x.topic), I.quiz, x.subject + ", soru çöz", "", 1));
  if (typeof NT !== "undefined") (NT.list || []).forEach((n) => {
    const t = n.title || n.topic;
    if (t) add(t, "#/not/" + n.id, I.pen, n.kind === "wrong" ? "Yanlış defterin" : "Notun", (n.subject || "") + " " + (n.topic || ""), 1);
  });
  return out;
}
function searchAll(text) {
  const q = stemWords(text);
  if (!q.length) return [];
  navIdx = navIdx || searchIndex();
  const one = (x, a) => {
    let best = 0;
    x.tw.forEach((w, i) => {
      best = Math.max(best, w === a ? 10 : w.startsWith(a) ? 8 - Math.min(i, 2) : w.length >= 4 && a.startsWith(w) ? 6 : a.length >= 3 && w.includes(a) ? 3 : 0);
    });
    if (best < 5) x.kw.forEach((w) => {
      best = Math.max(best, w === a ? 5 : a.length >= 2 && w.startsWith(a) ? 4 : 0);
    });
    return best;
  };
  return navIdx.map((x) => {
    let s = 0;
    for (const a of q) {
      const v = one(x, a);
      if (!v) return null;
      s += v;
    }
    return { x, s: s / q.length + x.w * 0.6 - x.tw.length * 0.05 };
  }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 24).map((r) => r.x);
}
const menuRow = (x) => '<li><a class="mn-r" href="'.concat(esc(x.h), '">').concat(x.icon, "<span><strong>").concat(esc(x.t), "</strong><span>").concat(esc(x.s || ""), "</span></span></a></li>");
function menuResults(text) {
  const t = text.trim(), r = searchAll(t);
  const ask = '<li><a class="mn-r" href="#/asistan/sor" data-act="menu-ask">'.concat(I.spark, "<span><strong>").concat(mAd("e"), " sor: ").concat(esc(t.slice(0, 60)), '</strong><span>Yapay zekâ cevaplar</span></span></a></li>\n    <li><a class="mn-r" href="#/asistan/ozet/').concat(encodeURIComponent("|" + t), '">').concat(I.book, "<span><strong>Bu konunun özetini çıkar</strong><span>Yapay zekâ hazırlar</span></span></a></li>");
  return (r.length ? "" : '<p class="hint">“'.concat(esc(t), "” için hazır sonuç yok.</p>")) + '<ul class="mn-res">'.concat(r.map(menuRow).join("")).concat(r.length < 6 && t.length > 2 ? ask : "", "</ul>");
}
function menuGroups() {
  const on = navActive(), teach = isTeacher();
  return NAV_G[navKind()].map(([g, name]) => {
    const ts = navPages().filter((t) => t[teach ? "t" : "g"] === g);
    return ts.length ? '<h3 class="mn-h">'.concat(name, '</h3><div class="mn-grid">').concat(ts.map((t) => '<a class="mn-t'.concat(on === t.id ? " on" : "", '" href="#/').concat(t.id, '"').concat(on === t.id ? ' aria-current="page"' : "", '><span class="mn-i">').concat(t.icon).concat(navBadge(t.id), "</span><span>").concat(t.label, "</span></a>")).join(""), "</div>") : "";
  }).join("") + (navWide() ? "" : '<button class="link sm mn-edit" data-act="bar-edit">Alt çubuktaki sayfaları seç</button>');
}
function menuSheet(find) {
  navIdx = null;
  if (typeof tsLoad === "function") tsLoad().then(() => {
    navIdx = null;
  }, () => {
  });
  const box = openSheet(find && navWide() ? "Ara" : "Menü", '<div class="mn">\n    <div class="mn-q">'.concat(I.search, '<input id="mn-q" class="input" type="search" placeholder="Sayfa, konu ya da deney ara" aria-label="Ara" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"').concat(find ? " autofocus" : "", '></div>\n    <div id="mn-b">').concat(menuGroups(), "</div></div>"));
  const q = $("#mn-q", box), body = $("#mn-b", box);
  q.addEventListener("input", () => {
    body.innerHTML = q.value.trim() ? menuResults(q.value) : menuGroups();
    box.scrollTop = 0;
  });
  box.addEventListener("keydown", (e) => {
    const links = $$(".mn-r", body), i = links.indexOf(document.activeElement);
    if (e.key === "Enter" && e.target === q && links[0]) {
      e.preventDefault();
      links[0].click();
    } else if (e.key === "ArrowDown" && links.length) {
      e.preventDefault();
      links[Math.min(links.length - 1, i + 1)].focus();
    } else if (e.key === "ArrowUp" && i >= 0) {
      e.preventDefault();
      if (i) links[i - 1].focus();
      else q.focus();
    }
  });
  box.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (a && !a.dataset.act && a.getAttribute("href") === location.hash) closeSheet();
  });
}
function barSheet() {
  let pick = navBar().map((t) => t.id);
  const box = openSheet("Alt çubuk", '<p class="hint">En çok kullandığın 4 sayfayı sırayla seç. Diğerleri Menü\'de durur.</p><div class="mn-grid" id="be-g"></div>\n    <div class="row"><button class="btn primary" id="be-go">Kaydet</button><button class="btn" id="be-x">İlk hâline dön</button></div>');
  const paint = () => {
    $("#be-g", box).innerHTML = navPages().map((t) => {
      const n = pick.indexOf(t.id);
      return '<button class="mn-t'.concat(n < 0 ? "" : " pick", '" data-b="').concat(t.id, '" aria-pressed="').concat(n >= 0, '"><span class="mn-i">').concat(t.icon).concat(n < 0 ? "" : '<b class="nav-n">'.concat(n + 1, "</b>"), "</span><span>").concat(t.label, "</span></button>");
    }).join("");
    $("#be-go", box).disabled = pick.length !== 4;
  };
  $("#be-g", box).addEventListener("click", (e) => {
    const b = e.target.closest("[data-b]");
    if (!b) return;
    const id = b.dataset.b;
    if (pick.includes(id)) pick = pick.filter((x) => x !== id);
    else if (pick.length < 4) pick.push(id);
    else {
      toast("4 sayfa seçili. Önce birini kaldır.");
      return;
    }
    paint();
    const again = $('[data-b="'.concat(id, '"]'), box);
    if (again) again.focus({ preventScroll: true });
  });
  $("#be-go", box).addEventListener("click", () => {
    DB.d.profile.bar = pick;
    DB.save();
    closeSheet();
    render();
    toast("Alt çubuk güncellendi");
  });
  $("#be-x", box).addEventListener("click", () => {
    delete DB.d.profile.bar;
    DB.save();
    closeSheet();
    render();
  });
  paint();
}
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k" && renderNav.on) {
    e.preventDefault();
    menuSheet(true);
  }
});
Object.assign(ACT, {
  "menu-open": () => menuSheet(false),
  "menu-find": () => menuSheet(true),
  "menu-dar": () => {
    const dar = !navDar(), b = document.body;
    try {
      localStorage.setItem("dersozetim.menu", dar ? "dar" : "genis");
    } catch (e) {
    }
    grTip(null);
    b.classList.add("ray-gec");
    renderNav(true);
    setTimeout(() => {
      b.classList.remove("ray-gec");
      window.dispatchEvent(new Event("resize"));
    }, 260);
    const t = $(".rail-tg");
    if (t) t.focus({ preventScroll: true });
  },
  "menu-ask": () => {
    ui.askDraft = ($("#mn-q") || {}).value || "";
    go("#/asistan/sor");
    closeSheet();
  },
  "bar-edit": () => barSheet()
});
