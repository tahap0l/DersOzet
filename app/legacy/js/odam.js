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
const ODM = { b: "duvar", dene: null, yuk: false, imza: "", h: "", z: 0 };
const ODM_NOT = {
  manzara: () => "Yağmur sesini açarsan camda yağmur yağar. Gökyüzü saate göre değişir.",
  lamba: () => "Akşam ve gece odayı bu lamba aydınlatır.",
  ust: () => "Kum saati sayaç çalışınca akar, radyo ortam sesi açıkken nota saçar.",
  raf: (o) => o.kitapN ? "Raftaki kitaplar bitirdiğin konular. Şimdiye kadar ".concat(o.kitapN, " konu bitirdin.") : "Raf, bitirdiğin konularla dolar. Konu takibinde bir konuyu işaretle, ilk kitabın gelsin.",
  sus: () => "Takvim, pano, saat ve rekor gerçek bilgilerinle dolar.",
  bitki: (o) => o.seriN ? "Bitkin serinle birlikte uzar. Serin ".concat(o.seriN, " gün.") : "Bitkin, üst üste çalıştığın günlerle uzar.",
  kose: () => "Şömine, ateş sesi açıkken ya da akşam olunca yanar."
};
const odmO = () => {
  const o = ortO();
  ["a", "s"].forEach((k) => {
    if (!o[k] || typeof o[k] !== "object" || Array.isArray(o[k])) o[k] = {};
  });
  return o;
};
const odmVar = (b, id) => {
  const x = OD_BOLUM[b] && OD_BOLUM[b][1][id];
  return !!x && (!x[1] || isTeacher() || b + "/" + id in odmO().a);
};
const odmKal = () => Math.max(0, mkSev().xp - Object.values(odmO().a).reduce((t, v) => t + (+v || 0), 0));
const odmXp = (n) => n.toLocaleString("tr") + " XP";
function odmVakit(d) {
  const i = odmO().i;
  if (/^(gun|aksam|gece)$/.test(i)) return i;
  d = d || /* @__PURE__ */ new Date();
  const g = (d - new Date(d.getFullYear(), 0, 1)) / 864e5, y = 6.1 + 1.42 * Math.cos((g - 172) / 365 * 2 * Math.PI), s = d.getHours() + d.getMinutes() / 60, dog = 12.8 - y, bat = 12.8 + y;
  return s < dog - 0.6 || s > bat + 0.7 ? "gece" : s < dog + 0.7 || s > bat - 0.9 ? "aksam" : "gun";
}
function odmDurum() {
  const n = sureNow(), L = ORTAM.cal ? ortL() : [], td = topicsDone(), K = [], P = DB.d.profile, sr = streakInfo().cur, h = hdG(), sa = (/* @__PURE__ */ new Date()).getHours(), mola = n && n.m === "pm" && T().mode !== "focus";
  if (!isTeacher()) mufList(P.track).forEach((g) => g.topics.forEach((t) => {
    if (td[t.id]) K.push([String(td[t.id]), subjColor(g.subject), subjRank(g.subject)]);
  }));
  const X = (DB.d.exams || []).filter((e) => e && e.total > 0 && SET_NAME[e.set]), T1 = X.filter((e) => e.set === "TYT"), en = (T1.length ? T1 : X).slice().sort((a, b) => b.total - a.total)[0];
  return {
    t: odmVakit(),
    gun: daysLeft(),
    seriN: sr,
    seri: Math.min(1, sr / 14),
    kitapN: K.length,
    kitap: K.sort((a, b) => b[0].localeCompare(a[0])).slice(0, 48).sort((a, b) => a[2] - b[2]).map((x) => x[1]),
    rekor: en ? [kindOf(en.set), fmtNet(en.total)] : null,
    hedef: h ? "".concat(String(h.u).replace(/\s*üniversitesi/i, ""), " ").concat(h.b) : P.goal && P.goal.dept || "",
    yagmur: L.includes("yagmur"),
    ates: L.includes("ates"),
    ses: L.length > 0,
    sure: !!n && !mola,
    mod: mola ? "happy" : n ? "ok" : sa >= 23 || sa < 6 ? "sleepy" : mascotMood()
  };
}
const odmMaskot = (g, m) => cnSvg(g, m, 112).replace("<svg ", '<svg x="189" y="110" ').replace(/style="width:[^"]*"/, 'width="112" height="116"');
function odmCiz() {
  const el = $(".odm-r");
  if (!el || typeof odSahne !== "function") return;
  const o = odmDurum(), S = Object.assign({}, odmO().s), g = mkGor(), d = ODM.dene;
  if (d) S[d.b] = d.id;
  const im = JSON.stringify([S, o, g]);
  if (im === ODM.imza && el.firstChild) {
    const n = /* @__PURE__ */ new Date(), a = $(".od-akr", el), y = $(".od-yel", el);
    if (a) {
      a.setAttribute("transform", "rotate(".concat((n.getHours() % 12 + n.getMinutes() / 60) * 30, " 236 70)"));
      y.setAttribute("transform", "rotate(".concat(n.getMinutes() * 6, " 236 70)"));
    }
    return;
  }
  ODM.imza = im;
  el.innerHTML = '<svg viewBox="0 0 480 340" role="img" aria-label="Çalışma odan: '.concat(esc(Object.keys(OD_BOLUM).map((b) => odEsya(b, odSec(S, b))[0]).filter((x) => x !== "Boş").join(", ")), '">').concat(odSahne(S, o, odmMaskot(g, o.mod)).replace('class="od-mas"', 'class="od-mas" data-act="odm-sev"').replace('class="od-dst"', 'class="od-dst" data-act="odm-sev"'), "</svg>");
  $(".odm-s").dataset.t = o.t;
}
function odmTik() {
  const t = $("#odm-t");
  if (route.page !== "odam" || !t) return;
  const m = sureMode(), n = sureNow(), f = sureFor(), yaz = n ? n.txt : m === "sw" ? swFmt(swMs()) : pmFmt(m === "ex" ? exLeft() : pmLeft());
  if (t.textContent !== yaz) {
    t.textContent = yaz;
    t.classList.toggle("uz", yaz.length > 5);
  }
  const h = [n ? n.m : "", m, T().mode, f.s, f.k, SW().acc > 0, ORTAM.cal ? ortL().join() : "", Math.floor(Date.now() / 6e4)].join("|");
  if (h === ODM.h) return;
  ODM.h = h;
  const ad = { pm: MODE_NAME[T().mode], sw: "Kronometre", ex: EX().ad + " denemesi" }[m];
  $("#odm-a").textContent = [ad, f.k || f.s || "ders seç"].join(" · ");
  const go2 = $(".odm-go");
  go2.innerHTML = n ? SI.pause : SI.play;
  go2.setAttribute("aria-label", n ? "Süreyi duraklat" : "Süreyi başlat");
  $("#odm-k").classList.toggle("run", !!n);
  $("#odm-bit").hidden = !(m === "sw" && !n && SW().acc);
  $$(".odm-m [data-m]").forEach((b) => {
    const on = b.dataset.m === m;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  });
  $(".odm-m").hidden = !!n || m === "ex" || SW().acc > 0;
  const s = $("#odm-sb");
  s.classList.toggle("on", ORTAM.cal);
  s.setAttribute("aria-label", ORTAM.cal ? "Ortam sesini durdur: ".concat(ortAd()) : ortL().length ? "Ortam sesini çal: ".concat(ortAd()) : "Ortam sesi seç");
  odmCiz();
}
setInterval(() => {
  if (route.page === "odam" && !document.hidden && DB.d) odmTik();
}, 15e3);
function odmDukkan() {
  const b = ODM.b, L = OD_BOLUM[b][1], sec = odSec(odmO().s, b), kal = odmKal(), hep = isTeacher(), D = odmDurum(), d = ODM.dene, isik = odmO().i || "oto";
  return '<div class="odm-xp">'.concat(hep ? "<p>Hoca hesabında bütün eşyalar açıktır.</p>" : "<p><strong>".concat(odmXp(kal), '</strong> harcayabilirsin</p><p class="hint">Çalıştıkça birikir. Eşya almak seviyeni düşürmez.</p>'), '<button class="link" data-act="odm-zar">Karıştır</button></div>\n    <div class="kb-sek odm-b" role="tablist" aria-label="Eşya türü">').concat(Object.keys(OD_BOLUM).map((k) => '<button class="fchip'.concat(k === b ? " on" : "", '" role="tab" aria-selected="').concat(k === b, '" data-act="odm-bol" data-k="').concat(k, '">').concat(OD_BOLUM[k][0], "</button>")).join(""), '</div>\n    <div class="kb-g odm-g">').concat(Object.keys(L).map((id) => {
    const [ad, xp] = L[id], v = odmVar(b, id), on = sec === id, dn = d && d.b === b && d.id === id;
    return '<button class="kb-o'.concat(on ? " on" : "").concat(dn ? " dene" : "", '" data-act="odm-sec" data-b="').concat(b, '" data-id="').concat(id, '" aria-pressed="').concat(on, '"').concat(v ? "" : ' aria-label="'.concat(esc(ad), ", ").concat(xp, ' XP, odada dene"'), '><span class="kb-r">').concat(odKucuk(b, id, Object.assign({}, D, { t: "gun", ates: true, seri: Math.max(0.6, D.seri), kitap: D.kitap.length ? D.kitap : ["#D8CBFF", "#F8E28F", "#AFD9F4", "#F6C4DA", "#BDE7B4"] })), "</span><strong>").concat(esc(ad), "</strong>").concat(v ? "" : '<span class="odm-f'.concat(xp <= kal ? " al" : "", '">').concat(odmXp(xp), "</span>"), "</button>");
  }).join(""), "</div>\n    ").concat(ODM_NOT[b] ? '<p class="hint odm-h">'.concat(ODM_NOT[b](D), "</p>") : "", '\n    <div class="odm-i"><p class="f-h">Odanın ışığı</p><div class="seg small" role="group" aria-label="Odanın ışığı">').concat([["oto", "Otomatik"], ["gun", "Gündüz"], ["aksam", "Akşam"], ["gece", "Gece"]].map(([k, n]) => '<button class="seg-b'.concat(isik === k ? " on" : "", '" data-act="odm-isik" data-k="').concat(k, '" aria-pressed="').concat(isik === k, '">').concat(n, "</button>")).join(""), "</div>").concat(isik === "oto" ? '<p class="hint">Otomatikte, dışarısı kararınca odan da kararır.</p>' : "", "</div>\n    ").concat(hep ? "" : '<a class="link" href="#/kebelek">XP nasıl kazanılır, seviyen kaç?</a>');
}
function odmDene() {
  const el = $("#odm-n"), d = ODM.dene;
  if (!el) return;
  el.hidden = !d;
  if (!d) return;
  const [ad, xp] = OD_BOLUM[d.b][1][d.id], ek1 = xp - odmKal(), g = ek1 > 0 ? gunTahmin(ek1) : 0;
  el.innerHTML = "<p><strong>".concat(esc(ad), "</strong><span>").concat(ek1 > 0 ? "".concat(odmXp(ek1), " daha gerek").concat(g ? ", bu hızla ".concat(g, " gün") : "") : odmXp(xp), "</span></p>").concat(ek1 > 0 ? "" : '<button class="btn primary sm" data-act="odm-al">Al</button>', '<button class="icon-btn ghost sm" data-act="odm-vaz" aria-label="Denemeyi kapat">').concat(I.close, "</button>");
}
function odmTaze(odak) {
  const s = $(".odm-sag .odm-d");
  if (s) {
    const c = $(".odm-b", s), x = c ? c.scrollLeft : 0;
    s.innerHTML = odmDukkan();
    const c2 = $(".odm-b", s);
    if (c2) c2.scrollLeft = x;
    const e = odak && $(odak, s);
    if (e) e.focus({ preventScroll: true });
  }
  odmDene();
  odmCiz();
}
const odmSecici = (d) => '[data-act="odm-sec"][data-b="'.concat(d.b, '"][data-id="').concat(d.id, '"]');
function odmYukle() {
  if (ODM.yuk || Retry.wait("oda")) return;
  ODM.yuk = true;
  loadJS("js/oda-ciz.js").then(() => {
    ODM.yuk = false;
    Retry.ok("oda");
    if (route.page === "odam") render();
  }, () => {
    ODM.yuk = false;
    Retry.fail("oda", /^odam$/, () => render());
    if (route.page === "odam") render();
  });
}
function odamView() {
  const bas = '<header class="page-head"><h1>Odam</h1><div class="row nowrap ph-r"><button class="icon-btn" data-act="odm-paylas" aria-label="Odanı paylaş" title="Odanı paylaş">'.concat(I.share, '</button><button class="icon-btn" data-act="odm-tam" aria-label="Tam ekran" title="Tam ekran">').concat(I.expand, "</button></div></header>");
  if (typeof odSahne !== "function") {
    odmYukle();
    return '<header class="page-head"><h1>Odam</h1></header><div class="odm-bos">'.concat(ODM.yuk ? '<span class="spinner" aria-hidden="true"></span><p class="hint">Oda hazırlanıyor…</p>' : "<p>Oda açılamadı. İnternetin gelince kendiliğinden yeniden denenecek.</p>", "</div>");
  }
  const ses = route.arg === "ses";
  return "".concat(bas, '<div class="odm"><div class="odm-sol">\n    <div class="odm-s"><div class="odm-r"></div><div class="odm-n" id="odm-n" hidden></div></div>\n    <div class="odm-k" id="odm-k"><button class="sure-go odm-go" data-act="odm-go"></button><button class="odm-z" data-act="sure-s" title="Dersi değiştir"><strong id="odm-t" role="timer"></strong><span id="odm-a"></span></button><button class="btn sm" data-act="sw-save" id="odm-bit" hidden>Bitir</button><button class="icon-btn" data-act="odm-ses" id="odm-sb">').concat(I.music, '</button><button class="icon-btn odm-cik" data-act="odm-tam" aria-label="Tam ekrandan çık">').concat(I.close, '</button></div>\n    <div class="seg small odm-m" role="group" aria-label="Sayaç türü"><button class="seg-b" data-act="f-mode" data-m="pm">Odak sayacı</button><button class="seg-b" data-act="f-mode" data-m="sw">Kronometre</button></div>\n  </div><div class="odm-sag"><nav class="seg" aria-label="Oda"><a class="seg-b').concat(ses ? "" : " on", '" href="#/odam"').concat(ses ? "" : ' aria-current="page"', '>Eşyalar</a><a class="seg-b').concat(ses ? " on" : "", '" href="#/odam/ses"').concat(ses ? ' aria-current="page"' : "", '>Ortam sesi</a></nav><div class="').concat(ses ? "odm-ss" : "odm-d", '">').concat(ses ? ortPanel() : odmDukkan(), "</div></div></div>");
}
odamView.after = () => {
  if (!$(".odm")) return;
  ODM.imza = ODM.h = "";
  if (route.arg === "ses") ODM.dene = null;
  odmDene();
  ortBoya();
  odmTik();
};
VIEWS.odam = odamView;
function odmGorsel() {
  return __async(this, null, function* () {
    yield document.fonts.ready;
    const W = 1080, H = 1350, c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d"), P = paletteOf(DB.d.profile.palette), s = mkSev(), cs = getComputedStyle(document.documentElement), F = cs.getPropertyValue("--font").trim() || "Nunito, sans-serif", B = cs.getPropertyValue("--font-h").trim() || F, o = odmDurum(), S = odmO().s;
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, P.sw[0]);
    bg.addColorStop(1, "#1D1436");
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1960" height="1388" viewBox="0 0 480 340">'.concat(odSahne(S, Object.assign(o, { mod: "happy" }), mkYalin(mkGor(), "happy", 112).replace("<svg ", '<svg x="189" y="110" ')), "</svg>");
    yield new Promise((res) => {
      const im = new Image();
      im.onload = () => {
        g.save();
        g.beginPath();
        if (g.roundRect) g.roundRect(50, 260, 980, 694, 44);
        else g.rect(50, 260, 980, 694);
        g.clip();
        g.drawImage(im, 50, 260, 980, 694);
        g.restore();
        res();
      };
      im.onerror = res;
      im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    });
    const ad = firstName(DB.d.profile.name), n = Object.keys(odmO().a).length, yaz = (t, y, f, a) => {
      g.font = f;
      g.globalAlpha = a || 1;
      let k = 1;
      while (g.measureText(t).width * k > W - 100) k -= 0.04;
      g.save();
      g.translate(W / 2, y);
      g.scale(k, k);
      g.fillText(t, 0, 0);
      g.restore();
      g.globalAlpha = 1;
    };
    g.fillStyle = "#fff";
    g.textAlign = "center";
    yaz(ad ? ek(ad, "in") + " odası" : "Çalışma odam", 176, "800 88px " + B);
    yaz(s.ogr ? "Ders çalışma odam" : "".concat(s.lv, ". seviye · ").concat(s.xp.toLocaleString("tr"), " XP"), 1056, "800 60px " + B);
    if (n && !s.ogr) yaz("".concat(n, " eşya, hepsi çalışarak"), 1126, "700 40px " + F, 0.85);
    yaz("Ders Özetim", 1240, "800 44px " + B);
    yaz(SHARE_URL.replace(/^https?:\/\/|\/app\/.*$/g, "") + " · ücretsiz", 1296, "700 34px " + F, 0.75);
    return c;
  });
}
const odmTamMi = () => document.body.classList.contains("odm-tam");
function odmTam(on) {
  if (on === odmTamMi()) return;
  document.body.classList.toggle("odm-tam", on);
  if (on !== tamMi()) tamEkran();
  if (on) {
    ODM.dene = null;
    odmTaze();
  }
  gzPaint();
}
Object.assign(ACT, {
  "odm-go": () => {
    sureToggle();
  },
  "odm-ses": () => {
    if (ortL().length) ACT["ort-go"]();
    else if (odmTamMi()) ACT["ort-panel"]();
    else go("#/odam/ses");
  },
  "odm-tam": () => odmTam(!odmTamMi()),
  "odm-bol": (el) => {
    ODM.b = el.dataset.k;
    ODM.dene = null;
    odmTaze('[data-act="odm-bol"][data-k="'.concat(ODM.b, '"]'));
  },
  "odm-sec": (el) => {
    const { b, id } = el.dataset, d = ODM.dene;
    if (odmVar(b, id)) {
      ODM.dene = null;
      odmO().s[b] = id;
      DB.save();
    } else ODM.dene = d && d.b === b && d.id === id ? null : { b, id };
    odmTaze(odmSecici({ b, id }));
  },
  "odm-vaz": () => {
    const d = ODM.dene;
    ODM.dene = null;
    odmTaze(d && odmSecici(d));
  },
  "odm-al": () => {
    const d = ODM.dene, O = odmO();
    if (!d || odmVar(d.b, d.id)) return;
    const k = d.b + "/" + d.id, [ad, xp] = OD_BOLUM[d.b][1][d.id], once = O.s[d.b];
    if (xp > odmKal()) return;
    O.a[k] = xp;
    O.s[d.b] = d.id;
    ODM.dene = null;
    DB.save();
    odmTaze(odmSecici(d));
    const r = $(".odm-s");
    if (r) {
      r.classList.remove("yeni");
      void r.offsetWidth;
      r.classList.add("yeni");
    }
    toast("".concat(ad, " odanda."), { label: "Geri al", fn: () => {
      delete O.a[k];
      if (O.s[d.b] === d.id) {
        if (once) O.s[d.b] = once;
        else delete O.s[d.b];
      }
      DB.save();
      if (route.page === "odam") odmTaze();
    } });
  },
  "odm-zar": () => {
    const O = odmO();
    Object.keys(OD_BOLUM).forEach((b) => {
      const l = Object.keys(OD_BOLUM[b][1]).filter((id) => odmVar(b, id) && id !== "bos");
      if (l.length) O.s[b] = l[Math.floor(Math.random() * l.length)];
    });
    ODM.dene = null;
    DB.save();
    odmTaze('[data-act="odm-zar"]');
  },
  "odm-isik": (el) => {
    const k = el.dataset.k;
    if (k === "oto") delete odmO().i;
    else odmO().i = k;
    DB.save();
    odmTaze('[data-act="odm-isik"][data-k="'.concat(k, '"]'));
  },
  "odm-sev": () => {
    const k = $(".odm-s");
    if (!k || evrYavas()) return;
    k.classList.add("sev");
    clearTimeout(ODM.z);
    ODM.z = setTimeout(() => k.classList.remove("sev"), 1300);
  },
  "odm-paylas": () => shareSheet({ t: "Odanı paylaş", a: "Arkadaşlarına gönderebileceğin bir görsel hazırladım.", ciz: odmGorsel, ad: "ders-ozetim-odam.png", yazi: "Çalışma odam · Ders Özetim" })
});
window.addEventListener("hashchange", () => document.body.classList.remove("odm-tam"));
["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => document.addEventListener(ev, () => {
  if (!tamMi()) odmTam(false);
}));
document.addEventListener("keydown", (e) => {
  if (route.page !== "odam" || sheetEl || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape" && odmTamMi()) {
    odmTam(false);
    return;
  }
  if (/^(input|textarea|select|button|a)$/i.test(e.target && e.target.tagName || "")) return;
  if (e.key === " ") {
    e.preventDefault();
    sureToggle();
  } else if (/^f$/i.test(e.key)) ACT["odm-tam"]();
});
