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
const SOS = { v: 0, kapali: {}, duyuru: [], gizli: /* @__PURE__ */ new Set(), ayarAt: 0, kutu: null, kutuAt: 0, ch: null, uid: "", fr: null, frAt: 0, frErr: "", frBusy: false };
const SOS_KEY = "dersozetim.sos";
const SOS_PARCA = { arkadas: "Arkadaşlar", eslesme: "Çalışma arkadaşı eşleştirme", forum: "Sınıf forumu ve hocaya soru", sinav: "Canlı mini sınav", deneme: "Sınıf denemesi", oda: "Çalışma odaları", yaris: "Günün sorusu, düello ve sıralama", satranc: "Satranç", ai: "Yapay zekâ" };
const SOS_SAYFA = { yaris: "yaris", satranc: "satranc" };
const SI_ARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.500" r="3.500"/><path d="M2.800 19.500c.6-3.400 3-5.200 6.200-5.200s5.600 1.800 6.200 5.200M16 5.400a3.200 3.200 0 0 1 0 6.200M18 14.800c1.800.7 2.900 2.300 3.200 4.700"/></svg>';
function dS() {
  const d = DB.d.sos = DB.d.sos && typeof DB.d.sos === "object" ? DB.d.sos : {};
  ["dy", "sn", "gr"].forEach((k) => {
    d[k] = d[k] || {};
  });
  return d;
}
const sosVar = (k) => SOS.v >= 21 && !(k && k in SOS.kapali);
const sosYok = (k) => emptyBlock(SOS.v < (k === "deneme" ? 22 : 21) ? "Bu bölüm hazırlanıyor" : "Bu bölüm şu an kapalı", SOS.v < (k === "deneme" ? 22 : 21) ? "Sunucu güncellenince burada açılacak." : esc(SOS.kapali[k] || "Kısa bir süre sonra yeniden dene."), '<a class="btn" href="#/bugun">Bugün\'e dön</a>');
const bekle = (t) => '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>'.concat(t || "Yükleniyor…", "</span></div>");
const hataYaz = (e) => {
  const m = String(e && e.message || "");
  return /fetch|network|load failed/i.test(m) || !m ? "Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene." : m;
};
function zaman(ts) {
  const d = new Date(ts), m = Math.floor((sunAt() - d.getTime()) / 6e4);
  return m < 1 ? "az önce" : m < 60 ? m + " dk önce" : m < 1440 ? Math.floor(m / 60) + " saat önce" : m < 10080 ? Math.floor(m / 1440) + " gün önce" : d.getDate() + " " + MONTHS[d.getMonth()] + (d.getFullYear() === (/* @__PURE__ */ new Date()).getFullYear() ? "" : " " + d.getFullYear());
}
function isYap(el, f) {
  return __async(this, null, function* () {
    if (el && el.disabled) return;
    if (el) el.disabled = true;
    try {
      return yield f();
    } catch (e) {
      toast(hataYaz(e));
      return false;
    } finally {
      if (el) el.disabled = false;
    }
  });
}
function sosAl(c) {
  const o = (v) => v && typeof v === "object" ? v : {};
  c = o(c);
  navIdx = null;
  SOS.v = Number(c.v) || 0;
  SOS.kapali = o(c.kapali);
  SOS.duyuru = Array.isArray(c.duyuru) ? c.duyuru : [];
  SOS.gizli = new Set(Array.isArray(c.gizli) ? c.gizli : []);
}
try {
  sosAl(JSON.parse(localStorage.getItem(SOS_KEY) || "null"));
} catch (e) {
}
function sosAyar() {
  return __async(this, null, function* () {
    if (!Cloud.sb) return;
    let c = null;
    const t0 = Date.now();
    try {
      c = yield Cloud.rpc("app_config");
    } catch (e) {
      if (!/^(PGRST202|42883)$/.test(e && e.code || "")) return;
    }
    if (c && c.simdi) {
      saatAyar(c.simdi, t0, Date.now());
      delete c.simdi;
    }
    const js = JSON.stringify(c || { v: 0 });
    SOS.ayarAt = Date.now();
    if (js === localStorage.getItem(SOS_KEY)) return;
    sosAl(c);
    try {
      localStorage.setItem(SOS_KEY, js);
    } catch (e) {
    }
    sosCiz(/^(bugun|arkadaslar|esles|odalar|dershane)$/);
  });
}
function sosCiz(re) {
  if (Cloud.booting) return;
  if (!sheetEl && (re || /^(bugun|arkadaslar|dershane)$/).test(route.page) && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) render();
  else renderNav(renderNav.on);
}
function sosBasla() {
  return sosAyar().then(() => {
    if (Cloud.uid && SOS.v >= 21) {
      sosDinle();
      sosKutu(true);
      durumYolla(true);
      sdBaslat();
      Cloud.pushProfile().catch(() => {
      });
    }
  });
}
function sosCikis() {
  sosSus();
  esKapat();
  sdDur();
  Object.assign(SOS, { kutu: null, kutuAt: 0, fr: null, frAt: 0, duyuru: SOS.duyuru.filter((d) => !d.ozel) });
  try {
    localStorage.removeItem(SOS_KEY);
  } catch (e) {
  }
}
const SOS_OLAY = ["istek", "arkadas", "ping", "esles", "begeni", "soru", "cevap", "duyuru", "sinav", "deneme", "mesaj"];
function sosDinle() {
  return __async(this, null, function* () {
    if (SOS.ch && SOS.uid === Cloud.uid) return;
    sosSus();
    SOS.uid = Cloud.uid;
    try {
      yield Cloud.sb.realtime.setAuth();
    } catch (e) {
    }
    const ch = SOS.ch = Cloud.sb.channel("kisi:" + SOS.uid, { config: { private: true } });
    SOS_OLAY.forEach((ev) => ch.on("broadcast", { event: ev }, (m) => sosHaber(ev, m && m.payload || {})));
    let kop = false;
    ch.subscribe((st) => {
      if (st === "SUBSCRIBED") {
        if (kop) sosKutu(true);
        kop = false;
      } else kop = true;
    });
  });
}
function sosSus() {
  const c = SOS.ch;
  SOS.ch = null;
  SOS.uid = "";
  if (c) try {
    Cloud.sb.removeChannel(c);
  } catch (e) {
  }
}
function sosHaber(ev, p) {
  const ad = String(p.name || "Biri"), t = String(p.title || "").slice(0, 60), ac = (h) => {
    SOS.th = h;
    return { label: "Aç", fn: () => go(h) };
  };
  if (ev === "esles") {
    esBuldu(p.id);
    return;
  }
  if (ev === "begeni") {
    if (ES.info && ES.info.id === p.match) esYenile();
    return;
  }
  if (ev === "istek") toast("".concat(ad, " seni arkadaş eklemek istiyor."), { label: "Bak", fn: () => go("#/arkadaslar") });
  if (ev === "arkadas") {
    toast("".concat(ad, " ile artık arkadaşsınız."));
    if (ES.info && ES.info.id === p.match) esYenile();
  }
  if (ev === "ping") {
    const x = pingYazi(p);
    if (x) toast(x.t, { label: x.d, fn: () => pingGit(p.id, x.h) });
    beep();
  }
  if (/^(soru|cevap|duyuru)$/.test(ev)) sfTaze();
  if (ev === "soru") toast("".concat(ad, " soru sordu: ").concat(t), ac("#/gonderi/" + p.id));
  if (ev === "cevap") {
    if (route.page === "gonderi" && route.arg === p.id) gnYukle(p.id, true);
    else toast("".concat(ad, " cevap yazdı: ").concat(t), ac("#/gonderi/" + p.id));
  }
  if (ev === "duyuru") toast("Duyuru: ".concat(t), ac("#/gonderi/" + p.id));
  if (ev === "sinav") toast("".concat(ad, " mini sınav açtı: ").concat(t), Object.assign(ac("#/sinav/" + p.id), { label: "Gir" }));
  if (ev === "deneme") sdHaber(p);
  if (ev === "mesaj") {
    sosAyar();
    return;
  }
  if (ev === "istek" || ev === "arkadas") {
    SOS.frAt = 0;
    if (route.page === "arkadaslar") frYukle(true);
  }
  sosKutu(true);
}
window.addEventListener("hashchange", () => {
  if (SOS.th && location.hash === SOS.th) {
    SOS.th = "";
    const t = $("#toast");
    if (t.classList.contains("act")) t.classList.remove("show", "act");
  }
});
function sosKutu(zorla) {
  return __async(this, null, function* () {
    if (!Cloud.uid || !sosVar() || !zorla && Date.now() - SOS.kutuAt < 45e3) return;
    if (SOS.kutuBusy) {
      if (zorla) SOS.kutuTek = true;
      return;
    }
    SOS.kutuBusy = true;
    SOS.kutuAt = Date.now();
    try {
      const k = yield Cloud.rpc("inbox", { p_since: dS().gor || null }), y = JSON.stringify(k);
      if (y !== SOS.kutuJs) {
        SOS.kutuJs = y;
        SOS.kutu = k;
        sosCiz();
      }
    } catch (e) {
    }
    SOS.kutuBusy = false;
    if (SOS.kutuTek) {
      SOS.kutuTek = false;
      sosKutu(true);
    }
  });
}
const kutuCevap = () => (SOS.kutu && SOS.kutu.cevap || []).map((x) => Object.assign({}, x, { n: Math.min(x.n, x.top - (dS().gr[x.id] || 0)) })).filter((x) => x.n > 0);
function sosSayi(id) {
  const k = SOS.kutu;
  if (!k || !sosVar()) return 0;
  return id === "arkadaslar" ? (k.istek || 0) + (k.ping || []).length : id === "dershane" ? (k.soru || 0) + kutuCevap().length + (k.sinav || []).length + sdSayi() : 0;
}
const PING_H = { dur: () => "#/odak", oda: (r) => r.length > 10 ? "#/oda/" + r : "#/katil/" + r, satranc: (r) => "#/satranc/katil/" + r, duello: (r) => "#/yaris/katil/" + r };
function pingYazi(p) {
  const ad = firstName(p.kim && p.kim.name) || "Arkadaşın", r = String(p.ref || "").replace(/[^\w-]/g, "");
  if (!PING_H[p.kind]) return null;
  return { h: PING_H[p.kind](r), d: p.kind === "dur" ? "Başla" : "Katıl", t: { dur: "".concat(ad, " seni dürttü: hadi çalışalım!"), oda: "".concat(ad, " seni “").concat(p.title || "çalışma", "” odasına çağırıyor."), satranc: "".concat(ad, " seninle satranç oynamak istiyor."), duello: "".concat(ad, " seni bilgi düellosuna çağırıyor.") }[p.kind] };
}
function pingGit(id, h) {
  if (SOS.kutu) SOS.kutu.ping = (SOS.kutu.ping || []).filter((p) => String(p.id) !== String(id));
  if (id) Cloud.rpc("ping_seen", { p_ids: [Number(id)] }).catch(() => {
  });
  if (h) go(h);
  else sosCiz();
}
function gelenKart() {
  const k = SOS.kutu, l = [];
  if (!k || !Cloud.uid || !sosVar()) return "";
  const satir = (ic, ad, alt, son) => '<li><span class="gk-i" aria-hidden="true">'.concat(ic, '</span><span class="gk-b"><strong>').concat(ad, "</strong>").concat(alt ? "<span>".concat(alt, "</span>") : "", "</span>").concat(son, "</li>"), dg = (h, t, a) => '<a class="btn sm'.concat(a ? " primary" : "", '" href="').concat(h, '">').concat(t, "</a>");
  sdSatirlar().forEach(([ad, alt, h, d, on]) => l.push(satir(SD_IC, ad, alt, dg(h, d, on))));
  (k.sinav || []).forEach((s) => l.push(satir(I.quiz, esc(s.title), "Mini sınav, ".concat(s.n, " soru. ").concat(s.durum === "acik" ? "Başladı!" : "Birazdan başlıyor."), dg("#/sinav/" + s.id, "Gir", 1))));
  (k.ping || []).forEach((p) => {
    const x = pingYazi(p);
    if (x) l.push(satir(avKisi(p.kim, "sm"), esc(x.t), zaman(p.at), '<button class="btn sm primary" data-act="ar-ping" data-id="'.concat(Number(p.id), '" data-h="').concat(esc(x.h), '">').concat(x.d, '</button><button class="icon-btn ghost sm" data-act="ar-ping" data-id="').concat(Number(p.id), '" aria-label="Kapat">').concat(I.close, "</button>")));
  });
  if (k.istek) l.push(satir(SI_ARK, k.istek === 1 ? "Bir arkadaşlık isteğin var" : "".concat(k.istek, " arkadaşlık isteğin var"), "", dg("#/arkadaslar", "Bak")));
  if (k.soru) l.push(satir(I.chat, "".concat(k.soru, " soru cevabını bekliyor"), "Öğrencilerin sordu", dg("#/sorular", "Cevapla", 1)));
  kutuCevap().forEach((c) => l.push(satir(I.chat, "“".concat(esc(c.title), "”"), c.n === 1 ? "Yeni bir cevap var" : "".concat(c.n, " yeni cevap var"), dg("#/gonderi/" + c.id, "Oku"))));
  if (k.forum && !isTeacher()) {
    const m = Cloud.school.find((x) => x.role === "student" && x.class_id);
    if (m) l.push(satir(I.school, "Sınıf forumunda ".concat(k.forum, " yeni gönderi"), "", dg("#/dershane/".concat(m.institution_id, "/").concat(m.class_id, "/forum"), "Bak")));
  }
  return l.length ? '<section class="block gk"><div class="block-head"><h2>Sana gelenler</h2></div><ul class="gk-l">'.concat(l.join(""), "</ul></section>") : "";
}
function duyuruBant() {
  const t = isTeacher(), l = SOS.duyuru.filter((d) => (d.hedef === "herkes" || d.hedef === (t ? "hoca" : "ogrenci")) && (d.tur === "bakim" || !dS().dy[d.id]));
  if (!l.length) return "";
  return l.slice(0, 3).map((d) => '<aside class="dy dy-'.concat(/^(yeni|uyari|bakim)$/.test(d.tur) ? d.tur : "bilgi", '"><span class="dy-i" aria-hidden="true">').concat(d.tur === "yeni" ? I.spark : d.tur === "bilgi" ? I.chat : I.shield, '</span><span class="dy-b"><strong>').concat(esc(d.title), "</strong>").concat(d.body ? "<span>".concat(esc(d.body), "</span>") : "").concat(/^(https:\/\/|#\/)/.test(d.link || "") ? '<a class="link sm" href="'.concat(esc(d.link), '"').concat(/^https/.test(d.link) ? ' target="_blank" rel="noopener"' : "", ">").concat(/^#/.test(d.link) ? "Aç" : "Bağlantıyı aç", "</a>") : "", "</span>").concat(d.tur === "bakim" ? "" : '<button class="icon-btn ghost sm" data-act="dy-kapat" data-id="'.concat(esc(d.id), '" aria-label="Duyuruyu kapat">').concat(I.close, "</button>"), "</aside>")).join("");
}
function gorTemiz(l) {
  if (!l || typeof l !== "object" || !Object.prototype.hasOwnProperty.call(CN_TUR, l.tur)) return null;
  const al = (L, v) => typeof v === "string" && Object.prototype.hasOwnProperty.call(L, v) ? v : "", sy = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v)) || a)), R = CN_TUR[l.tur].r;
  return { tur: l.tur, renk: (R.find((r) => r.id === l.renk) || R[0]).id, kanat: al(CN_KANAT, l.kanat), bas: al(CN_BAS, l.bas), goz: al(CN_GOZ, l.goz) || "yuvarlak", boyun: al(CN_BOYUN, l.boyun), sirt: al(CN_SIRT, l.sirt), el: al(CN_EL, l.el), cer: al(CN_CERCEVE, l.cer), lv: sy(l.lv, 1, 100), evre: sy(l.evre, 0, 6) };
}
const gorBen = () => {
  const g = mkGor(), o = { lv: g.lv };
  ["tur", "renk", "kanat", "bas", "goz", "boyun", "sirt", "el", "evre"].forEach((k) => {
    if (g[k]) o[k] = g[k];
  });
  const c = mkCer();
  if (c) o.cer = c;
  return o;
};
const gorImza = (l) => {
  l = l || {};
  return ["tur", "renk", "kanat", "bas", "goz", "boyun", "sirt", "el", "evre", "lv", "cer"].map((k) => l[k] || "").join("|");
};
function avKisi(k, cls, ruh) {
  const g = k && gorTemiz(k.look), c = cls ? " " + cls : "";
  return '<span class="av-w av-k'.concat(c, '" aria-hidden="true">').concat(g ? '<span class="avatar mk'.concat(c, '">').concat(cnSvg(g, ruh || "ok", 40), "</span>") : '<span class="avatar'.concat(c, '">').concat(avHarf(k && k.name), "</span>")).concat(g && g.cer ? cnCerceve(g.cer) : "", "</span>");
}
const DUR = { son: "", at: 0 };
function durumBul() {
  const n = sureNow(), f = sureFor(), ders = [f.s, f.k].filter(Boolean).join(": ");
  if (n && !(n.m === "pm" && T().mode !== "focus")) return ["calisiyor", n.m === "ex" ? n.ad : ders];
  const o = typeof Room !== "undefined" && Room.id && Room.room && Room.room.timer;
  if (o && o.running) return o.mode === "brk" ? ["mola", ""] : ["calisiyor", roomDoing() || ders];
  if (ES.info && ES.info.timer && ES.info.timer.on) return ["calisiyor", ES.info.ders || ""];
  return n ? ["mola", ""] : ["bos", ""];
}
function durumYolla(zorla) {
  if (!Cloud.uid || !DB.d.onboarded || !dS().durum || !sosVar("arkadas")) return;
  const [st, tx] = durumBul(), im = st + "|" + tx, sure = Date.now() - DUR.at;
  if (!zorla && im === DUR.son && (sure < 4 * 6e4 || document.hidden && st === "bos")) return;
  if (!zorla && sure < 5e3) return;
  DUR.son = im;
  DUR.at = Date.now();
  Cloud.rpc("status_set", { p_st: st, p_text: tx.slice(0, 80) }).catch(() => {
    DUR.son = "";
  });
}
setInterval(() => durumYolla(), 15e3);
function durumYazi(d) {
  if (!d) return null;
  const g = sunAt() - new Date(d.seen).getTime(), dk = Math.round((sunAt() - new Date(d.since).getTime()) / 6e4);
  if (g > 11 * 6e4) return { s: "", t: "Son görülme: " + zaman(d.seen) };
  return d.st === "calisiyor" ? { s: "on", t: "Çalışıyor".concat(d.text ? ": " + d.text : "").concat(dk > 2 ? " (" + fmtMin(dk) + ")" : "") } : d.st === "mola" ? { s: "mola", t: "Molada" } : { s: "bos", t: "Uygulamada" };
}
function frYukle(zorla) {
  return __async(this, null, function* () {
    if (SOS.frBusy || !zorla && (SOS.fr && Date.now() - SOS.frAt < 6e4 || Retry.wait("arkadas"))) return;
    SOS.frBusy = true;
    try {
      SOS.fr = yield Cloud.rpc("friend_list", { p_week: thisWeek() });
      SOS.frErr = "";
      SOS.frAt = Date.now();
      Retry.ok("arkadas");
    } catch (e) {
      SOS.frErr = "Arkadaş listesi alınamadı. İnternetini kontrol et.";
      Retry.fail("arkadas", /^arkadaslar$/, () => frYukle());
    }
    SOS.frBusy = false;
    if (route.page === "arkadaslar" && !sheetEl) render();
  });
}
const frLink = () => SHARE_URL + "#/ekle/" + SOS.fr.code;
const frBul = (id) => SOS.fr && SOS.fr.list.find((f) => f.id === id);
function arkadasView() {
  const bas = '<header class="page-head"><h1>Arkadaşlar</h1>'.concat(Cloud.uid && sosVar("arkadas") ? '<button class="btn sm primary" data-act="ar-ekle">Arkadaş ekle</button>' : "", "</header>");
  if (!Cloud.uid) return bas + needLogin("Arkadaş ekleyip birlikte çalışmak için hesabına giriş yap.");
  if (!sosVar("arkadas")) return bas + sosYok("arkadas");
  frYukle();
  const F = SOS.fr;
  if (!F) return bas + (SOS.frErr ? '<p class="err">'.concat(esc(SOS.frErr), '</p><div class="row"><button class="btn" data-act="ar-yenile">Tekrar dene</button></div>') : bekle("Arkadaşların yükleniyor…"));
  const sira = (f) => {
    const d = durumYazi(f.durum);
    return d ? { on: 0, mola: 1, bos: 2 }[d.s] != null ? { on: 0, mola: 1, bos: 2 }[d.s] : 3 : 4;
  };
  const L = F.list.slice().sort((a, b) => sira(a) - sira(b) || String(a.name).localeCompare(b.name, "tr")), oneri = frOneri();
  const satir = (f) => {
    const d = durumYazi(f.durum), h = f.hafta;
    return '<li class="ar">'.concat(avKisi(f, "", d && d.s === "on" ? "happy" : "ok"), '<button class="ar-b" data-act="ar-ac" data-u="').concat(f.id, '"><strong>').concat(esc(f.name || "Öğrenci"), "</strong>").concat(d ? '<span class="ar-d '.concat(d.s, '">').concat(esc(d.t), "</span>") : "", '<span class="hint">').concat(h && (h.dk || h.soru || h.gorev) ? "Bu hafta " + [h.dk ? fmtMin(h.dk) : "", h.soru ? h.soru + " soru" : "", h.gorev ? h.gorev + " görev" : ""].filter(Boolean).join(", ") : esc(whoTag(f)), '</span></button><button class="btn sm" data-act="ar-cagir" data-u="').concat(f.id, '">Çağır</button></li>');
  };
  return "".concat(bas, "\n  ").concat(F.gelen.length ? '<section class="block"><div class="block-head"><h2>Arkadaşlık istekleri</h2></div><ul class="ar-l">'.concat(F.gelen.map((k) => '<li class="ar">'.concat(avKisi(k), '<span class="ar-b"><strong>').concat(esc(k.name), '</strong><span class="hint">').concat(esc(whoTag(k) || zaman(k.at)), '</span></span><button class="btn sm primary" data-act="ar-cevap" data-u="').concat(k.id, '" data-ok="1">Kabul et</button><button class="btn sm" data-act="ar-cevap" data-u="').concat(k.id, '">Sil</button></li>')).join(""), "</ul></section>") : "", '\n  <section class="block"><div class="block-head"><h2>Arkadaşların</h2>').concat(L.length ? '<span class="hint">'.concat(L.length, ' kişi</span><button class="icon-btn ghost sm" data-act="ar-yenile" aria-label="Yenile">').concat(I.refresh, "</button>") : "", "</div>\n    ").concat(L.length ? '<ul class="ar-l">'.concat(L.map(satir).join(""), "</ul>") : '<p>Arkadaşına kodunu ya da bağlantını gönder. Ekleyince birbirinizin haftalık çalışmasını görür, odaya, satranca ve düelloya çağırırsınız.</p><div class="row"><button class="btn primary" data-act="ar-paylas">'.concat(I.share, 'Bağlantımı gönder</button><button class="btn" data-act="ar-ekle">Kod yaz</button></div>'), "\n    ").concat(F.giden.length ? '<p class="hint">Cevap beklenen: '.concat(F.giden.map((k) => "".concat(esc(k.name), ' <button class="link sm" data-act="ar-cevap" data-u="').concat(k.id, '">geri al</button>')).join(", "), "</p>") : "", "</section>\n  ").concat(sosVar("eslesme") && !isTeacher() ? '<a class="c-promo" href="#/esles"><span class="c-ic es-i" aria-hidden="true">'.concat(SI_ARK, "</span><span><strong>Çalışma arkadaşı bul</strong><span>Şu an çalışmak isteyen biriyle eşleş, ortak sayaçla birlikte çalışın.</span></span>").concat(I.next, "</a>") : "", "\n  ").concat(oneri.length ? '<section class="block"><div class="block-head"><h2>Tanıdıkların</h2><span class="hint">sınıfından ve odalarından</span></div><ul class="ar-l">'.concat(oneri.map((r) => '<li class="ar">'.concat(avKisi(r), '<span class="ar-b"><strong>').concat(esc(r.name || "Öğrenci"), '</strong><span class="hint">').concat(r.in_class ? "Sınıf arkadaşın" : "Oda arkadaşın", '</span></span><button class="btn sm" data-act="ar-iste" data-u="').concat(r.user_id, '">Ekle</button></li>')).join(""), "</ul></section>") : "", '\n  <section class="block"><div class="block-head"><h2>Paylaşım</h2></div>\n    <label class="switch-row"><input type="checkbox" data-act="ar-durum"').concat(dS().durum ? " checked" : "", '><span><strong>Çalışma durumumu göster</strong><span class="hint">Açarsan arkadaşların çalışırken hangi derse baktığını görür. İstediğin an kapatabilirsin.</span></span></label>\n    <label class="switch-row"><input type="checkbox" data-act="lb-hide"').concat(DB.d.profile.rankHidden ? "" : " checked", '><span><strong>Haftalık çalışmamı göster</strong><span class="hint">Arkadaş listesinde ve sıralamada bu haftaki süren görünür.</span></span></label>\n    <div class="codebox"><div><p class="cb-l">Arkadaş kodun</p><p class="cb-c">').concat(esc(F.code), '</p></div><div class="cb-a"><button class="btn sm" data-act="ar-paylas">Paylaş</button><button class="link sm" data-act="ar-kod">Yenile</button></div></div>\n    ').concat(F.engel.length ? '<p class="hint">Engellediklerin: '.concat(F.engel.map((k) => "".concat(esc(k.name), ' <button class="link sm" data-act="ar-engelkaldir" data-u="').concat(k.id, '">engeli kaldır</button>')).join(", "), "</p>") : "", "</section>");
}
function frOneri() {
  if (typeof LB === "undefined" || isTeacher()) return [];
  if (!LB.rows) lbLoad();
  const F = SOS.fr, var1 = new Set(F.list.concat(F.gelen, F.giden, F.engel).map((k) => k.id));
  return (LB.rows || []).filter((r) => !r.me && !var1.has(r.user_id)).slice(0, 6);
}
function arSheet(id) {
  const f = frBul(id);
  if (!f) return;
  const d = durumYazi(f.durum), h = f.hafta || {}, g = gorTemiz(f.look);
  const box = openSheet(f.name, '<div class="ar-ust">'.concat(g ? cnSvg(g, d && d.s === "on" ? "happy" : "ok", 104) : avKisi(f, "lg"), "<p>").concat([whoTag(f), g && f.kind !== "teacher" ? g.lv + ". seviye" : ""].filter(Boolean).map(esc).join(", "), "</p>").concat(d ? '<p class="ar-d '.concat(d.s, '">').concat(esc(d.t), "</p>") : "", "</div>\n    ").concat(f.hafta ? '<ul class="ge-s"><li><strong>'.concat(fmtMin(h.dk || 0), "</strong>bu hafta</li><li><strong>").concat(h.soru || 0, "</strong>soru</li><li><strong>").concat(h.seri || 0, "</strong>gün seri</li></ul>") : '<p class="hint">Haftalık çalışmasını paylaşmıyor ya da bu hafta henüz başlamadı.</p>', '\n    <div class="row"><button class="btn primary" data-k="cagir">Çağır</button><button class="btn" data-k="dur">Dürt</button></div>\n    <ul class="menu"><li><button data-k="sikayet"><span>Şikâyet et</span></button></li><li><button data-k="cikar"><span>Arkadaşlıktan çıkar</span></button></li><li><button class="danger" data-k="engel"><span>Engelle</span><span class="mv">Sana ulaşamaz</span></button></li></ul>'));
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"), k = b && b.dataset.k;
    if (!k) return;
    if (k === "cagir") return arCagir(id);
    if (k === "dur") return arPing(id, "dur", "", b).then((ok) => {
      if (ok) closeSheet();
    });
    if (k === "sikayet") return sikayetSheet({ uid: id, ad: f.name });
    if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.firstElementChild.textContent = "Emin misin? Tekrar dokun";
      return;
    }
    isYap(b, () => __async(this, null, function* () {
      yield Cloud.rpc("friend_remove", { p_user: id, p_block: k === "engel" });
      closeSheet();
      toast("".concat(f.name, " ").concat(k === "engel" ? "engellendi" : "arkadaşlarından çıkarıldı"));
      frYukle(true);
    }));
  });
}
function arPing(id, kind, ref, el) {
  return __async(this, null, function* () {
    return isYap(el, () => __async(this, null, function* () {
      yield Cloud.rpc("ping_send", { p_to: id, p_kind: kind, p_ref: ref || "" });
      const f = frBul(id);
      toast("".concat(ek(firstName(f && f.name) || "Arkadaşın", "e"), " haber gitti."));
      return true;
    }));
  });
}
function arCagir(id) {
  const f = frBul(id), ad = firstName(f && f.name), oda = typeof Room !== "undefined" && Room.id && Room.room && Room.room.code ? Room.room : null;
  const box = openSheet("".concat(ek(ad, "i"), " çağır"), '<div class="opts">\n    '.concat(oda ? '<button class="opt" data-k="buoda"><span><strong>'.concat(esc(oda.name), "</strong><span>Şu an bulunduğun odaya gelsin</span></span></button>") : "", "\n    ").concat(sosVar("oda") ? '<button class="opt" data-k="oda"><span><strong>Birlikte çalışmaya</strong><span>İkiniz için bir oda açılır: ortak sayaç, sohbet, ses ve tahta</span></span></button>' : "", '\n    <button class="opt" data-k="satranc"><span><strong>Satranç oynamaya</strong><span>Renkler rastgele seçilir</span></span></button>\n    ').concat(isTeacher() ? "" : '<button class="opt" data-k="duello"><span><strong>Bilgi düellosuna</strong><span>5 karışık soru, hızlı olan daha çok puan alır</span></span></button>', '\n    <button class="opt" data-k="dur"><span><strong>Sadece dürt</strong><span>“Hadi çalışalım” haberi gider</span></span></button></div>'));
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"), k = b && b.dataset.k;
    if (!k) return;
    if (k === "dur") return arPing(id, "dur", "", b).then((ok) => {
      if (ok) closeSheet();
    });
    isYap(b, () => __async(this, null, function* () {
      let ref, h;
      if (k === "buoda") {
        ref = oda.id;
        h = "#/oda/" + ref;
      }
      if (k === "oda") {
        const r = yield Cloud.rpc("create_room", { p_name: "".concat(firstName(DB.d.profile.name), " ve ").concat(ad).slice(0, 60), p_inst: null, p_class: null });
        RL.list = null;
        ref = r.id;
        h = "#/oda/" + r.id;
      }
      if (k === "satranc") {
        const r = yield Cloud.rpc("chess_new", { p_color: "r" }), o = Array.isArray(r) ? r[0] : r;
        ref = o.code;
        h = "#/satranc/oyun/" + o.id;
      }
      if (k === "duello") {
        const o = qzRow(yield Cloud.rpc("duel_new", { p_cat: "karisik" }));
        QZ.list = null;
        ref = o.code;
        h = "#/yaris/duello/" + o.id;
      }
      yield Cloud.rpc("ping_send", { p_to: id, p_kind: k === "buoda" ? "oda" : k, p_ref: ref });
      closeSheet();
      toast("".concat(ek(ad, "e"), " davet gitti."));
      go(h);
    }));
  });
}
const SIKAYET = ["Hakaret ya da zorbalık", "Uygunsuz içerik", "Kişisel bilgi istedi", "Sürekli rahatsız ediyor", "Başka bir şey"];
function sikayetSheet(o) {
  const box = openSheet("Şikâyet et", "<p>".concat(esc(o.ad || "Bu kişi"), ' hakkında ne oldu?</p><div class="opts">').concat(SIKAYET.map((t, i) => '<label class="opt"><input type="radio" name="rp" value="'.concat(t, '"').concat(i ? "" : " checked", "><span><strong>").concat(t, "</strong></span></label>")).join(""), '</div>\n    <textarea id="rp-t" rows="2" maxlength="250" placeholder="İstersen kısaca anlat"></textarea><div class="row"><button class="btn primary" id="rp-go">Gönder</button></div>\n    <p class="hint">').concat(o.match ? "Kişi engellenir, bir daha eşleşmezsiniz. " : "", "Tehlikedeysen ya da biri seni tehdit ediyorsa bir yetişkine ve gerekirse 112'ye haber ver.</p>"));
  $("#rp-go", box).addEventListener("click", (e) => isYap(e.currentTarget, () => __async(this, null, function* () {
    const ek1 = $("#rp-t", box).value.trim();
    yield Cloud.rpc("report_add", { p_user: o.uid, p_reason: ((box.querySelector('input[name="rp"]:checked') || {}).value || "") + (ek1 ? ": " + ek1 : ""), p_post: o.post || null, p_reply: o.reply || null, p_match: o.match || null });
    closeSheet();
    toast("Şikâyetin alındı.");
    if (o.bitti) o.bitti();
  })));
}
function arEkle(kod, uid2, el) {
  return __async(this, null, function* () {
    return isYap(el, () => __async(this, null, function* () {
      const r = yield Cloud.rpc("friend_add", { p_code: kod || null, p_user: uid2 || null });
      toast({ gonderildi: "".concat(ek(r.name, "e"), " istek gönderildi."), bekliyor: "".concat(ek(r.name, "e"), " zaten istek göndermiştin."), zaten: "".concat(r.name, " zaten arkadaşın."), oldu: "".concat(r.name, " ile artık arkadaşsınız.") }[r.durum] || "Tamam");
      frYukle(true);
      return r;
    }));
  });
}
function ekleView() {
  const kod = (route.arg || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10), bas = '<header class="page-head"><h1>Arkadaş ekle</h1></header>';
  if (!Cloud.uid) return bas + needLogin("Arkadaşını eklemek için giriş yap; sonra bu sayfa kendiliğinden devam eder.");
  if (!sosVar("arkadas")) return bas + sosYok("arkadas");
  return "".concat(bas, '<section class="block ek-k">').concat(mascotSVG("happy", 96), '<p>Bu bağlantının sahibi seninle birlikte çalışmak istiyor.</p><p class="cb-c">').concat(esc(kod), '</p><div class="row"><button class="btn primary" data-act="ar-linkekle" data-kod="').concat(esc(kod), '">Arkadaşlık isteği gönder</button><a class="btn" href="#/arkadaslar">Vazgeç</a></div></section>');
}
function katilView() {
  const kod = (route.arg || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10), bas = '<header class="page-head"><h1>Odaya katıl</h1></header>';
  if (!Cloud.uid) return bas + needLogin("Çalışma odasına girmek için hesabına giriş yap; sonra bu sayfa kendiliğinden devam eder.");
  return "".concat(bas, '<section class="block ek-k">').concat(mascotSVG("happy", 96), '<p>Arkadaşın seni birlikte çalışmaya çağırıyor. Kamera ve mikrofonun sen açana kadar kapalı kalır.</p><p class="cb-c">').concat(esc(kod), '</p><div class="row"><button class="btn primary" data-act="ar-linkoda" data-kod="').concat(esc(kod), '">Odaya gir</button><a class="btn" href="#/odalar">Vazgeç</a></div></section>');
}
const ES = { d: "bos", t0: 0, z: 0, n: 0, info: null, ch: null, tick: 0, soz: [], var1: false, dk: null };
const ES_SOZ = ["Merhaba! 👋", "Başlayalım mı?", "Süper gidiyoruz 💪", "Kısa mola?", "Devam! 🔥", "Bende bitti ✅", "Teşekkürler 🙏"];
const esAyar = () => {
  const e = dS().es = dS().es || {};
  e.dk = [25, 50, 90].includes(e.dk) ? e.dk : 25;
  e.kim = e.kim || (Cloud.school.length ? "okul" : "herkes");
  if (e.kim === "okul" && !Cloud.school.length) e.kim = "herkes";
  return e;
};
const esDers = () => [...new Set(mufList(DB.d.profile.track).map((x) => x.subject))];
function esView() {
  const bas = '<a class="back" href="#/arkadaslar">'.concat(I.back, 'Arkadaşlar</a><header class="page-head"><h1>Çalışma arkadaşı bul</h1></header>');
  if (!Cloud.uid) return bas + needLogin("Eşleşmek için hesabına giriş yap.");
  if (isTeacher()) return bas + emptyBlock("Eşleştirme öğrenciler içindir", "Öğrencilerinle ders odasında çalışabilirsin.", '<a class="btn" href="#/odalar">Odalara git</a>');
  if (!sosVar("eslesme")) return bas + sosYok("eslesme");
  return "".concat(bas, '<div id="es">').concat(esIc(), "</div>");
}
function esIc() {
  if (ES.d === "var" && ES.info) return esOda();
  if (ES.d === "ara") {
    const sn = Math.floor((Date.now() - ES.t0) / 1e3);
    return '<section class="block es-a"><div class="es-ik"><span>'.concat(mascotSVG("ok", 92), '</span><i aria-hidden="true"></i><span class="es-kim" aria-hidden="true">?</span></div><p class="es-t" role="status">Sana uygun biri aranıyor</p><p class="hint"><span id="es-sn">').concat(pmFmt(sn), "</span>").concat(ES.n ? ", şu an ".concat(ES.n, " kişi daha arıyor") : "", "</p>").concat(sn > 45 ? '<p class="hint">Şu an uygun kimse yok gibi. Aramaya devam ederken '.concat(esAyar().kim === "okul" ? "“Herkes” seçeneğini deneyebilir ya da " : "", "bir arkadaşını çağırabilirsin.</p>") : "", '<div class="row"><button class="btn" data-act="es-dur">Vazgeç</button><a class="btn" href="#/arkadaslar">Arkadaş çağır</a></div></section>');
  }
  const e = esAyar(), cip = (k, v, t, on) => '<button class="fchip'.concat(on ? " on" : "", '" data-act="es-sec" data-k="').concat(k, '" data-v="').concat(esc(v), '" aria-pressed="').concat(on, '">').concat(t, "</button>");
  return '<section class="block"><p>Aynı anda çalışmak isteyen bir öğrenciyle eşleşirsin. Ortak bir sayaç açılır, biri başlatınca ikinizde de başlar.</p>\n    <p class="f-h" id="es-l1">Ne çalışacaksın?</p><div class="chips" role="group" aria-labelledby="es-l1">'.concat(cip("ders", "", "Fark etmez", !e.ders)).concat(esDers().map((d) => cip("ders", d, esc(d), e.ders === d)).join(""), '</div>\n    <p class="f-h" id="es-l2">Ne kadar?</p><div class="chips" role="group" aria-labelledby="es-l2">').concat([25, 50, 90].map((d) => cip("dk", d, d + " dakika", e.dk === d)).join(""), "</div>\n    ").concat(Cloud.school.length ? '<p class="f-h" id="es-l3">Kiminle?</p><div class="chips" role="group" aria-labelledby="es-l3">'.concat(cip("kim", "okul", "Yalnız dershanemden", e.kim === "okul")).concat(cip("kim", "herkes", "Herkes", e.kim === "herkes"), "</div>") : "", '\n    <div class="row"><button class="btn primary" data-act="es-ara">Eşleş</button></div></section>\n    <p class="hint safety">Karşındaki yalnızca adını (soyadın olmadan), sınıfını, çalıştığın dersi ve maskotunu görür. Yazışma, ses ve görüntü yoktur; hazır cümleler gönderilir. İkiniz de isterseniz arkadaş olursunuz.</p>');
}
const esCiz = () => {
  const el = $("#es");
  if (el) el.innerHTML = esIc();
  if (typeof roomMiniPaint === "function") roomMiniPaint();
};
function esAra() {
  return __async(this, null, function* () {
    if (ES.d !== "ara") return;
    const e = esAyar();
    try {
      const r = yield Cloud.rpc("match_find", { p_subject: e.ders || "", p_dk: e.dk, p_scope: e.kim });
      if (ES.d !== "ara") {
        if (!r || !r.id) Cloud.rpc("match_cancel").catch(() => {
        });
        return;
      }
      ES.hata = 0;
      if (r && r.id) return esGir(r);
      ES.n = r && r.n || 0;
      esCiz();
    } catch (x) {
      if (ES.d !== "ara") return;
      ES.hata = (ES.hata || 0) + 1;
      if (/hakkın|sınıfını|öğrenciler|kapalı|kısıtl/.test(x.message || "") || ES.hata > 4) {
        ES.d = "bos";
        clearInterval(ES.tick);
        esCiz();
        toast(hataYaz(x));
        return;
      }
    }
    clearTimeout(ES.z);
    ES.z = setTimeout(esAra, 4e3);
  });
}
function esBuldu(id) {
  return __async(this, null, function* () {
    if (ES.info && ES.info.id === id) return;
    try {
      const r = yield Cloud.rpc("match_info", { p_id: id });
      if (r && !r.bitti && ES.d === "ara") esGir(r);
    } catch (e) {
    }
  });
}
function esGir(r) {
  clearTimeout(ES.z);
  clearInterval(ES.tick);
  Object.assign(ES, { d: "var", info: r, soz: [], var1: false, dk: ortakDk() });
  r.ders = esAyar().ders || "";
  r.timer = esTemiz(r.timer);
  beep();
  if (navigator.vibrate) try {
    navigator.vibrate(60);
  } catch (e) {
  }
  toast("".concat(r.kisi.name, " ile eşleştin."), route.page === "esles" ? null : { label: "Git", fn: () => go("#/esles") });
  const ch = ES.ch = Cloud.sb.channel("esles:" + r.id, { config: { private: true, presence: { key: Cloud.uid }, broadcast: { self: false } } });
  ch.on("presence", { event: "sync" }, () => {
    const v = Object.keys(ch.presenceState()).some((k) => k !== Cloud.uid);
    if (v !== ES.var1) {
      ES.var1 = v;
      if (v) ES.geldi = 1;
      esCiz();
    }
  }).on("broadcast", { event: "sayac" }, ({ payload }) => {
    if (ES.info && payload) {
      ES.info.timer = esTemiz(payload);
      esTick();
      esCiz();
    }
  }).on("broadcast", { event: "soz" }, ({ payload }) => {
    const t = ES_SOZ[payload && payload.i];
    if (t) esSoz(t);
  }).on("broadcast", { event: "bitti" }, () => esBitti()).subscribe((st) => {
    if (st === "SUBSCRIBED") ch.track({ at: Date.now() }).catch(() => {
    });
  });
  ES.tick = setInterval(esTick, 500);
  esCiz();
  if (route.page === "esles") window.scrollTo(0, 0);
}
function esYenile() {
  return __async(this, null, function* () {
    if (!ES.info) return;
    try {
      const r = yield Cloud.rpc("match_info", { p_id: ES.info.id });
      if (r && ES.info && r.id === ES.info.id) {
        ES.info = Object.assign(r, { timer: Object.keys(r.timer || {}).length ? esTemiz(r.timer) : ES.info.timer, ders: ES.info.ders });
        esCiz();
      }
    } catch (e) {
    }
  });
}
const esTemiz = (t) => t && typeof t === "object" ? { on: !!t.on, end: rtSay(t.end, 0, 9e15, 0), left: t.left == null ? null : rtSay(t.left, 0, 36e3, 0), bitti: t.bitti ? 1 : 0 } : {};
const esKalan = () => {
  const m = ES.info, t = m.timer || {};
  return t.on ? Math.max(0, (t.end - sunAt()) / 1e3) : t.left != null ? t.left : m.dk * 60;
};
function esTick() {
  if (ES.d === "ara") {
    const s = $("#es-sn");
    if (s) s.textContent = pmFmt((Date.now() - ES.t0) / 1e3);
    return;
  }
  const m = ES.info;
  if (!m) return;
  const t = m.timer = m.timer || {};
  ES.dk(t.on ? t.end : 0, { s: m.ders, t: "r" });
  if (t.on && t.end <= sunAt()) {
    m.timer = { on: false, left: 0, bitti: 1 };
    ES.dk(0);
    beep();
    toast("Tur bitti! ".concat(m.kisi.name, " ile ").concat(m.dk, " dakika çalıştınız."));
    if (typeof confettiBurst === "function" && route.page === "esles") confettiBurst();
    esCiz();
  }
  const el = $("#es-sure");
  if (el) el.textContent = pmFmt(esKalan());
  const b = $("#es-dol");
  if (b) b.style.width = (100 - esKalan() / (m.dk * 60) * 100).toFixed(2) + "%";
  const n = $("#rmini-n");
  if (n && ES.info && route.page !== "esles" && !Room.id) n.textContent = pmFmt(esKalan());
}
function esSayac(t) {
  ES.info.timer = t;
  if (ES.ch) ES.ch.send({ type: "broadcast", event: "sayac", payload: t });
  Cloud.rpc("match_timer", { p_id: ES.info.id, p_timer: t }).catch(() => {
  });
  esTick();
  esCiz();
}
function esSoz(t, ben) {
  ES.soz = ES.soz.concat({ t, ben }).slice(-4);
  esCiz();
}
function esOda() {
  const m = ES.info, k = m.kisi, t = m.timer || {}, g = gorTemiz(k.look), alt = [whoTag(Object.assign({ kind: "student" }, k)), k.subject].filter(Boolean).join(", ");
  return '<section class="block es-o"><div class="es-ik var"><span>'.concat(mascotSVG(t.on ? "happy" : "ok", 92), '<b>Sen</b></span><i aria-hidden="true"></i><span>').concat(g ? cnSvg(g, ES.var1 ? t.on ? "happy" : "ok" : "sleep", 92) : avKisi(k, "lg"), "<b>").concat(esc(k.name), '</b></span></div>\n    <p class="hint" role="status">').concat(ES.bit ? "".concat(esc(k.name), " ayrıldı.") : ES.var1 || !ES.geldi ? esc(alt) : "".concat(esc(k.name), " şu an çevrimdışı."), '</p>\n    <p class="es-sure" id="es-sure" role="timer">').concat(pmFmt(esKalan()), '</p><div class="es-bar" aria-hidden="true"><i id="es-dol"></i></div>\n    <div class="row">').concat(ES.bit ? "" : t.bitti ? '<button class="btn primary" data-act="es-git">Bir tur daha</button>' : '<button class="btn primary" data-act="es-git">'.concat(t.on ? "Duraklat" : "Başlat", "</button>")).concat(m.arkadas ? '<span class="tag">Arkadaşsınız</span>' : '<button class="btn" data-act="es-ark"'.concat(m.ben ? " disabled" : "", ">").concat(m.ben ? "Cevabı bekleniyor" : m.o ? "O da istiyor: arkadaş ol" : "Arkadaş olmak isterim", "</button>"), "</div>\n    ").concat(ES.soz.length ? '<ul class="es-l" aria-live="polite">'.concat(ES.soz.map((s) => "<li".concat(s.ben ? ' class="ben"' : "", ">").concat(esc(s.t), "</li>")).join(""), "</ul>") : "", "\n    ").concat(ES.bit ? "" : '<div class="chips es-c" role="group" aria-label="Hazır cümle gönder">'.concat(ES_SOZ.map((s, i) => '<button class="fchip" data-act="es-soz" data-i="'.concat(i, '">').concat(s, "</button>")).join(""), "</div>"), '\n    <div class="row"><button class="btn" data-act="es-bitir">').concat(ES.bit ? "Kapat" : "Bitir", '</button><button class="link sm danger" data-act="es-sikayet">Şikâyet et</button></div></section>');
}
function esBitti() {
  if (!ES.info || ES.bit) return;
  ES.bit = 1;
  const t = ES.info.timer || {};
  if (t.on) ES.info.timer = { on: false, left: Math.round(esKalan()) };
  ES.dk(0);
  if (route.page !== "esles") toast("".concat(ES.info.kisi.name, " ayrıldı."));
  esCiz();
}
function esKapat() {
  clearTimeout(ES.z);
  clearInterval(ES.tick);
  if (ES.dk) ES.dk(0);
  const c = ES.ch;
  if (c) try {
    Cloud.sb.removeChannel(c);
  } catch (e) {
  }
  Object.assign(ES, { d: "bos", info: null, ch: null, soz: [], bit: 0, geldi: 0, var1: false, dk: null });
}
const esMini = () => !ES.info || route.page === "esles" ? "" : '<div class="rmini" id="rmini" role="status"><span class="rmini-dot" aria-hidden="true"></span><a class="rmini-b" href="#/esles"><strong>'.concat(esc(ES.info.kisi.name), ' ile çalışıyorsun</strong><span id="rmini-n">').concat(pmFmt(esKalan()), '</span></a><a class="btn sm" href="#/esles">Dön</a></div>');
const sosMesgul = () => ES.d !== "bos" || typeof SN !== "undefined" && !!SN.acik;
VIEWS.arkadaslar = arkadasView;
VIEWS.ekle = ekleView;
VIEWS.katil = katilView;
VIEWS.esles = esView;
esView.after = () => {
  if (ES.info) esTick();
};
Object.assign(ACT, {
  "ar-ping": (el) => pingGit(el.dataset.id, el.dataset.h),
  "ar-yenile": () => {
    SOS.frErr = "";
    frYukle(true);
    if (!SOS.fr) render();
  },
  "ar-ac": (el) => arSheet(el.dataset.u),
  "ar-cagir": (el) => arCagir(el.dataset.u),
  "ar-iste": (el) => arEkle(null, el.dataset.u, el),
  "ar-cevap": (el) => isYap(el, () => __async(this, null, function* () {
    const id = el.dataset.u, ok = el.dataset.ok === "1";
    yield Cloud.rpc("friend_answer", { p_user: id, p_ok: ok });
    const k = SOS.fr.gelen.find((x) => x.id === id);
    if (ok && k) toast("".concat(k.name, " ile artık arkadaşsınız."));
    sosKutu(true);
    yield frYukle(true);
  })),
  "ar-engelkaldir": (el) => isYap(el, () => __async(this, null, function* () {
    yield Cloud.rpc("friend_unblock", { p_user: el.dataset.u });
    yield frYukle(true);
  })),
  "es-sikayet": () => {
    const m = ES.info;
    if (m) sikayetSheet({ uid: m.kisi.id, ad: m.kisi.name, match: m.id, bitti: () => {
      if (ES.ch) ES.ch.send({ type: "broadcast", event: "bitti", payload: {} });
      setTimeout(() => {
        esKapat();
        render();
      }, 60);
    } });
  }
});
document.addEventListener("change", (e) => {
  const el = e.target;
  if (!el.matches || !el.matches('input[data-act="ar-durum"]')) return;
  dS().durum = el.checked ? 1 : 0;
  DB.save();
  if (el.checked) durumYolla(true);
  else {
    DUR.son = "";
    Cloud.rpc("status_set", { p_st: null, p_text: "" }).catch(() => {
    });
  }
  toast(el.checked ? "Arkadaşların çalışma durumunu görebilir." : "Çalışma durumun artık görünmüyor.");
});
Object.assign(ACT, {
  "ar-paylas": () => qzShare("Ders Özetim'de arkadaş olalım, birlikte çalışalım. Kodum: ".concat(SOS.fr.code, "\n").concat(frLink())),
  "ar-kod": (el) => {
    if (el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.textContent = "Eski kod çalışmayacak, tekrar dokun";
      return;
    }
    isYap(el, () => __async(this, null, function* () {
      SOS.fr.code = yield Cloud.rpc("friend_code", { p_new: true });
      render();
      toast("Kodun yenilendi.");
    }));
  },
  "ar-ekle": () => {
    const box = openSheet("Arkadaş ekle", '<p class="hint">Arkadaşının 7 haneli kodunu yaz ya da ona kendi kodunu gönder.</p><form id="ar-f" class="m-form"><input id="ar-k" class="input code-in" maxlength="7" placeholder="Örn. K7PM2QA" autocomplete="off" autocapitalize="characters" autofocus aria-label="Arkadaş kodu"><button class="btn primary">Ekle</button></form>\n      <p class="f-h">Senin kodun</p><div class="codebox"><div><p class="cb-c">'.concat(esc(SOS.fr ? SOS.fr.code : "…"), '</p></div><div class="cb-a"><button class="btn sm" data-act="ar-paylas">').concat(I.share, "Paylaş</button></div></div>"));
    $("#ar-f", box).addEventListener("submit", (e) => {
      e.preventDefault();
      const k = $("#ar-k", box).value.trim();
      if (k.length < 5) return;
      arEkle(k, null, $(".btn", e.target)).then((r) => {
        if (r) closeSheet();
      });
    });
  },
  "ar-linkekle": (el) => arEkle(el.dataset.kod, null, el).then((r) => {
    if (r) go("#/arkadaslar");
  }),
  "ar-linkoda": (el) => isYap(el, () => __async(this, null, function* () {
    const id = yield Cloud.rpc("join_room", { p_code: el.dataset.kod });
    location.replace("#/oda/" + id);
  })),
  "dy-kapat": (el) => {
    dS().dy[el.dataset.id] = 1;
    const l = Object.keys(dS().dy);
    if (l.length > 60) l.slice(0, l.length - 60).forEach((k) => delete dS().dy[k]);
    DB.save();
    render();
  },
  "es-sec": (el) => {
    const e = esAyar(), k = el.dataset.k;
    e[k] = k === "dk" ? Number(el.dataset.v) : el.dataset.v;
    DB.save();
    esCiz();
  },
  "es-ara": () => {
    if (!DB.d.profile.grade && esAyar().kim === "herkes") {
      toast("Önce profilinden kaçıncı sınıfta olduğunu seç.", { label: "Profil", fn: () => go("#/profil") });
      return;
    }
    audioWake();
    Object.assign(ES, { d: "ara", t0: Date.now(), n: 0, hata: 0 });
    clearInterval(ES.tick);
    ES.tick = setInterval(esTick, 1e3);
    esCiz();
    Cloud.pushProfile().catch(() => {
    }).then(esAra);
  },
  "es-dur": () => {
    esKapat();
    Cloud.rpc("match_cancel").catch(() => {
    });
    esCiz();
  },
  "es-git": () => {
    audioWake();
    const t = ES.info.timer || {}, k = Math.round(esKalan());
    esSayac(t.on ? { on: false, left: k } : { on: true, end: sunAt() + (t.bitti || !k ? ES.info.dk * 60 : k) * 1e3 });
  },
  "es-soz": (el) => {
    const i = Number(el.dataset.i);
    if (Date.now() - (ES.sozAt || 0) < 1200) return;
    ES.sozAt = Date.now();
    if (ES.ch) ES.ch.send({ type: "broadcast", event: "soz", payload: { i } });
    esSoz(ES_SOZ[i], true);
  },
  "es-ark": (el) => isYap(el, () => __async(this, null, function* () {
    const r = yield Cloud.rpc("match_like", { p_id: ES.info.id });
    ES.info.ben = r.ben;
    ES.info.o = r.o;
    ES.info.arkadas = r.arkadas;
    toast(r.arkadas ? "".concat(r.kisi.name, " ile artık arkadaşsınız.") : "O da isterse arkadaş olacaksınız.");
    SOS.frAt = 0;
    esCiz();
  })),
  "es-bitir": () => {
    const id = ES.info && ES.info.id;
    if (ES.ch && !ES.bit) ES.ch.send({ type: "broadcast", event: "bitti", payload: {} });
    setTimeout(esKapat, 60);
    setTimeout(() => {
      esCiz();
      if (route.page === "esles") render();
    }, 90);
    if (id) Cloud.rpc("match_end", { p_id: id }).catch(() => {
    });
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return;
  if (Date.now() - SOS.ayarAt > 10 * 6e4) sosAyar();
  sosKutu();
  durumYolla();
});
window.addEventListener("online", () => sosKutu(true));
setInterval(() => {
  if (!document.hidden) sosKutu();
}, 5 * 6e4);
