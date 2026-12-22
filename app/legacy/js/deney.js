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
const DN_ETK = 3, DN_GUN = 6, DN_KAYIT = 40, DN_BOY = 9e3;
const DN = { id: "", def: null, l: [], q: 0, as: "", t: -1, n: 0, son: 0, y: 0, z: 0, ts: 0, xp: 0, kay: null };
const dnNes = (x) => !!x && typeof x === "object" && !Array.isArray(x);
function dnAyikla(d) {
  if (!dnNes(d)) return {};
  if (dnAyikla.son === d) return d;
  dnAyikla.son = d;
  ["t", "s"].forEach((k) => {
    if (!dnNes(d[k])) delete d[k];
    else Object.keys(d[k]).forEach((i) => {
      if (!dnNes(d[k][i])) delete d[k][i];
    });
  });
  if (!Array.isArray(d.k)) delete d.k;
  else d.k = d.k.filter((r) => dnNes(r) && typeof r.i === "string" && typeof r.s === "string");
  return d;
}
const dnOku = () => dnAyikla(DB.d && DB.d.dny);
const dnD = () => {
  const d = DB.d.dny = dnOku();
  ["t", "s"].forEach((k) => {
    if (!d[k]) d[k] = {};
  });
  if (!d.k) d.k = [];
  return d;
};
const dnT = (id) => (dnOku().t || {})[id] || {};
const dnBugun = () => ((DB.d.stats.days || {})[dayKey()] || {}).lab || 0;
function dnSay(id) {
  const s = LAB.sims.find((x) => x.id === id), tt = s ? s.gorev ? s.gorev.length : s.gs || 2 : 2;
  return [Math.min(tt, Object.keys(dnT(id)).length), tt];
}
function dnTop() {
  const T = dnOku().t || {};
  let n = 0, ok = 0;
  Object.keys(T).forEach((id) => {
    const s = LAB.sims.find((x) => x.id === id);
    Object.values(T[id]).forEach((x) => {
      if (s && !s.kur) {
        n++;
        if (x && x[1]) ok++;
      }
    });
  });
  return { n, ok };
}
function dnOzet() {
  const k = (dnOku().k || []).length, t = dnTop(), b = dnBugun();
  return '<div class="dn-oz"><a class="dn-oz-k" href="#/lab/defter"><span class="fc-ic">'.concat(I.notebook, "</span><span><strong>Deney defterim</strong><span>").concat(k ? k + " kayıt" : "Kendi deneyini tasarla, sonucunu yaz", "</span></span>").concat(I.next, "</a>\n    ").concat(t.n || b ? '<p class="hint dn-oz-t">'.concat(t.n ? "".concat(t.n, " tahminden ").concat(t.ok, " tanesi tuttu") : "").concat(t.n && b && !isTeacher() ? " · " : "").concat(b && !isTeacher() ? "bugün ".concat(Math.min(b, DN_GUN) * 10, " deney XP") : "", "</p>") : "", "</div>");
}
function dnKur(def) {
  return __async(this, null, function* () {
    dnDur(true);
    Object.assign(DN, { id: def.id, def, l: [], q: 0, as: "", t: -1, n: 0, son: 0, y: 0, xp: 0, kay: null });
    const oda = doVar(), kod = !oda && route.page === "lab" && labId() === def.id ? labKod() : "";
    if (kod) dnAc(def, kod);
    else if (!oda && LAB.inst && LAB.inst.ver) {
      const s = (dnOku().s || {})[def.id];
      if (s) try {
        LAB.inst.ver(JSON.parse(JSON.stringify(s)));
      } catch (e) {
        console.error(e);
      }
    }
    dnAlt();
    if (def.gorev) DN.l = def.gorev;
    else {
      try {
        if (typeof LAB_TAHMIN === "undefined") yield loadJS("js/lab-tahmin.js");
      } catch (e) {
        return;
      }
      if (LAB.cur !== def.id) return;
      DN.l = LAB_TAHMIN[def.id] || [];
    }
    dnSoru();
    if (oda) doBasla();
  });
}
function dnSoru(i) {
  clearInterval(DN.z);
  DN.z = 0;
  if (!DN.l.length) return dnCiz();
  const T = dnT(DN.id);
  if (i == null) i = DN.l.findIndex((x, k) => !T[k]);
  DN.t = -1;
  DN.n = 0;
  DN.son = 0;
  DN.y = 0;
  DN.xp = 0;
  DN.say = 0;
  if (i < 0) {
    DN.as = "bitti";
    return dnCiz();
  }
  DN.q = i;
  DN.as = DN.def.gorev ? "gorev" : "tahmin";
  if (DN.as === "gorev") DN.z = setInterval(dnBak, 350);
  dnCiz();
}
function dnBak() {
  const g = DN.l[DN.q], I0 = LAB.inst;
  if (!g || !I0 || !I0.gor || LAB.cur !== DN.id || document.hidden) {
    return;
  }
  let ok = false;
  try {
    ok = DN.n >= (g.el == null ? 1 : g.el) && !!g.ok(I0.gor());
  } catch (e) {
    console.error(e);
  }
  DN.say = ok ? DN.say + 1 : 0;
  if (DN.say >= 2) {
    clearInterval(DN.z);
    DN.z = 0;
    dnBitir(true);
  }
}
function dnBitir(tuttu) {
  const T = dnD().t, t = T[DN.id] = T[DN.id] || {}, yeni = !t[DN.q];
  if (yeni) {
    t[DN.q] = [dayKey(), tuttu ? 1 : 0];
    bump(dayKey(), "lab", 1);
    DB.save();
    if (typeof mkC !== "undefined") mkC = null;
  }
  DN.xp = !yeni || isTeacher() ? 0 : dnBugun() <= DN_GUN ? 10 : -1;
  DN.as = "sonuc";
  dnCiz();
}
const dnNokta = () => '<span class="dn-n" role="img" aria-label="Deneyle oynama: '.concat(Math.min(DN.n, DN_ETK), " / ").concat(DN_ETK, '">').concat(Array.from({ length: DN_ETK }, (_, i) => "<i".concat(i < DN.n ? ' class="on"' : "", "></i>")).join(""), "</span>");
function dnSira(o) {
  const n = o.length, s = o.map((x, i) => i);
  if (o.every((x) => /^[−%\d]/.test(x))) return s;
  let h = DN.q * 7 + 3;
  for (let i = 0; i < DN.id.length; i++) h = (h * 31 + DN.id.charCodeAt(i)) % 9973;
  return s.map((i) => (i + h) % n);
}
function dnSec(o, dis) {
  return '<div class="dn-o" role="group" aria-label="'.concat(DN.as === "tahmin" ? "Tahminini seç" : "Ne gördün?", '">').concat(dnSira(o).map((i, sr) => {
    const x = o[i], oy = doOy(i);
    return '<button type="button" class="dn-b'.concat(DN.as === "dene" && DN.t === i ? " tah" : "", '" data-act="dn-sec" data-i="').concat(i, '"').concat(dis ? " disabled" : "", "><b>").concat("ABCD"[sr], "</b><span>").concat(esc(x)).concat(oy ? "<small>".concat(esc(oy), "</small>") : "", "</span></button>");
  }).join(""), "</div>");
}
function dnCiz() {
  const el = $("#sim-tah");
  if (!el) return;
  const g = DN.l[DN.q], T = dnT(DN.id), top = DN.l.length, gv = !!(DN.def && DN.def.gorev);
  let h = "";
  const ust = (ad, sag) => '<p class="dn-u"><span class="tag">'.concat(ad, '</span><span class="hint">').concat(top > 1 ? "".concat(DN.q + 1, "/").concat(top) : "", "</span>").concat(sag || "", "</p>"), xpT = isTeacher() || T[DN.q] || dnBugun() >= DN_GUN ? "" : '<span class="dn-xp">+10 XP</span>';
  if (!g || !DN.as) h = "";
  else if (DN.as === "tahmin") h = ust("Önce tahmin et", xpT) + '<h2 class="dn-q">'.concat(esc(g[0]), "</h2>").concat(dnSec(g[1]), '<p class="hint">Yanlış tahmin sorun değil, deney doğrusunu gösterecek.</p>');
  else if (DN.as === "dene") h = ust("Şimdi dene", dnNokta()) + '<h2 class="dn-q">'.concat(esc(g[0]), '</h2><p class="dn-ip">').concat(esc(g[4]), "</p>").concat(DN.y ? '<p class="no-t" role="status">Öyle görünmüyor. Bir daha deneyip tekrar işaretle.</p>' : "", '<p class="f-h" id="dn-g">').concat(DN.n >= DN_ETK ? "Ne gördün?" : "Biraz deneyince gördüğünü işaretleyebilirsin.", "</p>").concat(dnSec(g[1], DN.n < DN_ETK));
  else if (DN.as === "gorev") h = ust("Görev", xpT) + '<h2 class="dn-q">'.concat(esc(g.q), "</h2>").concat(g.ip ? '<details class="dn-d"'.concat(DN.ipu ? " open" : "", "><summary>İpucu</summary><p>").concat(esc(g.ip), "</p></details>") : "", '<div class="row">').concat(g.kur ? '<button class="btn sm" data-act="dn-kur">Başlangıç düzenini aç</button>' : "").concat(top > 1 ? '<button class="link" data-act="dn-atla">Başka görev</button>' : "", "</div>");
  else if (DN.as === "sonuc" || DN.as === "goster") {
    const son = DN.l.every((x, i) => T[i]), xp = DN.xp > 0 ? '<span class="dn-xp ol">+10 XP</span>' : DN.xp < 0 ? '<span class="hint">Bugünün deney XP\'si doldu</span>' : "";
    h = ust(gv ? "Oldu!" : DN.as === "goster" ? "Doğrusu" : "Sonuç", xp) + (gv ? '<h2 class="dn-q">'.concat(esc(g.q), "</h2><p>").concat(esc(g.w), "</p>") : '<h2 class="dn-q">'.concat(esc(g[0]), '</h2><p class="dn-c"><b>').concat(esc(g[1][g[2]]), "</b></p><p>").concat(esc(g[3]), '</p><p class="').concat(DN.as === "goster" ? "hint" : DN.t === g[2] ? "ok-t" : "hint", '">').concat(DN.as === "goster" ? "Bu soruyu sonra bir daha deneyebilirsin." : DN.t === g[2] ? "Tahminin tuttu." : "Tahminin “".concat(esc(g[1][DN.t]), "” idi. Artık nedenini biliyorsun."), "</p>")) + '<div class="row">'.concat(son ? "" : '<button class="btn sm primary" data-act="dn-sira">'.concat(gv ? "Sıradaki görev" : DN.as === "goster" && DN.l.filter((x, i) => !T[i]).length === 1 ? "Yeniden dene" : "Sıradaki tahmin", "</button>")).concat($("#cal-lab") || isTeacher() ? "" : '<button class="btn sm" data-act="dn-sorai">'.concat(esc(mAd("e")), " sor</button>"), "</div>");
  } else if (DN.as === "bitti") {
    const tut = Object.values(T).filter((x) => x && x[1]).length;
    h = '<p class="dn-u"><span class="tag">Tamam</span></p><p class="dn-bt">'.concat(gv ? "Bu deneyin ".concat(top, " görevini de yaptın.") : "Bu deneyin ".concat(top, " tahminini de tamamladın").concat(tut ? ", ".concat(tut === top ? "hepsi" : tut + " tanesi", " tuttu") : "", "."), ' <button class="link" data-act="dn-bastan">Baştan yap</button></p>');
  }
  el.innerHTML = h ? '<section class="dn '.concat(DN.as, '" aria-label="').concat(gv ? "Görev" : "Tahmin", '">').concat(h, "</section>") : "";
}
function dnOyna(tur, a, b, c) {
  if (LAB.cur !== DN.id) return;
  if (!(tur === "p" && a !== "d") && !(tur === "h" && a)) dnSayac();
  if (tur === "h" && !a) dnTaslak();
  else if (LAB.inst && LAB.inst.al && tur !== "h") dnTaslak();
  if (doVar()) doYay(tur, a, b, c);
}
function dnSayac() {
  const n = Date.now();
  if (n - DN.son < 600) return;
  DN.son = n;
  DN.n++;
  if (DN.as !== "dene" || DN.n > DN_ETK) return;
  const el = $("#sim-tah .dn-n");
  if (el) el.outerHTML = dnNokta();
  if (DN.n < DN_ETK) return;
  const p = $("#dn-g");
  if (p) p.textContent = "Ne gördün?";
  $$("#sim-tah .dn-b").forEach((b) => {
    b.disabled = false;
  });
}
function dnTaslak() {
  clearTimeout(DN.ts);
  if (doVar() || DN.kay) return;
  const id = DN.id;
  DN.ts = setTimeout(() => {
    DN.ts = 0;
    if (LAB.cur === id) dnTaslakYaz(id);
  }, 1200);
}
function dnTaslakYaz(id) {
  const i = LAB.inst;
  if (!i || !i.al) return;
  try {
    const v = i.al();
    if (JSON.stringify(v).length < DN_BOY) {
      dnD().s[id] = v;
      DB.save();
    }
  } catch (e) {
    console.error(e);
  }
}
function dnDur(yeni) {
  clearInterval(DN.z);
  DN.z = 0;
  if (DN.ts) {
    clearTimeout(DN.ts);
    DN.ts = 0;
    if (!yeni) dnTaslakYaz(DN.id);
  }
  if (!yeni) {
    doSakla();
    DN.id = "";
    DN.as = "";
  }
}
function dnDurum() {
  const S = LAB.S, i = LAB.inst;
  if (!S || !LAB.cur || !i) return null;
  const v = {}, d = i.al ? { h: i.al() } : { v };
  if (!i.al) Object.keys(S.den || {}).forEach((k) => {
    if (["number", "string", "boolean"].includes(typeof S.vals[k])) v[k] = S.vals[k];
  });
  if (S.view) d.b = ["yaw", "pitch", "dist"].map((k) => Math.round(S.view[k] * 1e3) / 1e3);
  return d;
}
function dnUygula(d, uzak) {
  const S = LAB.S, i = LAB.inst;
  if (!d || typeof d !== "object" || !S || !i) return;
  const e = LAB.uzakta;
  LAB.uzakta = true;
  LAB.yeni = 1;
  try {
    if (d.h && i.ver) i.ver(JSON.parse(JSON.stringify(d.h)), !!uzak);
    else if (d.v && typeof d.v === "object") Object.keys(S.den).forEach((k) => {
      if (k in d.v) S.den[k](d.v[k]);
    });
    if (Array.isArray(d.b) && S.view && d.b.length === 3 && d.b.every((x) => typeof x === "number" && isFinite(x))) {
      const o = S.view;
      o.yaw = d.b[0];
      o.pitch = clamp(d.b[1], o.lo, o.hi);
      o.dist = clamp(d.b[2], o.min, o.max);
      o.auto = false;
      S.dirty = true;
    }
  } catch (x) {
    console.error(x);
  } finally {
    LAB.uzakta = e;
  }
}
const dnKod = (a, v) => btoa(unescape(encodeURIComponent(JSON.stringify([1, a, v])))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function dnKodAc(k) {
  try {
    const j = JSON.parse(decodeURIComponent(escape(atob(k.replace(/-/g, "+").replace(/_/g, "/")))));
    return Array.isArray(j) && j[0] === 1 && j[2] && typeof j[2] === "object" ? { a: String(j[1] || "").slice(0, 120), v: j[2] } : null;
  } catch (e) {
    return null;
  }
}
function dnAc(def, kod) {
  if (/^s-/.test(kod)) {
    const f = LAB.S && LAB.S.den.sis;
    if (f) f(kod.slice(2));
    return;
  }
  if (/^k-/.test(kod)) {
    const r = (dnOku().k || []).find((x) => x.i === kod.slice(2) && x.s === def.id);
    if (r) {
      DN.kay = r;
      dnUygula(r.v);
    } else toast("Bu kayıt defterinde yok.");
    return;
  }
  const p = kod.length < 16e3 && dnKodAc(kod);
  if (!p) {
    toast("Bağlantı eksik ya da bozuk, deney baştan açıldı.");
    return;
  }
  DN.kay = { a: p.a, v: p.v, dis: true };
  dnUygula(p.v);
}
function dnAlt() {
  const el = $("#sim-def");
  if (!el || !DN.def) return;
  const r = DN.kay;
  el.innerHTML = (r ? '<section class="block dn-kart"><p class="dn-u"><span class="tag">'.concat(r.dis ? "Paylaşılan deney" : "Defterimden", "</span>").concat(r.t ? '<span class="hint">'.concat(esc(fmtDay(new Date(r.t))), "</span>") : "", '</p><h2 class="dn-q">').concat(esc(r.a || DN.def.title), "</h2>").concat(dnMetin(r), "</section>") : "") + '<div class="row dn-alt"><button class="btn sm" data-act="dn-yaz">'.concat(I.notebook, "<span>").concat(r && !r.dis ? "Kaydı düzenle" : "Defterime kaydet", '</span></button><button class="btn sm" data-act="dn-paylas">').concat(I.share, "<span>Paylaş</span></button></div>");
}
const dnMetin = (r) => (r.h ? '<p class="dn-m"><b>Tahminim</b> '.concat(esc(r.h), "</p>") : "") + (r.r ? '<p class="dn-m"><b>Sonuç</b> '.concat(esc(r.r), "</p>") : "");
function dnDefterView() {
  const l = (dnOku().k || []).slice().sort((a, b) => (b.t || 0) - (a.t || 0)), ad = (id) => (LAB.sims.find((s) => s.id === id) || {}).title || "Deney";
  return '<header class="page-head slim"><a class="back" href="#/lab">'.concat(I.back, 'Laboratuvar</a></header><h1 class="page-title">Deney defterim</h1><p class="sub">Merak ettiğin soruyu yaz, tahmin et, dene, sonucu ekle. Deneyin ayarları da saklanır; açınca kaldığı yerden sürer.</p>\n    ').concat(l.length ? '<ul class="dn-l">'.concat(l.map((r) => '<li class="block"><a href="#/lab/'.concat(esc(r.s), "/k-").concat(esc(r.i), '"><strong>').concat(esc(r.a || ad(r.s)), '</strong><span class="hint">').concat(esc(ad(r.s))).concat(r.t > 0 ? " · ".concat(esc(fmtDay(new Date(r.t)))) : "", "</span>").concat(dnMetin(r), '</a><button class="icon-btn" data-act="dn-kmenu" data-i="').concat(esc(r.i), '" aria-label="').concat(esc(r.a || ad(r.s)), ': seçenekler">').concat(I.dots, "</button></li>")).join(""), "</ul>") : emptyBlock("Defterin boş", "Bir deneyi aç, ayarla ve altındaki “Defterime kaydet” düğmesine dokun. Tamamen kendi deneyini kurmak için serbest alanı kullanabilirsin.", '<a class="btn primary" href="#/lab/alan">Serbest deney alanı</a><a class="btn" href="#/lab">Bütün deneyler</a>'));
}
function dnYazSheet(r, durum) {
  if (!r && (dnOku().k || []).length >= DN_KAYIT) {
    toast("Defterde en çok ".concat(DN_KAYIT, " kayıt durur. Eskilerden birini sil."), { label: "Defterim", fn: () => go("#/lab/defter") });
    return;
  }
  const alan = (id, ad, ip, v, uz, sat) => '<label class="f-h" for="'.concat(id, '">').concat(ad, "</label>") + (sat ? '<textarea id="'.concat(id, '" class="input" rows="').concat(sat, '" maxlength="').concat(uz, '" placeholder="').concat(ip, '">').concat(esc(v || ""), "</textarea>") : '<input id="'.concat(id, '" class="input" maxlength="').concat(uz, '" placeholder="').concat(ip, '" value="').concat(esc(v || ""), '" autocomplete="off">'));
  const box = openSheet(r ? "Kaydı düzenle" : "Defterime kaydet", '<form id="dn-f">'.concat(alan("dn-a", "Neyi merak ettin?", "Örn. Yay sertleşirse periyot ne olur?", r && r.a, 120)).concat(alan("dn-h", "Tahminin", "İsteğe bağlı", r && r.h, 400, 2)).concat(alan("dn-r", "Ne oldu? Sonuç", "Deneyde gördüğünü yaz", r && r.r, 800, 3), '<p class="no-t" id="dn-e" role="alert" hidden></p><button class="btn primary block-btn">Kaydet</button></form>'));
  $("#dn-f", box).addEventListener("submit", (e) => {
    e.preventDefault();
    const al = (id) => $("#" + id, box).value.trim(), a = al("dn-a"), h = al("dn-h"), s = al("dn-r"), er = (t) => {
      const p = $("#dn-e", box);
      p.textContent = t;
      p.hidden = false;
    };
    if (!a && !h && !s) return er("En az bir alanı doldur.");
    if (durum && JSON.stringify(durum).length > DN_BOY) return er("Bu düzen çok büyük, birkaç parçayı silip tekrar dene.");
    const d = dnD();
    let k = r && d.k.find((x) => x.i === r.i);
    if (!k) {
      k = { i: newId().slice(0, 8), s: LAB.cur, t: Date.now() };
      d.k.push(k);
    }
    k.a = a;
    k.h = h;
    k.r = s;
    if (durum) k.v = durum;
    DB.save(true);
    closeSheet();
    toast("Defterine kaydedildi.", { label: "Defterim", fn: () => go("#/lab/defter") });
    if (route.page === "lab" && labId() === "defter") render();
    else if (LAB.cur === k.s) {
      DN.kay = k;
      dnAlt();
    }
  });
}
function dnPaylas(id, a, v) {
  return __async(this, null, function* () {
    const s = LAB.sims.find((x) => x.id === id);
    if (!s || !v) return;
    const url = SHARE_URL + "#/lab/" + id + "/" + dnKod(a || "", v), text = a ? "".concat(a, " (").concat(s.title, ")") : "Ders Özetim'de deney: ".concat(s.title);
    try {
      if (navigator.share) {
        yield navigator.share({ title: s.title, text, url });
        return;
      }
      yield navigator.clipboard.writeText(text + "\n" + url);
      toast("Bağlantı kopyalandı.");
    } catch (e) {
      if (e && e.name !== "AbortError") openSheet("Paylaş", '<p class="hint">Bağlantıyı kopyala:</p><textarea class="input" rows="4" readonly>'.concat(esc(url), "</textarea>"));
    }
  });
}
const DO = { oda: "", id: "", kim: "", d: null, oy: {}, yeni: false, sor: 0, z: {}, cev: 0, uz: 0 };
const doVar = () => !!DO.id && route.page === "oda" && Room.id && DO.oda === Room.id && Room.tab === "deney" && !!$("#rm-deney #sim-cv");
const doGonder = (d) => {
  if (Room.ch && Room.id) Room.ch.send({ type: "broadcast", event: "dn", payload: Object.assign({ u: Cloud.uid }, d) });
};
const doAd = (u) => u === Cloud.uid ? "Sen" : firstName((Room.present[u] || {}).name) || "Biri";
function doSifirla() {
  Object.values(DO.z).forEach((x) => clearTimeout(x.t));
  clearTimeout(DO.cev);
  Object.assign(DO, { oda: Room.id || "", id: "", kim: "", d: null, oy: {}, yeni: false, z: {}, sor: 0 });
}
const doOda = () => {
  if (DO.oda !== (Room.id || "")) doSifirla();
};
function doOy(i) {
  if (!DO.id || DN.as === "tahmin" || !doVar()) return "";
  const o = DO.oy[DN.q] || {};
  return Object.keys(o).filter((u) => o[u] === i && u !== Cloud.uid).map(doAd).join(", ");
}
function doKur() {
  const el = $("#rm-deney");
  if (!el) return;
  doOda();
  DO.yeni = false;
  if (!DO.id) {
    if (el.dataset.d === "sec") return;
    stopSim();
    el.dataset.d = "sec";
    el.innerHTML = '<div class="do-ust"><div class="do-b"><strong>Birlikte bir deney seçin</strong><span class="hint" id="do-k">Seçtiğin deney odadaki herkeste açılır.</span></div>'.concat(rmGenB(), '</div><div class="do-g"><div class="cal-dl" id="do-l">').concat([["Kendin kur", LAB.sims.filter((s2) => s2.kur)]].concat(LAB_SUBJ.map((d) => [d, LAB.sims.filter((s2) => s2.subject === d && !s2.kur)])).filter((x) => x[1].length).map(([ad, l]) => '<section class="lab-sec"><h2>'.concat(esc(ad), '<span class="hint">').concat(l.length, '</span></h2><ul class="lab-grid">').concat(l.map(labCard).join(""), "</ul></section>")).join(""), "</div></div>");
    if (Date.now() - DO.sor > 4e3) {
      DO.sor = Date.now();
      doGonder({ o: "ne" });
    }
    return;
  }
  if (el.dataset.d === DO.id && $("#sim-cv", el)) return;
  const s = LAB.sims.find((x) => x.id === DO.id);
  if (!s) {
    DO.id = "";
    return doKur();
  }
  stopSim();
  el.dataset.d = DO.id;
  el.innerHTML = '<div class="do-ust"><div class="do-b"><strong>'.concat(esc(s.title), '</strong><span class="hint" id="do-k" role="status">').concat(DO.kim ? esc(doAd(DO.kim)) + (DO.kim === Cloud.uid ? " açtın" : " açtı") : "", '</span></div><button class="btn sm" data-act="do-degis">Başka deney</button>').concat(rmGenB(), '</div><div class="do-g"><div class="cal-lab" id="cal-lab" data-id="').concat(esc(s.id), '">').concat(simBody(s, true), "</div></div>");
  openSim(s);
}
function doBasla() {
  if (DO.d) dnUygula(DO.d, true);
  DO.sor = Date.now();
  doGonder({ o: "ne" });
  dnCiz();
}
function doBirak() {
  const el = $("#rm-deney");
  if (!el || !el.dataset.d) return;
  if ($("#sim-cv", el)) stopSim();
  el.innerHTML = "";
  delete el.dataset.d;
}
function doSakla() {
  if (doVar() && LAB.cur === DO.id && LAB.stop) DO.d = dnDurum() || DO.d;
}
function doSecim(id) {
  doOda();
  if (!LAB.sims.some((s) => s.id === id)) return;
  const el = $("#rm-deney");
  Object.assign(DO, { id, kim: Cloud.uid, d: null, oy: {} });
  if (el) delete el.dataset.d;
  doGonder({ o: "ac", id });
  doKur();
}
const doDurum = (t) => {
  const e = $("#do-k");
  if (!e) return;
  e.textContent = t;
  clearTimeout(DO.kz);
  DO.kz = setTimeout(() => {
    if (e.isConnected) e.textContent = "";
  }, 3500);
};
function doSeyrek(k, ms, f) {
  const z = DO.z[k] = DO.z[k] || { s: 0, t: 0 }, n = Date.now(), at = () => {
    z.s = Date.now();
    z.t = 0;
    f();
  };
  if (z.t) clearTimeout(z.t);
  if (n - z.s >= ms) at();
  else z.t = setTimeout(at, ms - (n - z.s));
}
function doYay(tur, a, b, c) {
  const id = DO.id, G = (d) => doGonder(Object.assign({ id }, d));
  if (tur !== "g" && LAB.inst && LAB.inst.al) {
    doSeyrek("h", 140, () => {
      if (LAB.cur === id && LAB.inst && LAB.inst.al) G({ o: "h", h: LAB.inst.al() });
    });
    return;
  }
  if (tur === "d") doSeyrek("d" + a, 110, () => G({ o: "d", k: a, v: LAB.S && LAB.S.vals[a] }));
  else if (tur === "b") {
    const r = Math.floor(Math.random() * 2147483647);
    if (LAB.S) LAB.S.rnd = doRast(r);
    G({ o: "b", i: a, r });
  } else if (tur === "p") {
    const y = (n) => Math.round(n * 10) / 10;
    if (a === "m") doSeyrek("p", 90, () => G({ o: "p", t: "m", x: y(b), y: y(c) }));
    else {
      const z = DO.z.p;
      if (z && z.t) {
        clearTimeout(z.t);
        z.t = 0;
      }
      if (a === "u" && DO.pm) G({ o: "p", t: "m", x: y(DO.pm[0]), y: y(DO.pm[1]) });
      G(a === "d" ? { o: "p", t: "d", x: y(b), y: y(c) } : { o: "p", t: "u" });
    }
    DO.pm = a === "m" ? [b, c] : null;
  } else if (tur === "g") doSeyrek("g", 150, () => {
    const w = LAB.S && LAB.S.view;
    if (w) G({ o: "g", y: +w.yaw.toFixed(3), p: +w.pitch.toFixed(3), d: +w.dist.toFixed(2) });
  });
  else if (tur === "t") G({ o: "t", i: a });
}
const doRast = (n) => {
  let a = n >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
function doGeldi(m) {
  if (!m || !m.u || m.u === Cloud.uid || !Room.id || !Room.present[m.u]) return;
  doOda();
  const sim = (id) => typeof id === "string" && LAB.sims.some((s) => s.id === id);
  if (m.o === "ac") {
    if (!sim(m.id)) return;
    const ayni = DO.id === m.id, s = LAB.sims.find((x) => x.id === m.id), el = $("#rm-deney");
    Object.assign(DO, { id: m.id, kim: m.u, d: null, oy: {} });
    if (el && !(ayni && Room.tab === "deney")) delete el.dataset.d;
    if (Room.tab === "deney") doKur();
    else {
      DO.yeni = true;
      Room.paintCtl();
      const t = "".concat(doAd(m.u), " ortak deney açtı: ").concat(s.title, "."), ac = () => {
        if (route.page !== "oda") go("#/oda/" + Room.id);
        if (Room.tab !== "deney") Room.sekme("deney");
      };
      Room.not(t, "", "");
      toast(t, { label: "Aç", fn: ac });
    }
    return;
  }
  if (m.o === "kapat") {
    if (!DO.id || !(m.u === DO.kim || Room.modMu(m.u))) return;
    doSifirla();
    if (Room.tab === "deney") {
      doBirak();
      doKur();
      doDurum(doAd(m.u) + " deneyi kapattı.");
    }
    Room.paintCtl();
    return;
  }
  if (m.o === "ne") {
    if (!DO.id) return;
    const l = Object.keys(Room.present).concat(Cloud.uid).filter((u, i2, a) => a.indexOf(u) === i2 && u !== m.u).sort(), s = doVar() && LAB.stop ? l.indexOf(Cloud.uid) : l.indexOf(Cloud.uid) + 8;
    clearTimeout(DO.cev);
    DO.ist = m.u;
    DO.cev = setTimeout(() => {
      if (DO.id) doGonder({ o: "bu", to: m.u, id: DO.id, kim: DO.kim, d: (doVar() ? dnDurum() : null) || DO.d, oy: DO.oy });
    }, 60 + s * 170);
    return;
  }
  if (m.o === "bu") {
    if (m.to !== Cloud.uid) {
      if (m.to === DO.ist) clearTimeout(DO.cev);
      return;
    }
    if (!sim(m.id) || Date.now() - DO.sor > 9e3) return;
    const yeni = DO.id !== m.id;
    if (yeni && DO.id && DO.kim === Cloud.uid) return;
    DO.id = m.id;
    DO.kim = Room.present[m.kim] || m.kim === Cloud.uid ? m.kim : "";
    if (m.d && typeof m.d === "object") DO.d = m.d;
    if (m.oy && typeof m.oy === "object") Object.keys(m.oy).slice(0, 12).forEach((q) => {
      const o = m.oy[q];
      if (o && typeof o === "object") DO.oy[q] = Object.assign({}, o, DO.oy[q]);
    });
    if (Room.tab === "deney") {
      if (yeni) doKur();
      else if (LAB.cur === DO.id && LAB.stop) {
        dnUygula(DO.d, true);
        if (DN.as === "dene") dnCiz();
      }
    } else if (yeni) {
      DO.yeni = true;
      Room.paintCtl();
    }
    return;
  }
  if (m.id !== DO.id) return;
  if (m.o === "oy") {
    if (Number.isInteger(m.q) && Number.isInteger(m.a) && m.q >= 0 && m.q < 12 && m.a >= 0 && m.a < 4) {
      (DO.oy[m.q] = DO.oy[m.q] || {})[m.u] = m.a;
      if (doVar() && DN.as === "dene" && DN.q === m.q) dnCiz();
      if (doVar()) doDurum("".concat(doAd(m.u), " tahminini yaptı."));
    }
    return;
  }
  if (!doVar() || LAB.cur !== DO.id || !LAB.inst) {
    if (m.o === "h" && m.h) DO.d = { h: m.h };
    else if (m.o === "d" && typeof m.k === "string") {
      DO.d = DO.d && DO.d.v ? DO.d : { v: {} };
      DO.d.v[m.k] = m.v;
    }
    return;
  }
  const S = LAB.S, i = LAB.inst, ad = doAd(m.u);
  LAB.uzakta = true;
  LAB.yeni = 1;
  try {
    if (m.o === "h" && i.ver) {
      i.ver(m.h, true);
      doDurum(ad + " düzenliyor");
    } else if (m.o === "d" && S.den && Object.prototype.hasOwnProperty.call(S.den, m.k)) {
      S.den[m.k](m.v);
      doDurum(ad + " ayarı değiştirdi");
    } else if (m.o === "b" && Number.isInteger(m.i)) {
      const b = $$("#sim-ctl > .sb-row > .btn")[m.i];
      if (b) {
        S.rnd = doRast(Number(m.r) || 1);
        b.click();
        doDurum("".concat(ad, ": ").concat(b.textContent));
      }
    } else if (m.o === "p" && (m.t === "u" || isFinite(m.x) && isFinite(m.y))) {
      if (m.t === "d" && i.down) i.down(+m.x, +m.y);
      if (m.t === "m" && i.move) i.move(+m.x, +m.y);
      if (m.t === "u" && i.up) i.up();
      if (m.t !== "u") doUc(ad, +m.x, +m.y);
    } else if (m.o === "g" && S.view) dnUygula({ b: [m.y, m.p, m.d] });
    else if (m.o === "t" && i.tap && typeof m.i === "string") {
      i.tap(m.i);
      S.dirty = true;
      doDurum(ad + " bir parçaya dokundu");
    }
    if (m.o !== "g" && !(m.o === "p" && m.t !== "d")) dnSayac();
  } catch (e) {
    console.error(e);
  } finally {
    LAB.uzakta = false;
  }
}
function doUc(ad, x, y) {
  const st = $("#sim-stage");
  if (!st) return;
  let e = $(".do-uc", st);
  if (!e) {
    e = document.createElement("span");
    e.className = "do-uc";
    e.setAttribute("aria-hidden", "true");
    st.appendChild(e);
  }
  e.textContent = ad;
  e.style.left = clamp(x / 10, 0, 100) + "%";
  e.style.top = clamp(y / (LAB.S.H || 620) * 100, 0, 100) + "%";
  e.hidden = false;
  clearTimeout(DO.uz);
  DO.uz = setTimeout(() => {
    e.hidden = true;
  }, 1400);
}
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('#rm-deney a[href^="#/lab/"]');
  if (!a) return;
  e.preventDefault();
  e.stopPropagation();
  doSecim(a.getAttribute("href").slice(6));
}, true);
Object.assign(ACT, {
  "dn-sec": (el) => {
    const i = Number(el.dataset.i), g = DN.l[DN.q];
    if (!g) return;
    if (DN.as === "tahmin") {
      DN.t = i;
      DN.as = "dene";
      DN.n = 0;
      DN.son = 0;
      dnCiz();
      if (doVar()) {
        (DO.oy[DN.q] = DO.oy[DN.q] || {})[Cloud.uid] = i;
        doGonder({ o: "oy", id: DO.id, q: DN.q, a: i });
      }
      const st = $("#sim-stage"), r = st && st.getBoundingClientRect();
      if (r && r.top > innerHeight - 150) st.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      return;
    }
    if (DN.as !== "dene" || DN.n < DN_ETK) return;
    if (i === g[2]) return dnBitir(DN.t === i);
    if (++DN.y >= 2) {
      DN.as = "goster";
      DN.xp = 0;
    } else {
      DN.n = DN_ETK - 1;
      DN.son = 0;
    }
    dnCiz();
  },
  "dn-sira": () => {
    const T = dnT(DN.id);
    let i = DN.l.findIndex((x, k) => k > DN.q && !T[k]);
    if (i < 0) i = DN.l.findIndex((x, k) => !T[k]);
    DN.ipu = false;
    dnSoru(i);
  },
  "dn-atla": () => {
    DN.ipu = false;
    dnSoru((DN.q + 1) % DN.l.length);
  },
  "dn-bastan": () => dnSoru(0),
  "dn-kur": () => {
    const g = DN.l[DN.q], i = LAB.inst;
    if (g && g.kur && i && i.kur) {
      i.kur(g.kur);
      DN.n = 0;
      DN.son = 0;
    }
  },
  "dn-sorai": () => {
    const g = DN.l[DN.q];
    if (!g) return;
    ui.askDraft = DN.def.gorev ? 'Laboratuvardaki "'.concat(DN.def.title, '" deneyinde şu görevi yaptım: ').concat(g.q, " Bunun arkasındaki kuralı YKS düzeyinde, bir örnekle anlatır mısın?") : 'Laboratuvardaki "'.concat(DN.def.title, '" deneyinde şu soruyu inceledim: ').concat(g[0], " Doğrusu: ").concat(g[1][g[2]], ". Nedenini YKS düzeyinde, bir örnekle anlatır mısın?");
    go("#/asistan/sor");
  },
  "dn-yaz": () => {
    const d = dnDurum();
    if (d) dnYazSheet(DN.kay && !DN.kay.dis ? DN.kay : null, d);
  },
  "dn-paylas": () => dnPaylas(LAB.cur, DN.kay ? DN.kay.a : "", dnDurum()),
  "dn-kmenu": (el) => {
    const r = (dnOku().k || []).find((x) => x.i === el.dataset.i);
    if (!r) return;
    const box = openSheet(r.a || "Kayıt", '<ul class="menu"><li><button data-k="ac"><span>Deneyi aç</span></button></li><li><button data-k="yaz"><span>Yazdıklarımı düzenle</span></button></li><li><button data-k="pay"><span>Paylaş</span></button></li><li><button data-k="sil" class="danger"><span>Sil</span></button></li></ul>');
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      const k = b.dataset.k;
      if (k === "sil") {
        if (b.dataset.armed !== "1") {
          b.dataset.armed = "1";
          b.innerHTML = "<span>Silmek için tekrar dokun</span>";
          return;
        }
        const d = dnD();
        d.k = d.k.filter((x) => x.i !== r.i);
        DB.save(true);
        closeSheet();
        render();
        toast("Kayıt silindi.", { label: "Geri al", fn: () => {
          dnD().k.push(r);
          DB.save(true);
          render();
        } });
        return;
      }
      closeSheet();
      if (k === "ac") go("#/lab/".concat(r.s, "/k-").concat(r.i));
      if (k === "yaz") dnYazSheet(r);
      if (k === "pay") dnPaylas(r.s, r.a, r.v);
    });
  },
  "rc-deney": () => Room.sekme("deney"),
  "do-degis": () => {
    const kapat = DO.kim === Cloud.uid || Room.mod, box = openSheet("Ortak deney", '<div class="opts">'.concat(kapat ? '<button class="opt" data-k="kapat"><span><strong>Başka deney seç</strong><span>Bu deney herkes için kapanır</span></span></button>' : "", '<button class="opt" data-k="cik"><span><strong>').concat(kapat ? "Yalnız ben çıkayım" : "Kameralara dön", "</strong><span>Deney odada açık kalır</span></span></button></div>").concat(kapat ? "" : '<p class="hint">Deneyi açan kişi ya da odanın sahibi başka bir deneye geçebilir.</p>'));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      closeSheet();
      if (b.dataset.k === "cik") {
        if (Room.tab === "deney") Room.sekme("deney");
        return;
      }
      doGonder({ o: "kapat" });
      doBirak();
      doSifirla();
      doKur();
      Room.paintCtl();
    });
  }
});
