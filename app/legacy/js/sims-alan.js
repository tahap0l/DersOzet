/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __spreadValues = (a, b) => {
  for (var prop in b || (b = {}))
    if (__hasOwnProp.call(b, prop))
      __defNormalProp(a, prop, b[prop]);
  if (__getOwnPropSymbols)
    for (var prop of __getOwnPropSymbols(b)) {
      if (__propIsEnum.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    }
  return a;
};
const AL_Z = 600, AL_OK = 15, AL_ADIM = 1 / 1e3, AL_SURE = 90;
const AL_YC = { dunya: ["Dünya, 10", 10], ay: ["Ay, 1,6", 1.6], mars: ["Mars, 3,7", 3.7], jup: ["Jüpiter, 25", 25], yok: ["Yok, 0", 0] };
const AL_RENK = ["#7C5CE6", "#F08C00", "#1D8FD1", "#D6336C", "#2B9E57", "#8D6E3F"];
const alR = (m) => 0.2 + 0.06 * Math.sqrt(m);
function alKur(D) {
  const m = (v) => v / 100, z = (v) => (AL_Z - v) / 100;
  const W = {
    t: 0,
    g: AL_YC[D.g][1],
    ha: !!D.ha,
    carp: [],
    K: [],
    son: -1,
    C: D.c.map((c, i) => ({ i, t: c.t, m: c.m, e: c.e, r: alR(c.m), x: m(c.x), y: z(c.y), vx: c.vx, vy: c.vy, ax: 0, ay: 0, a: 0, ts: -1, yz: null, nx: 0, ny: 0, say: 0, yer: null, hv: true, sab: 0, iz: [], yuk: [] })),
    Y: D.y.map((y, i) => ({ i, x1: m(y.x1), y1: z(y.y1), x2: m(y.x2), y2: z(y.y2), k: y.k })),
    B: D.b.map((b) => ({ t: b.t, i: b.i, j: b.j, x: m(b.x), y: z(b.y), L: m(b.L), k: b.k, gergin: false, per: null, gec: [], don: 0, yon: 0 })),
    H: D.h.map((h) => ({ x: m(h.x), y: z(h.y), v: null }))
  };
  W.C.forEach((c) => {
    c.h0 = c.y - c.r;
    c.s0 = Math.hypot(c.vx, c.vy);
  });
  W.Y.push({ i: -1, x1: -90, y1: 0, x2: 100, y2: 0, k: D.kz });
  if (D.du) W.Y.push({ i: -2, x1: 0, y1: -2, x2: 0, y2: 300, k: 0 }, { i: -3, x1: 10, y1: -2, x2: 10, y2: 300, k: 0 });
  W.Y.forEach((y) => {
    y.ex = y.x2 - y.x1;
    y.ey = y.y2 - y.y1;
    y.L2 = y.ex * y.ex + y.ey * y.ey || 1e-9;
  });
  W.I = W.B.filter((b) => b.t === "ip");
  W.V = W.B.filter((b) => b.t === "yay");
  alIvme(W);
  alYaz(W);
  return W;
}
function alIvme(W) {
  W.C.forEach((c) => {
    c.ax = 0;
    c.ay = -W.g;
    if (W.ha) {
      const q = 0.886 * c.r * c.r * Math.hypot(c.vx, c.vy) / c.m;
      c.ax -= q * c.vx;
      c.ay -= q * c.vy;
    }
  });
  W.V.forEach((b) => {
    const p = W.C[b.i], q = b.j >= 0 ? W.C[b.j] : null, dx = p.x - (q ? q.x : b.x), dy = p.y - (q ? q.y : b.y), d = Math.hypot(dx, dy) || 1e-9, F = -b.k * (d - b.L) / d;
    p.ax += F * dx / p.m;
    p.ay += F * dy / p.m;
    if (q) {
      q.ax -= F * dx / q.m;
      q.ay -= F * dy / q.m;
    }
  });
}
function alTemas(W, c, y, h) {
  const k = clamp(((c.x - y.x1) * y.ex + (c.y - y.y1) * y.ey) / y.L2, 0, 1), dx = c.x - y.x1 - k * y.ex, dy = c.y - y.y1 - k * y.ey, d = Math.hypot(dx, dy);
  if (d >= c.r) return;
  const L = Math.sqrt(y.L2), nx = d > 1e-9 ? dx / d : -y.ey / L, ny = d > 1e-9 ? dy / d : y.ex / L, pen = c.r - d, vn = c.vx * nx + c.vy * ny;
  c.x += nx * pen;
  c.y += ny * pen;
  if (vn >= 0) return;
  const mu = c.t === "kutu" ? y.k : 0, sur = c.ts >= W.t - 2.5 * h, esik = Math.max(0.12, 2.5 * h * Math.hypot(c.ax, c.ay));
  let vt = -c.vx * ny + c.vy * nx, J = -vn, yn = 0;
  if (-vn > esik) {
    if (sur && c.yz !== y && c.nx * nx + c.ny * ny > 0.1) {
      vt = (vt < 0 ? -1 : 1) * Math.hypot(c.vx, c.vy);
      J = 0;
    } else {
      const s = Math.sqrt(Math.max(0, vn * vn - 2 * W.g * pen * ny));
      J = (1 + c.e) * s;
      yn = c.e * s;
      if (yn < 0.12) yn = 0;
      c.say++;
    }
  }
  const f = mu * J;
  if (Math.abs(vt) <= f) {
    vt = 0;
    if (c.v0 < 0.02 && !yn) {
      c.x = c.x0;
      c.y = c.y0;
    }
  } else vt -= Math.sign(vt) * f;
  c.vx = yn * nx - vt * ny;
  c.vy = yn * ny + vt * nx;
  if (c.hv && c.yer == null && ny > 0.5 && W.t > 0.02) c.yer = W.t;
  if (W.t <= 0.02 && !yn) c.hv = false;
  c.ts = W.t;
  c.yz = y;
  c.nx = nx;
  c.ny = ny;
  c.a = Math.atan2(-nx, ny);
  if (y.i >= 0) c.yuk[y.i] = Math.max(c.yuk[y.i] || 0, c.y - c.r);
}
function alCarp(W, p, q) {
  const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), R = p.r + q.r;
  if (d >= R) return;
  const nx = d > 1e-9 ? dx / d : 1, ny = d > 1e-9 ? dy / d : 0, a = 1 / p.m, b = 1 / q.m, pen = (R - d) / (a + b);
  p.x -= nx * pen * a;
  p.y -= ny * pen * a;
  q.x += nx * pen * b;
  q.y += ny * pen * b;
  const v = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
  if (v >= 0) return;
  const e = -v < 0.05 ? 0 : Math.min(p.e, q.e), J = -(1 + e) * v / (a + b), u = [Math.hypot(p.vx, p.vy), Math.hypot(q.vx, q.vy)];
  p.vx -= J * a * nx;
  p.vy -= J * a * ny;
  q.vx += J * b * nx;
  q.vy += J * b * ny;
  if (-v > 0.2 && W.carp.length < 60) W.carp.push({ t: W.t, i: p.i, j: q.i, e, u, v: [Math.hypot(p.vx, p.vy), Math.hypot(q.vx, q.vy)] });
}
function alAdim(W, h) {
  const C = W.C;
  C.forEach((c) => {
    c.x0 = c.x;
    c.y0 = c.y;
    c.v0 = Math.hypot(c.vx, c.vy);
    c.vx += c.ax * h / 2;
    c.vy += c.ay * h / 2;
    c.x += c.vx * h;
    c.y += c.vy * h;
  });
  W.I.forEach((b) => {
    b.gergin = false;
  });
  for (let n = 0; W.I.length && n < (W.I.length > 1 ? 16 : 4); n++) W.I.forEach((b) => {
    const p = C[b.i], q = b.j >= 0 ? C[b.j] : null, dx = p.x - (q ? q.x : b.x), dy = p.y - (q ? q.y : b.y), s = dx * dx + dy * dy - b.L * b.L;
    if (s <= 1e-12) return;
    let ox = p.x0 - (q ? q.x0 : b.x), oy = p.y0 - (q ? q.y0 : b.y);
    const w = 1 / p.m + (q ? 1 / q.m : 0);
    let u = dx * ox + dy * oy;
    if (u < 1e-6) {
      ox = dx;
      oy = dy;
      u = dx * dx + dy * dy;
    }
    const l = s / (2 * w * u);
    p.x -= l * ox / p.m;
    p.y -= l * oy / p.m;
    p.vx -= l * ox / p.m / h;
    p.vy -= l * oy / p.m / h;
    if (q) {
      q.x += l * ox / q.m;
      q.y += l * oy / q.m;
      q.vx += l * ox / q.m / h;
      q.vy += l * oy / q.m / h;
    }
    b.gergin = true;
  });
  alIvme(W);
  C.forEach((c) => {
    c.vx += c.ax * h / 2;
    c.vy += c.ay * h / 2;
  });
  for (let n = 0; W.I.length && n < (W.I.length > 1 ? 8 : 1); n++) W.I.forEach((b) => {
    if (!b.gergin) return;
    const p = C[b.i], q = b.j >= 0 ? C[b.j] : null, dx = p.x - (q ? q.x : b.x), dy = p.y - (q ? q.y : b.y), v = (p.vx - (q ? q.vx : 0)) * dx + (p.vy - (q ? q.vy : 0)) * dy;
    if (v <= 0) return;
    const k = v / (b.L * b.L * (1 / p.m + (q ? 1 / q.m : 0)));
    p.vx -= k * dx / p.m;
    p.vy -= k * dy / p.m;
    if (q) {
      q.vx += k * dx / q.m;
      q.vy += k * dy / q.m;
    }
  });
  W.t += h;
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) alCarp(W, C[i], C[j]);
  C.forEach((c) => {
    W.Y.forEach((y) => alTemas(W, c, y, h));
    c.sab = c.ts === W.t && Math.hypot(c.vx, c.vy) < 5e-3 && c.v0 < 0.02 ? c.sab + h : 0;
  });
  W.H.forEach((k) => {
    if (!k.v) {
      const c = C.find((c2) => Math.hypot(c2.x - k.x, c2.y - k.y) < c2.r + 0.22);
      if (c) k.v = { i: c.i, t: W.t, say: c.say, s0: c.s0 };
    }
  });
  W.B.forEach((b) => {
    if (b.j >= 0) return;
    const c = C[b.i];
    if (b.t === "ip") {
      const a = c.x0 - b.x, z = c.x - b.x;
      if (b.gergin && a < 0 && z >= 0) {
        b.gec.push(W.t - h * z / (z - a));
        if (b.gec.length > 1) b.per = b.gec[b.gec.length - 1] - b.gec[b.gec.length - 2];
      }
    } else {
      const v = (c.x - b.x) * c.vx + (c.y - b.y) * c.vy, y = v > 1e-7 ? 1 : v < -1e-7 ? -1 : b.yon;
      if (b.yon && y !== b.yon) {
        b.don++;
        b.gec.push(W.t);
        if (b.gec.length > 2) b.per = b.gec[b.gec.length - 1] - b.gec[b.gec.length - 3];
      }
      b.yon = y;
    }
  });
  if (W.t - W.son >= 1 / 30 - 1e-9) alYaz(W);
}
function alEnerji(W) {
  let ek = 0, ep = 0, ey = 0, px = 0;
  W.C.forEach((c) => {
    ek += 0.5 * c.m * (c.vx * c.vx + c.vy * c.vy);
    ep += c.m * W.g * (c.y - c.r);
    px += c.m * c.vx;
  });
  W.V.forEach((b) => {
    const p = W.C[b.i], q = b.j >= 0 ? W.C[b.j] : b, x = Math.hypot(p.x - q.x, p.y - q.y) - b.L;
    ey += 0.5 * b.k * x * x;
  });
  return { ek, ep, ey, px, top: ek + ep + ey };
}
function alYaz(W) {
  const e = alEnerji(W);
  if (W.e0 == null) W.e0 = e.top;
  W.son = W.t;
  W.K.push({ t: W.t, e, c: W.C.map((c) => [c.x, c.y - c.r, c.vx, c.vy]) });
  if (W.K.length > 1200) W.K.shift();
  if (!W.izt || W.t - W.izt >= 0.1 - 1e-9) {
    W.izt = W.t || 1e-9;
    W.C.forEach((c) => {
      if (!(c.sab > 0.2)) c.iz.push([c.x, c.y]);
      if (c.iz.length > 160) c.iz.shift();
    });
  }
}
const alC = (t, x, y, m, ek) => Object.assign({ t, x, y, m, e: t === "top" ? 0.8 : 0, vx: 0, vy: 0 }, ek || {}), alY = (x1, y1, x2, y2, k) => ({ x1, y1, x2, y2, k: k || 0 });
const alD = (o) => Object.assign({ c: [], y: [], b: [], h: [], g: "dunya", ha: 0, du: 1, kz: 0.3 }, o);
const alUst = (y, u, m) => {
  const dx = y.x2 - y.x1, dy = y.y2 - y.y1, L = Math.hypot(dx, dy), r = alR(m) * 100;
  let nx = dy / L, ny = -dx / L;
  if (ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  return [Math.round((y.x1 + dx * u + nx * r) * 100) / 100, Math.round((y.y1 + dy * u + ny * r) * 100) / 100];
};
const AL_R1 = alY(180, 330, 640, 600, 0.2), AL_R2 = [alY(80, 240, 420, 600), alY(560, 600, 900, 440)];
const alYer = (m) => Math.round((AL_Z - alR(m) * 100) * 100) / 100;
const AL_HAZIR = {
  egik: alD({ c: [alC("kutu", ...alUst(AL_R1, 0.12, 2), 2)], y: [AL_R1] }),
  dusme: alD({ c: [alC("top", 500, 120, 2)] }),
  atis: alD({ c: [alC("top", 130, 420 - alR(1) * 100, 1, { vx: 4, vy: 6 })], y: [alY(60, 420, 210, 420)], h: [{ x: 640, y: 300 }] }),
  carp: alD({ c: [alC("top", 200, alYer(4), 4, { vx: 4, e: 1 }), alC("top", 560, alYer(1), 1, { e: 1 })], du: 0 }),
  sar: alD({ c: [alC("top", 640, 330, 2)], b: [{ t: "ip", i: 0, j: -1, x: 500, y: 100, L: 269.26, k: 0 }] }),
  yay: alD({ c: [alC("kutu", 500, 490, 1)], b: [{ t: "yay", i: 0, j: -1, x: 500, y: 330, L: 160, k: 25 }] }),
  ramp: alD({ c: [alC("top", ...alUst(AL_R2[0], 0.1, 1), 1, { e: 0 })], y: AL_R2, kz: 0 })
};
const alAci = (y) => Math.atan2(Math.abs(y.y2 - y.y1), Math.abs(y.x2 - y.x1)) * 180 / Math.PI;
defSim({
  id: "alan",
  aspect: 0.88,
  lead: "Parçaları yerleştir, “Başlat”a dokun. Cisimden çıkan oku çekerek ilk hız ver. Grafik seçtiğin cismi izler.",
  tries: ["Aynı kutuyu 30° ve 60° eğimden bırak: aşağıda hızları nasıl değişti?", "Topu 45° ve 60° açıyla aynı hızda at: hangisi daha uzağa düştü?", "Yer çekimini Ay'ınkine çevir: sarkacın periyodu ne oldu?", "Hava direncini aç, ağır ve hafif topu birlikte bırak: şimdi de aynı anda mı düşüyorlar?"],
  note: "Net kuvvet varsa ivme vardır: <b>F = m·a</b>. Sürtünme yoksa mekanik enerji korunur, <b>m·g·h + ½·m·v²</b> sabit kalır. Dışarıdan net kuvvet yoksa <b>momentum</b> da korunur. Burada cisimler dönmez, toplara düzlemde sürtünme etki etmez ve düzlemden düzleme geçişte sürat değişmez sayılır.",
  gorev: [
    { q: "Ağır ve hafif topu aynı yükseklikten aynı anda bırak: hangisi önce düşüyor?", ip: "Toplardan birinin kütlesi öbürünün en az 3 katı olsun. Alt kenarlarını aynı yüksekliğe getir, ilk hız verme, hava direncini kapalı tut.", w: "Hava direnci yokken ikisi aynı anda düşer. Ağır topa daha büyük kuvvet etki eder ama onu hızlandırmak da o kadar zordur; ivme ikisinde de g olur.", el: 1, kur: alD({ c: [alC("top", 320, 260, 8, { e: 0.3 }), alC("top", 680, 140, 1, { e: 0.3 })] }), ok: (g) => !g.W.ha && g.W.g > 0 && g.W.C.some((a) => g.W.C.some((b) => a.m >= 3 * b.m && a.yer && b.yer && a.s0 === 0 && b.s0 === 0 && a.h0 > 1 && Math.abs(a.h0 - b.h0) < 0.25 && Math.abs(a.yer - b.yer) < 0.06)) },
    { q: "Eğimi en az 15° olan düzlemde kutuyu kaydırmadan durdur.", ip: "Düzleme dokun, sürtünme katsayısını artır ya da eğimi azalt. Sınır: k = tan α.", w: "Kutuyu aşağı çeken bileşen m·g·sin α, sürtünmenin en büyük değeri k·m·g·cos α'dır. k, tan α'dan büyük ya da ona eşitse kutu yerinde kalır; kütlesi önemli değildir.", el: 1, kur: alD({ c: [alC("kutu", ...alUst(AL_R1, 0.12, 2), 2)], y: [AL_R1] }), ok: (g) => g.W.g > 0 && g.W.C.some((c) => c.t === "kutu" && c.sab > 0.8 && c.yz && c.yz.i >= 0 && g.D.y[c.yz.i] && alAci(g.D.y[c.yz.i]) >= 14.9) },
    { q: "Duran topa çarpan top dursun, öbürü onun hızıyla gitsin.", ip: "İki topun kütlesi eşit, sıçraması 1 (tam esnek) olmalı.", w: "Tam esnek merkezî çarpışmada momentum da kinetik enerji de korunur. Kütleler eşitse toplar hızlarını değiştirir; bilardoda bunu görürsün.", el: 1, kur: alD({ c: [alC("top", 200, alYer(4), 4, { vx: 5, e: 0.5 }), alC("top", 560, alYer(1), 1, { e: 0.5 })], du: 0 }), ok: (g) => g.W.carp.some((k) => {
      const [a, b] = k.u[0] > k.u[1] ? [0, 1] : [1, 0];
      return k.u[a] > 0.5 && k.u[b] < 0.05 && k.v[a] < 0.06 * k.u[a] && k.v[b] > 0.94 * k.u[a];
    }) },
    { q: "İki cismi çarpıştır: birlikte gitsinler ve kinetik enerjinin tam yarısı ısıya dönüşsün.", ip: "Sıçrama 0 olunca cisimler ayrılmaz. Enerjinin ne kadarının kaybolacağını kütlelerin oranı belirler.", w: "Kenetlenmede momentum korunur ama kinetik enerji azalır. Duran cisme eşit kütleli cisim kenetlenirse hız yarıya, toplam kinetik enerji de yarıya iner.", el: 1, ok: (g) => g.W.carp.some((k) => {
      const m = [g.W.C[k.i].m, g.W.C[k.j].m], E = (v) => m[0] * v[0] * v[0] + m[1] * v[1] * v[1];
      return k.e === 0 && Math.min(k.u[0], k.u[1]) < 0.05 && Math.max(k.u[0], k.u[1]) > 0.5 && Math.abs(E(k.v) / E(k.u) - 0.5) < 0.03 && Math.abs(k.v[0] - k.v[1]) < 0.05 * k.v[0];
    }) },
    { q: "Topu havadan hedefe at; yolda hiçbir yere çarpmasın.", ip: "Topa dokun, çıkan oku çekip hızını ve yönünü ayarla. İzine bakıp düzelt.", w: "Eğik atışta yatay hız hiç değişmez, düşey hız her saniye g kadar değişir. Yol bu yüzden parabol olur.", el: 2, kur: alD({ c: [alC("top", 130, 420 - alR(1) * 100, 1, { vx: 3, vy: 3 })], y: [alY(60, 420, 210, 420)], h: [{ x: 760, y: 240 }] }), ok: (g) => g.W.H.some((h) => h.v && h.v.say === 0 && h.v.s0 > 0) },
    { q: "Sarkacın periyodunu 2 saniyeye ayarla.", ip: "İpe dokun, boyunu değiştir. Kütleyi de değiştirip bak: periyot etkileniyor mu?", w: "T = 2π√(L/g). Periyodu yalnız ipin boyu ve yer çekimi ivmesi belirler; g = 10 m/s² iken yaklaşık 1 metrelik sarkaç 2 saniyede salınır.", el: 2, kur: alD({ c: [alC("top", 640, 330, 2)], b: [{ t: "ip", i: 0, j: -1, x: 500, y: 100, L: 269.26, k: 0 }] }), ok: (g) => g.W.I.some((b) => b.per && Math.abs(b.per - 2) < 0.1) },
    { q: "Cismi yaya as, enerji grafiğini aç ve iki tam salınımı izle: hangisi sabit kalıyor?", ip: "“Yaylı sarkaç” düzenini aç, grafiği “Enerji” yap ve başlat.", w: "Kinetik ve potansiyel enerji sürekli birbirine dönüşür, toplamları (mekanik enerji) sabit kalır. Cisim denge noktasından geçerken en hızlıdır, uçlarda bir an durur.", el: 2, ok: (g) => g.gr === "en" && g.W.V.some((b) => b.don >= 4) },
    { q: "Topu bir rampadan bırak; karşı rampada bıraktığın yüksekliğe çıksın.", ip: "Karşı rampanın ucunu sürükleyip topun bırakıldığı yerden yükseğe çıkar.", w: "Sürtünme yoksa mekanik enerji korunur: top, rampanın eğimi ne olursa olsun aynı yüksekliğe çıkar. Galileo eylemsizliği bu deneyi düşünerek buldu.", el: 1, kur: alD({ c: [alC("top", ...alUst(AL_R2[0], 0.1, 1), 1, { e: 0 })], y: AL_R2, kz: 0 }), ok: (g) => g.W.C.some((c) => c.h0 > 0.8 && c.s0 === 0 && c.yuk.filter(Boolean).length > 1 && c.yuk.filter(Boolean).every((h) => h > 0.93 * c.h0)) }
  ],
  init(S) {
    let D = alD({}), W = alKur(D), sec = null, tut = null, kay = false, r = 0, p = 0, no = 0, acc = 0, taslak = null, golge = null, okundu = 0;
    const uz = (v) => clamp(Math.round(v / 10) * 10, 0, 1e3), uy = (v) => clamp(Math.round(v / 10) * 10, 10, AL_Z), R = (m) => alR(m) * 100;
    const say = (v, a, b, y) => kurSay(v, a, b, y, 100), dizi = (a, n, f) => (Array.isArray(a) ? a : []).slice(0, n).map(f).filter(Boolean);
    const temiz = (d) => {
      d = d || {};
      const c = (Array.isArray(d.c) ? d.c : []).slice(0, 12).map((q) => {
        q = q || {};
        const t = q.t === "kutu" ? "kutu" : "top", m = say(q.m, 0.5, 10, 1), o = { t, m, x: say(q.x, 0, 1e3, 500), y: say(q.y, 0, AL_Z, 300), e: say(q.e, 0, 1, 0), vx: say(q.vx, -30, 30, 0), vy: say(q.vy, -30, 30, 0) };
        return o;
      });
      return {
        c,
        y: dizi(d.y, 16, (q) => {
          if (!q) return null;
          const o = { x1: say(q.x1, 0, 1e3, 0), y1: say(q.y1, 0, AL_Z, 0), x2: say(q.x2, 0, 1e3, 0), y2: say(q.y2, 0, AL_Z, 0), k: say(q.k, 0, 1, 0) };
          return Math.hypot(o.x2 - o.x1, o.y2 - o.y1) < 20 ? null : o;
        }),
        b: dizi(d.b, 12, (q) => {
          if (!q || !c[q.i] || q.j !== -1 && (!c[q.j] || q.j === q.i)) return null;
          return { t: q.t === "yay" ? "yay" : "ip", i: q.i, j: q.j, x: say(q.x, 0, 1e3, 500), y: say(q.y, 0, AL_Z, 100), L: say(q.L, 20, 900, 200), k: say(q.k, 5, 300, 40) };
        }),
        h: dizi(d.h, 4, (q) => q && { x: say(q.x, 0, 1e3, 500), y: say(q.y, 0, AL_Z, 300) }),
        g: Object.prototype.hasOwnProperty.call(AL_YC, d.g) ? d.g : "dunya",
        ha: d.ha ? 1 : 0,
        du: d.du === 0 || d.du === false ? 0 : 1,
        kz: say(d.kz, 0, 1, 0.3)
      };
    };
    const al = () => JSON.parse(JSON.stringify(D)), adla = () => {
      K.ad("bas", !r ? "Başlat" : p ? "Devam et" : "Durdur");
    };
    const git = (z) => {
      let n = 0;
      while (W.t < z - AL_ADIM / 2 && n++ < AL_SURE * 1e3) alAdim(W, AL_ADIM);
    };
    const ver = (d, uzak) => {
      const o = sec, y = temiz(d), ayni = JSON.stringify(y) === JSON.stringify(D), adet = o ? D[o.t].length : 0;
      D = y;
      if (!ayni || !uzak) {
        sec = o && D[o.t].length === adet ? o : null;
        panel();
      }
      ["g", "kz"].forEach((k) => {
        if (S["set_" + k]) S["set_" + k](D[k]);
      });
      ["ha", "du"].forEach((k) => {
        if (S["set_" + k]) S["set_" + k](!!D[k]);
      });
      if (d && /^(hiz|yol|en)$/.test(d.gr) && S.set_gr) S.set_gr(d.gr);
      if (uzak && d && Number(d.r) > 0) {
        const z = clamp(Number(d.z) || 0, 0, AL_SURE);
        if (r !== d.r || !ayni || d.p && W.t > z + 15e-4) W = alKur(D);
        r = d.r;
        p = d.p ? 1 : 0;
        if (W.t < z) git(z);
      } else {
        r = p = 0;
        W = alKur(D);
      }
      acc = 0;
      adla();
    };
    const basaAl = () => {
      r = p = 0;
      acc = 0;
      W = alKur(D);
      adla();
    }, basla = () => {
      if (!D.c.length) return toast("Önce alana bir cisim koy.");
      if (!r) {
        r = ++no + Math.floor(Math.random() * 1e6);
        p = 0;
        W = alKur(D);
        acc = 0;
        if (sec && sec.t !== "c") {
          sec = null;
          panel();
        }
      } else p = p ? 0 : 1;
      adla();
    };
    const M = kurSvg, K = kurTez(S, {
      araclar: [["sec", "Seç", M('<path d="M11 3.5v15l4-3.6 2.6 5.6 2.6-1.2-2.6-5.500 5.400-.5Z"/>')], ["top", "Top", M('<circle cx="16" cy="12" r="7.500"/><path d="M12 9.500a5 5 0 0 1 3-2.500"/>')], ["kutu", "Kutu", M('<rect x="9" y="5" width="14" height="14" rx="2"/>')], ["yol", "Düzlem", M('<path d="M4 6 28 19H4Z"/>')], ["ip", "İp", M('<path d="M11 3h10M16 3v11"/><circle cx="16" cy="17.500" r="3.500"/>')], ["yay", "Yay", M('<path d="M11 2h10M16 2v2.500l4 1.500-8 3 8 3-8 3 4 1.500V19"/><rect x="12.500" y="19" width="7" height="4"/>')], ["hed", "Hedef", M('<circle cx="16" cy="12" r="8.500"/><circle cx="16" cy="12" r="3.500"/>')], ["sil", "Sil", M('<path d="M9 7h14M13 7V4.500h6V7M11 7l1 13h8l1-13"/>')]],
      dug: [["bas", "Başlat", () => basla()], ["basa", "Başa al", () => basaAl()]],
      ilk: "sec",
      al,
      ver,
      bos: () => Object.assign(alD({}), { g: D.g, ha: D.ha, du: D.du, kz: D.kz }),
      hazir: [["Eğik düzlem", AL_HAZIR.egik], ["Serbest düşme", AL_HAZIR.dusme], ["Eğik atış", AL_HAZIR.atis], ["Esnek çarpışma", AL_HAZIR.carp], ["Sarkaç", AL_HAZIR.sar], ["Yaylı sarkaç", AL_HAZIR.yay], ["İki rampa", AL_HAZIR.ramp]],
      secildi: (a) => {
        taslak = golge = null;
        if (a !== "sec") {
          sec = null;
          panel();
        }
      }
    });
    S.choice("gr", "Grafik", [["hiz", "Hız"], ["yol", "Konum"], ["en", "Enerji"]], "hiz");
    S.choice("g", "Yer çekimi ivmesi (m/s²)", Object.keys(AL_YC).map((k) => [k, AL_YC[k][0]]), "dunya");
    S.slider("kz", "Zeminin sürtünme katsayısı", 0, 1, 0.05, 0.3);
    S.toggle("ha", "Hava direnci", false);
    S.toggle("du", "Kenarlarda duvar", true);
    S.toggle("ok", "Hız oklarını göster", true);
    S.toggle("yv", "Ağır çekim", false);
    const degisti = () => {
      r = p = 0;
      W = alKur(D);
      adla();
    }, bitti = () => {
      degisti();
      K.kayit();
    };
    let bek = 0;
    const sonra = () => {
      degisti();
      clearTimeout(bek);
      bek = setTimeout(K.kayit, 350);
    };
    const secili = (t) => sec && sec.t === t ? D[t][sec.i] : null, uclar = (b) => [D.c[b.i], b.j >= 0 ? D.c[b.j] : b];
    const cSil = (i) => {
      D.c.splice(i, 1);
      D.b = D.b.filter((b) => b.i !== i && b.j !== i);
      D.b.forEach((b) => {
        if (b.i > i) b.i--;
        if (b.j > i) b.j--;
      });
    };
    const silS = (o) => {
      if (o.t === "c") cSil(o.i);
      else D[o.t].splice(o.i, 1);
      sec = null;
      panel();
      bitti();
    };
    const oturt = (c) => {
      const q = R(c.m);
      c.x = clamp(c.x, q, 1e3 - q);
      c.y = clamp(c.y, q, AL_Z - q);
      if (c.y > AL_Z - q - 24) c.y = AL_Z - q;
      let en = null;
      D.y.forEach((y) => {
        const ex = y.x2 - y.x1, ey = y.y2 - y.y1, k = clamp(((c.x - y.x1) * ex + (c.y - y.y1) * ey) / (ex * ex + ey * ey), 0, 1), dx = c.x - y.x1 - k * ex, dy = c.y - y.y1 - k * ey, d = Math.hypot(dx, dy);
        if (d < q + 24 && k > 0 && k < 1 && (!en || d < en.d)) en = { d, k, y };
      });
      if (en) {
        const [x, y] = alUst(en.y, en.k, c.m);
        c.x = clamp(x, q, 1e3 - q);
        c.y = Math.min(y, AL_Z - q);
      }
      c.x = say(c.x, 0, 1e3, 500);
      c.y = say(c.y, 0, AL_Z, 300);
      D.b.forEach((b) => {
        if (b.t === "ip" && (D.c[b.i] === c || D.c[b.j] === c)) {
          const [a, z] = uclar(b);
          b.L = say(Math.hypot(a.x - z.x, a.y - z.y), 20, 900, 200);
        }
      });
    };
    const panel = () => {
      const o = sec;
      K.panel(o ? (kutu) => {
        const b = document.createElement("p"), q = D[o.t][o.i];
        b.className = "f-h";
        b.textContent = o.t === "c" ? q.t === "top" ? "Top" : "Kutu" : o.t === "y" ? "Düzlem" : o.t === "h" ? "Hedef" : q.t === "ip" ? "İp" : "Yay";
        kutu.appendChild(b);
        if (o.t === "c") {
          S.slider("p_m", "Kütle", 0.5, 10, 0.5, q.m, (x) => nf(x, 1) + " kg");
          S.slider("p_s", "İlk hız", 0, 20, 0.5, Math.round(Math.hypot(q.vx, q.vy) * 2) / 2, (x) => nf(x, 1) + " m/s");
          S.slider("p_y", "Hızın yönü", -180, 180, 5, Math.round(Math.atan2(q.vy, q.vx) * 36 / Math.PI) * 5, (x) => nf(x, 0) + "°");
          S.slider("p_e", "Sıçrama (0 sekmez, 1 tam esnek)", 0, 1, 0.1, q.e, (x) => nf(x, 1));
        }
        if (o.t === "y") {
          S.slider("p_a", "Eğim açısı", 0, 90, 1, Math.round(alAci(q)), (x) => x + "°");
          S.slider("p_k", "Sürtünme katsayısı (kutuya etki eder)", 0, 1, 0.05, q.k, (x) => nf(x, 2));
        }
        if (o.t === "b" && q.t === "ip") S.slider("p_L", "İpin boyu", 30, 500, 5, q.L, (x) => nf(x / 100, 2) + " m");
        if (o.t === "b" && q.t === "yay") {
          S.slider("p_k", "Yay sabiti", 5, 300, 5, q.k, (x) => x + " N/m");
          S.slider("p_L", "Yayın doğal boyu", 30, 500, 5, q.L, (x) => nf(x / 100, 2) + " m");
        }
        S.button("Sil", () => silS(o));
      } : null);
    };
    S.changed = (id) => {
      if (id === "ok" || id === "yv") return;
      if (id === "gr") return;
      if (id === "g" || id === "kz") {
        D[id] = S.vals[id];
        return sonra();
      }
      if (id === "ha" || id === "du") {
        D[id] = S.vals[id] ? 1 : 0;
        return bitti();
      }
      const o = sec;
      if (!o) return;
      const q = D[o.t][o.i], v = S.vals;
      if (id === "p_m") {
        const alt = q.y + R(q.m);
        q.m = v.p_m;
        q.y = say(alt - R(q.m), 0, AL_Z, 300);
        if (D.y.length) oturt(q);
      }
      if (id === "p_e") q.e = v.p_e;
      if (id === "p_s" || id === "p_y") {
        const a = v.p_y * Math.PI / 180;
        q.vx = say(v.p_s * Math.cos(a), -30, 30, 0);
        q.vy = say(v.p_s * Math.sin(a), -30, 30, 0);
      }
      if (id === "p_k") q.k = v.p_k;
      if (id === "p_a") {
        const L = Math.hypot(q.x2 - q.x1, q.y2 - q.y1), alt = q.y1 > q.y2 ? ["x1", "y1", "x2", "y2"] : ["x2", "y2", "x1", "y1"], s = Math.sign(q[alt[2]] - q[alt[0]]) || 1, a = v.p_a * Math.PI / 180;
        q[alt[2]] = say(q[alt[0]] + s * L * Math.cos(a), 0, 1e3, 0);
        q[alt[3]] = say(q[alt[1]] - L * Math.sin(a), 0, AL_Z, 0);
      }
      if (id === "p_L") {
        q.L = v.p_L;
        if (q.t === "ip" && q.j < 0) {
          const c = D.c[q.i], dx = c.x - q.x, dy = c.y - q.y, d = Math.hypot(dx, dy) || 1;
          c.x = say(q.x + dx / d * q.L, 0, 1e3, 500);
          c.y = say(q.y + dy / d * q.L, 0, AL_Z - R(c.m), 300);
          q.L = say(Math.hypot(c.x - q.x, c.y - q.y), 20, 900, 200);
        }
      }
      sonra();
    };
    const ucuz = (x, y, a, b, c, d) => {
      const ex = c - a, ey = d - b, k = clamp(((x - a) * ex + (y - b) * ey) / (ex * ex + ey * ey || 1), 0, 1);
      return Math.hypot(x - a - k * ex, y - b - k * ey);
    };
    const bulC = (x, y, pay) => {
      let e = -1, m = 1e9;
      const C = r ? W.C.map((c) => ({ x: c.x * 100, y: AL_Z - c.y * 100, m: c.m })) : D.c;
      C.forEach((c, i) => {
        const d = Math.hypot(c.x - x, c.y - y) - R(c.m);
        if (d < (pay || 26) && d < m) {
          m = d;
          e = i;
        }
      });
      return e;
    };
    const bul = (x, y) => {
      const i = bulC(x, y);
      if (i >= 0) return { t: "c", i };
      if (r) return null;
      let e = null, m = 30;
      D.h.forEach((h, i2) => {
        if (Math.hypot(h.x - x, h.y - y) < 46) e = { t: "h", i: i2 };
      });
      if (e) return e;
      D.b.forEach((b, i2) => {
        const [a, z] = uclar(b), d = ucuz(x, y, a.x, a.y, z.x, z.y);
        if (d < m) {
          m = d;
          e = { t: "b", i: i2 };
        }
      });
      D.y.forEach((q, i2) => {
        const d = ucuz(x, y, q.x1, q.y1, q.x2, q.y2);
        if (d < m) {
          m = d;
          e = { t: "y", i: i2 };
        }
      });
      return e;
    };
    const okUcu = (c) => {
      const v = Math.hypot(c.vx, c.vy);
      return v ? { x: c.x + c.vx * AL_OK, y: c.y - c.vy * AL_OK } : { x: c.x + (c.x > 900 ? -1 : 1) * (R(c.m) + 40), y: c.y };
    };
    const tutamak = () => {
      if (!sec || r) return [];
      const q = D[sec.t][sec.i];
      if (sec.t === "c") return [__spreadValues({ k: "v" }, okUcu(q))];
      if (sec.t === "y") return [{ k: 1, x: q.x1, y: q.y1 }, { k: 2, x: q.x2, y: q.y2 }];
      if (sec.t === "b" && q.j < 0) return [{ k: "b", x: q.x, y: q.y }];
      return [];
    };
    const bagla = (t, a, b) => {
      if (D.b.length >= 12) return toast("En çok 12 ip ve yay konabilir.");
      const c = D.c[a.i], z = b.i >= 0 ? D.c[b.i] : b, L = Math.hypot(c.x - z.x, c.y - z.y);
      if (L < 20) return;
      D.b.push({ t, i: a.i, j: b.i >= 0 ? b.i : -1, x: b.i >= 0 ? 0 : b.x, y: b.i >= 0 ? 0 : b.y, L: say(L, 20, 900, 200), k: 40 });
      sec = { t: "b", i: D.b.length - 1 };
      K.sec("sec");
      panel();
      bitti();
    };
    const metre = (x, y) => {
      const c = D.c[bulC(x, y, 34)], i = bulC(x, y, 34);
      return c ? { i, x: c.x, y: c.y } : { i: -1, x: uz(x), y: uy(y) };
    };
    D = temiz(AL_HAZIR.egik);
    W = alKur(D);
    K.basla();
    panel();
    const X = (v) => v * 100, Y = (v) => AL_Z - v * 100, ucgen = (x, y) => {
      const g = S.g;
      g.fillStyle = S.c.ink2;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 14, y - 20);
      g.lineTo(x + 14, y - 20);
      g.closePath();
      g.fill();
      S.line(x - 20, y - 21, x + 20, y - 21, S.c.ink2, 5);
    };
    const yayCiz = (a, b, renk) => {
      const g = S.g, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, n = 11;
      g.save();
      g.translate(a.x, a.y);
      g.rotate(Math.atan2(dy, dx));
      g.strokeStyle = renk;
      g.lineWidth = 5;
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(L * 0.08, 0);
      for (let i = 0; i < n; i++) g.lineTo(L * (0.08 + 0.84 * (i + 0.5) / n), i % 2 ? 13 : -13);
      g.lineTo(L * 0.92, 0);
      g.lineTo(L, 0);
      g.stroke();
      g.restore();
    };
    const duzlem = (q, on) => {
      const g = S.g, c = S.c, dx = q.x2 - q.x1, dy = q.y2 - q.y1, L = Math.hypot(dx, dy) || 1;
      S.line(q.x1, q.y1, q.x2, q.y2, on ? c.brand : c.ink2, 10);
      g.save();
      g.strokeStyle = c.ink2;
      g.globalAlpha = 0.7;
      g.lineWidth = 3;
      const n = Math.round(L / lerp(60, 14, q.k)), nx = -dy / L, ny = dx / L, s = ny < 0 ? -1 : 1;
      if (q.k > 0) for (let i = 1; i < n; i++) {
        const x = q.x1 + dx * i / n, y = q.y1 + dy * i / n;
        g.beginPath();
        g.moveTo(x + s * nx * 5, y + s * ny * 5);
        g.lineTo(x + s * nx * 15, y + s * ny * 15);
        g.stroke();
      }
      g.restore();
    };
    const cisim = (c, x, y, a, i) => {
      const g = S.g, q = R(c.m), renk = AL_RENK[i % AL_RENK.length];
      if (c.t === "top") {
        S.circle(x, y, q, renk);
        g.save();
        g.globalAlpha = 0.35;
        S.circle(x - q * 0.32, y - q * 0.34, q * 0.3, "#fff");
        g.restore();
      } else {
        g.save();
        g.translate(x, y);
        g.rotate(-a);
        g.fillStyle = renk;
        S.rr(-q, -q, 2 * q, 2 * q, 7);
        g.fill();
        g.globalAlpha = 0.3;
        g.strokeStyle = "#fff";
        g.lineWidth = 3;
        g.strokeRect(-q + 7, -q + 7, 2 * q - 14, 2 * q - 14);
        g.restore();
      }
      S.text(nf(c.m, 1), x, y + 1, { size: 20, fixed: true, align: "center", base: "middle", weight: 900, color: "#fff" });
    };
    const egim = (c) => {
      let e = null;
      D.y.forEach((y) => {
        const d = ucuz(c.x, c.y, y.x1, y.y1, y.x2, y.y2);
        if (d < R(c.m) + 3 && (!e || d < e[0])) e = [d, y];
      });
      return e ? Math.atan2(-(e[1].y2 - e[1].y1), e[1].x2 - e[1].x1) : 0;
    };
    const bas = (n) => {
      const u = Math.pow(10, Math.floor(Math.log10(n))), q = n / u;
      return (q > 5 ? 10 : q > 2 ? 5 : q > 1 ? 2 : 1) * u;
    };
    const GR = { hiz: ["Hız (m/s)", [["Yatay", 2], ["Düşey", 3]]], yol: ["Konum (m)", [["Yatay", 0], ["Yükseklik", 1]]], en: ["Enerji (J)", [["Kinetik", (q) => q.e.ek], ["Potansiyel", (q) => q.e.ep + q.e.ey], ["Toplam", (q) => q.e.top]]] };
    const grafik = () => {
      const c = S.c, g = S.g, [ad, L] = GR[S.vals.gr], i = sec && sec.t === "c" ? sec.i : 0, renk = [c.dark ? "#9B82F5" : "#6B4BD6", c.dark ? "#D9833B" : "#C96208", c.ink], kutu = [96, 690, 880, 160];
      g.fillStyle = c.bg2;
      g.fillRect(0, 634, 1e3, S.H - 634);
      S.text(ad, 20, 662, { size: 20, weight: 900, base: "middle" });
      let x = 20;
      S.font(20 * S.ts, 900);
      x += g.measureText(ad).width + 30;
      L.forEach((l, k) => {
        S.circle(x + 6, 662, 8, renk[k]);
        S.text(l[0], x + 22, 662, { size: 19, base: "middle", weight: 800 });
        S.font(19 * S.ts, 800);
        x += g.measureText(l[0]).width + 52;
      });
      if (S.vals.gr !== "en" && D.c.length > 1) {
        const t = D.c[i] ? (D.c[i].t === "top" ? "Top" : "Kutu") + ", " + nf(D.c[i].m, 1) + " kg" : "";
        S.circle(986 - 12, 662, 9, AL_RENK[i % AL_RENK.length]);
        S.text(t, 954, 662, { size: 18, base: "middle", align: "right", color: c.ink2, weight: 800 });
      }
      const T = W.t, a = Math.max(0, T - 12), b = Math.max(4, T), Q = W.K.filter((q) => q.t >= a - 0.05 && (S.vals.gr === "en" || q.c[i])), f = (l, q) => typeof l[1] === "function" ? l[1](q) : q.c[i][l[1]];
      let lo = 0, hi = 0;
      Q.forEach((q) => L.forEach((l) => {
        const v = f(l, q);
        if (v < lo) lo = v;
        if (v > hi) hi = v;
      }));
      if (hi - lo < 1) hi = lo + 1;
      const pay = (hi - lo) * 0.06;
      if (lo < 0) lo -= pay;
      hi += pay;
      const gy = bas((hi - lo) / 3.2), A = S.axes(kutu, [a, b], [lo, hi], { gx: b - a > 6 ? 2 : 1, gy, tx: b - a > 6 ? 2 : 1, ty: gy, fx: (v) => nf(v, 0) + " s" });
      if (!r) return S.text("Başlat'a dokun, grafik burada çizilsin", 536, 762, { size: 22, align: "center", base: "middle", color: c.ink2, bg: c.bg2 });
      A.clip(() => L.forEach((l, k) => {
        g.strokeStyle = renk[k];
        g.lineWidth = k === 2 ? 6 : 5;
        g.lineJoin = "round";
        g.beginPath();
        Q.forEach((q, j) => {
          const u = A.X(q.t), w = A.Y(f(l, q));
          if (j) g.lineTo(u, w);
          else g.moveTo(u, w);
        });
        g.stroke();
      }));
    };
    const inst = {
      al: () => Object.assign(al(), { gr: S.vals.gr }, r ? { r, p, z: Math.round(W.t * 1e3) / 1e3 } : {}),
      ver: K.ver,
      kur: K.ac,
      gor: () => ({ D, W, gr: S.vals.gr, r }),
      tus(e) {
        if (K.tus(e)) return true;
        if (e.key === " " || e.key === "Enter") {
          basla();
          labOyna("h");
          return true;
        }
        if ((e.key === "Delete" || e.key === "Backspace") && sec && !r) {
          silS(sec);
          return true;
        }
        const y = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key], c = !r && secili("c");
        if (y && c) {
          c.x += y[0];
          c.y += y[1];
          if (y[1]) {
            c.y = clamp(c.y, R(c.m), AL_Z - R(c.m));
          } else oturt(c);
          bitti();
          return true;
        }
        return false;
      },
      ust(x, y) {
        golge = (K.arac === "top" || K.arac === "kutu") && y < AL_Z ? { t: K.arac, x, y, m: 2 } : null;
      },
      down(x, y) {
        kay = false;
        golge = null;
        if (y > 640) return false;
        const a = K.arac;
        if (a !== "sec" && r) basaAl();
        if (a === "top" || a === "kutu") {
          if (D.c.length >= 12) {
            toast("En çok 12 cisim konabilir.");
            return false;
          }
          const c = alC(a, uz(x), uy(y), 2);
          D.c.push(c);
          K.sec("sec");
          sec = { t: "c", i: D.c.length - 1 };
          oturt(c);
          degisti();
          panel();
          tut = { t: "c", dx: 0, dy: 0, yeni: true };
          return true;
        }
        if (a === "hed") {
          if (D.h.length >= 4) {
            toast("En çok 4 hedef konabilir.");
            return false;
          }
          D.h.push({ x: uz(x), y: uy(y) });
          K.sec("sec");
          sec = { t: "h", i: D.h.length - 1 };
          panel();
          degisti();
          tut = { t: "h", dx: 0, dy: 0, yeni: true };
          return true;
        }
        if (a === "yol") {
          if (D.y.length >= 16) {
            toast("En çok 16 düzlem konabilir.");
            return false;
          }
          taslak = { t: "yol", x1: uz(x), y1: uy(y), x2: uz(x), y2: uy(y), k: 0.2 };
          tut = { t: "yol" };
          return true;
        }
        if (a === "ip" || a === "yay") {
          if (!D.c.length) {
            toast("Önce bir top ya da kutu koy, sonra " + (a === "ip" ? "ipi" : "yayı") + " ondan çek.");
            return false;
          }
          const m = metre(x, y);
          taslak = { t: a, a: m, b: m };
          tut = { t: "bag" };
          return true;
        }
        if (a === "sil") {
          const o2 = bul(x, y);
          if (o2) silS(o2);
          return false;
        }
        const h = tutamak().map((h2) => [Math.hypot(h2.x - x, h2.y - y), h2]).filter((h2) => h2[0] < 44).sort((a2, b) => a2[0] - b[0])[0], o = bul(x, y);
        if (h && !(o && o.t === "c" && sec.t === "c" && o.i === sec.i && h[0] > 26)) {
          tut = { t: "tut", k: h[1].k };
          return true;
        }
        if (!o) {
          if (sec) {
            sec = null;
            panel();
          }
          return false;
        }
        if (!sec || sec.t !== o.t || sec.i !== o.i) {
          sec = o;
          panel();
        }
        if (r) return false;
        const q = D[o.t][o.i];
        tut = { t: o.t, x, y, dx: (q.x || 0) - x, dy: (q.y || 0) - y, q: Object.assign({}, q) };
        return true;
      },
      move(x, y) {
        if (!tut) return;
        const q = sec && D[sec.t][sec.i];
        if (tut.t === "yol") {
          taslak.x2 = uz(x);
          taslak.y2 = uy(y);
          return;
        }
        if (tut.t === "bag") {
          taslak.b = metre(x, y);
          return;
        }
        if (tut.t === "tut") {
          kay = true;
          if (tut.k === "v") {
            const vx = (x - q.x) / AL_OK, vy = (q.y - y) / AL_OK, v = Math.hypot(vx, vy);
            if (v * AL_OK < R(q.m) + 6) {
              q.vx = q.vy = 0;
            } else {
              const s = Math.min(20, Math.round(v * 2) / 2), a = Math.round(Math.atan2(vy, vx) * 36 / Math.PI) * 5 * Math.PI / 180;
              q.vx = say(s * Math.cos(a), -30, 30, 0);
              q.vy = say(s * Math.sin(a), -30, 30, 0);
            }
            if (S.set_p_s) {
              S.set_p_s(Math.round(Math.hypot(q.vx, q.vy) * 2) / 2);
              S.set_p_y(Math.round(Math.atan2(q.vy, q.vx) * 36 / Math.PI) * 5);
            }
          } else if (tut.k === "b") {
            q.x = uz(x);
            q.y = uy(y);
            if (q.t === "ip") {
              const c = D.c[q.i];
              q.L = say(Math.hypot(c.x - q.x, c.y - q.y), 20, 900, 200);
            }
          } else {
            const a = tut.k === 1 ? 2 : 1;
            if (Math.hypot(uz(x) - q["x" + a], uy(y) - q["y" + a]) >= 30) {
              q["x" + tut.k] = uz(x);
              q["y" + tut.k] = uy(y);
              if (S.set_p_a) S.set_p_a(Math.round(alAci(q)));
            }
          }
          degisti();
          return K.gecici();
        }
        if (!kay && !tut.yeni && Math.hypot(x - tut.x, y - tut.y) < 14) return;
        kay = true;
        if (tut.t === "c") {
          q.x = uz(x + tut.dx);
          q.y = uy(y + tut.dy);
          oturt(q);
        } else if (tut.t === "h") {
          q.x = uz(x + tut.dx);
          q.y = uy(y + tut.dy);
        } else if (tut.t === "y") {
          const k = tut.q, dx = clamp(Math.round((x - tut.x) / 10) * 10, -Math.min(k.x1, k.x2), 1e3 - Math.max(k.x1, k.x2)), dy = clamp(Math.round((y - tut.y) / 10) * 10, -Math.min(k.y1, k.y2), AL_Z - Math.max(k.y1, k.y2));
          q.x1 = k.x1 + dx;
          q.x2 = k.x2 + dx;
          q.y1 = k.y1 + dy;
          q.y2 = k.y2 + dy;
        } else return;
        degisti();
        K.gecici();
      },
      up(vaz) {
        const t = tut, a = taslak;
        tut = taslak = null;
        if (!t || vaz === true) return;
        if (t.t === "yol") {
          if (Math.hypot(a.x2 - a.x1, a.y2 - a.y1) < 40) {
            a.x2 = a.x1 > 600 ? a.x1 - 300 : a.x1 + 300;
            a.y2 = Math.min(AL_Z, a.y1 + 180);
            if (a.y2 - a.y1 < 60) a.y1 = a.y2 - 180;
          }
          D.y.push({ x1: a.x1, y1: a.y1, x2: a.x2, y2: a.y2, k: a.k });
          K.sec("sec");
          sec = { t: "y", i: D.y.length - 1 };
          panel();
          return bitti();
        }
        if (t.t === "bag") {
          let { a: u, b: v } = a;
          if (u.i < 0 && v.i < 0) return toast("Bir ucu topa ya da kutuya değmeli: cisimden başlayıp çek.");
          if (u.i < 0) [u, v] = [v, u];
          if (u.i === v.i) v = { i: -1, x: uz(u.x), y: Math.max(40, uy(u.y - 220)) };
          return bagla(a.t, u, v);
        }
        if (kay || t.yeni) bitti();
      },
      draw(dt) {
        const g = S.g, c = S.c;
        if (r && !p) {
          acc += dt * (S.vals.yv ? 0.25 : 1);
          let n = 0;
          while (acc >= AL_ADIM && n++ < 60) {
            alAdim(W, AL_ADIM);
            acc -= AL_ADIM;
          }
          if (acc > 0.06) acc = 0;
          if (W.t >= AL_SURE) {
            p = 1;
            adla();
          }
        }
        for (let m = 1; m < 6; m++) {
          S.line(0, Y(m), 1e3, Y(m), c.line, 1.5);
          S.text(m + " m", 8, Y(m) - 6, { size: 16, color: c.ink2, weight: 700 });
        }
        g.fillStyle = c.line;
        g.fillRect(0, AL_Z, 1e3, 34);
        S.line(0, AL_Z, 1e3, AL_Z, c.ink2, 4);
        for (let m = 1; m < 10; m++) S.line(X(m), AL_Z, X(m), AL_Z + 12, c.ink2, 3);
        if (D.kz > 0) {
          g.save();
          g.globalAlpha = 0.55;
          const n = Math.round(1e3 / lerp(60, 14, D.kz));
          for (let i2 = 1; i2 < n; i2++) S.line(1e3 * i2 / n, AL_Z + 16, 1e3 * i2 / n - 8, AL_Z + 28, c.ink2, 2.5);
          g.restore();
        }
        if (D.du) {
          S.line(3, 0, 3, AL_Z, c.ink2, 6);
          S.line(997, 0, 997, AL_Z, c.ink2, 6);
        }
        const kos = !!r, yer = (i2) => kos ? { x: X(W.C[i2].x), y: Y(W.C[i2].y) } : D.c[i2];
        D.h.forEach((h, i2) => {
          const v = kos && W.H[i2] && W.H[i2].v;
          if (v) {
            const q = g.createRadialGradient(h.x, h.y, 8, h.x, h.y, 60);
            q.addColorStop(0, "rgba(47,185,110,.6)");
            q.addColorStop(1, "rgba(47,185,110,0)");
            S.circle(h.x, h.y, 60, q);
          }
          S.circle(h.x, h.y, 24, v ? c.ok : c.bg, v ? c.ok : c.danger, 5);
          S.circle(h.x, h.y, 11, null, v ? "#fff" : c.danger, 4);
        });
        D.y.forEach((q, i2) => {
          duzlem(q, sec && sec.t === "y" && sec.i === i2);
          const a = alAci(q);
          if (a > 2 && a < 88 && (!kos || D.y.length < 3)) {
            const alt = q.y1 > q.y2 ? [q.x1, q.y1, q.x2] : [q.x2, q.y2, q.x1], s = Math.sign(alt[2] - alt[0]), o = a * Math.PI / 360, u = 60 + 1100 / Math.max(a, 12);
            S.text(nf(a, 0) + "°", alt[0] + s * u * Math.cos(o), alt[1] - u * Math.sin(o), { size: 18, align: "center", base: "middle", weight: 800, color: c.ink2, bg: c.bg });
          }
        });
        if (taslak && taslak.t === "yol") duzlem(taslak, true);
        if (kos) W.C.forEach((q, i2) => {
          g.save();
          g.globalAlpha = 0.55;
          q.iz.forEach((z) => S.circle(X(z[0]), Y(z[1]), 5, AL_RENK[i2 % AL_RENK.length]));
          g.restore();
        });
        D.b.forEach((b, i2) => {
          const a = yer(b.i), z = b.j >= 0 ? yer(b.j) : b, on = sec && sec.t === "b" && sec.i === i2;
          if (b.t === "yay") yayCiz(z, a, on ? c.brand : c.ink2);
          else {
            const G = !kos || W.B[i2] && Math.hypot(a.x - z.x, a.y - z.y) > b.L - 3;
            if (G) S.line(z.x, z.y, a.x, a.y, on ? c.brand : c.ink, 4);
            else {
              g.strokeStyle = on ? c.brand : c.ink;
              g.lineWidth = 4;
              const d = Math.hypot(a.x - z.x, a.y - z.y), s = Math.sqrt(Math.max(0, b.L * b.L - d * d)) * 0.6;
              g.beginPath();
              g.moveTo(z.x, z.y);
              g.quadraticCurveTo((a.x + z.x) / 2, (a.y + z.y) / 2 + s, a.x, a.y);
              g.stroke();
            }
          }
          if (b.j < 0) ucgen(b.x, b.y);
        });
        if (taslak && taslak.b) {
          const { a, b } = taslak;
          S.line(a.x, a.y, b.x, b.y, c.brand, 4, [10, 8]);
          [a, b].forEach((q) => S.circle(q.x, q.y, q.i >= 0 ? 12 : 8, c.brand));
        }
        D.c.forEach((q, i2) => {
          const z = yer(i2);
          cisim(q, z.x, z.y, kos ? W.C[i2].a : egim(q), i2);
          if (sec && sec.t === "c" && sec.i === i2) S.circle(z.x, z.y, R(q.m) * (q.t === "kutu" ? 1.45 : 1) + 8, null, c.brand, 4);
          const v = kos ? W.C[i2] : q, s = Math.hypot(v.vx, v.vy);
          if (s > 0.05 && (kos ? S.vals.ok : true)) S.arrow(z.x, z.y, z.x + v.vx * AL_OK, z.y - v.vy * AL_OK, c.dark ? "#5CD396" : "#1F8A5B", 6);
          if (kos && W.C[i2].yer && W.C[i2].h0 > 0.3) S.text(nf(W.C[i2].yer, 2) + " s", z.x, z.y - R(q.m) - 22, { size: 18, align: "center", base: "middle", weight: 800, bg: c.bg });
        });
        if (golge) {
          g.save();
          g.globalAlpha = 0.4;
          cisim(golge, golge.x, golge.y, 0, D.c.length);
          g.restore();
        }
        tutamak().forEach((h) => {
          S.circle(h.x, h.y, 17, h.k === "v" ? c.dark ? "#5CD396" : "#1F8A5B" : c.brand, c.bg, 5);
          if (h.k === "v") S.text("hız", h.x, h.y - 32, { size: 18, align: "center", base: "middle", weight: 800, bg: c.bg });
        });
        if (!D.c.length && !D.y.length) S.text("Aşağıdan top ya da kutu seç, alana dokun", 500, 280, { size: 26, align: "center", base: "middle", color: c.ink2, bg: c.bg });
        grafik();
        if (r && !p && S.t - okundu < 0.12) return;
        okundu = S.t;
        const E = alEnerji(W), i = sec && sec.t === "c" ? sec.i : 0, C = W.C[i], L = [["Süre", nf(W.t, 1) + " s", "hl"]], kayip = W.e0 - E.top;
        if (C) L.push(["Sürat", nf(Math.hypot(C.vx, C.vy), 1) + " m/s"], ["Yükseklik", nf(Math.max(0, C.y - C.r), 2) + " m"]);
        if (sec && sec.t === "b" && W.B[sec.i] && W.B[sec.i].per) L.push(["Periyot", nf(W.B[sec.i].per, 2) + " s"]);
        else {
          const b = W.B.find((b2) => b2.per);
          if (b) L.push(["Periyot", nf(b.per, 2) + " s"]);
        }
        if (C) L.push(["Mekanik enerji", nf(E.top, 1) + " J"], r && kayip > 0.05 ? ["Isıya dönüşen", nf(kayip, 1) + " J"] : null, W.C.length > 1 ? ["Toplam yatay momentum", nf(E.px, 1) + " kg·m/s"] : null);
        S.kv(L);
      },
      bitir() {
        clearTimeout(bek);
      }
    };
    return inst;
  }
});
