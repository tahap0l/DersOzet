/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const OD_N = ' stroke="none"', OD_F = ' font-family="Nunito, \'Baloo 2\', system-ui, sans-serif" font-weight="800"';
const odR = (x, y, w, h, f, r, ek) => '<rect x="'.concat(x, '" y="').concat(y, '" width="').concat(w, '" height="').concat(h, '"').concat(r ? ' rx="'.concat(r, '"') : "", ' fill="').concat(f, '"').concat(ek || "", "/>");
const odC = (x, y, r, f, ek) => '<circle cx="'.concat(x, '" cy="').concat(y, '" r="').concat(r, '" fill="').concat(f, '"').concat(ek || "", "/>");
const odE = (x, y, a, b, f, ek) => '<ellipse cx="'.concat(x, '" cy="').concat(y, '" rx="').concat(a, '" ry="').concat(b, '" fill="').concat(f, '"').concat(ek || "", "/>");
const odP = (d, f, ek) => '<path d="'.concat(d, '" fill="').concat(f || "none", '"').concat(ek || "", "/>");
const odL = (d, w, c, ek) => '<path d="'.concat(d, '" fill="none" stroke="').concat(c || CN_INK, '" stroke-width="').concat(w || 1.6, '"').concat(ek || "", "/>");
const odY = (x, y, t, s, f, ek) => '<text x="'.concat(x, '" y="').concat(y, '" font-size="').concat(s, '" fill="').concat(f || CN_INK, '" text-anchor="middle"').concat(OD_N).concat(OD_F).concat(ek || "", ">").concat(esc(t), "</text>");
const odG = (x, y, s, ek) => '<g transform="translate('.concat(x, " ").concat(y, ")").concat(ek ? " " + ek : "", '">').concat(s, "</g>");
const odGol = (x, y, a, b) => odE(x, y, a, b || 4, "#2A1D52", OD_N + ' opacity=".16"');
const odRas = (s) => () => {
  s = (s * 16807 + 11) % 2147483647;
  return s / 2147483647;
};
const odYap = (x, y, u, a, f, d) => '<path transform="translate('.concat(x.toFixed(1), " ").concat(y.toFixed(1), ") rotate(").concat(a, ')" d="M0 0Q').concat(u * 0.5, " ").concat(-u * 0.46, " ").concat(u, " 0Q").concat(u * 0.5, " ").concat(u * 0.46, ' 0 0Z" fill="').concat(f, '"/>').concat(d ? '<path transform="translate('.concat(x.toFixed(1), " ").concat(y.toFixed(1), ") rotate(").concat(a, ')" d="M2 0H').concat(u * 0.78, '" fill="none" stroke="').concat(d, '" stroke-width="1"/>') : "");
const odGrad = (id, r, dik) => '<linearGradient id="'.concat(id, '" x1="0" y1="0" x2="').concat(dik ? 1 : 0, '" y2="').concat(dik ? 0 : 1, '">').concat(r.map((c, i) => '<stop offset="'.concat((i / (r.length - 1)).toFixed(2), '" stop-color="').concat(c, '"/>')).join(""), "</linearGradient>");
const OD_GOK = { gun: ["#7FC6FF", "#E6F6FF"], aksam: ["#5B55B5", "#F98F7E", "#FFD79A"], gece: ["#0F143B", "#3B4490"] };
const odRenk = (o, a, b, c) => ({ gun: a, aksam: b, gece: c })[o.t];
function odGok(o, sx, sy) {
  const r = odRas(7);
  let s = "<defs>".concat(odGrad(o.id + "g", OD_GOK[o.t]), "</defs>") + odR(-2, -2, 108, 104, "url(#".concat(o.id, "g)"), 0, OD_N);
  if (o.t === "gece") {
    for (let i = 0; i < 16; i++) s += odC((r() * 104).toFixed(1), (r() * 52).toFixed(1), (0.5 + r() * 0.7).toFixed(1), "#fff", OD_N + (i % 4 ? "" : ' class="od-isi"'));
    return s + odC(sx || 80, sy || 20, 9, "#FFF3C9", OD_N) + odC((sx || 80) - 4, (sy || 20) - 2.5, 7.6, "#1B2150", OD_N);
  }
  s += odC(sx || 80, o.t === "gun" ? sy || 20 : (sy || 20) + 26, 9, o.t === "gun" ? "#FFE27A" : "#FFEDB0", OD_N);
  const b = (x, y, k, c) => '<g class="od-bul'.concat(c, '" opacity="').concat(o.t === "gun" ? 0.95 : 0.5, '">').concat(odG(x, y, '<path d="M0 0h24a5 5 0 0 0-1-9.500 8 8 0 0 0-14.500-2A6 6 0 0 0 0 0Z" fill="#fff"'.concat(OD_N, "/>"), "scale(".concat(k, ")")), "</g>");
  return s + b(8, 26, 0.9, "") + b(56, 38, 0.62, " b2");
}
const odCam = (x, y, h, f, kar) => "".concat(odP("M".concat(x, " ").concat(y - h, "L").concat(x + h * 0.3, " ").concat(y - h * 0.52, "h").concat(-h * 0.12, "L").concat(x + h * 0.4, " ").concat(y - h * 0.14, "H").concat(x - h * 0.4, "L").concat(x - h * 0.18, " ").concat(y - h * 0.52, "h").concat(-h * 0.12, "Z"), f, OD_N)).concat(kar ? odP("M".concat(x, " ").concat(y - h, "L").concat(x + h * 0.19, " ").concat(y - h * 0.69, "Q").concat(x, " ").concat(y - h * 0.6, " ").concat(x - h * 0.19, " ").concat(y - h * 0.69, "ZM").concat(x - h * 0.3, " ").concat(y - h * 0.3, "Q").concat(x, " ").concat(y - h * 0.22, " ").concat(x + h * 0.3, " ").concat(y - h * 0.3, "L").concat(x + h * 0.4, " ").concat(y - h * 0.14, "Q").concat(x, " ").concat(y - h * 0.06, " ").concat(x - h * 0.4, " ").concat(y - h * 0.14, "Z"), "#fff", OD_N) : "").concat(odR(x - 1.2, y - h * 0.14, 2.4, h * 0.14, "#7A5236", 0, OD_N));
const odBalon = (x, y, k, a, b, c) => '<g class="od-suz'.concat(c || "", '">').concat(odG(x, y, "".concat(odP("M0 0C-9 0-12-8-10-13-8-20-4-22 0-22S8-20 10-13C12-8 9 0 0 0Z", a, OD_N)).concat(odP("M0 0C-5 0-6-9-5-14-4-20-2-22 0-22S4-20 5-14C6-9 5 0 0 0Z", b, OD_N)).concat(odL("M-3 0-1.800 5M3 0 1.800 5", 0.7, "#6B4429")).concat(odR(-2.4, 5, 4.8, 3.6, "#8A5632", 0.8, OD_N)), "scale(".concat(k, ")")), "</g>");
const odMarti = (x, y) => '<g class="od-suz m2">'.concat(odL("M".concat(x, " ").concat(y, "q3-3.500 5 0 2-3.500 5 0"), 1.2, "#fff"), "</g>");
const OD_MANZARA = {
  sehir: ["Şehir", 0, (o) => {
    const r = odRas(3);
    let s = odGok(o), x = -4;
    const A = odRenk(o, "#B9CBEE", "#8570BC", "#29316D"), B = odRenk(o, "#8EA4DA", "#54479A", "#1A2050"), W = o.t === "gun" ? "#E4EDFF" : "#FFD97A";
    while (x < 106) {
      const w = 12 + r() * 10, h = 34 + r() * 26;
      s += odR(x.toFixed(1), (100 - h).toFixed(1), w.toFixed(1), h.toFixed(1), A, 1, OD_N);
      x += w + 1;
    }
    x = -8;
    while (x < 106) {
      const w = 15 + r() * 11, h = 16 + r() * 28;
      s += odR(x.toFixed(1), (100 - h).toFixed(1), w.toFixed(1), h.toFixed(1), B, 1.5, OD_N);
      let p = "";
      for (let i = x + 3; i < x + w - 4; i += 5) for (let j = 104 - h; j < 97; j += 6.5) if (r() < (o.t === "gun" ? 0.8 : 0.55)) p += "M".concat(i.toFixed(1), " ").concat(j.toFixed(1), "h2.400v3h-2.400z");
      s += odP(p, W, OD_N);
      x += w + 2.5;
    }
    return s;
  }],
  deniz: ["Deniz", 150, (o) => odGok(o) + "<defs>".concat(odGrad(o.id + "s", odRenk(o, ["#4FB3E8", "#2B7FC4"], ["#E88A86", "#5A4C9E"], ["#26306F", "#141A46"])), "</defs>") + odR(-2, 56, 108, 46, "url(#".concat(o.id, "s)"), 0, OD_N) + '<g class="od-suz m3">'.concat(odP("M22 70h26l-5 8H27Z", "#fff", OD_N)).concat(odP("M34 68V44l-12 21Z", "#FF9E6B", OD_N)).concat(odP("M36 68V48l10 17Z", "#FFF6E5", OD_N)).concat(odL("M35 70V42", 1.2, "#6B4429"), "</g>") + odL("M4 84q5-3 10 0t10 0M56 72q4-2.500 8 0t8 0 8 0M62 90q5-3 10 0t10 0 10 0M30 94q4-2.500 8 0t8 0", 1.3, "#fff", ' opacity=".6"') + (o.t === "gece" ? "" : odMarti(12, 40) + odMarti(66, 30))],
  dag: ["Dağlar", 150, (o) => {
    const A = odRenk(o, "#9DB4DE", "#8069B4", "#2C356F"), B = odRenk(o, "#6E8CC4", "#5A4A9A", "#1F2759");
    return odGok(o, 84, 18) + odP("M-4 78 22 36 44 70 62 42 108 84V102H-4Z", A, OD_N) + odP("M22 36 13 51l6-3 5 4 5-5 4 4ZM62 42 54 54l6-2 4 3 5-4 6 2Z", "#fff", OD_N) + odP("M-4 92 34 58 66 92 86 70 108 90V102H-4Z", B, OD_N) + odP("M34 58 25 66l6-1 4 3 5-3 4 1Z", "#fff", OD_N) + odP("M-4 90Q30 80 56 90T108 88V102H-4Z", odRenk(o, "#7CC48A", "#5B7A8E", "#1C3A4E"), OD_N) + [8, 18, 74, 86, 96].map((x, i) => odCam(x, 96, 13 + i % 3 * 3, odRenk(o, "#3F8F63", "#3C5A74", "#14303F"))).join("");
  }],
  kar: ["Karlı orman", 400, (o) => {
    const r = odRas(5);
    let s = odGok(o, 22, 18) + odP("M-4 66Q22 52 50 64T108 58V102H-4Z", odRenk(o, "#DCE9FA", "#B79CC8", "#48538F"), OD_N) + [10, 24, 40, 62, 80, 95].map((x, i) => odCam(x, 82 + i % 2 * 5, 28 + i * 7 % 11, odRenk(o, "#4E8F7B", "#4B5A8A", "#1F3A55"), 1)).join("") + odP("M-4 84Q30 74 60 84T108 82V102H-4Z", odRenk(o, "#fff", "#E9D3E4", "#7B86C2"), OD_N);
    for (let i = 0; i < 18; i++) s += '<circle class="od-kar k'.concat(i % 3, '" cx="').concat((r() * 104).toFixed(1), '" cy="').concat((r() * 100).toFixed(1), '" r="').concat((0.9 + r()).toFixed(1), '" fill="#fff"').concat(OD_N, "/>");
    return s;
  }],
  yayla: ["Karadeniz yaylası", 600, (o) => {
    const g = (k) => odRenk(o, ["#8CCB7E", "#5FAE68", "#3F9257"], ["#6E8F86", "#4E7380", "#3B5870"], ["#24505A", "#1A3D4B", "#12303D"])[k];
    return odGok(o, 20, 16) + odP("M-4 60Q20 34 44 54T108 40V102H-4Z", g(0), OD_N) + '<g class="od-bul b2" opacity=".75">'.concat(odP("M-20 60q14-8 28 0t30-1 30 1 34-1 26 1v7H-20Z", "#fff", OD_N + ' opacity=".7"'), "</g>") + odP("M-4 76Q28 56 60 74T108 66V102H-4Z", g(1), OD_N) + [8, 16, 88, 96].map((x, i) => odCam(x, 82 - i % 2 * 3, 18 + i * 3, g(2))).join("") + odR(50, 66, 24, 15, "#B0743D", 1, OD_N) + odP("M46 67 62 54 78 67Z", "#C8443C", OD_N) + odR(59, 72, 6, 9, "#6B4429", 0.6, OD_N) + odP("M52.500 70h4v4h-4zM68 70h4v4h-4z", o.t === "gun" ? "#CFEBFF" : "#FFD97A", OD_N) + odL("M70 57v-6", 2.4, "#8A5632") + '<g class="od-buh">'.concat(odL("M70 49q-3-4 0-7t0-7", 2, "#fff", ' opacity=".7"'), "</g>") + odP("M-4 90Q34 78 66 88T108 86V102H-4Z", g(2), OD_N);
  }],
  kapadokya: ["Kapadokya", 900, (o) => {
    const A = odRenk(o, "#F0D3A8", "#E2A08C", "#5A4F86"), B = odRenk(o, "#DDB27C", "#B9776F", "#43396B"), C = odRenk(o, "#9A6B45", "#7A4A55", "#2B2450"), b = (x, y, h, w) => odP("M".concat(x - w, " ").concat(y, "Q").concat(x - w * 0.5, " ").concat(y - h * 0.6, " ").concat(x - w * 0.32, " ").concat(y - h, "h").concat(w * 0.64, "Q").concat(x + w * 0.5, " ").concat(y - h * 0.6, " ").concat(x + w, " ").concat(y, "Z"), B, OD_N) + odP("M".concat(x - w * 0.62, " ").concat(y - h * 0.94, "Q").concat(x, " ").concat(y - h * 1.36, " ").concat(x + w * 0.62, " ").concat(y - h * 0.94, "Z"), C, OD_N) + odE(x, y - h * 0.4, w * 0.16, w * 0.26, C, OD_N);
    return odGok(o, 88, 14) + odBalon(24, 40, 0.95, "#FF7F6B", "#FFD36B") + odBalon(58, 28, 0.72, "#7A5AE0", "#C9B8FF", " m2") + odBalon(84, 50, 0.56, "#3FA9A0", "#BDEFD8", " m3") + odBalon(43, 58, 0.38, "#F2668B", "#FFD0DC", " m2") + odP("M-4 76Q24 62 52 74T108 70V102H-4Z", A, OD_N) + b(16, 88, 27, 9) + b(35, 92, 20, 8) + b(80, 90, 31, 10) + b(97, 94, 19, 7) + odP("M-4 90Q30 82 58 90T108 88V102H-4Z", B, OD_N);
  }],
  bogaz: ["İstanbul Boğazı", 1200, (o) => {
    const K = odRenk(o, "#8FA6CF", "#75619F", "#2A3268"), G = o.t === "gun" ? "" : [14, 22, 30, 38, 46, 54, 62, 70, 78].map((x) => odC(x, 47.5, 0.8, "#FFD97A", OD_N)).join("");
    return odGok(o, 88, 15) + odP("M-4 60Q12 48 30 56T62 54 108 50V70H-4Z", odRenk(o, "#9CC7A6", "#7D6C9C", "#25305E"), OD_N) + odL("M16 62V28M76 60V28", 2.6, K) + odL("M-6 42Q8 38 16 29 46 60 76 29 86 40 108 43", 1.3, K) + odL("M-6 49H108", 2.2, K) + odL("M24 38v11M32 43v6M40 46v3M52 46v3M60 43v6M68 38v11", 0.7, K) + G + "<defs>".concat(odGrad(o.id + "s", odRenk(o, ["#5FB6E4", "#2F86C6"], ["#D98593", "#51479A"], ["#28326F", "#141A46"])), "</defs>") + odR(-2, 60, 108, 42, "url(#".concat(o.id, "s)"), 0, OD_N) + odP("M66 84q14-7 32 0l3 4H62Z", odRenk(o, "#C9B79A", "#8A7490", "#3A3F6E"), OD_N) + odR(77, 59, 11, 24, "#FFF6E5", 1, OD_N) + odP("M75.500 60 82.500 50l7 10Z", "#6B7FB8", OD_N) + odL("M82.500 50v-6", 1, "#6B7FB8") + odP("M82.500 44h5v3h-5Z", "#E30A17", OD_N) + odP("M80.500 64h4v5h-4zM80.500 73h4v5h-4z", o.t === "gun" ? "#8FA6CF" : "#FFD97A", OD_N) + odR(68, 76, 10, 8, "#F2E3C8", 1, OD_N) + '<g class="od-suz m3">'.concat(odP("M8 80h38l-4 8H13Z", "#fff", OD_N)).concat(odR(13, 73.5, 27, 6.5, "#FFF6E5", 1, OD_N)).concat(odP("M15 75.500h3v2.500h-3zM20 75.500h3v2.500h-3zM25 75.500h3v2.500h-3zM30 75.500h3v2.500h-3zM35 75.500h3v2.500h-3z", o.t === "gun" ? "#6B9BD1" : "#FFD97A", OD_N)).concat(odR(23, 66, 6, 8, "#FFC94D", 0, OD_N)).concat(odR(23, 66, 6, 2.4, CN_INK, 0, OD_N), "</g>") + odL("M4 95q5-3 10 0t10 0 10 0M56 96q5-3 10 0t10 0 10 0", 1.3, "#fff", ' opacity=".55"') + (o.t === "gece" ? "" : odMarti(46, 66) + odMarti(38, 22));
  }],
  uzay: ["Uzay istasyonu", 2e3, (o) => {
    const r = odRas(9);
    let s = "<defs>".concat(odGrad(o.id + "g", ["#0B0A2A", "#2C1B63", "#5B2E83"]), "</defs>") + odR(-2, -2, 108, 104, "url(#".concat(o.id, "g)"), 0, OD_N);
    for (let i = 0; i < 34; i++) s += odC((r() * 104).toFixed(1), (r() * 100).toFixed(1), (0.4 + r() * 0.8).toFixed(1), "#fff", OD_N + (i % 5 ? "" : ' class="od-isi"'));
    return s + odC(20, 110, 44, "#3F8FE0", OD_N) + odP("M-8 82q12-6 20 0 6 6 14 2 8 4 2 10-12 8-22 4Z", "#7CCB86", OD_N) + odC(20, 110, 47, "none", ' stroke="#A9D6FF" stroke-width="2.500" opacity=".5"') + '<g class="od-suz m3">'.concat(odG(74, 34, "".concat(odE(0, 0, 24, 5.4, "none", ' stroke="#FFD9A0" stroke-width="3"')).concat(odC(0, 0, 13, "#FF9E6B", OD_N)).concat(odP("M-12.500-3.500Q0 1 12.500-3.500M-12 4.500Q0 9 12 4.500", "", ' stroke="#E9774A" stroke-width="2"')).concat(odP("M-24 0A24 5.400 0 0 0 24 0", "", ' stroke="#FFD9A0" stroke-width="3"')), "rotate(-18)"), "</g>") + '<g class="od-suz m2">'.concat(odG(34, 38, "".concat(odP("M0-12Q6-5 5 5H-5Q-6-5 0-12Z", "#fff", OD_N)).concat(odC(0, -3, 2.2, "#5BB8F0", OD_N)).concat(odP("M-5 2-9 8l4-1ZM5 2 9 8 5 7Z", "#F2668B", OD_N)).concat(odP("M-3 6Q0 14 3 6Z", "#FFC94D", OD_N)), "rotate(34)"), "</g>");
  }]
};
const odYagmur = () => {
  const r = odRas(21);
  let s = "";
  for (let i = 0; i < 22; i++) {
    const x = (r() * 116).toFixed(1), y = (r() * 100).toFixed(1);
    s += '<path class="od-yag y'.concat(i % 4, '" d="M').concat(x, " ").concat(y, 'l-2.400 9" fill="none" stroke="#fff" stroke-width="1.100" opacity=".7"/>');
  }
  return odR(-2, -2, 108, 104, "#4A5A86", 0, OD_N + ' opacity=".34"') + s + [[14, 30], [40, 62], [72, 24], [88, 74], [58, 88]].map(([x, y]) => odP("M".concat(x, " ").concat(y, "q-3 4 0 5.500 3-1.500 0-5.500Z"), "#DDEEFF", OD_N + ' opacity=".8"')).join("");
};
const odDv = (f) => odR(-1200, -1400, 2880, 1634, f, 0, OD_N), odDs = (id, w, h, s, ek) => '<defs><pattern id="'.concat(id, '" width="').concat(w, '" height="').concat(h, '" patternUnits="userSpaceOnUse"').concat(ek || "", ">").concat(s, "</pattern></defs>");
const odZm = (f) => odR(-1200, 232, 2880, 1500, f, 0, OD_N);
const OD_SAT = (() => {
  const l = [232];
  let a = 11;
  while (l[l.length - 1] < 1700) {
    l.push(Math.round(l[l.length - 1] + a));
    a = Math.min(58, a * 1.24);
  }
  return l;
})();
function odTahta(f, c, k) {
  const r = odRas(k || 13);
  let d = "";
  OD_SAT.forEach((y, i) => {
    const y2 = OD_SAT[i + 1];
    d += "M-1200 ".concat(y, "H1680");
    if (y2 && y < 900) for (let x = -520 - r() * 90; x < 1e3; x += 90 + i * 11 + r() * 60) d += "M".concat(Math.round(x), " ").concat(y, "V").concat(y2);
  });
  return odZm(f) + odL(d, 1.3, c);
}
function odDama(a, b) {
  const kx = (i, y) => (240 + i * (y - 96) * 0.26).toFixed(1);
  let d = "";
  for (let j = 0; j < OD_SAT.length - 1 && OD_SAT[j] < 1e3; j++) for (let i = -22; i < 22; i++) if ((i + j) % 2 === 0) d += "M".concat(kx(i, OD_SAT[j]), " ").concat(OD_SAT[j], "L").concat(kx(i + 1, OD_SAT[j]), " ").concat(OD_SAT[j], "L").concat(kx(i + 1, OD_SAT[j + 1]), " ").concat(OD_SAT[j + 1], "L").concat(kx(i, OD_SAT[j + 1]), " ").concat(OD_SAT[j + 1], "Z");
  return odZm(a) + odP(d, b, OD_N);
}
const OD_DUVAR = {
  lavanta: ["Lavanta", 0, () => odDv("#DCD3F8")],
  nane: ["Nane", 60, () => odDv("#CBEBDC")],
  seftali: ["Şeftali", 60, () => odDv("#FFDCC9")],
  gok: ["Gökyüzü", 60, () => odDv("#CDE4FB")],
  cizgili: ["Çizgili", 180, (o) => odDs(o.id + "d", 36, 36, odR(0, 0, 36, 36, "#FFF0D6", 0, OD_N) + odR(0, 0, 18, 36, "#FFE2B0", 0, OD_N)) + odDv("url(#".concat(o.id, "d)"))],
  puanti: ["Puantiyeli", 180, (o) => odDs(o.id + "d", 36, 36, odR(0, 0, 36, 36, "#FBD0DE", 0, OD_N) + odC(9, 9, 4, "#fff", OD_N) + odC(27, 27, 4, "#fff", OD_N)) + odDv("url(#".concat(o.id, "d)"))],
  orman: ["Yapraklı", 420, (o) => odDs(o.id + "d", 64, 60, odR(0, 0, 64, 60, "#E2F0DB", 0, OD_N) + "<g".concat(OD_N, ">").concat(odYap(10, 26, 22, -50, "#A5D09E")).concat(odYap(10, 26, 20, 0, "#BCDDB2")).concat(odYap(40, 54, 22, -120, "#A5D09E")).concat(odYap(40, 54, 20, -60, "#BCDDB2"), "</g>")) + odDv("url(#".concat(o.id, "d)"))],
  ahsap: ["Ahşap lambri", 500, (o) => odDs(o.id + "d", 26, 40, odR(0, 0, 26, 40, "#D7A56F", 0, OD_N) + odL("M0 0V40", 1.6, "#B98450") + odL("M9 0V40", 0.8, "#C99459")) + odDv("#F7ECD9") + odR(-1200, 132, 2880, 102, "url(#".concat(o.id, "d)"), 0, OD_N) + odR(-1210, 126, 2900, 9, "#E3B583", 3)],
  tugla: ["Tuğla", 700, (o) => odDs(o.id + "d", 56, 32, odR(0, 0, 56, 32, "#EBD8CB", 0, OD_N) + "<g".concat(OD_N, ">").concat(odR(1.5, 1.5, 25, 13, "#D98A6B", 2)).concat(odR(29.5, 1.5, 25, 13, "#CF7D5E", 2)).concat(odR(-12.5, 17.5, 25, 13, "#C97456", 2)).concat(odR(15.5, 17.5, 25, 13, "#DE9476", 2)).concat(odR(43.5, 17.5, 25, 13, "#C97456", 2), "</g>")) + odDv("url(#".concat(o.id, "d)"))],
  tahta: ["Kara tahta", 1e3, (o) => odDs(o.id + "d", 330, 210, odR(0, 0, 330, 210, "#2F6152", 0, OD_N) + '<g opacity=".72">'.concat(odY(66, 32, "a² + b² = c²", 15, "#E9F5EE")).concat(odY(206, 22, "sin²x + cos²x = 1", 13, "#FFE9A8")).concat(odY(296, 56, "E = mc²", 15, "#E9F5EE")).concat(odY(52, 96, "F = m·a", 15, "#FFD0DC")).concat(odY(300, 134, "PV = nRT", 13, "#CDE4FB")).concat(odY(160, 74, "∫ 2x dx = x²", 14, "#CDE4FB")).concat(odY(54, 168, "pH = −log[H⁺]", 12, "#E9F5EE")).concat(odY(170, 188, "Δ = b² − 4ac", 14, "#FFE9A8")).concat(odY(284, 194, "V = I·R", 14, "#E9F5EE")).concat(odL("M126 112h44l-44 34Z", 1.6, "#E9F5EE")).concat(odL("M212 96a17 17 0 1 0 .1 0ZM212 113h17", 1.6, "#FFD0DC"), "</g>")) + odDv("url(#".concat(o.id, "d)"))],
  yildiz: ["Yıldızlı gece", 1400, (o) => {
    const r = odRas(17);
    let s = "";
    for (let i = 0; i < 15; i++) s += odC((r() * 160).toFixed(1), (r() * 150).toFixed(1), (0.7 + r() * 0.9).toFixed(1), "#FFF3C9", OD_N);
    return odDs(o.id + "d", 160, 150, odR(0, 0, 160, 150, "#2C2F68", 0, OD_N) + s + "<g".concat(OD_N, ">").concat(cnBes(34, 40, 6, "#FFD36B", OD_N)).concat(cnBes(118, 96, 4.5, "#FFD36B", OD_N)).concat(cnBes(72, 128, 3.4, "#C9B8FF", OD_N), "</g>")) + odDv("url(#".concat(o.id, "d)"));
  }]
};
const OD_ZEMIN = {
  parke: ["Parke", 0, () => odTahta("#E4B684", "#C8935C")],
  mese: ["Açık meşe", 80, () => odTahta("#F1DAB6", "#D8B88A", 29)],
  ceviz: ["Koyu ceviz", 160, () => odTahta("#A86F47", "#835031", 41)],
  dama: ["Damalı karo", 280, () => odDama("#FFFDF8", "#B9A7EE")],
  halifleks: ["Yumuşak halı", 380, (o) => odDs(o.id + "z", 22, 12, odR(0, 0, 22, 12, "#A9C7F0", 0, OD_N) + odL("M4 4l2-2M14 9l2-2M17 3l1.500 1.500M8 10l1.500-1.500", 1.1, "#8CB0E2")) + odZm("url(#".concat(o.id, "z)"))],
  balik: ["Balıksırtı", 600, (o) => odDs(o.id + "z", 48, 48, odR(0, 0, 48, 48, "#CF9660", 0, OD_N) + odP("M0 0 24 24V48L0 24ZM24 0 48 24V48L24 24Z", "#DDAA74", OD_N) + odL("M0 0 24 24M0 24 24 48M24 24 48 0M24 48 48 24M0 0V48M24 0V48", 1.3, "#A97443"), ' patternTransform="translate(0 232) scale(1 .55)"') + odZm("url(#".concat(o.id, "z)"))],
  cimen: ["Çimen", 800, (o) => odDs(o.id + "z", 70, 44, odR(0, 0, 70, 44, "#9FD483", 0, OD_N) + odL("M8 14q1-6-2-8M10 14q0-6 3-9M44 34q1-6-2-8M46 34q0-6 3-9M60 12q0-4 2-6", 1.5, "#74B25C") + "<g".concat(OD_N, ">").concat(cnCicek(28, 12, 2.4, "#fff", "#FFC94D")).concat(cnCicek(16, 34, 2, "#FFB5C6", "#FFF6E5"), "</g>")) + odZm("url(#".concat(o.id, "z)"))],
  mermer: ["Mermer", 1100, () => {
    let d = "";
    OD_SAT.filter((y, i) => i % 2 === 0 && y < 1100).forEach((y) => {
      d += "M-1200 ".concat(y, "H1680");
    });
    for (let i = -14; i <= 14; i++) d += "M".concat(240 + i * 46, " 232L").concat(240 + i * 420, " 1500");
    return odZm("#F1EDF7") + odL("M20 250q40 8 60 26t70 18M300 244q30 14 70 10t90 24M-40 300q60 10 110 34M250 320q50-14 96 6t120 4", 1.4, "#CFC6E2", ' opacity=".8"') + odL(d, 1.3, "#C9C0DE");
  }]
};
const odMs = (u, on, k) => odGol(245, 304, 150, 6) + k + odP("M120 203H370L388 219H102Z", u) + odR(100, 219, 290, 9.5, on, 3);
const odCek = (x, y, w, h, f) => odR(x, y, w, h, f, 3) + odC(x + w / 2, y + h / 2, 2.4, "#FFC94D");
const OD_MASA = {
  ahsap: ["Ahşap masa", 0, () => odMs("#E3B07A", "#C98F58", odR(114, 226, 12, 78, "#B77C46", 3) + odR(364, 226, 12, 78, "#B77C46", 3))],
  beyaz: ["Beyaz masa", 120, () => odMs("#fff", "#ECE6F8", odP("M122 226h13l-8 78h-9ZM355 226h13l4 78h-9Z", "#E3B07A"))],
  cekmece: ["Çekmeceli masa", 420, () => odMs("#F6DDB6", "#E3BE8C", odR(114, 226, 12, 78, "#D4A870", 3) + odR(298, 226, 80, 78, "#EBCB9C", 4) + odCek(304, 233, 68, 20, "#F6DDB6") + odCek(304, 256, 68, 20, "#F6DDB6") + odCek(304, 279, 68, 20, "#F6DDB6"))],
  oyuncu: ["Işıklı masa", 1200, () => odMs("#3A3558", "#29253F", odP("M116 226h16l22 70h20v8h-32ZM374 226h-16l-22 70h-20v8h32Z", "#3A3558") + odR(136, 238, 218, 7, "#29253F", 3)) + '<g class="od-led">'.concat(odL("M106 230.500H384", 2.6, "#9B7BFF")).concat(odL("M106 230.500H384", 7, "#9B7BFF", ' opacity=".3"'), "</g>")],
  ceviz: ["Ceviz çalışma masası", 1700, () => odMs("#9A6238", "#7C4B28", [[108, 78], [304, 78]].map(([x, w]) => odR(x, 226, w, 78, "#8A5632", 4) + odCek(x + 6, 233, w - 12, 18, "#A56B40") + odCek(x + 6, 254, w - 12, 43, "#A56B40") + odL("M".concat(x + 14, " 262h").concat(w - 28, "v27h").concat(-(w - 28), "Z"), 1.2, "#6B4429")).join("") + odR(186, 226, 118, 14, "#8A5632", 2)) + odR(200, 206, 90, 9, "#2E7D5B", 2, ' opacity=".9"')]
};
const odDefter = () => odP("M206 216Q224 208 245 214 266 208 284 216L280 206Q264 200 245 205 226 200 210 206Z", "#fff") + odL("M245 205V214", 1.2) + odL("M214 210q12-3 25 .5M252 210.500q12-3.500 24-.5", 0.9, "#B9A7EE") + '<g class="od-kal">'.concat(odL("M283 202 270 211", 4.6)).concat(odL("M283 202 270 211", 2, "#FFC94D"), "</g>");
const OD_LAMBA = {
  masa: ["Masa lambası", 0, () => odE(142, 212, 16, 4.4, "#5B45B8") + cnKalin("M142 209 128 182 146 158", 2.6, "#B9A7EE") + odC(128, 182, 3.4, "#FFC94D") + odG(149, 156, odE(0, 11.5, 13, 4, "#FFF3C4") + odP("M-6.500-9H6.500L14.500 11Q0 16-14.500 11Z", "#7A5AE0") + odR(-5, -13, 10, 5, "#5B45B8", 2) + odL("M-4-5-9 9", 1.6, "#A890F2"), "rotate(-24)"), [156, 172], 178, "#FFE9A6"],
  mum: ["Mum", 90, () => odE(142, 212, 17, 4.6, "#D9C7F5") + odR(134, 189, 16, 22, "#FFF6E5", 3) + odP("M134 193q3 7 5 2t4 1 7-3v-3h-16Z", "#fff", OD_N) + '<g class="od-alev">'.concat(odP("M142 188c-7-6-1-12 0-17 1 5 7 11 0 17Z", "#FF9E3D")).concat(odP("M142 187c-3.400-3-.5-6 0-8 .5 2 3.400 5 0 8Z", "#FFF0B8", OD_N), "</g>"), [142, 180], 150, "#FFD08A"],
  mantar: ["Mantar lamba", 350, () => odP("M135 184h14l3 27q-10 4-20 0Z", "#FFF6E5") + odP("M115 188Q116 156 142 156T169 188Q142 197 115 188Z", "#FF8AA0") + '<g fill="#fff"'.concat(OD_N, '><ellipse cx="130" cy="172" rx="5" ry="4"/><ellipse cx="149" cy="166" rx="4" ry="3.200"/><ellipse cx="157" cy="180" rx="5" ry="3.600"/><ellipse cx="141" cy="184" rx="3.600" ry="2.600"/></g>'), [142, 184], 160, "#FFD3B0"],
  bankaci: ["Kütüphane lambası", 750, () => odE(142, 212, 17, 4.6, "#E0A93B") + odR(139.5, 174, 5, 36, "#F2C14E", 2) + odP("M112 180Q116 157 142 157T172 180Z", "#2E9E6B") + odP("M120 175Q124 163 136 161", "", ' stroke="#8FE0B8" stroke-width="2.200"') + odR(110, 179, 64, 4.6, "#F2C14E", 2) + odL("M162 184v11", 1.2) + odC(162, 197, 2.4, "#F2C14E"), [142, 188], 172, "#FFEFB0"],
  ay: ["Ay lambası", 1e3, () => odP("M126 211 134 200h16l8 11Z", "#C98F58") + odC(142, 182, 21, "#FFF3CF") + '<g fill="#EAD9A6"'.concat(OD_N, '><circle cx="134" cy="175" r="4.200"/><circle cx="150" cy="188" r="5.200"/><circle cx="149" cy="171" r="2.600"/><circle cx="137" cy="192" r="3"/></g>'), [142, 182], 176, "#FFF3CF"],
  lav: ["Lav lambası", 1500, () => odP("M129 212 134 194h16l5 18Z", "#8C7BD8") + odP("M134 194 138 157h8l4 37Z", "#5B2E83") + "<g".concat(OD_N, ' class="od-lav"><ellipse cx="142" cy="187" rx="5.400" ry="4.600" fill="#FF7BAC"/><ellipse cx="141" cy="176" rx="3.400" ry="4.400" fill="#FF9EC4"/><circle cx="143" cy="166" r="2.500" fill="#FF7BAC"/></g>') + odP("M137.500 157 139 149h6l1.500 8Z", "#8C7BD8"), [142, 178], 162, "#FFB0D8"]
};
const odKit = (x, y, w, h, f) => odR(x, y, w, h, f, 2) + odR(x + w - 7, y + 2, 5, h - 4, "#FFF6E5", 1, OD_N);
const OD_UST = {
  bos: ["Boş", 0, () => ""],
  kupa: ["Kupa", 40, () => '<g class="od-buh">'.concat(odL("M327 184q-4-5 0-9t0-9M337 184q-4-5 0-9t0-9", 2, "#fff", ' opacity=".85"'), "</g>") + odL("M345 195q10-1 9 7t-11 6", 6) + odL("M345 195q10-1 9 7t-11 6", 2.8, "#FF9EB5") + odP("M319 190h27v17q0 6-6 6h-15q-6 0-6-6Z", "#FF9EB5") + odE(332.5, 190, 13.5, 3.2, "#7A4A2E") + odP("M332.500 207q-6-4-4-7t4 0q2-3 4 0t-4 7Z", "#fff", OD_N)],
  kitap: ["Kitap yığını", 100, () => odKit(304, 203, 56, 10, "#7A5AE0") + odKit(309, 193, 48, 10, "#FF9E6B") + odKit(303, 183, 52, 10, "#4FB59A") + odKit(312, 174, 40, 9, "#FFC94D") + odL("M318 203v10M322 193v10M316 183v10", 1.2)],
  kum: ["Kum saati", 250, (o) => odP("M320 180h25q0 12-10 16 10 4 10 16h-25q0-12 10-16-10-4-10-16Z", "#EAF5FF") + odP(o.sure ? "M325 188h15q-2 5-7.500 7-5.500-2-7.500-7Z" : "M322.500 184h20q-1 8-10 11-9-3-10-11Z", "#FFC94D", OD_N) + odP(o.sure ? "M322 211q2-9 10.500-10t10.500 10Z" : "M323 211q4-4 9.500-4t9.500 4Z", "#FFC94D", OD_N) + (o.sure ? odL("M332.500 195v8", 1.4, "#FFC94D", ' class="od-isi"') : "") + odR(316, 175, 33, 6, "#C98F58", 3) + odR(316, 209, 33, 6, "#C98F58", 3)],
  kure: ["Yerküre", 320, () => odE(332, 212, 15, 4.2, "#B77C46") + odL("M332 210v-8", 4.6) + odL("M332 210v-8", 1.8, "#E3B07A") + odL("M349 168A24 24 0 1 1 315 201", 5.4) + odL("M349 168A24 24 0 1 1 315 201", 2.4, "#FFC94D") + odC(332, 183, 19, "#7CC4FF") + odP("M320 170q8-6 14-2 3 5-3 7t-6 6-7-3ZM336 178q8-3 12 2-1 9-7 14-5-1-4-7t-1-9ZM318 190q5 0 7 5l-2 4q-5-3-6-7Z", "#8FD48A", OD_N) + odC(332, 183, 19, "none") + odL("M321 173q4-5 9-6", 2, "#fff", ' opacity=".7"')],
  radyo: ["Radyo", 380, (o) => odL("M350 183 360 160", 1.8) + odC(360, 160, 2, "#FFC94D") + odR(303, 182, 60, 31, "#FF9E6B", 7) + odC(320, 198, 10, "#FFE3CC") + odL("M314 194h12M313 198h14M314 202h12", 1.2, "#E9774A") + odR(335, 188, 22, 8, "#FFF6E5", 2) + odL("M".concat(o.ses ? 350 : 341, " 189v6"), 1.8, "#E30A17") + odC(340, 204, 3.2, "#FFF6E5") + odC(351, 204, 3.2, "#FFF6E5") + (o.ses ? '<g class="od-nota">'.concat(odG(312, 172, odP("M0 0V-11L8-13V-2", "", ' stroke-width="1.800"') + odE(-2, 0, 2.8, 2.2, CN_INK) + odE(6, -2, 2.8, 2.2, CN_INK)), '</g><g class="od-nota n2">').concat(odG(336, 168, odP("M0 0V-11q5 1 5 5", "", ' stroke-width="1.800"') + odE(-2, 0, 2.8, 2.2, CN_INK)), "</g>") : "")],
  bilgisayar: ["Dizüstü bilgisayar", 700, () => odR(299, 168, 66, 41, "#D6D0EC", 5) + cnBes(332, 189, 7, "#FFC94D", OD_N) + odP("M292 208H372L369 214H295Z", "#B9B0DC") + odL("M304 173h20", 1.6, "#fff")],
  mikroskop: ["Mikroskop", 850, () => odP("M312 213q0-6 8-6h26q8 0 8 6Z", "#5B45B8") + odL("M346 208Q362 190 344 176", 9) + odL("M346 208Q362 190 344 176", 5.6, "#8C7BD8") + odR(316, 196, 24, 4.6, "#CFC8E6", 2) + odG(334, 178, odR(-6, -14, 12, 24, "#8C7BD8", 3) + odR(-4, -22, 8, 9, "#3A3558", 2) + odR(-4, 10, 8, 7, "#CFC8E6", 1.5), "rotate(-14)") + odC(349, 190, 4, "#FFC94D")],
  akvaryum: ["Balık fanusu", 1100, () => odP("M318 170h28q10 8 10 20 0 14-10 22h-28q-10-8-10-22 0-12 10-20Z", "#E4F4FF", ' opacity=".9"') + odP("M309.500 182h45q1.500 4 1.500 8 0 14-10 22h-28q-10-8-10-22 0-4 1.500-8Z", "#8FD3FF", OD_N + ' opacity=".85"') + odP("M313 206q8-5 19-3t19 3q-2 4-5 6h-28q-3-2-5-6Z", "#F0D3A8", OD_N) + odL("M320 206q-3-6 0-10t-1-8M325 206q3-5 0-9", 1.8, "#4FA06B") + '<g class="od-bal">'.concat(odP("M326 192q6-7 14 0-8 7-14 0l-6-4.500v9Z", "#FF8A3D")).concat(odC(335, 190.5, 1.1, CN_INK, OD_N), "</g>") + odC(346, 186, 1.6, "#fff", OD_N) + odC(343, 179, 1.1, "#fff", OD_N) + odP("M318 170h28q10 8 10 20 0 14-10 22h-28q-10-8-10-22 0-12 10-20Z", "none") + odE(332, 170, 15, 3, "#DDF0FF") + odL("M313 184q1-6 5-9", 2, "#fff")]
};
function odRaf(K, kat, h) {
  const r = odRas(31);
  let i = 0;
  return kat.map(([x, y, w]) => {
    let s = "", a = x + 2;
    while (i < K.length) {
      const g = 6.5 + r() * 4.5, b = h * (0.68 + r() * 0.32);
      if (a + g > x + w - 1) break;
      const c = K[i++];
      s += odR(a.toFixed(1), (y - b).toFixed(1), g.toFixed(1), b.toFixed(1), c, 1.4) + (r() < 0.6 ? odL("M".concat((a + 1.8).toFixed(1), " ").concat((y - b * 0.74).toFixed(1), "h").concat((g - 3.6).toFixed(1)), 1.6, "#fff", ' opacity=".75"') : "");
      a += g + 0.4;
    }
    if (i >= K.length && x + w - a > 26 && !s.sus) {
      s += odG(x + w - 13, y, kat.indexOf(kat.find((q) => q[1] === y && q[0] === x)) % 2 ? odR(-9, -14, 18, 14, "#FFD9A0", 2) + odL("M-9-8H9M0-14V0", 1.4) : odP("M-7-9H7L5 0H-5Z", "#FF9E6B") + odYap(0, -9, 11, -60, "#7CC48A") + odYap(0, -9, 11, -120, "#7CC48A") + odYap(0, -9, 12, -90, "#94D69E"));
      i = 1e9;
    }
    return s;
  }).join("");
}
const odTah = (x, y, w, f) => odR(x - 4, y, w + 8, 6, f, 2);
const OD_RAF = {
  tek: ["Tek raf", 0, (o) => odP("M340 126v12M446 126v12", "", ' stroke-width="3.400"') + odRaf(o.kitap, [[330, 120, 126]], 34) + odTah(330, 120, 126, "#C98F58")],
  cift: ["Çift raf", 300, (o) => odRaf(o.kitap, [[330, 92, 126], [330, 142, 126]], 34) + odTah(330, 92, 126, "#fff") + odTah(330, 142, 126, "#fff")],
  kutu: ["Kutu raf", 750, (o) => {
    const X = [328, 372, 416], Y = [60, 104];
    return Y.map((y, j) => X.map((x, i) => odR(x, y, 42, 42, ["#EBCB9C", "#F6DDB6"][(i + j) % 2], 3) + odR(x + 4, y + 4, 34, 34, "#A9744A", 2)).join("")).join("") + odRaf(o.kitap, [].concat(...Y.map((y) => X.map((x) => [x + 4, y + 38, 34]))), 29);
  }],
  kitaplik: ["Büyük kitaplık", 1600, (o) => odR(320, 26, 146, 134, "#8A5632", 5) + [[326, 32], [326, 74], [326, 116]].map(([x, y]) => odR(x, y, 134, 38, "#5E3A22", 2)).join("") + odRaf(o.kitap, [[326, 70, 134], [326, 112, 134], [326, 154, 134]], 34) + odR(316, 20, 154, 8, "#A56B40", 3)]
};
const OD_TR = [[26.05, 40.73], [26.55, 41.68], [27.5, 42.1], [28, 41.98], [29.1, 41.25], [30.2, 41.2], [31.4, 41.35], [32.4, 41.8], [33.8, 42], [35.1, 42.05], [36.3, 41.35], [37.3, 41.15], [38.4, 40.95], [39.7, 41], [40.6, 41.1], [41.5, 41.5], [42.8, 41.55], [43.6, 41.1], [43.7, 40.3], [44.75, 39.75], [44.3, 39.4], [44.4, 38.4], [44.75, 37.2], [43.6, 37.25], [42.4, 37.12], [41.2, 37.07], [40.1, 36.85], [38.9, 36.7], [37.1, 36.65], [36.65, 36.8], [36.6, 36.3], [36.1, 35.85], [35.9, 36.2], [36.2, 36.65], [35.4, 36.55], [34.6, 36.78], [33.9, 36.2], [32.8, 36.03], [32, 36.5], [30.7, 36.87], [30.4, 36.25], [29.6, 36.2], [29.1, 36.65], [28.2, 36.7], [27.4, 36.7], [27.3, 37.1], [27.2, 37.9], [26.3, 38.3], [26.9, 38.5], [26.7, 39.3], [26.07, 39.48], [26.2, 40.05], [27.1, 40.45], [27.9, 40.4], [28.9, 40.4], [29.4, 40.75], [28.95, 41], [28.1, 41.03], [27.3, 40.7], [26.6, 40.4]];
const odTrD = (() => {
  const p = ([a, b]) => ((a - 35.4) * 4.9).toFixed(1) + " " + ((39.05 - b) * 6.3).toFixed(1);
  return "M" + OD_TR.map(p).join("L") + "Z";
})();
const odCer = (x, y, w, h, ic, f) => odR(x - 4, y - 4, w + 8, h + 8, f || "#C98F58", 3) + odR(x, y, w, h, ic, 1.5);
function odBayrak(x, y, h) {
  const c = x + h * 0.5, m = y + h / 2, R = h / 4, r = h / 5, ci = c + h / 16, sx = ci - r + h / 3 + h / 8;
  let d = "";
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + i * Math.PI * 0.8;
    d += (i ? "L" : "M") + (sx + Math.cos(a) * h / 8).toFixed(2) + " " + (m + Math.sin(a) * h / 8).toFixed(2);
  }
  return odR(x, y, h * 1.5, h, "#E30A17", 1.5) + odC(c, m, R, "#fff", OD_N) + odC(ci, m, r, "#E30A17", OD_N) + odP(d + "Z", "#fff", OD_N + ' fill-rule="nonzero"');
}
const odBol = (t, n, k) => {
  const L = [""];
  String(t || "").trim().split(/\s+/).forEach((w) => {
    const i = L.length - 1;
    if ((L[i] + " " + w).trim().length <= n) L[i] = (L[i] + " " + w).trim();
    else L.push(w);
  });
  const l = L.filter(Boolean);
  if (l.length > k) {
    l.length = k;
    l[k - 1] = l[k - 1].slice(0, n - 1) + "…";
  }
  return l.map((x) => x.length > n ? x.slice(0, n - 1) + "…" : x);
};
const OD_SUS = {
  takvim: ["Sınav takvimi", 0, (o) => odR(207, 34, 58, 66, "#fff", 6) + odP("M207 52V40q0-6 6-6h46q6 0 6 6v12Z", "#F2668B") + odL("M221 30v8M251 30v8", 3) + odY(236, 48, "YKS", 11, "#fff") + odY(236, 79, String(o.gun), String(o.gun).length > 2 ? 25 : 29) + odY(236, 93, o.gun ? "gün kaldı" : "bugün", 9.5, "#6E6290")],
  bayrak: ["Bayrak", 40, () => odL("M190 32V112", 4.6) + odL("M190 32V112", 1.8, "#E3B07A") + odC(190, 31, 3, "#FFC94D") + odBayrak(192, 36, 58)],
  saat: ["Duvar saati", 140, (o) => {
    const s = o.saat, a = (s.getHours() % 12 + s.getMinutes() / 60) * 30, b = s.getMinutes() * 6;
    return odC(236, 70, 36, "#7A5AE0") + odC(236, 70, 30, "#fff") + Array.from({ length: 12 }, (_, i) => '<path transform="rotate('.concat(i * 30, ' 236 70)" d="M236 44v').concat(i % 3 ? 3 : 6, '" fill="none" stroke-width="').concat(i % 3 ? 1.4 : 2.4, '"/>')).join("") + '<path class="od-akr" transform="rotate('.concat(a.toFixed(1), ' 236 70)" d="M236 73V55" fill="none" stroke-width="4"/><path class="od-yel" transform="rotate(').concat(b.toFixed(1), ' 236 70)" d="M236 74V48" fill="none" stroke-width="2.600"/>') + odC(236, 70, 3, "#F2668B");
  }],
  pano: ["Hedef panosu", 220, (o) => {
    const l = odBol(o.hedef || "Hedefini seç, burada dursun", 15, 3);
    return odCer(186, 36, 100, 66, "#DDB17E") + '<g fill="#C79660"'.concat(OD_N, '><circle cx="196" cy="92" r="1.200"/><circle cx="276" cy="46" r="1.200"/><circle cx="270" cy="94" r="1.200"/><circle cx="200" cy="46" r="1.200"/></g>') + odG(236, 70, odR(-40, -24, 80, 48, "#FFF6CC", 2) + l.map((x, i) => odY(0, (i - (l.length - 1) / 2) * 12.5 + 4, x, 9.6)).join(""), "rotate(-2)") + odC(236, 47, 3.4, "#E30A17");
  }],
  rekor: ["Net rekoru", 360, (o) => odCer(192, 34, 88, 68, "#FFFDF4", "#FFC94D") + odY(236, 50, o.rekor ? o.rekor[0] + " rekorun" : "Net rekoru", 9.6, "#6E6290") + odY(236, 74, o.rekor ? o.rekor[1] : "?", 22) + odY(236, 86, o.rekor ? "net" : "ilk denemeni gir", 8.6, "#6E6290") + odP("M262 88l-4 13 6-3 6 3-4-13Z", "#7A5AE0") + odC(264, 86, 6.5, "#FFC94D")],
  harita: ["Türkiye haritası", 450, () => odCer(184, 40, 104, 58, "#CDE8FB") + odG(236, 69, odP(odTrD, "#FFE2A6", ' stroke-width="1.300"') + odC(-12.5, -5.6, 1.9, "#E30A17", OD_N) + odL("M42 6q2-3 3 1-1 3-3-1Z", 0.9, "#5BB0E0"))],
  periyodik: ["Periyodik tablo", 550, () => {
    const K = { a: "", b: "", c: "", d: "", e: "" }, S = 5.3;
    for (let y = 1; y <= 7; y++) for (let x = 1; x <= 18; x++) {
      if (y === 1 && x > 1 && x < 18 || (y === 2 || y === 3) && x > 2 && x < 13) continue;
      const k = x <= 2 && !(x === 1 && y === 1) ? "a" : x === 18 ? "e" : x >= 3 && x <= 12 ? "b" : x >= 15 && y < 5 || x === 17 || x === 1 ? "d" : "c";
      K[k] += "M".concat((188.4 + x * S - S).toFixed(1), " ").concat((47 + y * S).toFixed(1), "h4.500v4.500h-4.500z");
    }
    return odR(184, 40, 104, 60, "#fff", 3) + odY(236, 48.5, "ELEMENTLER", 6.5, "#6E6290") + odP(K.a, "#FF8FA3", OD_N) + odP(K.b, "#FFC94D", OD_N) + odP(K.c, "#7CC4FF", OD_N) + odP(K.d, "#7CCB86", OD_N) + odP(K.e, "#A890F2", OD_N) + odL("M188 40v-4M284 40v-4", 2.4);
  }],
  gezegen: ["Güneş sistemi afişi", 650, () => odR(180, 38, 112, 62, "#1D1E4F", 4) + "<g".concat(OD_N, ">").concat([[200, 48], [226, 90], [262, 46], [284, 88], [212, 82], [248, 52]].map(([x, y]) => odC(x, y, 0.9, "#fff")).join(""), "</g>") + odP("M180 50q16 18 0 38Z", "#FFC94D", OD_N) + [[200, 2.4, "#C9B79A"], [210, 3.4, "#FF9E6B"], [222, 3.8, "#6BB8F0"], [233, 3, "#E9774A"], [249, 7.4, "#F0D3A8"], [268, 5.8, "#E6C27A"], [283, 3.8, "#8FD3FF"]].map(([x, r, f]) => odC(x, 69, r, f, OD_N)).join("") + odL("M259 72q9-1 18-6", 1.8, "#FFF0C8")]
};
const odSark = (n, y, g, f) => Array.from({ length: n }, (_, i) => {
  const t = (i + 0.5) / n, x = -60 + 600 * t, u = (x + 60) % 200 / 200;
  return f(x, y + g * 4 * u * (1 - u), i);
}).join("");
const odTel = (y, g, w, c) => {
  let d = "M-1200 ".concat(y);
  for (let x = -1200; x < 1680; x += 200) d += "Q".concat(x + 100, " ").concat(y + g * 2, " ").concat(x + 200, " ").concat(y);
  return odL(d, w, c);
};
const OD_ISIK = {
  bos: ["Boş", 0, () => ""],
  flama: ["Flamalar", 120, () => odTel(4, 12, 1.6) + odSark(24, 4, 12, (x, y, i) => odP("M".concat((x - 8).toFixed(1), " ").concat((y - 0.5).toFixed(1), "h16l-8 17Z"), ["#FF9EB5", "#FFC94D", "#7CC4FF", "#8FD48A", "#A890F2"][i % 5]))],
  peri: ["Peri ışıkları", 260, () => odTel(2, 14, 1.5) + odSark(30, 2, 14, (x, y, i) => odG(x.toFixed(1), y.toFixed(1), odR(-1.6, -0.5, 3.2, 3.6, "#5B45B8", 0.8, OD_N) + odE(0, 6, 3.2, 4.2, ["#FFD36B", "#FF9EB5", "#8FD3FF", "#A7E8B4"][i % 4]))), (o) => odSark(30, 2, 14, (x, y, i) => '<circle class="od-isi'.concat(i % 3 ? " i" + i % 3 : "", '" cx="').concat(x.toFixed(1), '" cy="').concat((y + 6).toFixed(1), '" r="11" fill="').concat(["#FFD36B", "#FF9EB5", "#8FD3FF", "#A7E8B4"][i % 4], '"').concat(OD_N, ' opacity=".38"/>'))],
  fener: ["Kâğıt fenerler", 420, () => [[160, 16, "#FF9EB5"], [306, 8, "#FFC94D"], [470, 20, "#8FD3FF"], [8, 10, "#A7E8B4"]].map(([x, y, c]) => odL("M".concat(x, " -1400V").concat(y - 12), 1.4) + odE(x, y, 17, 14, c) + odL("M".concat(x - 8, " ").concat(y - 12, "q-4 12 0 24M").concat(x, " ").concat(y - 14, "v28M").concat(x + 8, " ").concat(y - 12, "q4 12 0 24"), 1, CN_INK, ' opacity=".35"') + odR(x - 5, y - 16, 10, 4, CN_INK, 1.5) + odR(x - 5, y + 12, 10, 4, CN_INK, 1.5) + odL("M".concat(x, " ").concat(y + 16, "v7"), 1.6, "#E30A17")).join(""), () => [[160, 16], [306, 8], [470, 20], [8, 10]].map(([x, y]) => odC(x, y, 34, "#FFE9A6", OD_N + ' opacity=".3"')).join("")],
  sarmasik: ["Sarmaşık", 580, () => {
    const r = odRas(8), y = ["#6DBB78", "#86CF8E", "#58A766"];
    let s = odTel(-2, 9, 2.2, "#5E8F4E");
    for (let x = -80; x < 570; x += 9) {
      const u = (x + 1200) % 200 / 200;
      s += odYap(x, -2 + 9 * 4 * u * (1 - u), 11 + r() * 4, Math.round(40 + r() * 100), y[Math.floor(r() * 3)]);
    }
    [[4, 46], [154, 30], [318, 34], [472, 60]].forEach(([x, h]) => {
      s += odL("M".concat(x, " 0q5 ").concat(h / 2, " 0 ").concat(h), 1.8, "#5E8F4E");
      for (let i = 6; i < h; i += 8) s += odYap(x + 2, i, 11, i % 16 < 8 ? 24 : 156, y[i % 3]);
    });
    return s;
  }],
  gezegen: ["Gezegen dönencesi", 950, () => odL("M96-1400V8M58 8H134M38 0", 1.6) + odL("M58 8V26M96 8V16M134 8V30", 1.2) + '<g class="od-suz m3">'.concat(odC(58, 33, 8, "#7CC4FF")).concat(odP("M53 30q4-3 6 0t-3 5Z", "#8FD48A", OD_N), '</g><g class="od-suz">').concat(odC(96, 24, 9, "#FFC94D"), '</g><g class="od-suz m2">').concat(odC(134, 37, 7, "#FF9E6B")).concat(odE(134, 37, 13, 3, "none", ' stroke-width="2"'), "</g>")],
  neon: ["Neon yazı", 1300, (o) => odY(236, 24, "yaparsın", 25, o.t === "gun" ? "#E85FA6" : "#FFD9EE", ' letter-spacing=".5"'), () => '<g class="od-led">'.concat([["#FF5FB0", 9, 0.22], ["#FF5FB0", 4.5, 0.5]].map(([c, w, a]) => '<text x="236" y="24" font-size="25" text-anchor="middle"'.concat(OD_F, ' letter-spacing=".5" fill="none" stroke="').concat(c, '" stroke-width="').concat(w, '" opacity="').concat(a, '">yaparsın</text>')).join("")).concat(odY(236, 24, "yaparsın", 25, "#FFE9F5", ' letter-spacing=".5"'), "</g>")]
};
const odSaksi = (f, k) => odGol(44, 302, 24) + odP("M27 270h34l-4 28q-.5 4-4 4H35q-3.500 0-4-4Z", f) + odR(24, 263, 40, 9, k, 3);
const odHal = (l, f) => l.map(([x, y, r]) => odC(x, y, r, f)).join("") + l.map(([x, y, r]) => odC(x, y, r - 0.8, f, OD_N)).join("");
const OD_BITKI = {
  filiz: ["Filiz", 0, (o) => {
    const n = 1 + Math.round(o.seri * 5), h = 14 + o.seri * 62;
    let s = odL("M44 265V".concat((265 - h).toFixed(1)), 4.4) + odL("M44 265V".concat((265 - h).toFixed(1)), 2, "#5FAE68");
    for (let i = 0; i < n; i++) {
      const y = 262 - h * (i + 1) / n, u = 21 - i * 1.6;
      s += odYap(44, y, u, -28, "#7CCB86", "#4E9A5B") + odYap(44, y, u, -152, "#94D69E", "#4E9A5B");
    }
    return s + odSaksi("#E28A62", "#F0A27C");
  }],
  kaktus: ["Kaktüs", 80, (o) => {
    const h = 34 + o.seri * 34, y = 266 - h;
    return odP("M55 ".concat(y + h * 0.62, "h7q5 0 5-5v-10"), "", ' stroke-width="12"') + odP("M55 ".concat(y + h * 0.62, "h7q5 0 5-5v-10"), "", ' stroke="#6FBF73" stroke-width="8.800"') + odP("M33 ".concat(y + h * 0.74, "h-7q-5 0-5-5v-7"), "", ' stroke-width="11"') + odP("M33 ".concat(y + h * 0.74, "h-7q-5 0-5-5v-7"), "", ' stroke="#6FBF73" stroke-width="7.800"') + odR(32, y, 24, h + 4, "#7CCB86", 12) + odL("M39 ".concat(y + 10, "v").concat(h - 12, "M44 ").concat(y + 8, "v").concat(h - 10, "M49 ").concat(y + 10, "v").concat(h - 12), 1.2, "#4E9A5B", ' stroke-dasharray="3 4"') + (o.seri > 0.45 ? "<g>".concat(cnCicek(44, y, 4.6, "#FF9EB5", "#FFC94D"), "</g>") : "") + odSaksi("#7CC4FF", "#A9D9FF");
  }],
  lavanta: ["Lavanta", 240, (o) => {
    const k = 0.55 + o.seri * 0.45;
    return [-22, -13, -5, 4, 12, 21].map((a, i) => {
      const u = (56 + i % 3 * 9) * k;
      return '<g transform="translate(44 264) rotate('.concat(a, ')">').concat(odL("M0 0V".concat(-u), 1.8, "#6DAA6A")).concat([0, 1, 2, 3, 4].map((j) => odE(j % 2 ? 2 : -2, -u + j * 5.4 * k, 3.6, 3.4, j % 2 ? "#8C6CF0" : "#A890F2", ' stroke-width="1"')).join(""), "</g>");
    }).join("") + odYap(44, 264, 22 * k, -20, "#8FC78A") + odYap(44, 264, 22 * k, -160, "#8FC78A") + odSaksi("#fff", "#ECE6F8");
  }],
  devetabani: ["Deve tabanı", 380, (o) => {
    const k = 0.62 + o.seri * 0.38, y = (x, y0, a, s) => '<g transform="translate('.concat(x, " ").concat(y0, ") rotate(").concat(a, ") scale(").concat(s, ')">').concat(odP("M0 0C-14-3-20-16-14-28-9-24-9-22-8-19-8-26-6-32 0-38 6-32 8-26 8-19 9-22 9-24 14-28 20-16 14-3 0 0Z", "#58A766")).concat(odL("M0-2V-28M0-10-9-17M0-10 9-17", 1.1, "#3B7D4B"), "</g>");
    return [[-34, 50, 22], [30, 58, 24], [-8, 76, 26], [-62, 34, 18], [62, 38, 18]].map(([a, u, b]) => {
      const r = a * Math.PI / 180, x = 44 + Math.sin(r) * u * k, z = 264 - Math.cos(r) * u * k;
      return odL("M44 266Q44 ".concat((264 - u * k * 0.5).toFixed(1), " ").concat(x.toFixed(1), " ").concat(z.toFixed(1)), 2.6, "#3B7D4B") + y(x.toFixed(1), z.toFixed(1), a, (b / 26 * k).toFixed(2));
    }).join("") + odSaksi("#FFC94D", "#FFDD8A");
  }],
  limon: ["Limon ağacı", 850, (o) => {
    const n = Math.round(1 + o.seri * 6), L = [[30, 198], [57, 192], [44, 178], [25, 215], [62, 212], [46, 206], [37, 186]];
    return cnKalin("M44 266V218", 4, "#A9744A") + odHal([[30, 206, 17], [58, 204, 17], [44, 188, 19], [44, 212, 15]], "#7CCB86") + odL("M26 200q4-6 9-7M50 180q5-1 9 3", 2, "#A9E3B0") + L.slice(0, n).map(([x, y]) => odE(x, y, 4.2, 5.2, "#FFE14D", ' stroke-width="1.300"')).join("") + odSaksi("#7A5AE0", "#A890F2");
  }],
  bonsai: ["Bonsai", 1200, () => odGol(44, 302, 32) + odP("M18 284h52l-5 14q-1 3-4 3H27q-3 0-4-3Z", "#5B7FD6") + odR(15, 279, 58, 7, "#7C9CE8", 3) + cnKalin("M42 280Q30 262 44 250T50 218", 6, "#8A5632") + cnKalin("M42 256Q56 250 62 238M46 240Q34 234 26 226", 3, "#8A5632") + odHal([[22, 222, 11], [34, 217, 12], [28, 213, 10]], "#6DBB78") + odHal([[44, 206, 13], [58, 208, 12], [51, 198, 12]], "#7CCB86") + odHal([[60, 236, 10], [71, 238, 9], [66, 231, 9]], "#6DBB78") + odC(24, 281, 0, "none", OD_N)],
  kiraz: ["Kiraz çiçeği", 1900, (o) => cnKalin("M44 266Q40 236 46 214", 5, "#8A5632") + cnKalin("M44 236Q28 224 24 208M46 222Q60 214 66 200", 3, "#8A5632") + odHal([[20, 200, 15], [34, 186, 17], [54, 180, 18], [70, 196, 15], [46, 202, 16], [58, 206, 12]], "#FFC2D4") + "<g".concat(OD_N, ">").concat([[18, 194], [32, 178], [52, 172], [70, 190], [44, 196], [60, 200], [28, 204], [58, 186]].map(([x, y], i) => cnCicek(x, y, 2.7, i % 2 ? "#fff" : "#FF9EB5", "#FFC94D")).join(""), "</g>") + [0, 1, 2].map((i) => '<path class="od-yap y'.concat(i, '" d="M').concat(20 + i * 24, ' 214q4-3 6 0-3 4-6 0Z" fill="#FF9EB5"').concat(OD_N, "/>")).join("") + odSaksi("#fff", "#ECE6F8")]
};
const odAlev = (x, y, k) => '<g class="od-alev" transform="translate('.concat(x, " ").concat(y, ") scale(").concat(k, ')">').concat(odP("M0 0C-20-4-20-22-9-34-9-26-5-24-3-26-7-38 1-46 5-52 4-42 18-34 17-18 16-5 9-1 0 0Z", "#FF8A3D", OD_N)).concat(odP("M1 0C-11-3-11-13-4-20-3-14 0-14 1-16 0-24 4-28 6-31 6-23 12-20 11-11 10-3 6 0 1 0Z", "#FFC94D", OD_N)).concat(odP("M2 0C-4-2-4-7 0-11 2-9 6-8 6-4 6-1 4 0 2 0Z", "#FFF3C4", OD_N), "</g>");
const OD_KOSE = {
  bos: ["Boş", 0, () => ""],
  minder: ["Minderler", 90, () => odGol(432, 313, 46) + odP("M394 296q0-7 8-7h60q8 0 8 7v9q0 7-8 7h-60q-8 0-8-7Z", "#7CC4FF") + odL("M400 300q6 3 12 0M452 300q6 3 12 0", 1.3) + odP("M400 280q0-7 8-7h48q8 0 8 7v6q0 7-8 7h-48q-8 0-8-7Z", "#FF9EB5") + odC(432, 283, 2.2, "#fff") + odL("M420 281q6 2 9 2M444 281q-6 2-9 2", 1.2)],
  puf: ["Puf koltuk", 260, () => odGol(432, 313, 46) + odP("M390 303q-5-24 15-42 11-14 27-14t27 14q20 18 15 42-2 10-14 10h-56q-12 0-14-10Z", "#7A5AE0") + odL("M432 247q-13 28-7 65M432 247q17 28 12 65", 1.3, "#5B45B8") + odP("M402 296q-1-17 11-27", "", ' stroke="#A890F2" stroke-width="3"') + odP("M425 247q7-7 14 0-7 5-14 0Z", "#5B45B8")],
  gitar: ["Gitar", 520, () => odGol(432, 313, 32) + odL("M418 312 432 268 446 312", 3) + '<g transform="rotate(10 432 280)">'.concat(odR(428.5, 186, 7, 72, "#6B4429", 1.5)).concat(odP("M426 174h12l1.500 14h-15Z", "#8A5632")).concat(odL("M424 178h-3M424 184h-3M440 178h3M440 184h3", 2.2)).concat(odP("M432 244c14 0 17 8 15 16-1 6 7 10 7 22 0 14-10 22-22 22s-22-8-22-22c0-12 8-16 7-22-2-8 1-16 15-16Z", "#F2A650")).concat(odC(432, 266, 7.4, "#5E3A22")).concat(odR(424, 286, 16, 4.4, "#6B4429", 1.5)).concat(odL("M430 190v98M432 190v98M434 190v98", 0.7, "#FFF6E5"), "</g>")],
  berjer: ["Berjer", 780, () => odGol(432, 313, 48) + odL("M402 304v8M462 304v8", 4.6) + odP("M402 292V238q0-20 30-20t30 20v54Z", "#F2B35E") + '<g fill="#C98232">'.concat([[420, 238], [444, 238], [432, 252], [420, 266], [444, 266]].map(([x, y]) => odC(x, y, 1.8, "#C98232", OD_N)).join(""), "</g>") + odR(406, 276, 52, 20, "#FFCB85", 7) + odR(388, 258, 17, 46, "#F2B35E", 8) + odR(459, 258, 17, 46, "#F2B35E", 8) + odR(402, 292, 60, 13, "#E09B44", 4) + odG(434, 268, odR(-14, -11, 28, 22, "#7A5AE0", 5) + cnBes(0, 0, 6, "#FFC94D", OD_N), "rotate(-8)")],
  teleskop: ["Teleskop", 1100, () => odGol(432, 313, 38) + odL("M432 252 408 312M432 252V310M432 252 456 312", 5) + odL("M432 252 408 312M432 252V310M432 252 456 312", 2.2, "#C98F58") + odC(432, 252, 6, "#3A3558") + '<g transform="translate(432 246) rotate(32)">'.concat(odR(-46, -9, 34, 18, "#A890F2", 3)).concat(odR(-52, -11.5, 9, 23, "#FFC94D", 3)).concat(odR(-14, -7.5, 34, 15, "#7A5AE0", 3)).concat(odR(18, -5, 14, 10, "#3A3558", 2)).concat(odL("M-38-5h18", 2, "#D9CCFF"), "</g>")],
  somine: ["Şömine", 1500, (o) => odGol(432, 313, 54) + odR(388, 212, 92, 101, "#D98A6B", 3) + "<g".concat(OD_N, ' fill="#C97456">').concat([[392, 220, 22], [418, 220, 22], [450, 220, 26], [390, 234, 12], [466, 234, 12], [390, 250, 12], [466, 250, 12], [390, 266, 12], [466, 266, 12], [390, 282, 12], [466, 282, 12], [390, 298, 12], [466, 298, 12]].map(([x, y, w]) => '<rect x="'.concat(x, '" y="').concat(y, '" width="').concat(w, '" height="9" rx="1.500"/>')).join(""), "</g>") + odP("M406 312V258q0-22 28-22t28 22v54Z", "#3B2433") + odR(382, 203, 104, 10, "#A56B40", 3) + odL("M414 308 452 300M416 300 454 308", 8.4) + odL("M414 308 452 300M416 300 454 308", 5, "#8A5632") + (o.ates ? odAlev(434, 304, 1) + odAlev(421, 306, 0.56) + odAlev(449, 306, 0.6) : odL("M424 292q3-4 0-8M440 290q3-4 0-8", 1.6, "#8A7490", ' opacity=".7"')) + odR(396, 188, 8, 15, "#FFF6E5", 2) + odP("M400 187c-3-3 0-5 0-8 0 3 3 5 0 8Z", "#FF9E3D", ' stroke-width="1"') + odR(448, 184, 24, 19, "#fff", 2) + odP("M451 199l6-8 4 5 3-3 5 6Z", "#7CCB86", OD_N)],
  atari: ["Oyun makinesi", 2300, () => odGol(432, 313, 42) + odP("M398 312V206q0-8 8-8h52q8 0 8 8V312Z", "#7A5AE0") + odR(403, 203, 58, 15, "#FFC94D", 3) + odY(432, 214, "SORU AVI", 9.4) + odR(404, 222, 56, 38, "#3A3558", 4) + odR(408, 226, 48, 30, "#141A46", 2) + "<g".concat(OD_N, ">").concat(odP("M420 232h2v2h2v-2h4v2h2v-2h2v4h2v5h-2v-2h-2v2h-2v-2h-4v2h-2v-2h-2v2h-2v-5h2Z", "#A7E8B4", ' class="od-suz"')).concat(odR(444, 249, 7, 3, "#FF9EB5", 1)).concat(odR(446.5, 246, 2, 3, "#FF9EB5")).concat(odR(446.8, 236, 1.4, 5, "#FFD36B"), "</g>") + odP("M396 268 402 262h60l6 6v10h-72Z", "#A890F2") + odL("M414 270v-9", 2.6) + odC(414, 259, 3.8, "#F2668B") + odC(440, 270, 3, "#FFC94D") + odC(450, 270, 3, "#8FD3FF") + odR(420, 288, 24, 14, "#5B45B8", 2) + odL("M429 292v6M435 292v6", 2, "#FFC94D")]
};
const OD_HALI = {
  bos: ["Boş", 0, () => ""],
  yuvarlak: ["Yuvarlak halı", 60, () => odE(240, 311, 130, 21, "#FF9EB5") + odE(240, 311, 106, 16, "#FFD0DC", ' stroke-width="1.200"') + odE(240, 311, 62, 8.6, "#FF9EB5", ' stroke-width="1.200"')],
  post: ["Post", 240, () => odP("M128 312q-8-8 4-11 2-9 16-6 8-7 20-3 10-6 22-1 14-5 26 0 12-5 24 0 14-5 26 0 12-5 22 1 14-4 20 3 14-3 18 6 14 1 8 10 8 8-6 11-6 8-20 5-10 6-22 2-12 5-24 1-14 5-26 0-14 5-26 0-12 5-24 0-14 4-24-2-14 3-20-5-14-2-14-11Z", "#FFFAF0") + odL("M168 306q6-3 10 0M214 316q6-3 10 0M262 304q6-3 10 0M306 314q6-3 10 0", 1.4, "#DCCFB8")],
  kilim: ["Kilim", 340, () => {
    let m = "";
    for (let i = 0; i < 7; i++) {
      const x = 148 + i * 30.6;
      m += odP("M".concat(x, " 302l12 9-12 9-12-9Z"), i % 2 ? "#FFC94D" : "#2F6FB0", ' stroke-width="1"') + odP("M".concat(x, " 306.500l6 4.500-6 4.500-6-4.500Z"), "#FFF6E5", OD_N);
    }
    return odL("M112 298l-6 0M108 305h-6M104 312h-6M100 319h-6M96 325h-6M368 298h6M372 305h6M376 312h6M380 319h6M384 325h6", 1.8, "#FFF6E5") + odP("M114 295H366L388 328H92Z", "#C8443C") + odP("M124 298.500H356L374 324H106Z", "", ' stroke="#FFF6E5" stroke-width="1.600"') + m;
  }],
  bulut: ["Bulut halı", 460, () => odP("M136 322q-24 0-20-12 4-9 22-8 6-11 28-9 16-9 40-5 22-6 42 1 26-5 42 5 24-2 28 8 22 0 22 11-2 10-24 9Z", "#fff") + odL("M170 308q12-5 22 1M236 304q14-6 26 1M296 312q10-4 18 0", 1.8, "#C9DDF6")],
  galaksi: ["Galaksi halı", 1300, (o) => '<defs><radialGradient id="'.concat(o.id, 'h"><stop offset="0" stop-color="#FFB0E0"/><stop offset=".4" stop-color="#7A4FD0"/><stop offset="1" stop-color="#1D1A52"/></radialGradient></defs>') + odE(240, 311, 130, 21, "url(#".concat(o.id, "h)")) + odL("M196 311q10-9 44-9t44 9-34 8-26-7 22-4", 2, "#FFD9F0", ' opacity=".75"') + "<g".concat(OD_N, ">").concat([[140, 308], [166, 320], [186, 299], [300, 299], [322, 318], [346, 309], [262, 325], [214, 326]].map(([x, y], i) => cnYildiz(x, y, i % 2 ? 3 : 4.4, "#FFF3C9", i % 3 ? "" : " od-isi")).join(""), "</g>")]
};
const odGz = (x, y, a, r) => '<g class="od-goz">'.concat(odC(x, y, r || 2.4, CN_INK, OD_N)).concat(odC(x + a, y, r || 2.4, CN_INK, OD_N)).concat(odC(x + 0.9, y - 0.9, 0.8, "#fff", OD_N)).concat(odC(x + a + 0.9, y - 0.9, 0.8, "#fff", OD_N), "</g>");
const odYn = (x, y, a) => odE(x, y, 2.6, 1.7, "#FF9EB5", OD_N + ' opacity=".8"') + odE(x + a, y, 2.6, 1.7, "#FF9EB5", OD_N + ' opacity=".8"');
const OD_DOST = {
  bos: ["Boş", 0, () => ""],
  kaplumbaga: ["Kaplumbağa", 400, () => odGol(126, 316, 30) + odE(108, 312, 6, 4.4, "#8FD48A") + odE(140, 312, 6, 4.4, "#8FD48A") + '<g class="od-suz m4">'.concat(odP("M146 306q2-16 14-15 10 2 8 12-3 10-20 8Z", "#A7E0A0")).concat(odGz(157, 298, 6, 1.7)).concat(odL("M157 304q3 2 6 0", 1.3), "</g>") + odP("M98 312q0-26 26-26t26 26Z", "#5FAE68") + odP("M124 292l9 6-3 10h-12l-3-10Z", "#8FD48A", ' stroke-width="1.200"') + odL("M115 298l-10 2M133 298l10 2M118 308l-4 4M130 308l4 4", 1.2) + odR(95, 309, 58, 5, "#F0D39A", 2.5)],
  kedi: ["Kedi", 600, () => odGol(126, 316, 26) + '<g class="od-kuy">'.concat(odL("M142 310q20 2 18-14-1-8-8-7", 8.4)).concat(odL("M142 310q20 2 18-14-1-8-8-7", 5.2, "#F7A64A"), "</g>") + odP("M108 315q-4-28 18-32 22 4 18 32Z", "#F7A64A") + odP("M118 315q-1-14 8-16 9 2 8 16Z", "#FFF0DC", OD_N) + odE(116, 314, 6, 3.6, "#FFF0DC") + odE(136, 314, 6, 3.6, "#FFF0DC") + odP("M108 276 107 256l12 7M144 276l1-20-12 7", "#F7A64A") + odP("M126 260q19 0 19 15t-19 15-19-15 19-15Z", "#F7A64A") + odL("M126 261v6M119 262v4M133 262v4", 1.8, "#D67F22") + odGz(118, 274, 16) + odP("M124 279.500h4l-2 2.400Z", "#F2668B", ' stroke-width="1"') + odL("M121 283.500q2.500 2.500 5 0 2.500 2.500 5 0", 1.3) + odYn(113, 280, 26) + odL("M107 278l-8-1.500M107 282l-7 2M145 278l8-1.500M145 282l7 2", 1)],
  kopek: ["Köpek yavrusu", 600, () => odGol(126, 316, 26) + '<g class="od-kuy hiz">'.concat(odL("M142 308q12-2 12-14", 8)).concat(odL("M142 308q12-2 12-14", 4.8, "#E9C394"), "</g>") + odP("M109 315q-4-26 17-30 21 4 17 30Z", "#E9C394") + odP("M119 315q0-14 7-15 7 1 7 15Z", "#FFF6E5", OD_N) + odE(116, 314, 6, 3.6, "#FFF6E5") + odE(136, 314, 6, 3.6, "#FFF6E5") + odP("M126 258q20 0 20 17t-20 16-20-16 20-17Z", "#E9C394") + odP("M126 266q8 0 9 10 0 12-9 12t-9-12q1-10 9-10Z", "#FFF6E5", OD_N) + odP("M109 262q-12 0-11 18 1 8 7 6 5-6 4-24ZM143 262q12 0 11 18-1 8-7 6-5-6-4-24Z", "#A9744A") + odGz(118, 273, 16) + odE(126, 279, 3.6, 2.6, CN_INK) + odL("M126 281.500v2.500M121.500 283.500q2.500 3 4.500.5 2 2.500 4.500-.5", 1.3) + odP("M124 286.500h4.500v3q-2.200 2.400-4.500 0Z", "#F2668B", ' stroke-width="1"')],
  kirpi: ["Kirpi", 850, () => odGol(126, 316, 28) + odP("M100 312l-7-4 7-5-7-6 8-3-4-8 9 0-1-9 9 4 3-9 7 7 7-7 3 9 9-4-1 9 9 0-4 8 5 6-6 12Z", "#8A5E44") + odL("M110 294l-4-5M118 286l-2-6M128 284l1-6M138 288l4-5M106 302l-5-1", 1.6, "#5E3A22") + odP("M122 315q-6-20 12-23 20 0 24 15 1 5-5 5-3 3-10 3Z", "#FFE2C2") + odGz(136, 301, 10, 2) + odC(158, 308, 2.8, CN_INK) + odL("M144 309q3 2 6 0", 1.2) + odYn(134, 307, 14) + odE(118, 314, 5, 2.8, "#FFE2C2") + odE(142, 315, 5, 2.8, "#FFE2C2")],
  baykus: ["Baykuş", 1200, () => odGol(126, 316, 22) + odP("M106 296q-2-36 20-36t20 36q0 19-20 19t-20-19Z", "#A9744A") + odP("M108 266l1-12 11 7M144 266l-1-12-11 7", "#A9744A") + odP("M114 300q0-16 12-16t12 16q0 12-12 12t-12-12Z", "#F6DDB6", OD_N) + odL("M119 294q2 2.500 4 0M125 294q2 2.500 4 0M122 300q2 2.500 4 0M128 300q2 2.500 4 0", 1.2, "#A9744A") + odC(117.5, 273, 8.6, "#FFF6E5") + odC(134.5, 273, 8.6, "#FFF6E5") + odGz(118, 273, 16, 3.4) + odP("M123 278h6l-3 5.500Z", "#FFA62E") + odP("M106 288q-7 8-2 20 5-3 5-12ZM146 288q7 8 2 20-5-3-5-12Z", "#8A5632") + odL("M119 315v2.500M122 315v2.500M130 315v2.500M133 315v2.500", 2, "#FFA62E") + odP("M108 259 126 251l18 8-18 8Z", "#3A3558") + odL("M144 259v9", 1.6, "#FFC94D") + odC(144, 269, 2, "#FFC94D")],
  penguen: ["Penguen", 1700, () => odGol(126, 316, 22) + odE(117, 315, 7, 3, "#FFA62E") + odE(135, 315, 7, 3, "#FFA62E") + odP("M107 290q-10 6-9 19 7-1 12-9ZM145 290q10 6 9 19-7-1-12-9Z", "#2E3358") + odP("M104 294q0-38 22-38t22 38q0 20-22 20t-22-20Z", "#3C4270") + odP("M111 296q-3-16 4-24 6-5 11 2 5-7 11-2 7 8 4 24-2 15-15 15t-15-15Z", "#fff", OD_N) + odGz(118.5, 275, 15) + odP("M122 280h8l-4 5Z", "#FFA62E") + odYn(114, 281, 24) + odP("M106 288q20 9 40 0v5q-20 9-40 0Z", "#F2668B") + odP("M134 293l3 13 7-2-2-13Z", "#F2668B")],
  robot: ["Çalışma robotu", 2600, () => odGol(126, 316, 24) + odL("M126 258v-9", 2.4) + '<g class="od-isi">'.concat(odC(126, 247, 3.6, "#F2668B"), "</g>") + odR(106, 258, 40, 28, "#CFC8E6", 8) + odR(111, 263, 30, 18, "#1D2350", 6) + '<g class="od-goz"'.concat(OD_N, ">").concat(odR(117, 268, 5, 7, "#8FF0D8", 2.4)).concat(odR(130, 268, 5, 7, "#8FF0D8", 2.4), "</g>") + odR(102, 266, 5, 11, "#8C7BD8", 2) + odR(145, 266, 5, 11, "#8C7BD8", 2) + odR(110, 288, 32, 20, "#EDE8FA", 6) + cnBes(126, 298, 5, "#FFC94D", OD_N) + odL("M110 294q-9 2-8 11M142 294q9 2 8 11", 6) + odL("M110 294q-9 2-8 11M142 294q9 2 8 11", 3, "#8C7BD8") + odR(112, 307, 11, 8, "#8C7BD8", 3) + odR(129, 307, 11, 8, "#8C7BD8", 3)]
};
const OD_BOLUM = {
  duvar: ["Duvar", OD_DUVAR, "30 20 130 96"],
  zemin: ["Zemin", OD_ZEMIN, "150 236 130 96"],
  manzara: ["Manzara", OD_MANZARA, "18 28 134 130"],
  masa: ["Masa", OD_MASA, "92 190 306 126"],
  lamba: ["Lamba", OD_LAMBA, "104 144 76 74"],
  ust: ["Masa üstü", OD_UST, "288 154 88 66"],
  raf: ["Raf", OD_RAF, "312 14 162 154"],
  sus: ["Duvar süsü", OD_SUS, "174 24 124 92"],
  isik: ["Tavan", OD_ISIK, "96 -14 284 74"],
  bitki: ["Bitki", OD_BITKI, "-14 162 116 146"],
  kose: ["Köşe", OD_KOSE, "378 170 108 150"],
  hali: ["Halı", OD_HALI, "84 282 312 54"],
  dost: ["Dost", OD_DOST, "86 242 86 80"]
};
const OD_KIRP = { "isik/fener": "118 -10 86 58", "isik/gezegen": "40 -6 116 60", "isik/neon": "178 -8 116 48", "isik/peri": "150 -4 100 52", "isik/flama": "150 -4 100 52", "isik/sarmasik": "108 -8 100 58" };
const OD_ILK = { duvar: "lavanta", zemin: "parke", manzara: "sehir", masa: "ahsap", lamba: "masa", ust: "bos", raf: "tek", sus: "takvim", isik: "bos", bitki: "filiz", kose: "bos", hali: "bos", dost: "bos" };
const odHas = (b, id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(OD_BOLUM[b][1], id);
const odEsya = (b, id) => OD_BOLUM[b][1][odHas(b, id) ? id : OD_ILK[b]];
const odSec = (S, b) => S && odHas(b, S[b]) ? S[b] : OD_ILK[b];
const OD_KOK = ' stroke="'.concat(CN_INK, '" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"');
function odPencere(o, m) {
  const c = o.id + "c";
  return '<defs><clipPath id="'.concat(c, '"><rect x="0" y="0" width="104" height="100" rx="3"/></clipPath></defs>') + odR(26, 34, 118, 114, "#fff", 6) + odG(33, 41, '<g clip-path="url(#'.concat(c, ')">').concat(m[2](o)).concat(o.yagmur ? odYagmur() : "", "</g>").concat(odR(0, 0, 104, 100, "none", 3))) + odL("M85 41V141M33 78H137", 6.4) + odL("M85 41.800V140.200M33.800 78H136.200", 3.4, "#fff") + odR(19, 145, 132, 9, "#fff", 3) + odL("M40 56l12-10M42 66l22-19", 2.2, "#fff", ' opacity=".55"');
}
function odSahne(S, o, mas) {
  o = Object.assign({ t: "gun", id: "od" + ++cnNo, saat: /* @__PURE__ */ new Date(), gun: 0, seri: 0.3, kitap: [] }, o);
  const e = (b) => OD_BOLUM[b][1][odSec(S, b)], L = e("lamba"), T = e("isik"), gun = o.t === "gun";
  o.ates = o.ates || !gun && odSec(S, "kose") === "somine";
  const isik = [[L[3][0], L[3][1], L[4], 1], ...o.ates && odSec(S, "kose") === "somine" ? [[434, 280, 150, 0.9]] : [], [85, 92, 96, 0.42], ...T[3] ? [[240, 6, 210, 0.5]] : []];
  const gece = gun ? "" : '<defs><radialGradient id="'.concat(o.id, 'k"><stop offset="0" stop-color="#000"/><stop offset=".45" stop-color="#000" stop-opacity=".62"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="').concat(o.id, 'l"><stop offset="0" stop-color="').concat(L[5], '" stop-opacity=".7"/><stop offset=".3" stop-color="').concat(L[5], '" stop-opacity=".28"/><stop offset="1" stop-color="').concat(L[5], '" stop-opacity="0"/></radialGradient><mask id="').concat(o.id, 'm" maskUnits="userSpaceOnUse" x="-1200" y="-1400" width="2880" height="3200"><rect x="-1200" y="-1400" width="2880" height="3200" fill="#fff"').concat(OD_N, "/>").concat(isik.map(([x, y, r, a]) => '<circle cx="'.concat(x, '" cy="').concat(y, '" r="').concat(r, '" fill="url(#').concat(o.id, 'k)" opacity="').concat(a, '"').concat(OD_N, "/>")).join(""), '</mask></defs><rect x="-1200" y="-1400" width="2880" height="3200" fill="').concat(o.t === "gece" ? "#130A5A" : "#6A1F6B", '" opacity="').concat(o.t === "gece" ? 0.58 : 0.24, '" mask="url(#').concat(o.id, 'm)"').concat(OD_N, '/><circle cx="').concat(L[3][0], '" cy="').concat(L[3][1], '" r="').concat(Math.round(L[4] * 0.62), '" fill="url(#').concat(o.id, 'l)"').concat(OD_N, ' class="od-isk"/>').concat(o.ates && odSec(S, "kose") === "somine" ? '<circle cx="434" cy="284" r="92" fill="url(#'.concat(o.id, 'l)"').concat(OD_N, ' class="od-alv"/>') : "").concat(T[3] ? T[3](o) : "");
  return "<g".concat(OD_KOK, ">").concat(e("duvar")[2](o)).concat(e("zemin")[2](o)).concat(odR(-1210, 224, 2900, 10, "#FFFDF8")).concat(odPencere(o, e("manzara"))).concat(e("sus")[2](o)).concat(e("raf")[2](o)).concat(T[2](o)).concat(e("hali")[2](o)).concat(e("kose")[2](o)).concat(mas ? '<g class="od-mas">'.concat(mas, "</g>") : "").concat(e("masa")[2](o)).concat(mas === "" ? "" : odDefter()).concat(L[2](o)).concat(e("ust")[2](o)).concat(e("bitki")[2](o), '<g class="od-dst">').concat(e("dost")[2](o), "</g>").concat(gece, "</g>");
}
function odKucuk(b, id, o) {
  const B = OD_BOLUM[b], x = B[1][id];
  o = Object.assign({ t: "gun", id: "od" + ++cnNo, saat: /* @__PURE__ */ new Date(), gun: 0, seri: 0.7, kitap: [] }, o);
  if (id === "bos") return '<svg class="od-kr" viewBox="0 0 40 40" aria-hidden="true"><path d="M12 12l16 16M28 12 12 28" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" opacity=".45"/></svg>';
  return '<svg class="od-kr'.concat(b === "duvar" || b === "zemin" ? " dolu" : "", '" viewBox="').concat(OD_KIRP[b + "/" + id] || B[2], '" aria-hidden="true"').concat(b === "duvar" || b === "zemin" ? ' preserveAspectRatio="xMidYMid slice"' : "", "><g").concat(OD_KOK, ">").concat(b === "manzara" ? odPencere(o, x) : x[2](o), "</g></svg>");
}
