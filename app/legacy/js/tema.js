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
const TM = { ilk: null, id: "", foto: {} };
const TM_RENK = ["6A4BD6", "2D6CDF", "1B7F8C", "1E7F5C", "6E7A00", "B07A00", "B85A0E", "C2273D", "C2417A", "9B3FC2", "7A4B2A", "4A5568"];
const TM_VURGU = ["FFD84D", "FF9F5A", "FF8FB1", "C9A7FF", "8FC7FF", "7FE0C3", "B9E36B", "D9D3E8"];
const TM_ZEMIN = { tema: "Renkli", krem: "Krem", gri: "Serin gri", beyaz: "Sade", gece: "Gece siyahı" };
const TM_KOSE = [["Keskin", 0.45], ["Yumuşak", 1], ["Yuvarlak", 1.4]];
const TM_KART = { golge: "Gölgeli", cizgi: "Çizgili", duz: "Düz", cam: "Cam" };
const TM_YAZI = {
  nunito: ["Yumuşak", "'Nunito',system-ui,sans-serif", "'Bricolage Grotesque','Nunito',system-ui,sans-serif"],
  baloo: ["Tatlı", "'Baloo 2','Nunito',system-ui,sans-serif", "'Baloo 2','Nunito',system-ui,sans-serif"],
  el: ["El yazısı", "'Nunito',system-ui,sans-serif", "'Patrick Hand','Nunito',cursive"],
  kitap: ["Kitap", "'Lora',Georgia,serif", "'Lora',Georgia,serif"],
  oku: ["Kolay okunan", "'Atkinson Hyperlegible Next','Nunito',sans-serif", "'Atkinson Hyperlegible Next','Nunito',sans-serif"],
  sistem: ["Cihazın yazısı", "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif"]
};
const TM_P = { yildiz: "M10 0c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10z", kalp: "M12 21C5 15 1 11.500 1 7.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 11 2.500c0 4-4 7.500-11 13.500z", yaprak: "M2 30C0 12 12 2 30 2c1 18-9 28-24 25L2 34z", bulut: "M10 25a8.500 8.500 0 0 1 .6-17A11.500 11.500 0 0 1 32.500 10.500 7.300 7.300 0 0 1 33 25z" };
const tmYer = (p, l) => l.map(([x, y, s, a]) => '<path d="'.concat(TM_P[p], '" transform="translate(').concat(x, " ").concat(y, ") rotate(").concat(a || 0, ") scale(").concat(s, ')"/>')).join("");
const tmPati = (x, y, s, a) => '<g transform="translate('.concat(x, " ").concat(y, ") rotate(").concat(a, ") scale(").concat(s, ')"><ellipse cx="5" cy="9" rx="3.200" ry="4.400"/><ellipse cx="12" cy="5" rx="3.200" ry="4.600"/><ellipse cx="20" cy="5" rx="3.200" ry="4.600"/><ellipse cx="27" cy="9" rx="3.200" ry="4.400"/><path d="M16 12c6 0 10 6 10 10 0 5-5 6-10 5-5 1-10 0-10-5 0-4 4-10 10-10z"/></g>');
const tmKelebek = (x, y, s, a) => '<g transform="translate('.concat(x, " ").concat(y, ") rotate(").concat(a, ") scale(").concat(s, ')"><path d="M15 14C10 2 0 2 1 11c1 7 8 8 14 5zM17 14C22 2 32 2 31 11c-1 7-8 8-14 5zM15 17c-6 1-10 4-8 9 2 4 7 2 8-6zM17 17c6 1 10 4 8 9-2 4-7 2-8-6z"/><path d="M16 9v16" stroke="#000" stroke-width="2" stroke-linecap="round"/></g>');
const tmCicek = (x, y, s) => '<g transform="translate('.concat(x, " ").concat(y, ") scale(").concat(s, ')">').concat([0, 72, 144, 216, 288].map((a) => '<ellipse cx="0" cy="-7" rx="4.500" ry="6" transform="rotate('.concat(a, ')"/>')).join(""), "</g>");
const TM_DESEN = {
  yok: ["Düz"],
  nokta: ["Noktalı", 24, 24, '<circle cx="12" cy="12" r="1.900"/>'],
  kare: ["Kareli", 26, 26, '<path d="M0 .5h26M.5 0v26" stroke="#000" fill="none"/>'],
  cizgi: ["Çizgili", 30, 30, '<path d="M0 29.500h30" stroke="#000" fill="none"/>'],
  dalga: ["Dalgalı", 80, 26, '<path d="M0 13q20-17 40 0t40 0" stroke="#000" stroke-width="2.400" fill="none"/>'],
  yildiz: ["Yıldızlı", 130, 130, tmYer("yildiz", [[12, 14, 1], [82, 40, 0.6], [44, 78, 0.7], [98, 96, 1.1], [8, 104, 0.5]])],
  kalp: ["Kalpli", 120, 110, tmYer("kalp", [[10, 8, 1, -8], [74, 30, 0.7, 14], [30, 64, 0.75, 10], [86, 78, 1, -12]])],
  cicek: ["Çiçekli", 120, 120, tmCicek(26, 28, 1.1) + tmCicek(88, 48, 0.8) + tmCicek(40, 90, 0.75) + tmCicek(100, 104, 1)],
  yaprak: ["Yapraklı", 130, 130, tmYer("yaprak", [[14, 10, 0.9, 0], [96, 22, 0.7, 60], [40, 74, 0.75, -30], [112, 92, 0.9, 100]])],
  bulut: ["Bulutlu", 170, 120, tmYer("bulut", [[14, 12, 1], [104, 36, 0.8], [48, 74, 0.7]])],
  kelebek: ["Kelebekli", 140, 130, tmKelebek(12, 14, 1, -14) + tmKelebek(88, 30, 0.8, 18) + tmKelebek(36, 78, 0.75, 10) + tmKelebek(98, 90, 1, -20)],
  pati: ["Patili", 120, 120, tmPati(12, 10, 0.9, -14) + tmPati(74, 34, 0.75, 20) + tmPati(22, 70, 0.75, 16) + tmPati(78, 86, 0.9, -10)],
  konfeti: ["Konfeti", 110, 110, '<circle cx="18" cy="20" r="5"/><path d="M70 12l12 6-10 8z"/><rect x="40" y="46" width="11" height="11" rx="2" transform="rotate(24 45 51)"/><path d="M86 58v12M80 64h12M16 78v12M10 84h12" stroke="#000" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="88" r="6" fill="none" stroke="#000" stroke-width="3"/>'],
  formul: ["Formüllü", 180, 130, ["π,16,34,26,-8", "√x,92,30,22,8", "∑,140,60,28,-6", "x²,28,84,24,6", "∞,88,82,26,-10", "Δ,142,116,24,8", "∫,64,122,28,0"].map((s) => {
    const [t, x, y, b, a] = s.split(",");
    return '<text x="'.concat(x, '" y="').concat(y, '" font-size="').concat(b, '" font-family="Georgia,serif" font-weight="700" transform="rotate(').concat(a, " ").concat(x, " ").concat(y, ')">').concat(t, "</text>");
  }).join("")],
  foto: ["Fotoğrafın"]
};
const TM_HAZIR = {
  kiraz: { ad: "Kiraz", r: "C2273D", v: "FFB3C1", d: "kalp", y: 3, k: 2, f: "baloo" },
  orman: { ad: "Orman", r: "2F6B3A", v: "E8CF6B", z: "krem", d: "yaprak", y: 4 },
  gokyuzu: { ad: "Gökyüzü", r: "2272B8", v: "FFD66B", d: "bulut", y: 5, k: 2 },
  uzay: { ad: "Uzay", r: "6C63FF", v: "FFB86B", z: "gece", d: "yildiz", y: 4 },
  defter: { ad: "Kareli defter", r: "2F5FB3", v: "F9DC5C", z: "krem", d: "kare", y: 5, k: 0, g: "cizgi", f: "el" },
  kahve: { ad: "Kahve", r: "7A4B2A", v: "E8C39E", z: "krem", f: "kitap" },
  seker: { ad: "Şeker", r: "C7378F", v: "8FE3FF", d: "konfeti", y: 4, k: 2, f: "baloo" },
  buz: { ad: "Buz", r: "1B7F8C", v: "BFE9F2", z: "beyaz", g: "cizgi" },
  pati: { ad: "Patili dostlar", r: "A65A21", v: "FFD9A0", d: "pati", y: 4, k: 2, f: "baloo" },
  bahce: { ad: "Bahçe", r: "3E7D2A", v: "FFB7D5", d: "cicek", y: 4, k: 2 },
  matematik: { ad: "Kara tahta", r: "2E7D6B", v: "F4E3B2", z: "gece", d: "formul", y: 4, f: "el" },
  sade: { ad: "Siyah beyaz", r: "3A3A40", v: "DADADF", z: "beyaz", g: "cizgi", k: 0, f: "sistem" }
};
const tmLin = (c) => {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const tmGam = (v) => v <= 31308e-7 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
const tmRgb = (h) => [0, 2, 4].map((i) => parseInt(h.replace("#", "").slice(i, i + 2), 16));
const tmHex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
function tmOku(hex) {
  const [r, g, b] = tmRgb(hex).map(tmLin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
}
function tmRenk(L, C, H) {
  L = Math.max(0, Math.min(1, L));
  const c = Math.cos(H * Math.PI / 180), s = Math.sin(H * Math.PI / 180);
  const f = (C2) => {
    const a = C2 * c, b = C2 * s, l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), n = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * n, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * n, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * n];
  };
  const icinde = (v2) => v2.every((x) => x >= -5e-4 && x <= 1.0005);
  let v = f(C);
  if (!icinde(v)) {
    let a = 0, b = C;
    for (let i = 0; i < 14; i++) {
      const m = (a + b) / 2;
      if (icinde(f(m))) a = m;
      else b = m;
    }
    v = f(a);
  }
  return tmHex(v.map((x) => tmGam(Math.max(0, x)) * 255));
}
const tmIsik = (h) => {
  const [r, g, b] = tmRgb(h).map(tmLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const tmKars = (a, b) => {
  const x = tmIsik(a), y = tmIsik(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const tmKat = (a, b, p) => {
  const x = tmRgb(a), y = tmRgb(b);
  return tmHex(x.map((v, i) => v * (1 - p) + y[i] * p));
};
function tmOkunur(L, C, H, zemin, k, yon) {
  let h = tmRenk(L, C, H);
  for (let i = 0; i < 90 && zemin.some((z) => tmKars(h, z) < k); i++) {
    L += yon * 0.01;
    if (L < 0 || L > 1) break;
    h = tmRenk(L, C, H);
  }
  return h;
}
const tmTemiz = (t) => {
  const h = (x) => /^[0-9A-Fa-f]{6}$/.test(x || ""), s = (o, k, y) => Object.prototype.hasOwnProperty.call(o, k) ? k : y;
  t = t || {};
  return { id: String(t.id || "").slice(0, 24), ad: String(typeof t.ad === "string" && t.ad || "Temam").slice(0, 30), r: h(t.r) ? t.r.toUpperCase() : TM_RENK[0], v: h(t.v) ? t.v.toUpperCase() : TM_VURGU[0], z: s(TM_ZEMIN, t.z, "tema"), d: s(TM_DESEN, t.d, "yok"), y: Math.max(1, Math.min(10, Math.round(Number(t.y) || 4))), k: [0, 1, 2].includes(t.k) ? t.k : 1, g: s(TM_KART, t.g, "golge"), f: s(TM_YAZI, t.f, "nunito") };
};
const TM_ON = /* @__PURE__ */ new Map();
function tmUret(t, koyu) {
  const an = [t.r, t.v, t.z, t.d, t.y, koyu].join();
  if (TM_ON.has(an)) return TM_ON.get(an);
  const [L, C, H] = tmOku(t.r), [, vc, vh] = tmOku(t.v), zh = t.z === "krem" ? 85 : t.z === "gri" ? 255 : H, zc = t.z === "beyaz" ? 0 : t.z === "gri" ? 0.55 : t.z === "krem" ? 1.15 : Math.min(1, C / 0.1), foto = t.d === "foto" ? 0.05 + t.y * (koyu ? 0.021 : 0.025) : 0, ds = t.d !== "yok" && !foto ? 0.025 + t.y * 0.0125 : 0, o = {};
  let kotu;
  if (!koyu) {
    const bg = t.z === "beyaz" ? "#F7F7F8" : tmRenk(0.968, 0.015 * zc, zh), s = "#FFFFFF", s2 = tmRenk(0.938, 0.024 * zc + (t.z === "beyaz" ? 2e-3 : 0), zh), soft = tmRenk(0.925, Math.min(C * 0.32, 0.05), H);
    const br0 = tmOkunur(Math.min(L, 0.6), C, H, [bg, s, s2, soft], 4.6, -1);
    kotu = foto ? tmKat(bg, "#000000", foto) : ds ? tmKat(bg, br0, ds) : bg;
    const br = tmOkunur(tmOku(br0)[0], C, H, [kotu], 4.5, -1), n = tmRenk(0.955, Math.min(Math.max(vc, 0.05) * 0.55, 0.085), vh);
    Object.assign(o, { "--bg": bg, "--surface": s, "--surface-2": s2, "--ink": tmOkunur(0.26, Math.min(0.05, C * 0.35), H, [kotu, s2], 7.5, -1), "--ink-2": tmOkunur(0.52, Math.min(0.05, C * 0.4), H, [kotu, s2, s, soft], 4.6, -1), "--line": tmRenk(0.898, 0.026 * zc + 2e-3, zh), "--brand": br, "--brand-2": tmRenk(tmOku(br)[0] - 0.05, C, H), "--brand-ink": "#FFFFFF", "--brand-soft": soft, "--note": n, "--note-ink": tmOkunur(0.38, 0.06, vh, [n], 7.5, -1), "--danger": "#C2364F", "--ok": "#2A8059" });
  } else {
    const g = t.z === "gece", bg = g ? "#000000" : tmRenk(0.188, 0.022 * zc, zh), s = tmRenk(g ? 0.17 : 0.238, 0.024 * zc, zh), s2 = tmRenk(g ? 0.235 : 0.29, 0.03 * zc, zh), soft = tmRenk(g ? 0.29 : 0.335, Math.min(C * 0.42, 0.075), H), c = Math.min(C, 0.15);
    const br0 = tmOkunur(Math.max(L, 0.76), c, H, [bg, s, s2, soft], 4.6, 1);
    kotu = foto ? tmKat(bg, "#FFFFFF", foto) : ds ? tmKat(bg, br0, ds) : bg;
    const br = tmOkunur(tmOku(br0)[0], c, H, [kotu], 4.5, 1), n = tmRenk(g ? 0.27 : 0.32, 0.035, vh), ic = tmRenk(0.2, 0.045, H);
    Object.assign(o, { "--bg": bg, "--surface": s, "--surface-2": s2, "--ink": tmOkunur(0.945, 0.012, H, [kotu, s2], 7.5, 1), "--ink-2": tmOkunur(0.74, 0.035, H, [kotu, s2, s, soft], 4.6, 1), "--line": tmRenk(g ? 0.3 : 0.345, 0.034 * zc, zh), "--brand": br, "--brand-2": tmRenk(tmOku(br)[0] + 0.05, c, H), "--brand-ink": tmKars(ic, br) >= 4.5 ? ic : "#000000", "--brand-soft": soft, "--note": n, "--note-ink": tmOkunur(0.92, 0.06, vh, [n], 7.5, 1), "--danger": "#FF8A9C", "--ok": "#6FD4A3", "--seg-on": tmRenk(g ? 0.37 : 0.41, Math.min(C * 0.5, 0.085), H) });
  }
  o["--ds-o"] = ds;
  o["--ds-p"] = (([r, g, b]) => "rgba(".concat(r, ",").concat(g, ",").concat(b, ",").concat((1 - foto).toFixed(3), ")"))(tmRgb(o["--bg"]));
  o.kotu = kotu;
  TM_ON.set(an, o);
  if (TM_ON.size > 400) TM_ON.delete(TM_ON.keys().next().value);
  return o;
}
const tmDoku = (d) => {
  const x = TM_DESEN[d];
  return x && x[3] ? 'url("data:image/svg+xml,'.concat(encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'.concat(x[1], '" height="').concat(x[2], '">').concat(x[3], "</svg>")), '")') : "none";
};
function tmCss(t) {
  const golge = (k) => t.g === "cizgi" ? "0 0 0 1.5px var(--line)" : t.g === "duz" ? "none" : k ? "0 1px 2px rgba(0,0,0,.3), 0 8px 24px rgba(0,0,0,.25)" : "0 1px 2px rgba(".concat(tmRgb(tmRenk(0.35, 0.08, tmOku(t.r)[2])).join(), ",.07), 0 8px 24px rgba(").concat(tmRgb(tmRenk(0.35, 0.08, tmOku(t.r)[2])).join(), ",.07)");
  const y = (k) => {
    const o = tmUret(t, k);
    return Object.keys(o).filter((x) => x.charAt(0) === "-").map((x) => x + ":" + o[x]).join(";") + ";--shadow:" + golge(k);
  }, F = TM_YAZI[t.f], D = TM_DESEN[t.d];
  return ':root[data-palette="ozel"]{'.concat(y(false), '}@media (prefers-color-scheme: dark){:root:not([data-theme="light"])[data-palette="ozel"]{').concat(y(true), '}}:root[data-theme="dark"][data-palette="ozel"]{').concat(y(true), "}:root:root{--ko:").concat(TM_KOSE[t.k][1], ";--font:").concat(F[1], ";--font-h:").concat(F[2]).concat(D[3] ? ";--ds:".concat(tmDoku(t.d), ";--ds-b:").concat(D[1], "px ").concat(D[2], "px") : "", "}");
}
const temaBul = (id) => {
  id = String(id || "");
  if (id.startsWith("h:") && TM_HAZIR[id.slice(2)]) return tmTemiz(Object.assign({ id }, TM_HAZIR[id.slice(2)]));
  if (id.startsWith("t:")) {
    const t = (DB.d.temalar || []).find((x) => x.id === id.slice(2));
    return t ? tmTemiz(t) : null;
  }
  return null;
};
const temaPalet = (t) => {
  const a = tmUret(t, false), k = tmUret(t, true);
  return { id: t.id.startsWith("h:") ? t.id : "t:" + t.id, name: t.ad, note: "Senin temanın", sw: [a["--brand"], a["--brand-soft"]], theme: a["--bg"], dark: k["--bg"], t };
};
function temaYaz(t, pal) {
  const r = document.documentElement;
  let st = document.getElementById("do-tema"), css = "";
  if (t) {
    css = tmCss(t);
    if (!st) {
      st = document.createElement("style");
      st.id = "do-tema";
      document.head.appendChild(st);
    }
    if (st.textContent !== css) st.textContent = css;
    if (t.d === "yok") delete r.dataset.desen;
    else r.dataset.desen = t.d;
    if (t.g === "cam") r.dataset.kart = "cam";
    else delete r.dataset.kart;
  } else {
    if (st) st.remove();
    delete r.dataset.desen;
    delete r.dataset.kart;
  }
  if (t && t.d === "foto") tmFotoKoy(t.id);
  else r.style.removeProperty("--ds");
  try {
    localStorage.setItem("dersozetim.gor", JSON.stringify({ th: r.dataset.doTheme ? r.dataset.theme : "", p: r.dataset.palette || "", d: t && t.d !== "yok" && t.d !== "foto" ? t.d : "", k: r.dataset.kart || "", c: css, m: [pal.theme, pal.dark] }));
  } catch (e) {
  }
}
function tmFotoKoy(id) {
  return __async(this, null, function* () {
    const r = document.documentElement;
    if (TM.foto[id] === void 0) {
      TM.foto[id] = null;
      try {
        const x = yield Kasa.al("cizim", "tema:" + id);
        if (x && x.blob) TM.foto[id] = URL.createObjectURL(x.blob);
      } catch (e) {
      }
    }
    const pal = paletteOf(DB.d.profile.palette);
    if (!pal.t || pal.t.id !== id || pal.t.d !== "foto") return;
    if (TM.foto[id]) r.style.setProperty("--ds", 'url("'.concat(TM.foto[id], '")'));
    else r.style.removeProperty("--ds");
  });
}
function tmFotoSec(file) {
  return __async(this, null, function* () {
    const t = tmEtkin();
    if (!t || !file) return;
    const url = URL.createObjectURL(file);
    try {
      const i = yield new Promise((res, rej) => {
        const g = new Image();
        g.onload = () => res(g);
        g.onerror = rej;
        g.src = url;
      }), k = Math.min(1, 1800 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.round(i.naturalWidth * k);
      c.height = Math.round(i.naturalHeight * k);
      c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
      const blob = yield new Promise((res, rej) => c.toBlob((b) => b ? res(b) : rej(new Error("blob")), "image/jpeg", 0.82));
      if (TM.foto[t.id]) URL.revokeObjectURL(TM.foto[t.id]);
      TM.foto[t.id] = URL.createObjectURL(blob);
      try {
        yield Kasa.yaz("cizim", "tema:" + t.id, { blob, at: Date.now() });
      } catch (e) {
        toast("Fotoğraf saklanamadı; uygulamayı kapatınca kaybolabilir.");
      }
      t.d = "foto";
      tmKaydet();
    } catch (e) {
      toast("Bu fotoğraf açılamadı. Başka bir fotoğraf dene.");
    } finally {
      URL.revokeObjectURL(url);
    }
  });
}
const tmEtkin = () => {
  const p = String(DB.d.profile.palette || "");
  return p.startsWith("t:") ? (DB.d.temalar || []).find((x) => x.id === p.slice(2)) : null;
};
const tmCiz = () => {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
};
function tmKaydet(sessiz) {
  DB.save();
  applyTheme();
  if (!sessiz) tmCiz();
}
function tmEkle(t, sec) {
  const L = DB.d.temalar = DB.d.temalar || [];
  if (L.length >= 20) {
    toast("En çok 20 tema saklanır. Önce birini sil.");
    return null;
  }
  const n = Object.assign(tmTemiz(t), { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5) });
  if (L.some((x) => x.ad === n.ad)) {
    let i = 2;
    while (L.some((x) => x.ad === n.ad + " " + i)) i++;
    n.ad = (n.ad + " " + i).slice(0, 30);
  }
  L.push(n);
  if (sec !== false) DB.d.profile.palette = "t:" + n.id;
  return n;
}
const tmKod = (t) => {
  const j = JSON.stringify([1, t.ad, t.r, t.v, t.z, t.d === "foto" ? "yok" : t.d, t.y, t.k, t.g, t.f]);
  return btoa(unescape(encodeURIComponent(j))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
function tmCozKod(k) {
  try {
    const a = JSON.parse(decodeURIComponent(escape(atob(String(k).replace(/-/g, "+").replace(/_/g, "/")))));
    if (!Array.isArray(a) || a[0] !== 1 || !/^[0-9A-Fa-f]{6}$/.test(a[2])) return null;
    const t = tmTemiz({ ad: a[1], r: a[2], v: a[3], z: a[4], d: a[5], y: a[6], k: a[7], g: a[8], f: a[9] });
    if (t.d === "foto") t.d = "yok";
    return t;
  } catch (e) {
    return null;
  }
}
const tmKoyu = () => {
  const r = document.documentElement;
  return r.dataset.theme === "dark" || r.dataset.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches;
};
function tmKucuk(t, koyu) {
  const o = tmUret(t, koyu == null ? tmKoyu() : koyu), D = TM_DESEN[t.d];
  return '<span class="tm-o" aria-hidden="true" style="--a:'.concat(o["--bg"], ";--b:").concat(o["--surface"], ";--c:").concat(o["--brand"], ";--d:").concat(o["--note"], ";--e:").concat(o["--ink"], ";--f:").concat(o["--line"], ";--k:").concat(TM_KOSE[t.k][1], '">').concat(D[3] ? '<span class="tm-ds" style=\'-webkit-mask-image:'.concat(tmDoku(t.d), ";mask-image:").concat(tmDoku(t.d), ";opacity:").concat(Math.max(0.12, o["--ds-o"]), "'></span>") : "", "<i></i><i></i><i></i></span>");
}
const TM_PAL = { lavanta: "6A4BD6", okyanus: "2D6CDF", nane: "1E7F5C", mandalina: "B85A0E", gul: "C2417A" };
function temaView() {
  if (route.arg) return tmGelen(route.arg);
  const p = DB.d.profile, on = paletteOf(p.palette).id, th = p.theme || "auto", L = DB.d.temalar || [], t = tmEtkin();
  const kart = (id, ad, x) => '<button class="tm-k'.concat(on === id ? " on" : "", '" data-act="tm-sec" data-id="').concat(esc(id), '" aria-pressed="').concat(on === id, '">').concat(tmKucuk(x), "<strong>").concat(esc(ad), "</strong></button>");
  return '<header class="page-head"><h1>Tema</h1><button class="btn sm" data-act="tm-yeni">'.concat(I.spark, 'Yeni tema</button></header>\n  <div class="seg" role="group" aria-label="Açık ya da koyu">').concat([["auto", "Cihazla aynı"], ["light", "Açık"], ["dark", "Koyu"]].map(([k, n]) => '<button class="seg-b'.concat(th === k ? " on" : "", '" data-act="tm-isik" data-k="').concat(k, '" aria-pressed="').concat(th === k, '">').concat(n, "</button>")).join(""), "</div>\n  ").concat(t ? tmDuzen(tmTemiz(t)) : "", '\n  <section class="block"><div class="block-head"><h2>Kendi temaların</h2>').concat(L.length ? '<span class="hint">'.concat(L.length, "/20</span>") : "", "</div>").concat(L.length ? '<div class="tm-g">'.concat(L.map((x) => kart("t:" + x.id, x.ad, tmTemiz(x))).join(""), '<button class="tm-k yeni" data-act="tm-yeni"><span class="tm-o arti" aria-hidden="true">+</span><strong>Yeni tema</strong></button></div>') : '<p>Rengini, desenini, köşelerini ve yazı tipini kendin seç. İstersen arkana kendi fotoğrafını koy.</p><div class="row"><button class="btn primary" data-act="tm-yeni">Temamı tasarla</button></div>', '</section>\n  <section class="block"><div class="block-head"><h2>Hazır temalar</h2></div><div class="tm-g">').concat(PALETTES.map((x) => kart(x.id, x.name, tmTemiz({ r: TM_PAL[x.id], v: "FFE27A" }))).join("")).concat(Object.keys(TM_HAZIR).map((k) => kart("h:" + k, TM_HAZIR[k].ad, tmTemiz(TM_HAZIR[k]))).join(""), "</div>").concat(on.startsWith("h:") ? '<div class="row"><button class="btn" data-act="tm-kopya">Bu temayı değiştir</button></div>' : "", '<p class="hint">Temaların hesabına kaydedilir, bütün cihazlarında aynı görünür.</p></section>');
}
function tmDuzen(t) {
  const renk = (k, l, ad) => {
    const oz = !l.includes(t[k]);
    return '<div class="tm-r" role="group" aria-label="'.concat(ad, '">').concat(l.map((c) => '<button class="tm-c'.concat(t[k] === c ? " on" : "", '" data-act="tm-ayar" data-k="').concat(k, '" data-v="').concat(c, '" style="--c:#').concat(c, '" aria-label="Renk ').concat(c, '" aria-pressed="').concat(t[k] === c, '"></button>')).join(""), '<label class="tm-c oz').concat(oz ? " on" : "", '" style="--c:#').concat(t[k], '"><input type="color" value="#').concat(t[k].toLowerCase(), '" data-tm="').concat(k, '" aria-label="').concat(ad, ': kendi rengin"><span aria-hidden="true">').concat(oz ? "" : "+", "</span></label></div>");
  };
  const sec = (k, l) => '<div class="chips tm-s">'.concat(l.map(([v, n]) => '<button class="fchip'.concat(t[k] === v ? " on" : "", '" data-act="tm-ayar" data-k="').concat(k, '" data-v="').concat(v, '" aria-pressed="').concat(t[k] === v, '">').concat(n, "</button>")).join(""), "</div>"), o = tmUret(t, tmKoyu());
  return '<section class="block tm-e"><div class="tm-ad"><label class="sr" for="tm-ad">Temanın adı</label><input class="input" id="tm-ad" maxlength="30" value="'.concat(esc(t.ad), '" autocomplete="off"><button class="btn sm" data-act="tm-zar">Şaşırt beni</button></div>\n    <div class="tm-on" aria-hidden="true"><p class="tm-b">Başlıklar böyle</p><p>Yazı ve <span class="tm-l">bağlantı</span></p><p class="tm-x"><span class="btn primary sm">Ana düğme</span><span class="btn sm">Düğme</span><span class="tm-not">Not</span></p><p class="tm-cz">').concat([38, 62, 45, 80, 55, 92, 70].map((v) => '<i style="height:'.concat(v, '%"></i>')).join(""), '</p></div>\n    <h3 class="f-h">Ana renk</h3>').concat(renk("r", TM_RENK, "Ana renk"), '\n    <h3 class="f-h">Vurgu rengi <span class="f-opt">notlar</span></h3>').concat(renk("v", TM_VURGU, "Vurgu rengi"), '\n    <h3 class="f-h">Zemin</h3>').concat(sec("z", Object.entries(TM_ZEMIN))).concat(t.z === "gece" ? '<p class="hint">Koyu görünümde zemin tam siyah olur.</p>' : "", '\n    <h3 class="f-h">Arka plan</h3><div class="tm-dl">').concat(Object.keys(TM_DESEN).filter((d) => d !== "foto").map((d) => '<button class="tm-dk'.concat(t.d === d ? " on" : "", '" data-act="tm-ayar" data-k="d" data-v="').concat(d, '" aria-pressed="').concat(t.d === d, '"><span style="background:').concat(o["--bg"], '">').concat(TM_DESEN[d][3] ? "<i style='-webkit-mask-image:".concat(tmDoku(d), ";mask-image:").concat(tmDoku(d), "'></i>") : "", "</span>").concat(TM_DESEN[d][0], "</button>")).join(""), '<label class="tm-dk').concat(t.d === "foto" ? " on" : "", '"><span class="ft">').concat(I.camera, "</span>").concat(TM_DESEN.foto[0], '<input type="file" accept="image/*" data-tmf class="sr"></label></div>\n    ').concat(t.d === "yok" ? "" : '<label class="f-h" for="tm-y">Belirginlik</label><input type="range" id="tm-y" class="tm-y" min="1" max="10" step="1" value="'.concat(t.y, '" data-tm="y">').concat(t.d === "foto" ? '<p class="hint">Fotoğrafın yalnız bu cihazda durur.</p>' : ""), '\n    <h3 class="f-h">Köşeler</h3>').concat(sec("k", TM_KOSE.map((x, i) => [i, x[0]])), '\n    <h3 class="f-h">Kartlar</h3>').concat(sec("g", Object.entries(TM_KART)), '\n    <h3 class="f-h">Yazı tipi</h3><div class="tm-fl">').concat(Object.keys(TM_YAZI).map((f) => '<button class="tm-f'.concat(t.f === f ? " on" : "", '" data-act="tm-ayar" data-k="f" data-v="').concat(f, '" aria-pressed="').concat(t.f === f, '"><b style="font-family:').concat(TM_YAZI[f][2].replace(/"/g, ""), '">Ağıç 27</b><span>').concat(TM_YAZI[f][0], "</span></button>")).join(""), '</div>\n    <div class="row"><button class="btn" data-act="tm-paylas">Arkadaşına gönder</button>').concat(TM.ilk && TM.id === t.id && TM.ilk !== JSON.stringify(t) ? '<button class="btn" data-act="tm-geri">Baştaki hâline dön</button>' : "", '<button class="btn danger" data-act="tm-sil">Temayı sil</button></div></section>');
}
temaView.after = () => {
  const t = tmEtkin();
  if (t && TM.id !== t.id) {
    TM.id = t.id;
    TM.ilk = JSON.stringify(tmTemiz(t));
  } else if (!t) {
    TM.id = "";
    TM.ilk = null;
  }
};
function tmGelen(k) {
  const t = tmCozKod(k), bas = '<header class="page-head slim"><a class="back" href="#/tema">'.concat(I.back, "Tema</a></header>");
  if (!t) return bas + emptyBlock("Bu tema bağlantısı bozuk", "Bağlantı eksik kopyalanmış olabilir. Arkadaşından yeniden göndermesini iste.", '<a class="btn primary" href="#/tema">Temalara bak</a>');
  return bas + '<section class="block tm-gl"><h1>'.concat(esc(t.ad), '</h1><p>Sana bir tema gönderildi. Beğenirsen kendi temalarına eklenir, sonra istediğin gibi değiştirirsin.</p><div class="tm-ik"><span>').concat(tmKucuk(t, false), "Açık</span><span>").concat(tmKucuk(t, true), 'Koyu</span></div><div class="row"><button class="btn primary" data-act="tm-al">Bu temayı kullan</button><a class="btn" href="#/tema">Vazgeç</a></div></section>');
}
VIEWS.tema = temaView;
Object.assign(ACT, {
  "tm-sec": (el) => {
    DB.d.profile.palette = el.dataset.id;
    tmKaydet();
  },
  "tm-isik": (el) => {
    DB.d.profile.theme = el.dataset.k;
    tmKaydet();
  },
  "tm-yeni": () => {
    const s = paletteOf(DB.d.profile.palette), t = tmEkle(Object.assign({}, s.t || { r: TM_PAL[s.id] || TM_RENK[0], v: "FFD84D" }, { ad: "Temam", d: s.t && s.t.d !== "foto" ? s.t.d : "nokta" }));
    if (!t) return;
    tmKaydet();
    if (route.page !== "tema") go("#/tema");
    const e = $(".tm-e");
    if (e) e.scrollIntoView({ block: "start", behavior: "smooth" });
  },
  "tm-kopya": () => {
    const s = paletteOf(DB.d.profile.palette);
    if (s.t && tmEkle(s.t)) tmKaydet();
  },
  "tm-ayar": (el) => {
    const t = tmEtkin();
    if (!t) return;
    const k = el.dataset.k;
    t[k] = k === "k" ? Number(el.dataset.v) : el.dataset.v;
    tmKaydet();
    const y = $('[data-act="tm-ayar"][data-k="'.concat(k, '"][data-v="').concat(el.dataset.v, '"]'));
    if (y) y.focus({ preventScroll: true });
  },
  "tm-zar": () => {
    const t = tmEtkin();
    if (!t) return;
    const s = (a) => a[Math.floor(Math.random() * a.length)], h = Math.random() * 360;
    Object.assign(t, { r: tmRenk(0.5 + Math.random() * 0.12, 0.11 + Math.random() * 0.1, h).slice(1), v: tmRenk(0.86, 0.11, h + s([60, 120, 150, 180, 210, 300])).slice(1), z: s(["tema", "tema", "tema", "krem", "gri"]), d: s(Object.keys(TM_DESEN).filter((d) => d !== "foto")), y: 3 + Math.floor(Math.random() * 4), k: s([0, 1, 1, 2, 2]), g: s(["golge", "golge", "cizgi", "duz"]), f: s(Object.keys(TM_YAZI)) });
    tmKaydet();
  },
  "tm-geri": () => {
    const t = tmEtkin();
    if (!t || !TM.ilk) return;
    Object.assign(t, JSON.parse(TM.ilk));
    tmKaydet();
  },
  "tm-sil": () => {
    const t = tmEtkin(), i = DB.d.temalar.indexOf(t);
    if (!t) return;
    DB.d.temalar.splice(i, 1);
    DB.d.profile.palette = "lavanta";
    tmKaydet();
    if (t.d === "foto") setTimeout(() => {
      if (!(DB.d.temalar || []).some((x) => x.id === t.id)) Kasa.sil("cizim", "tema:" + t.id).catch(() => {
      });
    }, 9e3);
    toast("".concat(t.ad, " silindi"), { label: "Geri al", fn: () => {
      DB.d.temalar.splice(i, 0, t);
      DB.d.profile.palette = "t:" + t.id;
      tmKaydet();
    } });
  },
  "tm-paylas": () => __async(this, null, function* () {
    const t = tmEtkin();
    if (!t) return;
    const url = SHARE_URL + "#/tema/" + tmKod(tmTemiz(t)), text = "Ders Özetim'de \"".concat(t.ad, '" temam');
    try {
      if (navigator.share) {
        yield navigator.share({ title: "Ders Özetim teması", text, url });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    try {
      yield navigator.clipboard.writeText(url);
      toast("Bağlantı kopyalandı, arkadaşına gönderebilirsin.");
    } catch (e) {
      openSheet("Temanın bağlantısı", '<p>Bu bağlantıyı kopyalayıp gönder:</p><textarea rows="4" readonly>'.concat(esc(url), "</textarea>"));
    }
  }),
  "tm-al": () => {
    const t = tmCozKod(route.arg);
    if (t && tmEkle(t)) {
      DB.save();
      applyTheme();
      go("#/tema");
      toast("".concat(t.ad, " artık senin teman"));
    }
  }
});
document.addEventListener("input", (e) => {
  const k = e.target.dataset && e.target.dataset.tm, t = k && tmEtkin();
  if (!t) return;
  if (k === "y") t.y = Number(e.target.value);
  else {
    t[k] = e.target.value.slice(1).toUpperCase();
    const l = e.target.closest(".tm-c");
    if (l) l.style.setProperty("--c", e.target.value);
  }
  tmKaydet(true);
});
document.addEventListener("change", (e) => {
  const x = e.target;
  if (x.dataset && x.dataset.tm) tmCiz();
  else if (x.dataset && x.dataset.tmf !== void 0 && x.files[0]) tmFotoSec(x.files[0]);
  else if (x.id === "tm-ad") {
    const t = tmEtkin(), v = x.value.trim().slice(0, 30);
    if (t && v) {
      t.ad = v;
      tmKaydet();
    }
  }
});
