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
const SN = { id: "", q: null, err: "", ans: [], i: 0, end: 0, ch: null, kat: {}, tick: 0, acik: false, tb: null, tbAt: 0, gz: 0, bak: false, tamam: null };
const SNL = { k: "", l: null, at: 0, err: "" };
const SNY = { kap: "", ad: "", q: [], dk: 0, ders: "", konu: "", n: 5 };
const snAnahtar = (id) => "dersozetim.sinav." + id;
const snDk = (n) => Math.max(2, Math.ceil(n * 1.5));
function snListeYukle(cid) {
  return __async(this, null, function* () {
    if (SNL.busy || SNL.k === cid && Date.now() - SNL.at < 2e4) return;
    if (SNL.k !== cid) {
      SNL.k = cid;
      SNL.l = null;
    }
    SNL.busy = true;
    SNL.at = Date.now();
    try {
      SNL.l = (yield Cloud.rpc("lq_list", { p_class: cid, p_room: null })) || [];
      SNL.err = "";
    } catch (e) {
      SNL.err = hataYaz(e);
    }
    SNL.busy = false;
    if (route.page === "dershane" && !sheetEl) render();
  });
}
function snListe(m, cid) {
  const sd = sdVar() ? sdListe(m, cid) : "";
  if (!sosVar("sinav")) return sd || sosYok("sinav");
  snListeYukle(cid);
  const staff = m.role !== "student", l = SNL.k === cid ? SNL.l : null;
  return "".concat(sd ? "".concat(sd, '<div class="block-head sd-lb"><h2>Mini sınavlar</h2>').concat(staff ? '<a class="btn sm" href="#/sinav/yeni/c/'.concat(cid, '">Yeni mini sınav</a>') : "", "</div>") : staff ? '<div class="row snf-ust"><a class="btn primary" href="#/sinav/yeni/c/'.concat(cid, '">Yeni mini sınav</a></div>') : "").concat(SNL.err ? '<p class="err">'.concat(esc(SNL.err), "</p>") : "").concat(!l && !SNL.err ? bekle() : "", "\n  ").concat(l ? l.length ? '<ul class="fp-l">'.concat(l.map((s) => '<li><a class="fp" href="#/sinav/'.concat(s.id, '"><span class="gk-i" aria-hidden="true">').concat(I.quiz, '</span><span class="fp-b"><span class="fp-e">').concat(s.durum === "acik" ? '<span class="tag ok">Şu an açık</span>' : s.durum === "lobi" ? '<span class="tag bek">Başlamadı</span>' : "", "</span><strong>").concat(esc(s.title), '</strong><span class="hint">').concat([s.n + " soru", fmtMin(Math.round(s.secs / 60)), zaman(s.at), s.katilan ? s.katilan + " kişi çözdü" : "", s.ort != null && s.durum === "bitti" ? "ortalama " + String(s.ort).replace(".", ",") + " doğru" : ""].filter(Boolean).join(", "), "</span></span>").concat(s.d != null ? '<b class="sn-p">'.concat(s.d, "/").concat(s.n, "</b>") : I.next, "</a></li>")).join(""), "</ul>") : sd ? '<p class="hint">'.concat(staff ? "Soru bankasından konu seç ya da kendi sorularını yaz; sınıfın aynı anda çözsün." : "Hocan mini sınav açınca burada görünür.", "</p>") : emptyBlock("Henüz sınav yok", staff ? "Soru bankasından konu seç ya da kendi sorularını yaz; sınıfın aynı anda çözsün, sonuçlar anında gelsin." : "Hocan mini sınav açınca burada görünür ve haber veririz.", "") : "");
}
function snYeniView(tur, kid) {
  const kap = tur + ":" + kid, oda = tur === "o", bas = '<a class="back" href="'.concat(oda ? "#/oda/" + kid : "#/dershane", '">').concat(I.back).concat(oda ? "Odaya dön" : "Dershanem", '</a><header class="page-head"><h1>Mini sınav hazırla</h1></header>');
  if (SNY.kap !== kap) Object.assign(SNY, { kap, ad: "", q: [], dk: 0, ders: "", konu: "", n: 5 });
  if (!TS.ok) {
    Retry.wait("sorular") || tsLoad().then(() => {
      Retry.ok("sorular");
      if (route.page === "sinav") render();
    }, () => Retry.fail("sorular", /^sinav$/, () => {
      if (route.page === "sinav") render();
    }));
    return bas + bekle("Soru bankası açılıyor…");
  }
  const kon = tsTopics(), dersler = [...new Set(kon.map((x) => x.subject))].sort((a, b) => subjRank(a) - subjRank(b)), konular = kon.filter((x) => x.subject === SNY.ders), L = SNY.q;
  return "".concat(bas, '<section class="block"><label class="f-h" for="sy-ad">Sınavın adı</label><input id="sy-ad" class="input" maxlength="80" placeholder="Örn. Türev tekrar" value="').concat(esc(SNY.ad), '" autocomplete="off">\n    <div class="sy-sec"><div><label class="f-h" for="sy-d">Ders</label><select id="sy-d" data-sy="ders"><option value="">Ders seç</option>').concat(dersler.map((d) => "<option".concat(d === SNY.ders ? " selected" : "", ">").concat(esc(d), "</option>")).join(""), '</select></div>\n    <div><label class="f-h" for="sy-k">Konu</label><select id="sy-k" data-sy="konu"').concat(SNY.ders ? "" : " disabled", '><option value="">Bütün konular</option>').concat(konular.map((x) => '<option value="'.concat(esc(x.topic), '"').concat(x.topic === SNY.konu ? " selected" : "", ">").concat(esc(x.topic)).concat(konular.some((y) => y !== x && y.exam !== x.exam) ? " (" + x.exam + ")" : "", "</option>")).join(""), '</select></div></div>\n    <div class="row"><div class="seg small" role="group" aria-label="Kaç soru eklensin">').concat([3, 5, 10].map((n) => '<button class="seg-b'.concat(SNY.n === n ? " on" : "", '" data-act="sy-n" data-n="').concat(n, '" aria-pressed="').concat(SNY.n === n, '">').concat(n, " soru</button>")).join(""), '</div><button class="btn primary" data-act="sy-ekle"').concat(SNY.ders ? "" : " disabled", '>Bankadan ekle</button><button class="btn" data-act="sy-yaz">Kendi sorunu yaz</button></div></section>\n  <section class="block"><div class="block-head"><h2>Sorular</h2><span class="hint">').concat(L.length, "/40</span></div>").concat(L.length ? '<ol class="sy-l">'.concat(L.map((x, i) => "<li><details><summary><span>".concat(esc(x.q), '</span><span class="hint">').concat(esc([x.s, x.k].filter(Boolean).join(", ") || "Senin sorun"), "</span></summary>").concat(qzChoices(x.c, oda ? { lock: 1, n: x.n } : { answer: x.a, n: x.n }), '<div class="row">').concat(x.id ? '<button class="btn sm" data-act="sy-deg" data-i="'.concat(i, '">Başka soru getir</button>') : "", '<button class="btn sm" data-act="sy-sil" data-i="').concat(i, '">Çıkar</button></div></details></li>')).join(""), "</ol>").concat(oda ? '<p class="hint">Sen de çözebilesin diye doğru cevaplar burada gösterilmez.</p>' : "") : '<p class="hint">Ders ve konu seçip bankadan soru ekle ya da kendi sorunu yaz.</p>', '</section>\n  <section class="block"><p class="f-h" id="sy-sl">Süre</p><div class="chips" role="group" aria-labelledby="sy-sl">').concat([0, 5, 10, 20, 30, 40].map((d) => '<button class="fchip'.concat(SNY.dk === d ? " on" : "", '" data-act="sy-dk" data-n="').concat(d, '" aria-pressed="').concat(SNY.dk === d, '">').concat(d ? d + " dakika" : "Önerilen".concat(L.length ? " (".concat(snDk(L.length), " dakika)") : ""), "</button>")).join(""), '</div>\n    <div class="row"><button class="btn primary" data-act="sy-ac"').concat(L.length ? "" : " disabled", '>Sınavı aç</button></div><p class="hint">').concat(oda ? "Odadakilere haber gider; herkes gelince sen başlatırsın." : "Sınıfa haber gider; herkes gelince sen başlatırsın.", "</p></section>");
}
const snSoru = (id) => {
  const q = tsQ(id);
  return q && { id, q: q.q, c: q.choices, n: q.n || void 0, a: q.answer, s: q.subject, k: q.topic };
};
function snKendi() {
  const box = openSheet("Kendi sorun", '<form id="sk-f"><label class="f-h" for="sk-q">Soru</label><textarea id="sk-q" rows="3" maxlength="1200" autofocus></textarea><p class="f-h">Seçenekler <span class="hint">(doğru olanı işaretle, en az iki tane)</span></p>'.concat([0, 1, 2, 3, 4].map((i) => '<div class="sk-s"><input type="radio" name="sk-d" value="'.concat(i, '" aria-label="Doğru cevap ').concat(QZ_L[i], '"').concat(i ? "" : " checked", '><b aria-hidden="true">').concat(QZ_L[i], '</b><input class="input" id="sk-').concat(i, '" maxlength="200" aria-label="').concat(QZ_L[i], ' seçeneği" autocomplete="off"></div>')).join(""), '<p class="err" id="sk-e" role="alert"></p><div class="row"><button class="btn primary">Ekle</button></div></form>'));
  $("#sk-f", box).addEventListener("submit", (e) => {
    e.preventDefault();
    const er = (t) => {
      $("#sk-e", box).textContent = t;
    }, q = $("#sk-q", box).value.trim(), h = [0, 1, 2, 3, 4].map((i) => $("#sk-" + i, box).value.trim()), d = Number((box.querySelector('input[name="sk-d"]:checked') || {}).value), c = h.filter(Boolean);
    if (q.length < 3) return er("Soruyu yaz.");
    if (c.length < 2) return er("En az iki seçenek yaz.");
    if (!h[d]) return er("Doğru cevap boş bir seçenek olamaz.");
    if (new Set(c).size !== c.length) return er("İki seçenek aynı olamaz.");
    SNY.q.push({ q, c, a: h.slice(0, d).filter(Boolean).length });
    closeSheet();
    render();
  });
}
function snKapat() {
  clearInterval(SN.tick);
  if (SN.bek) snGonder();
  clearTimeout(SN.gz);
  const c = SN.ch;
  if (c) try {
    Cloud.sb.removeChannel(c);
  } catch (e) {
  }
  Object.assign(SN, { id: "", q: null, err: "", ans: [], i: 0, end: 0, ch: null, kat: {}, acik: false, tb: null, tbAt: 0, bak: false, tamam: null, bek: false });
}
function snYukle() {
  return __async(this, null, function* () {
    const id = SN.id;
    if (SN.busy) return;
    SN.busy = true;
    try {
      const q = yield Cloud.rpc("lq_get", { p_id: id });
      if (SN.id !== id) return;
      const ilk = !SN.q, eski = SN.q && SN.q.durum;
      SN.q = q;
      SN.err = "";
      SN.at = Date.now();
      if (q.kalan != null) SN.end = Date.now() + q.kalan * 1e3;
      if (ilk) {
        let y = null;
        try {
          y = JSON.parse(localStorage.getItem(snAnahtar(id)) || "null");
        } catch (e) {
        }
        const s = q.ben && q.ben.ans || [];
        SN.ans = Array.isArray(y) && y.length ? y : s;
        SN.tamam = q.ben && q.ben.bitti ? q.ben : null;
        SN.bak = q.yonet && !!q.cls;
        if (!SN.tamam && q.durum === "acik") SN.i = Math.max(0, Math.min(q.n - 1, SN.ans.findIndex((a) => !(a >= 0)) < 0 ? SN.ans.length : SN.ans.findIndex((a) => !(a >= 0))));
      }
      if (q.durum === "bitti") {
        try {
          localStorage.removeItem(snAnahtar(id));
        } catch (e) {
        }
        SN.tb = null;
        snTablo(true);
        snIsle();
      }
      SN.acik = q.durum === "acik" && !SN.bak && !SN.tamam;
      if (ilk || eski !== q.durum || q.durum !== "acik") snCiz();
    } catch (e) {
      if (SN.id === id && !SN.q) {
        SN.err = hataYaz(e);
        snCiz();
      }
    } finally {
      SN.busy = false;
    }
  });
}
function snKanal() {
  const ch = SN.ch = Cloud.sb.channel("sinav:" + SN.id, { config: { private: true, presence: { key: Cloud.uid }, broadcast: { self: false } } });
  ch.on("presence", { event: "sync" }, () => {
    const s = ch.presenceState(), k = {};
    Object.keys(s).forEach((u) => {
      const x = s[u][s[u].length - 1];
      k[u] = String(x && x.name || "Biri").slice(0, 40);
    });
    SN.kat = k;
    if (SN.q && SN.q.durum === "lobi") snCiz();
  }).on("broadcast", { event: "durum" }, () => snYukle()).subscribe((st) => {
    if (st === "SUBSCRIBED") ch.track({ name: DB.d.profile.name || "Biri" }).catch(() => {
    });
  });
}
function snTik() {
  if (route.page !== "sinav" || route.arg !== SN.id) {
    snKapat();
    return;
  }
  const q = SN.q;
  if (!q) return;
  const g = Date.now() - (SN.at || 0);
  if (q.durum === "lobi" && g > 7e3) snYukle();
  if (q.durum === "acik") {
    const k = (SN.end - Date.now()) / 1e3, el = $("#sn-sure");
    if (el) {
      el.textContent = pmFmt(k);
      el.classList.toggle("az", k < 30);
    }
    if (k <= 0 && SN.bek) snGonder();
    if (k < -4.5 && g > 2500 || g > 2e4) snYukle();
    if ((SN.bak || SN.tamam) && Date.now() - SN.tbAt > 4e3) snTablo();
  }
}
function snTablo(zorla) {
  return __async(this, null, function* () {
    if (SN.tbBusy || !zorla && Date.now() - SN.tbAt < 3500) return;
    SN.tbBusy = true;
    SN.tbAt = Date.now();
    const id = SN.id;
    try {
      const b = yield Cloud.rpc("lq_board", { p_id: id });
      if (SN.id === id) {
        SN.tb = b;
        if (b.durum !== (SN.q && SN.q.durum)) snYukle();
        else {
          snCiz();
          yield snHepsi(b);
        }
      }
    } catch (e) {
    }
    SN.tbBusy = false;
  });
}
function snHepsi(b) {
  return __async(this, null, function* () {
    const q = SN.q, l = b.list;
    if (!q.yonet || b.durum !== "acik" || !l.length || !l.every((x) => x.bitti) || !(q.room ? SN.tamam && Object.keys(SN.kat).every((u) => l.some((x) => x.id === u)) : b.of && l.length >= b.of)) return;
    yield Cloud.rpc("lq_do", { p_id: q.id, p_action: "bitir" });
    if (SN.ch) SN.ch.send({ type: "broadcast", event: "durum", payload: {} });
    yield snYukle();
  });
}
function snGonder(bitir) {
  clearTimeout(SN.gz);
  SN.bek = false;
  const id = SN.id, a = Array.from({ length: SN.q ? SN.q.n : SN.ans.length }, (_, i) => SN.ans[i] >= 0 ? SN.ans[i] : -1);
  return Cloud.rpc("lq_answer", { p_id: id, p_ans: a, p_done: !!bitir });
}
function snSec(i) {
  const q = SN.q;
  if (!SN.acik || !q || SN.end < Date.now()) return;
  SN.ans[SN.i] = SN.ans[SN.i] === i ? -1 : i;
  for (let k = 0; k < SN.i; k++) if (SN.ans[k] == null) SN.ans[k] = -1;
  try {
    localStorage.setItem(snAnahtar(SN.id), JSON.stringify(SN.ans));
  } catch (e) {
  }
  SN.bek = true;
  clearTimeout(SN.gz);
  SN.gz = setTimeout(() => snGonder().catch(() => {
    SN.bek = true;
  }), 900);
  snCiz();
}
function snIsle() {
  const q = SN.q, b = q && q.ben, S = dS().sn;
  if (!b || S[q.id] || isTeacher() || !(b.d + b.y)) return;
  S[q.id] = 1;
  const l = Object.keys(S);
  if (l.length > 60) l.slice(0, l.length - 60).forEach((k) => delete S[k]);
  const T2 = ts();
  q.qs.forEach((x, i) => {
    const a = b.ans[i];
    if (!(a >= 0) || !x.s) return;
    const ok = a === q.key[i] ? 1 : 0, t = T2.t[x.s + "|" + x.k] || [0, 0];
    T2.t[x.s + "|" + x.k] = [t[0] + 1, t[1] + ok];
    if (x.id) {
      if (ok) delete T2.w[x.id];
      else T2.w[x.id] = tsGun();
    }
  });
  const ders = new Set(q.qs.map((x) => x.s || ""));
  bump(dayKey(), "test", b.d + b.y);
  if (!sureNow()) logWork(Math.min(b.ms || 0, q.secs * 1e3) / 6e4, { s: ders.size === 1 ? [...ders][0] : "", t: "s", n: b.d + b.y });
  DB.save();
}
const snCiz = () => {
  const el = $("#sn");
  if (el && route.page === "sinav") el.innerHTML = snIc();
};
function sinavView() {
  const [a, b, c] = (route.arg || "").split("/");
  if (!Cloud.uid) return needLogin("Sınava girmek için hesabına giriş yap.");
  if (!sosVar("sinav")) return sosYok("sinav");
  if (a === "yeni") return snYeniView(b === "o" ? "o" : "c", c);
  if (!a) return emptyBlock("Sınav bulunamadı", "Sınıf sayfandaki Sınavlar bölümünden aç.", '<a class="btn" href="#/dershane">Dershanem</a>');
  if (SN.id !== a) {
    snKapat();
    SN.id = a;
    snYukle();
    snKanal();
    SN.tick = setInterval(snTik, 500);
  }
  return '<div id="sn">'.concat(snIc(), "</div>");
}
function snIc() {
  const q = SN.q, geri = q ? q.room ? "#/oda/" + q.room : "#/dershane/".concat(q.inst, "/").concat(q.cls, "/sinav") : "#/dershane";
  if (!q) return SN.err ? emptyBlock("Sınav açılamadı", esc(SN.err), '<a class="btn" href="#/dershane">Dershanem</a>') : bekle("Sınav açılıyor…");
  const bas = '<header class="page-head slim"><a class="back" href="'.concat(geri, '">').concat(I.back).concat(esc(q.sinif || "Oda"), "</a>").concat(q.yonet ? '<button class="icon-btn" data-act="sn-men" aria-label="Sınav seçenekleri">'.concat(I.dots, "</button>") : "", "</header>");
  if (q.durum === "lobi") {
    const k = Object.keys(SN.kat).filter((u) => u !== Cloud.uid).map((u) => SN.kat[u]);
    return "".concat(bas, '<section class="block sn-l">').concat(mascotSVG(q.yonet ? "happy" : "think", 92), "<h1>").concat(esc(q.title), "</h1><p>").concat(q.n, " soru, ").concat(fmtMin(Math.round(q.secs / 60)), "</p>").concat(q.yonet ? '<p class="hint">Herkes gelince başlat; süre herkeste aynı anda işler.</p><div class="row"><button class="btn primary" data-act="sn-do" data-a="basla">Başlat</button></div>' : '<p role="status">'.concat(esc(firstName(q.kuran) || "Kuran kişi"), " başlatınca sorular burada açılır. Bu sayfada bekle.</p>"), '<p class="hint">').concat(k.length ? "Hazır olanlar (".concat(k.length, "): ").concat(k.slice(0, 12).map(esc).join(", ")).concat(k.length > 12 ? " ve diğerleri" : "") : "Henüz başka kimse gelmedi.", "</p></section>");
  }
  if (q.durum === "acik") return SN.bak ? bas + snCanli() : SN.tamam ? bas + snBekle() : snCoz();
  return bas + snSonuc();
}
function snCoz() {
  const q = SN.q, i = SN.i, x = q.qs[i], n = q.n, bos = q.qs.filter((_, k) => !(SN.ans[k] >= 0)).length;
  return '<header class="ts-top sn-t"><strong class="sn-ad">'.concat(esc(q.title), '</strong><b class="sn-sure" id="sn-sure" role="timer">').concat(pmFmt((SN.end - Date.now()) / 1e3), '</b></header>\n  <div class="sn-g" role="group" aria-label="Sorular">').concat(q.qs.map((_, k) => '<button class="'.concat(k === i ? "on" : "").concat(SN.ans[k] >= 0 ? " dolu" : "", '" data-act="sn-git" data-i="').concat(k, '" aria-label="').concat(k + 1, ". soru").concat(SN.ans[k] >= 0 ? ", işaretli" : "", '"').concat(k === i ? ' aria-current="true"' : "", ">").concat(k + 1, "</button>")).join(""), '</div>\n  <section class="qz-card"><p class="qz-meta">').concat(esc(["".concat(i + 1, ". soru"), x.s].filter(Boolean).join(" · ")), '</p><p class="qz-text">').concat(esc(x.q), "</p>").concat(qzChoices(x.c, { pick: SN.ans[i], act: "sn-sec", n: x.n }), '</section>\n  <div class="ts-foot sn-f"><button class="btn" data-act="sn-git" data-i="').concat(i - 1, '"').concat(i ? "" : " disabled", ">Önceki</button>").concat(i < n - 1 ? '<button class="btn primary" data-act="sn-git" data-i="'.concat(i + 1, '">Sonraki</button>') : '<button class="btn primary" data-act="sn-bitir">'.concat(bos ? "Bitir (".concat(bos, " boş)") : "Sınavı bitir", "</button>"), "</div>");
}
function snBekle() {
  const b = SN.tamam, t = SN.tb, kalan = t ? t.list.filter((x) => !x.bitti).length : 0;
  return '<section class="block sn-l">'.concat(mascotSVG("happy", 92), "<h1>").concat(b.d, " doğru</h1><p>").concat([b.y ? b.y + " yanlış" : "yanlış yok", b.b ? b.b + " boş" : ""].filter(Boolean).join(", "), '</p><p class="hint" role="status">Cevapların gönderildi. Çözümler ve sıralama sınav bitince açılır: <span id="sn-sure">').concat(pmFmt((SN.end - Date.now()) / 1e3), "</span>").concat(kalan ? ", ".concat(kalan, " kişi hâlâ çözüyor") : "", "</p>").concat(SN.q.yonet ? '<div class="row"><button class="btn" data-act="sn-bak">Canlı tabloyu gör</button></div>' : "", "</section>");
}
function snCanli() {
  const q = SN.q, t = SN.tb, l = t ? t.list : [], bit = l.filter((x) => x.bitti).length;
  return '<section class="block"><div class="block-head"><h1 class="sn-h">'.concat(esc(q.title), '</h1><b class="sn-sure" id="sn-sure" role="timer">').concat(pmFmt((SN.end - Date.now()) / 1e3), '</b></div><p class="hint">').concat(l.length).concat(t && t.of ? "/" + t.of : "", " kişi çözüyor, ").concat(bit, ' kişi bitirdi.</p><div class="row"><button class="btn sm" data-act="sn-do" data-a="uzat">1 dakika ekle</button><button class="btn sm danger" data-act="sn-do" data-a="bitir">Sınavı bitir</button>').concat(q.room && !SN.tamam ? '<button class="btn sm" data-act="sn-bak">Sorulara dön</button>' : "", '</div></section>\n  <section class="block"><div class="block-head"><h2>Kim nerede</h2></div>').concat(l.length ? '<ul class="sn-k">'.concat(l.map((x) => "<li>".concat(avKisi(x, "sm"), '<span class="sn-kb"><strong>').concat(esc(x.name || "Öğrenci"), '</strong><span class="sn-c" aria-label="').concat(x.i, "/").concat(q.n, ' soru işaretledi">').concat(q.qs.map((_, k) => {
    const a = x.ans && x.ans[k];
    return '<i class="'.concat(a >= 0 ? !q.key ? "var" : a === q.key[k] ? "ok" : "bad" : "", '"></i>');
  }).join(""), "</span></span><b>").concat(x.bitti ? x.d + " doğru" : x.i + "/" + q.n, "</b></li>")).join(""), "</ul>") : '<p class="hint">İlk cevap gelince burada görünür.</p>', "</section>").concat(snDagilim(l, false));
}
function snDagilim(l, son) {
  const q = SN.q, var1 = l.filter((x) => x.ans && x.ans.length);
  if (!q.key || !var1.length) return "";
  return '<section class="block"><div class="block-head"><h2>Soru soru</h2><span class="hint">doğru yapanlar</span></div><ol class="sn-d">'.concat(q.qs.map((x, k) => {
    const c = var1.filter((y) => y.ans[k] >= 0), d = c.filter((y) => y.ans[k] === q.key[k]).length, o = c.length ? Math.round(d / (son ? var1.length : c.length) * 100) : 0;
    return '<li><details><summary><span class="sn-dq">'.concat(esc(x.q), '</span><span class="hf-b" aria-hidden="true"><i style="width:').concat(o, '%"></i></span><b>').concat(c.length ? "%" + o : "—", '</b></summary><ul class="sn-s">').concat(x.c.map((s, j) => {
      const m = var1.filter((y) => y.ans[k] === j).length;
      return '<li class="'.concat(j === q.key[k] ? "ok" : "", '"><b>').concat(QZ_L[j], "</b><span>").concat(esc(s), "</span><span>").concat(m, " kişi</span></li>");
    }).join(""), "</ul></details></li>");
  }).join(""), "</ol></section>");
}
function snSonuc() {
  const q = SN.q, b = q.ben, t = SN.tb, l = t ? t.list : [], ben = l.findIndex((x) => x.id === Cloud.uid) + 1, yan = b ? q.qs.map((x, i) => i).filter((i) => b.ans[i] !== q.key[i]) : [];
  const ad = b ? '<section class="qz-res big '.concat(b.d >= q.n / 2 ? "win" : "", '">').concat(mascotSVG(b.d >= q.n / 2 ? "happy" : "ok", 72), '<div><p class="qz-big">').concat(b.d, "/").concat(q.n, " doğru</p><p>").concat([b.y ? b.y + " yanlış" : "", b.b ? b.b + " boş" : "", b.ms ? fmtMin(Math.max(1, Math.round(b.ms / 6e4))) + " sürdü" : "", ben ? "".concat(l.length, " kişide ").concat(ben, ". oldun") : ""].filter(Boolean).join(", "), "</p></div></section>") : '<section class="block"><p>'.concat(q.yonet ? "".concat(l.length, " kişi katıldı.").concat(l.length ? " Sınıf ortalaması ".concat(fmtNet(Math.round(l.reduce((a, x) => a + (x.d || 0), 0) / l.length * 10) / 10), " doğru.") : "") : "Bu sınava katılmadın. Soruları ve çözümleri yine de inceleyebilirsin.", "</p></section>");
  const cozum = (x, i, ac) => {
    const y = x.id && TS.ok ? tsQ(x.id) : null;
    return '<details class="ts-w"'.concat(ac ? " open" : "", "><summary>").concat(i + 1, ". ").concat(esc(x.q), "</summary>").concat(qzChoices(x.c, { answer: q.key[i], mine: b ? b.ans[i] : -1, n: x.n })).concat(y && y.expl ? '<p class="qz-expl"><strong>Çözüm:</strong> '.concat(esc(y.expl), "</p>") : "").concat(b && b.ans[i] !== q.key[i] && !isTeacher() ? '<div class="row"><button class="btn sm" data-act="sn-not" data-i="'.concat(i, '">').concat(I.pen, "Yanlış defterine ekle</button></div>") : "", "</details>");
  };
  if (q.qs.some((x) => x.id) && !TS.ok && !TS.busy && !Retry.wait("sorular")) tsLoad().then(snCiz, () => Retry.fail("sorular", /^sinav$/, snCiz));
  return '<h1 class="page-title">'.concat(esc(q.title), "</h1>").concat(ad, '\n  <section class="block"><div class="block-head"><h2>Sıralama</h2></div>').concat(!t ? bekle() : l.length ? '<ol class="sn-k">'.concat(l.map((x, i) => '<li class="'.concat(x.id === Cloud.uid ? "ben" : "", '"><span class="lb-n">').concat(i + 1, "</span>").concat(avKisi(x, "sm"), '<span class="sn-kb"><strong>').concat(esc(x.name || "Öğrenci")).concat(x.id === Cloud.uid ? " (sen)" : "", "</strong></span><b>").concat(x.d, " doğru").concat(x.y ? "<small>".concat(x.y, " yanlış</small>") : "", "</b></li>")).join(""), "</ol>") : '<p class="hint">Kimse katılmadı.</p>', "</section>\n  ").concat(q.yonet ? snDagilim(l, true) : "", '\n  <section class="block"><div class="block-head"><h2>').concat(b && yan.length ? "Yanlışların ve boşların" : "Sorular ve çözümler", "</h2></div>").concat((b && yan.length ? yan : q.qs.map((_, i) => i)).map((i) => cozum(q.qs[i], i, false)).join(""), "</section>");
}
VIEWS.sinav = sinavView;
Object.assign(ACT, {
  "sy-n": (el) => {
    SNY.n = Number(el.dataset.n);
    render();
  },
  "sy-dk": (el) => {
    SNY.dk = Number(el.dataset.n);
    render();
  },
  "sy-yaz": () => {
    if (SNY.q.length >= 40) return toast("Bir sınavda en çok 40 soru olur.");
    snKendi();
  },
  "sy-ekle": () => {
    const kal = 40 - SNY.q.length;
    if (kal < 1) return toast("Bir sınavda en çok 40 soru olur.");
    const id = tsPick({ subject: SNY.ders, topic: SNY.konu, yok: SNY.q.map((x) => x.id).filter(Boolean) }, Math.min(SNY.n, kal)).filter((x) => !SNY.q.some((y) => y.id === x)), l = id.map(snSoru).filter(Boolean);
    if (!l.length) return toast("Bu konuda eklenecek başka soru kalmadı.");
    SNY.q.push(...l);
    if (!SNY.ad) SNY.ad = (SNY.konu || SNY.ders).slice(0, 80);
    DB.save();
    render();
    if (l.length < SNY.n && kal >= SNY.n) toast("Bu konuda ".concat(l.length, " soru daha vardı, hepsi eklendi."));
  },
  "sy-sil": (el) => {
    SNY.q.splice(Number(el.dataset.i), 1);
    render();
  },
  "sy-deg": (el) => {
    const i = Number(el.dataset.i), x = SNY.q[i], y = tsPick({ subject: x.s, topic: x.k, yok: SNY.q.map((z) => z.id).filter(Boolean) }, 1).map(snSoru)[0];
    if (!y || y.k !== x.k) return toast("Bu konuda başka soru yok.");
    SNY.q[i] = y;
    render();
    const d = $$(".sy-l details")[i];
    if (d) d.open = true;
  },
  "sy-ac": (el) => isYap(el, () => __async(this, null, function* () {
    const [t, k] = SNY.kap.split(":"), L = SNY.q;
    if (!L.length) return;
    const ad = (SNY.ad.trim() || "Mini sınav").slice(0, 80);
    const id = yield Cloud.rpc("lq_new", { p_class: t === "c" ? k : null, p_room: t === "o" ? k : null, p_title: ad, p_qs: L.map((x) => {
      const o = Object.assign({}, x);
      delete o.a;
      return o;
    }), p_key: L.map((x) => x.a), p_secs: (SNY.dk || snDk(L.length)) * 60 });
    if (t === "o" && Room.id === k && Room.ch) Room.ch.send({ type: "broadcast", event: "sinav", payload: { id, title: ad, name: DB.d.profile.name || "" } });
    SNY.kap = "";
    SNL.at = 0;
    location.replace("#/sinav/" + id);
  })),
  "sn-sec": (el) => snSec(Number(el.dataset.i)),
  "sn-git": (el) => {
    const i = Number(el.dataset.i);
    if (i < 0 || i >= SN.q.n) return;
    SN.i = i;
    snCiz();
  },
  "sn-bak": () => {
    SN.bak = !SN.bak;
    SN.acik = SN.q.durum === "acik" && !SN.bak && !SN.tamam;
    if (SN.bak) snTablo(true);
    snCiz();
  },
  "sn-bitir": (el) => {
    const bos = SN.q.qs.filter((_, k) => !(SN.ans[k] >= 0)).length;
    if (bos && el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.textContent = "".concat(bos, " soru boş, yine de bitir");
      return;
    }
    isYap(el, () => __async(this, null, function* () {
      const r = yield snGonder(true);
      SN.tamam = r;
      SN.acik = false;
      snCiz();
      window.scrollTo(0, 0);
      if (SN.q.yonet) yield snYukle();
      snTablo(true);
    }));
  },
  "sn-do": (el) => {
    const a = el.dataset.a;
    if (a === "bitir" && el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.textContent = "Herkes için biter, tekrar dokun";
      return;
    }
    isYap(el, () => __async(this, null, function* () {
      yield Cloud.rpc("lq_do", { p_id: SN.id, p_action: a });
      if (SN.ch) SN.ch.send({ type: "broadcast", event: "durum", payload: {} });
      yield snYukle();
      if (a === "uzat") toast("Bir dakika eklendi.");
    }));
  },
  "sn-men": () => {
    const q = SN.q, box = openSheet(q.title, '<ul class="menu">'.concat(q.durum === "acik" ? '<li><button data-a="bitir"><span>Sınavı bitir</span></button></li>' : "", '<li><button class="danger" data-a="sil"><span>Sınavı ve sonuçları sil</span></button></li></ul>'));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]");
      if (!b) return;
      if (b.dataset.armed !== "1") {
        b.dataset.armed = "1";
        b.firstElementChild.textContent = "Emin misin? Tekrar dokun";
        return;
      }
      const a = b.dataset.a;
      isYap(b, () => __async(this, null, function* () {
        yield Cloud.rpc("lq_do", { p_id: q.id, p_action: a });
        if (SN.ch) SN.ch.send({ type: "broadcast", event: "durum", payload: {} });
        closeSheet();
        SNL.at = 0;
        if (a === "sil") {
          toast("Sınav silindi.");
          go(q.room ? "#/oda/" + q.room : "#/dershane/".concat(q.inst, "/").concat(q.cls, "/sinav"));
        } else yield snYukle();
      }));
    });
  },
  "sn-not": (el) => {
    const q = SN.q, i = Number(el.dataset.i), x = q.qs[i], y = x.id ? tsQ(x.id) : null, n = newNote("wrong", { title: x.k || q.title, body: qzWrongText(x.q, x.c, q.key[i], y ? y.expl : ""), subject: x.s || "", topic: x.k || "", reason: "" });
    DB.save();
    ntSave(n, true);
    el.disabled = true;
    el.textContent = "Eklendi";
    toast("Yanlış defterine eklendi.");
  }
});
document.addEventListener("change", (e) => {
  const k = e.target.dataset && e.target.dataset.sy;
  if (!k) return;
  SNY[k] = e.target.value;
  if (k === "ders") SNY.konu = "";
  render();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "sy-ad") SNY.ad = e.target.value;
});
