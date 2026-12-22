/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const FN_AD = "fghuv", FN_KAT = "abcdkmnpqrt", FN_ENCOK = 5, FN_BOY = 80;
const FN_RENK = [["#6B4BD6", "#D37522", "#0A9DC2", "#C20A6C", "#1C5F2C"], ["#9B82F5", "#B8591E", "#1E8DB8", "#F3207F", "#5EB81E"]];
const FN_ISLEV = { arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, cosec: (x) => 1 / Math.sin(x), sin: Math.sin, cos: Math.cos, tan: Math.tan, cot: (x) => 1 / Math.tan(x), sec: (x) => 1 / Math.cos(x), "√": Math.sqrt, "∛": Math.cbrt, ln: Math.log, log: Math.log10, exp: Math.exp, abs: Math.abs, sgn: Math.sign, tam: Math.floor };
const FN_ESAD = { "karekök": "√", karekok: "√", "kök": "√", kok: "√", sqrt: "√", "küpkök": "∛", cbrt: "∛", mutlak: "abs", csc: "cosec", tg: "tan", floor: "tam" };
const FN_ADLAR = Object.keys(FN_ISLEV).concat(Object.keys(FN_ESAD), "pi").sort((a, b) => b.length - a.length), FN_TRIG = ["sin", "cos", "tan", "cot", "sec", "cosec"];
const FN_US = "⁰¹²³⁴⁵⁶⁷⁸⁹", FN_ALT = "₀₁₂₃₄₅₆₇₈₉", fnH = (m) => {
  throw { fn: m };
};
function fnBol(s) {
  s = s.replace(/İ|I|ı/g, "i").toLowerCase().replace(/[−–—]/g, "-").replace(/[×·∙⋅•]/g, "*").replace(/[÷:]/g, "/").replace(/\*\*/g, "^").replace(/<=|=<|⩽/g, "≤").replace(/>=|=>|⩾/g, "≥").replace(/\[/g, "(").replace(/\]/g, ")");
  const L = [];
  let i = 0, m;
  while (i < s.length) {
    const c = s[i], r = s.slice(i);
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (m = /^(?:\d+(?:[.,]\d+)?|\.\d+)/.exec(r)) {
      L.push({ t: "n", v: Number(m[0].replace(",", ".")) });
      i += m[0].length;
      continue;
    }
    if (m = /^[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣ]+/.exec(r)) {
      L.push({ t: "^", us: 1 }, { t: "(" }, ...fnBol(m[0].split("").map((k) => FN_US.includes(k) ? FN_US.indexOf(k) : { "⁺": "+", "⁻": "-", "ⁿ": "n", "ˣ": "x" }[k]).join("")), { t: ")" });
      i += m[0].length;
      continue;
    }
    const ad = FN_ADLAR.find((k) => r.startsWith(k));
    if (ad) {
      i += ad.length;
      if (ad === "pi") {
        L.push({ t: "n", v: Math.PI, ad: "π" });
        continue;
      }
      const k = { t: "f", v: FN_ESAD[ad] || ad };
      if (ad === "log") {
        const q = s.slice(i);
        if (m = /^_?([₀₁₂₃₄₅₆₇₈₉]+)/.exec(q)) k.tb = ["n", Number(m[1].split("").map((z) => FN_ALT.indexOf(z)).join(""))];
        else if ((m = /^_(\d+(?:[.,]\d+)?)/.exec(q)) || (m = /^(\d+)(?=\s*\()/.exec(q))) k.tb = ["n", Number(m[1].replace(",", "."))];
        else if (m = /^_([abcdkmnpqrt])/.exec(q)) k.tb = ["p", m[1]];
        if (m) i += m[0].length;
      }
      L.push(k);
      continue;
    }
    i++;
    if (c === "π") L.push({ t: "n", v: Math.PI, ad: "π" });
    else if (c === "e") L.push({ t: "n", v: Math.E, ad: "e" });
    else if (c === "x" || c === "y") L.push({ t: c });
    else if (FN_KAT.includes(c)) L.push({ t: "p", v: c });
    else if ("+-*/^()|{}<>≤≥=;,".includes(c)) L.push({ t: c });
    else fnH(/[a-zçğöşü]/.test(c) ? "“".concat(c, "” harfi kullanılamaz. Değişken x; katsayı olarak a, b, c, d, k, m, n, p, q, r, t yazabilirsin.") : "“".concat(c, "” işareti tanınmadı."));
  }
  return L;
}
function fnAgac(L, B) {
  let i = 0, mut = 0, sat = false;
  const bak = () => L[i] ? L[i].t : "";
  const baslar = () => {
    const t = bak();
    return t === "n" || t === "x" || t === "y" || t === "p" || t === "f" || t === "(" || t === "|" && !mut;
  };
  const toplam = () => {
    let a2 = carpim();
    while (bak() === "+" || bak() === "-") {
      const o = L[i++].t;
      a2 = [o, a2, carpim()];
    }
    return a2;
  };
  const carpim = () => {
    let a2 = isaret();
    for (; ; ) {
      if (bak() === "*" || bak() === "/") {
        const o = L[i++].t;
        a2 = [o, a2, isaret()];
      } else if (baslar()) {
        if (a2[0] === "/" && !a2.p || sat) B.bel = true;
        a2 = ["*", a2, kuvvet()];
      } else return a2;
    }
  };
  const isaret = () => {
    if (bak() === "-") {
      i++;
      return ["-1", isaret()];
    }
    if (bak() === "+") {
      i++;
      return isaret();
    }
    return kuvvet();
  };
  const kuvvet = () => {
    const a2 = atom();
    sat = false;
    if (bak() !== "^") return a2;
    const us = L[i++].us, p = bak() === "(", b = isaretUs();
    sat = !us && !p;
    return ["^", a2, b];
  };
  const isaretUs = () => {
    if (bak() === "-") {
      i++;
      return ["-1", isaretUs()];
    }
    if (bak() === "+") {
      i++;
      return isaretUs();
    }
    return kuvvet();
  };
  const atom = () => {
    const k = L[i];
    if (!k) fnH("İfade yarım kaldı.");
    if (k.t === "n") {
      i++;
      return ["n", k.v, k.ad];
    }
    if (k.t === "x" || k.t === "y") {
      i++;
      B[k.t] = true;
      return [k.t];
    }
    if (k.t === "p") {
      i++;
      B.par[k.v] = 1;
      return ["p", k.v];
    }
    if (k.t === "(") {
      i++;
      const m = mut;
      mut = 0;
      const a2 = toplam().slice();
      if (bak() !== ")") fnH(L[i] ? "Parantezin içi anlaşılmadı." : "Parantez kapanmadı.");
      i++;
      mut = m;
      a2.p = 1;
      return a2;
    }
    if (k.t === "|") {
      i++;
      mut++;
      const a2 = toplam();
      if (bak() !== "|") fnH("Mutlak değer çizgisi kapanmadı.");
      i++;
      mut--;
      return ["f", "abs", a2];
    }
    if (k.t === "f") return islev();
    fnH(k.t === ")" ? i && L[i - 1].t === "(" ? "Parantezin içi boş." : "Fazladan parantez var." : i ? "Bir sayı ya da x eksik." : "İfade bir işlem işaretiyle başlayamaz.");
  };
  const islev = () => {
    const k = L[i++];
    let us = null, a2;
    if (bak() === "^") {
      i++;
      us = bak() === "-" ? (i++, ["-1", atom()]) : atom();
    }
    if (bak() === "(") a2 = atom();
    else if (k.v === "√" || k.v === "∛") {
      a2 = kuvvet();
      if (baslar()) B.bel = true;
    } else {
      a2 = bak() === "-" ? (i++, ["-1", kuvvet()]) : kuvvet();
      let n = 1;
      while (baslar() && bak() !== "f") {
        a2 = ["*", a2, kuvvet()];
        n++;
      }
      if (n > 1 || bak() === "/") B.bel = true;
    }
    if (k.tb && k.tb[0] === "p") B.par[k.tb[1]] = 1;
    if (FN_TRIG.includes(k.v)) B.trig = true;
    if (us && /^(sin|cos|tan)$/.test(k.v) && (us[0] === "-1" && us[1][1] === 1 || us[1] === -1)) return ["f", "arc" + k.v, a2];
    const f = ["f", k.v, a2, k.tb];
    return us ? ["^", f, us] : f;
  };
  const a = toplam();
  if (L[i]) fnH(bak() === ")" ? "Fazladan parantez var." : bak() === "," || bak() === ";" ? "Virgül yalnız ondalık sayılarda kullanılır: 0,5." : "İfadenin sonu anlaşılmadı.");
  return a;
}
function fnDer(a) {
  const [t, u, v] = a;
  if (t === "n") return () => u;
  if (t === "x") return (x) => x;
  if (t === "y") return (x, y) => y;
  if (t === "p") return (x, y, P) => P[u];
  if (t === "f") {
    const k = fnDer(v), f = FN_ISLEV[u];
    if (u === "log" && a[3]) {
      const tb = fnDer(a[3]);
      return (x, y, P) => Math.log(k(x, y, P)) / Math.log(tb(x, y, P));
    }
    return (x, y, P) => f(k(x, y, P));
  }
  const p = fnDer(u);
  if (t === "-1") return (x, y, P) => -p(x, y, P);
  const q = fnDer(v);
  if (t === "+") return (x, y, P) => p(x, y, P) + q(x, y, P);
  if (t === "-") return (x, y, P) => p(x, y, P) - q(x, y, P);
  if (t === "*") return (x, y, P) => p(x, y, P) * q(x, y, P);
  if (t === "/") return (x, y, P) => p(x, y, P) / q(x, y, P);
  return (x, y, P) => Math.pow(p(x, y, P), q(x, y, P));
}
const fnSayi = (v) => String(Math.round(v * 1e6) / 1e6).replace(".", ",").replace("-", "−");
function fnYaz(a, u) {
  u = u || 0;
  const t = a[0], sar = (s, k) => k < u ? "(" + s + ")" : s;
  if (t === "n") return a[2] || fnSayi(a[1]);
  if (t === "x" || t === "y") return t;
  if (t === "p") return a[1];
  if (t === "f") {
    const ic = fnYaz(a[2]);
    if (a[1] === "abs") return "|" + ic + "|";
    if (a[1] === "√" && /^(\d+|[a-zπ])$/.test(ic)) return "√" + ic;
    const tb = a[3];
    return a[1] + (!tb ? "" : tb[0] === "n" && Number.isInteger(tb[1]) ? String(tb[1]).split("").map((k) => FN_ALT[k]).join("") : "_" + (tb[0] === "n" ? fnSayi(tb[1]) : tb[1])) + "(" + ic + ")";
  }
  if (t === "^") {
    const f = a[1][0] === "f" && a[1][1] !== "abs" && !/[√∛]/.test(a[1][1]), us = a[2], b = us[0] === "n" && Number.isInteger(us[1]) && us[1] >= 0 ? String(us[1]).split("").map((k) => FN_US[k]).join("") : "^" + (us[0] === "x" || us[0] === "p" || us[0] === "n" ? fnYaz(us) : "(" + fnYaz(us) + ")");
    if (f && b[0] !== "^") return a[1][1] + b + "(" + fnYaz(a[1][2]) + ")";
    return sar(fnYaz(a[1], 5) + b, 4);
  }
  if (t === "-1") return sar("−" + fnYaz(a[1], 3), 1.5);
  if (t === "+" || t === "-") return sar(fnYaz(a[1], 1) + (t === "+" ? " + " : " − ") + fnYaz(a[2], 2), 1);
  if (t === "/") return sar(fnYaz(a[1], 2) + "/" + fnYaz(a[2], 3), 2);
  const l = a[1][0] === "/" ? "(" + fnYaz(a[1]) + ")" : fnYaz(a[1], 2), r = fnYaz(a[2], 3);
  return sar(l + (/[\dπ)]$/.test(l) && !/√[^(]*$/.test(l) && /^[a-zπ√(]/.test(r) && !/^(sin|cos|tan|cot|sec|cosec|arc|ln|log|exp|sgn|tam)/.test(r) ? "" : "·") + r, 2);
}
const FN_ILISKI = "<>≤≥=", fnUy = (k, x, y, P) => {
  const a = k.a(x, y, P), b = k.b(x, y, P);
  return k.op === "<" ? a < b : k.op === ">" ? a > b : k.op === "≤" ? a <= b : k.op === "≥" ? a >= b : Math.abs(a - b) < 1e-9;
}, FN_TERS = { "<": ">", ">": "<", "≤": "≥", "≥": "≤", "=": "=" };
function fnCoz(metin) {
  const s = String(metin || "").trim();
  if (!s) return { bos: true };
  try {
    let L = fnBol(s.replace(/^[fghuv]\s*(\(\s*x\s*\))?\s*=/i, "y="));
    const B = { par: {}, bel: false }, ks = [], ay = (l, ne) => {
      const o = [[]];
      l.forEach((k2) => ne(k2) ? o.push([]) : o[o.length - 1].push(k2));
      return o;
    };
    const zincir = (l, y) => {
      const p = ay(l, (k2) => FN_ILISKI.includes(k2.t)), op = l.filter((k2) => FN_ILISKI.includes(k2.t)).map((k2) => k2.t), a = p.map((q) => fnAgac(q, B));
      return op.map((o, i) => ({ op: o, a: fnDer(a[i]), b: fnDer(a[i + 1]), A: a[i], B: a[i + 1] }));
    };
    const b = L.findIndex((k2) => k2.t === "{");
    let kos = "";
    if (b >= 0) {
      let q = L.slice(b);
      L = L.slice(0, b);
      kos = " " + s.slice(s.indexOf("{")).trim();
      while (q.length) {
        if (q[0].t !== "{") fnH("Koşulu en sona, süslü parantez içinde yaz: x² {x<1}.");
        const z = q.findIndex((k2) => k2.t === "}");
        if (z < 0) fnH("Süslü parantez kapanmadı.");
        ay(q.slice(1, z), (k2) => k2.t === ";" || k2.t === ",").forEach((l) => {
          const c = zincir(l);
          if (!c.length) fnH("Süslü parantezin içine koşul yaz: {x<1}.");
          ks.push(...c);
        });
        q = q.slice(z + 1);
      }
      if (B.y) fnH("Koşulda yalnız x kullanılabilir.");
    }
    if (!L.length) fnH("Önce fonksiyonu yaz: x² {x<1}.");
    const n = L.filter((k2) => FN_ILISKI.includes(k2.t)).length, R = { ks, par: null, bel: false, trig: false }, bitir = (o) => {
      Object.assign(R, o, { par: Object.keys(B.par).sort(), bel: B.bel, trig: !!B.trig });
      if (R.tur !== "f" && ks.length) fnH("Koşul yalnız y = … ile kullanılır.");
      return R;
    };
    const f = (a, op) => {
      const d = fnDer(a), g = ks.length ? (x, P) => {
        for (const k2 of ks) if (!fnUy(k2, x, 0, P)) return NaN;
        return d(x, 0, P);
      } : (x, P) => d(x, 0, P);
      return bitir({ tur: "f", op: op === "=" ? "" : op, ast: a, f: (x, P) => {
        const v = g(x, P);
        return Number.isFinite(v) && Math.abs(v) < 1e12 ? v : NaN;
      }, sik: (x, P) => ks.some((k2) => (k2.op === "<" || k2.op === ">") && Math.abs(k2.a(x, 0, P) - k2.b(x, 0, P)) < 1e-9), yaz: "y " + op + " " + fnYaz(a) + kos });
    };
    if (!n) {
      const a = fnAgac(L, B);
      if (B.y) fnH("İçinde y varsa eşitlik yaz: x² + y² = 25.");
      return f(a, "=");
    }
    if (n === 1) {
      const j = L.findIndex((k2) => FN_ILISKI.includes(k2.t)), sol = L.slice(0, j), sag = L.slice(j + 1), op = L[j].t, yal = (l) => l.length === 1 && l[0].t === "y", yv = (l) => l.some((k2) => k2.t === "y");
      if (!sol.length || !sag.length) fnH(sol.length || !sag.length ? "İfade yarım kaldı." : "İşaretin sol tarafı boş.");
      if (yal(sol) && !yv(sag)) return f(fnAgac(sag, B), op);
      if (yal(sag) && !yv(sol)) return f(fnAgac(sol, B), FN_TERS[op]);
    }
    const k = zincir(L);
    if (B.y && k.length > 1) fnH("İki eşitsizliği ayrı satırlara yaz.");
    const yaz = fnYaz(k[0].A) + k.map((q) => " " + q.op + " " + fnYaz(q.B)).join("");
    if (!B.x && !B.y) fnH("İçinde x ya da y yok.");
    if (B.y) {
      const q = k[0];
      return bitir({ tur: "i", op: q.op, F: (x, y, P) => q.a(x, y, P) - q.b(x, y, P), yaz });
    }
    return bitir({ tur: "d", op: k[0].op, k, yaz });
  } catch (e) {
    if (e && e.fn) return { hata: e.fn };
    if (e instanceof RangeError) return { hata: "İfade çok uzun." };
    throw e;
  }
}
const fnYuv = (x) => {
  const r = Math.round(x * 1e3) / 1e3;
  return Math.abs(x - r) < 2e-7 ? r : x;
};
function fnTara(f, x0, x1, esik, sik, N) {
  N = N || 520;
  const dx = (x1 - x0) / N, X = [], Y = [], kop = [], R = { par: [], kok: [], tepe: [], kut: [], uc: [], cak: false };
  for (let i = 0; i <= N; i++) {
    X.push(x0 + i * dx);
    Y.push(f(X[i]));
  }
  let p = null;
  const ekle = (x, y) => {
    if (!p) R.par.push(p = []);
    p.push([x, y]);
  }, kut = (x) => {
    x = fnYuv(x);
    if (!R.kut.some((k) => Math.abs(k - x) < dx)) R.kut.push(x);
  }, kok = (x) => {
    x = fnYuv(x);
    if (!R.kok.some((k) => Math.abs(k - x) < 1e-6 * (1 + Math.abs(x)))) R.kok.push(x);
  };
  const uc = (x, y, kap) => {
    x = fnYuv(x);
    y = fnYuv(y);
    const e = R.uc.find((u) => Math.abs(u[0] - x) < 1e-6 && Math.abs(u[1] - y) < 1e-4);
    if (!e) R.uc.push([x, y, !!kap]);
    else if (kap) e[2] = true;
  };
  const sinir = (a, b) => {
    for (let k = 0; k < 1100; k++) {
      const m = (a + b) / 2;
      if (m === a || m === b || k > 70 && Math.abs(a - b) < 1e-18) break;
      if (isNaN(f(m))) b = m;
      else a = m;
    }
    return a;
  };
  const son = (iyi, kotu) => {
    const x = sinir(iyi, kotu), s = (iyi > kotu ? 1 : -1) * 1e-7 * Math.max(1, Math.abs(x)), a = f(x + s), b = f(x + s / 100);
    if (!isNaN(a) && !isNaN(b) && Math.abs(a - b) > 0.02 || Math.abs(f(x)) > 1e5) kut(x);
    else uc(x, f(x), !isNaN(f(fnYuv(x))) && !(sik && sik(x)));
    return x;
  };
  const kopuk = (xa, ya, xb, yb) => {
    if ([0.25, 0.5, 0.75].every((t) => Math.abs(f(xa + (xb - xa) * t) - ya - (yb - ya) * t) < 0.25 * Math.abs(yb - ya))) return null;
    for (let k = 0; k < 64; k++) {
      const m = (xa + xb) / 2;
      if (m === xa || m === xb) break;
      const y = f(m);
      if (isNaN(y)) return { xa, ya, xb, yb };
      if (Math.abs(y - ya) > Math.abs(yb - y)) {
        xb = m;
        yb = y;
      } else {
        xa = m;
        ya = y;
      }
    }
    return Math.abs(yb - ya) > 1e-3 * (1 + Math.min(Math.abs(ya), Math.abs(yb))) ? { xa, ya, xb, yb } : null;
  };
  const altin = (a, b, s) => {
    const g = (Math.sqrt(5) - 1) / 2;
    let c = b - g * (b - a), d = a + g * (b - a), fc = s * f(c), fd = s * f(d);
    for (let k = 0; k < 80 && b - a > 1e-11 * (1 + Math.abs(a)); k++) {
      if (!(fc < fd)) {
        b = d;
        d = c;
        fd = fc;
        c = b - g * (b - a);
        fc = s * f(c);
      } else {
        a = c;
        c = d;
        fc = fd;
        d = a + g * (b - a);
        fd = s * f(d);
      }
    }
    const x = (a + b) / 2, r = Math.round(x * 1e3) / 1e3, y = f(x);
    return Math.abs(x - r) < 1e-5 && s * f(r) >= s * y - 1e-12 * (1 + Math.abs(y)) ? r : x;
  };
  let sifir = 0;
  for (let i = 0; i <= N; i++) {
    const y = Y[i], a = i ? Y[i - 1] : NaN;
    if (i && isNaN(a) !== isNaN(y)) {
      kop[i] = 1;
      if (isNaN(y)) {
        const x = son(X[i - 1], X[i]);
        for (let k = 4; k > 0; k--) {
          const q = x + (X[i - 1] - x) * k * k / 25;
          ekle(q, f(q));
        }
        ekle(x, f(x));
        p = null;
      } else {
        const x = son(X[i], X[i - 1]);
        ekle(x, f(x));
        for (let k = 1; k < 5; k++) {
          const q = x + (X[i] - x) * k * k / 25;
          ekle(q, f(q));
        }
        if (Math.abs(f(x)) < 1e-12) kok(x);
      }
    } else if (i && !isNaN(y) && Math.abs(y - a) > esik) {
      const q = kopuk(X[i - 1], a, X[i], y);
      if (q) {
        kop[i] = 1;
        ekle(q.xa, q.ya);
        p = null;
        ekle(q.xb, q.yb);
        if (Math.max(Math.abs(q.ya), Math.abs(q.yb)) > 1e4) kut((q.xa + q.xb) / 2);
        else {
          const v = f(fnYuv((q.xa + q.xb) / 2));
          uc(q.xa, q.ya, Math.abs(v - q.ya) < 1e-6);
          uc(q.xb, q.yb, Math.abs(v - q.yb) < 1e-6);
        }
      }
    }
    if (isNaN(y)) {
      p = null;
      sifir = 0;
      if (i && !isNaN(a) && Math.abs(f(fnYuv(X[i - 1]))) < 1e-12) kok(X[i - 1]);
      continue;
    }
    ekle(X[i], y);
    if (Math.abs(y) < 1e-13) {
      if (++sifir > 4) R.cak = true;
    } else sifir = 0;
    if (i && !kop[i] && a * y < 0) {
      let u = X[i - 1], v = X[i], fu = a;
      for (let k = 0; k < 60; k++) {
        const m2 = (u + v) / 2, fm = f(m2);
        if (fm === 0) {
          u = v = m2;
          break;
        }
        if (fu * fm < 0) v = m2;
        else {
          u = m2;
          fu = fm;
        }
      }
      const m = (u + v) / 2;
      if (Math.abs(f(fnYuv(m))) < 1e-6 * (1 + Math.abs(a) + Math.abs(y))) kok(m);
    } else if (y === 0 && !R.cak) kok(X[i]);
  }
  let yon = 0, bas = 0;
  for (let i = 1; i <= N; i++) {
    if (kop[i] || isNaN(Y[i]) || isNaN(Y[i - 1])) {
      yon = 0;
      continue;
    }
    const d = Y[i] - Y[i - 1];
    if (Math.abs(d) < 1e-13 * (1 + Math.abs(Y[i]))) continue;
    const s = d > 0 ? 1 : -1;
    if (yon && s !== yon && i - bas <= 4) {
      const x = altin(X[bas - 1], X[i], yon), y = f(x);
      if (isNaN(y) || Math.abs(y) > 1e5) kut(x);
      else {
        R.tepe.push([fnYuv(x), fnYuv(y), yon]);
        if (Math.abs(y) < 1e-9 * (1 + Math.abs(Y[i]) + Math.abs(Y[bas - 1]))) kok(x);
      }
      const l = R.par.find((q) => q[0][0] <= x && q[q.length - 1][0] >= x);
      if (l && !isNaN(y)) {
        const j = l.findIndex((q) => q[0] > x);
        if (j > 0) l.splice(j, 0, [x, y]);
      }
    }
    yon = s;
    bas = i;
  }
  if (x1 - x0 < 260) for (let k = Math.ceil(x0 * 2); k <= x1 * 2; k++) {
    const x = k / 2;
    if (!isNaN(f(x))) continue;
    const a = f(x - 1e-6), b = f(x + 1e-6);
    if (Math.abs(a - b) < 1e-3) uc(x, Math.round((a + b) / 2 * 1e4) / 1e4, false);
  }
  if (R.cak) R.kok = [];
  R.kok.sort((a, b) => a - b);
  R.kut.sort((a, b) => a - b);
  R.uc = R.uc.filter((u) => u[0] > x0 + 1e-9 && u[0] < x1 - 1e-9);
  return R;
}
function fnInt(f, a, b) {
  if (a === b) return 0;
  const N = 400, h = (b - a) / N;
  let s = f(a) + f(b);
  for (let i = 1; i < N; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return s * h / 3;
}
function fnCozum(k, P, x0, x1) {
  const A = Math.min(-60, x0), B = Math.max(60, x1), q = (o) => {
    const v = o.a(o.x, 0, P) - o.b(o.x, 0, P);
    return v;
  }, F = k.map((o) => (x) => {
    const v = o.a(x, 0, P) - o.b(x, 0, P);
    return Number.isFinite(v) && Math.abs(v) < 1e12 ? v : NaN;
  }), uy = (x) => k.every((o, i) => {
    const v = F[i](x);
    return o.op === "<" ? v < 0 : o.op === ">" ? v > 0 : o.op === "≤" ? v <= 0 : o.op === "≥" ? v >= 0 : Math.abs(v) < 1e-9;
  });
  const S = [], K = {};
  F.forEach((f) => {
    const T2 = fnTara(f, A, B, 0.5, null, 2400);
    T2.kok.forEach((x) => {
      S.push(x);
      K[x] = 1;
    });
    T2.kut.concat(T2.uc.map((u) => u[0])).forEach((x) => S.push(x));
  });
  S.sort((a, b) => a - b);
  const D = S.filter((x, i) => !i || x - S[i - 1] > 1e-7);
  if (k.length === 1 && k[0].op === "=") return { nok: D.filter((x) => K[x]), ar: [], genis: D.length <= 12 };
  const kap = (x) => k.every((o, i) => {
    const v = F[i](x);
    return Math.abs(v) < 1e-7 ? /[≤≥=]/.test(o.op) : o.op === "<" || o.op === "≤" ? v < 0 : v > 0;
  }), ar = [], nok = [], T = [A].concat(D, [B]);
  for (let i = 0; i + 1 < T.length; i++) {
    if (T[i + 1] - T[i] < 1e-7) continue;
    if (!uy((T[i] + T[i + 1]) / 2)) continue;
    const s = ar[ar.length - 1], a = i ? T[i] : -Infinity, b = i + 2 < T.length ? T[i + 1] : Infinity;
    if (s && s[1] === a && kap(a)) {
      s[1] = b;
      s[3] = b < Infinity && kap(b);
    } else ar.push([a, b, a > -Infinity && kap(a), b < Infinity && kap(b)]);
  }
  D.forEach((x) => {
    if (kap(x) && !ar.some((r) => x >= r[0] && x <= r[1])) nok.push(x);
  });
  return { ar, nok, genis: D.length <= 12 };
}
function fnKonik(F) {
  const G = F(0, 0), a1 = F(1, 0), a2 = F(-1, 0), c1 = F(0, 1), c2 = F(0, -1), A = (a1 + a2) / 2 - G, D = (a1 - a2) / 2, C = (c1 + c2) / 2 - G, E = (c1 - c2) / 2, B = F(1, 1) - A - C - D - E - G, h = (x, y) => A * x * x + B * x * y + C * y * y + D * x + E * y + G;
  if (![A, B, C, D, E, G].every(Number.isFinite)) return null;
  if ([[2.3, -1.7], [-3.1, 2.9], [5.7, 4.1]].some(([x, y]) => !(Math.abs(F(x, y) - h(x, y)) < 1e-7 * (1 + Math.abs(h(x, y)))))) return null;
  const sf = (v) => Math.abs(v) < 1e-9;
  return { A: sf(A) ? 0 : A, B: sf(B) ? 0 : B, C: sf(C) ? 0 : C, D: sf(D) ? 0 : D, E: sf(E) ? 0 : E, G: sf(G) ? 0 : G };
}
function fnAyni(f, h) {
  let n = 0;
  for (let x = -8.03; x < 8; x += 0.37) {
    const a = f(x), b = h(x);
    if (isNaN(a) !== isNaN(b)) return false;
    if (isNaN(a)) continue;
    if (Math.abs(a - b) > 1e-4 * (1 + Math.abs(b))) return false;
    n++;
  }
  return n > 8;
}
const fnTamMi = (x) => Math.abs(x - Math.round(x * 100) / 100) < 1e-6;
function fnSay(x, pi) {
  if (Math.abs(x) < 5e-10) return "0";
  if (pi) {
    const k = x / Math.PI * 12, r = Math.round(k);
    if (r && Math.abs(k - r) < 1e-5) {
      let a = Math.abs(r), b = 12, m = a, n = b;
      while (n) [m, n] = [n, m % n];
      a /= m;
      b /= m;
      return (r < 0 ? "−" : "") + (a > 1 ? a : "") + "π" + (b > 1 ? "/" + b : "");
    }
  }
  const d = Math.abs(x) >= 1e3 ? 0 : Math.abs(x) < 0.01 ? 4 : 2;
  return nf(x, d).replace("-", "−");
}
const fnNok = (x, y, pi) => {
  const a = fnSay(x, pi), b = fnSay(y);
  return "(" + a + (/,/.test(a + b) ? "; " : ", ") + b + ")";
}, fnYak = (x) => (fnTamMi(x) ? "" : "≈ ") + fnSay(x);
const fnKesir = (x) => {
  if (!fnTamMi(x)) {
    for (let d = 3; d <= 12; d++) if (Math.abs(x * d - Math.round(x * d)) < 1e-6 * d) return fnSay(x) + " = " + (x < 0 ? "−" : "") + Math.abs(Math.round(x * d)) + "/" + d;
  }
  return fnYak(x);
};
const fnDogru = (m, n) => {
  const a = fnSay(m), b = fnSay(Math.abs(n));
  return "y = " + (a === "0" ? (n < -5e-3 ? "−" : "") + b : (a === "1" ? "" : a === "−1" ? "−" : a) + "x" + (b === "0" ? "" : (n < 0 ? " − " : " + ") + b));
};
const fnD = (o) => Object.assign({ f: [""], p: {}, m: [0, 0], o: 62, ar: "gez", s: 0, x: 1, u: [0, 1], iki: 0, oz: 1, pi: null, hd: "" }, o);
const FN_HAZIR = {
  tepe: fnD({ f: ["a(x-r)²+k"], p: { a: 1, r: 2, k: -3 } }),
  sinus: fnD({ f: ["a sin(b x)", "sin(x)"], p: { a: 2, b: 2 } }),
  mutlak: fnD({ f: ["|x-2|-1", "||x|-3|"] }),
  parca: fnD({ f: ["x² {x<1}", "4-x {x≥1}"] }),
  rasyonel: fnD({ f: ["1/(x-2)+1"] }),
  ustel: fnD({ f: ["2^x", "log_2(x)", "x"] }),
  cember: fnD({ f: ["x²+y²=25", "y=x+1"] }),
  esit: fnD({ f: ["y≤4-x²", "y≥x-2"] }),
  isaret: fnD({ f: ["x²-x-6", "x²-x-6<0"] })
};
const FN_KES = "Başlangıç düzenini aç, kesikli grafiğin denklemini yaz.", fnG = (hd, ip, w, o) => ({ q: FN_KES, ip, w, el: 1, kur: fnD(Object.assign({ hd }, o)), ok: (g) => g.ayni(hd) });
defSim({
  id: "fonk",
  aspect: () => window.innerWidth < 700 ? 0.94 : 0.7,
  lead: "Fonksiyonunu yaz, grafiği anında çizilsin. Çarpma işaretine gerek yok: 2x, x², √(x+3), |x−1|, 0,5sin(x).",
  tries: ["a·sin(b·x) yaz ve kaydırıcıları oynat: a neyi, b neyi değiştiriyor?", "x² + y² = 25 ile y = x + 1 yaz: kaç noktada kesişiyorlar?", "1/x yaz ve x = 0'a yaklaş: ne oluyor?", "x² {x<1} ile 4−x {x≥1} yaz: iki parçalı fonksiyonun x = 1'de limiti var mı?"],
  note: "<b>f(x) + k</b> grafiği k birim yukarı, <b>f(x − r)</b> r birim sağa kaydırır; <b>−f(x)</b> x eksenine, <b>f(−x)</b> y eksenine göre yansıtır. Grafiğin x eksenini kestiği yerler <b>f(x) = 0</b> denkleminin, iki grafiğin kesiştiği noktalar <b>f(x) = g(x)</b> denkleminin çözümleridir. Açılar radyandır.",
  gorev: [
    fnG("2x+1", "Doğru y eksenini nerede kesiyor? x 1 artınca y kaç artıyor?", "y = mx + n doğrusunda n, y eksenini kestiği yerdir; m eğimdir, yani x 1 artınca y'nin değişimi. Burada n = 1, m = 2: y = 2x + 1."),
    fnG("x²-4", "x² parabolü kaç birim aşağı inmiş?", "f(x) − 4, grafiği 4 birim aşağı kaydırır: y = x² − 4. Kökleri x² = 4'ten −2 ve 2'dir."),
    fnG("-(x-2)²+3", "Tepe noktası (2, 3), kolları aşağı bakıyor.", "Tepe noktası (r, k) olan parabol y = a(x − r)² + k biçimindedir. Burada r = 2, k = 3; kollar aşağı baktığı için a = −1."),
    fnG("|x-1|-2", "V'nin köşesi (1, −2) noktasında. |x|'i sağa ve aşağı kaydır.", "y = |x| grafiğinin köşesi (0, 0)'dadır. |x − 1| onu 1 birim sağa, −2 ise 2 birim aşağı kaydırır."),
    fnG("√(x+3)", "Grafik x = −3'te başlıyor: karekökün içi orada 0 olmalı.", "Karekökün içi negatif olamaz: x + 3 ≥ 0, yani x ≥ −3. Bu, fonksiyonun tanım kümesidir."),
    fnG("2^x", "(0, 1), (1, 2) ve (2, 4) noktalarından geçiyor: x 1 artınca y kaç katına çıkıyor?", "Üstel fonksiyonda x 1 artınca değer hep aynı katına çıkar, burada 2 katına. y = 2^x hiçbir zaman 0 olmaz; x ekseni yatay asimptottur."),
    fnG("2sin(x)", "Tepeler 2'ye çıkıyor. sin x en çok kaç olabilir?", "sin x, −1 ile 1 arasında değişir; 2 ile çarpınca −2 ile 2 arasında olur. Periyot 2π olarak kalır.", { pi: 1 }),
    { q: "x² = x + 2 denklemini grafikle çöz: iki yanı ayrı satırlara yaz, kesişimlere bak.", ip: "İlk satıra x², ikinci satıra x + 2 yaz.", w: "Kesişim noktalarında iki fonksiyonun değeri eşittir; x'leri denklemin çözümüdür: x = −1 ve x = 2. Çarpanlara ayırınca da (x − 2)(x + 1) = 0 çıkar.", el: 1, kur: fnD({ f: ["", ""] }), ok: (g) => g.ayni("x²") && g.ayni("x+2") },
    { q: "y = x² − 2x parabolünün eğimi 4 olan teğetini bul.", ip: "“Teğet” aracını seç, noktayı eğri boyunca sürükle.", w: "Teğetin eğimi türevdir: f′(x) = 2x − 2. 2x − 2 = 4'ten x = 3 bulunur; tepe noktasında (x = 1) eğim 0'dır.", el: 1, kur: fnD({ f: ["x²-2x"], ar: "teg", x: 0 }), ok: (g) => g.D.ar === "teg" && g.ayni("x²-2x") && Math.abs(g.eg - 4) < 0.05 },
    { q: "y = 4 − x² ile x ekseni arasında kalan bölgenin tamamını tara: alanı kaç?", ip: "“Alan” aracında a ve b uçlarını grafiğin x eksenini kestiği yerlere sürükle.", w: "Sınırlar fonksiyonun kökleridir: −2 ve 2. ∫(4 − x²)dx = [4x − x³/3], −2'den 2'ye 32/3 ≈ 10,67 birimkare eder.", el: 1, kur: fnD({ f: ["4-x²"], ar: "alan", u: [0, 1] }), ok: (g) => g.D.ar === "alan" && g.ayni("4-x²") && Math.abs(Math.min(...g.D.u) + 2) < 0.06 && Math.abs(Math.max(...g.D.u) - 2) < 0.06 }
  ],
  init(S) {
    let D = fnD({}), F = [], H = null, hdF = null, kirli = 1, oku = 1, sonTam = 0, ic = false, tut = null, bek = 0, hataBek = 0, koyu = null, odak = 0, sonYaz = 0, imza = "", yaz1 = null;
    const say = (v, a, b, y) => kurSay(v, a, b, y, 1e4);
    const metin = (s) => String(s == null ? "" : s).replace(/[\u0000-\u001f]/g, "").slice(0, FN_BOY), temiz = (d) => {
      d = d || {};
      const u = Array.isArray(d.u) ? d.u : [], m = Array.isArray(d.m) ? d.m : [], p = {};
      FN_KAT.split("").forEach((k) => {
        const v = d.p && Object.prototype.hasOwnProperty.call(d.p, k) ? Number(d.p[k]) : NaN;
        if (Number.isFinite(v)) p[k] = Math.round(clamp(v, -10, 10) * 10) / 10;
      });
      const f = (Array.isArray(d.f) ? d.f : []).slice(0, FN_ENCOK).map(metin);
      if (!f.length) f.push("");
      return { f, p, m: [say(m[0], -1e3, 1e3, 0), say(m[1], -1e3, 1e3, 0)], o: say(d.o, 8, 600, 62), ar: ["gez", "nok", "teg", "alan"].includes(d.ar) ? d.ar : "gez", s: clamp(Math.round(Number(d.s) || 0), 0, f.length - 1), x: say(d.x, -1e3, 1e3, 1), u: [say(u[0], -1e3, 1e3, 0), say(u[1], -1e3, 1e3, 1)], iki: d.iki ? 1 : 0, oz: d.oz === 0 || d.oz === false ? 0 : 1, pi: d.pi == null ? null : d.pi ? 1 : 0, hd: metin(d.hd) };
    };
    const al = () => {
      const q = JSON.parse(JSON.stringify(D));
      delete q.o;
      delete q.m;
      return q;
    }, renk = (i) => FN_RENK[S.c.dark ? 1 : 0][i], piMi = () => {
      if (D.pi != null) return !!D.pi;
      const l = F.filter((r) => r.tur);
      return !!l.length && l.every((r) => r.trig);
    };
    const bos = (i) => fnCoz(D.f[i]), degisti = () => {
      kirli = 1;
      oku = 1;
    }, etkin = () => F[D.s] && F[D.s].tur === "f" ? D.s : -1;
    const harfler = () => {
      const k = {};
      F.forEach((r) => (r.par || []).forEach((h) => {
        k[h] = 1;
      }));
      return Object.keys(k).sort();
    };
    const ver = (d, uzak) => {
      const y = temiz(d);
      if (d && d.o == null) {
        y.o = D.o;
        y.m = D.m;
      }
      const g = document.activeElement;
      if (uzak && yaz1 && g === yaz1 && Date.now() - sonYaz < 1500 && y.f[odak] != null) y.f[odak] = D.f[odak];
      D = y;
      clearTimeout(hataBek);
      F = D.f.map(fnCoz);
      hdF = D.hd ? fnCoz(D.hd) : null;
      harfler().forEach((h) => {
        if (D.p[h] == null) D.p[h] = 1;
      });
      if (K.arac !== D.ar) {
        ic = true;
        K.sec(D.ar);
        ic = false;
      }
      S.set_oz(!!D.oz);
      S.set_pi(piMi());
      S.set_yk(Math.log2(D.o / 62));
      satirlar();
      panel();
      degisti();
    };
    const M = kurSvg, K = kurTez(S, {
      araclar: [["gez", "Gez", M('<path d="M16 3.500v17M7.500 12h17M13.500 6 16 3.500 18.500 6M13.500 18l2.500 2.500 2.500-2.500M10 9.500 7.500 12l2.500 2.500M22 9.500l2.500 2.500-2.500 2.500"/>')], ["nok", "Nokta", M('<path d="M5 20C9 6 14 5 17 11s6 6 10-6"/><circle cx="17" cy="11" r="2.800" fill="currentColor"/>')], ["teg", "Teğet", M('<path d="M5 20C8 8 17 4 27 9"/><path d="M5 13.500 25 3.500"/><circle cx="14.200" cy="8.900" r="2.300" fill="currentColor"/>')], ["alan", "Alan", M('<path d="M4 20h24M7 20V13c4-7 9-8 18-2v9"/><path d="M11 20v-9M15.500 20V8.500M20 20V9.500"/>')]],
      ilk: "gez",
      al,
      ver,
      bos: () => fnD({}),
      hazir: [["Tepe noktası", FN_HAZIR.tepe], ["Sinüs", FN_HAZIR.sinus], ["Mutlak değer", FN_HAZIR.mutlak], ["Parçalı fonksiyon", FN_HAZIR.parca], ["Rasyonel", FN_HAZIR.rasyonel], ["Üstel ve logaritma", FN_HAZIR.ustel], ["Çember ve doğru", FN_HAZIR.cember], ["Eşitsizlik bölgesi", FN_HAZIR.esit], ["İşaret incelemesi", FN_HAZIR.isaret]],
      secildi: (a) => {
        D.ar = a;
        if (a !== "gez" && etkin() < 0) {
          const i = F.findIndex((r) => r.tur === "f");
          if (i >= 0) {
            D.s = i;
            durum();
          }
        }
        imza = "";
        panel();
        oku = 1;
        if (!ic) K.kayit();
      }
    });
    const arac = $("#sim-arac"), kutu = document.createElement("div");
    kutu.className = "fn-k";
    arac.insertBefore(kutu, arac.firstChild);
    const TUS = [["x", "x"], ["x²", "²"], ["xⁿ", "^"], ["√", "√()", 1], ["|x|", "||", 1], ["( )", "()", 1], ["π", "π"], ["sin", "sin()", 1], ["cos", "cos()", 1], ["tan", "tan()", 1], ["log", "log()", 1], ["ln", "ln()", 1], ["e", "e"], ["=", "="], ["≤", "≤"], ["≥", "≥"], ["{x<}", "{x<}", 1]];
    kutu.innerHTML = '<div class="fn-l"></div><button type="button" class="btn sm fn-e">Fonksiyon ekle</button><div class="fn-t" role="group" aria-label="Matematik tuşları">'.concat(TUS.map(([ad], i) => '<button type="button" data-t="'.concat(i, '">').concat(esc(ad), "</button>")).join(""), "</div>");
    const liste = kutu.querySelector(".fn-l"), tuslar = kutu.querySelector(".fn-t"), girdi = (i) => liste.querySelector('[data-i="'.concat(i, '"] input'));
    const satirlar = () => {
      if (liste.children.length !== D.f.length) liste.innerHTML = D.f.map((s, i) => '<div class="fn-s" data-i="'.concat(i, '"><button type="button" class="fn-c" aria-label="').concat(FN_AD[i], ' grafiğini seç">').concat(FN_AD[i], '</button><input type="text" class="fn-g" maxlength="').concat(FN_BOY, '" placeholder="').concat(["x² − 4", "2x + 1", "|x − 1|", "sin x", "√x"][i], '" aria-label="').concat(FN_AD[i], ' fonksiyonu" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button type="button" class="fn-x" aria-label="').concat(FN_AD[i], ' satırını sil">').concat(I.close, '</button><p class="fn-h" hidden></p></div>')).join("");
      D.f.forEach((s, i) => {
        const g = girdi(i);
        if (g.value !== s) g.value = s;
      });
      durum();
    };
    const durum = () => {
      D.f.forEach((s, i) => {
        const e = liste.children[i], r = F[i] || {}, on = i === D.s && D.f.length > 1, p = e.querySelector(".fn-h"), t = r.hata || (r.bel ? "Okunan: " + r.yaz : "");
        e.style.setProperty("--r", renk(i));
        e.classList.toggle("on", on);
        e.classList.toggle("yan", !!r.hata);
        e.querySelector(".fn-c").setAttribute("aria-pressed", String(on));
        if (p.textContent !== t) p.textContent = t;
        p.hidden = !t;
        girdi(i).setAttribute("aria-invalid", String(!!r.hata));
      });
      kutu.querySelector(".fn-e").hidden = D.f.length >= FN_ENCOK;
    };
    const oku1 = (i) => {
      const r = fnCoz(D.f[i]), koy = () => {
        F[i] = r;
        harfler().forEach((h) => {
          if (D.p[h] == null) D.p[h] = 1;
        });
        if (D.pi == null) S.set_pi(piMi());
        durum();
        panel();
        degisti();
      };
      clearTimeout(hataBek);
      if (r.hata) hataBek = setTimeout(() => {
        if (LAB.S === S) koy();
      }, 700);
      else koy();
    };
    const sonra = (ms) => {
      K.gecici();
      clearTimeout(bek);
      bek = setTimeout(() => {
        if (LAB.S === S) K.kayit();
      }, ms || 350);
    };
    const sec = (i) => {
      if (D.s === i) return;
      D.s = i;
      durum();
      imza = "";
      panel();
      oku = 1;
    };
    liste.addEventListener("focusin", (e) => {
      const s = e.target.closest(".fn-s");
      if (s && e.target.tagName === "INPUT") {
        odak = +s.dataset.i;
        yaz1 = e.target;
        sec(odak);
      }
    });
    liste.addEventListener("input", (e) => {
      const i = +e.target.closest(".fn-s").dataset.i;
      D.f[i] = metin(e.target.value);
      sonYaz = Date.now();
      oku1(i);
      sonra(500);
    });
    liste.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.target.tagName !== "INPUT") return;
      e.preventDefault();
      const i = +e.target.closest(".fn-s").dataset.i;
      if (window.matchMedia("(pointer:coarse)").matches || !D.f[i].trim()) return e.target.blur();
      if (i + 1 >= D.f.length) ekle();
      else girdi(i + 1).focus();
    });
    const ekle = () => {
      if (D.f.length >= FN_ENCOK) return;
      D.f.push("");
      F.push(bos(D.f.length - 1));
      satirlar();
      sec(D.f.length - 1);
      girdi(D.f.length - 1).focus({ preventScroll: true });
    };
    const sil = (i) => {
      if (D.f.length > 1) {
        D.f.splice(i, 1);
        F.splice(i, 1);
        D.s = clamp(D.s > i ? D.s - 1 : D.s, 0, D.f.length - 1);
        odak = Math.min(odak, D.f.length - 1);
      } else {
        D.f[0] = "";
        F[0] = { bos: true };
      }
      satirlar();
      imza = "";
      panel();
      degisti();
      K.kayit();
    };
    const bas = ([, t, geri]) => {
      const i = Math.min(odak, D.f.length - 1), g = girdi(i), a = g.selectionStart == null ? g.value.length : g.selectionStart, b = g.selectionEnd == null ? a : g.selectionEnd, orta = g.value.slice(a, b), y = geri && orta ? t.slice(0, -geri) + orta + t.slice(-geri) : t, yeni = g.value.slice(0, a) + y + g.value.slice(b);
      if (yeni.length > FN_BOY) return;
      g.value = yeni;
      const c = a + y.length - (geri && !orta ? geri : 0);
      g.setSelectionRange(c, c);
      if (document.activeElement !== g && !window.matchMedia("(pointer:coarse)").matches) g.focus({ preventScroll: true });
      D.f[i] = yeni;
      sonYaz = Date.now();
      oku1(i);
      sonra(500);
    };
    kutu.addEventListener("pointerdown", (e) => {
      if (e.target.closest("[data-t]") && e.pointerType === "mouse") e.preventDefault();
    });
    kutu.addEventListener("mousedown", (e) => {
      if (e.target.closest("[data-t]")) e.preventDefault();
    });
    kutu.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      e.stopPropagation();
      if (b.dataset.t) return bas(TUS[b.dataset.t]);
      if (b.classList.contains("fn-e")) return ekle();
      const i = +b.closest(".fn-s").dataset.i;
      if (b.classList.contains("fn-x")) return sil(i);
      sec(i);
      K.kayit();
    });
    const solar = () => tuslar.classList.toggle("dvm", tuslar.scrollLeft + tuslar.clientWidth < tuslar.scrollWidth - 6);
    tuslar.onscroll = solar;
    setTimeout(solar, 60);
    S.slider("yk", "Yakınlık", -2.95, 3.25, 0.05, 0, (x) => "×" + nf(Math.pow(2, x), 1));
    S.toggle("oz", "Kökleri, tepeleri ve kesişimleri göster", true);
    S.toggle("pi", "x eksenini π ile böl", false);
    S.button("Görünümü ortala", () => {
      D.m = [0, 0];
      D.o = 62;
      S.set_yk(0);
      degisti();
    });
    const ikiMi = () => D.ar === "alan" && F.filter((r) => r.tur === "f").length > 1 && etkin() >= 0, obur = () => {
      const n = F.length;
      for (let k = 1; k < n; k++) {
        const j = (D.s + k) % n;
        if (F[j].tur === "f") return j;
      }
      return -1;
    };
    const panel = () => {
      const h = harfler(), z = h.join("") + "|" + (ikiMi() ? obur() + "/" + D.s : "");
      if (z !== imza) {
        imza = z;
        K.panel(z === "|" ? null : () => {
          h.forEach((k) => S.slider("p_" + k, k, -10, 10, 0.1, D.p[k], (x) => nf(x, 1).replace("-", "−")));
          if (ikiMi()) S.choice("p_iki", "Alan neyin arasında?", [[0, FN_AD[D.s] + " ile x ekseni"], [1, FN_AD[D.s] + " ile " + FN_AD[obur()]]], D.iki);
        });
      } else h.forEach((k) => {
        if (S.vals["p_" + k] !== D.p[k]) S["set_p_" + k](D.p[k]);
      });
      if (ikiMi() && S.vals.p_iki !== D.iki) S.set_p_iki(D.iki);
    };
    S.changed = (id) => {
      const v = S.vals;
      if (id === "yk") {
        D.o = clamp(62 * Math.pow(2, v.yk), 8, 600);
        return degisti();
      }
      if (id === "oz") {
        D.oz = v.oz ? 1 : 0;
        degisti();
        return K.kayit();
      }
      if (id === "pi") {
        D.pi = v.pi ? 1 : 0;
        degisti();
        return K.kayit();
      }
      if (id === "p_iki") D.iki = v.p_iki;
      else if (id[0] === "p") D.p[id[2]] = v[id];
      degisti();
      sonra();
    };
    const X = (x) => 500 + (x - D.m[0]) * D.o, Y = (y) => S.H / 2 - (y - D.m[1]) * D.o, iX = (x) => (x - 500) / D.o + D.m[0], iY = (y) => (S.H / 2 - y) / D.o + D.m[1];
    const izohips = (r) => {
      const A = 10, nx = 100, ny = Math.ceil(S.H / A), V = [], C = [], B = [], ic2 = r.op === "<" || r.op === "≤" ? (v) => v < 0 : r.op === "=" ? () => false : (v) => v > 0, fx = (x, y) => {
        const v = r.F(iX(x), iY(y), D.p);
        return Number.isFinite(v) ? v : NaN;
      };
      for (let j = 0; j <= ny; j++) {
        const s = [];
        for (let i = 0; i <= nx; i++) s.push(fx(i * A + 1e-4, j * A + 1e-4));
        V.push(s);
      }
      const gec = (x1, y1, a, x2, y2, b) => {
        let t = a / (a - b), u = 0, v = 1, fa = a, fb = b;
        for (let k = 0; k < 3; k++) {
          const m2 = fx(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
          if (isNaN(m2)) break;
          if (fa * m2 <= 0) {
            v = t;
            fb = m2;
          } else {
            u = t;
            fa = m2;
          }
          if (fa === fb) break;
          t = u + (v - u) * fa / (fa - fb);
        }
        const m = fx(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
        return Math.abs(m) <= Math.max(Math.abs(a), Math.abs(b)) ? [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t] : null;
      };
      for (let j = 0; j < ny; j++) {
        let dolu = -1;
        for (let i = 0; i <= nx; i++) {
          const k = i < nx ? [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]] : null, tam = k && k.every(ic2);
          if (tam) {
            if (dolu < 0) dolu = i;
            continue;
          }
          if (dolu >= 0) {
            B.push([[dolu * A, j * A], [i * A, j * A], [i * A, j * A + A], [dolu * A, j * A + A]]);
            dolu = -1;
          }
          if (!k || k.some(isNaN)) continue;
          const P4 = [[i * A, j * A], [i * A + A, j * A], [i * A + A, j * A + A], [i * A, j * A + A]], g = [], pol = [];
          for (let e = 0; e < 4; e++) {
            const n = (e + 1) % 4;
            if (ic2(k[e])) pol.push(P4[e]);
            if (k[e] * k[n] < 0 || k[e] === 0 !== (k[n] === 0) && k[e] * k[n] === 0 && k[e] === 0) {
              const c = k[e] === 0 ? P4[e] : gec(...P4[e], k[e], ...P4[n], k[n]);
              if (c) {
                g.push(c);
                pol.push(c);
              }
            }
          }
          if (g.length === 2) C.push(g);
          else if (g.length === 4) {
            const m = fx(i * A + 5, j * A + 5) * k[0] > 0;
            C.push(m ? [g[0], g[1]] : [g[0], g[3]], m ? [g[2], g[3]] : [g[1], g[2]]);
          }
          if (pol.length > 2) B.push(pol);
        }
      }
      return { C, B };
    };
    const hesap = () => {
      const x0 = iX(0), x1 = iX(1e3), es = 14 / D.o, tamHesap = !tut || S.t - sonTam > 0.16;
      H = { T: [], kes: tamHesap || !H ? [] : H.kes, x0, x1 };
      F.forEach((r, i) => {
        const f = r.tur === "f" ? (x) => r.f(x, D.p) : null;
        H.T.push(f ? Object.assign(fnTara(f, x0, x1, es, r.sik && ((x) => r.sik(x, D.p))), { f }) : r.tur === "i" ? izohips(r) : r.tur === "d" ? fnCozum(r.k, D.p, x0, x1) : null);
      });
      if (hdF && hdF.tur === "f") H.hd = fnTara((x) => hdF.f(x, D.p), x0, x1, es);
      if (!tamHesap) {
        kirli = 2;
        return;
      }
      sonTam = S.t;
      kirli = 0;
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
        const a = F[i], b = F[j];
        if (!a.tur || !b.tur || a.tur === "d" || b.tur === "d" || a.tur === "i" && b.tur === "i") continue;
        const f = a.tur === "f" ? a : b, g = f === a ? b : a, h = g.tur === "f" ? (x) => f.f(x, D.p) - g.f(x, D.p) : (x) => {
          const y = f.f(x, D.p), v = g.F(x, y, D.p);
          return Number.isFinite(v) && Math.abs(v) < 1e12 ? v : NaN;
        }, T = fnTara(h, x0, x1, Infinity);
        H.kes.push({ i, j, cak: T.cak, n: T.cak ? [] : T.kok.map((x) => [x, fnYuv(f.f(x, D.p))]).filter((q) => !isNaN(q[1])) });
      }
    };
    const egim = (f, x) => {
      const h = 1e-5 * Math.max(1, Math.abs(x)), y = f(x), a = (y - f(x - h)) / h, b = (f(x + h) - y) / h;
      return isNaN(y) || isNaN(a) || isNaN(b) || Math.abs(a - b) > 0.01 * (1 + Math.abs(a)) ? NaN : Math.abs((a + b) / 2 - Math.round((a + b) * 500) / 1e3) < 2e-6 ? Math.round((a + b) * 500) / 1e3 : (a + b) / 2;
    };
    const alanF = () => {
      const i = etkin();
      if (i < 0) return null;
      const a = F[i], j = D.iki ? obur() : -1, b = j >= 0 ? F[j] : null;
      return { i, j, a: (x) => a.f(x, D.p), b: b ? (x) => b.f(x, D.p) : () => 0, h: b ? (x) => a.f(x, D.p) - b.f(x, D.p) : (x) => a.f(x, D.p) };
    };
    const alanHesap = (q) => {
      const a = Math.min(...D.u), b = Math.max(...D.u), yon = D.u[0] <= D.u[1] ? 1 : -1;
      if (a === b) return { I: 0, A: 0, l: [] };
      const T = fnTara(q.h, a, b, 0.5, null, 260);
      if (T.kut.length || [a, b, (a + b) / 2].some((x) => isNaN(q.h(x)))) return { yok: T.kut.length ? T.kut[0] : null };
      const n = [a].concat(T.kok.filter((x) => x > a + 1e-9 && x < b - 1e-9), [b]), l = [];
      for (let i = 0; i + 1 < n.length; i++) l.push([n[i], n[i + 1], fnInt(q.h, n[i], n[i + 1])]);
      const I2 = l.reduce((s, k) => s + k[2], 0);
      return isNaN(I2) ? { yok: null } : { I: I2 * yon, A: l.reduce((s, k) => s + Math.abs(k[2]), 0), l };
    };
    const otur = (x) => {
      const l = [];
      if (H) {
        H.T.forEach((t, i) => {
          if (F[i].tur === "f") l.push(...t.kok, ...t.tepe.map((q) => q[0]));
        });
        H.kes.forEach((k) => l.push(...k.n.map((q) => q[0])));
      }
      l.push(0);
      const y = l.filter((q) => Math.abs(q - x) * D.o < 11).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
      if (y != null) return y;
      if (piMi()) {
        const r = Math.round(x / Math.PI * 12) * Math.PI / 12;
        if (Math.abs(r - x) * D.o < 9) return r;
      }
      const s = D.o > 300 ? 0.01 : D.o > 25 ? 0.1 : 0.5;
      return Math.round(Math.round(x / s) * s * 1e4) / 1e4;
    };
    D = temiz(FN_HAZIR.tepe);
    F = D.f.map(fnCoz);
    satirlar();
    K.basla();
    panel();
    const yol = (p) => {
      const g = S.g;
      g.beginPath();
      p.forEach((q) => {
        let on = false;
        q.forEach((k) => {
          const y = clamp(Y(k[1]), -3 * S.H, 4 * S.H);
          if (on) g.lineTo(X(k[0]), y);
          else {
            g.moveTo(X(k[0]), y);
            on = true;
          }
        });
      });
    };
    const ciz = () => {
      const g = S.g, c = S.c, W = 1e3, Hh = S.H, pi = piMi(), et = [];
      let ad = 1;
      const en = 74 * S.ts;
      for (const k of [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50]) if (k * D.o >= en) {
        ad = k;
        break;
      }
      let px = Math.PI / 2;
      if (pi) {
        for (const k of [1 / 12, 1 / 6, 1 / 4, 1 / 2, 1, 2, 4, 8]) if (k * Math.PI * D.o >= en) {
          px = k * Math.PI;
          break;
        }
      }
      S.axes([0, 0, W, Hh], [iX(0), iX(W)], [iY(Hh), iY(0)], { gx: pi ? px : ad, gy: ad });
      const say1 = (v, x) => x && pi ? fnSay(v, true) : nf(v, 2).replace("-", "−");
      const ax = clamp(X(0), 0, W), ay = clamp(Y(0), 0, Hh), sx = pi ? px : ad;
      for (let v = Math.ceil(iX(0) / sx) * sx; v <= iX(W); v += sx) if (Math.abs(v) > sx / 2 && X(v) > 24 && X(v) < W - 24) S.text(say1(v, true), X(v), ay > Hh - 40 ? Hh - 14 : ay + 8, { size: 18, color: c.ink2, align: "center", base: ay > Hh - 40 ? "alphabetic" : "top" });
      for (let v = Math.ceil(iY(Hh) / ad) * ad; v <= iY(0); v += ad) if (Math.abs(v) > ad / 2 && Y(v) > 18 && Y(v) < Hh - 18) S.text(say1(v), ax < 60 ? ax + 8 : ax - 9, Y(v), { size: 18, color: c.ink2, align: ax < 60 ? "left" : "right", base: "middle" });
      S.text("x", W - 10, clamp(ay - 12, 26, Hh - 8), { size: 21, color: c.ink2, align: "right", weight: 900 });
      S.text("y", clamp(ax + 12, 8, W - 30), 24, { size: 21, color: c.ink2, weight: 900 });
      if (H.hd) {
        g.save();
        g.strokeStyle = c.ink;
        g.globalAlpha = 0.55;
        g.lineWidth = 9;
        g.lineCap = "round";
        g.setLineDash([4, 17]);
        yol(H.hd.par);
        g.stroke();
        g.restore();
      }
      const q = D.ar === "alan" ? alanF() : null;
      if (q) {
        const a = Math.min(...D.u), b = Math.max(...D.u), n = 200;
        g.save();
        g.globalAlpha = 0.26;
        g.fillStyle = renk(q.i);
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const x = a + (b - a) * i / n, z = a + (b - a) * (i + 1) / n, y1 = q.a(x), y2 = q.a(z), t1 = q.b(x), t2 = q.b(z);
          if ([y1, y2, t1, t2].some(isNaN)) continue;
          const k = (v) => clamp(Y(v), -Hh, 2 * Hh);
          g.moveTo(X(x), k(y1));
          g.lineTo(X(z), k(y2));
          g.lineTo(X(z), k(t2));
          g.lineTo(X(x), k(t1));
          g.closePath();
        }
        g.fill("nonzero");
        g.restore();
      }
      F.forEach((r, i) => {
        const t = H.T[i], R = renk(i), kes = r.op === "<" || r.op === ">";
        if (!t) return;
        g.save();
        g.strokeStyle = R;
        g.fillStyle = R;
        g.lineWidth = i === D.s && F.length > 1 ? 6.5 : 5;
        g.lineJoin = g.lineCap = "round";
        if (r.tur === "f") {
          if (r.op) {
            const u = r.op === "<" || r.op === "≤" ? Hh + 20 : -20;
            g.globalAlpha = 0.17;
            t.par.forEach((p) => {
              g.beginPath();
              g.moveTo(X(p[0][0]), u);
              p.forEach((k) => g.lineTo(X(k[0]), clamp(Y(k[1]), -3 * Hh, 4 * Hh)));
              g.lineTo(X(p[p.length - 1][0]), u);
              g.closePath();
              g.fill();
            });
            g.globalAlpha = 1;
          }
          t.kut.forEach((x) => {
            if (Math.abs(x) > 1e-9) S.line(X(x), 0, X(x), Hh, R, 2, [5, 10]);
          });
          if (kes) g.setLineDash([16, 13]);
          yol(t.par);
          g.stroke();
          g.setLineDash([]);
          const s = t.par[t.par.length - 1];
          if (s) for (const o of [0.93, 0.85, 0.75, 0.6, 0.4, 0.2]) {
            const x = iX(o * W), y = t.f(x);
            if (!isNaN(y) && Y(y) > 46 && Y(y) < Hh - 46) {
              et.push([FN_AD[i], o * W, Y(y), R]);
              break;
            }
          }
        } else if (r.tur === "i") {
          if (r.op !== "=") {
            g.globalAlpha = 0.17;
            g.beginPath();
            t.B.forEach((p) => {
              p.forEach((k, j) => j ? g.lineTo(k[0], k[1]) : g.moveTo(k[0], k[1]));
              g.closePath();
            });
            g.fill();
            g.globalAlpha = 1;
          }
          g.beginPath();
          t.C.forEach((k, j) => {
            if (kes && Math.floor((k[0][0] + k[0][1]) / 14) % 2) return;
            g.moveTo(k[0][0], k[0][1]);
            g.lineTo(k[1][0], k[1][1]);
          });
          g.stroke();
          const u = t.C.filter((k) => k[0][1] > 46 && k[0][0] > 40 && k[0][0] < W - 40).sort((a, b) => a[0][1] - b[0][1])[0];
          if (u) et.push([FN_AD[i], u[0][0], u[0][1], R]);
        } else {
          t.ar.forEach((a) => {
            const x = Math.max(-20, X(a[0])), z = Math.min(W + 20, X(a[1]));
            if (z < 0 || x > W) return;
            g.globalAlpha = 0.17;
            g.fillRect(x, 0, z - x, Hh);
            g.globalAlpha = 1;
            g.lineWidth = 8;
            g.beginPath();
            g.moveTo(x, ay);
            g.lineTo(z, ay);
            g.stroke();
            [[a[0], a[2]], [a[1], a[3]]].forEach(([v, kp]) => {
              if (!Number.isFinite(v)) return;
              S.line(X(v), 0, X(v), Hh, R, 3, kp ? null : [12, 10]);
              S.circle(X(v), ay, 10, kp ? R : c.bg, R, 4);
            });
          });
          t.nok.forEach((v) => {
            S.line(X(v), 0, X(v), Hh, R, 4);
            S.circle(X(v), ay, 10, R, c.bg, 3);
          });
        }
        g.restore();
      });
      [false, true].forEach((kp) => F.forEach((r, i) => {
        if (r.tur === "f") H.T[i].uc.forEach((u) => {
          if (u[2] === kp) S.circle(X(u[0]), Y(u[1]), 8.5, kp ? renk(i) : c.bg, renk(i), 4);
        });
      }));
      const kutular = [], sig = (str, x, y, renk2, buyuk) => {
        const fs = (buyuk ? 23 : 18.5) * S.ts;
        S.font(fs, 800);
        const w = g.measureText(str).width + 12, h = fs * 1.3, yer = [[14, -h - 8], [-w - 14, -h - 8], [14, 10], [-w - 14, 10], [-w / 2, -h - 18], [-w / 2, 18]];
        for (const [a, b] of yer) {
          const k = [x + a, y + b, w, h];
          if (k[0] < 4 || k[1] < 4 || k[0] + w > W - 4 || k[1] + h > Hh - 4 || kutular.some((z) => k[0] < z[0] + z[2] && z[0] < k[0] + w && k[1] < z[1] + z[3] && z[1] < k[1] + h)) continue;
          kutular.push(k);
          g.save();
          g.globalAlpha = 0.86;
          g.fillStyle = c.bg;
          S.rr(k[0], k[1], w, h, 7);
          g.fill();
          g.restore();
          S.text(str, k[0] + w / 2, k[1] + h / 2 + 1, { size: buyuk ? 23 : 18.5, align: "center", base: "middle", color: renk2 || c.ink, weight: 800 });
          return true;
        }
        return false;
      };
      const ara = etkin(), arF = ara >= 0 ? H.T[ara].f : null;
      if (arF && (D.ar === "nok" || D.ar === "teg")) {
        const x = D.x, y = arF(x), R = renk(ara);
        if (!isNaN(y)) {
          if (D.ar === "teg") {
            const m = egim(arF, x);
            if (!isNaN(m)) {
              S.line(X(x) - 1500, Y(y) + 1500 * m, X(x) + 1500, Y(y) - 1500 * m, c.ink, 4);
              kutular.push([X(x) - 12, Y(y) - 12, 24, 24]);
            }
          } else {
            S.line(X(x), Y(y), X(x), ay, R, 2.5, [7, 8]);
            S.line(X(x), Y(y), ax, Y(y), R, 2.5, [7, 8]);
          }
          S.circle(X(x), Y(y), 14, R, c.bg, 5);
          sig(D.ar === "teg" ? isNaN(egim(arF, x)) ? "teğet yok" : "m = " + fnSay(egim(arF, x)) : fnNok(x, y, pi), X(x), Y(y), null, true);
        } else S.line(X(x), 0, X(x), Hh, c.ink2, 2.5, [7, 9]);
      }
      if (q) {
        const A = alanHesap(q);
        (A.l || []).forEach((k) => {
          const x = (k[0] + k[1]) / 2, y = (q.a(x) + q.b(x)) / 2;
          if ((k[1] - k[0]) * D.o > 46 && Math.abs(q.h(x)) * D.o > 40 && Y(y) > 20 && Y(y) < Hh - 20) S.text((q.j < 0 && k[2] < 0 ? "−" : "") + fnSay(Math.abs(k[2])), X(x), Y(y), { size: 24, align: "center", base: "middle", weight: 900 });
        });
        D.u.forEach((x, i) => {
          S.line(X(x), Y(q.a(x)), X(x), Y(q.b(x)), c.ink, 3, [8, 7]);
          S.circle(X(x), ay, 17, c.ink, c.bg, 4);
          S.text(i ? "b" : "a", X(x), ay + 1, { size: 21, align: "center", base: "middle", color: c.bg, weight: 900 });
          kutular.push([X(x) - 18, ay - 18, 36, 36]);
        });
      }
      et.forEach(([a, x, y, R]) => {
        S.circle(x, y, 17, c.bg, R, 4);
        S.text(a, x, y - 1, { size: 21, align: "center", base: "middle", weight: 900 });
        kutular.push([x - 18, y - 18, 36, 36]);
      });
      if (D.oz) {
        const n = [];
        H.kes.forEach((k) => k.n.forEach((z) => n.push([z[0], z[1], c.ink, 1])));
        F.forEach((r, i) => {
          if (r.tur !== "f" || r.op) return;
          const t = H.T[i], R = renk(i);
          t.tepe.forEach((z) => n.push([z[0], z[1], R]));
          t.kok.forEach((z) => n.push([z, 0, R]));
          const y0 = t.f(0);
          if (!isNaN(y0)) n.push([0, fnYuv(y0), R]);
        });
        const gz = n.filter(([x, y], i) => X(x) > 0 && X(x) < W && Y(y) > 0 && Y(y) < Hh && n.findIndex((z) => Math.abs(z[0] - x) + Math.abs(z[1] - y) < 1e-4) === i);
        gz.forEach(([x, y, R]) => S.circle(X(x), Y(y), 7.5, c.bg, R, 4));
        if (gz.length <= 14 && !(tut && tut.t === "pan")) gz.forEach(([x, y, R]) => sig(fnNok(x, y, pi), X(x), Y(y), R === c.ink ? c.ink : null));
      }
      if (F.every((r) => !r.tur) && !H.hd) S.text("Aşağıya bir fonksiyon yaz: x² − 4", 500, Hh * 0.3, { size: 27, align: "center", base: "middle", color: c.ink2, bg: c.bg });
    };
    const degerler = () => {
      const pi = piMi(), L = [], i = D.s, r = F[i] || {}, t = H.T[i], lis = (l, f) => l.slice(0, 5).map(f).join(l.some((x) => /^[^(]*,/.test(f(x))) ? " ; " : ", ") + (l.length > 5 ? " …" : ""), xs = (x) => "x " + (pi && /π/.test(fnSay(x, true)) || fnTamMi(x) ? "= " : "≈ ") + fnSay(x, pi);
      if (r.tur) L.push([FN_AD[i] + (F.length > 1 ? " (seçili)" : ""), esc(r.yaz), "hl wide"]);
      if (r.tur === "f") {
        const f = t.f, kn = fnKonik((x, y) => r.f(x, D.p) - y), q = D.ar === "alan" ? alanF() : null;
        if (D.ar === "nok") {
          const y = f(D.x);
          L.push(["Nokta", isNaN(y) ? xs(D.x) + "'de tanımsız" : fnNok(D.x, y, pi)]);
        }
        if (D.ar === "teg") {
          const y = f(D.x), m = egim(f, D.x);
          L.push(["Değme noktası", isNaN(y) ? "Tanımsız" : fnNok(D.x, y, pi)], ["Teğetin eğimi (türev)", isNaN(m) ? isNaN(y) ? "Yok" : "Yok: burada köşe ya da kopukluk var" : fnYak(m)], isNaN(m) ? null : ["Teğet", fnDogru(m, y - m * D.x)]);
        }
        if (q) {
          const A = alanHesap(q);
          L.push(["a ve b", fnSay(D.u[0], pi) + (/,/.test(fnSay(D.u[0], pi) + fnSay(D.u[1], pi)) ? " ; " : ", ") + fnSay(D.u[1], pi)], A.l ? ["Belirli integral", fnKesir(A.I)] : ["Alan", A.yok != null ? "Bulunamaz: x = " + fnSay(A.yok, pi) + "'de asimptot var" : "Bu aralıkta tanımsız yer var"], A.l ? ["Taranan alan", fnKesir(A.A) + " birimkare"] : null);
        }
        if (!r.op) {
          if (kn && kn.A === 0 && !r.ks.length) L.push(["Eğim", fnYak(kn.D)]);
          L.push([t.kok.length > 1 ? "Kökler" : "Kök", t.cak ? "Sonsuz çoklukta" : t.kok.length ? lis(t.kok, xs) : "Görünen yerde yok"], isNaN(f(0)) ? null : ["y eksenini kestiği yer", fnNok(0, f(0))]);
          if (kn && kn.A && !r.ks.length && t.tepe.length === 1) L.push(["Tepe noktası", fnNok(t.tepe[0][0], t.tepe[0][1], pi)]);
          else [[1, "Yerel en büyük"], [-1, "Yerel en küçük"]].forEach(([s, ad]) => {
            const l = t.tepe.filter((z) => z[2] === s);
            if (l.length) L.push([ad, lis(l, (z) => fnNok(z[0], z[1], pi))]);
          });
          if (t.kut.length) L.push(["Düşey asimptot", lis(t.kut, xs)]);
          const u = t.uc.filter((z) => !z[2]);
          if (u.length) L.push(["Boş nokta", lis(u, (z) => fnNok(z[0], z[1], pi))]);
        }
      } else if (r.tur === "d") L.push(["Çözüm" + (t.genis ? "" : " (görünen yerde)"), cozumYaz(t, pi), "wide"]);
      else if (r.tur === "i") {
        const k = konikYaz(r);
        if (k) L.push(["Biçimi", k, "wide"]);
      }
      H.kes.forEach((k) => L.push([FN_AD[k.i] + " ile " + FN_AD[k.j] + " kesişimi", k.cak ? "Çakışıyorlar" : k.n.length ? lis(k.n, (z) => fnNok(z[0], z[1], pi)) : "Görünen yerde yok"]));
      if (!L.length) L.push(["Grafik", "Bir fonksiyon yaz ya da hazır düzenlerden birini aç", "wide"]);
      S.kv(L);
    };
    const cozumYaz = (t, pi) => {
      const x0 = iX(0), x1 = iX(1e3), ar = t.genis ? t.ar : t.ar.filter((a) => a[1] > x0 && a[0] < x1), nk = t.genis ? t.nok : t.nok.filter((x) => x > x0 && x < x1), s = (v) => Number.isFinite(v) ? (fnTamMi(v) || pi && /π/.test(fnSay(v, true)) ? "" : "≈") + fnSay(v, pi) : v < 0 ? "−∞" : "∞";
      if (!ar.length && !nk.length) return t.genis ? "Çözüm yok (boş küme)" : "Görünen yerde yok";
      return ar.slice(0, 6).map((a) => (a[2] ? "[" : "(") + s(a[0]) + (/,/.test(s(a[0]) + s(a[1])) ? "; " : ", ") + s(a[1]) + (a[3] ? "]" : ")")).concat(nk.length ? "{" + nk.slice(0, 6).map(s).join(nk.some((v) => /,/.test(s(v))) ? "; " : ", ") + "}" : []).join(" ∪ ");
    };
    const konikYaz = (r) => {
      const k = fnKonik((x, y) => r.F(x, y, D.p));
      if (!k) return "";
      const { A, B, C, D: d, E, G } = k;
      if (r.op !== "=") return !A && !B && !C ? "Doğrunun bir yanı" : "";
      if (!A && !B && !C) return E ? "Doğru: " + fnDogru(-d / E, -G / E) : "Doğru: x = " + fnSay(-G / d);
      if (B) return B * B - 4 * A * C > 1e-9 ? "Hiperbol" : "";
      if (Math.abs(A - C) < 1e-9) {
        const a = -d / (2 * A), b = -E / (2 * A), q = a * a + b * b - G / A;
        return q < -1e-9 ? "Boş küme: hiçbir nokta sağlamaz" : q < 1e-9 ? "Tek nokta: " + fnNok(a, b) : "Çember: merkez " + fnNok(a, b) + ", yarıçap " + (fnTamMi(Math.sqrt(q)) ? fnSay(Math.sqrt(q)) : (fnTamMi(q) ? "√" + fnSay(q) + " ≈ " : "≈ ") + fnSay(Math.sqrt(q)));
      }
      if (!A || !C) return "Parabol";
      return A * C > 0 ? "Elips: merkez " + fnNok(-d / (2 * A), -E / (2 * C)) : "Hiperbol: merkez " + fnNok(-d / (2 * A), -E / (2 * C));
    };
    const enYakin = (x, y, es) => {
      let e = -1, m = es;
      F.forEach((r, i) => {
        if (r.tur !== "f" || !H || !H.T[i]) return;
        const v = H.T[i].f(iX(x)), d = isNaN(v) ? 1e9 : Math.abs(Y(v) - y);
        if (d < m) {
          m = d;
          e = i;
        }
      });
      return e;
    };
    const oynat = (x) => {
      if (D.ar === "alan") {
        if (D.u[tut ? tut.k : 0] === x) return;
        D.u[tut ? tut.k : 0] = x;
      } else D.x = x;
      oku = 1;
    };
    return {
      al: () => Object.assign(al(), { o: Math.round(D.o * 100) / 100, m: D.m.map((v) => Math.round(v * 1e4) / 1e4) }),
      ver: K.ver,
      kur: (d) => {
        K.ac(d);
        const g = document.activeElement;
        if (g && g.blur && liste.contains(g)) g.blur();
      },
      gor: () => {
        const t = F[D.s] && F[D.s].tur === "f" ? F[D.s] : null;
        return { D, F, H, eg: t ? egim((x) => t.f(x, D.p), D.x) : NaN, ayni: (m) => {
          const h = fnCoz(m);
          return F.some((r) => r.tur === "f" && !r.op && fnAyni((x) => r.f(x, D.p), (x) => h.f(x, {})));
        } };
      },
      tus(e) {
        if (K.tus(e)) return true;
        const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (k) {
          if (D.ar === "gez" || k[1]) {
            D.m = [D.m[0] + k[0] * 60 / D.o, D.m[1] + k[1] * 60 / D.o];
            degisti();
          } else {
            const s = D.o > 300 ? 0.01 : 0.1, x = (D.ar === "alan" ? D.u[1] : D.x) + k[0] * s;
            tut = { k: 1 };
            oynat(Math.round(x * 1e4) / 1e4);
            tut = null;
            sonra();
          }
          return true;
        }
        if (e.key === "+" || e.key === "-" || e.key === "=") {
          D.o = clamp(D.o * (e.key === "-" ? 0.8 : 1.25), 8, 600);
          S.set_yk(Math.log2(D.o / 62));
          degisti();
          return true;
        }
        return false;
      },
      pinch(k, x, y) {
        const a = iX(x), b = iY(y);
        D.o = clamp(D.o / k, 8, 600);
        D.m = [clamp(a - (x - 500) / D.o, -1e3, 1e3), clamp(b - (S.H / 2 - y) / D.o, -1e3, 1e3)];
        S.set_yk(Math.log2(D.o / 62));
        degisti();
      },
      down(x, y) {
        const g = document.activeElement;
        if (g && liste.contains(g) && g.blur) g.blur();
        if (D.ar === "gez" || !F.some((r) => r.tur === "f")) {
          tut = { t: "pan", x, y, m: D.m.slice(), kay: 0 };
          return true;
        }
        const e = enYakin(x, y, 60);
        if (e >= 0 && D.ar !== "alan") sec(e);
        else if (etkin() < 0) sec(F.findIndex((r) => r.tur === "f"));
        if (D.ar === "alan") {
          const d = D.u.map((u) => Math.abs(X(u) - x));
          tut = { t: "uc", k: d[1] <= d[0] ? 1 : 0 };
        } else tut = { t: "nok" };
        oynat(otur(iX(x)));
        return true;
      },
      move(x, y) {
        if (!tut) return;
        if (tut.t === "pan") {
          if (!tut.kay && Math.hypot(x - tut.x, y - tut.y) < 8) return;
          tut.kay = 1;
          D.m = [clamp(tut.m[0] - (x - tut.x) / D.o, -1e3, 1e3), clamp(tut.m[1] + (y - tut.y) / D.o, -1e3, 1e3)];
          return degisti();
        }
        oynat(otur(iX(x)));
        K.gecici();
      },
      up(vaz) {
        const t = tut;
        tut = null;
        if (!t) return;
        if (t.t === "pan") {
          if (!t.kay && vaz !== true) {
            const e = enYakin(t.x, t.y, 32);
            if (e >= 0) sec(e);
          }
          return degisti();
        }
        oku = 1;
        if (vaz !== true) K.kayit();
      },
      draw() {
        if (koyu !== S.c.dark) {
          koyu = S.c.dark;
          durum();
        }
        if (kirli === 1 || kirli === 2 && (!tut || S.t - sonTam > 0.16)) {
          hesap();
          oku = 1;
        }
        ciz();
        if (oku) {
          oku = 0;
          degerler();
        }
      },
      durgun: () => !kirli && !oku && koyu === S.c.dark,
      bitir() {
        clearTimeout(bek);
        clearTimeout(hataBek);
      }
    };
  }
});
