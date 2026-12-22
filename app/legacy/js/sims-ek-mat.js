/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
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
var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
const eksi = (s) => String(s).replace(/-/g, "−"), sayi = (x, d) => eksi(nf(Math.abs(x) < 1e-9 ? 0 : x, d == null ? 2 : d));
const terim = (l) => {
  const o = l.filter((t) => Math.abs(t[0]) > 1e-9).map(([k, x], i) => {
    const a = Math.abs(k), n = x && Math.abs(a - 1) < 1e-9 ? "" : nf(a, 2);
    return (i ? k < 0 ? " − " : " + " : k < 0 ? "−" : "") + n + x;
  }).join("");
  return o || "0";
};
const kesir = (p, q) => {
  p = Math.round(p * 4);
  q = Math.round(q * 4);
  if (q < 0) {
    p = -p;
    q = -q;
  }
  const g = (a, b) => b ? g(b, a % b) : Math.abs(a), d = g(p, q) || 1;
  return (p < 0 ? "−" : "") + Math.abs(p / d) + (q / d === 1 ? "" : "/" + q / d);
};
defSim({
  id: "parabol",
  aspect: 0.76,
  lead: "Katsayıları değiştir; kolların yönü, tepe noktası ve kökler nasıl oynuyor, izle.",
  tries: ["a'yı eksi yap: kollar nereye döndü, tepe noktası en büyük değer mi oldu?", "Yalnızca c'yi değiştir: parabol nasıl kaydı?", "Diskriminantı tam 0 yap: parabol x eksenine nasıl dokunuyor?"],
  note: "Tepe noktası <b>r = −b / 2a</b>, <b>k = f(r)</b>. <b>Δ = b² − 4ac</b>: Δ &gt; 0 iki kök, Δ = 0 çakışık kök, Δ &lt; 0 gerçek kök yok. Kökler toplamı <b>−b/a</b>, çarpımı <b>c/a</b>.",
  init(S) {
    S.slider("a", "a", -3, 3, 0.25, 1, (x) => sayi(x));
    S.slider("b", "b", -8, 8, 0.5, -2, (x) => sayi(x));
    S.slider("c", "c", -8, 8, 0.5, -3, (x) => sayi(x));
    S.toggle("ilk", "Karşılaştırmak için y = x² de görünsün", false);
    return {
      draw() {
        const c = S.c, { a, b, c: k0 } = S.vals, f = (x) => a * x * x + b * x + k0, A = S.axes([20, 20, 960, 720], [-8, 8], [-6, 6], { gx: 1, gy: 1, tx: 2, ty: 2 });
        S.text("x", 966, A.Y(0) - 14, { size: 24, weight: 900, color: c.ink2 });
        S.text("y", A.X(0) + 14, 44, { size: 24, weight: 900, color: c.ink2 });
        if (S.vals.ilk) A.plot((x) => x * x, c.line, 6);
        const D = b * b - 4 * a * k0, r = -b / (2 * a), k = f(r);
        if (a) S.line(A.X(r), 20, A.X(r), 740, c.ok, 3, [12, 10]);
        A.plot(f, c.brand, 8);
        const dot = (x, y, col, t, dy) => {
          if (Math.abs(x) > 8.1 || Math.abs(y) > 6.1) return;
          S.circle(A.X(x), A.Y(y), 11, col, c.bg, 4);
          S.text(t, clamp(A.X(x) + 16, 20, 800), clamp(A.Y(y) + (dy || -18), 40, 730), { size: 25, color: col, weight: 900, bg: c.bg });
        };
        let kok = "Gerçek kök yok";
        if (!a) {
          kok = b ? "x = " + sayi(-k0 / b) : "Sabit fonksiyon";
          if (b) dot(-k0 / b, 0, c.danger, sayi(-k0 / b));
        } else if (D > 1e-9) {
          const q = Math.sqrt(D), x1 = Math.min((-b - q) / (2 * a), (-b + q) / (2 * a)), x2 = Math.max((-b - q) / (2 * a), (-b + q) / (2 * a));
          kok = sayi(x1) + " ve " + sayi(x2);
          dot(x1, 0, c.danger, "x₁", 40);
          dot(x2, 0, c.danger, "x₂", 40);
        } else if (Math.abs(D) <= 1e-9) {
          kok = sayi(r) + " (çakışık)";
        }
        dot(0, k0, "#F59E0B", "c");
        if (a) dot(r, k, c.ok, "T(".concat(sayi(r), "; ").concat(sayi(k), ")"), a > 0 ? 44 : -20);
        S.kv([["f(x)", terim([[a, "x²"], [b, "x"], [k0, ""]]), "hl"], a ? ["Diskriminant Δ", sayi(D)] : null, ["Kökler", kok], a ? [a > 0 ? "En küçük değer" : "En büyük değer", sayi(k)] : ["Grafik", "a = 0 olunca parabol değil, doğru olur"], a ? ["Kökler toplamı, çarpımı", "".concat(sayi(-b / a), ", ").concat(sayi(k0 / a))] : null]);
      }
    };
  }
});
const TAM = { 0: "0", 1: "1/2", 2: "√2/2", 3: "√3/2", 4: "1" };
const tamSin = (d) => {
  d = (d % 360 + 360) % 360;
  if (d % 30 && d % 45) return null;
  const s = Math.sin(d * Math.PI / 180), k = Math.round(s * s * 4);
  return (s < -1e-9 ? "−" : "") + TAM[k];
};
const tamTan = (d) => {
  d = (d % 180 + 180) % 180;
  return { 0: "0", 30: "√3/3", 45: "1", 60: "√3", 90: "Tanımsız", 120: "−√3", 135: "−1", 150: "−√3/3" }[d] || null;
};
defSim({
  id: "birim",
  aspect: 0.64,
  lead: "Noktayı çemberin üstünde sürükle. Yatay uzaklık kosinüs, düşey uzaklık sinüstür.",
  tries: ["30° ile 150°'nin sinüslerini karşılaştır: neden eşit?", "Hangi bölgede hem sinüs hem kosinüs eksi?", "90°'ye yaklaşırken tanjanta ne oluyor?"],
  note: "<b>sin²x + cos²x = 1</b>. İşaretler: 1. bölgede hepsi +, 2.'de yalnız sin, 3.'de yalnız tan ve cot, 4.'de yalnız cos +. <b>sin(180° − x) = sin x</b>, <b>cos(180° − x) = −cos x</b>.",
  init(S) {
    S.slider("d", "Açı", 0, 360, 1, 30, (x) => x + "°");
    S.toggle("tan", "Tanjantı da göster", true);
    const CX = 285, CY = 320, R = 205;
    const row = document.createElement("div");
    row.className = "sc";
    row.innerHTML = '<div class="chips">' + [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 330].map((d) => '<button type="button" class="fchip" data-d="'.concat(d, '">').concat(d, "°</button>")).join("") + "</div>";
    $("#sim-ctl").appendChild(row);
    row.addEventListener("click", (e) => {
      const b = e.target.closest("[data-d]");
      if (b) S.set_d(Number(b.dataset.d));
    });
    return {
      down(x, y) {
        if (Math.hypot(x - CX, y - CY) > R + 70) return false;
        this.move(x, y);
        return true;
      },
      move(x, y) {
        let d = Math.round(Math.atan2(CY - y, x - CX) * 180 / Math.PI);
        if (d < 0) d += 360;
        const s = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360].find((q) => Math.abs(q - d) <= 2);
        S.set_d(s == null ? d : s);
      },
      draw() {
        const g = S.g, c = S.c, d = S.vals.d, a = d * Math.PI / 180, s = Math.sin(a), k = Math.cos(a), px = CX + k * R, py = CY - s * R, RED = "#E5484D", BLU = "#3B82F6", GRN = "#22A06B";
        S.line(CX - R - 50, CY, CX + R + 60, CY, c.ink2, 3);
        S.line(CX, CY - R - 60, CX, CY + R + 60, c.ink2, 3);
        S.circle(CX, CY, R, null, c.ink2, 4);
        g.fillStyle = "rgba(124,92,230,.18)";
        g.beginPath();
        g.moveTo(CX, CY);
        g.arc(CX, CY, 58, 0, -a, true);
        g.closePath();
        g.fill();
        [["1", 1, -1], ["2", -1, -1], ["3", -1, 1], ["4", 1, 1]].forEach(([n, x, y]) => S.text(n + ". bölge", CX + x * (R - 20), CY + y * (R + 38), { size: 21, align: "center", color: Math.ceil((d % 360 || 0.01) / 90) === Number(n) && d % 90 ? c.brand : c.ink2, weight: 800 }));
        if (S.vals.tan && Math.abs(k) > 0.02) {
          const t = s / k, ty = clamp(CY - t * R, -40, S.H + 40);
          S.line(CX + R, 20, CX + R, S.H - 20, c.line, 2, [8, 8]);
          S.line(CX, CY, CX + R, ty, c.line, 3);
          S.line(CX + R, CY, CX + R, ty, GRN, 9);
        }
        S.line(CX, CY, px, CY, BLU, 10);
        S.line(px, CY, px, py, RED, 10);
        S.line(CX, CY, px, py, c.brand, 6);
        S.circle(px, py, 17, c.brand, c.bg, 5);
        if (Math.abs(k) > 0.2) S.text("cos", CX + k * R / 2, CY + (s >= 0 ? 34 : -14), { size: 24, align: "center", color: BLU, weight: 900 });
        if (Math.abs(s) > 0.2) S.text("sin", px + (k >= 0 && k < 0.5 ? 12 : -12), CY - s * R / 2, { size: 24, align: k >= 0 && k < 0.5 ? "left" : "right", base: "middle", color: RED, weight: 900 });
        const A = S.axes([590, 90, 385, 450], [0, 360], [-1.15, 1.15], { gx: 90 });
        [90, 180, 270].forEach((v) => S.text(v + "°", A.X(v), A.Y(0) + 32, { size: 20, align: "center", color: c.ink2 }));
        A.plot((x) => Math.cos(x * Math.PI / 180), BLU, 5);
        A.plot((x) => Math.sin(x * Math.PI / 180), RED, 5);
        S.line(A.X(d), 90, A.X(d), 540, c.brand, 3, [8, 8]);
        S.circle(A.X(d), A.Y(s), 12, RED, c.bg, 4);
        S.circle(A.X(d), A.Y(k), 12, BLU, c.bg, 4);
        S.text("sin x", 640, 70, { size: 25, color: RED, weight: 900 });
        S.text("cos x", 780, 70, { size: 25, color: BLU, weight: 900 });
        const say = (t, v) => t && !/^−?[01]$|Tan/.test(t) ? "".concat(t, " ≈ ").concat(sayi(v)) : t || sayi(v, 3), tn = Math.abs(k) < 1e-9 ? "Tanımsız" : say(tamTan(d), s / k), ct = Math.abs(s) < 1e-9 ? "Tanımsız" : say(tamTan(90 - d), k / s), gd = (x, y) => y ? gd(y, x % y) : x, u = gd(d, 180) || 180, rad = d === 0 ? "0" : (d / u === 1 ? "" : d / u) + "π" + (180 / u === 1 ? "" : "/" + 180 / u);
        S.kv([["sin " + d + "°", say(tamSin(d), s)], ["cos " + d + "°", say(tamSin(d + 90), k)], ["tan " + d + "°", tn], ["cot " + d + "°", ct], ["Radyan", rad], ["Yeri", d % 90 ? Math.ceil(d / 90) + ". bölge" : "Eksen üstünde"]]);
      }
    };
  }
});
const FN = {
  kare: ["x²", (x) => x * x, (x) => 2 * x, (x) => x * x * x / 3, "2x", [-3.2, 3.2], [-2.5, 9], 1, 1],
  kup: ["x³ − 3x", (x) => x * x * x - 3 * x, (x) => 3 * x * x - 3, (x) => x * x * x * x / 4 - 1.5 * x * x, "3x² − 3", [-2.6, 2.6], [-5, 5], 0.5, 1],
  sin: ["sin x", Math.sin, Math.cos, (x) => -Math.cos(x), "cos x", [-3.5, 6.8], [-2, 2], 1, 0.5],
  ussu: ["eˣ", Math.exp, Math.exp, Math.exp, "eˣ", [-3, 2.4], [-1.5, 9], 1, 1]
};
defSim({
  id: "turev",
  aspect: 0.76,
  lead: "Türev, teğetin eğimidir: Δx küçüldükçe kesen doğru teğete dönüşür. İntegral, dikdörtgenler inceldikçe bulunan alandır.",
  tries: ["Δx'i 0'a yaklaştır: kesenin eğimi hangi sayıya gidiyor?", "x³ − 3x'te türevin 0 olduğu yerleri bul: grafik orada ne yapıyor?", "İntegralde dikdörtgen sayısını artır: toplam gerçek değere nasıl yaklaşıyor?"],
  note: "<b>f′(x₀) = lim<sub>Δx→0</sub> [f(x₀+Δx) − f(x₀)] / Δx</b>. f′ &gt; 0 iken fonksiyon artar, f′ &lt; 0 iken azalır. Belirli integralde x ekseninin altında kalan alan <b>eksi</b> sayılır.",
  init(S) {
    S.choice("m", "Konu", [["t", "Türev"], ["i", "İntegral"]], "t");
    S.choice("f", "Fonksiyon", Object.keys(FN).map((k) => [k, FN[k][0]]), "kare");
    const st = [S.slider("x", "x₀ noktası", -2.5, 2.5, 0.1, 1, (x) => sayi(x, 1)), S.slider("h", "Δx", 0.01, 2, 0.01, 1.2, (x) => nf(x, 2)), S.toggle("d", "Türevin grafiğini de çiz", false)], si = [S.slider("a", "Alt sınır a", -2.5, 2.5, 0.1, 0, (x) => sayi(x, 1)), S.slider("b", "Üst sınır b", -2.5, 2.5, 0.1, 2, (x) => sayi(x, 1)), S.slider("n", "Dikdörtgen sayısı", 1, 80, 1, 6, (x) => String(x))];
    return {
      draw() {
        const g = S.g, c = S.c, v = S.vals, F = FN[v.f], f = F[1], t = v.m === "t";
        st.forEach((e) => {
          e.hidden = !t;
        });
        si.forEach((e) => {
          e.hidden = t;
        });
        const A = S.axes([20, 20, 960, 720], F[5], F[6], { gx: F[7], gy: F[8], tx: F[7] * (F[5][1] - F[5][0] > 8 ? 2 : 1), ty: F[8] * 2 });
        if (t) {
          const x0 = v.x, y0 = f(x0), m = F[2](x0), s = (f(x0 + v.h) - y0) / v.h;
          if (v.d) A.plot(F[2], "#22A06B", 5);
          A.plot(f, c.brand, 8);
          A.plot((x) => y0 + s * (x - x0), "#F59E0B", 5);
          A.plot((x) => y0 + m * (x - x0), "#E5484D", 6);
          A.clip(() => {
            const X = A.X(x0), Y = A.Y(y0), X2 = A.X(x0 + v.h), Y2 = A.Y(f(x0 + v.h));
            S.line(X, Y, X2, Y, c.ink2, 3, [8, 7]);
            S.line(X2, Y, X2, Y2, c.ink2, 3, [8, 7]);
            if (v.h > 0.35) S.text("Δx", (X + X2) / 2, Y + 32, { size: 24, align: "center", weight: 900, color: c.ink2 });
            S.circle(X2, Y2, 11, "#F59E0B", c.bg, 4);
            S.circle(X, Y, 14, "#E5484D", c.bg, 4);
          });
          S.text("teğet", 30, 52, { size: 25, color: "#E5484D", weight: 900, bg: c.bg });
          S.text("kesen", 150, 52, { size: 25, color: "#D97706", weight: 900, bg: c.bg });
          if (v.d) S.text("f′(x)", 280, 52, { size: 25, color: "#22A06B", weight: 900, bg: c.bg });
          S.kv([["f′(x) = ".concat(F[4]), "f′(".concat(sayi(x0, 1), ") = ").concat(sayi(m)), "hl"], ["Kesenin eğimi", sayi(s)], ["Aradaki fark", sayi(Math.abs(s - m), 3)], ["Fonksiyon burada", Math.abs(m) < 0.06 ? "Teğet yatay: yerel uç nokta olabilir" : m > 0 ? "Artıyor" : "Azalıyor"]]);
        } else {
          const lo = Math.min(v.a, v.b), hi = Math.max(v.a, v.b), n = v.n, w = (hi - lo) / n, sg = v.b >= v.a ? 1 : -1;
          let sum = 0;
          for (let i = 0; i < n; i++) {
            const x = lo + (i + 0.5) * w, y = f(x);
            sum += y * w;
            g.fillStyle = y >= 0 ? "rgba(59,130,246,.38)" : "rgba(229,72,77,.38)";
            g.strokeStyle = y >= 0 ? "#3B82F6" : "#E5484D";
            g.lineWidth = n > 40 ? 1 : 2.5;
            const X = A.X(x - w / 2), Y = A.Y(Math.max(y, 0)), H = Math.abs(A.Y(y) - A.Y(0)), W = w * 960 / (F[5][1] - F[5][0]);
            g.fillRect(X, Y, W, H);
            g.strokeRect(X, Y, W, H);
          }
          A.plot(f, c.brand, 8);
          [["a", v.a], ["b", v.b]].forEach(([l, x]) => {
            S.line(A.X(x), 20, A.X(x), 740, c.ink2, 3, [10, 9]);
            S.text(l, A.X(x), 50, { size: 28, align: "center", weight: 900, bg: c.bg });
          });
          const I = F[3](v.b) - F[3](v.a), R = sum * sg;
          S.kv([["Belirli integral (gerçek değer)", sayi(I, 3), "hl"], ["".concat(n, " dikdörtgenin toplamı"), sayi(R, 3)], ["Hata", sayi(Math.abs(I - R), 4)], ["f(x)", F[0]]]);
        }
      }
    };
  }
});
defSim({
  id: "zar",
  aspect: 0.66,
  lead: "Az atışta sonuçlar dağınıktır; atış sayısı arttıkça oranlar kuramsal olasılığa yaklaşır.",
  tries: ["Zarı 10 kez at, sonra 1000 kez: çubuklar hangisinde beklenene daha yakın?", "İki zarın toplamında neden en çok 7 geliyor? Kaç farklı yolla 7 olur?", "Arka arkaya 3 kez 6 geldi diyelim: sıradaki atışta 6 gelme olasılığı değişir mi?"],
  note: "<b>Olasılık = istenen / tüm durumlar</b>. İki zarda 36 durum vardır; toplamın 7 olması 6 durumdur: 6/36 = 1/6. Atışlar <b>bağımsızdır</b>, zarın hafızası yoktur.",
  init(S) {
    S.choice("t", "Deney", [["zar", "Bir zar"], ["iki", "İki zarın toplamı"], ["para", "Üç para: kaç tura?"]], "zar");
    const D = { zar: [[1, 6], (x) => 1 / 6, "geldi"], iki: [[2, 12], (x) => (6 - Math.abs(7 - x)) / 36], para: [[0, 3], (x) => [1, 3, 3, 1][x] / 8] };
    let cnt = {}, N = 0, last = [], sira = [], si = 0, wait = 0;
    const r6 = () => 1 + Math.floor(S.rnd() * 6), at = () => {
      const t = S.vals.t;
      return t === "zar" ? [r6()] : t === "iki" ? [r6(), r6()] : [0, 1, 2].map(() => S.rnd() < 0.5 ? 1 : 0);
    };
    const roll = () => {
      last = sira[si++];
      const s = last.reduce((a, b) => a + b, 0);
      cnt[s] = (cnt[s] || 0) + 1;
      N++;
      if (si >= sira.length) {
        sira = [];
        si = 0;
      }
    }, clear = () => {
      cnt = {};
      N = 0;
      last = [];
      sira = [];
      si = 0;
    };
    [1, 10, 100, 1e3].forEach((n, i) => S.button(n === 1 ? "Bir kez at" : n + " kez", () => {
      for (let j = 0; j < n; j++) sira.push(at());
    }, i === 0));
    S.button("Sıfırla", clear);
    S.changed = clear;
    const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]] };
    return {
      draw(dt) {
        const q = sira.length - si;
        if (q > 0) {
          wait -= dt;
          if (wait <= 0) {
            const n2 = Math.ceil(q / 8);
            for (let i = 0; i < n2; i++) roll();
            wait = q - n2 > 8 ? 0.02 : 0.07;
          }
        }
        const g = S.g, c = S.c, d = D[S.vals.t], [a, b] = d[0], n = b - a + 1, coin = S.vals.t === "para";
        (last.length ? last : coin ? [1, 0, 1] : S.vals.t === "iki" ? [3, 4] : [5]).forEach((v, i, l) => {
          const x = 500 + (i - (l.length - 1) / 2) * 120, y = 76;
          if (coin) {
            S.circle(x, y, 44, v ? "#F5C02C" : "#C9CFDA", c.ink2, 4);
            S.text(v ? "T" : "Y", x, y + 2, { size: 30, align: "center", base: "middle", weight: 900, color: "#3B2F1A" });
          } else {
            g.fillStyle = "#fff";
            g.strokeStyle = c.ink2;
            g.lineWidth = 4;
            S.rr(x - 44, y - 44, 88, 88, 18);
            g.fill();
            g.stroke();
            PIP[v].forEach((p) => S.circle(x + p[0] * 24, y + p[1] * 24, 8.5, "#5A3CC4"));
          }
        });
        const top = Math.max(0.05, ...Array.from({ length: n }, (_, i) => Math.max(d[1](a + i), N ? (cnt[a + i] || 0) / N : 0))) * 1.12, w = 920 / n, Y = (p) => 570 - p / top * 380;
        S.line(40, 570, 960, 570, c.ink2, 3);
        for (let i = 0; i < n; i++) {
          const v = a + i, p = N ? (cnt[v] || 0) / N : 0, x = 40 + i * w, bw = w * 0.66;
          g.fillStyle = c.brand;
          if (p) g.fillRect(x + w * 0.17, Y(p), bw, 570 - Y(p));
          g.save();
          g.setLineDash([9, 7]);
          g.strokeStyle = "#F59E0B";
          g.lineWidth = 4;
          g.strokeRect(x + w * 0.17, Y(d[1](v)), bw, 570 - Y(d[1](v)));
          g.restore();
          S.text(String(v), x + w / 2, 606, { size: 26, align: "center", weight: 900 });
          if (N) S.text("%" + nf(p * 100, n > 8 ? 0 : 1), x + w / 2, Y(p) - 10, { size: n > 8 ? 18 : 22, align: "center", weight: 800, color: c.ink2 });
        }
        S.text("▮ çıkan", 40, 40, { size: 22, color: c.brand, weight: 900 });
        S.text("▯ beklenen", 40, 74, { size: 22, color: "#B45309", weight: 900 });
        const dev = N ? Math.max(...Array.from({ length: n }, (_, i) => Math.abs((cnt[a + i] || 0) / N - d[1](a + i)))) * 100 : 0, most = N ? Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0] : null;
        S.kv([["Atış sayısı", nf(N, 0), "hl"], ["Beklenenden en büyük sapma", N ? nf(dev, 1) + " puan" : "–"], ["En çok gelen", most == null ? "–" : "".concat(most, " (").concat(nf(cnt[most], 0), " kez)")], ["Kuramsal olasılık", S.vals.t === "zar" ? "Her yüz 1/6 ≈ %16,7" : coin ? "1/8, 3/8, 3/8, 1/8" : "7 için 6/36, 2 ve 12 için 1/36"]]);
      }
    };
  }
});
defSim({
  id: "dogru",
  aspect: 0.76,
  lead: "A ve B noktalarını sürükle. Eğim, düşey değişimin yatay değişime oranıdır.",
  tries: ["Eğimi 1 olan bir doğru çiz: eğim açısı kaç derece?", "Doğruyu yatay, sonra düşey yap: eğime ne oldu?", "P noktasını aç ve doğruya olan uzaklığını sıfırla: P nerede?"],
  note: "Eğim <b>m = (y₂ − y₁) / (x₂ − x₁) = tan α</b>. Paralel doğruların eğimleri eşit, dik doğruların eğimleri çarpımı <b>−1</b>'dir. Uzaklık <b>|AB| = √(Δx² + Δy²)</b>.",
  init(S) {
    S.toggle("u", "Eğim üçgenini göster", true);
    S.toggle("p", "P noktasını ekle (doğruya uzaklık)", false);
    const P = { A: [-3, -2], B: [3, 2], P: [-2, 4] };
    let hold = null, A = null;
    S.button("Başa al", () => {
      P.A = [-3, -2];
      P.B = [3, 2];
      P.P = [-2, 4];
    });
    return {
      down(x, y) {
        let best = 74;
        hold = null;
        ["A", "B", "P"].forEach((k) => {
          if (k === "P" && !S.vals.p) return;
          const d = Math.hypot(A.X(P[k][0]) - x, A.Y(P[k][1]) - y);
          if (d < best) {
            best = d;
            hold = k;
          }
        });
        return !!hold;
      },
      move(x, y) {
        if (!hold) return;
        const q = [clamp(Math.round(A.iX(x) * 2) / 2, -7.5, 7.5), clamp(Math.round(A.iY(y) * 2) / 2, -5.5, 5.5)], o = hold === "A" ? P.B : hold === "B" ? P.A : null;
        if (o && o[0] === q[0] && o[1] === q[1]) return;
        P[hold] = q;
      },
      draw() {
        const g = S.g, c = S.c;
        A = S.axes([20, 20, 960, 720], [-8, 8], [-6, 6], { gx: 1, gy: 1, tx: 2, ty: 2 });
        const [x1, y1] = P.A, [x2, y2] = P.B, dx = x2 - x1, dy = y2 - y1, m = dx ? dy / dx : null, n = dx ? y1 - m * x1 : null, L = Math.hypot(dx, dy);
        A.clip(() => {
          const k = 40 / L;
          S.line(A.X(x1 - dx * k), A.Y(y1 - dy * k), A.X(x2 + dx * k), A.Y(y2 + dy * k), c.brand, 7);
        });
        if (S.vals.u && dx && dy) {
          S.line(A.X(x1), A.Y(y1), A.X(x2), A.Y(y1), "#3B82F6", 5, [12, 8]);
          S.line(A.X(x2), A.Y(y1), A.X(x2), A.Y(y2), "#E5484D", 5, [12, 8]);
          S.text("Δx = " + sayi(dx), A.X((x1 + x2) / 2), A.Y(y1) + (dy > 0 ? 36 : -14), { size: 24, align: "center", color: "#2563C9", weight: 900, bg: c.bg });
          S.text("Δy = " + sayi(dy), A.X(x2) + (dx > 0 ? 14 : -14), A.Y((y1 + y2) / 2), { size: 24, align: dx > 0 ? "left" : "right", base: "middle", color: "#D33A3F", weight: 900, bg: c.bg });
        }
        const M = [(x1 + x2) / 2, (y1 + y2) / 2];
        S.circle(A.X(M[0]), A.Y(M[1]), 8, c.ink2);
        let uz = null;
        if (S.vals.p) {
          const t = ((P.P[0] - x1) * dx + (P.P[1] - y1) * dy) / (L * L), F = [x1 + t * dx, y1 + t * dy];
          uz = Math.hypot(P.P[0] - F[0], P.P[1] - F[1]);
          g.fillStyle = "rgba(34,160,107,.14)";
          g.beginPath();
          g.moveTo(A.X(x1), A.Y(y1));
          g.lineTo(A.X(x2), A.Y(y2));
          g.lineTo(A.X(P.P[0]), A.Y(P.P[1]));
          g.fill();
          S.line(A.X(P.P[0]), A.Y(P.P[1]), A.X(F[0]), A.Y(F[1]), "#22A06B", 5, [10, 7]);
        }
        ["A", "B", "P"].forEach((k) => {
          if (k === "P" && !S.vals.p) return;
          const x = A.X(P[k][0]), y = A.Y(P[k][1]);
          S.circle(x, y, 17, k === "P" ? "#22A06B" : "#F59E0B", c.bg, 5);
          S.text("".concat(k, "(").concat(sayi(P[k][0]), "; ").concat(sayi(P[k][1]), ")"), clamp(x, 100, 900), clamp(y - 28, 40, 730), { size: 25, align: "center", weight: 900, bg: c.bg });
        });
        const al = dx ? Math.atan(m) * 180 / Math.PI : 90;
        const N = y1 * dx - dy * x1, ks = dx ? kesir(dy, dx) : "", mx = !dy ? "" : ks === "1" ? "x" : ks === "−1" ? "−x" : ks.includes("/") ? ks[0] === "−" ? "−(" + ks.slice(1) + ")x" : "(" + ks + ")x" : ks + "x", nn = dx && Math.abs(N) > 1e-9 ? kesir(Math.abs(N) * 4, Math.abs(dx) * 4) : "";
        S.kv([["Denklem", dx ? "y = " + (mx || (nn ? "" : "0")) + (nn ? (n < 0 ? mx ? " − " : "−" : mx ? " + " : "") + nn : "") : "x = " + sayi(x1), "hl"], ["Eğim m", dx ? ks + (ks.includes("/") ? " ≈ " + sayi(m) : "") : "Tanımsız (düşey doğru)"], ["Eğim açısı", nf(al < 0 ? al + 180 : al, 1) + "°"], ["|AB|", sayi(L) + " birim"], ["Orta nokta", "(".concat(sayi(M[0]), "; ").concat(sayi(M[1]), ")")], uz != null ? ["P'nin doğruya uzaklığı", sayi(uz) + " birim"] : null, uz != null ? ["A(ABP)", sayi(uz * L / 2) + " birimkare"] : null]);
      }
    };
  }
});
defSim({
  id: "cember",
  aspect: 0.72,
  lead: "Noktaları çemberin üstünde sürükle. Açı ile gördüğü yay arasındaki ilişki hep aynı kalır.",
  tries: ["C'yi gezdir: çevre açı değişiyor mu?", "A ile B arasındaki yayı 180° yap: çapı gören çevre açı kaç derece?", "İç açıda iki yayı da büyüt: açı nasıl değişti?"],
  note: "<b>Merkez açı</b> = yay. <b>Çevre açı</b> ve <b>teğet–kiriş açı</b> = yay / 2. <b>İç açı</b> = yayların toplamının yarısı. <b>Dış açı</b> = yayların farkının yarısı. Çapı gören çevre açı <b>90°</b>'dir.",
  init(S) {
    const SET = { cevre: { A: 205, B: 325, C: 95 }, teget: { A: 270, B: 40 }, ic: { A: 25, B: 100, C: 200, D: 300 }, dis: { A: 15, B: 345, C: 235, D: 125 } };
    let P = __spreadValues({}, SET.cevre), hold = null, CX = 500;
    const CY = 365, R = 262, D = Math.PI / 180;
    S.choice("t", "Açı", [["cevre", "Merkez ve çevre"], ["teget", "Teğet–kiriş"], ["ic", "İç açı"], ["dis", "Dış açı"]], "cevre");
    S.changed = () => {
      P = __spreadValues({}, SET[S.vals.t]);
      CX = S.vals.t === "dis" ? 330 : 500;
    };
    const at = (d) => [CX + Math.cos(d * D) * (S.vals.t === "dis" ? 200 : R), CY - Math.sin(d * D) * (S.vals.t === "dis" ? 200 : R)], arc = (a, b) => ((b - a) % 360 + 360) % 360;
    const cross = (p, q, r, s) => {
      const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
      if (Math.abs(d) < 1e-6) return null;
      const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d;
      return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
    };
    return {
      down(x, y) {
        let best = 80;
        hold = null;
        Object.keys(P).forEach((k) => {
          const p = at(P[k]), d = Math.hypot(p[0] - x, p[1] - y);
          if (d < best) {
            best = d;
            hold = k;
          }
        });
        return !!hold;
      },
      move(x, y) {
        if (!hold) return;
        const n = (Math.round(Math.atan2(CY - y, x - CX) / D) % 360 + 360) % 360, q = __spreadProps(__spreadValues({}, P), { [hold]: n }), k = Object.keys(q), t = S.vals.t;
        if (k.some((a) => k.some((b) => a !== b && Math.min(arc(q[a], q[b]), arc(q[b], q[a])) < 8))) return;
        if (t === "ic" && arc(q.A, q.B) + arc(q.B, q.C) + arc(q.C, q.D) + arc(q.D, q.A) !== 360) return;
        if (t === "dis") {
          const yk = arc(q.B, q.A), uz = arc(q.D, q.C);
          if (arc(q.A, q.D) + uz + arc(q.C, q.B) + yk !== 360 || uz - yk < 24) return;
          const X = cross(at(q.A), at(q.D), at(q.B), at(q.C));
          if (!X || X[0] < 20 || X[0] > 985 || X[1] < 20 || X[1] > S.H - 20) return;
        }
        P = q;
      },
      draw() {
        const g = S.g, c = S.c, t = S.vals.t, r = t === "dis" ? 200 : R, p = {};
        Object.keys(P).forEach((k) => {
          p[k] = at(P[k]);
        });
        const wide = (a, b, col) => {
          g.strokeStyle = col;
          g.lineWidth = 13;
          g.lineCap = "round";
          g.beginPath();
          g.arc(CX, CY, r, -a * D, -(a + arc(a, b)) * D, true);
          g.stroke();
          g.lineCap = "butt";
        }, ln = (a, b, col, w) => S.line(a[0], a[1], b[0], b[1], col, w || 6);
        const ang = (v, a, b, rad, col, txt, dis) => {
          const u = Math.atan2(a[1] - v[1], a[0] - v[0]), w = Math.atan2(b[1] - v[1], b[0] - v[0]);
          let d = w - u;
          while (d > Math.PI) d -= 2 * Math.PI;
          while (d < -Math.PI) d += 2 * Math.PI;
          g.fillStyle = col + "38";
          g.strokeStyle = col;
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(v[0], v[1]);
          g.arc(v[0], v[1], rad, u, u + d, d < 0);
          g.closePath();
          g.fill();
          g.stroke();
          const m = u + d / 2, kx = dis ? -58 : rad + 46, ky = dis ? -40 : rad + 34;
          const kenar = dis && v[0] > 890;
          S.text(txt, kenar ? v[0] - 30 : v[0] + Math.cos(m) * kx, kenar ? v[1] + (v[1] < 90 ? 46 : -46) : v[1] + Math.sin(m) * ky, { size: 28, align: "center", base: "middle", color: col, weight: 900, bg: c.bg });
        };
        S.circle(CX, CY, r, c.bg2, c.ink2, 5);
        S.circle(CX, CY, 8, c.ink);
        const BL = "#3B82F6", RD = "#E5484D", GR = "#22A06B";
        let kv;
        const O = [CX, CY], yay = (a, b, col, ic) => {
          const m = (a + arc(a, b) / 2) * D;
          S.text(arc(a, b) + "°", CX + Math.cos(m) * (ic ? r - 82 : r + 44), CY - Math.sin(m) * (ic ? r - 82 : r + 36), { size: 25, align: "center", base: "middle", color: col, weight: 900, bg: c.bg });
        };
        if (t === "cevre") {
          const full = arc(P.A, P.B), inC = arc(P.A, P.C) < full, a = inC ? P.B : P.A, b = inC ? P.A : P.B, y = arc(a, b);
          wide(a, b, BL);
          yay(a, b, BL);
          ln(O, p.A, BL);
          ln(O, p.B, BL);
          ln(p.C, p.A, RD);
          ln(p.C, p.B, RD);
          if (y < 180) ang(O, p.A, p.B, 54, BL, y + "°");
          ang(p.C, p.A, p.B, 66, RD, sayi(y / 2, 1) + "°");
          kv = [["Çevre açı = yay / 2", sayi(y / 2, 1) + "°", "hl"], ["Merkez açı = yay", y + "°"], ["AB yayı", y + "°"], ["Özel durum", y === 180 ? "AB çap: çevre açı 90°" : "Aynı yayı gören çevre açılar eşittir"]];
        }
        if (t === "teget") {
          const y = arc(P.A, P.B), k = 1, tx = [-Math.sin(P.A * D), -Math.cos(P.A * D)], T1 = [p.A[0] + tx[0] * 300, p.A[1] + tx[1] * 300], T2 = [p.A[0] - tx[0] * 300, p.A[1] - tx[1] * 300];
          wide(P.A, P.B, BL);
          yay(P.A, P.B, BL);
          ln(T1, T2, GR, 6);
          ln(p.A, p.B, RD);
          S.line(CX, CY, p.A[0], p.A[1], c.ink2, 3, [10, 8]);
          ang(p.A, T1, p.B, 74, RD, sayi(y / 2, 1) + "°");
          kv = [["Teğet–kiriş açı = yay / 2", sayi(y / 2, 1) + "°", "hl"], ["Gördüğü yay", y + "°"], ["Yarıçap ile teğet", "Değme noktasında dik (90°)"]];
        }
        if (t === "ic") {
          const y1 = arc(P.A, P.B), y2 = arc(P.C, P.D), X = cross(p.A, p.C, p.B, p.D);
          wide(P.A, P.B, BL);
          wide(P.C, P.D, GR);
          yay(P.A, P.B, BL);
          yay(P.C, P.D, GR);
          ln(p.A, p.C, RD);
          ln(p.B, p.D, RD);
          if (X) ang(X, p.A, p.B, 60, RD, sayi((y1 + y2) / 2, 1) + "°");
          kv = [["İç açı = (yay + yay) / 2", sayi((y1 + y2) / 2, 1) + "°", "hl"], ["AB yayı", y1 + "°"], ["CD yayı", y2 + "°"]];
        }
        if (t === "dis") {
          const yk = arc(P.B, P.A), uz = arc(P.D, P.C), X = cross(p.A, p.D, p.B, p.C);
          wide(P.B, P.A, GR);
          wide(P.D, P.C, BL);
          yay(P.B, P.A, GR, true);
          yay(P.D, P.C, BL);
          if (X) {
            ln(X, p.D, RD);
            ln(X, p.C, RD);
            ang(X, p.D, p.C, 90, RD, sayi((uz - yk) / 2, 1) + "°", true);
            S.circle(X[0], X[1], 9, RD);
          }
          kv = [["Dış açı = (uzak − yakın) / 2", sayi((uz - yk) / 2, 1) + "°", "hl"], ["Uzak yay", uz + "°"], ["Yakın yay", yk + "°"]];
        }
        Object.keys(p).forEach((k) => {
          S.circle(p[k][0], p[k][1], 17, "#F59E0B", c.bg, 5);
          S.text(k, CX + (p[k][0] - CX) * (1 - 40 / r), CY + (p[k][1] - CY) * (1 - 40 / r), { size: 26, align: "center", base: "middle", weight: 900 });
        });
        S.text("O", CX - 20, CY + 34, { size: 24, align: "center", weight: 900, color: c.ink2 });
        S.kv(kv);
      }
    };
  }
});
