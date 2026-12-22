/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const CN_INK = "#2A1D52";
let cnNo = 0;
const cnHex = (h) => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, n >> 8 & 255, n & 255];
};
const cnKar = (a, b, t) => {
  const x = cnHex(a), y = cnHex(b);
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
const cnAyna = (s) => '<g transform="matrix(-1 0 0 1 120 0)">'.concat(s, "</g>");
const cnKalin = (d, w, renk, ek) => "<g".concat(ek || "", '><path d="').concat(d, '" fill="none" stroke="').concat(CN_INK, '" stroke-width="').concat(w + 3.4, '" stroke-linecap="round"/><path d="').concat(d, '" fill="none" stroke="').concat(renk, '" stroke-width="').concat(w, '" stroke-linecap="round"/></g>');
const cnYildiz = (x, y, r, renk, cls) => '<path class="m-ns'.concat(cls || "", '" d="M').concat(x, " ").concat(y - r, "Q").concat(x + r * 0.16, " ").concat(y - r * 0.16, " ").concat(x + r, " ").concat(y, "Q").concat(x + r * 0.16, " ").concat(y + r * 0.16, " ").concat(x, " ").concat(y + r, "Q").concat(x - r * 0.16, " ").concat(y + r * 0.16, " ").concat(x - r, " ").concat(y, "Q").concat(x - r * 0.16, " ").concat(y - r * 0.16, " ").concat(x, " ").concat(y - r, 'Z" fill="').concat(renk, '"/>');
const cnBes = (x, y, r, renk, ek) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r;
    d += (i ? "L" : "M") + (x + Math.cos(a) * q).toFixed(1) + " " + (y + Math.sin(a) * q).toFixed(1);
  }
  return '<path d="'.concat(d, 'Z" fill="').concat(renk, '"').concat(ek || "", "/>");
};
const cnCicek = (x, y, r, renk, orta) => {
  let s = "";
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 0.4;
    s += '<circle cx="'.concat((x + Math.cos(a) * r).toFixed(1), '" cy="').concat((y + Math.sin(a) * r).toFixed(1), '" r="').concat((r * 0.72).toFixed(1), '" fill="').concat(renk, '" stroke-width="1.2"/>');
  }
  return s + '<circle class="m-ns" cx="'.concat(x, '" cy="').concat(y, '" r="').concat((r * 0.95).toFixed(1), '" fill="').concat(renk, '"/><circle class="m-ns" cx="').concat(x, '" cy="').concat(y, '" r="').concat((r * 0.55).toFixed(1), '" fill="').concat(orta || "#FFC94D", '"/>');
};
const CN_GOZLUK = {
  yuvarlak: (g) => '<g fill="none" stroke="'.concat(CN_INK, '" stroke-width="2.4"><circle cx="49" cy="56" r="9.6" fill="rgba(255,255,255,.62)"/><circle cx="71" cy="56" r="9.6" fill="rgba(255,255,255,.62)"/><path d="M58.5 55q1.5-1.4 3 0"/></g>').concat(g),
  kare: (g) => '<g fill="rgba(255,255,255,.62)" stroke="#C2385A" stroke-width="3"><rect x="39.5" y="47.5" width="18" height="16" rx="4.5"/><rect x="62.5" y="47.5" width="18" height="16" rx="4.5"/><path d="M57.5 54q2.5-1.6 5 0" fill="none"/></g>'.concat(g),
  kalp: (g) => '<g fill="rgba(255,214,230,.72)" stroke="#E0437F" stroke-width="2.7"><path d="M49 66.5C40 61 37.5 56 38.6 51.6c1.3-5 7.6-5.8 10.4-1 2.8-4.8 9.1-4 10.4 1C60.5 56 58 61 49 66.5Z"/><path d="M71 66.5C62 61 59.5 56 60.6 51.6c1.3-5 7.6-5.8 10.4-1 2.8-4.8 9.1-4 10.4 1C82.5 56 80 61 71 66.5Z"/></g>'.concat(g),
  yildiz: (g) => '<g stroke="#D98A00" stroke-width="2.4" stroke-linejoin="round">'.concat(cnBes(48.6, 56.8, 13, "#FFE9A8")).concat(cnBes(71.4, 56.8, 13, "#FFE9A8"), "</g>").concat(g),
  gunes: (g) => "".concat(g, '<g fill="#261C46" stroke="').concat(CN_INK, '" stroke-width="2"><path d="M38 49.5h20.5c.8 9-2.6 15-9.6 15S38 59 38 49.5Z"/><path d="M61.5 49.5H82c0 9.500-4 15-10.900 15s-10.400-6-9.600-15Z"/><path d="M57 50.500h6" stroke-width="3"/></g><path class="m-ns" d="M42 52.500l5-.2-3.800 6.800c-.9-1.900-1.300-4.200-1.200-6.600ZM65.500 52.500l5-.2-3.800 6.800c-.9-1.900-1.300-4.200-1.200-6.600Z" fill="#fff" opacity=".42"/>'),
  tek: (g) => '<circle cx="71" cy="56" r="10.200" fill="rgba(255,255,255,.62)" stroke="#D9A021" stroke-width="3"/><path d="M79 63q5 9 1 20" fill="none" stroke="#D9A021" stroke-width="1.800"/>'.concat(g),
  yok: (g) => g
};
function cnYuz(mood, o) {
  const I = CN_INK, k = o.goz || I, g = o.gozluk || "yuvarlak", b = g === "yok" ? 5.6 : 4.6;
  const gz = mood === "happy" ? '<path class="m-eye" d="M44 57q5-6 10 0M66 57q5-6 10 0" fill="none" stroke="'.concat(k, '" stroke-width="3" stroke-linecap="round"/>') : mood === "sleepy" ? '<path class="m-eye" d="M44 57h10M66 57h10" stroke="'.concat(k, '" stroke-width="3" stroke-linecap="round"/>') : '<g class="m-eye"><circle cx="49" cy="56" r="'.concat(b, '" fill="').concat(k, '" stroke="').concat(k, '"/><circle cx="71" cy="56" r="').concat(b, '" fill="').concat(k, '" stroke="').concat(k, '"/><circle class="m-ns" cx="50.7" cy="54.2" r="').concat(b === 4.6 ? 1.6 : 2, '" fill="#fff"/><circle class="m-ns" cx="72.7" cy="54.2" r="').concat(b === 4.6 ? 1.6 : 2, '" fill="#fff"/></g>');
  const cz = (d, w) => '<path d="'.concat(d, '" fill="none" stroke="').concat(I, '" stroke-width="').concat(w || 2.7, '" stroke-linecap="round"/>');
  const agiz = {
    gul: () => mood === "sleepy" ? '<ellipse cx="60" cy="72" rx="3.4" ry="2.6" fill="'.concat(I, '"/>') : mood === "think" ? cz("M54.5 72.5q5.500-2.500 11 1") : cz("M52 70q8 7.500 16 0", 2.9),
    genis: () => mood === "sleepy" ? '<ellipse cx="60" cy="72" rx="3.4" ry="2.6" fill="'.concat(I, '"/>') : mood === "think" ? cz("M53 72.500q7-3 14 .5") : cz("M47 69q13 9.500 26 0", 2.9),
    burun: () => "".concat(mood === "happy" ? '<path d="M54.500 70q5.500 3 11 0-1 8-5.500 8t-5.500-8Z" fill="#C2385A" stroke-width="1.500"/>' : "").concat(mood === "think" ? cz("M55 73q5-2.500 10 .5", 2.4) : mood === "sleepy" ? '<ellipse cx="60" cy="73" rx="2.800" ry="2.200" fill="'.concat(I, '"/>') : cz("M53.500 70q3.250 3.800 6.500 0 3.250 3.800 6.500 0", 2.4), '<path d="M56.200 64.400q3.800-1.900 7.600 0 .5 3.200-3.800 5-4.300-1.800-3.800-5Z" fill="').concat(o.burun || "#F0719A", '" stroke-width="1.300"/>'),
    gaga: () => mood === "happy" ? '<path d="M54 67.500q6 3 12 0-1 9-6 10-5-1-6-10Z" fill="#C2385A" stroke-width="1.500"/><path d="M52.500 66.500q7.500-6 15 0-3 5-7.500 5.200-4.500-.2-7.500-5.200Z" fill="'.concat(o.burun || "#FFA62E", '" stroke-width="1.500"/>') : '<path d="M53 66q7-5.500 14 0-1.800 7.500-7 10-5.200-2.500-7-10Z" fill="'.concat(o.burun || "#FFA62E", '" stroke-width="1.500"/>')
  }[o.agiz || "gul"]();
  const yn = o.yanak || "#FF9EC0";
  return '<ellipse class="m-ns" cx="39.500" cy="66.500" rx="4.600" ry="3.200" fill="'.concat(yn, '" opacity=".7"/><ellipse class="m-ns" cx="80.500" cy="66.500" rx="4.600" ry="3.200" fill="').concat(yn, '" opacity=".7"/>').concat(agiz).concat(CN_GOZLUK[g](gz));
}
const CN_RENK = [
  { id: "mor", ad: "Menekşe", lv: 1, k: "#B9A2FF", l: "#FFC94D", g: "#8C6CF0", h: "#6A4BD6", t: "#5B3FC0", b: "#C9B8FF", y: "#FF8FB8" },
  { id: "gok", ad: "Gökyüzü", lv: 3, k: "#8FD0FF", l: "#FFE08A", g: "#4E9BE8", h: "#2F74C4", t: "#2563AE", b: "#BFE3FF", y: "#FF9FB6" },
  { id: "pembe", ad: "Pamuk şeker", lv: 5, k: "#FFB0CF", l: "#FFD98A", g: "#F06A9E", h: "#C94780", t: "#B03A70", b: "#FFD3E4", y: "#FFFFFF" },
  { id: "yaprak", ad: "Yaprak", lv: 8, k: "#A8E08F", l: "#FFE07A", g: "#5DB35A", h: "#3E8B43", t: "#34763A", b: "#D3F2C4", y: "#FF9AA8" },
  { id: "gunbatimi", ad: "Gün batımı", lv: 12, k: "#FFB37A", l: "#FF7F8E", g: "#F0803C", h: "#C95F22", t: "#B0501A", b: "#FFDDB8", y: "#FFF1C9" },
  { id: "kiraz", ad: "Kiraz", lv: 16, k: "#FF8A8A", l: "#FFC2A1", g: "#DE4A55", h: "#AE2F40", t: "#962839", b: "#FFC6C6", y: "#FFE9A8" },
  { id: "deniz", ad: "Deniz", lv: 20, k: "#7FE0D2", l: "#B9A2FF", g: "#2FA79C", h: "#1F7F78", t: "#1B6C66", b: "#C2F3EC", y: "#FFC94D" },
  { id: "gece", ad: "Gece", lv: 26, k: "#6C74C9", l: "#A6B1FF", g: "#4A51AE", h: "#2F357F", t: "#262B6E", b: "#8E97E6", y: "#FFE27A" },
  { id: "findik", ad: "Fındık", lv: 32, k: "#D9B48A", l: "#F1DDB8", g: "#A9784A", h: "#7D5733", t: "#664526", b: "#E8CFA6", y: "#FFFFFF" },
  { id: "kar", ad: "Kar", lv: 38, k: "#EEF3FF", l: "#CFE0FF", g: "#AFC1EC", h: "#8398CC", t: "#6B80B5", b: "#FFFFFF", y: "#FF9EC0" },
  { id: "gokkusagi", ad: "Gökkuşağı", lv: 45, k: "#FF9EB5", l: "#8FD0FF", g: "#8C6CF0", h: "#6A4BD6", t: "#5B3FC0", b: "#FFE08A", y: "#FFFFFF", gr: ["#FF8FA8", "#FFC46B", "#FFF08A", "#9BE29A", "#8FC8FF", "#C3A5FF"] },
  { id: "altin", ad: "Altın", lv: 60, k: "#FFE08A", l: "#FFC02E", g: "#EDAF2A", h: "#BF8416", t: "#9C6A0E", b: "#FFF1C4", y: "#FFFFFF" },
  { id: "nebula", ad: "Nebula", lv: 85, k: "#7A4FD6", l: "#E05FB4", g: "#5A36B8", h: "#3A2085", t: "#2E1970", b: "#C79BFF", y: "#FFE27A", gr: ["#3B2A8C", "#7A4FD6", "#D65FC0", "#FF9FA8"] }
];
const CN_TUR = {
  kelebek: { ad: "Kebelek", tur: "Kelebek", lv: 1, r: CN_RENK },
  kedi: { ad: "Pamuk", tur: "Kedi", lv: 1, r: [{ id: "k1", ad: "Sarman", a: "#F9AE6B", b: "#FFEBD6", c: "#DE8138", e: "#FF9EB5" }, { id: "k2", ad: "Gri", a: "#AEB4CB", b: "#F0F2F9", c: "#7F86A3", e: "#FFAFC2" }, { id: "k3", ad: "Kara", a: "#6A6388", b: "#B4AECF", c: "#453F60", e: "#FF9EB5" }, { id: "k4", ad: "Beyaz", a: "#FFFBF6", b: "#FFEDE6", c: "#E3D3C6", e: "#FFB3C4" }] },
  baykus: { ad: "Bilge", tur: "Baykuş", lv: 1, r: [{ id: "b1", ad: "Orman", a: "#C2925F", b: "#FAE8CC", c: "#8F6238", e: "#FFA62E" }, { id: "b2", ad: "Menekşe", a: "#A995EE", b: "#EFE8FF", c: "#7359CC", e: "#FFB648" }, { id: "b3", ad: "Kar", a: "#EAF0FC", b: "#FFFFFF", c: "#B4C1E0", e: "#FFA62E" }, { id: "b4", ad: "Gece", a: "#6B78AF", b: "#D7DFF8", c: "#465083", e: "#FFC94D" }] },
  tavsan: { ad: "Pofuduk", tur: "Tavşan", lv: 1, r: [{ id: "t1", ad: "Kar", a: "#FFFDFC", b: "#FFEFF4", c: "#F5C3D3", e: "#FF9EBB" }, { id: "t2", ad: "Fındık", a: "#D6AC83", b: "#FAECDA", c: "#B08257", e: "#F7A8B8" }, { id: "t3", ad: "Gri", a: "#B9BED2", b: "#F2F4FA", c: "#8A90AB", e: "#FFB3C4" }, { id: "t4", ad: "Şeker", a: "#FFC9DC", b: "#FFF0F6", c: "#EF92B5", e: "#FF7FA8" }] },
  penguen: { ad: "Paytak", tur: "Penguen", lv: 1, r: [{ id: "p1", ad: "Lacivert", a: "#4C5B95", b: "#FFFFFF", c: "#36427A", e: "#FFA62E" }, { id: "p2", ad: "Buz", a: "#8CC9F0", b: "#FFFFFF", c: "#5AA3D6", e: "#FFB648" }, { id: "p3", ad: "Vişne", a: "#B0436B", b: "#FFF5F8", c: "#8A2F52", e: "#FFB648" }, { id: "p4", ad: "Kömür", a: "#504A6B", b: "#FBFAFF", c: "#38334F", e: "#FFA62E" }] },
  tilki: { ad: "Kızıl", tur: "Tilki", lv: 1, r: [{ id: "f1", ad: "Kızıl", a: "#F58E48", b: "#FFF6EC", c: "#6B4030", e: "#FFB79A" }, { id: "f2", ad: "Kutup", a: "#EEF4FF", b: "#FFFFFF", c: "#9DB2DA", e: "#FFC2D1" }, { id: "f3", ad: "Gümüş", a: "#9BA3BC", b: "#F5F6FB", c: "#4B5270", e: "#FFB3C4" }, { id: "f4", ad: "Alaca", a: "#8E74D8", b: "#F4EEFF", c: "#4A3590", e: "#FFA9C6" }] },
  panda: { ad: "Bambu", tur: "Panda", lv: 1, r: [{ id: "n1", ad: "Klasik", a: "#FFFDFB", b: "#FFFFFF", c: "#4A4463", e: "#FFB3C4" }, { id: "n2", ad: "Kızıl", a: "#F2A06A", b: "#FFF3E6", c: "#8A4A30", e: "#FFC59E" }, { id: "n3", ad: "Mavi", a: "#F1F8FF", b: "#FFFFFF", c: "#4F74BA", e: "#FFB3C4" }, { id: "n4", ad: "Karamel", a: "#FFF6E8", b: "#FFFFFF", c: "#A87545", e: "#FFBFA0" }] },
  kirpi: { ad: "Kestane", tur: "Kirpi", lv: 5, r: [{ id: "h1", ad: "Kestane", a: "#FCE3C6", b: "#FFF4E6", c: "#9A6B48", e: "#5B3A2A" }, { id: "h2", ad: "Gümüş", a: "#EEF0F8", b: "#FFFFFF", c: "#8087A6", e: "#4B5270" }, { id: "h3", ad: "Böğürtlen", a: "#F3E3FF", b: "#FBF5FF", c: "#7A5AC0", e: "#4A3590" }, { id: "h4", ad: "Bal", a: "#FFF0CC", b: "#FFF9EA", c: "#E0A038", e: "#7D5733" }] },
  aksolotl: { ad: "Akso", tur: "Aksolotl", lv: 10, r: [{ id: "x1", ad: "Pembe", a: "#FFC9DB", b: "#FFEAF1", c: "#F0719A", e: "#E0437F" }, { id: "x2", ad: "Limon", a: "#FFE9A6", b: "#FFF8E0", c: "#F2A33C", e: "#DE7F1C" }, { id: "x3", ad: "Mavi", a: "#C4E5FF", b: "#EEF8FF", c: "#5A9BE0", e: "#2F74C4" }, { id: "x4", ad: "Yaban", a: "#958DBA", b: "#D9D3EE", c: "#C48AE0", e: "#8A4FB0" }] },
  kaplumbaga: { ad: "Tosbik", tur: "Kaplumbağa", lv: 15, r: [{ id: "g1", ad: "Bahçe", a: "#A6DB92", b: "#F5F0C8", c: "#9A6B48", e: "#C99A66" }, { id: "g2", ad: "Deniz", a: "#8EDCD0", b: "#EFFBF4", c: "#3F7FB0", e: "#79B4DE" }, { id: "g3", ad: "Çöl", a: "#F0D08C", b: "#FFF6DE", c: "#C0703C", e: "#E8A06A" }, { id: "g4", ad: "Orkide", a: "#D7B8F5", b: "#F8F0FF", c: "#8A4FB0", e: "#B987DC" }] },
  kaktus: { ad: "Filiz", tur: "Kaktüs", lv: 20, r: [{ id: "c1", ad: "Toprak saksı", a: "#8FD08A", b: "#E8F7DD", c: "#4F9A58", e: "#DE8455" }, { id: "c2", ad: "Mavi saksı", a: "#8FD08A", b: "#E8F7DD", c: "#4F9A58", e: "#6FA8E8" }, { id: "c3", ad: "Mor saksı", a: "#7FCFB0", b: "#DFF6EC", c: "#3F947A", e: "#A98BEA" }, { id: "c4", ad: "Altın saksı", a: "#A9D26E", b: "#F0F8D8", c: "#6B9638", e: "#F2BC3C" }] },
  ejderha: { ad: "Kıvılcım", tur: "Ejderha", lv: 31, r: [{ id: "d1", ad: "Orman", a: "#8FD9A6", b: "#FBF6CF", c: "#4FA672", e: "#FFB648" }, { id: "d2", ad: "Ateş", a: "#FF9A7A", b: "#FFEFD0", c: "#D6503C", e: "#FFC94D" }, { id: "d3", ad: "Buz", a: "#A3D8FF", b: "#F1FAFF", c: "#4F92D6", e: "#C9B8FF" }, { id: "d4", ad: "Gölge", a: "#9384D8", b: "#EDE7FF", c: "#5A45A8", e: "#FF9EC0" }] }
};
const CN_RLV = [1, 4, 10, 18];
Object.values(CN_TUR).forEach((t) => t.r.forEach((r, i) => {
  if (!r.lv) r.lv = Math.max(t.lv, CN_RLV[i]);
}));
const cnKlasik = (K) => '<path d="M56 62C49 32 27 10 11 14-3 18 0 45 13 57c10 9 27 13 43 10Z" fill="'.concat(K.kf, '"/><path d="M57 68C41 63 20 67 14 80c-6 14 6 28 19 24 13-4 22-19 26-31Z" fill="').concat(K.lf, '"/>\n  <path d="M50 56C44 38 29 23 17 24 8 26 10 43 19 50c8 6 20 8 31 6Z" class="m-ns" fill="#fff" opacity=".32"/><circle class="m-ns" cx="21" cy="33" r="5.500" fill="').concat(K.y, '"/><circle class="m-ns" cx="33" cy="45" r="3.600" fill="#fff" opacity=".85"/><circle class="m-ns" cx="27" cy="87" r="5" fill="#fff" opacity=".7"/>');
function cnYuzey(kok, uc, renk, w) {
  let s = '<path d="M'.concat(kok, "L").concat(uc.join("L"), 'Z" fill="').concat(renk, '" stroke-width="2.200"/>');
  const m = CN_INK;
  uc.slice(0, -1).forEach((u, i) => {
    const f = [0.62, 0.08, 0.42, 0, 0.5, 0.16][i % 6];
    s += '<path class="m-ns" d="M'.concat(kok, "L").concat(u, "L").concat(uc[i + 1], 'Z" fill="#fff" opacity="').concat(f, '"/>');
  });
  return s + '<path d="M'.concat(uc.slice(1, -1).map((u) => "".concat(u, "L").concat(kok)).join("M"), '" fill="none" stroke="').concat(m, '" stroke-width=".7" opacity=".35"/>') + (w || "");
}
const CN_KANAT = {
  klasik: { ad: "Klasik", lv: 1, f: cnKlasik },
  yuvarlak: { ad: "Yonca", lv: 24, f: (K) => '<path d="M56 64C52 44 44 20 26 16 6 12-2 36 8 50c9 12 30 18 48 14Z" fill="'.concat(K.kf, '"/><path d="M57 68C44 62 22 64 14 76c-7 12 2 28 17 28 14 0 24-18 26-36Z" fill="').concat(K.lf, '"/><path class="m-ns" d="M48 56C44 40 36 28 26 27c-12-1-14 14-8 20 7 7 18 10 30 9Z" fill="#fff" opacity=".28"/><path class="m-ns" d="M27 33c4-6 13 0 5 8l-5 4-5-4c-8-8 1-14 5-8Z" fill="').concat(K.y, '"/><path class="m-ns" d="M28 80c3-4 9 0 4 6l-4 3-4-3c-5-6 1-10 4-6Z" fill="#fff" opacity=".75"/>') },
  yaprak: { ad: "Yaprak", lv: 35, f: (K) => '<path d="M56 63C50 38 32 16 7 9c-7 24 6 50 49 54Z" fill="'.concat(K.kf, '"/><path d="M57 68C40 62 18 72 8 94c20 10 43 2 49-26Z" fill="').concat(K.lf, '"/><g fill="none" stroke="').concat(CN_INK, '" stroke-width="1.300" opacity=".4"><path d="M54 61C40 46 24 26 9 11M40 45L38 28M40 45L20 42M29 32L28 20M29 32L13 29"/><path d="M55 69C40 78 24 88 10 93M41 76L36 70M41 76L44 88M27 84L23 78M27 84L28 95"/></g>') },
  kuyruklu: { ad: "Kırlangıç kuyruğu", lv: 40, f: (K) => '<path d="M56 62C50 30 26 6 6 9c-9 14 0 40 14 49 11 6 24 8 36 4Z" fill="'.concat(K.kf, '"/><path d="M57 68C40 61 17 65 13 79c-3 12 5 18 8 25 2 6-3 12 2 17 7 0 9-9 11-17 12-7 19-22 23-36Z" fill="').concat(K.lf, '"/><path class="m-ns" d="M49 55C44 35 28 18 14 17c-5 10 1 27 11 33 8 5 16 6 24 5Z" fill="#fff" opacity=".28"/><g class="m-ns" fill="').concat(K.y, '"><circle cx="15" cy="24" r="3.400"/><circle cx="13" cy="35" r="3"/><circle cx="17" cy="45" r="2.600"/></g><circle class="m-ns" cx="26" cy="84" r="4.600" fill="#fff" opacity=".7"/>') },
  yusufcuk: { ad: "Yusufçuk", lv: 47, f: (K) => '<g fill-opacity=".78"><path d="M57 60C44 46 20 24 6 25c-7 2-4 12 4 18 14 9 32 16 47 17Z" fill="'.concat(K.kf, '"/><path d="M57 66C38 60 14 58 4 67c-4 6 2 13 13 13 15 0 30-7 40-14Z" fill="').concat(K.lf, '"/></g><g fill="none" stroke="').concat(CN_INK, '" stroke-width="1" opacity=".38"><path d="M56 60C40 50 22 36 9 30M44 50l2-6M34 43l1-7M24 36l0-6M55 66C40 66 20 68 7 72M42 66l-1-5M30 67l-1-6M19 69l-2-5"/></g>') },
  melek: { ad: "Tüy", lv: 55, f: () => '<path d="M57 66C52 44 34 22 12 18 4 17 2 24 8 29c-7 0-8 8-1 12-6 2-5 9 2 12-4 4-1 10 6 11-2 5 3 9 10 8 0 5 7 7 13 3 8-1 15-4 19-9Z" fill="#FFFFFF"/><path d="M8 29c8 6 17 10 27 13M7 41c9 5 19 8 30 9M9 53c9 3 19 4 30 3M15 64c8 0 17-2 26-5M25 72c6-2 13-5 19-10" fill="none" stroke="#9FB0D8" stroke-width="1.800"/>' },
  yarasa: { ad: "Yarasa", lv: 62, f: (K) => '<path d="M57 64C52 48 40 30 22 22c-3-4-3-8-1-12C10 18 2 40 3 66c4-6 10-7 14-3 1 6 3 9 4 14 4-6 10-7 14-3 2-4 6-6 10-5 3-3 8-5 12-5Z" fill="'.concat(K.h, '"/><path d="M22 22C16 38 15 50 17 63M22 22C28 40 34 56 35 74M22 22C36 36 46 52 45 69" fill="none" stroke="').concat(CN_INK, '" stroke-width="1.500" opacity=".5"/>') },
  kristal: { ad: "Kristal", lv: 51, f: (K) => cnYuzey("56 63", ["45 38", "30 17", "11 9", "3 26", "7 46", "22 60", "45 67"], K.kf) + cnYuzey("57 68", ["36 66", "17 72", "7 88", "16 104", "32 106", "48 90"], K.lf) + '<path class="m-ns" d="M14 15l10 9-13 2Z" fill="#fff" opacity=".7"/>' },
  efsane: { ad: "Efsane", lv: 76, f: (K) => '<path d="M56 62C50 26 30-2 2 2-6 16-3 28 1 34-5 44 2 56 14 60c12 5 29 6 42 2Z" fill="'.concat(K.kf, '" stroke="#C98A12" stroke-width="2.600"/><path d="M57 68C38 60 14 64 9 80c-3 10 3 16 5 22 1 8-6 12-3 20 11 1 15-10 18-18 14-6 23-20 28-36Z" fill="').concat(K.lf, '" stroke="#C98A12" stroke-width="2.600"/><path class="m-ns" d="M49 54C44 30 28 11 11 11c-6 9 0 24 8 32 9 8 20 11 30 11Z" fill="#fff" opacity=".2"/><g fill="none" stroke="#FFE08A" stroke-width="1.500" opacity=".9"><path d="M54 60C42 44 26 24 8 9M42 43C30 40 16 36 5 33M55 70C42 74 24 80 14 100"/></g>').concat(cnYildiz(18, 22, 5, "#FFF6D6", " m-isik")).concat(cnYildiz(12, 47, 3.6, "#FFF6D6", " m-isik i2")).concat(cnYildiz(30, 34, 3, "#fff", " m-isik i3")).concat(cnYildiz(24, 80, 4.2, "#FFF6D6", " m-isik i2")) }
};
const CN_BAS = {
  filiz: { ad: "Filiz", lv: 2, s: '<path d="M0 6C0-2-1-8 1-14" fill="none" stroke="#3E8B43" stroke-width="3.200" stroke-linecap="round"/><path d="M1-12C-4-22-15-22-19-17-14-10-5-8 1-12ZM1-13C4-24 14-27 21-22 17-14 8-10 1-13Z" fill="#8FD08A"/>' },
  fiyonk: { ad: "Fiyonk", lv: 3, s: '<g transform="translate(13 5) rotate(22)"><path d="M0 0C-7-10-17-11-18-6c-1 6 0 11 2 13 5 2 12-1 16-7ZM0 0C7-10 17-11 18-6c1 6 0 11-2 13-5 2-12-1-16-7Z" fill="#FF7FA8"/><rect x="-4.500" y="-5" width="9" height="10.500" rx="3.500" fill="#E0437F"/></g>' },
  bere: { ad: "Bere", lv: 6, s: '<path d="M-23 9C-24-12-13-20 0-20S24-12 23 9Z" fill="#E4572E"/><path class="m-ns" d="M-12-15q-6 8-6 22h7q-1-14 5-23ZM12-15q6 8 6 22h-7q1-14-5-23Z" fill="#fff" opacity=".22"/><rect x="-26" y="4" width="52" height="10.500" rx="4.500" fill="#FFF1DE"/><circle cx="0" cy="-22" r="6.500" fill="#FFF1DE"/>' },
  parti: { ad: "Parti şapkası", lv: 9, s: '<path d="M-15 7L0-31 15 7Q0 13-15 7Z" fill="#6FB7FF"/><path class="m-ns" d="M-10.500-4L-7-13 9-9 12-1ZM-14.500 6L-13 2 14 6 14.500 7Q0 12.500-14.500 6Z" fill="#FFE08A"/><circle cx="0" cy="-32" r="5.500" fill="#FF7FA8"/>' },
  cicek: { ad: "Çiçek tacı", lv: 11, s: '<path d="M-25 13Q0-14 25 13" fill="none" stroke="#5DB35A" stroke-width="4"/>'.concat(cnCicek(-21, 7, 4.6, "#FFB0CF")).concat(cnCicek(-11, -1, 5, "#FFF3B8", "#F0803C")).concat(cnCicek(1, -4, 5.6, "#FF8A8A")).concat(cnCicek(13, 0, 5, "#C9B8FF")).concat(cnCicek(22, 8, 4.6, "#FFFFFF")) },
  kulaklik: { ad: "Kulaklık", lv: 14, s: "".concat(cnKalin("M-29 25C-31-15 31-15 29 25", 5, "#4A4463"), '<rect x="-37" y="16" width="13" height="22" rx="6" fill="#FF7FA8"/><rect x="24" y="16" width="13" height="22" rx="6" fill="#FF7FA8"/>') },
  kep: { ad: "Mezuniyet kepi", lv: 17, s: '<path d="M-19 9V-4H19V9Q0 16-19 9Z" fill="#3A3970"/><path d="M0-22L33-9 0 4-33-9Z" fill="#4E4D92"/><path d="M0-9L24-4V9" fill="none" stroke="#FFC93C" stroke-width="2.400"/><path d="M21 8h6l1.500 9h-9Z" fill="#FFC93C"/><circle cx="0" cy="-9" r="2.200" fill="#FFC93C"/>' },
  sef: { ad: "Şef şapkası", lv: 21, s: '<path d="M-18 8V-4C-31-5-30-24-15-23-11-35 11-35 15-23 30-24 31-5 18-4V8Q0 14-18 8Z" fill="#FFFFFF"/><path d="M-9-3v-8M0-3v-10M9-3v-8" fill="none" stroke="#B9B3D0" stroke-width="2"/>' },
  kovboy: { ad: "Kovboy şapkası", lv: 25, s: '<path d="M-16 5C-18-17-11-23-5-18-1-15 1-15 5-18 11-23 18-17 16 5Z" fill="#C98A52"/><path d="M-16 1Q0 7 16 1V5Q0 11-16 5Z" fill="#7D4F2A"/><path d="M-35-1C-26 7-13 5 0 5S26 7 35-1C32 13 13 13 0 13S-32 13-35-1Z" fill="#C98A52"/>' },
  korsan: { ad: "Korsan şapkası", lv: 29, s: '<path d="M-31 8C-24-2-22-26 0-26S24-2 31 8C16 0-16 0-31 8Z" fill="#3B3458"/><path d="M-31 8C-16 0 16 0 31 8" fill="none" stroke="#FFC93C" stroke-width="3"/>'.concat(cnBes(0, -11, 7, "#FFFFFF", ' stroke-width="1"')) },
  buyucu: { ad: "Büyücü şapkası", lv: 34, s: '<path d="M-16 6C-10-14-8-30 14-40 9-27 14-12 16 6Z" fill="#5B49C8"/><ellipse cx="0" cy="7" rx="31" ry="7" fill="#6F5CE0"/><path d="M-15 1Q0 7 15 1L16 6Q0 12-16 6Z" fill="#FFC93C"/>'.concat(cnBes(2, -12, 4.2, "#FFE27A", ' stroke-width="1"')).concat(cnBes(8, -26, 2.8, "#FFE27A", ' stroke-width=".8"')) },
  astronot: { ad: "Astronot kaskı", lv: 43, on: 1, s: '<circle cx="0" cy="27" r="37" fill="rgba(186,222,255,.12)" stroke="'.concat(CN_INK, '" stroke-width="8"/><circle cx="0" cy="27" r="37" fill="none" stroke="#F1F4FC" stroke-width="4.800"/><path class="m-ns" d="M-24 9C-20-1-12-6-3-7c-8 4-14 10-17 19-1 3-5 0-4-3Z" fill="#fff" opacity=".85"/><rect x="33" y="19" width="8" height="16" rx="3.500" fill="#FF8A5C"/><rect x="-41" y="19" width="8" height="16" rx="3.500" fill="#FF8A5C"/>') },
  tac: { ad: "Taç", lv: 50, s: '<path d="M-19 9L-23-13-11-4 0-20 11-4 23-13 19 9Q0 14-19 9Z" fill="#FFC93C"/><path class="m-ns" d="M-17 4Q0 9 17 4L16.500 7.500Q0 12-16.500 7.500Z" fill="#E79A12" opacity=".55"/><circle cx="0" cy="-20" r="3" fill="#FF7FA8"/><circle cx="-23" cy="-13" r="2.600" fill="#6FB7FF"/><circle cx="23" cy="-13" r="2.600" fill="#6FB7FF"/><circle cx="0" cy="1" r="3" fill="#E0437F"/>' },
  hale: { ad: "Hale", lv: 58, s: '<ellipse class="m-ns" cx="0" cy="-13" rx="25" ry="10" fill="#FFF0B0" opacity=".45"/><ellipse cx="0" cy="-13" rx="19" ry="6" fill="none" stroke="'.concat(CN_INK, '" stroke-width="6.600"/><ellipse cx="0" cy="-13" rx="19" ry="6" fill="none" stroke="#FFD75E" stroke-width="3.800"/>') },
  defne: { ad: "Defne tacı", lv: 70, s: '<g fill="#F2BC3C" stroke-width="1.400"><path d="M-27 21c-7-3-8-10-5-14 6 2 8 8 5 14ZM-25 13c-5-6-3-13 2-15 4 5 4 12-2 15ZM-19 6c-3-7 1-13 7-13 2 6-1 12-7 13ZM-11 1c0-7 5-11 10-9 0 6-4 11-10 9ZM27 21c7-3 8-10 5-14-6 2-8 8-5 14ZM25 13c5-6 3-13-2-15-4 5-4 12 2 15ZM19 6c3-7-1-13-7-13-2 6 1 12 7 13ZM11 1c0-7-5-11-10-9 0 6 4 11 10 9Z"/></g>' },
  gunestaci: { ad: "Güneş tacı", lv: 90, s: '<g fill="#FFB52E"><path d="M-27 13l-15-4 14-5ZM-22 3l-12-12 17 4ZM-13-4l-5-18 13 13ZM0-7l-5-22L5-29ZM13-4L18-22 5-9ZM22 3L34-9 17-5ZM27 13l15-4-14-5Z" stroke-linejoin="round"/></g><path d="M-27 15Q0-17 27 15" fill="none" stroke="'.concat(CN_INK, '" stroke-width="8"/><path d="M-27 15Q0-17 27 15" fill="none" stroke="#FFD75E" stroke-width="4.800"/><circle cx="0" cy="-1" r="4" fill="#FF7F50"/>') }
};
const CN_BOYUN = {
  papyon: { ad: "Papyon", lv: 4, s: '<path d="M0 1L-15-7q-3 8 0 16ZM0 1L15-7q3 8 0 16Z" fill="#E4572E"/><circle cx="0" cy="1" r="4" fill="#C23F1C"/>' },
  atki: { ad: "Atkı", lv: 7, s: '<path d="M6 3L17 1l3 25-12 1Z" fill="#6FB7FF"/><path class="m-ns" d="M8 12l10.500-1 .6 5-10.400 1Z" fill="#fff" opacity=".7"/><path d="M-20-6Q0 5 20-6 23 1 20 5 0 15-20 5-23 1-20-6Z" fill="#8FC8FF"/><path class="m-ns" d="M-12-2.500l2 10-5-1.500-2-10ZM12-2.500l-2 10 5-1.500 2-10Z" fill="#fff" opacity=".7"/>' },
  can: { ad: "Çanlı tasma", lv: 13, s: '<path d="M-19-5Q0 6 19-5L20 0Q0 12-20 0Z" fill="#DE4A55"/><circle cx="0" cy="8" r="6" fill="#FFC93C"/><path d="M-5.600 7.500h11.200M0 9v4" stroke="'.concat(CN_INK, '" stroke-width="1.500"/>') },
  kravat: { ad: "Kravat", lv: 19, s: '<path d="M-5-2H5L3 5 8 21 0 28-8 21-3 5Z" fill="#4E4D92"/><path class="m-ns" d="M-4.600 12l8.500-6 1.400 4-10.900 7.500ZM-7.200 20l13-9.300 1.300 4-12.600 8.500Z" fill="#A6B1FF"/><path d="M-5-3H5L3 4H-3Z" fill="#3A3970"/>' },
  madalya: { ad: "Madalya", lv: 28, s: '<path d="M-13-6L-2 9h4L13-6H6L0 3-6-6Z" fill="#6FB7FF"/><circle cx="0" cy="15" r="9" fill="#FFC93C"/>'.concat(cnBes(0, 15.4, 5.2, "#FFF3C4", ' stroke-width="1"')) },
  inci: { ad: "Kolye", lv: 48, s: '<g fill="#FFFFFF" stroke-width="1.300">'.concat([[-18, -4], [-14, 0], [-9.5, 3], [-5, 5], [5, 5], [9.5, 3], [14, 0], [18, -4]].map((p) => '<circle cx="'.concat(p[0], '" cy="').concat(p[1], '" r="3"/>')).join(""), '</g><path d="M0 2l5.500 6L0 16-5.500 8Z" fill="#7FE0D2"/>') }
};
const CN_GOZ = { yuvarlak: { ad: "Yuvarlak", lv: 1 }, yok: { ad: "Gözlüksüz", lv: 1 }, kare: { ad: "Kemik çerçeve", lv: 8 }, gunes: { ad: "Güneş gözlüğü", lv: 16 }, kalp: { ad: "Kalpli", lv: 23 }, yildiz: { ad: "Yıldızlı", lv: 33 }, tek: { ad: "Tek gözlük", lv: 46 } };
const CN_SIRT = {
  pelerin: { ad: "Pelerin", lv: 22, s: '<path d="M-15-5C-31 8-39 28-36 39-24 32-12 40 0 35 12 40 24 32 36 39 39 28 31 8 15-5Z" fill="#E4495A"/><path d="M-22 10Q-27 22-27 33M22 10Q27 22 27 33M-9 6Q-11 20-10 35M9 6Q11 20 10 35" fill="none" stroke="#9E2338" stroke-width="1.700" opacity=".6"/>' },
  gecepelerini: { ad: "Yıldızlı pelerin", lv: 53, s: '<path d="M-15-5C-31 8-39 28-36 39-24 32-12 40 0 35 12 40 24 32 36 39 39 28 31 8 15-5Z" fill="#3B3C9A"/>'.concat(cnBes(-26, 24, 4, "#FFE27A", ' stroke-width=".8"')).concat(cnBes(27, 18, 3.4, "#FFE27A", ' stroke-width=".8"')).concat(cnBes(20, 31, 3, "#FFE27A", ' stroke-width=".8"')).concat(cnBes(-18, 12, 2.8, "#FFE27A", ' stroke-width=".8"')) }
};
const CN_EL = {
  kitap: { ad: "Kitap", lv: 5, s: '<path d="M0 17C-6 12-14 11-21 13V-2c7-2 15-1 21 4 6-5 14-6 21-4V13C14 11 6 12 0 17Z" fill="#FFFFFF"/><path d="M0 2V17M-16 3q6-.5 11 2.500M-16 7.500q6-.5 11 2.500M16 3q-6-.5-11 2.500M16 7.500q-6-.5-11 2.500" fill="none" stroke="#8E86B8" stroke-width="1.500"/><path d="M-21 13q-3 0-3-3V0q0-2 3-2M21 13q3 0 3-3V0q0-2-3-2" fill="#E4572E"/>' },
  kalem: { ad: "Kurşun kalem", lv: 10, s: '<g transform="translate(18 2) rotate(24)"><rect x="-4" y="-22" width="8" height="30" fill="#FFC93C"/><path d="M-4 8h8L0 18Z" fill="#FFE9CC"/><path d="M-1.600 14h3.200L0 18Z" fill="'.concat(CN_INK, '"/><path d="M-4-22v-4q4-4 8 0v4Z" fill="#FF8FB8"/></g>') },
  balon: { ad: "Balon", lv: 18, s: '<path d="M24 14C34 0 38-14 42-36" fill="none" stroke="'.concat(CN_INK, '" stroke-width="1.500"/><path d="M42-74c11 0 17 9 15 19-1 9-8 17-14 19h-2c-6-2-13-10-14-19-2-10 4-19 15-19Z" fill="#FF8A8A"/><path class="m-ns" d="M34-66c3-4 8-3 7 0-4 1-6 4-7 8-3 0-2-5 0-8Z" fill="#fff" opacity=".7"/>'), sol: 1 },
  kupa: { ad: "Kupa", lv: 37, s: '<path d="M-13-3c-9-1-9 12 2 11M13-3c9-1 9 12-2 11" fill="none" stroke="#D9930F" stroke-width="3"/><path d="M-12-7h24c0 12-4 18-9 20v4h6v4H-9v-4h6v-4c-5-2-9-8-9-20Z" fill="#FFC93C"/>'.concat(cnBes(0, 2, 5, "#FFF3C4", ' stroke-width="1"')) },
  cicekdemeti: { ad: "Çiçek demeti", lv: 44, s: '<path d="M-9 4L0 20 9 4Z" fill="#C9B8FF"/>'.concat(cnCicek(-8, 0, 4.2, "#FF9EC0")).concat(cnCicek(8, 0, 4.2, "#FFF3B8", "#F0803C")).concat(cnCicek(0, -5, 4.8, "#8FD0FF")) }
};
const cnHalka = (r, w, renk, ek) => '<circle cx="50" cy="50" r="'.concat(r, '" fill="none" stroke="').concat(renk, '" stroke-width="').concat(w, '"').concat(ek || "", "/>");
const cnCevre = (n, r, f, bas) => {
  let s = "";
  for (let i = 0; i < n; i++) {
    const a = (bas || 0) + i * 360 / n;
    s += '<g transform="rotate('.concat(a.toFixed(1), " 50 50) translate(50 ").concat(50 - r, ')">').concat(f(i), "</g>");
  }
  return s;
};
const CN_CERCEVE = {
  yok: { ad: "Çerçevesiz", lv: 1 },
  halka: { ad: "Halka", lv: 2, f: () => cnHalka(41, 5, "var(--brand)") },
  kabuk: { ad: "Kabuk", lv: 4, f: () => cnHalka(41, 6, "#FFE9C9") + '<path d="M50 5.500l5 7-7 3 5 6M91 60l-8-3 1-6-6 1M20 82l6-5-1-5 6-1" fill="none" stroke="#C99A66" stroke-width="2.200" stroke-linejoin="round"/>' },
  yaprak: { ad: "Yaprak", lv: 8, f: () => cnHalka(41, 3, "#3E8B43") + cnCevre(14, 41, (i) => '<path d="M0 0C-7-4-7-10-1-13 5-9 5-3 0 0Z" fill="'.concat(i % 2 ? "#8FD08A" : "#5DB35A", '" stroke="#2F6E36" stroke-width="1" transform="rotate(64)"/>')) },
  ipek: { ad: "İpek", lv: 16, f: () => [0, 30, 60, 90, 120, 150].map((a, i) => '<ellipse cx="50" cy="50" rx="44" ry="40.500" fill="none" stroke="'.concat(i % 2 ? "#D9CCFF" : "#A995EE", '" stroke-width="1.900" transform="rotate(').concat(a, ' 50 50)"/>')).join("") },
  kanat: { ad: "Kanat", lv: 31, f: () => '<g stroke="#5B3FC0" stroke-width="1.600"><path d="M13 44C2 34-2 18 3 11c9-1 20 8 24 18Z" fill="#B9A2FF"/><path d="M12 54C2 58-2 70 4 77c8 2 16-3 19-10Z" fill="#FFC94D"/><path d="M87 44c11-10 15-26 10-33-9-1-20 8-24 18Z" fill="#B9A2FF"/><path d="M88 54c10 4 14 16 8 23-8 2-16-3-19-10Z" fill="#FFC94D"/></g>' + cnHalka(40, 5, "#8C6CF0") },
  cicek: { ad: "Bahar", lv: 39, f: () => cnHalka(41, 3, "#5DB35A") + '<g stroke="#A0436B">' + cnCevre(8, 41, (i) => cnCicek(0, 0, i % 2 ? 3.6 : 4.8, ["#FFB0CF", "#FFFFFF", "#FFD98A", "#C9B8FF"][i % 4], i % 4 === 2 ? "#F0803C" : "#FFC94D")) + "</g>" },
  kristal: { ad: "Kristal", lv: 51, f: () => cnHalka(39, 3, "#7FB6F0") + cnCevre(12, 40, (i) => '<path d="M0 5L-4.500-3 0-'.concat(i % 3 ? 10 : 15, ' 4.500-3Z" fill="').concat(["#BFE3FF", "#D9CCFF", "#C2F3EC"][i % 3], '" stroke="#4E7FC0" stroke-width="1.200"/><path d="M0 5V-').concat(i % 3 ? 10 : 15, 'L4.500-3Z" fill="#fff" opacity=".5"/>')) },
  alev: { ad: "Alev", lv: 63, f: () => cnCevre(11, 38, (i) => '<path d="M-8 4C-11-4-3-7-3-'.concat(i % 2 ? 15 : 11, ' 4-9 10-4 8 4Z" fill="#FF8A3C"/><path d="M-4 4C-6-1-1-3-1-').concat(i % 2 ? 9 : 7, ' 3-4 5-1 4 4Z" fill="#FFD75E"/>')) + cnHalka(38.5, 4.5, "#E4572E") },
  efsane: { ad: "Efsane", lv: 76, f: () => cnHalka(41, 7, "#C98A12") + cnHalka(41, 4, "#FFD75E") + cnCevre(6, 41, () => '<path d="M0-7L5 0 0 7-5 0Z" fill="#8C6CF0" stroke="#C98A12" stroke-width="1.500"/>', 30) + '<path d="M35 13L31-3l10 6 9-11 9 11 10-6-4 16Q50 7 35 13Z" fill="#FFD75E" stroke="#C98A12" stroke-width="1.800" stroke-linejoin="round"/><circle cx="50" cy="4" r="2.600" fill="#E0437F"/>' },
  sonsuz: { ad: "Yüzüncü seviye", lv: 100, f: (id) => '<defs><linearGradient id="'.concat(id, '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8FA8"/><stop offset=".3" stop-color="#FFD75E"/><stop offset=".55" stop-color="#7FE0D2"/><stop offset=".78" stop-color="#8FA8FF"/><stop offset="1" stop-color="#D65FC0"/></linearGradient></defs>').concat(cnCevre(24, 41, (i) => '<path d="M-2.200 0L0-'.concat(i % 2 ? 7 : 11, ' 2.200 0Z" fill="#FFD75E"/>'))) + cnHalka(41, 7, "url(#".concat(id, ")")) + cnCevre(4, 41, () => cnYildiz(0, 0, 7, "#FFFFFF")) }
};
function cnCerceve(id, s) {
  const c = CN_CERCEVE[id];
  return c && c.f ? '<svg class="av-c" viewBox="0 0 100 100" aria-hidden="true"'.concat(s ? ' style="width:'.concat(s, "px;height:").concat(s, 'px"') : "", ">").concat(c.f("cc" + ++cnNo), "</svg>") : "";
}
const cnGolge = (rx, y) => '<ellipse class="m-ns" cx="60" cy="'.concat(y || 120, '" rx="').concat(rx || 24, '" ry="3.500" fill="var(--m-shadow,rgba(60,40,140,.14))"/>');
const cnAnten = (t, u) => '<path d="M52 34C49 22 42 15 34 13M68 34C71 22 78 15 86 13" fill="none" stroke="'.concat(t, '" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="12.500" r="4.200" fill="').concat(u || "#FFC94D", '"/><circle cx="87" cy="12.500" r="4.200" fill="').concat(u || "#FFC94D", '"/>');
const cnParla = '<ellipse class="m-ns" cx="46" cy="39.500" rx="7" ry="3.800" transform="rotate(-32 46 39.500)" fill="#fff" opacity=".42"/>';
const CN_EVRE = [
  null,
  { id: "yumurta", ad: "Yumurta", bas: 1, son: 5, soz: "İçinde biri var. Çalıştıkça kabuk çatlar." },
  { id: "tirtil", ad: "Tırtıl", bas: 6, son: 15, soz: "Bilgi yiyor, boğum boğum uzuyor." },
  { id: "koza", ad: "Koza", bas: 16, son: 30, soz: "Sessiz görünür ama içeride kanat örülüyor." },
  { id: "kebelek", ad: "Kebelek", bas: 31, son: 50, soz: "Kanatlar açıldı. Artık istediği yere uçar." },
  { id: "kristal", ad: "Kristal Kebelek", bas: 51, son: 75, soz: "Her saat bir yüzey daha parlatır." },
  { id: "efsane", ad: "Efsanevi Kebelek", bas: 76, son: 100, soz: "Çok az kişi buraya gelir." }
];
const cnEvre = (lv) => lv >= 76 ? 6 : lv >= 51 ? 5 : lv >= 31 ? 4 : lv >= 16 ? 3 : lv >= 6 ? 2 : 1;
function cnKebelek(e, lv, R, id, kn) {
  const kd = R.gr ? '<linearGradient id="'.concat(id, 'k" x1="1" y1="1" x2="0" y2="0">').concat(R.gr.map((c, i) => '<stop offset="'.concat((i / (R.gr.length - 1)).toFixed(2), '" stop-color="').concat(c, '"/>')).join(""), '</linearGradient><linearGradient id="').concat(id, 'l" x1="1" y1="0" x2="0" y2="1">').concat(R.gr.slice().reverse().map((c, i) => '<stop offset="'.concat((i / (R.gr.length - 1)).toFixed(2), '" stop-color="').concat(c, '"/>')).join(""), "</linearGradient>") : "";
  const K = Object.assign({}, R, { kf: R.gr ? "url(#".concat(id, "k)") : R.k, lf: R.gr ? "url(#".concat(id, "l)") : R.l });
  if (e === 1) {
    const acik = cnKar(R.k, "#ffffff", 0.45), c = lv >= 5 ? 3 : lv >= 4 ? 2 : lv >= 2 ? 1 : 0;
    return {
      arka: cnGolge(33) + '<path d="M17 112c10-13 72-15 88-1-16 12-76 12-88 1Z" fill="#8FD08A"/><path d="M21 112q42-7 80-1" fill="none" stroke="#3E8B43" stroke-width="1.700"/>' + (c > 1 ? '<path d="M52 26C50 16 44 10 37 9M68 26C70 16 76 10 83 9" fill="none" stroke="'.concat(R.t, '" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="8.500" r="4" fill="').concat(R.l, '"/><circle cx="84" cy="8.500" r="4" fill="').concat(R.l, '"/>') : ""),
      on: '<path d="M60 20c-21 0-36 30-36 54 0 23 15 38 36 38s36-15 36-38c0-24-15-54-36-54Z" fill="'.concat(acik, '"/><g class="m-ns" fill="').concat(R.k, '"><ellipse cx="40" cy="42" rx="5" ry="6.500" transform="rotate(20 40 42)"/><ellipse cx="82" cy="49" rx="4" ry="5.500" transform="rotate(-18 82 49)"/><ellipse cx="33" cy="87" rx="4.500" ry="5.500"/><ellipse cx="85" cy="92" rx="5.500" ry="5"/><ellipse cx="58" cy="104" rx="6" ry="3.600"/></g><path class="m-ns" d="M92 56c6 26-4 54-32 55 22-6 32-28 32-55Z" fill="').concat(R.g, '" opacity=".22"/><ellipse class="m-ns" cx="47" cy="35" rx="7" ry="3.600" transform="rotate(-46 47 35)" fill="#fff" opacity=".75"/>') + (c ? '<path d="'.concat(c > 2 ? "M27 55l8-6 6 7 7-10 7 9 6-9 7 9 6-8 7 8 5-6 6 6" : c > 1 ? "M31 49l8-6 5 7 7-9 6 8 6-8 6 7 6-6" : "M52 22l-3 8 7 4-4 7", '" fill="none" stroke="').concat(CN_INK, '" stroke-width="2.200" stroke-linejoin="round"/>') : ""),
      yuz: "translate(0 18)",
      kask: [60, 48, 1.02],
      bas: [60, 24, 0.92],
      boyun: [60, 100, 0.95],
      el: [60, 100, 0.9],
      y: {}
    };
  }
  if (e === 2) {
    const n = lv >= 14 ? 5 : lv >= 11 ? 4 : lv >= 8 ? 3 : 2, B = [[62, 92, 19], [80, 97, 17], [96, 90, 14.5], [105, 76, 12], [107, 62, 9.5]], a = R.g, b = R.k;
    return {
      arka: cnGolge(40) + B.slice(0, n).map((q, i) => '<ellipse cx="'.concat(q[0] - 6, '" cy="').concat(Math.min(117, q[1] + q[2] - 1), '" rx="4" ry="3.400" fill="').concat(R.h, '"/><ellipse cx="').concat(q[0] + 5, '" cy="').concat(Math.min(117, q[1] + q[2] - 1), '" rx="4" ry="3.400" fill="').concat(R.h, '"/>')).slice(0, 3).join("") + '<g class="m-boy">'.concat(B.slice(0, n).map((q, i) => [q, i]).reverse().map(([q, i]) => '<circle cx="'.concat(q[0], '" cy="').concat(q[1], '" r="').concat(q[2], '" fill="').concat(i % 2 ? b : a, '"/><circle class="m-ns" cx="').concat(q[0] + q[2] * 0.2, '" cy="').concat(q[1] - q[2] * 0.3, '" r="').concat((q[2] * 0.24).toFixed(1), '" fill="').concat(i % 2 ? R.y : R.l, '"/>')).join(""), "</g>"),
      on: '<path d="M44 32C42 22 37 17 31 16M59 32C62 22 67 17 73 16" fill="none" stroke="'.concat(R.t, '" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="15.500" r="4" fill="').concat(R.l, '"/><circle cx="74" cy="15.500" r="4" fill="').concat(R.l, '"/><circle cx="51" cy="57" r="27" fill="').concat(a, '"/><ellipse class="m-ns" cx="37" cy="39.500" rx="7" ry="3.800" transform="rotate(-32 37 39.500)" fill="#fff" opacity=".42"/>'),
      yuz: "translate(-9 0)",
      bas: [51, 30, 1],
      boyun: [52, 84, 0.95],
      el: [50, 98, 0.85],
      y: {}
    };
  }
  if (e === 3) {
    const a = cnKar(R.g, R.k, 0.5), c = lv >= 27 ? 2 : lv >= 22 ? 1 : 0;
    return {
      arka: '<path d="M4 13C30 7 88 17 116 9" fill="none" stroke="'.concat(CN_INK, '" stroke-width="8.400" stroke-linecap="round"/><path d="M4 13C30 7 88 17 116 9" fill="none" stroke="#A9784A" stroke-width="5" stroke-linecap="round"/><path d="M96 10C98 1 107-2 114 0c0 7-9 12-18 10ZM22 11C16 18 8 20 3 17 6 11 14 8 22 11Z" fill="#8FD08A"/>'),
      on: '<path d="M60 13v13" stroke="'.concat(CN_INK, '" stroke-width="3.400"/><path d="M60 13v13" stroke="#fff" stroke-width="1.600"/>') + (c ? '<path d="M34 78C18 70 12 84 20 96c5 7 13 6 18 0ZM86 78c16-8 22 6 14 18-5 7-13 6-18 0Z" fill="'.concat(R.k, '"/><path d="M34 88c-10-3-14 6-9 13 4 4 10 2 14-3ZM86 88c10-3 14 6 9 13-4 4-10 2-14-3Z" fill="').concat(R.l, '"/>') : "") + '<path d="M60 24C41 27 30 47 30 70c0 26 13 48 30 48s30-22 30-48C90 47 79 27 60 24Z" fill="'.concat(a, '"/><path d="M41 38Q60 48 79 38M32 88Q60 102 88 88M37 100Q60 112 83 100M47 31Q60 37 73 31" fill="none" stroke="').concat(R.h, '" stroke-width="2.200" opacity=".75"/><path class="m-ns" d="M86 54c6 26-3 60-26 63 18-9 26-34 26-63Z" fill="').concat(R.h, '" opacity=".28"/><ellipse class="m-ns" cx="46" cy="36" rx="7" ry="3.400" transform="rotate(-50 46 36)" fill="#fff" opacity=".4"/><ellipse cx="60" cy="67" rx="25.500" ry="20" fill="').concat(cnKar(R.k, "#ffffff", 0.35), '"/>') + (c > 1 ? '<path d="M58 25l4 7-6 5 5 7" fill="none" stroke="#FFF3B8" stroke-width="3.200" stroke-linejoin="round"/><path d="M58 25l4 7-6 5 5 7" fill="none" stroke="'.concat(CN_INK, '" stroke-width="1.200" stroke-linejoin="round"/>') : ""),
      yuz: "translate(3 14) scale(.95 .93)",
      kask: [60, 43, 0.9],
      bas: [60, 32, 0.78],
      boyun: [60, 94, 0.9],
      el: [60, 103, 0.8],
      sal: 1,
      y: {}
    };
  }
  const kr = e === 5, ef = e === 6, W = CN_KANAT[kn] || CN_KANAT[ef ? "efsane" : kr ? "kristal" : "klasik"];
  let df = kd, KK = K;
  if (kr && !R.gr) {
    df += '<linearGradient id="'.concat(id, 'k" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="').concat(cnKar(R.g, "#7FD8FF", 0.25), '"/><stop offset=".55" stop-color="').concat(cnKar(R.k, "#BFEFFF", 0.45), '"/><stop offset="1" stop-color="').concat(cnKar(R.k, "#ffffff", 0.6), '"/></linearGradient><linearGradient id="').concat(id, 'l" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="').concat(cnKar(R.l, R.y, 0.4), '"/><stop offset="1" stop-color="').concat(cnKar(R.l, "#E6FBFF", 0.55), '"/></linearGradient>');
    KK = Object.assign({}, K, { kf: "url(#".concat(id, "k)"), lf: "url(#".concat(id, "l)") });
  }
  if (ef && !R.gr) {
    df += '<linearGradient id="'.concat(id, 'k" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="').concat(cnKar(R.h, "#1B1250", 0.35), '"/><stop offset=".5" stop-color="').concat(R.g, '"/><stop offset="1" stop-color="').concat(cnKar(R.y, R.k, 0.35), '"/></linearGradient><linearGradient id="').concat(id, 'l" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="').concat(R.g, '"/><stop offset="1" stop-color="').concat(R.l, '"/></linearGradient>');
    KK = Object.assign({}, K, { kf: "url(#".concat(id, "k)"), lf: "url(#".concat(id, "l)") });
  }
  const isik = ef ? '<radialGradient id="'.concat(id, 'h"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".6" stop-color="#FFD0E6" stop-opacity=".4"/><stop offset="1" stop-color="#FFD0E6" stop-opacity="0"/></radialGradient>') : "";
  return {
    defs: df + isik,
    arka: (ef ? '<circle class="m-ns m-hale" cx="60" cy="60" r="66" fill="url(#'.concat(id, 'h)"/>') : "") + cnGolge(),
    kanat: '<g class="m-wing">'.concat(W.f(KK)).concat(cnAyna(W.f(KK)), "</g>"),
    on: cnAnten(ef ? "#C98A12" : R.t, ef ? "#FFE27A" : kr ? "#BFEFFF" : R.l === "#FFC94D" ? "#FFC94D" : R.l) + '<path d="M49 76c-2 16 3 33 11 39 8-6 13-23 11-39Z" fill="'.concat(R.h, '"/><path d="M49.600 89q10.400 5 20.800 0M51.800 100q8.200 4 16.400 0" fill="none" stroke="').concat(ef ? "#FFD75E" : R.b, '" stroke-width="2.600" stroke-linecap="round"/><circle cx="60" cy="57" r="27" fill="').concat(R.g, '"/>').concat(cnParla) + (kr ? '<path d="M60 84l5.500 6-5.500 8-5.500-8Z" fill="#BFEFFF" stroke-width="1.400"/><path class="m-ns" d="M60 84v14l5.500-8Z" fill="#fff" opacity=".6"/>' : "") + (ef ? '<path d="M60 82l6 6.500-6 9-6-9Z" fill="#FFD75E" stroke-width="1.400"/>' : ""),
    sus: kr ? cnYildiz(8, 70, 5, "#8FD8FF", " m-isik") + cnYildiz(112, 66, 6, "#8FD8FF", " m-isik i2") + cnYildiz(101, 112, 4.5, "#C9B8FF", " m-isik i3") : ef ? cnYildiz(4, 74, 5.5, "#FFC93C", " m-isik") + cnYildiz(117, 70, 6.5, "#FFC93C", " m-isik i2") + cnYildiz(60, 2, 5, "#FFC93C", " m-isik i3") + cnYildiz(98, 116, 4, "#FF9EC0", " m-isik") : "",
    tac: ef ? CN_BAS.tac.s : "",
    bas: [60, 30, 1],
    boyun: [60, 84, 0.9],
    el: [60, 100, 0.85],
    y: {}
  };
}
const cnAyak = (r, y, w) => '<ellipse cx="48.500" cy="'.concat(y || 115, '" rx="').concat(w || 8.5, '" ry="4.800" fill="').concat(r, '"/><ellipse cx="71.500" cy="').concat(y || 115, '" rx="').concat(w || 8.5, '" ry="4.800" fill="').concat(r, '"/>');
const CN_CIZ = {
  kedi: (R) => ({
    arka: cnGolge(30) + cnKalin("M78 107c17 4 28-7 24-20-2-7-10-7-11-1", 7.6, R.a, ' class="m-kuy"'),
    on: '<path d="M43 78c-8 12-9 27-4 36 3 4 39 4 42 0 5-9 4-24-4-36Z" fill="'.concat(R.a, '"/><ellipse class="m-ns" cx="60" cy="100" rx="11.500" ry="13" fill="').concat(R.b, '"/>').concat(cnAyak(R.b), '<path d="M34.500 47L31 20q.4-4.500 4.500-2.500L57 33Z" fill="').concat(R.a, '"/><path d="M85.500 47L89 20q-.4-4.500-4.500-2.500L63 33Z" fill="').concat(R.a, '"/><path class="m-ns" d="M38.500 40L36 25.500 48.500 34ZM81.500 40L84 25.500 71.500 34Z" fill="').concat(R.e, '"/><ellipse cx="60" cy="57" rx="30.500" ry="26.500" fill="').concat(R.a, '"/><path d="M60 32v7M52 33l1.500 6M68 33l-1.500 6M31 56l6 1M32 62l5-.5M89 56l-6 1M88 62l-5-.5" fill="none" stroke="').concat(R.c, '" stroke-width="3" stroke-linecap="round"/><ellipse class="m-ns" cx="60" cy="70" rx="12.500" ry="8" fill="').concat(R.b, '"/>').concat(cnParla, '<path d="M34 69l-13-2M35 73.500l-12 3M86 69l13-2M85 73.500l12 3" fill="none" stroke-width="1.500"/>'),
    bas: [60, 31, 1.05],
    boyun: [60, 83, 1],
    el: [60, 100, 0.9],
    y: { agiz: "burun", burun: R.e }
  }),
  baykus: (R) => ({
    arka: cnGolge(28),
    on: '<path d="M50 115q-4 5-8 2M50 115q0 5-1 5M70 115q4 5 8 2M70 115q0 5 1 5" fill="none" stroke="'.concat(R.e, '" stroke-width="3.400" stroke-linecap="round"/><path d="M37 43L30 18q.3-3 3.500-1.500L55 30ZM83 43L90 18q-.3-3-3.500-1.500L65 30Z" fill="').concat(R.c, '"/><path d="M60 26C37 26 27 44 27 69c0 28 14 47 33 47s33-19 33-47C93 44 83 26 60 26Z" fill="').concat(R.a, '"/><path d="M60 77c-14 0-21 7-21 17 0 12 9 20 21 20s21-8 21-20c0-10-7-17-21-17Z" fill="').concat(R.b, '" stroke-width="1.200"/><path d="M48.500 90q3 4 6 0M65.500 90q3 4 6 0M57 96.500q3 4 6 0M48.500 103q3 4 6 0M65.500 103q3 4 6 0" fill="none" stroke="').concat(R.c, '" stroke-width="2.200" stroke-linecap="round"/><g class="m-wing"><path d="M29 66c-10 7-13 27-6 39 9-4 15-17 14-31Z" fill="').concat(R.c, '"/>').concat(cnAyna('<path d="M29 66c-10 7-13 27-6 39 9-4 15-17 14-31Z" fill="'.concat(R.c, '"/>')), '</g><path d="M60 47C54 38 34 39 33 56c0 13 14 18 27 14 13 4 27-1 27-14C86 39 66 38 60 47Z" fill="').concat(R.b, '" stroke-width="1.200"/>').concat(cnParla),
    bas: [60, 28, 1.05],
    boyun: [60, 81, 1.05],
    el: [60, 100, 0.85],
    y: { agiz: "gaga", burun: R.e }
  }),
  tavsan: (R) => ({
    arka: cnGolge(29) + '<circle cx="84" cy="103" r="8" fill="'.concat(R.b, '"/>'),
    on: '<path d="M45 77c-9 11-10 27-5 36 4 5 36 5 40 0 5-9 4-25-5-36Z" fill="'.concat(R.a, '"/><ellipse class="m-ns" cx="60" cy="99" rx="11.500" ry="13" fill="').concat(R.b, '"/>').concat(cnAyak(R.a, 115, 10), '<g class="m-kulak"><path d="M46 37C36 27 32 2 41-1c9-2 16 18 15 34Z" fill="').concat(R.a, '"/><path class="m-ns" d="M47 31C41 23 38 7 42 5c5-1 9 12 9 25Z" fill="').concat(R.e, '" opacity=".75"/></g><g class="m-kulak k2"><path d="M65 33C64 17 69 1 78 0c4 0 7 3 8 8l10 9c5 5-1 10-7 7l-6-3c-1 7-4 13-9 17Z" fill="').concat(R.a, '"/><path class="m-ns" d="M70 30C69 18 72 8 77 6c3 0 4 4 3 9-1 6-4 11-8 15Z" fill="').concat(R.e, '" opacity=".75"/></g><ellipse cx="60" cy="57" rx="29" ry="26.500" fill="').concat(R.a, '"/><ellipse class="m-ns" cx="60" cy="70" rx="12" ry="7.500" fill="').concat(R.b, '"/>').concat(cnParla, '<path d="M56.800 72.500h6.400v5q-3.200 1.800-6.400 0Z" fill="#fff" stroke-width="1.300"/>'),
    bas: [60, 31, 1],
    boyun: [60, 83, 1],
    el: [60, 100, 0.9],
    y: { agiz: "burun", burun: R.e }
  }),
  penguen: (R) => ({
    arka: cnGolge(28) + '<ellipse cx="48" cy="116" rx="10.500" ry="5" fill="'.concat(R.e, '"/><ellipse cx="72" cy="116" rx="10.500" ry="5" fill="').concat(R.e, '"/>'),
    on: '<path d="M57 30C55 22 59 17 66 17c-4 3-4 6-2 12Z" fill="'.concat(R.a, '"/><g class="m-wing"><path d="M31 68c-11 6-17 20-14 32 8 1 15-8 19-18Z" fill="').concat(R.c, '"/>').concat(cnAyna('<path d="M31 68c-11 6-17 20-14 32 8 1 15-8 19-18Z" fill="'.concat(R.c, '"/>')), '</g><path d="M60 28C37 28 29 48 28 73c-1 25 12 43 32 43s33-18 32-43C91 48 83 28 60 28Z" fill="').concat(R.a, '"/><path d="M60 44C54 34 35 35 34 54c0 9 5 13 4 21-2 24 8 37 22 37s24-13 22-37c-1-8 4-12 4-21C85 35 66 34 60 44Z" fill="').concat(R.b, '" stroke-width="1.200"/>').concat(cnParla),
    bas: [60, 30, 1.05],
    boyun: [60, 83, 1.05],
    el: [60, 100, 0.9],
    y: { agiz: "gaga", burun: R.e }
  }),
  tilki: (R) => ({
    arka: cnGolge(32) + '<g class="m-kuy"><path d="M74 110c21 9 41-6 39-29-1-11-8-19-14-23 2 11-4 16-11 21-10 7-16 17-14 31Z" fill="'.concat(R.a, '"/><path d="M99 58c6 4 13 12 14 23-6-4-11-5-17-3 4-6 5-12 3-20Z" fill="').concat(R.b, '"/></g>'),
    on: '<path d="M43 78c-8 12-9 27-4 36 3 4 39 4 42 0 5-9 4-24-4-36Z" fill="'.concat(R.a, '"/><path d="M47 80q13 8 26 0c4 14-3 24-13 29-10-5-17-15-13-29Z" fill="').concat(R.b, '" stroke-width="1.200"/>').concat(cnAyak(R.c), '<path d="M34.500 47L28 15q.2-4.500 4.500-2.300L57 33Z" fill="').concat(R.a, '"/><path d="M85.500 47L92 15q-.2-4.500-4.500-2.300L63 33Z" fill="').concat(R.a, '"/><path class="m-ns" d="M37.500 39L33 20.500 48 33ZM82.500 39L87 20.500 72 33Z" fill="').concat(R.c, '"/><path d="M60 31C41 31 29 43 29 57c0 8 6 13 12 17 7 5 12 10 19 10s12-5 19-10c6-4 12-9 12-17C91 43 79 31 60 31Z" fill="').concat(R.a, '"/><path class="m-ns" d="M30 60c3 7 7 11 12 14 7 5 12 9.200 18 9.200S71 79 78 74c5-3 9-7 12-14-8 4-13 2-19 6-4 2-6 5-11 5s-7-3-11-5c-6-4-11-2-19-6Z" fill="').concat(R.b, '"/>').concat(cnParla),
    bas: [60, 31, 1.05],
    boyun: [60, 85, 1],
    el: [60, 101, 0.9],
    y: { agiz: "burun", burun: R.c, yanak: R.e }
  }),
  panda: (R) => ({
    arka: cnGolge(30),
    on: '<circle cx="37" cy="33" r="10.500" fill="'.concat(R.c, '"/><circle cx="83" cy="33" r="10.500" fill="').concat(R.c, '"/><path d="M43 78c-9 12-10 27-5 35 4 5 40 5 44 0 5-8 4-23-5-35Z" fill="').concat(R.b, '"/><path d="M43 78h34c4 4 6 9 7.500 14H35.500C37 87 39 82 43 78Z" fill="').concat(R.c, '"/><ellipse cx="35.500" cy="93" rx="7" ry="11.500" transform="rotate(22 35.500 93)" fill="').concat(R.c, '"/><ellipse cx="84.500" cy="93" rx="7" ry="11.500" transform="rotate(-22 84.500 93)" fill="').concat(R.c, '"/><ellipse cx="46" cy="113" rx="11" ry="6.500" fill="').concat(R.c, '"/><ellipse cx="74" cy="113" rx="11" ry="6.500" fill="').concat(R.c, '"/><ellipse cx="60" cy="57" rx="31" ry="27" fill="').concat(R.a, '"/><ellipse class="m-ns" cx="47.500" cy="57.500" rx="11" ry="13.500" transform="rotate(24 47.500 57.500)" fill="').concat(R.c, '"/><ellipse class="m-ns" cx="72.500" cy="57.500" rx="11" ry="13.500" transform="rotate(-24 72.500 57.500)" fill="').concat(R.c, '"/>').concat(cnParla),
    bas: [60, 30, 1.05],
    boyun: [60, 84, 1],
    el: [60, 101, 0.9],
    y: { agiz: "burun", burun: R.c, yanak: R.e }
  }),
  kirpi: (R) => {
    let d = "";
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const a = (150 + i * 240 / n) * Math.PI / 180, r = i % 2 ? 47 : 37;
      d += (i ? "L" : "M") + (60 + Math.cos(a) * r).toFixed(1) + " " + (64 + Math.sin(a) * r * 0.98).toFixed(1);
    }
    return {
      arka: cnGolge(32) + '<path d="'.concat(d, "C98 118 22 118 ").concat((60 + Math.cos(150 * Math.PI / 180) * 37).toFixed(1), " ").concat((64 + Math.sin(150 * Math.PI / 180) * 36).toFixed(1), 'Z" fill="').concat(R.c, '"/>'),
      on: '<ellipse cx="60" cy="97" rx="23" ry="18.500" fill="'.concat(R.b, '"/>').concat(cnAyak(R.a, 115.5, 8), '<ellipse cx="42" cy="93" rx="4.500" ry="7" transform="rotate(28 42 93)" fill="').concat(R.a, '"/><ellipse cx="78" cy="93" rx="4.500" ry="7" transform="rotate(-28 78 93)" fill="').concat(R.a, '"/><circle cx="35" cy="43" r="6.500" fill="').concat(R.a, '"/><circle cx="85" cy="43" r="6.500" fill="').concat(R.a, '"/><path d="M60 38c-6-6-28-2-29 19 0 15 13 26 29 26s29-11 29-26C88 36 66 32 60 38Z" fill="').concat(R.a, '"/><path d="M35 45l3-9 6 5 4-9 6 6 6-9 6 9 6-6 4 9 6-5 3 9C76 38 66 38 60 41 54 38 44 38 35 45Z" fill="').concat(R.c, '" stroke-width="1.300"/>'),
      bas: [60, 31, 1.05],
      boyun: [60, 84, 0.95],
      el: [60, 101, 0.85],
      y: { agiz: "burun", burun: R.e }
    };
  },
  aksolotl: (R) => {
    const sol = ["M36 47C28 42 22 34 19 25", "M32 56C22 55 13 51 6 45", "M34 66C25 69 17 70 9 68"].map((q) => cnKalin(q, 4.4, R.c)).join("") + '<g class="m-ns" fill="'.concat(R.e, '">').concat([[19, 24, 4], [24, 34, 3], [5, 44, 4], [16, 51, 3], [8, 68, 4], [20, 69, 3]].map((q) => '<circle cx="'.concat(q[0], '" cy="').concat(q[1], '" r="').concat(q[2], '"/>')).join(""), "</g>");
    return {
      arka: cnGolge(30) + '<g class="m-kuy"><path d="M74 111c18 6 38-4 40-26-5-3-9-1-11 3-3-4-9-3-10 2-3-3-8-1-8 4-3 6-7 10-11 17Z" fill="'.concat(R.b, '"/><path d="M72 111c12 2 26-3 34-17-10 5-20 5-30 4Z" fill="').concat(R.a, '"/></g>'),
      on: '<path d="M46 78c-8 12-8 27-3 36 3 4 31 4 34 0 5-9 5-24-3-36Z" fill="'.concat(R.a, '"/><ellipse class="m-ns" cx="60" cy="100" rx="10.500" ry="12.500" fill="').concat(R.b, '"/>').concat(cnAyak(R.a, 115, 8), '<g class="m-wing">').concat(sol).concat(cnAyna(sol), '</g><ellipse cx="60" cy="57" rx="32" ry="25.500" fill="').concat(R.a, '"/><g class="m-ns" fill="').concat(R.c, '" opacity=".55"><circle cx="55" cy="38" r="1.800"/><circle cx="61" cy="36.500" r="1.800"/><circle cx="67" cy="38.500" r="1.800"/></g>').concat(cnParla),
      bas: [60, 31.5, 1.05],
      boyun: [60, 82, 1],
      el: [60, 100, 0.85],
      y: { agiz: "genis", yanak: R.c }
    };
  },
  kaplumbaga: (R) => ({
    arka: cnGolge(36) + '<path d="M18 101C13 68 34 56 60 56s47 12 42 45c-2 8-82 8-84 0Z" fill="'.concat(R.c, '"/><path d="M27 74l12 5-2 13-13 4M93 74l-12 5 2 13 13 4M39 79l8-8M81 79l-8-8M37 92l8 8M83 92l-8 8" fill="none" stroke="').concat(R.e, '" stroke-width="2.600" stroke-linecap="round"/><path d="M16 99q44 15 88 0 4 7-3 10-41 11-82 0-7-3-3-10Z" fill="').concat(R.e, '"/>'),
    on: '<ellipse cx="33" cy="106" rx="9" ry="7" transform="rotate(-24 33 106)" fill="'.concat(R.a, '"/><ellipse cx="87" cy="106" rx="9" ry="7" transform="rotate(24 87 106)" fill="').concat(R.a, '"/><path d="M42 82c-4 11-3 24 2 30 5 5 27 5 32 0 5-6 6-19 2-30Z" fill="').concat(R.b, '"/><path d="M43 93q17 5 34 0M44 103q16 5 32 0" fill="none" stroke="').concat(R.e, '" stroke-width="1.800"/>').concat(cnAyak(R.a, 115.5, 8.5), '<ellipse cx="60" cy="56" rx="28.500" ry="27.500" fill="').concat(R.a, '"/><g class="m-ns" fill="').concat(R.c, '" opacity=".32"><ellipse cx="68" cy="36" rx="4" ry="2.600"/><ellipse cx="59" cy="33.500" rx="2.600" ry="1.900"/><ellipse cx="76" cy="41" rx="2.600" ry="2.200"/></g>').concat(cnParla),
    bas: [60, 29, 1.02],
    boyun: [60, 84, 0.95],
    el: [60, 101, 0.85],
    y: { agiz: "genis" }
  }),
  kaktus: (R) => ({
    arka: cnGolge(28) + '<path d="M36 78c-14 2-21-6-20-17 1-8 11-8 12 0 0 6 4 7 9 6ZM84 71c14 2 21-7 20-18-1-8-11-8-12 0 0 7-4 8-9 7Z" fill="'.concat(R.a, '"/>'),
    on: '<path d="M60 27c-20 0-30 13-30 33v32h60V60c0-20-10-33-30-33Z" fill="'.concat(R.a, '"/><path d="M45 32c-4 6-5 11-5 16M45 78v12M60 82v8M75 32c4 6 5 11 5 16M75 78v12" fill="none" stroke="').concat(R.c, '" stroke-width="2.200" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" opacity=".9"><path d="M35 47l-3-2M35 47l-3 2M85 47l3-2M85 47l3 2M36 80l-3-2M36 80l-3 2M84 80l3-2M84 80l3 2M53 86l-2 2.500M53 86l2 2.500M67 86l-2 2.500M67 86l2 2.500"/></g>').concat(cnParla, '<path d="M38 96h44l-5 20q-17 4-34 0Z" fill="').concat(R.e, '"/><path class="m-ns" d="M70 98h10l-4.500 17q-3 .9-7 1.500Z" fill="').concat(CN_INK, '" opacity=".12"/><path d="M34 89h52q2 0 2 2v5q0 2-2 2H34q-2 0-2-2v-5q0-2 2-2Z" fill="').concat(cnKar(R.e, "#ffffff", 0.22), '"/>').concat(cnCicek(77, 30, 5.4, "#FF9EC0")),
    bas: [60, 29, 1.05],
    boyun: [60, 84, 1.05],
    el: [60, 103, 0.8],
    y: {}
  }),
  ejderha: (R) => ({
    arka: cnGolge(32) + '<g class="m-wing"><path d="M44 86C36 70 22 62 8 64c4 5 5 10 3 16 6-2 10 0 12 6 5-3 10-2 13 3Z" fill="'.concat(R.e, '"/>').concat(cnAyna('<path d="M44 86C36 70 22 62 8 64c4 5 5 10 3 16 6-2 10 0 12 6 5-3 10-2 13 3Z" fill="'.concat(R.e, '"/>')), '</g><g class="m-kuy">').concat(cnKalin("M76 110c13 4 24 0 28-10", 7.4, R.a), '<path d="M104 104l-9-5 14-14 7 17Z" fill="').concat(R.c, '"/></g>'),
    on: '<path d="M43 78c-8 12-9 27-4 36 3 4 39 4 42 0 5-9 4-24-4-36Z" fill="'.concat(R.a, '"/><path d="M48 81q12 6 24 0c4 11 4 23 0 31-6 3-18 3-24 0-4-8-4-20 0-31Z" fill="').concat(R.b, '" stroke-width="1.200"/><path d="M46.500 91q13.500 5 27 0M46.500 100q13.500 5 27 0" fill="none" stroke="').concat(R.c, '" stroke-width="1.800" opacity=".7"/>').concat(cnAyak(R.a), '<path d="M42 36C35 28 33 16 39 8c3 9 8 15 15 20ZM78 36c7-8 9-20 3-28-3 9-8 15-15 20Z" fill="#FFF1D0"/><path d="M33 50L17 42l3 11-9 5 21 10ZM87 50l16-8-3 11 9 5-21 10Z" fill="').concat(R.c, '"/><ellipse cx="60" cy="57" rx="30" ry="26.500" fill="').concat(R.a, '"/><path d="M53 32l3-8 4 6 4-6 3 8Z" fill="').concat(R.c, '"/><ellipse class="m-ns" cx="60" cy="70" rx="15" ry="9" fill="').concat(R.b, '"/><g class="m-ns" fill="').concat(CN_INK, '"><ellipse cx="55.500" cy="65.500" rx="1.500" ry="1.100"/><ellipse cx="64.500" cy="65.500" rx="1.500" ry="1.100"/></g>').concat(cnParla),
    bas: [60, 31, 1.05],
    boyun: [60, 83, 1],
    el: [60, 101, 0.85],
    y: {}
  })
};
function cnSvg(g, mood, size) {
  mood = mood || "ok";
  const id = "mk" + ++cnNo, T = CN_TUR[g.tur] || CN_TUR.kelebek, R = T.r.find((r) => r.id === g.renk) || T.r[0], keb = !g.tur || g.tur === "kelebek" || !CN_CIZ[g.tur], ev = g.evre || cnEvre(g.lv || 31);
  const F = keb ? cnKebelek(ev, g.evre && g.evre !== cnEvre(g.lv || 31) ? CN_EVRE[ev].son : g.lv || 31, R, id, g.kanat) : CN_CIZ[g.tur](R);
  const y = Object.assign({}, F.y, { gozluk: CN_GOZ[g.goz] ? g.goz : "yuvarlak" }), tk = (l, a) => l && a ? '<g transform="translate('.concat(a[0], " ").concat(a[1], ") scale(").concat(a[2], ')">').concat(l.s, "</g>") : "";
  const bas = CN_BAS[g.bas], W = !keb && CN_KANAT[g.kanat], rk = CN_RENK[0];
  const tak = W ? '<g transform="translate(0 21) translate(60 62) scale(.86) translate(-60 -62)"><g class="m-wing">'.concat(W.f(Object.assign({}, rk, { k: R.e, l: R.b, kf: R.e, lf: cnKar(R.b, R.c, 0.25), h: R.c, y: "#FFFFFF" }))).concat(cnAyna(W.f(Object.assign({}, rk, { k: R.e, l: R.b, kf: R.e, lf: cnKar(R.b, R.c, 0.25), h: R.c, y: "#FFFFFF" }))), "</g></g>") : "";
  const lv = g.evre ? 0 : g.lv || 0, aura = !keb && lv >= 51 ? lv >= 76 ? '<circle class="m-ns m-hale" cx="60" cy="62" r="62" fill="url(#'.concat(id, 'h)"/>') : "" : "", aD = !keb && lv >= 76 ? '<radialGradient id="'.concat(id, 'h"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset=".6" stop-color="#FFE0A0" stop-opacity=".4"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></radialGradient>') : "";
  const aS = !keb && lv >= 51 ? ["#8FD8FF", "#C9B8FF", "#8FD8FF"].map((c, i) => cnYildiz([8, 113, 104][i], [40, 52, 24][i], [5, 6, 4][i], lv >= 76 ? "#FFC93C" : c, " m-isik" + ["", " i2", " i3"][i])).join("") : "";
  const ic = "".concat(F.arka && !F.sal ? F.arka : "").concat(tak).concat(F.kanat || "").concat(tk(CN_SIRT[g.sirt], F.boyun)).concat(F.on, "<g").concat(F.yuz ? ' transform="'.concat(F.yuz, '"') : "", ">").concat(cnYuz(mood, y), "</g>").concat(tk(CN_BOYUN[g.boyun], F.boyun)).concat(tk(CN_EL[g.el], F.el)).concat(bas ? tk(bas, bas.on && F.kask || F.bas) : F.tac ? tk({ s: F.tac }, F.bas) : "");
  return '<svg class="mascot m-'.concat(mood).concat(keb ? " e" + ev : " t-" + g.tur, '" viewBox="0 0 120 124" style="width:').concat(size || 72, "px;height:").concat(Math.round((size || 72) * 124 / 120), 'px" role="img" aria-label="').concat(esc(g.ad || T.ad), '" stroke-linejoin="round">').concat(F.defs || aD ? "<defs>".concat(F.defs || "").concat(aD, "</defs>") : "").concat(aura).concat(F.sal ? "".concat(F.arka, '<g class="m-sal">').concat(ic, "</g>") : ic).concat(F.sus || "").concat(aS, "</svg>");
}
