/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const ortIk = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'.concat(d, '"/></svg>');
const ORTAM_SES = {
  yagmur: ["Yağmur", ortIk("M7 14a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 7.200 3.500 3.500 0 0 1 17 14M8.500 17l-1 3.500M12.500 17l-1 3.500M16.500 17l-1 3.500")],
  gok: ["Gök gürültüsü", ortIk("M7 14a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 7.200 3.500 3.500 0 0 1 17 14M12.500 11 9.500 16h4.500l-2.500 5")],
  dalga: ["Dalgalar", ortIk("M3 8.500q2.250-3 4.500 0t4.500 0 4.500 0 4.500 0M3 13.500q2.250-3 4.500 0t4.500 0 4.500 0 4.500 0M3 18.500q2.250-3 4.500 0t4.500 0 4.500 0 4.500 0")],
  ates: ["Ateş", ortIk("M12 21c-4 0-6.500-2.600-6.500-6 0-4.500 4-6 4.500-11 4 2 5 5.500 4.500 8 1-.4 1.700-1.300 2-2.500 1.500 1.700 2 3.500 2 5.500 0 3.400-2.500 6-6.500 6Z")],
  ruzgar: ["Rüzgâr", ortIk("M3 9h11a2.700 2.700 0 1 0-2.600-3.500M3 13h15.500a2.700 2.700 0 1 1-2.600 3.500M3 17h7.500a2.200 2.200 0 1 1-2.100 2.900")],
  kus: ["Kuşlar", ortIk("M4 12.500c3.500 0 4-5.500 9-5.500a4 4 0 0 1 4 4c0 5-4 8-9 8H5l3.500-3.500M17 10l3.500 1L17 13M13.300 10.700v.01")],
  gece: ["Gece böcekleri", ortIk("M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10ZM17 4v4M15 6h4")],
  kafe: ["Kafe", ortIk("M5 10h11v5a4.500 4.500 0 0 1-4.500 4.500h-2A4.500 4.500 0 0 1 5 15ZM16 11.500h1.500a2.500 2.500 0 0 1 0 5H16M8.500 4.500V7M12.500 4.500V7")],
  tren: ["Tren", ortIk("M7 4h10a2.500 2.500 0 0 1 2.500 2.500V14a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V6.500A2.500 2.500 0 0 1 7 4ZM4.500 11h15M8 20.500 9.500 17M16 20.500 14.500 17M8.500 14v.01M15.500 14v.01")],
  tus: ["Yumuşak tuşlar", ortIk("M4 5h16v14H4ZM9.300 13v6M14.700 13v6M7.800 5v8h3V5M13.200 5v8h3V5")],
  saat: ["Saat tiktağı", ortIk("M12 3.500a8.500 8.500 0 1 0 .01 0ZM12 7.500V12l3 2")],
  ugultu: ["Derin uğultu", ortIk("M3 12q2.250-9 4.500 0t4.500 0 4.500 0 4.500 0")],
  beyaz: ["Beyaz gürültü", ortIk("M4 10v4M7.200 6v12M10.400 9v6M13.600 4v16M16.800 8v8M20 10.500v3")]
};
const ORTAM_KAR = [
  ["Yağmurlu gece", { yagmur: 0.7, gok: 0.45 }],
  ["Şömine başı", { ates: 0.75, ruzgar: 0.3 }],
  ["Sahil", { dalga: 0.75 }],
  ["Orman sabahı", { kus: 0.7, ruzgar: 0.25 }],
  ["Kafe", { kafe: 0.65, tus: 0.35 }],
  ["Gece treni", { tren: 0.65, yagmur: 0.35 }],
  ["Kamp gecesi", { gece: 0.6, ates: 0.5 }],
  ["Derin odak", { ugultu: 0.7 }]
];
const ORTAM = { c: null, ana: null, K: {}, B: {}, bos: [], cal: false, oto: false, yuk: {}, w: null, bek: {}, kis: {}, son: null, t: 0, wt: 0 };
const ortO = () => DB.d.oda && typeof DB.d.oda === "object" && !Array.isArray(DB.d.oda) ? DB.d.oda : DB.d.oda = {};
const ortS = () => {
  const o = ortO(), s = o.ses && typeof o.ses === "object" ? o.ses : o.ses = {};
  if (!s.k || typeof s.k !== "object") s.k = {};
  if (!(s.v >= 0 && s.v <= 1)) s.v = 0.7;
  return s;
};
const ortDz = (ad) => Math.max(0, Math.min(1, +ortS().k[ad] || 0));
const ortL = () => Object.keys(ORTAM_SES).filter((a) => ortDz(a) > 0);
const ortAyni = (K) => {
  const l = ortL();
  return l.length === Object.keys(K).length && l.every((a) => K[a]);
};
const ortAd = () => {
  const p = ORTAM_KAR.find((x) => ortAyni(x[1]));
  return p ? p[0] : ortL().map((a) => ORTAM_SES[a][0]).join(", ");
};
const ortHedef = () => ortS().v * (Object.values(ORTAM.kis).some(Boolean) ? 0.1 : 1);
const ortEgri = (v) => v * v * 1.5;
function ortIste(ad) {
  const A = ORTAM, elde = () => loadJS("js/ortam-uret.js").then(() => new Promise((r) => setTimeout(() => r(OrtamUret.uret(ad)), 30)));
  return new Promise((res, rej) => {
    const yedek = () => elde().then((x) => x ? res(x) : rej(new Error("ses")), rej);
    try {
      if (A.wYok) return yedek();
      if (!A.w) {
        A.w = new Worker((window.__DO_LEGACY ? "legacy/" : "") + "js/ortam-uret.js");
        A.w.onmessage = (e) => {
          const f = A.bek[e.data.ad];
          delete A.bek[e.data.ad];
          if (f) f(e.data.k ? e.data : null);
          clearTimeout(A.wt);
          A.wt = setTimeout(() => {
            if (A.w && !Object.keys(A.bek).length) {
              A.w.terminate();
              A.w = null;
            }
          }, 2e4);
        };
        A.w.onerror = (e) => {
          if (e.preventDefault) e.preventDefault();
          const l = Object.values(A.bek);
          A.bek = {};
          A.wYok = true;
          A.w = null;
          l.forEach((f) => f(null));
        };
      }
      A.bek[ad] = (x) => x ? res(x) : yedek();
      A.w.postMessage(ad);
    } catch (e) {
      A.wYok = true;
      A.w = null;
      yedek();
    }
  });
}
function ortTampon(ad) {
  const A = ORTAM;
  A.bos = A.bos.filter((x) => x !== ad);
  return A.B[ad] = A.B[ad] || ortIste(ad).then((x) => {
    const b = A.c.createBuffer(x.k.length, x.k[0].length, x.sr);
    x.k.forEach((d, i) => b.getChannelData(i).set(d));
    return b;
  }).catch((e) => {
    delete A.B[ad];
    throw e;
  });
}
function ortBirak(ad) {
  const A = ORTAM;
  A.bos = A.bos.filter((x) => x !== ad).concat(ad);
  while (A.bos.length > 2) delete A.B[A.bos.shift()];
}
function ortAc() {
  const A = ORTAM;
  if (!A.c) {
    const X = window.AudioContext || window.webkitAudioContext;
    if (!X) return false;
    try {
      A.c = new X({ latencyHint: "playback" });
    } catch (e) {
      try {
        A.c = new X();
      } catch (h) {
        return false;
      }
    }
    const k = A.c.createDynamicsCompressor();
    k.threshold.value = -10;
    k.knee.value = 8;
    k.ratio.value = 6;
    A.ana = A.c.createGain();
    A.ana.gain.value = 0;
    A.ana.connect(k);
    k.connect(A.c.destination);
  }
  if (A.c.state !== "running") {
    const p = A.c.resume && A.c.resume();
    if (p && p.catch) p.catch(() => {
    });
  }
  return true;
}
function ortKes(ad, sn) {
  const A = ORTAM, k = A.K[ad];
  if (!k) return;
  delete A.K[ad];
  k.g.gain.setTargetAtTime(0, A.c.currentTime, sn / 4);
  setTimeout(() => {
    try {
      k.s.stop();
      k.s.disconnect();
      k.g.disconnect();
    } catch (e) {
    }
    if (!A.K[ad]) ortBirak(ad);
  }, sn * 1e3 + 200);
}
function ortKanal(ad) {
  const A = ORTAM, v = ortDz(ad), k = A.K[ad];
  if (!A.cal || !A.c) return;
  if (!v) {
    ortKes(ad, 0.8);
    return;
  }
  if (k) {
    k.g.gain.setTargetAtTime(ortEgri(v), A.c.currentTime, 0.08);
    return;
  }
  if (A.yuk[ad]) return;
  A.yuk[ad] = 1;
  ortTampon(ad).then((b) => {
    delete A.yuk[ad];
    if (A.cal && !A.K[ad] && ortDz(ad)) {
      const g = A.c.createGain(), s = A.c.createBufferSource();
      s.buffer = b;
      s.loop = true;
      g.gain.value = 0;
      s.connect(g);
      g.connect(A.ana);
      s.start(0, /^(tus|saat)$/.test(ad) ? 0 : Math.random() * b.duration);
      g.gain.setTargetAtTime(ortEgri(ortDz(ad)), A.c.currentTime, 0.45);
      A.K[ad] = { g, s };
    } else if (!A.K[ad]) ortBirak(ad);
    ortBoya();
  }, () => {
    delete A.yuk[ad];
    toast("".concat(ORTAM_SES[ad][0], " sesi hazırlanamadı."));
    ortBoya();
  });
}
function ortCal(oto) {
  const A = ORTAM;
  if (!ortL().length) return false;
  if (!ortAc()) {
    if (!oto) toast("Bu tarayıcı ortam sesi çalamıyor.");
    return false;
  }
  clearTimeout(A.t);
  A.cal = true;
  A.oto = !!oto;
  A.ana.gain.setTargetAtTime(ortHedef(), A.c.currentTime, oto ? 1 : 0.3);
  ortL().forEach(ortKanal);
  ortBoya();
  return true;
}
function ortDur(oto) {
  const A = ORTAM;
  if (!A.cal) return;
  A.cal = false;
  A.ana.gain.setTargetAtTime(0, A.c.currentTime, oto ? 0.8 : 0.2);
  clearTimeout(A.t);
  A.t = setTimeout(() => {
    if (A.cal) return;
    Object.keys(A.K).forEach((a) => ortKes(a, 0.1));
    if (!oto && A.c.suspend) A.c.suspend();
  }, oto ? 4e3 : 1200);
  ortBoya();
}
function ortAyar(ad, v) {
  const s = ortS();
  if (v > 0) s.k[ad] = Math.round(v * 100) / 100;
  else delete s.k[ad];
  if (!ortL().length) ortDur();
  else if (ORTAM.cal) ortKanal(ad);
  DB.save();
  ortBoya();
}
function ortKaris(K) {
  const s = ortS();
  s.k = Object.assign({}, K);
  DB.save();
  if (ORTAM.cal) Object.keys(ORTAM.K).forEach((a) => {
    if (!K[a]) ortKes(a, 1);
  });
  ortCal();
}
function ortKis(kim, on) {
  const A = ORTAM;
  if (!!A.kis[kim] === !!on) return;
  A.kis[kim] = !!on;
  if (A.cal) A.ana.gain.setTargetAtTime(ortHedef(), A.c.currentTime, on ? 0.08 : 0.5);
}
function ortSayac() {
  if (!DB.d) return;
  const on = !!(T().running && T().mode === "focus" || SW().running), ilk = ORTAM.son === null;
  if (on === ORTAM.son) return;
  ORTAM.son = on;
  if (ilk || !ortS().o) return;
  if (on) {
    if (!ORTAM.cal) ortCal(true);
  } else ortDur(true);
}
const ORT_SOZ = [[/gök gürültü|fırtına/, "gok"], [/yağmur/, "yagmur"], [/dalga|deniz|sahil/, "dalga"], [/ateş|şömine/, "ates"], [/r[üu]zg[âa]r/, "ruzgar"], [/kuş|orman/, "kus"], [/gece böce|cırcır/, "gece"], [/kafe/, "kafe"], [/tren/, "tren"], [/piyano|tuş/, "tus"], [/saat/, "saat"], [/beyaz gürültü/, "beyaz"], [/uğultu/, "ugultu"]];
function ortKomut(t) {
  const m = t.match(/^(.*?)(?: ?ses(?:i|ini|ler|leri|lerini)?)? (aç|çal|başlat|kapat|durdur|sustur)$/);
  if (!m || !/ses/.test(t) && !/^(yağmuru?|dalgalar[ıi]?|kuşlar[ıi]?|beyaz gürültüyü|r[üu]zg[âa]r[ıi]) /.test(t)) return null;
  const kapa = /kapat|durdur|sustur/.test(m[2]), g = /^(ortam|arka plan|)$/.test(m[1].trim()), s = ORT_SOZ.find((x) => x[0].test(m[1]));
  if (!g && !s) return null;
  if (kapa) {
    if (!ORTAM.cal) return { y: "Çalan bir ortam sesi yok." };
    if (s && ortL().length > 1 && ortDz(s[1])) ortAyar(s[1], 0);
    else ortDur();
    return { y: "Kapattım." };
  }
  if (s) {
    if (ORTAM.cal && ortL().length && !ortDz(s[1])) ortAyar(s[1], 0.6);
    else ortKaris({ [s[1]]: 0.7 });
    return { y: "".concat(ORTAM_SES[s[1]][0], " sesini açtım."), kapat: 1 };
  }
  if (!ortL().length) return { y: "Hangi sesi istersin? Karıştırıcıyı açıyorum.", git: "#/odam/ses", kapat: 1 };
  ortCal();
  return { y: "".concat(ortAd(), " çalıyor."), kapat: 1 };
}
document.addEventListener("pointerdown", () => {
  if (ORTAM.cal && ORTAM.c && ORTAM.c.state !== "running") ortAc();
});
document.addEventListener("visibilitychange", () => {
  const A = ORTAM;
  if (!document.hidden && A.cal && A.c && A.c.state !== "running") ortAc();
});
function ortKutu(ad) {
  const v = ortDz(ad), x = ORTAM_SES[ad];
  return '<div class="ort-s'.concat(v ? " on" : "", '" data-ort="').concat(ad, '"><button data-act="ort-ac" data-k="').concat(ad, '" aria-pressed="').concat(!!v, '">').concat(x[1], "<span>").concat(x[0], '</span></button><input type="range" min="5" max="100" value="').concat(Math.round((v || 0.6) * 100), '" data-ortv="').concat(ad, '" aria-label="').concat(x[0], ' düzeyi"').concat(v ? "" : " disabled", "></div>");
}
function ortPanel() {
  const s = ortS();
  return '<div class="ort"><div class="ort-u"><button class="sure-go ort-go" data-act="ort-go"></button><div><strong class="ort-ad"></strong><label class="ort-v"><span>Ses</span><input type="range" min="5" max="100" value="'.concat(Math.round(s.v * 100), '" data-ortv="" aria-label="Ana ses düzeyi"></label></div></div>\n    <div class="ort-h" role="group" aria-label="Hazır karışımlar">').concat(ORTAM_KAR.map(([ad], i) => '<button class="fchip" data-act="ort-kar" data-i="'.concat(i, '">').concat(ad, "</button>")).join(""), '</div>\n    <div class="ort-g">').concat(Object.keys(ORTAM_SES).map(ortKutu).join(""), '</div>\n    <label class="switch-row"><input type="checkbox" id="ort-o"').concat(s.o ? " checked" : "", '><span><strong>Sayaçla birlikte çal</strong><span class="hint">Odak sayacı ya da kronometre başlayınca açılır, molada ve durunca susar.</span></span></label>\n    <p class="hint">Sesler cihazında üretilir; internet harcamaz, uygulamada gezerken çalmaya devam eder.</p></div>');
}
const ortSerit = () => '<section class="block ort-k"><div class="block-head"><h2>Ortam sesi</h2><a class="link" href="#/odam/ses">Karıştır</a></div><div class="ort-h"><button class="fchip ort-gk" data-act="ort-go"></button>'.concat(ORTAM_KAR.map(([ad], i) => '<button class="fchip" data-act="ort-kar" data-i="'.concat(i, '">').concat(ad, "</button>")).join(""), "</div></section>");
const ortDugme = () => !ORTAM.cal || document.body.classList.contains("sure-full") || /^(odam|odak|oda|calis|giris)$/.test(route.page) || !!$(".sheet .ort");
function ortBoya() {
  const A = ORTAM, L = ortL(), ad = ortAd(), yuk = Object.keys(A.yuk).length > 0;
  $$(".ort-go").forEach((b) => {
    b.innerHTML = A.cal ? SI.pause : SI.play;
    b.setAttribute("aria-label", A.cal ? "Ortam sesini durdur" : "Ortam sesini çal");
    b.disabled = !L.length;
  });
  $$(".ort-gk").forEach((b) => {
    b.innerHTML = "".concat(A.cal ? SI.pause : SI.play, "<span>").concat(A.cal ? "Durdur" : "Çal", "</span>");
    b.hidden = !L.length;
  });
  $$(".ort-ad").forEach((e) => {
    e.textContent = !L.length ? "Bir ses seç" : ad + (yuk && A.cal ? " hazırlanıyor…" : "");
  });
  $$(".ort-s").forEach((e) => {
    const k = e.dataset.ort, v = ortDz(k), r = $("input", e);
    e.classList.toggle("on", !!v);
    e.classList.toggle("yuk", A.cal && !!A.yuk[k]);
    $("button", e).setAttribute("aria-pressed", !!v);
    r.disabled = !v;
    if (v && document.activeElement !== r) r.value = Math.round(v * 100);
  });
  $$('[data-act="ort-kar"]').forEach((b) => {
    const on = ortAyni(ORTAM_KAR[+b.dataset.i][1]);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  });
  let p = $("#ort-p");
  const giz = ortDugme();
  if (!giz && !p) {
    p = document.createElement("button");
    p.id = "ort-p";
    p.className = "ort-p";
    p.dataset.act = "ort-panel";
    p.innerHTML = "<i></i><i></i><i></i>";
    document.body.appendChild(p);
  }
  if (p) {
    p.hidden = giz;
    p.setAttribute("aria-label", "Ortam sesi çalıyor: ".concat(ad, ". Ayarla ya da durdur"));
  }
  if (typeof odmTik === "function") odmTik();
}
Object.assign(ACT, {
  "ort-ac": (el) => {
    const k = el.dataset.k, v = ortDz(k);
    if (v) {
      ortAyar(k, 0);
      return;
    }
    const r = el.parentNode.querySelector("input");
    ortAc();
    ortS().k[k] = r ? +r.value / 100 : 0.6;
    DB.save();
    if (ORTAM.cal) {
      ortKanal(k);
      ortBoya();
    } else ortCal();
  },
  "ort-go": () => {
    if (ORTAM.cal) ortDur();
    else ortCal();
  },
  "ort-kar": (el) => {
    const K = ORTAM_KAR[+el.dataset.i][1];
    if (ORTAM.cal && ortAyni(K)) ortDur();
    else ortKaris(K);
  },
  "ort-panel": () => {
    openSheet("Ortam sesi", ortPanel());
    ortBoya();
  }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (!t.matches || !t.matches("input[data-ortv]")) return;
  const v = +t.value / 100, k = t.dataset.ortv;
  if (k) ortAyar(k, v);
  else {
    ortS().v = v;
    DB.save();
    if (ORTAM.cal) ORTAM.ana.gain.setTargetAtTime(ortHedef(), ORTAM.c.currentTime, 0.06);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "ort-o") {
    ortS().o = e.target.checked ? 1 : 0;
    DB.save();
    if (e.target.checked) toast(ortL().length ? "Sayaç başlayınca çalacak." : "Bir ses seç; sayaç başlayınca çalacak.");
  }
});
