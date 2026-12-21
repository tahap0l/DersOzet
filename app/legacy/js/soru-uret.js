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
const SU = (() => {
  const list = [], by = {};
  const g = (id, exam, subject, topic, f) => {
    list.push(by[id] = { id, exam, subject, topic, f });
  };
  const T = "TYT", Y = "AYT", M = "Matematik", G = "Geometri", F = "Fizik", K = "Kimya", B = "Biyoloji";
  function rng(seed) {
    let s = seed >>> 0;
    const n = () => {
      s = s + 1831565813 >>> 0;
      let t = s;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    const r = { n, i: (a, b) => a + Math.floor(n() * (b - a + 1)), p: (l) => l[Math.floor(n() * l.length)] };
    r.nz = (a, b) => {
      let x;
      do
        x = r.i(a, b);
      while (!x);
      return x;
    };
    r.s = (l) => {
      const c = l.slice();
      for (let i = c.length - 1; i > 0; i--) {
        const j = r.i(0, i), t = c[i];
        c[i] = c[j];
        c[j] = t;
      }
      return c;
    };
    return r;
  }
  const hash = (t) => {
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  const nf = (x, d) => {
    const s = String(+(+x).toFixed(d == null ? 3 : d));
    let [t, k] = s.replace("-", "").split(".");
    if (t.length > 4) t = t.replace(/\B(?=(\d{3})+$)/g, ".");
    return (s.charAt(0) === "-" ? "−" : "") + t + (k ? "," + k : "");
  };
  const us = (n) => String(n).replace(/[-0-9]/g, (c) => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]);
  const alt = (n) => String(n).replace(/[0-9]/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[+c]);
  const gcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  };
  const kes = (p, q) => {
    const d = gcd(p, q) || 1;
    if (q < 0) {
      p = -p;
      q = -q;
    }
    p /= d;
    q /= d;
    return q === 1 ? nf(p) : (p < 0 ? "−" : "") + Math.abs(p) + "/" + q;
  };
  const kf = (x) => {
    for (let q = 1; q <= 400; q++) if (Math.abs(x * q - Math.round(x * q)) < 1e-7) return kes(Math.round(x * q), q);
    return nf(x);
  };
  const kok = (n) => {
    let a = 1;
    for (let k = 2; k * k <= n; k++) while (n % (k * k) === 0) {
      n /= k * k;
      a *= k;
    }
    return n === 1 ? nf(a) : (a === 1 ? "" : nf(a)) + "√" + n;
  };
  const tm = (c, v) => c === 1 ? v : c === -1 ? "−" + v : nf(c) + v;
  const ar = (x) => x < 0 ? " − " + nf(-x) : " + " + nf(x);
  const pr = (x) => x < 0 ? "(" + nf(x) + ")" : nf(x);
  const pol = (c, v) => {
    v = v || "x";
    let s = "";
    const n = c.length - 1;
    c.forEach((k, i) => {
      if (!k) return;
      const d = n - i, x = d === 0 ? "" : d === 1 ? v : v + us(d), m = Math.abs(k), y = x ? m === 1 ? x : nf(m) + x : nf(m);
      s += s ? (k < 0 ? " − " : " + ") + y : (k < 0 ? "−" : "") + y;
    });
    return s || "0";
  };
  const OK1 = { 0: "ı", 1: "i", 2: "iv", 3: "üs", 4: "üs", 5: "is", 6: "ıv", 7: "iv", 8: "i", 9: "u" }, OK10 = { 1: "u", 2: "iv", 3: "u", 4: "ıs", 5: "iv", 6: "ıs", 7: "is", 8: "i", 9: "ı" };
  function ek(x, tip) {
    const t = nf(x), n = +t.replace(/\D/g, ""), o = n % 10 ? OK1[n % 10] : n % 100 ? OK10[n % 100 / 10] : n % 1e3 ? "ü" : n ? "i" : "ı";
    const h = o.charAt(0), v = o.charAt(1) === "v", s = o.charAt(1) === "s", l = /[ıu]/.test(h) ? "a" : "e";
    return t + "'" + { in: (v ? "n" : "") + h + "n", e: (v ? "y" : "") + l, i: (v ? "y" : "") + h, de: (s ? "t" : "d") + l, den: (s ? "t" : "d") + l + "n", si: (v ? "s" : "") + h, sini: (v ? "s" : "") + h + "n" + h, dir: (s ? "t" : "d") + h + "r" }[tip];
  }
  function say(r, a, w, o) {
    o = o || {};
    const f = o.f || ((x) => nf(x)), A = f(a), int = Number.isInteger(a) && !o.dec && !o.f;
    const step = o.step || (Number.isInteger(a) ? [1e3, 100, 10, 5, 2].find((s) => Math.abs(a) >= s * 8 && a % s === 0) || 1 : Math.abs(a) / 5), lo = [], hi = [];
    const add = (x) => {
      if (!isFinite(x) || Math.abs(x - a) < 1e-9 || int && !Number.isInteger(+x.toFixed(9)) || !o.neg && a >= 0 && (x < 0 || x === 0 && !o.sifir) || o.min != null && x < o.min - 1e-9 || o.max != null && x > o.max + 1e-9 || o.ok && !o.ok(x)) return;
      const s = f(x), l = x < a ? lo : hi;
      if (s !== A && !lo.concat(hi).some((y) => f(y) === s)) l.push(x);
    };
    w.forEach(add);
    const nl = lo.length, nh = hi.length;
    for (let k2 = 1; k2 <= 40 && (lo.length < 4 || hi.length < 4); k2++) {
      if (lo.length < 4) add(a - k2 * step);
      if (hi.length < 4) add(a + k2 * step);
    }
    const ks = [];
    for (let k2 = Math.max(0, 4 - hi.length); k2 <= Math.min(4, lo.length); k2++) for (let t = 1 + Math.min(k2, nl) + Math.min(4 - k2, nh); t--; ) ks.push(k2);
    if (!ks.length) return { c: null };
    const k = r.p(ks), c = lo.slice(0, k).concat(a, hi.slice(0, 4 - k)).sort((x, y) => x - y);
    return { c: c.map(f), k: c.indexOf(a) };
  }
  function soz(r, a, w) {
    const u = [];
    w.forEach((x) => {
      if (x !== a && !u.includes(x)) u.push(x);
    });
    if (u.length < 4) return { c: null };
    const c = r.s([a].concat(u.slice(0, 4)));
    return { c, k: c.indexOf(a) };
  }
  const UC = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]], KAT = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25]];
  const dik = (r) => {
    const t = r.p(KAT);
    return r.n() < 0.5 ? t : [t[1], t[0], t[2]];
  };
  const fak = (n) => n < 2 ? 1 : n * fak(n - 1), kom = (n, k) => fak(n) / fak(k) / fak(n - k);
  const KIZ = ["Ayşe", "Elif", "Defne", "Zeynep", "Ece", "Nehir"], ERK = ["Mert", "Can", "Emir", "Kerem", "Arda", "Yusuf"];
  g("islem", T, M, "Temel Kavramlar", (r) => {
    const b = r.i(2, 6), c = r.i(2, 7), d = c + r.i(2, 6), k = r.i(2, 6), m = r.i(2, 5), a = r.i(5, 30), z = b * (c - d), v = a - z + k;
    return __spreadProps(__spreadValues({
      q: "".concat(a, " − ").concat(b, " · (").concat(c, " − ").concat(d, ") + ").concat(k * m, " : ").concat(m, " işleminin sonucu kaçtır?")
    }, say(r, v, [a + z + k, (a - b) * (c - d) + k, (a - z + k * m) / m, a - z - k], { neg: 1 })), {
      e: "Önce parantez: ".concat(c, " − ").concat(d, " = ").concat(nf(c - d), ". Sonra çarpma ve bölme: ").concat(b, " · (").concat(nf(c - d), ") = ").concat(nf(z), " ve ").concat(k * m, " : ").concat(m, " = ").concat(k, ". ").concat(a, " − (").concat(nf(z), ") + ").concat(k, " = ").concat(nf(v), ".")
    });
  });
  g("ardisik", T, M, "Temel Kavramlar", (r) => {
    const n = r.p([3, 5, 7]), tek = r.n() < 0.5, m = 2 * r.i(6, 30) + (tek ? 1 : 0), v = m + n - 1;
    return __spreadProps(__spreadValues({
      q: "Ardışık ".concat(n, " ").concat(tek ? "tek" : "çift", " sayının toplamı ").concat(n * m, " olduğuna göre bu sayıların en büyüğü kaçtır?")
    }, say(r, v, [m, m + (n - 1) / 2, m + n + 1, m - n + 1], { step: 2, ok: (x) => Math.abs(x % 2) === (tek ? 1 : 0) })), {
      e: "Ortadaki sayı ".concat(n * m, " : ").concat(n, " = ").concat(m, ". En büyüğü ondan ").concat((n - 1) / 2, " adım sonradır ve her adım 2 artar: ").concat(m, " + ").concat(n - 1, " = ").concat(v, ".")
    });
  });
  g("basamak", T, M, "Sayı Basamakları", (r) => {
    const b = r.i(1, 6), a = r.i(b + 1, 9), v = 10 * a + b;
    return __spreadProps(__spreadValues({
      q: "Rakamları toplamı ".concat(a + b, " olan iki basamaklı bir sayının rakamları yer değiştirdiğinde sayı ").concat(9 * (a - b), " azalıyor. Bu sayı kaçtır?")
    }, say(r, v, [10 * b + a, v - 9, v + 9], { step: 9, min: 11, max: 99 })), {
      e: "Sayı AB olsun: (10A + B) − (10B + A) = 9 · (A − B) = ".concat(9 * (a - b), ", yani A − B = ").concat(a - b, ". A + B = ").concat(a + b, " olduğundan A = ").concat(a, ", B = ").concat(b, ".")
    });
  });
  g("kalan", T, M, "Bölme ve Bölünebilme", (r) => {
    const m = r.i(5, 11), x = r.i(2, m - 1), y = r.i(2, m - 1), k = r.i(1, 9), t = x * y + k, v = t % m;
    return __spreadProps(__spreadValues({
      q: "A sayısının ".concat(m, " ile bölümünden kalan ").concat(x, ", B sayısının ").concat(m, " ile bölümünden kalan ").concat(y, " olduğuna göre A · B + ").concat(k, " sayısının ").concat(m, " ile bölümünden kalan kaçtır?")
    }, say(r, v, [x * y % m, (x + y + k) % m, (x + y) % m], { sifir: 1, max: m - 1 })), {
      e: "Kalanlarla işlem yapılabilir: ".concat(x, " · ").concat(y, " + ").concat(k, " = ").concat(t, ". ").concat(ek(t, "in"), " ").concat(m, " ile bölümünden kalan ").concat(v, ".")
    });
  });
  g("dokuz", T, M, "Bölme ve Bölünebilme", (r) => {
    const x = r.i(1, 9), y = r.i(0, 9), z = r.i(0, 9), s = x + y + z;
    if (s % 9 === 0) return null;
    const v = 9 - s % 9;
    return __spreadProps(__spreadValues({
      q: "Dört basamaklı ".concat(x, "a").concat(y).concat(z, " sayısı 9 ile tam bölünebildiğine göre a kaçtır?")
    }, say(r, v, [s % 9, (v + 3) % 10, Math.abs(v - 3)], { sifir: 1, max: 9 })), {
      e: "9 ile bölünebilen sayının rakamları toplamı 9'un katıdır: ".concat(x, " + a + ").concat(y, " + ").concat(z, " = ").concat(s, " + a. a = ").concat(v, " olunca toplam ").concat(s + v, " olur.")
    });
  });
  g("ebob", T, M, "EBOB ve EKOK", (r) => {
    const d = r.i(6, 18), p = r.i(2, 7), q = r.i(2, 7);
    if (p === q || gcd(p, q) > 1) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(d * p, " cm ve ").concat(d * q, " cm uzunluğundaki iki çubuk, hiç artmayacak biçimde eşit uzunlukta parçalara ayrılacaktır. Toplam en az kaç parça elde edilir?")
    }, say(r, p + q, [d, p * q, p + q - 1, 2 * (p + q)])), {
      e: "Parça sayısı en az olsun diye parça boyu en büyük seçilir: EBOB(".concat(d * p, ", ").concat(d * q, ") = ").concat(d, " cm. ").concat(d * p, " : ").concat(d, " + ").concat(d * q, " : ").concat(d, " = ").concat(p, " + ").concat(q, " = ").concat(p + q, ".")
    });
  });
  g("ekok", T, M, "EBOB ve EKOK", (r) => {
    const l = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24], a = r.p(l), b = r.p(l), d = gcd(a, b), v = a * b / d;
    if (a >= b || v > 180 || v === b || d === 1) return null;
    return __spreadProps(__spreadValues({
      q: "Biri ".concat(a, ", diğeri ").concat(b, " dakikada bir çalan iki zil aynı anda çalıyor. İki zil bundan en az kaç dakika sonra yeniden aynı anda çalar?")
    }, say(r, v, [a * b, a + b, 2 * v, v / 2, d], { ok: (x) => x % a || x % b || x > v })), {
      e: "Aranan süre iki sayının en küçük ortak katıdır: EKOK(".concat(a, ", ").concat(b, ") = ").concat(v, ".")
    });
  });
  g("rasyonel", T, M, "Rasyonel Sayılar", (r) => {
    const b = r.p([2, 3, 4, 5, 6]), d = r.p([2, 3, 4, 5, 6]), a = r.i(1, b - 1), c = r.i(1, d - 1), h = r.i(2, 6), e = r.i(1, h - 1);
    if (b === d || gcd(a, b) > 1 || gcd(c, d) > 1 || gcd(e, h) > 1) return null;
    const p = a * d + c * b, q = b * d, v = p * h / (q * e), top = kes(p, q);
    if (q * e / gcd(p * h, q * e) > 24) return null;
    return __spreadProps(__spreadValues({
      q: "(".concat(a, "/").concat(b, " + ").concat(c, "/").concat(d, ") : (").concat(e, "/").concat(h, ") işleminin sonucu kaçtır?")
    }, say(r, v, [p * e / (q * h), (a + c) * h / ((b + d) * e), q * e / (p * h), a * c * h / (b * d * e)], { f: kf, step: gcd(p * h, q * e) / (q * e) })), {
      e: "Parantezin içi ".concat(top, ". Bölmede ikinci kesir ters çevrilip çarpılır: ").concat(top, " · ").concat(kes(h, e), " = ").concat(kf(v), ".")
    });
  });
  g("uslu", T, M, "Üslü Sayılar", (r) => {
    const p = r.p([2, 3]), a = r.i(3, 9), b = r.i(2, 6), c = r.i(1, 4), v = a + 2 * b - 3 * c;
    if (v < 2) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(p).concat(us(a), " · ").concat(p * p).concat(us(b), " : ").concat(p * p * p).concat(us(c), " = ").concat(p, "ˣ eşitliğinde x kaçtır?")
    }, say(r, v, [a + b - c, a + 2 * b + 3 * c, a + 2 * b - c, a + b - 3 * c])), {
      e: "".concat(p * p, " = ").concat(p, "² ve ").concat(p * p * p, " = ").concat(p, "³ yazılır. Çarpmada üsler toplanır, bölmede çıkarılır: ").concat(a, " + 2 · ").concat(b, " − 3 · ").concat(c, " = ").concat(v, ".")
    });
  });
  g("uslu2", T, M, "Üslü Sayılar", (r) => {
    const p = r.p([2, 3, 5]), n = p === 5 ? 2 : r.i(2, 3), k = r.i(3, 12);
    if (k % p === 0) return null;
    const t = Math.pow(p, n);
    return __spreadProps(__spreadValues({
      q: "".concat(p, "ˣ = ").concat(k, " olduğuna göre ").concat(p, "ˣ⁺").concat(us(n), " kaçtır?")
    }, say(r, k * t, [k + t, k * p * n, k + n, k * p])), {
      e: "Üsteki toplama çarpma olarak yazılır: ".concat(p, "ˣ⁺").concat(us(n), " = ").concat(p, "ˣ · ").concat(p).concat(us(n), " = ").concat(k, " · ").concat(t, " = ").concat(k * t, ".")
    });
  });
  g("koklu", T, M, "Köklü Sayılar", (r) => {
    const q = r.p([2, 3, 5]), [a, b, c] = r.s([2, 3, 4, 5, 6, 7]), v = a + b - c;
    if (v < 2) return null;
    return __spreadProps(__spreadValues({
      q: "√".concat(a * a * q, " + √").concat(b * b * q, " − √").concat(c * c * q, " işleminin sonucu kaçtır?")
    }, say(r, v, [a + b + c, a - b + c, b + c - a, v + 1], { f: (x) => (x === 1 ? "" : nf(x)) + "√" + q, step: 1 })), {
      e: "Kök içindeki tam kareler dışarı çıkar: ".concat(a, "√").concat(q, " + ").concat(b, "√").concat(q, " − ").concat(c, "√").concat(q, " = ").concat(v, "√").concat(q, ".")
    });
  });
  g("eslenik", T, M, "Köklü Sayılar", (r) => {
    const [a, b] = r.p([[7, 3], [7, 5], [5, 3], [5, 2], [11, 7], [11, 5], [10, 7], [7, 2], [13, 10], [13, 7], [11, 3]]), d = a - b, k = r.i(1, 3), n = d * k, t = k === 1 ? "" : k;
    const v = k === 1 ? "√".concat(a, " + √").concat(b) : "".concat(k, "(√").concat(a, " + √").concat(b, ")");
    return __spreadProps(__spreadValues({
      q: "".concat(n, "/(√").concat(a, " − √").concat(b, ") ifadesinin eşiti aşağıdakilerden hangisidir?")
    }, soz(r, v, [k === 1 ? "√".concat(a, " − √").concat(b) : "".concat(t, "(√").concat(a, " − √").concat(b, ")"), "".concat(n, "(√").concat(a, " + √").concat(b, ")"), kok(k * k * (a + b)), "(√".concat(a, " + √").concat(b, ")/").concat(d)])), {
      e: "Pay ve payda √".concat(a, " + √").concat(b, " ile çarpılır; payda ").concat(a, " − ").concat(b, " = ").concat(d, " olur. ").concat(n, " : ").concat(d, " = ").concat(k, " olduğundan sonuç ").concat(v, ".")
    });
  });
  g("ozdeslik", T, M, "Çarpanlara Ayırma", (r) => {
    const b = r.i(1, 7), a = r.i(b + 1, 9), fark = r.n() < 0.5, p = fark ? a - b : a + b, q = a * b, v = a * a + b * b, s = fark ? 1 : -1;
    return __spreadProps(__spreadValues({
      q: "a ".concat(fark ? "−" : "+", " b = ").concat(p, " ve a · b = ").concat(q, " olduğuna göre a² + b² kaçtır?")
    }, say(r, v, [p * p, p * p - s * 2 * q, p * p + s * q, p * p - s * q])), {
      e: "(a ".concat(fark ? "−" : "+", " b)² = a² ").concat(fark ? "−" : "+", " 2ab + b² olduğundan a² + b² = ").concat(p, "² ").concat(fark ? "+" : "−", " 2 · ").concat(q, " = ").concat(v, ".")
    });
  });
  g("ozdeslik2", T, M, "Çarpanlara Ayırma", (r) => {
    const k = r.i(3, 11), art = r.n() < 0.5, v = k * k + (art ? -2 : 2);
    return __spreadProps(__spreadValues({
      q: "x ".concat(art ? "+" : "−", " 1/x = ").concat(k, " olduğuna göre x² + 1/x² kaçtır?")
    }, say(r, v, [k * k, k * k + (art ? 2 : -2), 2 * k, k * k + (art ? -1 : 1)])), {
      e: "İki tarafın karesi alınır: x² ".concat(art ? "+" : "−", " 2 + 1/x² = ").concat(k * k, ". Buradan x² + 1/x² = ").concat(v, ".")
    });
  });
  g("oran", T, M, "Oran ve Orantı", (r) => {
    const [x, y, z] = r.s([2, 3, 4, 5, 6, 7, 8, 9]), t = r.i(2, 9), i = r.i(0, 2), v = [x, y, z][i] * t, S = (x + y + z) * t;
    return __spreadProps(__spreadValues({
      q: "a/".concat(x, " = b/").concat(y, " = c/").concat(z, " ve a + b + c = ").concat(S, " olduğuna göre ").concat("abc"[i], " kaçtır?")
    }, say(r, v, [t, [y, z, x][i] * t, [z, x, y][i] * t, S / 3])), {
      e: "Ortak oran k olsun: ".concat(x, "k + ").concat(y, "k + ").concat(z, "k = ").concat(x + y + z, "k = ").concat(S, ", k = ").concat(t, ". ").concat("abc"[i], " = ").concat([x, y, z][i], " · ").concat(t, " = ").concat(v, ".")
    });
  });
  g("tersoran", T, M, "Oran ve Orantı", (r) => {
    const a = r.i(3, 12), b = r.i(3, 15), d = r.i(4, 24);
    if (a === b || a * d % b) return null;
    const v = a * d / b;
    if (v < 2 || v > 40) return null;
    return __spreadProps(__spreadValues({
      q: "Eşit hızda çalışan ".concat(a, " işçi bir işi ").concat(d, " günde bitiriyor. Aynı işi ").concat(b, " işçi kaç günde bitirir?")
    }, say(r, v, [b * d / a, d - (b - a), d + (b - a), d])), {
      e: "İşçi sayısı ile süre ters orantılıdır, çarpımları değişmez: ".concat(a, " · ").concat(d, " = ").concat(b, " · x, x = ").concat(v, ".")
    });
  });
  g("denklem", T, M, "Denklem Çözme", (r) => {
    const c = r.i(1, 4), a = c + r.i(1, 4), b = r.i(1, 6), x = r.nz(-6, 9), d = a * (x - b) - c * x;
    return __spreadProps(__spreadValues({
      q: "".concat(a, "(x − ").concat(b, ") = ").concat(pol([c, d]), " denkleminin çözümü kaçtır?")
    }, say(r, x, [-x, (d + b) / (a - c), (d - a * b) / (a - c), (d + a * b) / (a + c)], { neg: 1 })), {
      e: "Parantez açılır: ".concat(a, "x − ").concat(a * b, " = ").concat(pol([c, d]), ". Bilinmeyenler bir yana: ").concat(tm(a - c, "x"), " = ").concat(nf(d + a * b), ", x = ").concat(nf(x), ".")
    });
  });
  g("sistem", T, M, "Denklem Çözme", (r) => {
    const x = r.i(1, 9), y = r.i(1, 9), a = r.i(1, 4), b = r.i(2, 5), c = r.i(1, 4), d = r.i(1, 4);
    if (a * d + b * c === 0 || x === y || a === b) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(tm(a, "x"), " + ").concat(tm(b, "y"), " = ").concat(a * x + b * y, " ve ").concat(tm(c, "x"), " − ").concat(tm(d, "y"), " = ").concat(nf(c * x - d * y), " olduğuna göre x + y kaçtır?")
    }, say(r, x + y, [x, y, Math.abs(x - y), x * y])), {
      e: "İki denklem birlikte çözülünce x = ".concat(x, " ve y = ").concat(y, " bulunur. Toplam ").concat(x + y, ".")
    });
  });
  g("esitsizlik", T, M, "Basit Eşitsizlikler", (r) => {
    const a = r.i(2, 4), b = r.i(1, 7), lo = r.i(-10, 5), hi = lo + r.i(9, 24), x = [];
    for (let i = -60; i <= 60; i++) if (lo <= a * i - b && a * i - b < hi) x.push(i);
    const v = x.length;
    if (v < 3) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(nf(lo), " ≤ ").concat(a, "x − ").concat(b, " < ").concat(nf(hi), " eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?")
    }, say(r, v, [v + 1, v - 1, hi - lo, v + 2])), {
      e: "Her tarafa ".concat(b, " eklenip ").concat(a, " ile bölünür: ").concat(kf((lo + b) / a), " ≤ x < ").concat(kf((hi + b) / a), ". Bu aralıkta ").concat(nf(x[0]), " ile ").concat(nf(x[v - 1]), " dahil ").concat(v, " tam sayı vardır.")
    });
  });
  g("mutlak", T, M, "Mutlak Değer", (r) => {
    const a = r.p([1, 2, 3]), x1 = r.i(1, 9), x2 = r.nz(-8, 8), b = a * (x1 + x2) / 2, c = a * (x1 - x2) / 2;
    if (c <= 0 || b <= 0 || !Number.isInteger(b)) return null;
    const v = x1 * x2;
    return __spreadProps(__spreadValues({
      q: "|".concat(tm(a, "x"), " − ").concat(b, "| = ").concat(c, " denklemini sağlayan x değerlerinin çarpımı kaçtır?")
    }, say(r, v, [-v, x1 + x2, x1, x2], { neg: 1 })), {
      e: "".concat(tm(a, "x"), " − ").concat(b, " = ").concat(c, " için x = ").concat(nf(x1), "; ").concat(tm(a, "x"), " − ").concat(b, " = −").concat(c, " için x = ").concat(nf(x2), ". Çarpımları ").concat(nf(v), ".")
    });
  });
  g("mutlak2", T, M, "Mutlak Değer", (r) => {
    const a = r.i(1, 9), b = r.i(3, 12), v = 2 * b - 1, s = r.n() < 0.5;
    return __spreadProps(__spreadValues({
      q: "|x ".concat(s ? "−" : "+", " ").concat(a, "| < ").concat(b, " eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?")
    }, say(r, v, [2 * b, 2 * b + 1, b, b - 1])), {
      e: "−".concat(b, " < x ").concat(s ? "−" : "+", " ").concat(a, " < ").concat(b, " demektir; buradan ").concat(nf(-b + (s ? a : -a)), " < x < ").concat(nf(b + (s ? a : -a)), ". Uçlar dahil olmadığından ").concat(v, " tam sayı vardır.")
    });
  });
  g("ayak", T, M, "Sayı Problemleri", (r) => {
    const v = r.i(5, 24), t = r.i(5, 24), n = v + t, a = 4 * v + 2 * t;
    if (v === t) return null;
    return __spreadProps(__spreadValues({
      q: "Tavuk ve tavşanlardan oluşan ".concat(n, " hayvanlık bir çiftlikte toplam ").concat(a, " ayak sayılıyor. Çiftlikte kaç tavşan vardır?")
    }, say(r, v, [t, a / 4, v + 2, a - 2 * n])), {
      e: "Hepsi tavuk olsaydı 2 · ".concat(n, " = ").concat(2 * n, " ayak olurdu. Fazladan ").concat(a - 2 * n, " ayağı tavşanlar getirir, her biri 2 fazla: ").concat(a - 2 * n, " : 2 = ").concat(v, ".")
    });
  });
  g("sinav", T, M, "Sayı Problemleri", (r) => {
    const n = r.p([20, 25, 30, 40]), p = r.i(3, 5), q = r.i(1, 2), d = r.i(Math.ceil(n * 0.55), n - 2), S = p * d - q * (n - d);
    return __spreadProps(__spreadValues({
      q: "".concat(n, " soruluk bir sınavda her doğru cevap ").concat(p, " puan kazandırıyor, her yanlış cevap ").concat(q, " puan götürüyor. Bütün soruları cevaplayan bir öğrenci ").concat(S, " puan aldığına göre kaç soruyu doğru cevaplamıştır?")
    }, say(r, d, [n - d, d - 2, d + 2, S / p], { max: n })), {
      e: "Doğru sayısı x olsun: ".concat(p, "x − ").concat(q === 1 ? "" : q + " · ", "(").concat(n, " − x) = ").concat(S, ". ").concat(p + q, "x = ").concat(S + q * n, ", x = ").concat(d, ".")
    });
  });
  g("kesirprob", T, M, "Kesir Problemleri", (r) => {
    const a = r.i(3, 6), b = r.i(2, 5), t = r.i(3, 12), X = a * b * t, k = (a - 1) * (b - 1) * t;
    return __spreadProps(__spreadValues({
      q: "Bir araç gideceği yolun önce 1/".concat(ek(a, "sini"), ", sonra kalan yolun 1/").concat(ek(b, "sini"), " gidiyor. Geriye ").concat(k, " km kaldığına göre yolun tamamı kaç km'dir?")
    }, say(r, X, [k / (1 - 1 / a - 1 / b), k * a / (a - 1), k * b / (b - 1), k + a * b])), {
      e: "İlk parçadan sonra yolun ".concat(a - 1, "/").concat(a, " kadarı kalır; bunun da ").concat(b - 1, "/").concat(b, " kadarı kalır: x · ").concat(a - 1, "/").concat(a, " · ").concat(b - 1, "/").concat(b, " = ").concat(k, ", x = ").concat(X, ".")
    });
  });
  g("yas", T, M, "Yaş Problemleri", (r) => {
    const o = r.i(4, 14), k = r.i(3, 8), n = r.i(2, 20), b = k * o, m = (b + n) / (o + n);
    if (!Number.isInteger(m) || m < 2 || b < 24 || b > 52 || b - o < 19) return null;
    return __spreadProps(__spreadValues({
      q: "Bir annenin yaşı kızının yaşının ".concat(k, " katıdır. ").concat(n, " yıl sonra annenin yaşı kızının yaşının ").concat(m, " katı olacağına göre anne şimdi kaç yaşındadır?")
    }, say(r, b, [b + n, (k - 1) * o, b - n, m * o + n])), {
      e: "Kızın yaşı x olsun: ".concat(k, "x + ").concat(n, " = ").concat(m, "(x + ").concat(n, "). Buradan x = ").concat(o, ", anne ").concat(k, " · ").concat(o, " = ").concat(b, " yaşındadır.")
    });
  });
  g("indirim", T, M, "Yüzde, Kâr ve Zarar Problemleri", (r) => {
    const a = 10 * r.i(1, 5), b = 10 * r.i(1, 5), v = a + b - a * b / 100;
    return __spreadProps(__spreadValues({
      q: "Bir ürüne önce %".concat(a, ", sonra indirimli fiyatı üzerinden %").concat(b, " indirim yapılıyor. Ürünün fiyatı ilk fiyatına göre yüzde kaç azalmıştır?")
    }, say(r, v, [a + b, a + b - 10, Math.max(a, b), a * b / 100], { max: 95 })), {
      e: "100 TL'lik ürün önce ".concat(100 - a, " TL, sonra ").concat(nf((100 - a) * (100 - b) / 100), " TL olur. Toplam azalma %").concat(nf(v), ". İkinci indirim küçülen fiyattan yapıldığı için yüzdeler toplanmaz.")
    });
  });
  g("kar", T, M, "Yüzde, Kâr ve Zarar Problemleri", (r) => {
    const m = 100 * r.i(2, 20), a = 10 * r.i(3, 8), b = 10 * r.i(1, 3), e = m * (100 + a) / 100, v = e * (100 - b) / 100;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Maliyeti ".concat(nf(m), " TL olan bir ürünün etiketine %").concat(a, " kârlı fiyat yazılıyor. Ürün, etiket fiyatı üzerinden %").concat(b, " indirimle satılırsa satış fiyatı kaç TL olur?")
    }, say(r, v, [m * (100 + a - b) / 100, e, e - m * b / 100, m])), {
      e: "Etiket fiyatı ".concat(nf(m), " · ").concat(nf((100 + a) / 100), " = ").concat(nf(e), " TL. Bunun %").concat(ek(100 - b, "si"), " ").concat(nf(v), " TL.")
    });
  });
  g("karisim", T, M, "Karışım Problemleri", (r) => {
    const a = 50 * r.i(1, 8), b = 50 * r.i(1, 8), p = 5 * r.i(1, 10), q = 5 * r.i(1, 12), v = (a * p + b * q) / (a + b);
    if (p === q || a === b || !Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Kütlece %".concat(p, " şeker içeren ").concat(a, " g şekerli su ile kütlece %").concat(q, " şeker içeren ").concat(b, " g şekerli su karıştırılıyor. Karışımın şeker yüzdesi kaçtır?")
    }, say(r, v, [(p + q) / 2, p + q, Math.abs(p - q), (a * q + b * p) / (a + b)], { max: 95 })), {
      e: "Şeker miktarı ".concat(nf(a * p / 100), " + ").concat(nf(b * q / 100), " = ").concat(nf((a * p + b * q) / 100), " g, toplam kütle ").concat(a + b, " g. Oran %").concat(v, ".")
    });
  });
  g("karsilasma", T, M, "Hareket Problemleri", (r) => {
    const a = 10 * r.i(5, 11), b = 10 * r.i(5, 11), t = r.i(2, 6), D = (a + b) * t;
    if (a === b) return null;
    return __spreadProps(__spreadValues({
      q: "Aralarında ".concat(D, " km bulunan iki araç, saatte ").concat(a, " km ve ").concat(b, " km sabit hızla aynı anda birbirine doğru yola çıkıyor. Araçlar kaç saat sonra karşılaşır?")
    }, say(r, t, [D / a, D / b, D / Math.abs(a - b), t + 1])), {
      e: "Birbirine doğru giden araçların hızları toplanır: ".concat(D, " : (").concat(a, " + ").concat(b, ") = ").concat(t, " saat.")
    });
  });
  g("yetisme", T, M, "Hareket Problemleri", (r) => {
    const b = 10 * r.i(4, 9), a = b + 10 * r.i(1, 5), t = r.i(2, 7), D = (a - b) * t;
    return __spreadProps(__spreadValues({
      q: "Saatte ".concat(a, " km hızla giden bir araç, kendisinden ").concat(D, " km önde ve saatte ").concat(b, " km hızla aynı yönde giden başka bir araca kaç saat sonra yetişir?")
    }, say(r, t, [D / a, D / b, D / 10, t + 1, t - 1])), {
      e: "Aynı yönde gidişte aradaki fark, hızların farkıyla kapanır: ".concat(D, " : (").concat(a, " − ").concat(b, ") = ").concat(t, " saat.")
    });
  });
  g("isci", T, M, "İşçi ve Havuz Problemleri", (r) => {
    const [a, b, v] = r.p([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [5, 20, 4], [8, 24, 6], [9, 18, 6], [15, 30, 10], [14, 35, 10], [21, 28, 12], [24, 40, 15], [12, 36, 9], [10, 40, 8]]), sw = r.n() < 0.5;
    return __spreadProps(__spreadValues({
      q: "Bir işi ".concat(r.p(KIZ), " tek başına ").concat(sw ? b : a, " günde, ").concat(r.p(ERK), " tek başına ").concat(sw ? a : b, " günde bitiriyor. İkisi birlikte aynı işi kaç günde bitirir?")
    }, say(r, v, [(a + b) / 2, a + b, b - a, v + 1])), {
      e: "Birlikte bir günde işin 1/".concat(a, " + 1/").concat(b, " = 1/").concat(v, " kadarını yaparlar; iş ").concat(v, " günde biter.")
    });
  });
  g("havuz", T, M, "İşçi ve Havuz Problemleri", (r) => {
    const [a, b, v] = r.p([[3, 4, 12], [4, 6, 12], [6, 8, 24], [4, 5, 20], [6, 9, 18], [8, 12, 24], [10, 15, 30], [5, 6, 30], [3, 12, 4], [2, 6, 3], [6, 10, 15], [12, 20, 30]]);
    return __spreadProps(__spreadValues({
      q: "Üstteki musluk boş bir havuzu ".concat(a, " saatte dolduruyor, dipteki musluk dolu havuzu ").concat(b, " saatte boşaltıyor. Havuz boşken iki musluk birlikte açılırsa havuz kaç saatte dolar?")
    }, say(r, v, [a * b / (a + b), b - a, a + b, v - 1])), {
      e: "Bir saatte havuzun 1/".concat(a, " − 1/").concat(b, " = 1/").concat(v, " kadarı dolar; havuz ").concat(v, " saatte dolar.")
    });
  });
  g("kume", T, M, "Kümeler", (r) => {
    const k = r.i(3, 9), a = r.i(5, 14), b = r.i(4, 13), h = r.i(2, 7), N = a + b + k + h;
    if (a === b) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(N, " kişilik bir sınıfta futbol oynayan ").concat(a + k, ", basketbol oynayan ").concat(b + k, ", bu iki oyunu da oynamayan ").concat(h, " öğrenci vardır. Hem futbol hem basketbol oynayan kaç öğrenci vardır?")
    }, say(r, k, [a + b + 2 * k - N, Math.abs(a - b), k + h, a])), {
      e: "En az birini oynayanlar ".concat(N, " − ").concat(h, " = ").concat(N - h, " kişi. ").concat(a + k, " + ").concat(b + k, " − ").concat(N - h, " = ").concat(k, "; ikisini de oynayanlar iki kez sayıldığı için çıkarılır.")
    });
  });
  g("fonk", T, M, "Fonksiyonlar", (r) => {
    const a = r.i(2, 4), b = r.nz(-5, 5), c = r.i(2, 6), d = r.nz(-7, 9), x = r.i(1, 6), k = a * x + b, v = c * x + d;
    return __spreadProps(__spreadValues({
      q: "f(".concat(pol([a, b]), ") = ").concat(pol([c, d]), " olduğuna göre f(").concat(nf(k), ") kaçtır?")
    }, say(r, v, [c * k + d, x, a * v + b, c * x - d], { neg: 1 })), {
      e: "".concat(pol([a, b]), " = ").concat(nf(k), " için x = ").concat(x, ". Bu değer sağ tarafa yazılır: ").concat(c, " · ").concat(x).concat(ar(d), " = ").concat(nf(v), ".")
    });
  });
  g("bileske", T, M, "Fonksiyonlar", (r) => {
    const a = r.i(2, 5), b = r.nz(-6, 6), c = r.nz(-5, 5), k = r.nz(-3, 4), gk = k * k + c, v = a * gk + b, fk = a * k + b;
    return __spreadProps(__spreadValues({
      q: "f(x) = ".concat(pol([a, b]), " ve g(x) = ").concat(pol([1, 0, c]), " olduğuna göre (f∘g)(").concat(nf(k), ") kaçtır?")
    }, say(r, v, [fk * fk + c, fk * gk, fk + gk, gk], { neg: 1 })), {
      e: "Önce içteki g hesaplanır: g(".concat(nf(k), ") = ").concat(nf(gk), ". Sonra f(").concat(nf(gk), ") = ").concat(a, " · ").concat(pr(gk)).concat(ar(b), " = ").concat(nf(v), ".")
    });
  });
  g("ters", T, M, "Fonksiyonlar", (r) => {
    const a = r.i(2, 6), b = r.nz(-9, 9), x = r.nz(-5, 8), m = a * x + b;
    return __spreadProps(__spreadValues({
      q: "f(x) = ".concat(pol([a, b]), " olduğuna göre f⁻¹(").concat(nf(m), ") kaçtır?")
    }, say(r, x, [a * m + b, (m + b) / a, -x, m - b], { neg: 1 })), {
      e: "f⁻¹(".concat(nf(m), ") = x ise f(x) = ").concat(nf(m), " demektir: ").concat(pol([a, b]), " = ").concat(nf(m), ", x = ").concat(nf(x), ".")
    });
  });
  g("polkalan", T, M, "Polinomlar", (r) => {
    const a = r.nz(-4, 4), b = r.nz(-5, 5), c = r.nz(-8, 8), k = r.nz(-3, 3), P = (x) => x * x * x + a * x * x + b * x + c, v = P(k);
    return __spreadProps(__spreadValues({
      q: "P(x) = ".concat(pol([1, a, b, c]), " polinomunun ").concat(k > 0 ? "x − " + k : "x + " + -k, " ile bölümünden kalan kaçtır?")
    }, say(r, v, [P(-k), c, -v, v - c], { neg: 1 })), {
      e: "Kalan, böleni sıfır yapan değerin polinomdaki karşılığıdır: P(".concat(nf(k), ") = ").concat(nf(k * k * k)).concat(ar(a * k * k)).concat(ar(b * k)).concat(ar(c), " = ").concat(nf(v), ".")
    });
  });
  g("kokler", T, M, "İkinci Dereceden Denklemler", (r) => {
    const x = r.nz(-7, 7), y = r.nz(-7, 7), S = x + y, P = x * y, v = S * S - 2 * P;
    if (x === y || !S) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(pol([1, -S, P]), " = 0 denkleminin kökleri x₁ ve x₂ olduğuna göre x₁² + x₂² kaçtır?")
    }, say(r, v, [S * S, S * S + 2 * P, S * S - P, Math.abs(P)])), {
      e: "Kökler toplamı ".concat(nf(S), ", çarpımı ").concat(nf(P), ". x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = ").concat(S * S).concat(ar(-2 * P), " = ").concat(v, ".")
    });
  });
  g("kokler2", T, M, "İkinci Dereceden Denklemler", (r) => {
    const x = r.nz(-6, 6), y = r.nz(-6, 6), S = x + y, P = x * y;
    if (x === y || !S) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(pol([1, -S, P]), " = 0 denkleminin kökleri x₁ ve x₂ olduğuna göre 1/x₁ + 1/x₂ kaçtır?")
    }, say(r, S / P, [P / S, -S / P, 1 / S, 1 / P, S], { f: kf, neg: 1, step: 1 / Math.abs(P) })), {
      e: "Paydalar eşitlenir: (x₁ + x₂)/(x₁ · x₂). Kökler toplamı ".concat(nf(S), ", çarpımı ").concat(nf(P), "; sonuç ").concat(kes(S, P), ".")
    });
  });
  g("yanyana", T, M, "Permütasyon", (r) => {
    const n = r.i(4, 6), v = 2 * fak(n - 1);
    return __spreadProps(__spreadValues({
      q: "Aralarında ".concat(r.p(KIZ), " ve ").concat(ek2(r.p(ERK)), " bulunduğu ").concat(n, " kişi yan yana ").concat(n, " koltuğa oturacaktır. ").concat("Bu ikisi yan yana olmak koşuluyla", " kaç farklı oturuş vardır?")
    }, say(r, v, [fak(n), fak(n - 1), fak(n) - v, 2 * fak(n - 2)])), {
      e: "Yan yana oturacak ikili tek kişi sayılır: ".concat(n - 1, "! = ").concat(fak(n - 1), ". İkili kendi içinde 2 biçimde yer değiştirir: 2 · ").concat(fak(n - 1), " = ").concat(v, ".")
    });
  });
  function ek2(ad) {
    return ad + "'" + { Mert: "in", Can: "ın", Emir: "in", Kerem: "in", Arda: "nın", Yusuf: "un" }[ad];
  }
  g("rakam", T, M, "Permütasyon", (r) => {
    const n = r.i(4, 8), cift = r.n() < 0.5, e = cift ? Math.floor(n / 2) : Math.ceil(n / 2), v = e * (n - 1) * (n - 2), l = [];
    for (let i = 1; i <= n; i++) l.push(i);
    return __spreadProps(__spreadValues({
      q: "".concat(l.join(", "), " rakamları kullanılarak rakamları farklı, üç basamaklı kaç ").concat(cift ? "çift" : "tek", " sayı yazılabilir?")
    }, say(r, v, [n * (n - 1) * (n - 2), e * n * n, e * (n - 1) * (n - 1), (n - e) * (n - 1) * (n - 2)])), {
      e: "Birler basamağı için ".concat(e, " seçenek var. Kalan rakamlardan onlara ").concat(n - 1, ", yüzlere ").concat(n - 2, " seçenek kalır: ").concat(e, " · ").concat(n - 1, " · ").concat(n - 2, " = ").concat(v, ".")
    });
  });
  g("ekip", T, M, "Kombinasyon", (r) => {
    const n = r.i(4, 7), m = r.i(3, 6), a = r.i(2, 3), b = r.i(1, 2), x = kom(n, a), y = kom(m, b), v = x * y;
    return __spreadProps(__spreadValues({
      q: "".concat(n, " kız ve ").concat(m, " erkek arasından ").concat(a, " kız ve ").concat(b, " erkekten oluşan bir ekip kaç farklı biçimde seçilebilir?")
    }, say(r, v, [x + y, kom(n + m, a + b), v * fak(a), x * m * b])), {
      e: "Kızlar C(".concat(n, ", ").concat(a, ") = ").concat(x, ", erkekler C(").concat(m, ", ").concat(b, ") = ").concat(y, " biçimde seçilir. İki seçim birlikte yapıldığı için çarpılır: ").concat(x, " · ").concat(y, " = ").concat(v, ".")
    });
  });
  g("top", T, M, "Olasılık", (r) => {
    const a = r.i(2, 6), b = r.i(2, 6), N = a + b, p = a * (a - 1) + b * (b - 1), q = N * (N - 1);
    if (a === b) return null;
    return __spreadProps(__spreadValues({
      q: "Bir torbada ".concat(a, " kırmızı ve ").concat(b, " mavi top vardır. Geri bırakılmadan art arda iki top çekiliyor. İki topun aynı renkte olma olasılığı kaçtır?")
    }, say(r, p / q, [1 - p / q, (a * a + b * b) / (N * N), a * (a - 1) / q, b * (b - 1) / q], { f: kf, max: 0.99, step: gcd(p, q) / q })), {
      e: "İkisi de kırmızı: ".concat(a, "/").concat(N, " · ").concat(a - 1, "/").concat(N - 1, ". İkisi de mavi: ").concat(b, "/").concat(N, " · ").concat(b - 1, "/").concat(N - 1, ". Toplamları ").concat(kes(p, q), ".")
    });
  });
  g("zar", T, M, "Olasılık", (r) => {
    const s = r.i(3, 11), v = 6 - Math.abs(s - 7);
    return __spreadProps(__spreadValues({
      q: "İki zar birlikte atılıyor. Üst yüze gelen sayıların toplamının ".concat(s, " olma olasılığı kaçtır?")
    }, say(r, v / 36, [1 / 11, 1 / 6, v / 12, (v + 1) / 36, (v - 1) / 36, 1 / 36], { f: kf, max: 0.9, step: 1 / 36 })), {
      e: "36 eşit olasılıklı durum var. Toplamı ".concat(s, " yapan ").concat(v, " durum bulunur: ").concat(v, "/36").concat(gcd(v, 36) > 1 ? " = " + kes(v, 36) : "", ".")
    });
  });
  g("ortalama", T, M, "Veri ve İstatistik", (r) => {
    const n = r.i(4, 9), m = r.i(8, 40), k = m + r.nz(-3, 4), v = k * (n + 1) - m * n;
    if (v < 1) return null;
    return __spreadProps(__spreadValues({
      q: "Aritmetik ortalaması ".concat(m, " olan ").concat(n, " sayıya bir sayı daha ekleniyor ve ortalama ").concat(k, " oluyor. Eklenen sayı kaçtır?")
    }, say(r, v, [k, 2 * k - m, k * n - m, Math.abs(k - m) * n])), {
      e: "Önceki toplam ".concat(n, " · ").concat(m, " = ").concat(n * m, ", yeni toplam ").concat(n + 1, " · ").concat(k, " = ").concat((n + 1) * k, ". Aradaki fark eklenen sayıdır: ").concat(v, ".")
    });
  });
  g("medyan", T, M, "Veri ve İstatistik", (r) => {
    const l = r.s([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]).slice(0, 7), s = l.slice().sort((a, b) => a - b), v = s[3];
    if (l[3] === v) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(l.join(", "), " sayılarından oluşan veri grubunun ortancası (medyan) kaçtır?")
    }, say(r, v, [l[3], s[2], s[4], Math.round(l.reduce((a, b) => a + b, 0) / 7)])), {
      e: "Sayılar önce sıralanır: ".concat(s.join(", "), ". Ortadaki, yani 4. sayı ").concat(v, ".")
    });
  });
  g("parabol", Y, M, "Parabol", (r) => {
    const a = r.p([1, 1, 2, -1]), h = r.nz(-4, 5), k = r.i(-12, 12), b = -2 * a * h, c = a * h * h + k;
    return __spreadProps(__spreadValues({
      q: "f(x) = ".concat(pol([a, b, c]), " fonksiyonunun alabileceği en ").concat(a > 0 ? "küçük" : "büyük", " değer kaçtır?")
    }, say(r, k, [c, h, -k, c + a * h * h], { neg: 1, sifir: 1 })), {
      e: "Tepe noktasının apsisi −b/(2a) = ".concat(nf(h), ". f(").concat(nf(h), ") = ").concat(nf(k), "; kollar ").concat(a > 0 ? "yukarı" : "aşağı", " baktığı için bu en ").concat(a > 0 ? "küçük" : "büyük", " değerdir.")
    });
  });
  g("trig", Y, M, "Trigonometri", (r) => {
    let [a, b, c] = r.p(UC);
    if (r.n() < 0.5) [a, b] = [b, a];
    const w = r.i(0, 2), ad = ["tan x", "cos x", "cot x"][w], v = [a + "/" + b, b + "/" + c, b + "/" + a][w];
    return __spreadProps(__spreadValues({
      q: "0° < x < 90° ve sin x = ".concat(a, "/").concat(c, " olduğuna göre ").concat(ad, " kaçtır?")
    }, soz(r, v, [b + "/" + a, a + "/" + b, b + "/" + c, c + "/" + a, c + "/" + b])), {
      e: "Karşı kenarı ".concat(a, ", hipotenüsü ").concat(c, " olan dik üçgende komşu kenar ").concat(b, " olur. ").concat(["Tanjant karşı / komşu", "Kosinüs komşu / hipotenüs", "Kotanjant komşu / karşı"][w], " oranıdır: ").concat(v, ".")
    });
  });
  g("sincos", Y, M, "Trigonometri", (r) => {
    const [a, b, c] = r.p(UC), top = r.n() < 0.5, s = top ? a + b : b - a, v = a * b / (c * c);
    return __spreadProps(__spreadValues({
      q: "sin x ".concat(top ? "+" : "−", " cos x = ").concat(kes(s, c), " olduğuna göre sin x · cos x kaçtır?")
    }, say(r, v, [2 * v, s * s / (2 * c * c), (s * s + c * c) / (2 * c * c), s / (2 * c), v / 2], { f: (x) => kes(Math.round(x * c * c), c * c), step: Math.max(1, Math.round(a * b / 6)) / (c * c) })), {
      e: "İki tarafın karesi alınır ve sin²x + cos²x = 1 yazılır: 1 ".concat(top ? "+" : "−", " 2 · sin x · cos x = ").concat(s * s, "/").concat(c * c, ". Buradan çarpım ").concat(kes(a * b, c * c), ".")
    });
  });
  g("log", Y, M, "Logaritma", (r) => {
    const a = r.p([2, 3, 5]), b = r.p([2, 3, 5, 10]), m = r.i(2, a === 2 ? 6 : a === 3 ? 4 : 3), n = r.i(1, b === 2 ? 5 : 3), v = m - n;
    if (a === b) return null;
    return __spreadProps(__spreadValues({
      q: "log".concat(alt(a), " ").concat(nf(Math.pow(a, m)), " + log").concat(alt(b), " (1/").concat(nf(Math.pow(b, n)), ") işleminin sonucu kaçtır?")
    }, say(r, v, [m + n, -v, m * n, m], { neg: 1, sifir: 1 })), {
      e: "".concat(nf(Math.pow(a, m)), " = ").concat(a).concat(us(m), " olduğundan ilk terim ").concat(m, ". 1/").concat(nf(Math.pow(b, n)), " = ").concat(b).concat(us(-n), " olduğundan ikinci terim −").concat(n, ". Toplam ").concat(nf(v), ".")
    });
  });
  g("logdenk", Y, M, "Logaritma", (r) => {
    const p = r.p([2, 3, 4, 5]), n = r.i(2, p === 2 ? 5 : 3), b = r.nz(-9, 9), t = Math.pow(p, n), v = t + b;
    return __spreadProps(__spreadValues({
      q: "log".concat(alt(p), " (x").concat(ar(-b), ") = ").concat(n, " denkleminin çözümü kaçtır?")
    }, say(r, v, [p * n + b, Math.pow(n, p) + b, t - b, t])), {
      e: "Logaritmanın tanımından x".concat(ar(-b), " = ").concat(p).concat(us(n), " = ").concat(t, ". Buradan x = ").concat(nf(v), ".")
    });
  });
  g("logab", Y, M, "Logaritma", (r) => {
    const i = r.i(1, 4), j = r.i(1, 3), lin = (x, y) => tm(x, "a") + " + " + tm(y, "b");
    if (i + j < 3) return null;
    const s = Math.pow(2, i) * Math.pow(3, j), v = lin(i, j);
    return __spreadProps(__spreadValues({
      q: "log 2 = a ve log 3 = b olduğuna göre log ".concat(s, " ifadesinin a ve b türünden eşiti aşağıdakilerden hangisidir?")
    }, soz(r, v, [lin(j, i), "a" + (i > 1 ? us(i) : "") + " · b" + (j > 1 ? us(j) : ""), lin(i + 1, j), lin(i, j + 1), nf(i * j) + "ab"])), {
      e: "".concat(s, " = 2").concat(i > 1 ? us(i) : "", " · 3").concat(j > 1 ? us(j) : "", ". Çarpımın logaritması toplam olur, üsler katsayı olarak başa geçer: ").concat(v, ".")
    });
  });
  g("aritmetik", Y, M, "Diziler", (r) => {
    const a = r.i(-5, 12), d = r.nz(-4, 7), p = r.i(2, 5), q = p + r.i(2, 5), n = q + r.i(2, 8), t = (k) => a + (k - 1) * d, v = t(n);
    return __spreadProps(__spreadValues({
      q: "Bir aritmetik dizide a".concat(alt(p), " = ").concat(nf(t(p)), " ve a").concat(alt(q), " = ").concat(nf(t(q)), " olduğuna göre a").concat(alt(n), " kaçtır?")
    }, say(r, v, [v + d, v - d, t(p) + n * d, t(q) + (n - p) * d], { neg: 1 })), {
      e: "Ortak fark (".concat(nf(t(q)), " − ").concat(pr(t(p)), ") : (").concat(q, " − ").concat(p, ") = ").concat(nf(d), ". a").concat(alt(n), " = a").concat(alt(q), " + ").concat(n - q, " · ").concat(pr(d), " = ").concat(nf(v), ".")
    });
  });
  g("arittop", Y, M, "Diziler", (r) => {
    const a = r.i(1, 9), d = r.i(2, 6), n = 2 * r.i(4, 10), son = a + (n - 1) * d, v = n * (a + son) / 2;
    return __spreadProps(__spreadValues({
      q: "İlk terimi ".concat(a, ", ortak farkı ").concat(d, " olan aritmetik dizinin ilk ").concat(n, " teriminin toplamı kaçtır?")
    }, say(r, v, [n * (2 * a + n * d) / 2, n * (a + son), n * son / 2, v + d])), {
      e: "Son terim ".concat(a, " + ").concat(n - 1, " · ").concat(d, " = ").concat(son, ". Toplam = ").concat(n, " · (").concat(a, " + ").concat(son, ") : 2 = ").concat(nf(v), ".")
    });
  });
  g("geometrik", Y, M, "Diziler", (r) => {
    const a = r.i(1, 6), q = r.p([2, 2, 3]), p = r.i(3, 4), n = p + 2, t = (k) => a * Math.pow(q, k - 1), v = t(n);
    return __spreadProps(__spreadValues({
      q: "Terimleri pozitif olan bir geometrik dizide a₁ = ".concat(a, " ve a").concat(alt(p), " = ").concat(t(p), " olduğuna göre a").concat(alt(n), " kaçtır?")
    }, say(r, v, [t(p) * q, t(p) + 2 * (t(p) - a) / (p - 1), v * q, t(p) * 2 * q])), {
      e: "Ortak çarpan r için ".concat(a === 1 ? "" : a + " · ", "r").concat(us(p - 1), " = ").concat(t(p), ", r = ").concat(q, ". a").concat(alt(n), " = ").concat(t(p), " · ").concat(q, "² = ").concat(nf(v), ".")
    });
  });
  g("limit", Y, M, "Limit ve Süreklilik", (r) => {
    const a = r.nz(-5, 6), b = r.nz(-6, 7), v = a + b;
    if (b === -a) return null;
    return __spreadProps(__spreadValues({
      q: "x, ".concat(ek(a, "e"), " yaklaşırken (").concat(pol([1, b - a, -a * b]), ")/(x").concat(ar(-a), ") ifadesinin limiti kaçtır?")
    }, say(r, v, [0, b, a - b, 2 * a], { neg: 1, sifir: 1 })), {
      e: "x = ".concat(nf(a), " yazılınca 0/0 çıkar. Pay (x").concat(ar(-a), ")(x").concat(ar(b), ") olarak çarpanlara ayrılır ve sadeleşir: x").concat(ar(b), " ifadesinde x = ").concat(nf(a), " için ").concat(nf(v), ".")
    });
  });
  g("turev", Y, M, "Türev", (r) => {
    const a = r.i(1, 3), b = r.nz(-5, 5), c = r.nz(-7, 7), d = r.nz(-9, 9), k = r.nz(-2, 3), v = 3 * a * k * k + 2 * b * k + c, f = a * k * k * k + b * k * k + c * k + d;
    return __spreadProps(__spreadValues({
      q: "f(x) = ".concat(pol([a, b, c, d]), " olduğuna göre f'(").concat(nf(k), ") kaçtır?")
    }, say(r, v, [f, v + d, 3 * a * k * k + 2 * b * k, a * k * k + b * k + c], { neg: 1, sifir: 1 })), {
      e: "f'(x) = ".concat(pol([3 * a, 2 * b, c]), ". x = ").concat(nf(k), " yazılınca ").concat(nf(3 * a * k * k)).concat(ar(2 * b * k)).concat(ar(c), " = ").concat(nf(v), ".")
    });
  });
  g("zincir", Y, M, "Türev", (r) => {
    const a = r.i(2, 4), n = r.i(3, 4), t = r.p([1, 2, -1]), k = r.i(1, 3), b = t - a * k, u = Math.pow(t, n - 1), v = n * a * u;
    if (!b) return null;
    return __spreadProps(__spreadValues({
      q: "f(x) = (".concat(pol([a, b]), ")").concat(us(n), " olduğuna göre f'(").concat(k, ") kaçtır?")
    }, say(r, v, [n * u, a * u, Math.pow(t, n), n * a, -v], { neg: 1 })), {
      e: "Zincir kuralı: f'(x) = ".concat(n, " · (").concat(pol([a, b]), ")").concat(us(n - 1), " · ").concat(a, ". x = ").concat(k, " için parantez ").concat(nf(t), ": ").concat(n, " · ").concat(pr(u), " · ").concat(a, " = ").concat(nf(v), ". İçin türevi olan ").concat(a, " unutulmamalı.")
    });
  });
  g("yerelmaks", Y, M, "Türevin Uygulamaları", (r) => {
    const a = r.i(1, 3), b = r.i(-8, 12), t = 2 * a * a * a, mx = r.n() < 0.5, v = mx ? b + t : b - t;
    return __spreadProps(__spreadValues({
      q: "f(x) = ".concat(pol([1, 0, -3 * a * a, b]), " fonksiyonunun yerel ").concat(mx ? "maksimum" : "minimum", " değeri kaçtır?")
    }, say(r, v, [mx ? b - t : b + t, b, mx ? -a : a, b + (mx ? a * a * a : -a * a * a)], { neg: 1, sifir: 1 })), {
      e: "f'(x) = 3x² − ".concat(3 * a * a, " = 0 için x = ").concat(a, " ve x = −").concat(a, ". Türev x = ").concat(mx ? "−" : "").concat(a, " noktasında ").concat(mx ? "artıdan eksiye" : "eksiden artıya", " geçer; yerel ").concat(mx ? "maksimum" : "minimum", " değer f(").concat(mx ? "−" : "").concat(a, ") = ").concat(nf(v), ".")
    });
  });
  g("integral", Y, M, "Belirli İntegral ve Alan", (r) => {
    const p = r.i(1, 2), q = r.nz(-3, 4), s = r.nz(-5, 6), lo = r.i(-1, 1), hi = lo + r.i(1, 3), I = (x) => p * x * x * x + q * x * x + s * x, v = I(hi) - I(lo), f = (x) => 3 * p * x * x + 2 * q * x + s;
    return __spreadProps(__spreadValues({
      q: "f(x) = ".concat(pol([3 * p, 2 * q, s]), " fonksiyonunun [").concat(nf(lo), ", ").concat(nf(hi), "] aralığındaki belirli integrali kaçtır?")
    }, say(r, v, [I(hi) + I(lo), I(hi), f(hi) - f(lo), -v], { neg: 1, sifir: 1 })), {
      e: "Ters türev F(x) = ".concat(pol([p, q, s, 0]), ". F(").concat(nf(hi), ") − F(").concat(nf(lo), ") = ").concat(nf(I(hi)), " − ").concat(pr(I(lo)), " = ").concat(nf(v), ".")
    });
  });
  g("karmasik", Y, M, "Karmaşık Sayılar", (r) => {
    const a = r.i(1, 6), b = r.i(1, 6), c = r.i(1, 6), d = r.i(1, 6), art = r.n() < 0.5, v = art ? a * c - b * d : a * c + b * d, im = art ? a * d + b * c : b * c - a * d;
    return __spreadProps(__spreadValues({
      q: "i² = −1 olmak üzere (".concat(a, " + ").concat(tm(b, "i"), ") · (").concat(c, " ").concat(art ? "+" : "−", " ").concat(tm(d, "i"), ") çarpımının gerçel kısmı kaçtır?")
    }, say(r, v, [art ? a * c + b * d : a * c - b * d, im, a * c, -v], { neg: 1, sifir: 1 })), {
      e: "Gerçel kısmı ".concat(a, " · ").concat(c, " ile i'li terimlerin çarpımı verir. i² = −1 olduğundan ").concat(a * c, " ").concat(art ? "−" : "+", " ").concat(b * d, " = ").concat(nf(v), ".")
    });
  });
  g("binom", Y, M, "Permütasyon, Kombinasyon, Binom", (r) => {
    const n = r.i(4, 6), k = r.i(2, n - 1), a = r.p([2, 3, -1, -2]), t = Math.pow(a, n - k), v = kom(n, k) * t;
    return __spreadProps(__spreadValues({
      q: "(x".concat(ar(a), ")").concat(us(n), " açılımında x").concat(us(k), " teriminin katsayısı kaçtır?")
    }, say(r, v, [kom(n, k), t, -v, kom(n, k) * Math.pow(a, k), v * 2], { neg: 1 })), {
      e: "x".concat(us(k), " terimi C(").concat(n, ", ").concat(k, ") · x").concat(us(k), " · ").concat(pr(a)).concat(n - k > 1 ? us(n - k) : "", " olur: ").concat(kom(n, k), " · ").concat(pr(t), " = ").concat(nf(v), ".")
    });
  });
  g("disaci", T, G, "Doğruda ve Üçgende Açılar", (r) => {
    const a = r.i(25, 85), b = r.i(25, 85);
    if (a === b) return null;
    return __spreadProps(__spreadValues({
      q: "Bir ABC üçgeninde A açısı ".concat(a, "°, B açısı ").concat(b, "° olduğuna göre C köşesindeki dış açı kaç derecedir?")
    }, say(r, a + b, [180 - a - b, 180 - a, 180 - b, 360 - a - b], { step: 5, max: 179 })), {
      e: "Bir dış açı, kendisine komşu olmayan iki iç açının toplamına eşittir: ".concat(a, " + ").concat(b, " = ").concat(a + b, ".")
    });
  });
  g("icaciortay", T, G, "Doğruda ve Üçgende Açılar", (r) => {
    const a = 2 * r.i(15, 60), v = 90 + a / 2;
    return __spreadProps(__spreadValues({
      q: "Bir ABC üçgeninde B ve C açılarının iç açıortayları I noktasında kesişiyor. A açısı ".concat(a, "° olduğuna göre BIC açısı kaç derecedir?")
    }, say(r, v, [180 - a, 90 - a / 2, 90 + a, 180 - a / 2], { step: 5, max: 179 })), {
      e: "B ve C açılarının toplamı ".concat(180 - a, "°, yarıları toplamı ").concat((180 - a) / 2, "°. BIC açısı 180 − ").concat((180 - a) / 2, " = ").concat(v, " derecedir; kısaca 90 + A/2.")
    });
  });
  g("ikizkenar", T, G, "Özel Üçgenler", (r) => {
    const t = 2 * r.i(10, 70), v = (180 - t) / 2;
    if (t === v || t === 90) return null;
    return __spreadProps(__spreadValues({
      q: "Tepe açısı ".concat(t, "° olan ikizkenar üçgenin bir taban açısının dış açısı kaç derecedir?")
    }, say(r, 180 - v, [v, 180 - t, 90 + t, t], { step: 5, max: 179 })), {
      e: "Taban açıları eşittir: (180 − ".concat(t, ") : 2 = ").concat(v, "°. Dış açı 180 − ").concat(v, " = ").concat(180 - v, "°.")
    });
  });
  g("merdiven", T, G, "Dik Üçgen ve Pisagor", (r) => {
    const [a, b, c] = r.p(KAT);
    return r.n() < 0.5 ? __spreadProps(__spreadValues({
      q: "".concat(c, " metrelik bir merdiven, ayağı duvardan ").concat(a, " metre uzakta olacak biçimde dik bir duvara yaslanıyor. Merdivenin üst ucu yerden kaç metre yüksektedir?")
    }, say(r, b, [c - a, a, b - 1, b + 1], { max: c - 1 })), {
      e: "Pisagor bağıntısı: ".concat(a, "² + h² = ").concat(c, "², h² = ").concat(c * c, " − ").concat(a * a, " = ").concat(b * b, ", h = ").concat(b, ".")
    }) : __spreadProps(__spreadValues({
      q: "Dik bir duvara yaslanan ".concat(c, " metrelik bir merdivenin üst ucu yerden ").concat(b, " metre yüksektedir. Merdivenin ayağı duvardan kaç metre uzaktadır?")
    }, say(r, a, [c - b, a - 1, a + 1, b], { max: c - 1 })), {
      e: "Pisagor bağıntısı: x² + ".concat(b, "² = ").concat(c, "², x² = ").concat(c * c, " − ").concat(b * b, " = ").concat(a * a, ", x = ").concat(a, ".")
    });
  });
  g("otuzaltmis", T, G, "Özel Üçgenler", (r) => {
    const k = r.i(2, 12);
    return __spreadProps(__spreadValues({
      q: "Bir dar açısı 30° olan dik üçgende hipotenüs ".concat(2 * k, " cm olduğuna göre 60°'lik açının karşısındaki kenar kaç cm'dir?")
    }, soz(r, kok(3 * k * k), [nf(k), kok(2 * k * k), kok(12 * k * k), kok(8 * k * k), nf(2 * k)])), {
      e: "30°'lik açının karşısındaki kenar hipotenüsün yarısı, yani ".concat(k, " cm. 60°'lik açının karşısındaki kenar bunun √3 katıdır: ").concat(kok(3 * k * k), " cm.")
    });
  });
  g("icaciteo", T, G, "Açıortay ve Kenarortay", (r) => {
    const c = r.i(3, 12), b = r.i(3, 14), t = r.p([0.5, 1, 1.5, 2, 1 / 3, 2 / 3]), m = c * t, n = b * t;
    if (b === c || !Number.isInteger(+m.toFixed(9)) || !Number.isInteger(+n.toFixed(9)) || m + n <= Math.abs(b - c) || m + n >= b + c || m < 2) return null;
    const mm = Math.round(m), nn = Math.round(n);
    return __spreadProps(__spreadValues({
      q: "ABC üçgeninde A açısının iç açıortayı [BC] kenarını D noktasında kesiyor. |AB| = ".concat(c, " cm, |AC| = ").concat(b, " cm, |BD| = ").concat(mm, " cm olduğuna göre |DC| kaç cm'dir?")
    }, say(r, nn, [mm, mm * c / b, b - mm, mm + b - c])), {
      e: "İç açıortay teoremi: |AB|/|AC| = |BD|/|DC|. ".concat(c, "/").concat(b, " = ").concat(mm, "/|DC|, |DC| = ").concat(nn, ".")
    });
  });
  g("yukseklik", T, G, "Üçgende Alan", (r) => {
    const k = r.i(1, 8), v = 2.4 * k;
    return __spreadProps(__spreadValues({
      q: "Dik kenarları ".concat(3 * k, " cm ve ").concat(4 * k, " cm olan dik üçgende hipotenüse ait yükseklik kaç cm'dir?")
    }, say(r, v, [2.5 * k, 3 * k, 2 * k, 1.2 * k, 3.5 * k], { dec: 1, step: k })), {
      e: "Hipotenüs ".concat(5 * k, " cm. Alan iki yoldan yazılır: ").concat(3 * k, " · ").concat(4 * k, " = ").concat(5 * k, " · h, h = ").concat(nf(v), ".")
    });
  });
  g("benzer", T, G, "Üçgende Benzerlik", (r) => {
    const p = r.i(2, 8), q = r.i(2, 9), t = r.i(1, 4), d = p * t, v = (p + q) * t;
    if (gcd(p, q) > 1 && p === q) return null;
    return __spreadProps(__spreadValues({
      q: "ABC üçgeninde D noktası [AB], E noktası [AC] üzerinde ve [DE], [BC] kenarına paraleldir. |AD| = ".concat(p, " cm, |DB| = ").concat(q, " cm, |DE| = ").concat(d, " cm olduğuna göre |BC| kaç cm'dir?")
    }, say(r, v, [q * t, d + q, d * q / p + d + 1, d + p])), {
      e: "ADE ve ABC üçgenleri benzerdir: |AD|/|AB| = |DE|/|BC|. ".concat(p, "/").concat(p + q, " = ").concat(d, "/|BC|, |BC| = ").concat(v, ".")
    });
  });
  g("cokgen", T, G, "Çokgenler", (r) => {
    const n = r.p([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), d = 360 / n;
    return __spreadProps(__spreadValues({
      q: "Bir iç açısının ölçüsü ".concat(180 - d, "° olan düzgün çokgen kaç kenarlıdır?")
    }, say(r, n, [n - 2, n + 2, n - 1, n + 1, d], { min: 3 })), {
      e: "Bir dış açısı 180 − ".concat(180 - d, " = ").concat(d, "°. Dış açılar toplamı 360° olduğundan kenar sayısı 360 : ").concat(d, " = ").concat(n, ".")
    });
  });
  g("kosegen", T, G, "Çokgenler", (r) => {
    const n = r.i(5, 14), v = n * (n - 3) / 2;
    return __spreadProps(__spreadValues({
      q: "".concat(n, " kenarlı dışbükey bir çokgenin kaç köşegeni vardır?")
    }, say(r, v, [n * (n - 3), n * (n - 1) / 2, n * (n - 2) / 2, n - 3])), {
      e: "Her köşeden ".concat(n, " − 3 = ").concat(n - 3, " köşegen çizilir ve her köşegen iki kez sayılır: ").concat(n, " · ").concat(n - 3, " : 2 = ").concat(v, ".")
    });
  });
  g("eskenar", T, G, "Eşkenar Dörtgen", (r) => {
    const [a, b, c] = dik(r);
    return __spreadProps(__spreadValues({
      q: "Köşegen uzunlukları ".concat(2 * a, " cm ve ").concat(2 * b, " cm olan eşkenar dörtgenin çevresi kaç cm'dir?")
    }, say(r, 4 * c, [2 * a * b, 2 * (a + b), 4 * (a + b), c])), {
      e: "Köşegenler dik kesişir ve birbirini ortalar. Bir kenar ".concat(a, " ve ").concat(b, " dik kenarlı üçgenin hipotenüsüdür: ").concat(c, " cm. Çevre 4 · ").concat(c, " = ").concat(4 * c, " cm.")
    });
  });
  g("yamuk", T, G, "Yamuk", (r) => {
    const a = r.i(4, 14), c = a + r.i(2, 12), h = r.i(3, 12), v = (a + c) * h / 2;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Taban uzunlukları ".concat(a, " cm ve ").concat(c, " cm, yüksekliği ").concat(h, " cm olan yamuğun alanı kaç cm²'dir?")
    }, say(r, v, [(a + c) * h, c * h / 2, a * h, a * c * h / 2])), {
      e: "Yamuğun alanı tabanlar toplamı ile yüksekliğin çarpımının yarısıdır: (".concat(a, " + ").concat(c, ") · ").concat(h, " : 2 = ").concat(v, ".")
    });
  });
  g("kiris", T, G, "Çember ve Daire", (r) => {
    const [a, b, c] = dik(r);
    return __spreadProps(__spreadValues({
      q: "Yarıçapı ".concat(c, " cm olan bir çemberde, merkeze uzaklığı ").concat(a, " cm olan kirişin uzunluğu kaç cm'dir?")
    }, say(r, 2 * b, [b, 2 * a, c, 2 * c - 2], { max: 2 * c - 1 })), {
      e: "Merkezden kirişe inen dikme kirişi ortalar. Yarım kiriş ".concat(c, "² − ").concat(a, "² = ").concat(b * b, " sayısının karekökü, yani ").concat(b, " cm. Kirişin tamamı ").concat(2 * b, " cm.")
    });
  });
  g("dilim", T, G, "Çember ve Daire", (r) => {
    const R = r.i(3, 12), al = r.p([30, 40, 45, 60, 72, 90, 120, 135, 150]), v = R * R * al / 360, yay = 2 * R * al / 360;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Yarıçapı ".concat(R, " cm ve merkez açısı ").concat(al, "° olan daire diliminin alanı kaç cm²'dir?")
    }, say(r, v, [yay, 2 * v, R * R, v / 2], { f: (x) => (x === 1 ? "" : nf(x)) + "π", step: 1 })), {
      e: "Dilim, dairenin ".concat(al, "/360 = ").concat(kes(al, 360), " kadarıdır: π · ").concat(R, "² · ").concat(kes(al, 360), " = ").concat(tm(v, "π"), ".")
    });
  });
  g("uzaklik", T, G, "Noktanın ve Doğrunun Analitiği", (r) => {
    const [a, b, c] = dik(r), x = r.i(-6, 6), y = r.i(-6, 6), sx = r.p([1, -1]), sy = r.p([1, -1]);
    return __spreadProps(__spreadValues({
      q: "A(".concat(nf(x), ", ").concat(nf(y), ") ve B(").concat(nf(x + sx * a), ", ").concat(nf(y + sy * b), ") noktaları arasındaki uzaklık kaç birimdir?")
    }, say(r, c, [a + b, Math.abs(a - b), Math.max(a, b), c + 1])), {
      e: "Apsisler farkı ".concat(a, ", ordinatlar farkı ").concat(b, ". Uzaklık ").concat(a, "² + ").concat(b, "² = ").concat(c * c, " sayısının karekökü, yani ").concat(c, ".")
    });
  });
  g("egim", T, G, "Noktanın ve Doğrunun Analitiği", (r) => {
    const x = r.i(-6, 6), y = r.i(-6, 6), dx = r.nz(-6, 6), dy = r.nz(-9, 9), v = dy / dx;
    if (Math.abs(v) === 1) return null;
    return __spreadProps(__spreadValues({
      q: "A(".concat(nf(x), ", ").concat(nf(y), ") ve B(").concat(nf(x + dx), ", ").concat(nf(y + dy), ") noktalarından geçen doğrunun eğimi kaçtır?")
    }, say(r, v, [-v, 1 / v, -1 / v, dy], { f: kf, neg: 1, step: 1 / Math.abs(dx) })), {
      e: "Eğim, ordinatlar farkının apsisler farkına oranıdır: (".concat(nf(y + dy), " − ").concat(pr(y), ")/(").concat(nf(x + dx), " − ").concat(pr(x), ") = ").concat(kes(dy, dx), ".")
    });
  });
  g("noktadogru", Y, G, "Doğrunun Analitiği", (r) => {
    const [a, b, c] = r.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10]]), x = r.i(-4, 5), y = r.i(-4, 5), v = r.i(1, 6), sb = r.p([1, -1]), k = r.p([1, -1]) * c * v - a * x - sb * b * y;
    if (!k) return null;
    return __spreadProps(__spreadValues({
      q: "A(".concat(nf(x), ", ").concat(nf(y), ") noktasının ").concat(a, "x ").concat(sb > 0 ? "+" : "−", " ").concat(b, "y").concat(ar(k), " = 0 doğrusuna uzaklığı kaç birimdir?")
    }, say(r, v, [c * v, v + 1, v + 2, Math.abs(k) / c])), {
      e: "Nokta denklemde yerine yazılır: |".concat(nf(a * x)).concat(ar(sb * b * y)).concat(ar(k), "| = ").concat(c * v, ". √(").concat(a, "² + ").concat(b, "²) = ").concat(c, " ile bölünür: ").concat(v, ".")
    });
  });
  g("cemberan", Y, G, "Çemberin Analitiği", (r) => {
    const a = r.nz(-5, 5), b = r.nz(-5, 5), R = r.i(2, 8), c = a * a + b * b - R * R;
    if (!c) return null;
    return __spreadProps(__spreadValues({
      q: "x² + y²".concat(ar(-2 * a), "x").concat(ar(-2 * b), "y").concat(ar(c), " = 0 çemberinin yarıçapı kaç birimdir?")
    }, say(r, R, [R * R, R + 1, R - 1, Math.abs(a) + Math.abs(b)])), {
      e: "Kareye tamamlanır: (x".concat(ar(-a), ")² + (y").concat(ar(-b), ")² = ").concat(a * a, " + ").concat(b * b).concat(ar(-c), " = ").concat(R * R, ". Yarıçap ").concat(R, ".")
    });
  });
  g("prizma", T, G, "Katı Cisimler", (r) => {
    const a = r.i(2, 7), b = r.i(3, 9), c = r.i(4, 11), s = a * b + b * c + a * c;
    return __spreadProps(__spreadValues({
      q: "Ayrıt uzunlukları ".concat(a, " cm, ").concat(b, " cm ve ").concat(c, " cm olan dikdörtgenler prizmasının yüzey alanı kaç cm²'dir?")
    }, say(r, 2 * s, [s, a * b * c, 4 * (a + b + c), 2 * s - 2 * a * b])), {
      e: "Karşılıklı yüzler eşittir: 2 · (".concat(a, " · ").concat(b, " + ").concat(b, " · ").concat(c, " + ").concat(a, " · ").concat(c, ") = 2 · ").concat(s, " = ").concat(2 * s, ".")
    });
  });
  g("koni", T, G, "Katı Cisimler", (r) => {
    const R = r.i(2, 9), h = r.i(3, 15), v = R * R * h / 3;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Taban yarıçapı ".concat(R, " cm ve yüksekliği ").concat(h, " cm olan dik koninin hacmi kaç cm³'tür?")
    }, say(r, v, [3 * v, 1.5 * v, R * h, 2 * v], { f: (x) => nf(x) + "π", step: 1, ok: Number.isInteger })), {
      e: "Koninin hacmi aynı tabanlı silindirin üçte biridir: π · ".concat(R, "² · ").concat(h, " : 3 = ").concat(nf(v), "π.")
    });
  });
  g("dairegrafik", T, M, "Grafik Problemleri", (r) => {
    const N = r.p([36, 40, 45, 60, 72, 90, 120]), a = r.i(Math.ceil(N / 5), Math.floor(N / 2.6)), b = r.i(Math.ceil(N / 6), Math.floor(N / 3)), c = r.i(Math.ceil(N / 8), Math.floor(N / 4)), d = N - a - b - c, k = 360 / N;
    if (d < N / 12 || (/* @__PURE__ */ new Set([a, b, c, d])).size < 4) return null;
    return __spreadProps(__spreadValues({
      q: "Bir öğrencinin bir haftada çözdüğü ".concat(N, " sorunun ").concat(ek(a, "si"), " matematik, ").concat(ek(b, "si"), " Türkçe, ").concat(ek(c, "si"), " fen, kalanı sosyal bilimler sorusudur. Bu dağılım bir daire grafiğiyle gösterildiğinde sosyal bilimlere ait dilimin merkez açısı kaç derece olur?")
    }, say(r, k * d, [d, k * a, k * b, k * c, k * (d + 1)])), {
      e: "Sosyal bilimler ".concat(N, " − (").concat(a, " + ").concat(b, " + ").concat(c, ") = ").concat(d, " soru. Daire 360° olduğundan her soruya 360 : ").concat(N, " = ").concat(k, " derece düşer: ").concat(d, " · ").concat(k, " = ").concat(k * d, " derece.")
    });
  });
  const ONR = [
    ["p ∧ q", (p, q) => p && q],
    ["p ∨ q", (p, q) => p || q],
    ["p ⇒ q", (p, q) => !p || q],
    ["q ⇒ p", (p, q) => !q || p],
    ["p ⇔ q", (p, q) => p === q],
    ["q ⇔ r", (p, q, r) => q === r],
    ["p' ∧ q", (p, q) => !p && q],
    ["p ∨ q'", (p, q) => p || !q],
    ["p' ⇒ r", (p, q, r) => p || r],
    ["q' ∧ r'", (p, q, r) => !q && !r],
    ["r' ∨ p", (p, q, r) => !r || p],
    ["(p ∨ q) ∧ r", (p, q, r) => (p || q) && r],
    ["(p ∧ q) ⇒ r", (p, q, r) => !(p && q) || r],
    ["p ∧ (q ∨ r)", (p, q, r) => p && (q || r)],
    ["p ⇒ (q ∧ r)", (p, q, r) => !p || q && r],
    ["(p ⇔ q) ∨ r", (p, q, r) => p === q || r],
    ["(q ∨ r) ⇒ p", (p, q, r) => !(q || r) || p]
  ];
  const onerme = (r, sekil) => {
    const d = { p: r.n() < 0.5, q: r.n() < 0.5, r: r.n() < 0.5 }, hedef = r.n() < 0.5, l = r.s(ONR).map(([t, f]) => [t, !!f(d.p, d.q, d.r)]), a = l.find((x) => x[1] === hedef), w = l.filter((x) => x[1] !== hedef).slice(0, 4);
    if (!a || w.length < 4) return null;
    const ad = (x) => x ? "doğru" : "yanlış", koy = a[0].replace(/([pqr])('?)/g, (_, k, u) => d[k] !== !!u ? "1" : "0");
    return __spreadProps(__spreadValues({
      q: "p önermesi ".concat(ad(d.p), ", q önermesi ").concat(ad(d.q), ", r önermesi ").concat(ad(d.r), " olduğuna göre aşağıdaki bileşik önermelerden hangisi ").concat(ad(hedef), "dur?").replace("yanlışdur", "yanlıştır")
    }, soz(r, sekil(a[0]), w.map((x) => sekil(x[0])))), {
      e: "Doğru için 1, yanlış için 0 yazılırsa ".concat(sekil(a[0]), " ≡ ").concat(sekil(koy), " ≡ ").concat(a[1] ? 1 : 0, ". Öbür önermelerin sonucu ").concat(a[1] ? 0 : 1, " çıkar.")
    });
  };
  g("onerme", T, M, "Mantık", (r) => onerme(r, (t) => t));
  g("sembolik", Y, "Felsefe", "Sembolik Mantık", (r) => onerme(r, (t) => t.replace(/([pqr])'/g, "~$1").replace("⇒", "→").replace("⇔", "↔")));
  g("ucgesit", T, G, "Açı ve Kenar Bağıntıları", (r) => {
    const a = r.i(4, 13), b = a + r.i(1, 9), v = 2 * a - 1;
    return __spreadProps(__spreadValues({
      q: "İki kenarının uzunluğu ".concat(a, " cm ve ").concat(b, " cm olan bir üçgenin üçüncü kenarının uzunluğu, santimetre cinsinden kaç farklı tam sayı değeri alabilir?")
    }, say(r, v, [2 * a, 2 * a + 1, a + b - 1, b - a])), {
      e: "Üçüncü kenar, öbür ikisinin farkından büyük, toplamından küçüktür: ".concat(b - a, " < x < ").concat(a + b, ". Bu aralıkta ").concat(a + b - 1, " − ").concat(b - a, " = ").concat(v, " tam sayı vardır.")
    });
  });
  g("kenarsira", T, G, "Açı ve Kenar Bağıntıları", (r) => {
    const A = 5 * r.i(5, 22), B2 = 5 * r.i(4, 20), C = 180 - A - B2;
    if (C < 15 || A === B2 || A === C || B2 === C) return null;
    const l = [["a", A], ["b", B2], ["c", C]].sort((x, y2) => x[1] - y2[1]), y = (i, j, k) => [l[i][0], l[j][0], l[k][0]].join(" < ");
    return __spreadProps(__spreadValues({
      q: "Bir ABC üçgeninde A açısı ".concat(A, "°, B açısı ").concat(B2, "° olduğuna göre kenar uzunluklarının doğru sıralanışı aşağıdakilerden hangisidir? (a, b ve c sırasıyla A, B ve C açılarının karşısındaki kenarlardır.)")
    }, soz(r, y(0, 1, 2), r.s([y(2, 1, 0), y(0, 2, 1), y(1, 0, 2), y(1, 2, 0), y(2, 0, 1)]))), {
      e: "C açısı 180° − ".concat(A, "° − ").concat(B2, "° = ").concat(C, "°. Büyük açının karşısında büyük kenar bulunur. Açılar ").concat(l.map((x) => x[1] + "°").join(" < "), " olduğundan ").concat(y(0, 1, 2), ".")
    });
  });
  g("dortgen", T, G, "Dörtgenler", (r) => {
    const a = 2 * r.i(3, 12), b = r.i(5, 20);
    if (a === b) return null;
    return r.n() < 0.5 ? __spreadProps(__spreadValues({
      q: "Köşegenleri birbirine dik olan bir dörtgenin köşegen uzunlukları ".concat(a, " cm ve ").concat(b, " cm'dir. Bu dörtgenin alanı kaç cm²'dir?")
    }, say(r, a * b / 2, [a * b, a + b, 2 * (a + b), a * b / 4])), {
      e: "Köşegenler dik kesişince alan, köşegenlerin çarpımının yarısıdır: ".concat(a, " · ").concat(b, " : 2 = ").concat(a * b / 2, " cm².")
    }) : __spreadProps(__spreadValues({
      q: "Köşegen uzunlukları ".concat(a, " cm ve ").concat(b, " cm olan bir dörtgenin kenarlarının orta noktaları sırayla birleştiriliyor. Oluşan dörtgenin çevresi kaç cm'dir?")
    }, say(r, a + b, [2 * (a + b), (a + b) / 2, a * b / 2, a + b / 2])), {
      e: "Orta noktaları birleştiren her doğru parçası bir köşegene paraleldir ve onun yarısı kadardır. Çevre 2 · ".concat(a / 2, " + 2 · ").concat(nf(b / 2), " = ").concat(a + b, " cm.")
    });
  });
  g("paralelkenar", T, G, "Paralelkenar", (r) => {
    if (r.n() < 0.4) {
      const d = 10 * r.i(1, 14), dar = 90 - d / 2, gen = 90 + d / 2, x = r.n() < 0.5;
      return __spreadProps(__spreadValues({
        q: "Bir paralelkenarın ardışık iki iç açısının ölçüleri arasındaki fark ".concat(d, " derecedir. Bu paralelkenarın ").concat(x ? "geniş" : "dar", " açısı kaç derecedir?")
      }, say(r, x ? gen : dar, [x ? dar : gen, 180 - d, 90 + d, d], { max: 175 })), {
        e: "Ardışık iki açının toplamı 180 derecedir. ".concat(x ? "Geniş açı (180 + ".concat(d, ") : 2 = ").concat(gen) : "Dar açı (180 − ".concat(d, ") : 2 = ").concat(dar), " derece.")
      });
    }
    const a = r.i(6, 20), b = r.i(5, 16), h = r.i(3, 14), v = a * h / b;
    if (a === b || h >= b || !Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Kenar uzunlukları ".concat(a, " cm ve ").concat(b, " cm olan bir paralelkenarda ").concat(a, " cm'lik kenara ait yükseklik ").concat(h, " cm'dir. Buna göre ").concat(b, " cm'lik kenara ait yükseklik kaç cm'dir?")
    }, say(r, v, [h, b * h / a, a * h, Math.abs(a - b) + h])), {
      e: "Alan hangi kenarla hesaplanırsa hesaplansın aynıdır: ".concat(a, " · ").concat(h, " = ").concat(b, " · x, x = ").concat(a * h, " : ").concat(b, " = ").concat(v, " cm.")
    });
  });
  g("dikdortgen", T, G, "Dikdörtgen ve Kare", (r) => {
    const [a, b, c] = dik(r);
    return r.n() < 0.5 ? __spreadProps(__spreadValues({
      q: "Çevresi ".concat(2 * (a + b), " cm, köşegeni ").concat(c, " cm olan bir dikdörtgenin alanı kaç cm²'dir?")
    }, say(r, a * b, [2 * a * b, a * b / 2, c * c, (a + b) * c])), {
      e: "Kenarlar a ve b olsun: a + b = ".concat(a + b, ", a² + b² = ").concat(c * c, ". (a + b)² = a² + b² + 2ab olduğundan 2ab = ").concat((a + b) * (a + b), " − ").concat(c * c, " = ").concat(2 * a * b, ". Alan ").concat(a * b, " cm².")
    }) : __spreadProps(__spreadValues({
      q: "Bir kenarı ".concat(a, " cm, köşegeni ").concat(c, " cm olan bir dikdörtgenin çevresi kaç cm'dir?")
    }, say(r, 2 * (a + b), [a + b, 2 * (a + c), a * b, 2 * c])), {
      e: "Pisagor bağıntısından öbür kenar √(".concat(c, "² − ").concat(a, "²) = ").concat(b, " cm. Çevre 2 · (").concat(a, " + ").concat(b, ") = ").concat(2 * (a + b), " cm.")
    });
  });
  g("kare", T, G, "Dikdörtgen ve Kare", (r) => {
    const a = r.i(3, 18), alan = r.n() < 0.5;
    return alan ? __spreadProps(__spreadValues({ q: "Alanı ".concat(a * a, " cm² olan bir karenin köşegen uzunluğu kaç cm'dir?") }, soz(r, kok(2 * a * a), [nf(a), nf(2 * a), kok(3 * a * a), kok(8 * a * a), nf(4 * a)])), { e: "Karenin bir kenarı √".concat(a * a, " = ").concat(a, " cm. Köşegen, kenarın √2 katıdır: ").concat(kok(2 * a * a), " cm.") }) : __spreadProps(__spreadValues({ q: "Köşegen uzunluğu ".concat(2 * a, " cm olan bir karenin alanı kaç cm²'dir?") }, say(r, 2 * a * a, [4 * a * a, a * a, 8 * a, 4 * a])), { e: "Karenin alanı, köşegeninin karesinin yarısıdır: ".concat(2 * a, "² : 2 = ").concat(2 * a * a, " cm².") });
  });
  g("parcali", Y, M, "Fonksiyonlar", (r) => {
    const k = r.i(1, 4), a = r.i(1, 6), b = r.i(2, 4), c = r.nz(-6, 6), f1 = (x) => x * x - a, f2 = (x) => b * x + c, f = (x) => x < k ? f1(x) : f2(x), m = r.i(k - 4, k + 3), y = f(m), v = f(y);
    if (Math.abs(v) > 99 || y === m) return null;
    return __spreadProps(__spreadValues({
      q: "Gerçek sayılarda tanımlı f fonksiyonu, x < ".concat(k, " için f(x) = x² − ").concat(a, " ve x ≥ ").concat(k, " için f(x) = ").concat(pol([b, c]), " biçimindedir. Buna göre (f∘f)(").concat(nf(m), ") kaçtır?")
    }, say(r, v, [y, y < k ? f2(y) : f1(y), m < k ? f(f2(m)) : f(f1(m)), 2 * y], { neg: 1, sifir: 1 })), {
      e: "".concat(nf(m), " ").concat(m < k ? "<" : "≥", " ").concat(k, " olduğundan f(").concat(nf(m), ") = ").concat(nf(y), ". ").concat(nf(y), " ").concat(y < k ? "<" : "≥", " ").concat(k, " olduğundan f(").concat(nf(y), ") = ").concat(nf(v), ".")
    });
  });
  g("polkalan2", Y, M, "Polinomlar", (r) => {
    const a = r.i(1, 4), b = r.i(1, 4), p = r.nz(-5, 5), q = r.nz(-7, 7), m = p * a + q, n = q - p * b;
    if (Math.abs(p) === Math.abs(q)) return null;
    return __spreadProps(__spreadValues({
      q: "P(x) polinomunun x − ".concat(a, " ile bölümünden kalan ").concat(nf(m), ", x + ").concat(b, " ile bölümünden kalan ").concat(ek(n, "dir"), ". P(x) polinomunun (x − ").concat(a, ")(x + ").concat(b, ") ile bölümünden kalan aşağıdakilerden hangisidir?")
    }, soz(r, pol([p, q]), r.s([pol([p, -q]), pol([-p, q]), pol([q, p]), pol([-p, -q]), pol([p, m]), pol([p, n])]))), {
      e: "Bölen ikinci dereceden olduğu için kalan K(x) = cx + d biçimindedir. K(".concat(a, ") = ").concat(nf(m), " ve K(−").concat(b, ") = ").concat(nf(n), " eşitliklerinden c = ").concat(nf(p), ", d = ").concat(nf(q), " bulunur: ").concat(pol([p, q]), ".")
    });
  });
  g("esitsizlik2", Y, M, "İkinci Dereceden Eşitsizlikler", (r) => {
    const a = r.nz(-8, 3), b = a + r.i(4, 11), es = r.n() < 0.5, v = b - a + (es ? 1 : -1);
    if (!b) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(pol([1, -(a + b), a * b]), " ").concat(es ? "≤" : "<", " 0 eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?")
    }, say(r, v, [b - a, es ? v - 2 : v + 2, v + 1, Math.abs(a + b)])), {
      e: "Çarpanlara ayrılır: (x".concat(ar(-a), ")(x").concat(ar(-b), ") ").concat(es ? "≤" : "<", " 0. İfade ").concat(nf(a), " ile ").concat(nf(b), " arasında eksidir; ").concat(es ? "kökler de çözüme girer" : "kökler çözüme girmez", ": ").concat(v, " tam sayı.")
    });
  });
  g("ilkel", Y, M, "İntegral", (r) => {
    const a = r.nz(-2, 3), b = r.nz(-3, 4), c = r.i(-4, 5), p = r.i(0, 2), q = p + r.i(1, 2), F2 = (x) => a * x * x * x + b * x * x + c * x, m = r.i(-5, 9), C = m - F2(p), v = F2(q) + C;
    if (!C) return null;
    return __spreadProps(__spreadValues({
      q: "f'(x) = ".concat(pol([3 * a, 2 * b, c]), " ve f(").concat(p, ") = ").concat(nf(m), " olduğuna göre f(").concat(q, ") kaçtır?")
    }, say(r, v, [F2(q), F2(q) + m, 3 * a * q * q + 2 * b * q + c, F2(q) - C], { neg: 1, sifir: 1 })), {
      e: "Türevin integrali alınır: f(x) = ".concat(pol([a, b, c, 0]), " + C. f(").concat(p, ") = ").concat(nf(m), " eşitliğinden C = ").concat(nf(C), ". f(").concat(q, ") = ").concat(nf(F2(q))).concat(ar(C), " = ").concat(nf(v), ".")
    });
  });
  g("kosullu", Y, M, "Olasılık", (r) => {
    const K2 = r.i(8, 18), E = r.i(8, 18), k = r.i(2, K2 - 3), e = r.i(2, E - 3), kiz = r.n() < 0.5, x = kiz ? k : e, top = k + e;
    return __spreadProps(__spreadValues({
      q: "".concat(K2, " kız ve ").concat(E, " erkek öğrencinin bulunduğu bir sınıfta kızların ").concat(ek(k, "si"), ", erkeklerin ").concat(ek(e, "si"), " gözlüklüdür. Rastgele seçilen bir öğrencinin gözlüklü olduğu bilindiğine göre ").concat(kiz ? "kız" : "erkek", " olma olasılığı kaçtır?")
    }, say(r, x / top, [x / (kiz ? K2 : E), x / (K2 + E), 1 - x / top, top / (K2 + E)], { f: kf, max: 0.99, step: 1 / top })), {
      e: "Gözlüklü olduğu bilindiği için yalnız ".concat(k, " + ").concat(e, " = ").concat(top, " gözlüklü öğrenciye bakılır. Bunların ").concat(ek(x, "si"), " ").concat(kiz ? "kız" : "erkek", ": ").concat(kes(x, top), ".")
    });
  });
  g("donusum", Y, G, "Dönüşümler", (r) => {
    const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-5, 5), d = r.nz(-5, 5);
    if (Math.abs(a) === Math.abs(b)) return null;
    const [ad, x, y, kural] = r.p([["orijin etrafında saat yönünün tersine 90° döndürülüyor", -b, a, "(x, y) → (−y, x)"], ["orijin etrafında saat yönünde 90° döndürülüyor", b, -a, "(x, y) → (y, −x)"], ["x eksenine göre yansıtılıyor", a, -b, "(x, y) → (x, −y)"], ["y eksenine göre yansıtılıyor", -a, b, "(x, y) → (−x, y)"], ["y = x doğrusuna göre yansıtılıyor", b, a, "(x, y) → (y, x)"], ["orijine göre yansıtılıyor", -a, -b, "(x, y) → (−x, −y)"]]);
    const N = (x2, y2) => "(".concat(nf(x2), ", ").concat(nf(y2), ")"), w = [[-b, a], [b, -a], [a, -b], [-a, b], [b, a], [-a, -b]].map((p) => N(p[0] + c, p[1] + d));
    return __spreadProps(__spreadValues({
      q: "Analitik düzlemde A".concat(N(a, b), " noktası önce ").concat(ad, ", sonra ").concat(Math.abs(c), " birim ").concat(c > 0 ? "sağa" : "sola", " ve ").concat(Math.abs(d), " birim ").concat(d > 0 ? "yukarıya" : "aşağıya", " öteleniyor. Son durumda noktanın koordinatları aşağıdakilerden hangisidir?")
    }, soz(r, N(x + c, y + d), [N(x, y)].concat(r.s(w)))), {
      e: "Önce ".concat(kural, " kuralı uygulanır: ").concat(N(x, y), ". Öteleme apsise ").concat(pr(c), ", ordinata ").concat(pr(d), " ekler: ").concat(N(x + c, y + d), ".")
    });
  });
  g("disteget", Y, G, "Çember ve Daire", (r) => {
    const [f, L, d] = dik(r), k = r.i(1, 8), b = k + f;
    if (k + b >= d) return null;
    return __spreadProps(__spreadValues({
      q: "Yarıçapları ".concat(b, " cm ve ").concat(k, " cm olan iki çemberin merkezleri arasındaki uzaklık ").concat(d, " cm'dir. Bu çemberlerin ortak dış teğet parçasının uzunluğu kaç cm'dir?")
    }, say(r, L, [d, d - f, b + k, L + k])), {
      e: "Küçük çemberin merkezinden teğete paralel çizilirse hipotenüsü ".concat(d, ", bir dik kenarı ").concat(b, " − ").concat(k, " = ").concat(f, " olan dik üçgen oluşur: √(").concat(d, "² − ").concat(f, "²) = ").concat(L, " cm.")
    });
  });
  g("cemberkuvvet", Y, G, "Çember ve Daire", (r) => {
    const a = r.i(2, 9), b = r.i(a + 2, 40), t = Math.sqrt(a * b);
    if (!Number.isInteger(t)) return null;
    return __spreadProps(__spreadValues({
      q: "Bir çemberin dışındaki P noktasından çizilen teğet, çembere T noktasında değiyor. P'den geçen bir kesen çemberi önce A, sonra B noktasında kesiyor. |PA| = ".concat(a, " cm ve |PT| = ").concat(t, " cm olduğuna göre |AB| kaç cm'dir?")
    }, say(r, b - a, [b, t - a, t, b + a])), {
      e: "Kuvvet bağıntısı: |PT|² = |PA| · |PB|, ".concat(t * t, " = ").concat(a, " · |PB|, |PB| = ").concat(b, " cm. |AB| = ").concat(b, " − ").concat(a, " = ").concat(b - a, " cm.")
    });
  });
  g("koniyanal", Y, G, "Katı Cisimler", (r) => {
    const [R, h, l] = dik(r), tum = r.n() < 0.5, v = tum ? R * (R + l) : R * l;
    return __spreadProps(__spreadValues({
      q: "Taban yarıçapı ".concat(R, " cm ve yüksekliği ").concat(h, " cm olan dik koninin ").concat(tum ? "bütün yüzeyinin" : "yanal yüzünün", " alanı kaç cm²'dir?")
    }, say(r, v, [R * h, tum ? R * l : R * (R + l), tum ? R * (R + h) : 2 * R * l, R * R], { f: (x) => nf(x) + "π", ok: Number.isInteger })), {
      e: "Ana doğru √(".concat(R, "² + ").concat(h, "²) = ").concat(l, " cm. Yanal alan π · ").concat(R, " · ").concat(l, " = ").concat(R * l, "π cm²").concat(tum ? ". Taban ".concat(R * R, "π cm² eklenir: ").concat(v, "π cm²") : "", ".")
    });
  });
  g("ozkutle", T, F, "Madde ve Özellikleri", (r) => {
    const d = r.p([0.8, 1.2, 1.5, 2.5, 2.7, 4.5, 7.8]), V = 10 * r.i(2, 12), m = +(d * V).toFixed(3);
    return __spreadProps(__spreadValues({
      q: "Kütlesi ".concat(nf(m), " g, hacmi ").concat(V, " cm³ olan bir cismin özkütlesi kaç g/cm³'tür?")
    }, say(r, d, [+(V / m).toFixed(2), 10 * d, d / 10, +(d + 0.5).toFixed(2), +(2 * d).toFixed(2)], { dec: 1, step: d / 5 })), {
      e: "Özkütle, kütlenin hacme oranıdır: ".concat(nf(m), " : ").concat(V, " = ").concat(nf(d), " g/cm³.")
    });
  });
  g("karisimd", T, F, "Madde ve Özellikleri", (r) => {
    const es = r.n() < 0.5;
    let a, b, v;
    if (es) {
      a = r.i(1, 5);
      b = a + 2 * r.i(1, 3);
      v = (a + b) / 2;
    } else [a, b, v] = r.p([[2, 6, 3], [3, 6, 4], [4, 12, 6], [1, 1, 1]]);
    if (a === b) return null;
    const h = es ? 2 * a * b / (a + b) : (a + b) / 2;
    return __spreadProps(__spreadValues({
      q: "Özkütleleri ".concat(a, " g/cm³ ve ").concat(b, " g/cm³ olan, birbirine karışabilen iki sıvıdan eşit ").concat(es ? "hacimde" : "kütlede", " alınarak türdeş bir karışım yapılıyor. Karışımın özkütlesi kaç g/cm³'tür? (Hacimler toplanabilir.)")
    }, say(r, v, [h, a + b, b - a, a, b], { dec: 1, step: 0.5, ok: (x) => Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 })), {
      e: es ? "Eşit hacimde karıştırmada özkütlelerin ortalaması alınır: (".concat(a, " + ").concat(b, ") : 2 = ").concat(v, ".") : "Kütleler m olsun: toplam kütle 2m, toplam hacim m/".concat(a, " + m/").concat(b, ". Oran 2 · ").concat(a, " · ").concat(b, " : (").concat(a, " + ").concat(b, ") = ").concat(v, ".")
    });
  });
  g("hiz", T, F, "Hareket ve Kuvvet", (r) => {
    const u = 5 * r.i(1, 6), v = 3.6 * u, t = r.i(4, 25);
    return __spreadProps(__spreadValues({
      q: "Saatte ".concat(nf(v), " km sabit hızla giden bir araç ").concat(t, " saniyede kaç metre yol alır?")
    }, say(r, u * t, [v * t, u * t * 2, u * 10, u * t / 2])), {
      e: "".concat(nf(v), " km/sa hız 3,6 ile bölünerek m/s yapılır: ").concat(u, " m/s. Yol = ").concat(u, " · ").concat(t, " = ").concat(u * t, " m.")
    });
  });
  g("ivme", T, F, "Hareket ve Kuvvet", (r) => {
    const m = r.i(2, 10), a = r.i(1, 7), f = r.i(1, 9) * 2, P = m * a + f;
    return __spreadProps(__spreadValues({
      q: "Yatay düzlemde duran ".concat(m, " kg kütleli cisme yatay ").concat(P, " N kuvvet uygulanıyor. Cisme etki eden sürtünme kuvveti ").concat(f, " N olduğuna göre cismin ivmesi kaç m/s²'dir?")
    }, say(r, a, [P / m, (P + f) / m, f / m, m * a], { step: 1 })), {
      e: "Net kuvvet ".concat(P, " − ").concat(f, " = ").concat(P - f, " N. a = F : m = ").concat(P - f, " : ").concat(m, " = ").concat(a, " m/s².")
    });
  });
  g("guc", T, F, "İş, Güç ve Enerji", (r) => {
    const m = r.i(2, 40), h = r.i(2, 15), t = r.i(2, 12), v = 10 * m * h / t;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(m, " kg kütleli bir yük, sabit hızla ").concat(h, " metre yukarıya ").concat(t, " saniyede çıkarılıyor. Yükü kaldırmak için harcanan ortalama güç kaç watttır? (g = 10 m/s²)")
    }, say(r, v, [10 * m * h, m * h / t, 10 * m / t, 10 * m * t])), {
      e: "Yapılan iş mgh = ".concat(m, " · 10 · ").concat(h, " = ").concat(nf(10 * m * h), " J. Güç = iş : süre = ").concat(nf(10 * m * h), " : ").concat(t, " = ").concat(nf(v), " W.")
    });
  });
  g("kinetik", T, F, "İş, Güç ve Enerji", (r) => {
    const m = r.i(1, 12), v = r.i(2, 12), E = m * v * v / 2;
    if (!Number.isInteger(E) || m === 2) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(m, " kg kütleli bir cisim ").concat(v, " m/s hızla hareket ediyor. Cismin kinetik enerjisi kaç jouledür?")
    }, say(r, E, [m * v * v, m * v, m * v / 2, m * m * v / 2])), {
      e: "E = ½ · m · v² = ½ · ".concat(m, " · ").concat(v * v, " = ").concat(E, " J. Hızın karesi alınmalı.")
    });
  });
  g("dusme", T, F, "İş, Güç ve Enerji", (r) => {
    const t = r.i(1, 6), h = 5 * t * t;
    if (r.n() < 0.5) return __spreadProps(__spreadValues({
      q: "Sürtünmelerin önemsiz olduğu ortamda yerden düşey yukarı ".concat(10 * t, " m/s hızla atılan bir cisim en çok kaç metre yükselir? (g = 10 m/s²)")
    }, say(r, h, [2 * h, 10 * t, 5 * t, 10 * t * t / 4], { step: 5 })), {
      e: "Kinetik enerjinin tamamı potansiyel enerjiye dönüşür: ½mv² = mgh, h = ".concat(nf(100 * t * t), " : 20 = ").concat(h, " m. Kütle önemli değildir.")
    });
    return __spreadProps(__spreadValues({
      q: "Sürtünmelerin önemsiz olduğu ortamda ".concat(h, " m yükseklikten serbest bırakılan bir cisim yere kaç m/s hızla çarpar? (g = 10 m/s²)")
    }, say(r, 10 * t, [h, 5 * t, 20 * t, 10 * h], { step: 5 })), {
      e: "Potansiyel enerji kinetik enerjiye dönüşür: mgh = ½mv², v² = 2 · 10 · ".concat(h, " = ").concat(nf(20 * h), ", v = ").concat(10 * t, " m/s. Kütle önemli değildir.")
    });
  });
  g("isi", T, F, "Isı ve Sıcaklık", (r) => {
    const m = 50 * r.i(1, 10), a = 5 * r.i(1, 8), b = a + 5 * r.i(2, 10);
    return __spreadProps(__spreadValues({
      q: "Sıcaklığı ".concat(a, " °C olan ").concat(m, " g su, sıcaklığı ").concat(b, " °C oluncaya kadar ısıtılıyor. Suyun aldığı ısı kaç kaloridir? (Suyun öz ısısı 1 cal/g°C)")
    }, say(r, m * (b - a), [m * b, m * a, m * (a + b), m])), {
      e: "Q = m · c · Δt = ".concat(m, " · 1 · (").concat(b, " − ").concat(a, ") = ").concat(nf(m * (b - a)), " cal. Son sıcaklık değil, sıcaklık farkı kullanılır.")
    });
  });
  g("isidenge", T, F, "Isı ve Sıcaklık", (r) => {
    const a = 50 * r.i(1, 6), b = 50 * r.i(1, 6), x = 10 * r.i(1, 4), y = 10 * r.i(5, 9), v = (a * x + b * y) / (a + b);
    if (a === b || !Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(x, " °C sıcaklığındaki ").concat(a, " g su ile ").concat(y, " °C sıcaklığındaki ").concat(b, " g su, ısı kaybı olmadan karıştırılıyor. Karışımın son sıcaklığı kaç °C olur?")
    }, say(r, v, [(x + y) / 2, y - x, (a * y + b * x) / (a + b), v + 5], { min: x, max: y, step: 5 })), {
      e: "Alınan ısı verilen ısıya eşittir: ".concat(a, " · (t − ").concat(x, ") = ").concat(b, " · (").concat(y, " − t). Buradan t = ").concat(v, " °C.")
    });
  });
  g("katibasinc", T, F, "Basınç", (r) => {
    const A = r.p([50, 100, 200, 250, 400, 500]), k = r.i(1, 9), G0 = A * k / (A >= 200 ? 10 : 1), v = G0 / A * 1e4;
    return __spreadProps(__spreadValues({
      q: "Ağırlığı ".concat(nf(G0), " N olan bir cisim, yatay zemine ").concat(A, " cm² yüzeyle oturuyor. Cismin zemine yaptığı basınç kaç pascaldır?")
    }, say(r, v, [v / 1e4, v / 100, v / 10, v * 10, G0 * A], { dec: 1 })), {
      e: "".concat(A, " cm² = ").concat(nf(A / 1e4, 4), " m². P = F : A = ").concat(nf(G0), " : ").concat(nf(A / 1e4, 4), " = ").concat(nf(v), " Pa. Alan metrekareye çevrilmeli.")
    });
  });
  g("sivibasinc", T, F, "Basınç", (r) => {
    const d = r.p([800, 900, 1e3, 1200]), h = r.p([0.5, 1.5, 2, 2.5, 3, 4, 5]), v = d * h * 10;
    return __spreadProps(__spreadValues({
      q: "Özkütlesi ".concat(nf(d), " kg/m³ olan durgun bir sıvının yüzeyinden ").concat(nf(h), " m derinlikteki sıvı basıncı kaç pascaldır? (g = 10 m/s²)")
    }, say(r, v, [d * h, v / 2, 2 * v, d * 10])), {
      e: "P = h · d · g = ".concat(nf(h), " · ").concat(nf(d), " · 10 = ").concat(nf(v), " Pa. Kabın biçimi ve sıvının miktarı sonucu değiştirmez.")
    });
  });
  g("yuzme", T, F, "Kaldırma Kuvveti", (r) => {
    const [a, b] = r.p([[0.6, 1], [0.8, 1], [0.6, 1.2], [0.9, 1.2], [0.3, 1.2], [0.2, 0.8], [0.6, 0.8], [0.9, 1], [0.7, 1], [0.72, 0.8], [0.96, 1.2], [0.35, 1.4]]), v = Math.round(a / b * 100);
    return __spreadProps(__spreadValues({
      q: "Özkütlesi ".concat(nf(a), " g/cm³ olan bir cisim, özkütlesi ").concat(nf(b), " g/cm³ olan sıvıda yüzerek dengede kalıyor. Cismin hacminin yüzde kaçı sıvının içindedir?")
    }, say(r, v, [100 - v, Math.round(a * 100), Math.round(b * 100) - v, Math.round((b - a) * 100)], { max: 99, step: 5 })), {
      e: "Yüzen cisimde ağırlık kaldırma kuvvetine eşittir; batan kısmın oranı özkütlelerin oranıdır: ".concat(nf(a), " : ").concat(nf(b), " = ").concat(nf(v / 100), ", yani %").concat(v, ".")
    });
  });
  g("sudaagirlik", T, F, "Kaldırma Kuvveti", (r) => {
    const k = r.i(1, 8), G1 = k + r.i(3, 14), V = 100 * k;
    return __spreadProps(__spreadValues({
      q: "Bir cismin ağırlığı havada ".concat(G1, " N, tamamı suya batırıldığında ").concat(G1 - k, " N ölçülüyor. Cismin hacmi kaç cm³'tür? (Suyun özkütlesi 1000 kg/m³, g = 10 m/s²)")
    }, say(r, V, [100 * (G1 - k), 100 * G1, 10 * k, 1e3 * k], { step: 100 })), {
      e: "Kaldırma kuvveti ".concat(G1, " − ").concat(G1 - k, " = ").concat(k, " N. V · 1000 · 10 = ").concat(k, " olduğundan V = ").concat(nf(k / 1e4, 4), " m³ = ").concat(V, " cm³.")
    });
  });
  g("devre", T, F, "Elektrik Akımı ve Devreler", (r) => {
    const [a, b] = r.p([[2, 4], [3, 6], [4, 12], [6, 12], [2, 3], [4, 6], [10, 15], [5, 20], [1, 3]]), ser = r.n() < 0.5, es = ser ? a + b : a * b / (a + b), ot = ser ? a * b / (a + b) : a + b, I = r.i(1, 6), V = es * I;
    if (!Number.isInteger(+V.toFixed(9))) return null;
    const U = Math.round(V), x = U / ot;
    return __spreadProps(__spreadValues({
      q: "".concat(a, " Ω ve ").concat(b, " Ω büyüklüğündeki iki direnç ").concat(ser ? "seri" : "paralel", " bağlanıp uçlarına ").concat(U, " V gerilim uygulanıyor. Üretecin iç direnci önemsiz olduğuna göre ana koldan geçen akım kaç amperdir?")
    }, say(r, I, [x, U / a, U / b, I + 1], { step: 1 })), {
      e: "Eşdeğer direnç ".concat(ser ? "".concat(a, " + ").concat(b, " = ").concat(es) : "".concat(a, " · ").concat(b, " : (").concat(a, " + ").concat(b, ") = ").concat(nf(es)), " Ω. I = V : R = ").concat(U, " : ").concat(nf(es), " = ").concat(I, " A.")
    });
  });
  g("kwh", T, F, "Elektrik Akımı ve Devreler", (r) => {
    const P = 100 * r.p([5, 8, 10, 12, 15, 20, 25]), h = r.i(1, 6), d = r.p([5, 10, 20, 30]), v = P * h * d / 1e3;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Gücü ".concat(nf(P), " W olan bir elektrikli ısıtıcı günde ").concat(h, " saat çalıştırılıyor. Isıtıcı ").concat(d, " günde kaç kWh enerji harcar?")
    }, say(r, v, [P * h / 1e3, P * d / 1e3, 10 * v, v / 10, 2 * v])), {
      e: "Güç ".concat(nf(P / 1e3), " kW. Enerji = güç · süre = ").concat(nf(P / 1e3), " · ").concat(h, " · ").concat(d, " = ").concat(v, " kWh.")
    });
  });
  g("coulomb", T, F, "Elektrostatik", (r) => {
    const n = r.p([2, 3, 4]), a = r.i(1, 6), v = a / (n * n), f = (x) => {
      const s = kf(x);
      return s === "1" ? "F" : s.includes("/") ? s.replace(/^1\//, "F/").replace(/^(\d+)\/(\d+)$/, "$1F/$2") : s + "F";
    };
    return __spreadProps(__spreadValues({
      q: "İki noktasal yük birbirini F büyüklüğünde kuvvetle itiyor. ".concat(a > 1 ? "Yüklerden biri ".concat(a, " katına, ") : "Yükler değişmeden ", "aralarındaki uzaklık ").concat(n, " katına çıkarılırsa kuvvetin büyüklüğü ne olur?")
    }, say(r, v, [a / n, a * n, a * n * n, 1 / (n * n), a], { f, step: 1 / (n * n) })), {
      e: "Kuvvet yüklerin çarpımıyla doğru, uzaklığın karesiyle ters orantılıdır: ".concat(a, " / ").concat(n, "² = ").concat(kf(v), " katına ").concat(v < 1 ? "iner" : "çıkar", ".")
    });
  });
  g("dalga", T, F, "Dalgalar", (r) => {
    const f = r.i(2, 10), l = r.i(2, 15), v = f * l;
    if (v > 60) return null;
    return r.n() < 0.5 ? __spreadProps(__spreadValues({ q: "Frekansı ".concat(f, " Hz, dalga boyu ").concat(l, " cm olan su dalgalarının yayılma hızı kaç cm/s'dir?") }, say(r, v, [f + l, l / f, f / l, v / 2, 2 * v])), { e: "v = λ · f = ".concat(l, " · ").concat(f, " = ").concat(v, " cm/s.") }) : __spreadProps(__spreadValues({ q: "Yayılma hızı ".concat(v, " cm/s olan su dalgalarının frekansı ").concat(f, " Hz olduğuna göre dalga boyu kaç cm'dir?") }, say(r, l, [v * f, f, 2 * l, l / 2])), { e: "λ = v : f = ".concat(v, " : ").concat(f, " = ").concat(l, " cm.") });
  });
  g("duzayna", T, F, "Optik", (r) => {
    const d = r.i(3, 12), x = r.i(1, d - 2), v = 2 * (d - x);
    return __spreadProps(__spreadValues({
      q: "Düzlem aynanın ".concat(d, " m önünde duran bir kişi aynaya doğru ").concat(x, " m yürüyor. Bu durumda kişi ile görüntüsü arasındaki uzaklık kaç metre olur?")
    }, say(r, v, [d - x, 2 * d - x, 2 * d, d + x])), {
      e: "Kişi aynaya ".concat(d - x, " m uzakta. Görüntü aynanın arkasında aynı uzaklıktadır: 2 · ").concat(d - x, " = ").concat(v, " m.")
    });
  });
  g("ivmeyol", Y, F, "Sabit İvmeli Hareket", (r) => {
    const u = r.i(0, 12), a = r.i(1, 6), t = r.i(2, 8), v = u * t + a * t * t / 2;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(u ? "".concat(u, " m/s hızla giden") : "Duran", " bir araç, sabit ").concat(a, " m/s² ivmeyle ").concat(t, " saniye hızlanıyor. Araç bu sürede kaç metre yol alır?")
    }, say(r, v, [u * t + a * t * t, (u + a * t) * t, u * t, u * t + a * t])), {
      e: "x = v₀t + ½at² = ".concat(u * t, " + ").concat(nf(a * t * t / 2), " = ").concat(v, " m.")
    });
  });
  g("fren", Y, F, "Sabit İvmeli Hareket", (r) => {
    const a = r.i(2, 8), t = r.i(2, 8), u = a * t, v = u * u / (2 * a);
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(u, " m/s hızla giden bir araç, sabit ").concat(a, " m/s² büyüklüğünde ivmeyle yavaşlayarak duruyor. Araç, yavaşlamaya başladığı andan duruncaya kadar kaç metre yol alır?")
    }, say(r, v, [2 * v, t, u, u * a])), {
      e: "Durma süresi ".concat(u, " : ").concat(a, " = ").concat(t, " s, ortalama hız ").concat(nf(u / 2), " m/s. Yol ").concat(nf(u / 2), " · ").concat(t, " = ").concat(v, " m.")
    });
  });
  g("yatayatis", Y, F, "Atışlar", (r) => {
    const t = r.i(1, 5), h = 5 * t * t, u = 5 * r.i(1, 8), v = u * t;
    return __spreadProps(__spreadValues({
      q: "Hava direncinin önemsiz olduğu ortamda, yerden ".concat(h, " m yükseklikten yatay ").concat(u, " m/s hızla atılan bir cisim yatayda kaç metre ileride yere düşer? (g = 10 m/s²)")
    }, say(r, v, [u * h, 2 * v, u, u + h])), {
      e: "Düşme süresi yalnız yüksekliğe bağlıdır: ".concat(h, " = 5t², t = ").concat(t, " s. Yatay hız değişmez: ").concat(u, " · ").concat(t, " = ").concat(v, " m.")
    });
  });
  g("kenetlenme", Y, F, "İtme ve Momentum", (r) => {
    const m = r.i(1, 8), n = r.i(1, 8), a = r.i(2, 14), b = r.i(1, 10), kar = r.n() < 0.6, v = (m * a + (kar ? -1 : 1) * n * b) / (m + n);
    if (v < 1 || !Number.isInteger(v) || !kar && a <= b) return null;
    return __spreadProps(__spreadValues({
      q: "Sürtünmesiz yatay düzlemde ".concat(a, " m/s hızla giden ").concat(m, " kg kütleli cisim, ").concat(kar ? "kendisine doğru ".concat(b, " m/s hızla gelen") : "önünde aynı yönde ".concat(b, " m/s hızla giden"), " ").concat(n, " kg kütleli cisme çarpıp kenetleniyor. Ortak hızın büyüklüğü kaç m/s olur?")
    }, say(r, v, [(m * a + (kar ? 1 : -1) * n * b) / (m + n), (a + b) / 2, Math.abs(a - b), a])), {
      e: "Momentum korunur: ".concat(m, " · ").concat(a, " ").concat(kar ? "−" : "+", " ").concat(n, " · ").concat(b, " = (").concat(m, " + ").concat(n, ") · v, v = ").concat(v, " m/s.").concat(kar ? " Karşı yönlü hız eksi alınır." : "")
    });
  });
  g("tork", Y, F, "Tork ve Denge", (r) => {
    const P = 5 * r.i(2, 20), a = r.i(1, 8), b = r.i(1, 8), v = P * a / b;
    if (a === b || !Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Ağırlığı önemsiz yatay bir çubuk bir desteğin üzerinde duruyor. Desteğin ".concat(a, " m soluna ").concat(P, " N ağırlığında bir yük asılıyor. Çubuğun yatay dengede kalması için desteğin ").concat(b, " m sağına kaç N ağırlığında yük asılmalıdır?")
    }, say(r, v, [P * b / a, P, P * a, P + a - b])), {
      e: "Desteğe göre torklar eşit olmalı: ".concat(P, " · ").concat(a, " = x · ").concat(b, ", x = ").concat(v, " N.")
    });
  });
  g("merkezcil", Y, F, "Düzgün Çembersel Hareket", (r) => {
    const m = r.i(1, 8), v = r.i(2, 12), R = r.i(1, 12), f = m * v * v / R;
    if (!Number.isInteger(f) || R === 1) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(m, " kg kütleli bir cisim, ").concat(R, " m yarıçaplı çembersel yörüngede ").concat(v, " m/s sabit süratle dolanıyor. Cisme etki eden merkezcil kuvvetin büyüklüğü kaç newtondur?")
    }, say(r, f, [m * v / R, m * v * v, m * v * R, f / 2])), {
      e: "F = m · v² : r = ".concat(m, " · ").concat(v * v, " : ").concat(R, " = ").concat(f, " N.")
    });
  });
  g("trafo", Y, F, "Transformatörler", (r) => {
    const k = r.p([2, 3, 4, 5, 10]), n = 50 * r.i(1, 8), yuk = r.n() < 0.5, a = yuk ? n : n * k, b = yuk ? n * k : n, V = yuk ? 5 * r.i(2, 24) : k * 5 * r.i(2, 24), v = yuk ? V * k : V / k;
    return __spreadProps(__spreadValues({
      q: "Birincil sargısı ".concat(nf(a), ", ikincil sargısı ").concat(nf(b), " sarımlı ideal bir transformatörün birincil uçlarına ").concat(V, " V değerinde alternatif gerilim uygulanıyor. İkincil uçlardaki gerilim kaç volttur?")
    }, say(r, v, [yuk ? V / k : V * k, V, v * 2, v / 2])), {
      e: "Gerilimler sarım sayılarıyla doğru orantılıdır: ".concat(V, "/x = ").concat(nf(a), "/").concat(nf(b), ", x = ").concat(v, " V.")
    });
  });
  g("fotoelektrik", Y, F, "Kuantum ve Fotoelektrik Olay", (r) => {
    const w = r.i(18, 45) / 10, k = r.i(5, 38) / 10, E = +(w + k).toFixed(1);
    if (Math.abs(w - k) < 0.05) return null;
    return __spreadProps(__spreadValues({
      q: "Eşik (bağlanma) enerjisi ".concat(nf(w), " eV olan bir metale, enerjisi ").concat(nf(E), " eV olan fotonlar düşürülüyor. Metalden kopan elektronların en büyük kinetik enerjisi kaç eV'tur?")
    }, say(r, k, [w, E, +(E + w).toFixed(1), +(k / 2).toFixed(1), +(k + 0.5).toFixed(1)], { dec: 1, step: 0.5 })), {
      e: "Fotonun enerjisinin bir kısmı elektronu koparmaya gider, kalanı kinetik enerji olur: ".concat(nf(E), " − ").concat(nf(w), " = ").concat(nf(k), " eV.")
    });
  });
  g("vektor", Y, F, "Vektörler", (r) => {
    const [x, y, v] = dik(r), z = r.i(2, 12), [k, t, d] = r.p([["kuzeye", "güneye", "doğuya"], ["doğuya", "batıya", "kuzeye"], ["güneye", "kuzeye", "batıya"], ["batıya", "doğuya", "güneye"]]);
    return __spreadProps(__spreadValues({
      q: "Bir cisme ".concat(k, " doğru ").concat(x + z, " N, ").concat(t, " doğru ").concat(z, " N ve ").concat(d, " doğru ").concat(y, " N büyüklüğünde üç kuvvet aynı anda uygulanıyor. Bileşke kuvvetin büyüklüğü kaç newtondur?")
    }, say(r, v, [x + y, x + 2 * z + y, x + z + y, Math.abs(x - y)])), {
      e: "Zıt yönlü kuvvetler çıkarılır: ".concat(x + z, " − ").concat(z, " = ").concat(x, " N. Kalan ").concat(x, " N ile ").concat(y, " N birbirine diktir: √(").concat(x, "² + ").concat(y, "²) = ").concat(v, " N.")
    });
  });
  g("irmak", Y, F, "Bağıl Hareket", (r) => {
    const t = 10 * r.i(2, 10), vk = r.i(2, 8), va = r.i(1, 6), d = vk * t, v = va * t;
    if (va === vk) return null;
    return __spreadProps(__spreadValues({
      q: "Genişliği ".concat(d, " m olan bir ırmakta akıntının hızı her yerde ").concat(va, " m/s'dir. Suya göre ").concat(vk, " m/s hızla giden bir kayık, karşı kıyıya dik yönelerek yola çıkıyor. Kayık karşı kıyıya vardığında akıntı yönünde kaç metre sürüklenmiş olur?")
    }, say(r, v, [d, (va + vk) * t, 2 * v, v / 2])), {
      e: "Karşıya geçme süresini kayığın kıyıya dik hızı belirler: ".concat(d, " : ").concat(vk, " = ").concat(t, " s. Akıntı bu sürede kayığı ").concat(va, " · ").concat(t, " = ").concat(v, " m sürükler.")
    });
  });
  g("bagilhiz", Y, F, "Bağıl Hareket", (r) => {
    const a = 5 * r.i(4, 24), b = 5 * r.i(4, 24), zit = r.n() < 0.5, v = zit ? a + b : Math.abs(a - b);
    if (a === b) return null;
    return __spreadProps(__spreadValues({
      q: "Doğrusal bir yolda K aracı doğuya ".concat(a, " km/sa, L aracı ").concat(zit ? "batıya" : "doğuya", " ").concat(b, " km/sa hızla gidiyor. K aracındaki bir gözlemci L aracının hızını kaç km/sa büyüklüğünde ölçer?")
    }, say(r, v, [zit ? Math.abs(a - b) : a + b, a, b, (a + b) / 2])), {
      e: "Bağıl hız, gözlenenin hızından gözlemcinin hızı çıkarılarak bulunur. Araçlar ".concat(zit ? "zıt yönde gittiği için hızlar toplanır" : "aynı yönde gittiği için hızlar farkı alınır", ": ").concat(v, " km/sa.")
    });
  });
  g("ipgerilme", Y, F, "Newton'un Hareket Yasaları", (r) => {
    const m = r.i(1, 8), n = r.i(1, 8), a = r.i(2, 6), P = (m + n) * a;
    if (m === n) return null;
    return __spreadProps(__spreadValues({
      q: "Sürtünmesiz yatay düzlemde duran ".concat(m, " kg ve ").concat(n, " kg kütleli iki cisim, kütlesi önemsiz bir iple birbirine bağlıdır. ").concat(m, " kg kütleli cisim yatay ").concat(P, " N büyüklüğünde kuvvetle çekildiğinde ipteki gerilme kuvveti kaç newton olur?")
    }, say(r, n * a, [m * a, P, P / 2, P - n])), {
      e: "Sistemin ivmesi ".concat(P, " : (").concat(m, " + ").concat(n, ") = ").concat(a, " m/s². İp yalnız arkadaki ").concat(n, " kg'lık cismi çeker: ").concat(n, " · ").concat(a, " = ").concat(n * a, " N.")
    });
  });
  g("surtunme", Y, F, "Newton'un Hareket Yasaları", (r) => {
    const m = r.i(2, 12), k = r.i(1, 5) / 10, a = r.i(1, 6), fs = Math.round(k * m * 10), P = m * a + fs;
    return __spreadProps(__spreadValues({
      q: "Yatay düzlemde duran ".concat(m, " kg kütleli bir cisme yatay ").concat(P, " N büyüklüğünde kuvvet uygulanıyor. Cisimle düzlem arasındaki sürtünme katsayısı ").concat(nf(k), " olduğuna göre cismin ivmesi kaç m/s² olur? (g = 10 m/s²)")
    }, say(r, a, [P / m, (P + fs) / m, fs / m, a + 1, a + 2])), {
      e: "Sürtünme kuvveti ".concat(nf(k), " · ").concat(m, " · 10 = ").concat(fs, " N. Net kuvvet ").concat(P, " − ").concat(fs, " = ").concat(P - fs, " N, ivme ").concat(P - fs, " : ").concat(m, " = ").concat(a, " m/s².")
    });
  });
  g("yayenerji", Y, F, "İş, Enerji ve Korunum", (r) => {
    const s = r.p([5, 10, 20]), x = 10 * r.i(1, 8), m = r.i(1, 6), k = m * s * s, v = Math.round(x * s) / 100;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Yay sabiti ".concat(nf(k), " N/m olan bir yay ").concat(x, " cm sıkıştırılıp önüne ").concat(m, " kg kütleli bir cisim konuyor ve yay serbest bırakılıyor. Sürtünmeler önemsiz olduğuna göre cisim yaydan ayrıldığında hızı kaç m/s olur?")
    }, say(r, v, [v * v, 2 * v, v / 2, s, v + 1])), {
      e: "Yaydaki enerji kinetik enerjiye dönüşür: ½ · ".concat(nf(k), " · (").concat(nf(x / 100), ")² = ½ · ").concat(m, " · v². Buradan v² = ").concat(v * v, ", v = ").concat(v, " m/s.")
    });
  });
  g("kutlemerkezi", Y, F, "Kütle Merkezi", (r) => {
    const a = r.i(1, 9), b = r.i(1, 9), L = 5 * r.i(4, 30), v = b * L / (a + b);
    if (a === b || !Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Kütlesi önemsiz ".concat(L, " cm uzunluğundaki bir çubuğun bir ucuna ").concat(a, " kg, öbür ucuna ").concat(b, " kg kütleli noktasal cisimler yapıştırılıyor. Sistemin kütle merkezi, ").concat(a, " kg kütleli cisimden kaç cm uzaktadır?")
    }, say(r, v, [L - v, L / 2, L / (a + b), v / 2])), {
      e: "Kütle merkezine olan uzaklıklar kütlelerle ters orantılıdır: ".concat(a, " · x = ").concat(b, " · (").concat(L, " − x), x = ").concat(b * L, " : ").concat(a + b, " = ").concat(v, " cm.")
    });
  });
  g("basitmakine", Y, F, "Basit Makineler", (r) => {
    const k = r.i(2, 6), v = 5 * r.i(2, 16), P = k * v;
    if (r.n() < 0.5) {
      const h = r.i(1, 5), L = h * k;
      return __spreadProps(__spreadValues({
        q: "Ağırlığı ".concat(P, " N olan bir cisim, uzunluğu ").concat(L, " m ve yüksekliği ").concat(h, " m olan sürtünmesiz eğik düzlemde sabit hızla yukarı çıkarılıyor. Cisme eğik düzleme paralel uygulanan kuvvet kaç newtondur?")
      }, say(r, v, [P, P * k, P - v, v / 2])), {
        e: "İş ilkesinden F · ".concat(L, " = ").concat(P, " · ").concat(h, ", F = ").concat(v, " N. Yoldan kaybedilir, kuvvetten kazanılır.")
      });
    }
    const b = r.i(2, 12), R = b * k;
    return __spreadProps(__spreadValues({
      q: "Silindirinin yarıçapı ".concat(b, " cm, kolunun uzunluğu ").concat(R, " cm olan bir çıkrıkla ").concat(P, " N ağırlığındaki yük dengeleniyor. Sürtünme önemsiz olduğuna göre kola dik uygulanan kuvvet kaç newtondur?")
    }, say(r, v, [P, P * k, P - v, v / 2])), {
      e: "Torklar eşittir: F · ".concat(R, " = ").concat(P, " · ").concat(b, ", F = ").concat(v, " N.")
    });
  });
  g("levha", Y, F, "Elektrik Alan ve Potansiyel", (r) => {
    const d = r.p([1, 2, 4, 5, 10, 20]), V = 2 * r.i(3, 60), v = 100 * V / d;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "Aralarında ".concat(d, " cm uzaklık bulunan paralel iki iletken levha arasına ").concat(V, " V gerilim uygulanıyor. Levhalar arasındaki düzgün elektrik alanın büyüklüğü kaç V/m'dir?")
    }, say(r, v, [V / d, V * d, v / 10, 2 * v, v / 2])), {
      e: "Uzaklık metreye çevrilir: ".concat(d, " cm = ").concat(nf(d / 100), " m. E = V : d = ").concat(V, " : ").concat(nf(d / 100), " = ").concat(nf(v), " V/m.")
    });
  });
  g("sigac", Y, F, "Sığaçlar", (r) => {
    const [a, b, s] = r.p([[3, 6, 2], [6, 3, 2], [4, 12, 3], [6, 12, 4], [12, 6, 4], [5, 20, 4], [10, 15, 6], [8, 24, 6], [9, 18, 6], [12, 24, 8], [20, 30, 12]]), V = r.i(2, 24), seri = r.n() < 0.5, C = seri ? s : a + b;
    return __spreadProps(__spreadValues({
      q: "Sığaları ".concat(a, " µF ve ").concat(b, " µF olan iki sığaç birbirine ").concat(seri ? "seri" : "paralel", " bağlanıp uçlarına ").concat(V, " V gerilim uygulanıyor. Eşdeğer sığacın yükü kaç mikrokulondur?")
    }, say(r, C * V, [(seri ? a + b : s) * V, a * V, b * V, C + V])), {
      e: seri ? "Seri bağlamada eşdeğer sığa (".concat(a, " · ").concat(b, ") : (").concat(a, " + ").concat(b, ") = ").concat(s, " µF. q = C · V = ").concat(s, " · ").concat(V, " = ").concat(s * V, " µC.") : "Paralel bağlamada sığalar toplanır: ".concat(a, " + ").concat(b, " = ").concat(a + b, " µF. q = C · V = ").concat(a + b, " · ").concat(V, " = ").concat((a + b) * V, " µC.")
    });
  });
  g("telkuvvet", Y, F, "Manyetik Alan ve Kuvvet", (r) => {
    const b = r.i(1, 9), I = r.i(2, 12), L = r.i(2, 9), v = b * I * L / 100;
    return __spreadProps(__spreadValues({
      q: "Büyüklüğü ".concat(nf(b / 10), " T olan düzgün manyetik alana dik duran ").concat(10 * L, " cm uzunluğundaki bir telden ").concat(I, " A akım geçiyor. Tele etki eden manyetik kuvvetin büyüklüğü kaç newtondur?")
    }, say(r, v, [v * 100, v * 10, v / 2, v * 2, b * I / 10], { dec: 1 })), {
      e: "F = B · i · L = ".concat(nf(b / 10), " · ").concat(I, " · ").concat(nf(L / 10), " = ").concat(nf(v), " N. Uzunluk metreye çevrilir.")
    });
  });
  g("induksiyon", Y, F, "İndüksiyon ve Alternatif Akım", (r) => {
    const N = 50 * r.i(1, 10), a = r.i(1, 14), b = r.i(1, 14), t = r.p([1, 2, 4, 5]), d = Math.abs(a - b), v = N * d / (10 * t);
    if (a === b || !Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(N, " sarımlı bir bobinden geçen manyetik akı, ").concat(nf(t / 10), " saniyede ").concat(nf(a / 100), " Wb değerinden ").concat(nf(b / 100), " Wb değerine düzgün olarak ").concat(b > a ? "çıkarılıyor" : "indiriliyor", ". Bobinde oluşan indüksiyon elektromotor kuvvetinin büyüklüğü kaç volttur?")
    }, say(r, v, [N * (a + b) / (10 * t), N * b / (10 * t), 10 * v, v / 2])), {
      e: "Akı değişimi ".concat(nf(d / 100), " Wb. ε = N · ΔΦ : Δt = ").concat(N, " · ").concat(nf(d / 100), " : ").concat(nf(t / 10), " = ").concat(nf(v), " V.")
    });
  });
  g("sarkac", Y, F, "Basit Harmonik Hareket", (r) => {
    if (r.n() < 0.6) {
      const m = r.i(1, 8), s = r.p([1, 2, 3, 4, 5, 6]), v = 6 / s;
      return __spreadProps(__spreadValues({
        q: "Yay sabiti ".concat(nf(m * s * s), " N/m olan bir yayın ucuna bağlanan ").concat(m, " kg kütleli cisim, sürtünmesiz yatay düzlemde basit harmonik hareket yapıyor. Hareketin periyodu kaç saniyedir? (π = 3)")
      }, say(r, v, [3 / s, 6 * s, s, 12 / s, v + 1], { dec: 1, step: 0.5 })), {
        e: "T = 2π√(m/k) = 2 · 3 · √(".concat(m, "/").concat(nf(m * s * s), ") = 6 · ").concat(kes(1, s), " = ").concat(nf(v), " s.")
      });
    }
    const T2 = r.i(1, 8), n = r.p([2, 3, 4]);
    return __spreadProps(__spreadValues({
      q: "Küçük açılı salınım yapan bir basit sarkacın periyodu ".concat(T2, " saniyedir. Sarkacın ip uzunluğu ").concat(n * n, " katına çıkarılırsa periyodu kaç saniye olur?")
    }, say(r, T2 * n, [T2 * n * n, T2, T2 + n, 2 * T2 * n])), {
      e: "T = 2π√(L/g) olduğundan periyot, ip uzunluğunun kareköküyle orantılıdır: √".concat(n * n, " = ").concat(n, " katına çıkar, ").concat(T2, " · ").concat(n, " = ").concat(T2 * n, " s.")
    });
  });
  g("ciftyarik", Y, F, "Dalga Mekaniği", (r) => {
    const l = r.i(4, 7), L = r.p([1, 1.5, 2, 3]), d = r.p([2, 3, 4, 5, 6, 10]), v = Math.round(l * L / d * 1e3) / 1e3;
    if (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) return null;
    return __spreadProps(__spreadValues({
      q: "Çift yarıkla yapılan girişim deneyinde dalga boyu ".concat(l * 100, " nm olan ışık kullanılıyor. Yarıklar arası uzaklık ").concat(nf(d / 10), " mm, yarık düzleminin ekrana uzaklığı ").concat(nf(L), " m olduğuna göre saçak aralığı kaç mm'dir?")
    }, say(r, v, [2 * v, v / 2, 10 * v, v / 10], { dec: 1 })), {
      e: "Δx = λ · L : d = ".concat(l * 100, " · 10⁻⁹ · ").concat(nf(L), " : (").concat(nf(d / 10), " · 10⁻³) = ").concat(nf(v), " · 10⁻³ m = ").concat(nf(v), " mm.")
    });
  });
  g("gorelilik", Y, F, "Özel Görelilik", (r) => {
    const alti = r.n() < 0.5, h = alti ? "0,6" : "0,8", p = alti ? 4 : 3;
    if (r.n() < 0.5) {
      const L = 10 * r.i(3, 30), v2 = L * 2 * p / 10;
      return __spreadProps(__spreadValues({
        q: "Durgun boyu ".concat(L, " m olan bir uzay gemisi, Dünya'daki gözlemciye göre kendi boyu doğrultusunda ").concat(h, "c hızla uzaklaşıyor. Bu gözlemciye göre geminin boyu kaç metredir? (c: ışık hızı)")
      }, say(r, v2, [L, L * 10 / (2 * p), L * (alti ? 6 : 8) / 10, L * (alti ? 4 : 2) / 10], { ok: Number.isInteger })), {
        e: "Hareket doğrultusundaki boy kısalmış ölçülür: L = L₀ · √(1 − ".concat(h, "²) = ").concat(L, " · ").concat(nf(2 * p / 10), " = ").concat(nf(v2), " m.")
      });
    }
    const t = p * r.i(1, 12), v = t * 5 / p;
    return __spreadProps(__spreadValues({
      q: "Dünya'ya göre sabit ".concat(h, "c hızla giden bir uzay gemisindeki saate göre yolculuk ").concat(t, " yıl sürüyor. Dünya'daki saate göre bu yolculuk kaç yıl sürer? (c: ışık hızı)")
    }, say(r, alti ? t * 5 / 4 : t * 5 / 3, [t, alti ? t * 4 / 5 : t * 3 / 5, 2 * t, v + 1, v + 2])), {
      e: "Hareketli saat yavaş işler: t = t₀ : √(1 − ".concat(h, "²) = ").concat(t, " : ").concat(nf(2 * p / 10), " = ").concat(nf(v), " yıl.")
    });
  });
  const IYON = [[3, 7, 1], [4, 9, 2], [7, 14, -3], [8, 16, -2], [8, 18, -2], [9, 19, -1], [11, 23, 1], [12, 24, 2], [12, 26, 2], [13, 27, 3], [15, 31, -3], [16, 32, -2], [16, 34, -2], [17, 35, -1], [17, 37, -1], [19, 39, 1], [19, 41, 1], [20, 40, 2], [20, 44, 2], [21, 45, 3], [24, 52, 3], [25, 55, 2], [26, 56, 2], [26, 56, 3], [27, 59, 2], [28, 58, 2], [29, 63, 2], [29, 65, 1], [30, 64, 2], [31, 69, 3], [33, 75, -3], [34, 80, -2], [35, 79, -1], [35, 81, -1], [37, 85, 1], [38, 88, 2], [47, 107, 1], [53, 127, -1], [55, 133, 1], [56, 138, 2]];
  g("iyon", T, K, "Atom ve Periyodik Sistem", (r) => {
    const [p, A, q] = r.p(IYON), n = A - p, v = p - q, s = us(Math.abs(q) === 1 ? "" : Math.abs(q)) + (q > 0 ? "⁺" : "⁻");
    return __spreadProps(__spreadValues({
      q: "Kütle numarası ".concat(A, ", nötron sayısı ").concat(n, " olan bir X atomunun X").concat(s, " iyonunda kaç elektron vardır?")
    }, say(r, v, [p, p + q, n, n - q])), {
      e: "Proton sayısı ".concat(A, " − ").concat(n, " = ").concat(p, ". İyon ").concat(Math.abs(q), " elektron ").concat(q > 0 ? "verdiği" : "aldığı", " için ").concat(p, " ").concat(q > 0 ? "−" : "+", " ").concat(Math.abs(q), " = ").concat(v, " elektron vardır.")
    });
  });
  const KAB = [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6], ["4s", 2]];
  g("periyot", T, K, "Atom ve Periyodik Sistem", (r) => {
    const z = r.p([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]), d = [];
    let k = z;
    KAB.forEach(([a, n]) => {
      if (k > 0) {
        const m = Math.min(k, n);
        d.push(a + us(m));
        k -= m;
      }
    });
    const p = +d[d.length - 1][0], v = z - [0, 0, 2, 10, 18][p], ad = (x, y) => "".concat(x, ". periyot ").concat(y, "A grubu"), w = [ad(p, v === 8 ? 7 : v + 1), ad(p - 1, v), ad(p + 1, v), ad(v > 1 ? v % 7 + 1 : 2, p), ad(p, v === 1 ? 3 : v - 1)];
    return __spreadProps(__spreadValues({
      q: "Atom numarası ".concat(z, " olan element periyodik sistemin neresindedir?")
    }, soz(r, ad(p, v), r.s(w))), {
      e: "Elektron dizilimi ".concat(d.join(" "), ". En dış katman ").concat(p, " olduğundan ").concat(p, ". periyotta, değerlik elektron sayısı ").concat(v, " olduğundan ").concat(v, "A grubundadır.")
    });
  });
  const BIL = [["CO₂", 44, "O", 2, 1], ["H₂O", 18, "H", 2, 0], ["CaCO₃", 100, "O", 3, 0], ["NaOH", 40, "H", 1, 0], ["CH₄", 16, "H", 4, 1], ["NH₃", 17, "H", 3, 1], ["C₆H₁₂O₆", 180, "C", 6, 0], ["SO₃", 80, "O", 3, 0], ["Fe₂O₃", 160, "O", 3, 0], ["SO₂", 64, "O", 2, 1], ["C₂H₆", 30, "H", 6, 1], ["H₂SO₄", 98, "O", 4, 0], ["N₂O₄", 92, "O", 4, 0]];
  g("mol", T, K, "Mol Kavramı", (r) => {
    const [f, m] = r.p(BIL), n = r.p([0.1, 0.2, 0.25, 0.5, 1.5, 2, 2.5, 3, 4]), k = +(n * m).toFixed(3);
    return __spreadProps(__spreadValues({
      q: "".concat(nf(k), " gram ").concat(f, " kaç moldür? (").concat(f, ": ").concat(m, " g/mol)")
    }, say(r, n, [n * 2, n / 2, n * 10, n / 10, +(m / k).toFixed(2)], { dec: 1, step: n < 1 ? 0.1 : 0.5 })), {
      e: "Mol sayısı, kütlenin mol kütlesine oranıdır: ".concat(nf(k), " : ").concat(m, " = ").concat(nf(n), ".")
    });
  });
  g("nk", T, K, "Mol Kavramı", (r) => {
    const [f, m] = r.p(BIL.filter((x) => x[4])), n = r.p([0.25, 0.5, 1.5, 2, 2.5, 3]), v = n * m, V = +(n * 22.4).toFixed(1);
    return __spreadProps(__spreadValues({
      q: "Normal koşullarda (0 °C, 1 atm) ".concat(nf(V), " L hacim kaplayan ").concat(f, " gazı kaç gramdır? (").concat(f, ": ").concat(m, " g/mol, 1 mol gaz 22,4 L)")
    }, say(r, v, [m, 2 * v, v / 2, V], { dec: 1, step: m / 4 })), {
      e: "Mol sayısı ".concat(nf(V), " : 22,4 = ").concat(nf(n), ". Kütle ").concat(nf(n), " · ").concat(m, " = ").concat(nf(v), " g.")
    });
  });
  g("atommol", T, K, "Mol Kavramı", (r) => {
    const [f, , a, k] = r.p(BIL), n = r.p([0.2, 0.5, 1.5, 2, 3, 4, 0.4]), v = +(n * k).toFixed(3);
    if (k === 1) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(nf(n), " mol ").concat(f, " bileşiğinde kaç mol ").concat(a, " atomu bulunur?")
    }, say(r, v, [n, k, n / k, +(n + k).toFixed(2)], { dec: 1, step: n, ok: (x) => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7 })), {
      e: "1 mol ".concat(f, " içinde ").concat(k, " mol ").concat(a, " atomu vardır: ").concat(nf(n), " · ").concat(k, " = ").concat(nf(v), " mol.")
    });
  });
  g("yanma", T, K, "Kimyasal Tepkimeler", (r) => {
    const [f, x, y, z] = r.p([["CH₄", 1, 4, 0], ["C₂H₆", 2, 6, 0], ["C₃H₈", 3, 8, 0], ["C₄H₁₀", 4, 10, 0], ["C₂H₄", 2, 4, 0], ["C₃H₆", 3, 6, 0], ["C₂H₅OH", 2, 6, 1], ["CH₃OH", 1, 4, 1]]), n = r.i(1, 4), i = r.i(0, 2), o = x + y / 4 - z / 2, v = [o, x, y / 2][i] * n;
    return __spreadProps(__spreadValues({
      q: "".concat(n, " mol ").concat(f, " oksijenle tam yandığında ").concat(["kaç mol O₂ harcanır", "kaç mol CO₂ oluşur", "kaç mol H₂O oluşur"][i], "?")
    }, say(r, v, [o * n, x * n, y / 2 * n, y * n, (x + y / 2) * n], { dec: 1, step: 0.5 * n })), {
      e: "Denkleştirilince 1 mol ".concat(f, " için ").concat(nf(o), " mol O₂ harcanır, ").concat(x, " mol CO₂ ve ").concat(nf(y / 2), " mol H₂O oluşur. ").concat(n, " mol için cevap ").concat(nf(v), ".")
    });
  });
  g("sabitoran", T, K, "Kimyanın Temel Kanunları", (r) => {
    const [a, b] = r.p([[3, 8], [7, 4], [3, 2], [2, 3], [7, 3], [1, 8], [4, 1], [5, 2]]), k = r.i(2, 9), f = r.i(1, 6), sol = r.n() < 0.5, x = a * k + (sol ? f : 0), y = b * k + (sol ? 0 : f), v = (a + b) * k;
    if ((sol ? f >= a * 2 : f >= b * 4) || x + y === v) return null;
    return __spreadProps(__spreadValues({
      q: "X ve Y elementlerinden oluşan bir bileşiğin kütlece birleşme oranı mX/mY = ".concat(a, "/").concat(b, " olduğuna göre ").concat(x, " g X ile ").concat(y, " g Y'nin tepkimesinden en çok kaç gram bileşik oluşur?")
    }, say(r, v, [x + y, a * k, b * k, v - f])), {
      e: "".concat(a, " g X ile ").concat(b, " g Y birleşir. ").concat(sol ? "Y'nin tamamı biter: ".concat(b * k, " g Y için ").concat(a * k, " g X gerekir, ").concat(f, " g X artar.") : "X'in tamamı biter: ".concat(a * k, " g X için ").concat(b * k, " g Y gerekir, ").concat(f, " g Y artar."), " Oluşan bileşik ").concat(a * k, " + ").concat(b * k, " = ").concat(v, " g.")
    });
  });
  g("kutleyuzde", T, K, "Karışımlar", (r) => {
    const p = r.p([4, 5, 8, 10, 12, 15, 20, 25, 30, 40]), m = r.p([50, 100, 150, 200, 250, 400, 500]), a = m * p / 100;
    if (!Number.isInteger(a)) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(a, " g şeker ").concat(m - a, " g suda tamamen çözülüyor. Oluşan çözelti kütlece yüzde kaç şeker içerir?")
    }, say(r, p, [Math.round(a / (m - a) * 100), 100 - p, a, 2 * p], { max: 99 })), {
      e: "Çözeltinin kütlesi ".concat(a, " + ").concat(m - a, " = ").concat(m, " g. ").concat(a, " : ").concat(m, " · 100 = ").concat(p, ". Bölen su değil, çözeltinin tamamıdır.")
    });
  });
  const AD = [
    ["Fe₂O₃", "Demir(III) oksit", "Demir(II) oksit", "Didemir trioksit", "Demir(VI) oksit", "Demir(III) hidroksit"],
    ["CuO", "Bakır(II) oksit", "Bakır(I) oksit", "Bakır monoksit", "Bakır(II) hidroksit", "Kobalt(II) oksit"],
    ["N₂O₅", "Diazot pentaoksit", "Azot pentaoksit", "Diazot tetraoksit", "Diazot trioksit", "Pentaazot dioksit"],
    ["PCl₅", "Fosfor pentaklorür", "Fosfor triklorür", "Potasyum pentaklorür", "Difosfor pentaklorür", "Fosfor pentaklorat"],
    ["CaCO₃", "Kalsiyum karbonat", "Kalsiyum karbür", "Kalsiyum bikarbonat", "Kalsiyum oksit", "Potasyum karbonat"],
    ["NaNO₃", "Sodyum nitrat", "Sodyum nitrit", "Sodyum nitrür", "Sodyum sülfat", "Potasyum nitrat"],
    ["(NH₄)₂SO₄", "Amonyum sülfat", "Amonyak sülfat", "Amonyum sülfür", "Amonyum sülfit", "Amonyum nitrat"],
    ["Mg(OH)₂", "Magnezyum hidroksit", "Magnezyum oksit", "Magnezyum hidrür", "Mangan(II) hidroksit", "Magnezyum peroksit"],
    ["K₂Cr₂O₇", "Potasyum dikromat", "Potasyum kromat", "Potasyum permanganat", "Kalsiyum dikromat", "Potasyum sülfat"],
    ["KMnO₄", "Potasyum permanganat", "Potasyum manganat", "Potasyum dikromat", "Magnezyum permanganat", "Potasyum peroksit"],
    ["AlPO₄", "Alüminyum fosfat", "Alüminyum fosfür", "Alüminyum fosfit", "Alüminyum sülfat", "Alüminyum potasyum oksit"],
    ["SF₆", "Kükürt hekzaflorür", "Kükürt tetraflorür", "Kükürt heptaflorür", "Kükürt pentaflorür", "Selenyum hekzaflorür"],
    ["Pb(NO₃)₂", "Kurşun(II) nitrat", "Kurşun(IV) nitrat", "Kurşun(II) nitrit", "Kurşun(II) nitrür", "Kurşun dinitrat"],
    ["Cu₂S", "Bakır(I) sülfür", "Bakır(II) sülfür", "Bakır(I) sülfat", "Bakır(II) sülfit", "Bakır disülfür"],
    ["NaHCO₃", "Sodyum bikarbonat", "Sodyum karbonat", "Sodyum hidroksit", "Sodyum karbür", "Sodyum asetat"],
    ["CCl₄", "Karbon tetraklorür", "Karbon triklorür", "Kalsiyum tetraklorür", "Tetrakarbon klorür", "Karbon klorat"],
    ["Na₂O", "Sodyum oksit", "Sodyum peroksit", "Disodyum monoksit", "Sodyum hidroksit", "Sodyum dioksit"]
  ];
  g("bilesikadi", T, K, "Kimyasal Türler Arası Etkileşimler", (r) => {
    const a = r.p(AD), roma = /\(/.test(a[1]), onek = /^(Diazot|Fosfor|Kükürt|Karbon) ?(p|t|h)/.test(a[1]);
    return __spreadProps(__spreadValues({
      q: "".concat(a[0], " bileşiğinin adı aşağıdakilerden hangisidir?")
    }, soz(r, a[1], r.s(a.slice(2)))), {
      e: roma ? "Metal birden çok değerlik alabildiği için yükü parantez içinde Roma rakamıyla yazılır: ".concat(a[1], ".") : onek ? "İki ametalden oluşan bileşiklerde atom sayıları Latince ön eklerle söylenir (di, tri, tetra, penta, hekza): ".concat(a[1], ".") : "Önce katyonun (artı yüklü iyonun), sonra anyonun (eksi yüklü iyonun) adı söylenir: ".concat(a[1], ".")
    });
  });
  g("molarite", Y, K, "Sıvı Çözeltiler ve Çözünürlük", (r) => {
    const [f, m] = r.p([["NaOH", 40], ["CaCl₂", 111], ["C₆H₁₂O₆", 180], ["KNO₃", 101], ["MgSO₄", 120], ["CaBr₂", 200]]), V = r.p([100, 200, 250, 400, 500]), n = r.p([0.1, 0.2, 0.25, 0.5, 1]), v = +(n / (V / 1e3)).toFixed(4);
    if (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) return null;
    return __spreadProps(__spreadValues({
      q: "".concat(nf(n * m), " g ").concat(f, " katısı suda çözülerek ").concat(V, " mL çözelti hazırlanıyor. Çözeltinin derişimi kaç mol/L olur? (").concat(f, ": ").concat(m, " g/mol)")
    }, say(r, v, [n, v / 2, v * 2, +(n * V / 1e3).toFixed(3), v * 10], { dec: 1 })), {
      e: "Mol sayısı ".concat(nf(n * m), " : ").concat(m, " = ").concat(nf(n), ". Hacim ").concat(nf(V / 1e3), " L. M = ").concat(nf(n), " : ").concat(nf(V / 1e3), " = ").concat(nf(v), " mol/L.")
    });
  });
  g("seyreltme", Y, K, "Sıvı Çözeltiler ve Çözünürlük", (r) => {
    const a = r.p([0.4, 0.5, 0.6, 0.8, 1, 2, 3]), b = r.p([0.1, 0.2, 0.25, 0.3, 0.5, 1]), V = 50 * r.i(1, 8), W = a * V / b;
    if (b >= a || Math.abs(W - Math.round(W)) > 1e-6) return null;
    const v = Math.round(W) - V;
    return __spreadProps(__spreadValues({
      q: "".concat(nf(a), " mol/L derişimli ").concat(V, " mL çözeltiye aynı sıcaklıkta kaç mL su eklenirse derişim ").concat(nf(b), " mol/L olur? (Hacimler toplanabilir.)")
    }, say(r, v, [Math.round(W), V, v / 2, Math.round(W) + V])), {
      e: "Çözünenin mol sayısı değişmez: ".concat(nf(a), " · ").concat(V, " = ").concat(nf(b), " · V₂, V₂ = ").concat(nf(W), " mL. Eklenen su ").concat(nf(W), " − ").concat(V, " = ").concat(nf(v), " mL.")
    });
  });
  g("ph", Y, K, "Asit-Baz Dengesi", (r) => {
    const n = r.i(1, 4), baz = r.n() < 0.5, c = "0," + "0".repeat(n - 1) + "1", v = baz ? 14 - n : n, f = baz ? r.p(["NaOH", "KOH"]) : r.p(["HCl", "HNO₃"]);
    return __spreadProps(__spreadValues({
      q: "25 °C'de ".concat(c, " mol/L derişimli ").concat(f, " çözeltisinin pH değeri kaçtır?")
    }, say(r, v, [14 - v, n + 7, 7, 7 - n], { max: 14 })), {
      e: baz ? "".concat(f, " kuvvetli bazdır: [OH⁻] = 10").concat(us(-n), ", pOH = ").concat(n, ". pH = 14 − ").concat(n, " = ").concat(v, ".") : "".concat(f, " kuvvetli asittir, tamamen iyonlaşır: [H⁺] = 10").concat(us(-n), ", pH = ").concat(n, ".")
    });
  });
  g("gaz", Y, K, "Gazlar", (r) => {
    const [t, T1] = r.p([[27, 300], [-73, 200], [127, 400]]), [u, T2] = r.p([[327, 600], [177, 450], [127, 400], [27, 300], [227, 500]]), V = r.i(2, 30), v = V * T2 / T1, hac = r.n() < 0.5;
    if (T1 === T2 || !Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: hac ? "Sabit basınçta, ".concat(nf(t), " °C sıcaklıkta ").concat(V, " L hacim kaplayan ideal bir gazın sıcaklığı ").concat(nf(u), " °C yapılırsa hacmi kaç litre olur?") : "Sabit hacimli kapalı kapta ".concat(nf(t), " °C sıcaklıktaki ideal gazın basıncı ").concat(V, " atm'dir. Sıcaklık ").concat(nf(u), " °C yapılırsa basınç kaç atm olur?")
    }, say(r, v, [Math.round(V * u / t), V * T1 / T2, V + 1, V])), {
      e: "Sıcaklık kelvine çevrilir: ".concat(T1, " K ve ").concat(T2, " K. ").concat(hac ? "Hacim" : "Basınç", " mutlak sıcaklıkla doğru orantılıdır: ").concat(V, " · ").concat(T2, " : ").concat(T1, " = ").concat(v, ".")
    });
  });
  g("yanmaisi", Y, K, "Tepkimelerde Enerji", (r) => {
    const [f, m, H] = r.p([["CH₄", 16, 890], ["C₃H₈", 44, 2220], ["H₂", 2, 286], ["C₂H₆", 30, 1560], ["CH₃OH", 32, 726]]), n = r.p([0.25, 0.5, 2, 3, 4]), v = n * H;
    if (!Number.isInteger(v)) return null;
    return __spreadProps(__spreadValues({
      q: "1 mol ".concat(f, " yandığında ").concat(nf(H), " kJ ısı açığa çıkıyor. Buna göre ").concat(nf(n * m), " g ").concat(f, " yandığında kaç kJ ısı açığa çıkar? (").concat(f, ": ").concat(m, " g/mol)")
    }, say(r, v, [H, v * 2, v / 2, H * m / 10, H + n * m])), {
      e: "".concat(nf(n * m), " : ").concat(m, " = ").concat(nf(n), " mol. Isı ").concat(nf(n), " · ").concat(nf(H), " = ").concat(nf(v), " kJ.")
    });
  });
  g("yukseltgenme", Y, K, "Elektrokimya", (r) => {
    const [f, a, v, e] = r.p([["KMnO₄", "Mn", 7, "1 + x + 4 · (−2) = 0"], ["K₂Cr₂O₇", "Cr", 6, "2 · 1 + 2x + 7 · (−2) = 0"], ["H₂SO₄", "S", 6, "2 · 1 + x + 4 · (−2) = 0"], ["HNO₃", "N", 5, "1 + x + 3 · (−2) = 0"], ["NH₃", "N", -3, "x + 3 · 1 = 0"], ["Na₂S₂O₃", "S", 2, "2 · 1 + 2x + 3 · (−2) = 0"], ["CaCO₃", "C", 4, "2 + x + 3 · (−2) = 0"], ["HClO₄", "Cl", 7, "1 + x + 4 · (−2) = 0"], ["MnO₂", "Mn", 4, "x + 2 · (−2) = 0"], ["K₂CrO₄", "Cr", 6, "2 · 1 + x + 4 · (−2) = 0"], ["HNO₂", "N", 3, "1 + x + 2 · (−2) = 0"], ["H₂SO₃", "S", 4, "2 · 1 + x + 3 · (−2) = 0"], ["KClO₃", "Cl", 5, "1 + x + 3 · (−2) = 0"]]), z = (x) => x > 0 ? "+" + x : x < 0 ? "−" + -x : "0";
    return __spreadProps(__spreadValues({
      q: "".concat(f, " bileşiğinde ").concat(a, " atomunun yükseltgenme basamağı kaçtır?")
    }, say(r, v, [-v, v - 1, v + 1, v - 2, v + 2], { f: z, neg: 1, min: -4, max: 7, step: 1 })), {
      e: "Bileşikte yükseltgenme basamaklarının toplamı sıfırdır: ".concat(e, ". Buradan x = ").concat(z(v), ".")
    });
  });
  g("katman", Y, K, "Modern Atom Teorisi", (r) => {
    const n = r.i(2, 5), l = r.i(0, Math.min(n - 1, 3)), t = r.i(0, 4), h = "spdf".charAt(l);
    if (t === 0) return __spreadProps(__spreadValues({ q: "Baş kuantum sayısı n = ".concat(n, " olan katmanda en çok kaç elektron bulunabilir?") }, say(r, 2 * n * n, [n * n, 2 * n, 8, 2 * (n + 1) * (n + 1)])), { e: "Bir katmanda n² = ".concat(n * n, " orbital vardır, her orbital en çok 2 elektron alır: 2 · ").concat(n * n, " = ").concat(2 * n * n, ".") });
    if (t === 1) return __spreadProps(__spreadValues({ q: "Baş kuantum sayısı n = ".concat(n, " olan katmanda toplam kaç orbital bulunur?") }, say(r, n * n, [2 * n * n, 2 * n, n, 2 * n + 1])), { e: "n. katmandaki orbital sayısı n² ile bulunur: ".concat(n, "² = ").concat(n * n, ".") });
    return __spreadProps(__spreadValues({ q: "Baş kuantum sayısı n = ".concat(n, ", açısal momentum kuantum sayısı ℓ = ").concat(l, " olan alt katmanda en çok kaç elektron bulunabilir?") }, say(r, 2 * (2 * l + 1), [2 * l + 1, 2 * n * n, 2 * n, n + l], { step: 4 })), { e: "ℓ = ".concat(l, ", ").concat(n).concat(h, " alt katmanını gösterir. Burada 2ℓ + 1 = ").concat(2 * l + 1, " orbital vardır, her biri en çok 2 elektron alır: ").concat(2 * (2 * l + 1), ".") });
  });
  g("hizkat", Y, K, "Tepkime Hızı", (r) => {
    const a = r.i(1, 2), b = r.i(1, 2), p = r.i(2, 4), q = r.i(2, 4), u = (x) => x > 1 ? "²" : "", v = Math.pow(p, a) * Math.pow(q, b);
    return __spreadProps(__spreadValues({
      q: "Bir tepkimenin hız denklemi hız = k · [X]".concat(u(a), " · [Y]").concat(u(b), " biçimindedir. Sıcaklık değiştirilmeden X'in derişimi ").concat(p, ", Y'nin derişimi ").concat(q, " katına çıkarılırsa tepkimenin hızı kaç katına çıkar?")
    }, say(r, v, [p * q, p + q, Math.pow(p, b) * Math.pow(q, a), p * p * q * q])), {
      e: "Derişimlerdeki artış, hız denklemindeki üsleriyle birlikte hıza yansır: ".concat(p).concat(u(a), " · ").concat(q).concat(u(b), " = ").concat(v, " katına çıkar.")
    });
  });
  g("dengesabiti", Y, K, "Kimyasal Denge", (r) => {
    const x = r.i(1, 5), y = r.i(1, 5), z = r.i(2, 12), v = z * z / (x * y);
    if (!Number.isInteger(v) || v < 2) return null;
    return __spreadProps(__spreadValues({
      q: "Hacmi 1 L olan kapalı bir kapta X(g) + Y(g) ⇌ 2Z(g) tepkimesi dengededir. Dengede ".concat(x, " mol X, ").concat(y, " mol Y ve ").concat(z, " mol Z bulunduğuna göre derişimler türünden denge sabiti (Kc) kaçtır?")
    }, say(r, v, [2 * z / (x * y), z / (x * y), z * z / (x + y), z * z, x * y])), {
      e: "Kc = [Z]² : ([X] · [Y]) = ".concat(z, "² : (").concat(x, " · ").concat(y, ") = ").concat(z * z, " : ").concat(x * y, " = ").concat(v, ". Z'nin katsayısı 2 olduğu için derişiminin karesi alınır.")
    });
  });
  g("kcc", Y, K, "Çözünürlük Dengesi", (r) => {
    const iki = r.n() < 0.5, a = r.i(1, iki ? 2 : 3), n = r.i(2, iki ? 4 : 6), bil = (m, e) => {
      while (m >= 10) {
        m /= 10;
        e++;
      }
      return "".concat(nf(m), " · 10").concat(us(e));
    }, s = bil(a, -n), v = iki ? bil(4 * a * a * a, -3 * n) : bil(a * a, -2 * n);
    return __spreadProps(__spreadValues({
      q: "".concat(iki ? "XY₂" : "XY", " tuzunun belli bir sıcaklıkta saf sudaki çözünürlüğü ").concat(s, " mol/L'dir. Bu sıcaklıkta tuzun çözünürlük çarpımı (Kçç) aşağıdakilerden hangisidir?")
    }, soz(r, v, r.s([s, bil(2 * a, -n), bil(a * a, -2 * n), bil(4 * a * a, -2 * n), bil(a * a * a, -3 * n), bil(2 * a * a * a, -3 * n)]))), {
      e: iki ? "XY₂ çözününce X²⁺ derişimi s, Y⁻ derişimi 2s olur. Kçç = s · (2s)² = 4s³ = 4 · (".concat(s, ")³ = ").concat(v, ".") : "XY çözününce X⁺ ve Y⁻ derişimleri s olur. Kçç = s · s = (".concat(s, ")² = ").concat(v, ".")
    });
  });
  g("gamet", T, B, "Kalıtım", (r) => {
    const L = ["A", "B", "D", "E"], n = r.i(3, 4), t = [];
    let h = 0;
    for (let i = 0; i < n; i++) {
      const x = r.i(0, 3);
      if (x < 2) h++;
      t.push(x < 2 ? L[i] + L[i].toLowerCase() : x === 2 ? L[i] + L[i] : L[i].toLowerCase() + L[i].toLowerCase());
    }
    if (h < 1 || h === n) return null;
    const v = Math.pow(2, h);
    return __spreadProps(__spreadValues({
      q: "Genleri bağımsız olan ".concat(t.join(""), " genotipli bir birey en çok kaç çeşit gamet oluşturabilir?")
    }, say(r, v, [Math.pow(2, n), 2 * h, h, n, 2 * n], { ok: (x) => x < 40 })), {
      e: "Gamet çeşidi 2ⁿ ile bulunur; n, heterozigot (Aa gibi) gen çifti sayısıdır. Burada ".concat(h, " heterozigot çift var: 2").concat(us(h), " = ").concat(v, ".")
    });
  });
  g("capraz", T, B, "Kalıtım", (r) => {
    const x = r.n() < 0.5, y = r.n() < 0.5, bas = r.n() < 0.5, p = (z) => z ? bas ? 3 / 4 : 1 / 4 : 1 / 2, v = p(x) * p(y);
    return __spreadProps(__spreadValues({
      q: "Bağımsız iki karakter için AaBb × ".concat(x ? "Aa" : "aa").concat(y ? "Bb" : "bb", " çaprazlamasında, iki karakter bakımından da ").concat(bas ? "baskın" : "çekinik", " fenotipli birey oluşma olasılığı kaçtır?")
    }, say(r, v, [1 / 16, 1 / 8, 1 / 4, 9 / 16, 3 / 8, 3 / 4, 1 / 2], { f: kf, max: 1 })), {
      e: "Karakterler ayrı ayrı hesaplanıp çarpılır. Aa × ".concat(x ? "Aa" : "aa", " için ").concat(kf(p(x)), ", Bb × ").concat(y ? "Bb" : "bb", " için ").concat(kf(p(y)), ": çarpım ").concat(kf(v), ".")
    });
  });
  g("mitoz", T, B, "Mitoz ve Eşeysiz Üreme", (r) => {
    const n = 2 * r.i(4, 24), k = r.i(2, 5), h = Math.pow(2, k), y = (a, b) => "".concat(a, " hücre, her birinde ").concat(b, " kromozom");
    return __spreadProps(__spreadValues({
      q: "".concat(n, " kromozomlu bir vücut hücresi art arda ").concat(k, " mitoz bölünme geçiriyor. Sonuçta kaç hücre oluşur ve her birinde kaç kromozom bulunur?")
    }, soz(r, y(h, n), [y(h, n / 2), y(k === 2 ? 6 : 2 * k, n), y(h, 2 * n), y(2 * h, n)])), {
      e: "Her mitozda hücre sayısı iki katına çıkar: 2".concat(us(k), " = ").concat(h, ". Mitozda kromozom sayısı değişmez, ").concat(n, " kalır.")
    });
  });
  g("mayoz", T, B, "Mayoz ve Eşeyli Üreme", (r) => {
    const n = r.i(4, 39), sp = r.n() < 0.5;
    return __spreadProps(__spreadValues({
      q: sp ? "Sperm hücresinde ".concat(n, " kromozom bulunan diploit (2n) bir hayvanın deri hücresinde kaç kromozom bulunur?") : "Karaciğer hücresinde ".concat(2 * n, " kromozom bulunan diploit (2n) bir hayvanın yumurta hücresinde kaç kromozom bulunur?")
    }, say(r, sp ? 2 * n : n, [n, 2 * n, 4 * n, n / 2])), {
      e: sp ? "Sperm mayozla oluşur ve n kromozomludur. Vücut hücreleri 2n kromozomludur: 2 · ".concat(n, " = ").concat(2 * n, ".") : "Vücut hücresi 2n = ".concat(2 * n, " kromozomludur. Yumurta mayozla oluşur, kromozom sayısı yarıya iner: ").concat(n, ".")
    });
  });
  g("piramit", T, B, "Ekosistem Ekolojisi", (r) => {
    const E = r.p([1, 2, 3, 5, 8]) * 1e4, k = r.i(1, 3), ad = ["birincil", "ikincil", "üçüncül"][k - 1], v = E / Math.pow(10, k);
    return __spreadProps(__spreadValues({
      q: "Bir besin zincirinde her basamakta enerjinin yaklaşık %10'u bir üst basamağa aktarılıyor. Üreticilerde ".concat(nf(E), " kcal enerji bulunduğuna göre ").concat(ad, " tüketicilere aktarılan enerji yaklaşık kaç kcal'dir?")
    }, say(r, v, [E, E / 10, E / 100, E / 1e3, E / 1e4], { ok: (x) => [1, 10, 100, 1e3, 1e4].includes(E / x) })), {
      e: "Üreticiden ".concat(ad, " tüketiciye ").concat(k, " aktarım vardır; her birinde enerji onda bire iner: ").concat(nf(E), " : ").concat(nf(Math.pow(10, k)), " = ").concat(nf(v), " kcal.")
    });
  });
  g("nukleotit", Y, B, "Nükleik Asitler ve Protein Sentezi", (r) => {
    const A = 50 * r.i(2, 12), C = 50 * r.i(2, 12), N = 2 * (A + C), bag = r.n() < 0.5;
    if (A === C) return null;
    return bag ? __spreadProps(__spreadValues({ q: "Çift zincirli bir DNA molekülünde ".concat(A, " adenin ve ").concat(C, " guanin nükleotidi bulunuyor. Bu molekülde kaç hidrojen bağı vardır?") }, say(r, 2 * A + 3 * C, [3 * A + 2 * C, 2 * (A + C), 3 * (A + C), A + C])), { e: "A ile T arasında 2, G ile C arasında 3 hidrojen bağı kurulur: 2 · ".concat(A, " + 3 · ").concat(C, " = ").concat(nf(2 * A + 3 * C), ".") }) : __spreadProps(__spreadValues({ q: "".concat(nf(N), " nükleotitten oluşan çift zincirli bir DNA molekülünde ").concat(A, " adenin nükleotidi bulunduğuna göre guanin nükleotidi sayısı kaçtır?") }, say(r, C, [A, N - A, N - 2 * A, N / 2])), { e: "A = T ve G = C olur. ".concat(nf(N), " − 2 · ").concat(A, " = ").concat(nf(2 * C), "; bunun yarısı guanindir: ").concat(C, ".") });
  });
  g("kodon", Y, B, "Genetik Şifre ve Biyoteknoloji", (r) => {
    const n = 10 * r.i(3, 30) + r.i(0, 9);
    return __spreadProps(__spreadValues({
      q: "Başlatma ve durdurma kodonları dahil ".concat(3 * n, " nükleotitlik bir mRNA dizisi baştan sona okunuyor. Sentezlenen polipeptit ilk hâliyle kaç amino asitten oluşur?")
    }, say(r, n - 1, [n, n - 2, 3 * n, n + 1])), {
      e: "".concat(3 * n, " : 3 = ").concat(n, " kodon vardır. Durdurma kodonu amino asit şifrelemez, başlatma kodonu metiyonini şifreler: ").concat(n, " − 1 = ").concat(n - 1, ".")
    });
  });
  function make(id, seed) {
    const s = by[id];
    if (!s) return null;
    for (let t = 0; t < 400; t++) {
      const o = s.f(rng(hash(id) + seed * 7919 + t * 104729));
      if (o && o.c) return { id: "g:" + id + ":" + seed, exam: s.exam, subject: s.subject, topic: s.topic, q: o.q, choices: o.c, answer: o.k, expl: o.e };
    }
    return null;
  }
  return { list, make, ek, nf, rng, hash };
})();
