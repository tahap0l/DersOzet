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
const XP_KURAL = [
  ["focus", "Odak ve kronometre", "Dakikası 1 XP", 600, 1, (v) => fmtMin(v)],
  ["test", "Çözülen soru", "Sorusu 1 XP", 500, 1, (v) => v + " soru"],
  ["tasks", "Biten görev", "Görevi 15 XP", 15, 15, (v) => v + " görev"],
  ["kart", "Ezber kartı", "İki kartı 1 XP", 100, 0.5, (v) => v + " kart"],
  ["lab", "Tamamlanan deney", "Deneyi 10 XP", 6, 10, (v) => v + " deney"],
  ["anlat", "Anlatılan konu", "Anlatımı 10 XP", 5, 10, (v) => v + " konu anlatımı"]
];
const XP_DENEME = 100, XP_SERI = 5;
const sevXp = (n) => 6 * (n - 1) * (n - 1);
const sevBul = (xp) => Math.max(1, Math.min(100, Math.floor(Math.sqrt(Math.max(0, xp) / 6) + 1e-9) + 1));
function xpGunler() {
  const S = DB.d.stats.days || {}, E = {}, out = {}, bugun = dayKey();
  let onceki = "", seri = 0;
  (DB.d.exams || []).forEach((x) => {
    if (x && x.on) E[x.on] = (E[x.on] || 0) + 1;
  });
  Array.from(new Set(Object.keys(S).concat(Object.keys(E)))).sort().forEach((k) => {
    if (k > bugun) return;
    const d = S[k] || {}, p = {}, a = {};
    let t = 0;
    XP_KURAL.forEach(([f, , , tv, c]) => {
      const v = Math.max(0, Math.min(tv, +d[f] || 0)), x = Math.floor(v * c);
      if (x) {
        p[f] = x;
        a[f] = v;
        t += x;
      }
    });
    if (E[k]) {
      a.deneme = Math.min(2, E[k]);
      p.deneme = a.deneme * XP_DENEME;
      t += p.deneme;
    }
    if (dayActive(k)) {
      seri = onceki && dayKey(addDays(fromKey(onceki), 1)) === k ? seri + 1 : 1;
      onceki = k;
      p.seri = Math.min(5, seri) * XP_SERI;
      a.seri = seri;
      t += p.seri;
    }
    if (t) out[k] = { t, p, a };
  });
  return out;
}
let mkC = null;
function mkSev() {
  const n = Date.now();
  if (mkC && mkC.d === DB.d && n - mkC.z < 1500) return mkC;
  const g = xpGunler();
  let xp = 0;
  Object.keys(g).forEach((k) => {
    xp += g[k].t;
  });
  const ogr = isTeacher(), lv = ogr ? 50 : sevBul(xp), bas = sevXp(lv), son = sevXp(lv + 1);
  return mkC = { d: DB.d, z: n, g, xp, lv, ogr, ev: ogr ? 4 : cnEvre(lv), kal: lv >= 100 ? 0 : son - xp, oran: lv >= 100 ? 1 : Math.max(0, Math.min(1, (xp - bas) / (son - bas))) };
}
function xpHiz() {
  const g = mkSev().g, b = fromKey(dayKey());
  let t = 0;
  for (let i = 1; i <= 14; i++) {
    const x = g[dayKey(addDays(b, -i))];
    if (x) t += x.t;
  }
  return t / 14;
}
const gunTahmin = (xp) => {
  const h = xpHiz();
  return h >= 5 ? Math.max(1, Math.ceil(xp / h)) : 0;
};
const mkE = () => {
  const e = DB.d.evr;
  return e && typeof e === "object" && !Array.isArray(e) ? e : DB.d.evr = {};
};
const mkUst = () => Math.max(mkSev().lv, +mkE().l || 0);
const mkTur = () => {
  const t = mkE().tur;
  return CN_TUR[t] && CN_TUR[t].lv <= mkUst() ? t : "kelebek";
};
const mkBekler = () => {
  const E = mkE(), s = mkSev();
  return !s.ogr && E.s > 0 && E.s < s.ev;
};
function mkForm() {
  const E = mkE(), s = mkSev();
  if (s.ogr) return CN_EVRE[E.evre] && E.evre <= 4 ? E.evre : 4;
  if (E.evre > 0 && E.evre < s.ev) return E.evre;
  return mkBekler() && E.bk === dayKey() ? E.s : 0;
}
const MK_MARKA = { tur: "kelebek", renk: "mor", goz: "yuvarlak", lv: 40, evre: 4, ad: "Kebelek" };
function mkAd() {
  try {
    if (!DB.d || !DB.d.onboarded) return "Kebelek";
    const t = mkTur();
    return String((mkE().ad || {})[t] || "").replace(/[<>&"'`\\]/g, "").trim().slice(0, 16) || CN_TUR[t].ad;
  } catch (e) {
    return "Kebelek";
  }
}
const mAd = (hal) => hal ? ek(mkAd(), hal) : mkAd();
function mkGor(x) {
  const E = mkE(), s = mkSev(), ust = mkUst(), tur = mkTur(), T = CN_TUR[tur], R = T.r.find((r) => r.id === (E.renk || {})[tur] && r.lv <= ust) || T.r[0], al = (L, v) => v && L[v] && L[v].lv <= ust ? v : "";
  return Object.assign({ tur, renk: R.id, kanat: al(CN_KANAT, E.kanat), bas: al(CN_BAS, E.bas), goz: al(CN_GOZ, E.goz) || "yuvarlak", boyun: al(CN_BOYUN, E.boyun), sirt: al(CN_SIRT, E.sirt), el: al(CN_EL, E.el), lv: s.lv, evre: tur === "kelebek" ? mkForm() : 0, ad: mkAd() }, x || {});
}
const mkCer = () => {
  const c = mkE().cer;
  return CN_CERCEVE[c] && CN_CERCEVE[c].lv <= mkUst() ? c : "";
};
const mkYalin = (g, mood, size) => cnSvg(g, mood, size).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + Math.round(size * 124 / 120) + '" stroke="#2A1D52" stroke-width="1.7" ').replace(">", "><style>.m-ns{stroke:none}</style>").replace(/var\(--[\w-]+,((?:[^()]|\([^()]*\))+)\)/g, "$1");
const avHarf = (n) => esc(String(n || "?").charAt(0).toLocaleUpperCase("tr"));
const avBen = (cls) => '<span class="av-w'.concat(cls ? " " + cls : "", '"><span class="avatar').concat(cls ? " " + cls : "", '">').concat(avHarf(DB.d.profile.name), "</span>").concat(cnCerceve(mkCer()), "</span>");
let mkZ = 0;
function mkDegisti() {
  mkC = null;
  clearTimeout(mkZ);
  mkZ = setTimeout(mkBak, 700);
}
const mkYeni = (a, b) => [CN_BAS, CN_BOYUN, CN_SIRT, CN_EL, CN_GOZ, CN_KANAT, CN_CERCEVE].reduce((l, L) => l.concat(Object.keys(L).filter((k) => L[k].lv > a && L[k].lv <= b).map((k) => L[k].ad)), Object.keys(CN_TUR).filter((k) => CN_TUR[k].lv > a && CN_TUR[k].lv <= b).map((k) => CN_TUR[k].tur + " maskotu"));
function mkBak() {
  if (!DB.d || !DB.d.onboarded || typeof Cloud !== "undefined" && Cloud.booting || isTeacher()) return;
  mkC = null;
  const E = mkE(), s = mkSev();
  if (!E.l) {
    E.l = s.lv;
    E.s = s.ev;
    if (s.lv > 1) E.ilk = 1;
    DB.save();
    if (route.page === "bugun") render();
    return;
  }
  if (s.lv <= E.l) return;
  const eski = E.l, yeni = mkYeni(eski, s.lv);
  E.l = s.lv;
  const evrim = s.ev > (E.s || 1);
  if (evrim) E.bk = dayKey();
  DB.save();
  const bildir = (n) => {
    const t = $("#toast");
    if (n < 5 && t && t.classList.contains("show")) {
      setTimeout(() => bildir(n + 1), 2200);
      return;
    }
    if (evrim) toast("".concat(mkTur() === "kelebek" ? mAd() : "Kebelek", " evrim geçiriyor!"), { label: "İzle", fn: mkIzle });
    else toast("".concat(s.lv, ". seviye!").concat(yeni.length ? " Açıldı: " + yeni.slice(0, 2).join(", ") + (yeni.length > 2 ? "…" : "") : ""), { label: "Bak", fn: () => go("#/kebelek") });
  };
  if (typeof checkBadges === "function") checkBadges();
  setTimeout(() => bildir(0), 450);
  if (route.page === "bugun" || route.page === "kebelek") render();
}
function mkHaber() {
  const E = mkE(), s = mkSev();
  if (s.ogr || mkTur() !== "kelebek") return null;
  if (mkBekler()) return { t: "Bende bir şeyler oluyor… Evrim geçirmek üzereyim!", d: '<button class="mc-btn ana" data-act="kb-izle">Evrimi izle</button>' };
  if (E.ilk) return { t: "Artık çalıştıkça büyüyorum. Bugüne kadarki çalışman ".concat(s.xp.toLocaleString("tr"), " XP etti; ").concat(s.lv, ". seviyedeyiz, evremiz ").concat(CN_EVRE[s.ev].ad.toLocaleLowerCase("tr"), "."), d: '<button class="mc-btn ana" data-act="kb-izle">Evrimi izle</button>' };
  if (s.lv === 1) return { t: "Daha ".concat(CN_EVRE[1].ad.toLocaleLowerCase("tr"), "dayım. ").concat(s.kal, " dakika çalışırsan ilk seviyeyi atlarız."), d: "" };
  return null;
}
const mkSerit = () => {
  const s = mkSev();
  return s.ogr ? "" : '<a class="mc-sv" href="#/kebelek" aria-label="'.concat(s.lv, ". seviye. ").concat(s.kal ? s.kal + " XP sonra yeni seviye. " : "", 'Ayrıntıyı aç"><b>').concat(s.lv, '. seviye</b><i style="--p:').concat((s.oran * 100).toFixed(1), '%"></i></a>');
};
const evrYavas = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function evrSes(l) {
  if (DB.d.profile.sound === false) return;
  try {
    audioWake();
    const t = audioCtx.currentTime;
    l.forEach(([f, s, d]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      o.connect(g);
      g.connect(audioCtx.destination);
      g.gain.setValueAtTime(1e-4, t + s);
      g.gain.exponentialRampToValueAtTime(0.12, t + s + 0.02);
      g.gain.exponentialRampToValueAtTime(1e-4, t + s + d);
      o.start(t + s);
      o.stop(t + s + d + 0.05);
    });
  } catch (e) {
  }
}
function evrimOyna(dizi, son) {
  const eskiO = $(".evr");
  if (eskiO) eskiO.remove();
  closeSheet();
  const s = mkSev(), don = document.activeElement;
  const g = (e) => mkGor({ tur: "kelebek", renk: (mkE().renk || {}).kelebek || "mor", kanat: "", evre: e === s.ev ? 0 : e, lv: s.lv }), w = Math.min(230, Math.round(innerWidth * 0.56)), hedef = dizi[dizi.length - 1], E = CN_EVRE[hedef];
  const el = document.createElement("div");
  el.className = "evr";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-label", "Evrim");
  el.innerHTML = '<div class="evr-r" aria-hidden="true"></div><div class="evr-m"><div class="evr-a">'.concat(cnSvg(g(dizi[0]), "ok", w), '</div><div class="evr-b">').concat(cnSvg(g(dizi[1] || dizi[0]), "happy", w), '</div></div><div class="evr-y" aria-live="polite"><p>Bir şeyler oluyor…</p></div><div class="evr-d"></div>');
  document.body.appendChild(el);
  document.body.classList.add("evr-ac");
  const m = $(".evr-m", el), A = $(".evr-a", el), B = $(".evr-b", el);
  let bitti = false;
  const Z = /* @__PURE__ */ new Set(), bekle = (f, t) => {
    const z = setTimeout(() => {
      Z.delete(z);
      f();
    }, t);
    Z.add(z);
  };
  const kapat = (git) => {
    Z.forEach(clearTimeout);
    el.remove();
    document.body.classList.remove("evr-ac");
    window.removeEventListener("keydown", tus, true);
    if (son) son();
    if (git) go("#/kebelek");
    else if (don && document.contains(don)) try {
      don.focus({ preventScroll: true });
    } catch (e) {
    }
  };
  const final = () => {
    if (bitti) return;
    bitti = true;
    Z.forEach(clearTimeout);
    Z.clear();
    el.className = "evr son";
    m.className = "evr-m";
    A.hidden = true;
    B.hidden = false;
    B.innerHTML = cnSvg(g(hedef), "happy", w);
    if (!evrYavas()) {
      const p = document.createElement("div");
      p.className = "evr-p";
      p.setAttribute("aria-hidden", "true");
      p.innerHTML = Array.from({ length: 26 }, (_, i) => '<i style="--a:'.concat((i * 13.85 + i % 3 * 5).toFixed(0), "deg;--u:").concat(110 + i * 37 % 120, "px;--g:").concat(i * 29 % 260, "ms;--c:").concat(["#FFD75E", "#C9B8FF", "#FF9EC0", "#8FD8FF"][i % 4], '"></i>')).join("");
      m.appendChild(p);
    }
    evrSes([[523, 0, 0.35], [659, 0.11, 0.35], [784, 0.22, 0.4], [1047, 0.34, 0.8]]);
    const yeni = mkYeni(dizi.length > 2 ? 0 : CN_EVRE[dizi[0]].son, s.lv);
    $(".evr-y", el).innerHTML = '<p class="evr-u">'.concat(s.lv, ". seviye</p><h2>").concat(esc(E.ad), "</h2><p>").concat(esc(E.soz), "</p>").concat(yeni.length ? '<p class="evr-n">'.concat(dizi.length > 2 ? "Çalışmanla ".concat(yeni.length, " yeni parça açıldı") : "Açıldı: " + esc(yeni.slice(0, 4).join(", ")), "</p>") : "");
    $(".evr-d", el).innerHTML = '<button class="btn primary" data-k="1">Devam</button><button class="btn" data-k="2">Gardıroba bak</button>';
    $('[data-k="1"]', el).focus({ preventScroll: true });
  };
  const adim = (i) => {
    if (i >= dizi.length - 1) {
      final();
      return;
    }
    const kisa = dizi.length > 2;
    A.innerHTML = cnSvg(g(dizi[i]), "ok", w);
    B.innerHTML = cnSvg(g(dizi[i + 1]), "happy", w);
    A.hidden = false;
    B.hidden = true;
    m.className = "evr-m sars";
    $(".evr-y", el).innerHTML = "<p>".concat(kisa ? esc(CN_EVRE[dizi[i]].ad) : "Bir şeyler oluyor…", "</p>");
    evrSes([[196, 0, 0.5], [220, 0.35, 0.5]]);
    bekle(() => {
      m.className = "evr-m sars beyaz";
      let ac = false;
      const D = kisa ? [120, 100, 80, 60] : [230, 210, 180, 150, 120, 95, 75, 60, 50, 45];
      const cevir = (k) => {
        if (k >= D.length) {
          if (i + 1 >= dizi.length - 1) final();
          else {
            A.hidden = true;
            B.hidden = false;
            m.className = "evr-m zipla";
            bekle(() => adim(i + 1), 520);
          }
          return;
        }
        ac = !ac;
        A.hidden = ac;
        B.hidden = !ac;
        evrSes([[260 + k * 45, 0, 0.07]]);
        bekle(() => cevir(k + 1), D[k]);
      };
      cevir(0);
    }, kisa ? 650 : 1350);
  };
  const tus = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      if (bitti) kapat();
      else final();
    } else if (e.key === "Tab") {
      const l = $$("button", el);
      if (!l.length) {
        e.preventDefault();
        return;
      }
      const i = l.indexOf(document.activeElement);
      e.preventDefault();
      l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus();
    }
  };
  window.addEventListener("keydown", tus, true);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) kapat(b.dataset.k === "2");
    else if (!bitti) final();
  });
  if (evrYavas() || dizi.length < 2) final();
  else adim(0);
}
function mkIzle() {
  const E = mkE(), s = mkSev(), ilk = !!E.ilk, bas = ilk ? 1 : Math.min(s.ev, E.s || 1), dizi = [];
  for (let i = bas; i <= s.ev; i++) dizi.push(i);
  evrimOyna(dizi, () => {
    delete E.ilk;
    delete E.bk;
    E.s = s.ev;
    if (E.evre) E.evre = 0;
    DB.save();
    render();
  });
}
const KB = { sek: "tur", dene: null };
const KB_SEK = [["tur", "Maskot"], ["renk", "Renk"], ["kanat", "Kanat"], ["bas", "Şapka"], ["goz", "Gözlük"], ["boyun", "Boyun"], ["sirt", "Sırt"], ["el", "Elinde"], ["cer", "Çerçeve"]];
const KB_L = { kanat: CN_KANAT, bas: CN_BAS, goz: CN_GOZ, boyun: CN_BOYUN, sirt: CN_SIRT, el: CN_EL, cer: CN_CERCEVE };
function kbListe(sek) {
  const E = mkE(), g = mkGor(), kucuk = (x) => cnSvg(Object.assign({}, g, x), "ok", 74), ev = g.tur === "kelebek" && (g.evre || cnEvre(g.lv)) < 4 ? { evre: 4 } : {};
  if (sek === "tur") return Object.keys(CN_TUR).map((t) => {
    const T = CN_TUR[t], r = T.r.find((q) => q.id === (E.renk || {})[t]) || T.r[0];
    return [t, T.tur, T.lv, cnSvg(Object.assign({}, g, { tur: t, renk: r.id, kanat: "", evre: t === "kelebek" ? mkForm() : 0 }), "ok", 74), g.tur === t];
  });
  if (sek === "renk") return CN_TUR[g.tur].r.map((r) => [r.id, r.ad, r.lv, kucuk({ renk: r.id }), g.renk === r.id]);
  if (sek === "cer") return Object.keys(CN_CERCEVE).map((k) => [k === "yok" ? "" : k, CN_CERCEVE[k].ad, CN_CERCEVE[k].lv, '<span class="av-w lg"><span class="avatar lg">'.concat(avHarf(DB.d.profile.name), "</span>").concat(cnCerceve(k), "</span>"), mkCer() === (k === "yok" ? "" : k)]);
  const L = KB_L[sek], bos = sek === "goz" ? [] : [["", sek === "kanat" ? g.tur === "kelebek" ? "Kendi kanadı" : "Kanatsız" : "Boş", 1, kucuk(Object.assign({ [sek]: "" }, sek === "kanat" ? ev : {})), !g[sek]]];
  return bos.concat(Object.keys(L).filter((k) => !(sek === "kanat" && k === "klasik" && g.tur === "kelebek" && mkSev().ev < 5)).map((k) => [k, L[k].ad, L[k].lv, kucuk(Object.assign({ [sek]: k }, sek === "kanat" ? ev : {})), g[sek] === k]));
}
const kbXp = () => {
  const x = mkSev().g[dayKey()];
  return x || { t: 0, p: {}, a: {} };
};
function kbSahne() {
  const g = mkGor(), d = KB.dene, s = mkSev(), don = d ? Object.assign({}, g, d.s === "tur" ? { tur: d.id, renk: "", evre: 0, kanat: "" } : d.s === "cer" ? {} : { [d.s]: d.id }, d.s === "kanat" && g.tur === "kelebek" && s.ev < 4 ? { evre: 4 } : {}) : g;
  return '<div class="kb-sahne'.concat(d ? " dene" : "", '" data-e="').concat(don.tur === "kelebek" ? don.evre || cnEvre(don.lv) : 0, '"><button class="kb-mas" data-act="kb-sev" aria-label="').concat(esc(mkAd()), ': sevmek için dokun">').concat(cnSvg(don, d ? "happy" : mascotMood(), d ? 156 : 190), "</button>").concat(d && d.s === "cer" ? '<span class="kb-cer">'.concat('<span class="av-w lg"><span class="avatar lg">'.concat(avHarf(DB.d.profile.name), "</span>").concat(cnCerceve(d.id), "</span>"), "</span>") : "").concat(d ? '<p class="kb-not"><strong>'.concat(esc(d.ad), "</strong> ").concat(d.lv, ". seviyede açılır").concat(sevXp(d.lv) > s.xp ? ", ".concat((sevXp(d.lv) - s.xp).toLocaleString("tr"), " XP kaldı") : "", '. <button class="link" data-act="kb-birak">Önizlemeyi kapat</button></p>') : "", "</div>");
}
function kbSeviye() {
  const s = mkSev();
  if (s.ogr) return '<p class="hint kb-ogr">Hoca hesabında 50. seviyeye kadar bütün parçalar açıktır. Öğrencilerin kendi maskotlarını çalışarak büyütür.</p>';
  const E = CN_EVRE[s.ev], N = CN_EVRE[s.ev + 1], kx = N ? sevXp(N.bas) - s.xp : 0, gn = N ? gunTahmin(kx) : 0, x = kbXp(), pr = Object.keys(x.p).map((k) => {
    const r = XP_KURAL.find((q) => q[0] === k);
    return "<li><span>".concat(r ? esc(r[5](x.a[k])) : k === "seri" ? "Seri, ".concat(x.a.seri, ". gün") : "".concat(x.a.deneme, " deneme"), "</span><b>+").concat(x.p[k], "</b></li>");
  });
  return '<div class="kb-sv"><p class="kb-s1"><strong>'.concat(s.lv, ". seviye</strong><span>").concat(esc(E.ad), "</span><b>").concat(s.xp.toLocaleString("tr"), ' XP</b></p><div class="kb-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="').concat(Math.round(s.oran * 100), '" aria-label="Seviye ilerlemesi"><i style="width:').concat((s.oran * 100).toFixed(1), '%"></i></div>\n    <p class="hint">').concat(s.kal ? "".concat(s.lv + 1, ". seviyeye ").concat(s.kal.toLocaleString("tr"), " XP kaldı.") : "En yüksek seviyedesin.").concat(N ? " Sonraki evre ".concat(esc(N.ad), ": ").concat(N.bas, ". seviye").concat(gn ? ", bu hızla yaklaşık ".concat(gn, " gün") : "", ".") : "", '</p>\n    <div class="kb-bg"><p><strong>Bugün</strong><b>+').concat(x.t, " XP</b></p>").concat(pr.length ? "<ul>".concat(pr.join(""), "</ul>") : '<p class="hint">Henüz XP yok. Bir görev bitir, soru çöz ya da sayacı başlat.</p>', "</div></div>");
}
function kebelekView() {
  if (KB.sek !== "tur" && !KB_SEK.some((x) => x[0] === KB.sek)) KB.sek = "tur";
  const s = mkSev(), E = mkE(), g = mkGor(), ust = mkUst(), L = kbListe(KB.sek), bekler = mkBekler() || E.ilk && !s.ogr, ac = L.filter((x) => x[2] <= ust).length, sr = L.filter((x) => x[2] > ust).sort((a, b2) => a[2] - b2[2])[0], simdi = g.tur === "kelebek" ? g.evre || cnEvre(g.lv) : 0;
  const b = fromKey(dayKey()), gx = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(b, i - 13), k = dayKey(d), v = s.g[k] ? s.g[k].t : 0;
    return { ad: String(d.getDate()), v, on: i === 13, tip: "".concat(v, " XP|").concat(fmtDay(d), " ").concat(DAYS[(d.getDay() + 6) % 7]) };
  });
  return '<header class="page-head"><h1>'.concat(esc(mkAd()), '</h1><button class="btn sm" data-act="kb-ad">').concat(I.pen, 'Adını değiştir</button></header>\n  <div class="kb"><div class="kb-sol">').concat(kbSahne()).concat(kbSeviye(), '</div>\n  <div class="kb-sag">\n    <section class="block"><div class="block-head"><h2>Gardırop</h2><button class="link" data-act="kb-zar">Karıştır</button></div>\n      <div class="kb-sek" role="tablist" aria-label="Gardırop">').concat(KB_SEK.map(([k, n]) => '<button class="fchip'.concat(KB.sek === k ? " on" : "", '" role="tab" aria-selected="').concat(KB.sek === k, '" data-act="kb-sek" data-k="').concat(k, '">').concat(n, "</button>")).join(""), '</div>\n      <p class="hint">').concat(ac, "/").concat(L.length, " açık").concat(sr ? ". Sıradaki: ".concat(esc(sr[1]), ", ").concat(sr[2], ". seviye") : "", ".").concat(KB.sek === "kanat" && g.tur === "kelebek" && simdi < 4 ? " Kanatlar kebelek olunca görünür." : "").concat(KB.sek === "cer" ? " Çerçeven profilinde ve adının yanında görünür." : "", '</p>\n      <div class="kb-g">').concat(L.map(([id, ad, lv, c, on]) => {
    const k = lv > ust;
    return '<button class="kb-o'.concat(on ? " on" : "").concat(k ? " kilit" : "", '" data-act="kb-giy" data-s="').concat(KB.sek, '" data-id="').concat(id, '" data-lv="').concat(lv, '" data-ad="').concat(esc(ad), '" aria-pressed="').concat(on, '"').concat(k ? ' aria-label="'.concat(esc(ad), ", ").concat(lv, '. seviyede açılır, önizle"') : "", '><span class="kb-r">').concat(c, "</span><strong>").concat(esc(ad), "</strong>").concat(k ? '<span class="kb-k">'.concat(lv, ". seviye</span>") : "", "</button>");
  }).join(""), '</div>\n    </section>\n    <section class="block"><div class="block-head"><h2>Kebelek\'in evrimi</h2>').concat(bekler ? '<button class="btn sm primary" data-act="kb-izle">Evrimi izle</button>' : "", '</div>\n      <ol class="kb-ev">').concat(CN_EVRE.slice(1).map((e, i) => {
    const n = i + 1, vr = s.ogr ? n <= 4 : n <= s.ev, on = simdi === n;
    return '<li><button class="kb-o'.concat(on ? " on" : "").concat(vr ? "" : " golge", '" data-act="kb-evre" data-n="').concat(n, '" aria-pressed="').concat(on, '"').concat(vr ? "" : ' aria-label="'.concat(esc(e.ad), ", ").concat(e.bas, '. seviyede"'), '><span class="kb-r">').concat(cnSvg({ tur: "kelebek", renk: (E.renk || {}).kelebek, goz: g.goz, evre: n, lv: 1, ad: e.ad }, "ok", 74), "</span><strong>").concat(esc(e.ad), '</strong><span class="kb-k">').concat(e.bas, "–").concat(e.son, "</span></button></li>");
  }).join(""), '</ol>\n      <p class="hint">').concat(s.ogr ? "Göstermek istediğin evreye dokun." : s.ev > 1 ? "Geçtiğin bir evreye dokunursan o hâliyle görünür." : "Çalıştıkça sıradaki evreler açılır.", '</p></section>\n  </div></div>\n  <a class="focus-cta sade fc-ara" href="#/odam"><span class="fc-ic">').concat(I.oda, "</span><span><strong>").concat(esc(mAd("in")), " odası</strong><span>").concat(s.ogr ? "Birlikte çalıştığınız odayı döşe." : "Kazandığın XP ile eşya al, odayı döşe.", '</span></span><span class="fc-go">').concat(I.next, "</span></a>\n  ").concat(s.ogr ? "" : '<section class="block"><div class="block-head"><h2>Son 14 gün</h2><span class="hint">günlük XP</span></div>'.concat(grSutun(gx, { ad: "Son 14 günün XP toplamları", boy: 120, bas: ["Gün", "XP"], y: (v) => v % 1 ? "" : v.toLocaleString("tr") }), '\n    <details class="kb-kural"><summary>XP nasıl kazanılır?</summary><ul>').concat(XP_KURAL.map((r) => "<li><strong>".concat(r[1], "</strong><span>").concat(r[2], ", günde en çok ").concat(Math.floor(r[3] * r[4]), "</span></li>")).join(""), "<li><strong>Deneme sonucu</strong><span>Denemesi ").concat(XP_DENEME, " XP, günde en çok ").concat(2 * XP_DENEME, '</span></li><li><strong>Seri</strong><span>Üst üste çalıştığın her gün 5, 10, 15, 20, sonra hep 25 XP</span></li></ul><p class="hint">XP ayrı bir sayaç değil, kayıtlı çalışmandan hesaplanır. Bir görevi geri açarsan XP\'si de geri alınır.</p></details>\n    <div class="row"><button class="btn" data-act="kb-paylas">').concat(I.share, "Maskotunu paylaş</button></div></section>"));
}
VIEWS.kebelek = kebelekView;
function kbCiz(sec) {
  const y = scrollY, sk = $(".kb-sek"), x = sk ? sk.scrollLeft : 0;
  render();
  const s2 = $(".kb-sek");
  if (s2) s2.scrollLeft = x;
  window.scrollTo(0, y);
  const e = sec && $(sec);
  if (e) e.focus({ preventScroll: true });
}
function kbGorsel() {
  return __async(this, null, function* () {
    yield document.fonts.ready;
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d"), P = paletteOf(DB.d.profile.palette), s = mkSev(), G = mkGor(), T = G.tur === "kelebek" ? CN_EVRE[G.evre || cnEvre(G.lv)].ad : CN_TUR[G.tur].tur, cs = getComputedStyle(document.documentElement), F = cs.getPropertyValue("--font").trim() || "Nunito, sans-serif", B = cs.getPropertyValue("--font-h").trim() || F, r = P.sw[0];
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, r);
    bg.addColorStop(1, "#1D1436");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const h = g.createRadialGradient(W / 2, 560, 40, W / 2, 560, 470);
    h.addColorStop(0, "rgba(255,255,255,.95)");
    h.addColorStop(0.62, "rgba(255,255,255,.72)");
    h.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, W, 1080);
    yield new Promise((res) => {
      const im = new Image();
      im.onload = () => {
        g.drawImage(im, W / 2 - 290, 260, 580, 600);
        res();
      };
      im.onerror = res;
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(mkYalin(G, "happy", 580));
    });
    const yaz = (t, y, f, o) => {
      g.font = f;
      g.globalAlpha = o || 1;
      g.fillText(t, W / 2, y);
      g.globalAlpha = 1;
    };
    g.fillStyle = "#fff";
    g.textAlign = "center";
    yaz(mkAd(), 170, "800 92px " + B);
    yaz(s.ogr ? T : "".concat(s.lv, ". seviye · ").concat(T), 1e3, "800 64px " + B);
    if (!s.ogr) yaz("".concat(s.xp.toLocaleString("tr"), " XP, hepsi çalışarak"), 1074, "700 40px " + F, 0.85);
    yaz("Ders Özetim", 1230, "800 44px " + B);
    yaz(SHARE_URL.replace(/^https?:\/\/|\/app\/.*$/g, "") + " · ücretsiz", 1286, "700 34px " + F, 0.75);
    return c;
  });
}
Object.assign(ACT, {
  "kb-sek": (el) => {
    KB.sek = el.dataset.k;
    KB.dene = null;
    kbCiz('[data-act="kb-sek"][data-k="'.concat(KB.sek, '"]'));
  },
  "kb-giy": (el) => {
    const { s, id, lv, ad } = el.dataset, E = mkE(), sec = '[data-act="kb-giy"][data-s="'.concat(s, '"][data-id="').concat(id, '"]');
    if (Number(lv) > mkUst()) {
      KB.dene = KB.dene && KB.dene.id === id && KB.dene.s === s ? null : { s, id, lv: Number(lv), ad };
      kbCiz(sec);
      const h = $(".kb-sahne");
      if (h && KB.dene) {
        const r = h.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight) h.scrollIntoView({ block: "center", behavior: evrYavas() ? "auto" : "smooth" });
      }
      return;
    }
    KB.dene = null;
    if (s === "tur") {
      E.tur = id;
      E.kanat = "";
    } else if (s === "renk") {
      E.renk = E.renk || {};
      E.renk[mkTur()] = id;
    } else E[s] = id;
    DB.save();
    if (typeof GZ !== "undefined") GZ.yuz = "";
    kbCiz(sec);
  },
  "kb-birak": () => {
    KB.dene = null;
    kbCiz(".kb-mas");
  },
  "kb-evre": (el) => {
    const n = Number(el.dataset.n), s = mkSev(), E = mkE(), e = CN_EVRE[n];
    if (n > (s.ogr ? 4 : s.ev)) {
      toast("".concat(e.ad, " ").concat(e.bas, ". seviyede. ").concat((sevXp(e.bas) - s.xp).toLocaleString("tr"), " XP kaldı."));
      return;
    }
    if (mkBekler() && n === s.ev) {
      mkIzle();
      return;
    }
    E.tur = "kelebek";
    E.evre = n === s.ev ? 0 : n;
    DB.save();
    if (typeof GZ !== "undefined") GZ.yuz = "";
    KB.dene = null;
    kbCiz('[data-act="kb-evre"][data-n="'.concat(n, '"]'));
  },
  "kb-izle": () => mkIzle(),
  "kb-zar": () => {
    const E = mkE(), u = mkUst(), s = (a) => a[Math.floor(Math.random() * a.length)], al = (L, bos) => {
      const l = Object.keys(L).filter((k) => L[k].lv <= u);
      return Math.random() < bos || !l.length ? "" : s(l);
    }, t = mkTur();
    E.renk = Object.assign({}, E.renk, { [t]: s(CN_TUR[t].r.filter((r) => r.lv <= u)).id });
    E.bas = al(CN_BAS, 0.15);
    E.goz = al(CN_GOZ, 0);
    E.boyun = al(CN_BOYUN, 0.3);
    E.sirt = al(CN_SIRT, 0.5);
    E.el = al(CN_EL, 0.4);
    E.kanat = t === "kelebek" && mkSev().ev < 4 ? "" : al(CN_KANAT, 0.5);
    DB.save();
    if (typeof GZ !== "undefined") GZ.yuz = "";
    KB.dene = null;
    kbCiz('[data-act="kb-zar"]');
  },
  "kb-ad": () => {
    const t = mkTur(), box = openSheet("Adını değiştir", '<form id="kb-af"><label class="fld"><span>Yeni adı</span><input class="input" id="kb-ai" maxlength="16" value="'.concat(esc(mkAd()), '" autocomplete="off" autofocus></label><p class="hint">Boş bırakırsan ').concat(esc(CN_TUR[t].ad), ' olur. Uygulama ondan artık bu adla söz eder.</p><div class="row"><button class="btn primary">Kaydet</button></div></form>'));
    $("#kb-af", box).addEventListener("submit", (e) => {
      e.preventDefault();
      const v = $("#kb-ai", box).value.replace(/[<>&"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 16), E = mkE();
      E.ad = E.ad || {};
      if (v && v !== CN_TUR[t].ad) E.ad[t] = v;
      else delete E.ad[t];
      DB.save();
      closeSheet();
      render();
    });
  },
  "kb-sev": (el) => {
    if (typeof GZ !== "undefined" && GZ.dok) ;
    el.classList.remove("zip");
    void el.offsetWidth;
    el.classList.add("zip");
    if (evrYavas()) return;
    for (let i = 0; i < 6; i++) {
      const k = document.createElement("i");
      k.className = "gz-k";
      k.textContent = "♥";
      k.style.setProperty("--a", i * 24 - 60 + "deg");
      k.style.setProperty("--g", i * 45 + "ms");
      el.appendChild(k);
      setTimeout(() => k.remove(), 1500);
    }
  },
  "kb-paylas": () => shareSheet({ t: "Maskotunu paylaş", a: "Arkadaşlarına gönderebileceğin bir görsel hazırladım.", ciz: kbGorsel, ad: "ders-ozetim-maskotum.png", yazi: "".concat(mkAd(), " ").concat(mkSev().lv, ". seviyede · Ders Özetim") })
});
