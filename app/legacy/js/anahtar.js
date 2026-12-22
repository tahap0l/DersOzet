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
const ANH = /* @__PURE__ */ (() => {
  const med = (a) => {
    const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[s.length >> 1] : 0;
  }, ox = (k) => (k.x0 + k.x1) / 2, oy = (k) => (k.y0 + k.y1) / 2;
  const BENZER = { "8": "B", "ß": "B", "0": "D", O: "D", Q: "D", "€": "E", "£": "E", F: "E", "4": "A", G: "C", "Ç": "C", "(": "C", "<": "C" };
  const AYT = ["Edebiyat ve Sosyal 1", "Sosyal 2", "Matematik", "Fen Bilimleri"];
  function parca(k) {
    const s = k.t, w = (k.x1 - k.x0) / Math.max(1, s.length), o = [], R = /(\d+)|([A-Za-zÇĞİÖŞÜçğıöşü€£ß]+)|([^\dA-Za-zÇĞİÖŞÜçğıöşü€£ß]+)/g;
    let m;
    while (m = R.exec(s)) {
      const x0 = k.x0 + m.index * w, x1 = x0 + m[0].length * w, y = { x0, x1, y0: k.y0, y1: k.y1, g: k.g == null ? 100 : k.g, k };
      if (m[1]) {
        if (m[1].length > 3) {
          o.push(Object.assign(y, { tur: "x" }));
          continue;
        }
        o.push(Object.assign(y, { tur: "n", n: Number(m[1]), ham: m[1] }));
      } else if (m[2]) o.push(Object.assign(y, m[2].length === 1 ? { tur: "h", h: m[2].toLocaleUpperCase("tr") } : { tur: /^[A-Ea-e]+$/.test(m[2]) ? "d" : "x", ham: m[2] }));
    }
    return o;
  }
  const harf = (b) => b && (b.tur === "h" ? /^[A-E]$/.test(b.h) ? b.h : BENZER[b.h] || "" : "");
  function satirlar(W, H) {
    const R = [];
    W.slice().sort((a, b) => oy(a) - oy(b)).forEach((k) => {
      const r = R[R.length - 1];
      if (r && Math.abs(r.y - oy(k)) < H * 0.55) {
        r.l.push(k);
        r.y += (oy(k) - r.y) / r.l.length;
      } else R.push({ y: oy(k), l: [k] });
    });
    return R.map((r) => r.l.sort((a, b) => a.x0 - b.x0));
  }
  function ciftler(W) {
    const H = med(W.map((k) => k.y1 - k.y0).filter((x) => x > 0)) || 10, P = [], D = [], R = satirlar(W, H).map((r) => [].concat(...r.map(parca)));
    const ekle = (n, b, kol, kt) => {
      const h = harf(b);
      if (h && n.n >= 1 && n.n <= 200) P.push({ n: n.n, h, x: (n.x0 + b.x1) / 2, y: oy(b), hx: ox(b), b, g: Math.min(b.g, 100) * (b.h === h ? 1 : 0.5), kol: kol || 0, kt: kt || "", ku: b.x0 - n.x1 < H * 8 && oy(b) - oy(n) < H * 4 ? [Math.min(n.x0, b.x0), Math.min(n.y0, b.y0), Math.max(n.x1, b.x1), Math.max(n.y1, b.y1)] : [b.x0, b.y0, b.x1, b.y1] });
    };
    const konu = (r, j, x) => {
      const o = [];
      for (; j < r.length && r[j].x0 - x < H * 7; x = r[j++].x1) {
        const b = r[j];
        if (b.tur === "n" && !(r[j + 1] && r[j + 1].tur === "x")) break;
        o.push(b.tur === "n" ? b.ham + "." : b.ham || b.h);
      }
      const t = o.join(" ").trim();
      return /[A-Za-zÇĞİÖŞÜçğıöşü]{3}/.test(t) ? t.slice(0, 80) : "";
    };
    R.forEach((r, ri) => {
      const say = r.filter((b) => b.tur === "n"), hrf = r.filter(harf);
      let i = 0;
      while (i < r.length) {
        const b = r[i];
        if (b.tur !== "n") {
          i++;
          continue;
        }
        const L = [];
        let j = i + 1, son = b;
        while (j < r.length && harf(r[j]) && r[j].x0 - son.x1 < H * (say.length === 1 ? 90 : L.length ? 22 : 18)) {
          L.push(r[j]);
          son = r[j];
          j++;
        }
        if (L.length === 1) {
          const kt = konu(r, j, son.x1);
          ekle(b, L[0], 0, kt);
          if (kt) while (j < r.length && !(r[j].tur === "n" && !(r[j + 1] && r[j + 1].tur === "x"))) j++;
        } else if (L.length > 1) L.forEach((h, q) => ekle(b, h, q));
        else if (j < r.length && r[j].tur === "n" && r[j].ham.length === 1 && BENZER[r[j].ham] && r[j].x0 - b.x1 < H * 1.6 && !(j + 1 < r.length && harf(r[j + 1]) && r[j + 1].x0 - r[j].x1 < H * 1.6)) {
          ekle(b, Object.assign({}, r[j], { tur: "h", h: r[j].ham }));
          j++;
        }
        i = Math.max(j, i + 1);
      }
      if (say.length >= 4 && !hrf.length && R[ri + 1]) {
        const a = R[ri + 1], hl = a.filter(harf);
        if (hl.length >= 3 && a.filter((x) => x.tur === "n").length <= 1 && oy(hl[0]) - oy(say[0]) < H * 4.5) hl.forEach((h) => {
          const n = say.slice().sort((x, y) => Math.abs(ox(x) - ox(h)) - Math.abs(ox(y) - ox(h)))[0];
          if (Math.abs(ox(n) - ox(h)) < H * 1.4) ekle(n, h);
        });
      }
      const dz = r.filter((b) => b.tur === "d" || harf(b)), top = dz.reduce((a, b) => a + (b.tur === "d" ? b.ham.length : 1), 0);
      if (top >= 5 && !say.length) D.push({ s: dz.map((b) => b.tur === "d" ? b.ham.toUpperCase() : harf(b)).join(""), x: r[0].x0, y: oy(dz[0]) });
    });
    return { P, D, H };
  }
  function zincir(P, H) {
    const N = {}, Z = [];
    P.forEach((p) => {
      (N[p.n] = N[p.n] || []).push(p);
    });
    const ust = Math.max(0, ...Object.keys(N).map(Number));
    const bedel = (z, c) => {
      const e = z.l[z.l.length - 1], dx = (c.x - e.x) / H, dy = (c.y - e.y) / H, at = c.n - e.n;
      let b = 99;
      if (z.v) {
        const f = Math.abs(dx - z.v[0] * at) + Math.abs(dy - z.v[1] * at);
        b = f * 1.2;
      }
      if (Math.abs(dx) < 1.6 && dy > 0.5 && dy < 5 * at) b = Math.min(b, Math.abs(dx) * 1.5 + dy * 0.35);
      if (Math.abs(dy) < 0.8 && dx > 0.8 && dx < 16 * at) b = Math.min(b, 0.6 + Math.abs(dy) * 2 + dx * 0.16);
      if (dx > 1.5 && c.y <= e.y + H) b = Math.min(b, 5 + Math.abs(c.y - z.l[0].y) / H * 0.8 + dx * 0.14);
      if (dy > 0.6 && c.x < e.x) b = Math.min(b, 4 + Math.abs(c.x - z.l[0].x) / H * 0.8 + dy * 0.3);
      return b;
    };
    (N[1] || []).forEach((p) => Z.push({ l: [p], v: null }));
    for (let n = 2; n <= ust; n++) {
      const ac = Z.filter((z) => {
        const s = z.l[z.l.length - 1].n;
        return s < n && n - s <= 3;
      }), C = N[n] || [], es = [];
      ac.forEach((z) => C.forEach((c) => {
        const b = bedel(z, c) + (n - z.l[z.l.length - 1].n - 1) * 2.5;
        if (b < 22) es.push([b, z, c]);
      }));
      es.sort((a, b) => a[0] - b[0]);
      const kz = /* @__PURE__ */ new Set(), kc = /* @__PURE__ */ new Set();
      es.forEach(([, z, c]) => {
        if (kz.has(z) || kc.has(c)) return;
        kz.add(z);
        kc.add(c);
        const e = z.l[z.l.length - 1], at = c.n - e.n, dx = (c.x - e.x) / H / at, dy = (c.y - e.y) / H / at;
        if (Math.abs(dx) < 1.6 && dy > 0 || Math.abs(dy) < 0.8) z.v = [dx, dy];
        z.l.push(c);
      });
      if (n < 4) C.forEach((c) => {
        if (!kc.has(c)) Z.push({ l: [c], v: null });
      });
    }
    return Z.filter((z) => z.l.length >= 3 && (z.l[0].n === 1 || z.l.length > 5)).map((z) => Object.assign(z, { son: z.l[z.l.length - 1].n, x0: Math.min(...z.l.map((p) => p.x)), y0: Math.min(...z.l.map((p) => p.y)) }));
  }
  function baslikla(Z, W, H) {
    const B = [];
    satirlar(W, H).forEach((r) => bgDersler(r).forEach((d) => {
      const s = r.slice(d.i, d.j + 1);
      if (/^\d/.test(s[0].t) || d.ad === "TOPLAM" || s.length === 1 && s[0].t.length < 3) return;
      B.push({ ad: d.ad === "Geometri" ? "Matematik" : d.ad, x0: d.x0, x1: d.x1, y: oy(s[0]) });
    }));
    Z.forEach((z) => {
      const i = z.l[0];
      let en = null, eb = 1e9;
      B.forEach((b) => {
        const x = i.kol || i.hx - i.x > H * 3 ? i.hx : i.x, dy = (i.y - b.y) / H, sol = Math.max(0, (b.x0 - x) / H), sag = Math.max(0, (x - b.x1) / H);
        if (dy < -1 || dy > 14) return;
        const k = Math.abs(dy) < 1 ? b.x1 <= i.x + H ? sag * 0.35 : 99 : dy + sol * 1.5 + sag * 0.9;
        if (k < eb) {
          eb = k;
          en = b;
        }
      });
      z.ad = en && eb < 22 ? en.ad : "";
      z.bk = eb;
    });
    const say = {};
    Z.forEach((z) => {
      if (z.ad) say[z.ad] = (say[z.ad] || 0) + 1;
    });
    return B;
  }
  function yerles(L, S) {
    const m = L.length, n = S.length, U = Array.from({ length: m + 1 }, () => Array(n + 1).fill(1e9)), Y = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    U[0][0] = 0;
    for (let i2 = 0; i2 <= m; i2++) for (let j2 = 0; j2 <= n; j2++) {
      const b = U[i2][j2];
      if (b > 1e8) continue;
      const koy = (a, c, p, y) => {
        if (b + p < U[a][c]) {
          U[a][c] = b + p;
          Y[a][c] = y;
        }
      };
      if (i2 < m) koy(i2 + 1, j2, L[i2].n * 0.5, 1);
      if (j2 < n) koy(i2, j2 + 1, 3 + S[j2].l.length * 0.5, 2);
      if (i2 < m && j2 < n) {
        const z = S[j2], l = L[i2];
        koy(i2 + 1, j2 + 1, Math.abs(z.son - l.n) * (z.son > l.n ? 0.9 : 0.7) + (z.ad ? z.ad === l.ad ? -12 : 10 : 0), 3);
      }
    }
    const r = Array(m).fill(null);
    let i = m, j = n;
    while (i || j) {
      const y = Y[i][j];
      if (y === 3) {
        r[--i] = S[--j];
      } else if (y === 1) i--;
      else j--;
    }
    return r;
  }
  function dagit(Z, D, g, set) {
    const top = g.reduce((a, x) => a + x.n, 0), L1 = [], L2 = [];
    let o = 0;
    g.forEach((x) => {
      L1.push({ ad: x.ad, n: x.n, o });
      let q = o;
      x.alt.forEach(([s, n]) => {
        L2.push({ ad: s.replace(/-2$/, ""), n, o: q });
        q += n;
      });
      o += x.n;
    });
    const yer = (z) => [Math.round(z.y0 / 40), z.x0], sirala = (l) => {
      const s = l.slice(), H = med(s.map((z) => z.l.length > 1 ? Math.abs(z.l[1].y - z.l[0].y) : 0)) || 20;
      return s.sort((a, b) => Math.abs(a.l[0].y - b.l[0].y) > H * 3 ? a.l[0].y - b.l[0].y : a.l[0].x - b.l[0].x);
    };
    const yaz = (es) => {
      const a = Array(top).fill("."), gv = Array(top).fill(0), ku = {}, kt = {};
      es.forEach(([z, l]) => z.l.forEach((p) => {
        if (p.n > l.n) return;
        const i = l.o + p.n - 1;
        a[i] = p.h;
        gv[i] = Math.max(0, Math.min(1, p.g / 100));
        if (p.ku) ku[i] = p.ku;
        if (p.kt) kt[i] = p.kt;
      }));
      return { a: a.join(""), g: gv, n: a.filter((x) => x !== ".").length, ku, kt };
    };
    const aday = [], dene = (L, Zs, ek) => {
      if (!Zs.some(Boolean)) return;
      const y = yaz(L.map((l, i) => Zs[i] ? [Zs[i], l] : null).filter(Boolean)), fark = L.reduce((s, l, i) => s + (Zs[i] ? Math.min(8, Math.abs(Math.max(0, l.n - Zs[i].son)) + Math.max(0, Zs[i].son - l.n - 5) * 0.6) : l.n * 0.4), 0);
      aday.push(Object.assign(y, { p: y.n - fark * 0.8 + (ek || 0) }));
    };
    const S = sirala(Z), ad = {};
    S.forEach((z) => {
      if (z.ad) (ad[z.ad] = ad[z.ad] || []).push(z);
    });
    [L1, L2].forEach((L) => {
      const es = L.map((l) => (ad[l.ad] || [])[0] || null);
      if (es.filter(Boolean).length) dene(L.filter((_, i) => es[i]), es.filter(Boolean), es.every(Boolean) ? 6 : -L.filter((_, i) => !es[i]).reduce((a, l) => a + l.n, 0) * 0.4);
      if (L.every((l) => (ad[l.ad] || []).length > 1)) dene(L, L.map((l) => ad[l.ad][1]), 4);
    });
    [L1, L2].forEach((L, k) => {
      if (k && L.length === L1.length) return;
      for (let i = 0; i + L.length <= S.length; i += L.length) dene(L, S.slice(i, i + L.length), i ? -0.5 : 0);
      if (S.length % L.length) dene(L, yerles(L, S), -1);
    });
    if (/^AYT/.test(set || "") && S.length >= 4 && S.length % 4 === 0) for (let i = 0; i < S.length; i += 4) dene(L1, L1.map((l) => S[i + AYT.indexOf(l.ad)]), i ? 1.5 : 2);
    const uz = S.filter((z) => z.son > Math.max(...g.map((x) => x.n)) + 5);
    if (uz.length || g.length === 1) (uz.length ? uz : S).forEach((z) => dene([{ ad: "", n: top, o: 0 }], [z], 0));
    if (!Z.length && D.length) {
      const hep = D.map((d) => d.s).join("");
      if (hep.length >= top * 0.8) {
        const a = hep.slice(0, top).padEnd(top, ".");
        aday.push({ a, g: a.split("").map((c) => c === "." ? 0 : 0.6), n: Math.min(top, hep.length), p: Math.min(top, hep.length) - Math.abs(hep.length - top) });
      }
    }
    aday.sort((a, b) => b.p - a.p);
    const cik = [];
    aday.forEach((x) => {
      if (x.n < Math.max(3, top * 0.2) || cik.some((y) => y.a === x.a) || cik.length && x.p < cik[0].p * 0.8) return;
      let es = 0, or = 0;
      if (cik.length) {
        for (let i = 0; i < top; i++) if (x.a[i] !== "." && cik[0].a[i] !== ".") {
          or++;
          if (x.a[i] === cik[0].a[i]) es++;
        }
      }
      if (cik.length && or && es / or > 0.75) return;
      cik.push(x);
    });
    return cik.slice(0, 4);
  }
  function tekler(Z, W, H, g, c) {
    const n = g[0].n, R = satirlar(W, H), l = Z.filter((z) => z.son >= 3 && Math.abs(z.son - n) <= Math.max(3, n * 0.5)).sort((a, b) => {
      const p = a.l[0], q = b.l[0];
      return Math.abs(p.y - q.y) > H * 3 ? p.y - q.y : p.x - q.x;
    }).map((z, i) => {
      const a = Array(n).fill("."), gv = Array(n).fill(0), ku = {}, kt = {}, x0 = z.x0 - H * 3, x1 = Math.max(...z.l.map((p) => p.x)) + H * 4;
      z.l.forEach((p) => {
        if (p.n > n) return;
        a[p.n - 1] = p.h;
        gv[p.n - 1] = Math.max(0, Math.min(1, p.g / 100));
        if (p.ku) ku[p.n - 1] = p.ku;
        if (p.kt) kt[p.n - 1] = p.kt;
      });
      const ust = R.filter((r) => oy(r[0]) < z.y0 - H * 0.5 && z.y0 - oy(r[0]) < H * 6).map((r) => r.filter((k) => k.x1 > x0 && k.x0 < x1).map((k) => k.t).join(" ")).filter((t) => /[A-Za-zÇĞİÖŞÜçğıöşü]{3}/.test(t)).pop() || "";
      let or = 0, es = 0;
      if (c) {
        for (let q = 0; q < n; q++) if (c[q] && c[q] !== "." && a[q] !== ".") {
          or++;
          if (c[q] === a[q]) es++;
        }
      }
      return { a: a.join(""), g: gv, n: a.filter((x) => x !== ".").length, p: 0, ku, kt, ad: ust.slice(0, 40) || i + 1 + ". anahtar", tut: or >= 3 ? es / or : null };
    }).filter((x) => x.n >= Math.min(3, n));
    if (c) l.sort((a, b) => (b.tut || 0) - (a.tut || 0));
    return l.slice(0, 60);
  }
  const sonuc = (Z, D, W, H, g, set, o) => {
    const r = o && o.hepsi ? tekler(Z, W, H, g, o.c) : dagit(Z, D, g, set);
    r.Z = Z;
    r.H = H;
    return r;
  };
  function coz(W, g, set, o) {
    const { P, D, H } = ciftler(W), Z = zincir(P, H);
    baslikla(Z, W, H);
    let r = sonuc(Z, D, W, H, g, set, o);
    if (!r.length && o && o.hepsi) r = Object.assign(dagit(Z, D, g, set), { Z, H });
    return r;
  }
  function metin(s, g, set, o) {
    const W = [];
    String(s).replace(/\t/g, "    ").split(/\r?\n/).slice(0, 400).forEach((l, y) => {
      const R = /\S+/g;
      let m;
      while (m = R.exec(l)) W.push({ t: m[0], x0: m.index * 9, x1: (m.index + m[0].length) * 9, y0: y * 22, y1: y * 22 + 14, g: 100 });
    });
    return coz(W, g, set, o);
  }
  function pdfKelime(tc, vp) {
    const W = [];
    tc.items.forEach((it) => {
      if (!it.str || !it.str.trim()) return;
      const [a, b, , , x, y] = it.transform, h = it.height || Math.hypot(a, b) || 8, w = it.width || 1, u = it.str.length, Y = vp.height - y, R = /\S+/g;
      let m;
      while (m = R.exec(it.str)) W.push({ t: m[0], x0: x + m.index / u * w, x1: x + (m.index + m[0].length) / u * w, y0: Y - h, y1: Y, g: 100 });
    });
    return W;
  }
  function sorular(doc, L, iptal) {
    return __async(this, null, function* () {
      const A = [];
      for (let p = 1; p <= Math.min(doc.numPages, 120); p++) {
        if (iptal && iptal()) return {};
        const pg = yield doc.getPage(p), vp = pg.getViewport({ scale: 1 }), W = pdfKelime(yield pg.getTextContent(), vp);
        if (W.length < 12) continue;
        const H = med(W.map((k) => k.y1 - k.y0)) || 9, R = satirlar(W, H), M = [];
        R.forEach((r) => r.forEach((k, i) => {
          const m = k.t.match(/^(\d{1,3})(?:[.)](?!\d)|$)/);
          if (!m || m[0] === k.t && !/[.)]$/.test(k.t) && !(r[i + 1] && /^[.)]/.test(r[i + 1].t))) return;
          const o = r[i - 1];
          if (o && k.x0 - o.x1 < H * 1.5) return;
          M.push({ n: Number(m[1]), x: k.x0, y0: k.y0, y1: k.y1 });
        }));
        if (!M.length) continue;
        const kol = [];
        M.slice().sort((a, b) => a.x - b.x).forEach((m) => {
          const q = kol.find((q2) => Math.abs(q2.x - m.x) < H * 1.3);
          if (q) q.l.push(m);
          else kol.push({ x: m.x, l: [m] });
        });
        const orta = vp.width / 2, sec = [kol.filter((q) => q.x < orta * 0.9)[0], kol.filter((q) => q.x >= orta * 0.9 && q.x < orta * 1.35)[0]].filter(Boolean);
        sec.forEach((q, qi) => {
          const sag = sec[qi + 1] ? sec[qi + 1].x - H * 0.7 : Math.min(vp.width, Math.max(...W.filter((k) => k.x0 >= q.x - H).map((k) => k.x1)) + H), ic = W.filter((k) => k.x0 >= q.x - H && k.x0 < sag);
          q.l.sort((a, b) => a.y0 - b.y0).forEach((m) => {
            const ust = ic.filter((k) => k.y1 <= m.y0 + H * 0.4).map((k) => k.y1), bos = ust.length ? (m.y0 - Math.max(...ust)) / H : 1;
            A.push({ n: m.n, p, kol: p * 2 + qi, y: m.y0 / vp.height, h: H / vp.height, x0: Math.max(0, q.x - H * 0.6) / vp.width, x1: sag / vp.width, w: 1 + clamp((bos - 0.5) * 0.4, 0, 0.3) });
          });
        });
        pg.cleanup();
      }
      const F = [], G = [], B = [];
      let en = -1;
      A.forEach((m, i) => {
        const bas = en >= 0 ? Math.max(0, F[en] - 3) : 0;
        F[i] = m.n <= 3 ? m.w - (m.n > 1 ? m.n : 0) + bas : -1e9;
        G[i] = m.n <= 3 && bas > 0 ? en : -1;
        B[i] = 1;
        for (let j = i - 1; j >= Math.max(0, i - 60); j--) {
          const f = m.n - A[j].n;
          if (f < 1 || f > 3 || F[j] < -1e8) continue;
          const v = F[j] + m.w - 0.9 * (f - 1) - 0.05 * (i - j - 1);
          if (v > F[i]) {
            F[i] = v;
            G[i] = j;
            B[i] = 0;
          }
        }
        if (en < 0 || F[i] > F[en]) en = i;
      });
      const S = [], Z = [];
      for (let i = en; i >= 0 && F[i] > -1e8; i = G[i]) Z.unshift(i);
      let c = null;
      Z.forEach((i) => {
        if (B[i] || !c) {
          c = [];
          S.push(c);
        }
        c.push(A[i]);
      });
      const T = S.filter((l) => l.length >= Math.min(5, ...L.map((x) => x.n))), Y = yerles(L.map((x) => ({ n: x.n })), T.map((l) => ({ l, son: l[l.length - 1].n }))), O = {};
      Y.forEach((z, j) => {
        if (z) z.l.forEach((m, i) => {
          const s = z.l[i + 1], alt = s && s.kol === m.kol ? s.y - m.h * 0.4 : 0.955;
          if (m.n <= L[j].n) O[j + "." + (m.n - 1)] = { p: m.p, k: [m.x0, Math.max(0, m.y - m.h * 0.5), m.x1, alt] };
        });
      });
      return O;
    });
  }
  function pdf(blob, g, set, o) {
    return __async(this, null, function* () {
      o = o || {};
      const doc = yield pdfAc(blob), n = doc.numPages, top = g.reduce((a, x) => a + x.n, 0), l = [];
      for (let i = n; i > Math.max(0, n - (o.sayfa || 6)); i--) l.push(i);
      if (n > (o.sayfa || 6)) l.push(1, 2);
      let iyi = [], resim = [];
      try {
        for (const i of l) {
          if (o.iptal && o.iptal()) return [];
          if (o.durum) o.durum("".concat(i, ". sayfaya bakıyorum…"));
          const p = yield doc.getPage(i), W = pdfKelime(yield p.getTextContent(), p.getViewport({ scale: 1 })), harf2 = W.reduce((a, k) => a + k.t.length, 0);
          if (harf2 < 30) {
            resim.push(i);
            continue;
          }
          const r = coz(W, g, set, o);
          if (r.length && (!iyi.length || r[0].n > iyi[0].n)) {
            iyi = r;
            iyi.sayfa = i;
          }
          if (iyi.length && iyi[0].n >= top * 0.97) return iyi;
        }
        for (const i of resim.slice(0, 3)) {
          if (iyi.length && iyi[0].n >= top * 0.8) break;
          if (o.iptal && o.iptal()) return [];
          if (o.durum) o.durum("".concat(i, ". sayfayı okuyorum…"));
          const p = yield doc.getPage(i), v = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: 2400 / Math.max(v.width, v.height) }), c = document.createElement("canvas");
          c.width = Math.round(vp.width);
          c.height = Math.round(vp.height);
          const x = c.getContext("2d");
          x.fillStyle = "#fff";
          x.fillRect(0, 0, c.width, c.height);
          yield p.render({ canvasContext: x, viewport: vp }).promise;
          const r = yield tuval(c, g, set, o);
          if (r.length && (!iyi.length || r[0].n > iyi[0].n)) {
            iyi = r;
            iyi.sayfa = i;
          }
        }
        return iyi;
      } finally {
        doc.destroy();
      }
    });
  }
  const TW = 14, TH = 18;
  let SAB = null;
  function kare(al, w, h) {
    const o = new Float32Array(TW * TH);
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const x0 = x * w / TW, x1 = (x + 1) * w / TW, y0 = y * h / TH, y1 = (y + 1) * h / TH;
      let s = 0, n = 0;
      for (let v = Math.floor(y0); v < Math.max(Math.floor(y0) + 1, Math.ceil(y1)); v++) for (let u = Math.floor(x0); u < Math.max(Math.floor(x0) + 1, Math.ceil(x1)); u++) {
        s += al(Math.min(w - 1, u), Math.min(h - 1, v));
        n++;
      }
      o[y * TW + x] = s / n;
    }
    const b = o.slice();
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      let s = 0, n = 0;
      for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) {
        const X = x + u, Y = y + v;
        if (X < 0 || Y < 0 || X >= TW || Y >= TH) continue;
        const k = (u ? 1 : 2) * (v ? 1 : 2);
        s += b[Y * TW + X] * k;
        n += k;
      }
      o[y * TW + x] = s / n;
    }
    let m = 0;
    o.forEach((v) => {
      m += v;
    });
    m /= o.length;
    let q = 0;
    for (let i = 0; i < o.length; i++) {
      o[i] -= m;
      q += o[i] * o[i];
    }
    q = Math.sqrt(q) || 1;
    for (let i = 0; i < o.length; i++) o[i] /= q;
    return o;
  }
  function sablon() {
    if (SAB) return SAB;
    SAB = [];
    const c = document.createElement("canvas");
    c.width = c.height = 90;
    const x = c.getContext("2d", { willReadFrequently: true });
    ["Arial", "Roboto", "Calibri", "Verdana", "Tahoma", "Trebuchet MS", "Times New Roman", "Georgia", "Cambria", "Courier New", "Nunito", "sans-serif", "serif"].forEach((f) => ["400", "700"].forEach((k) => {
      "0123456789ABCDE".split("").forEach((h) => {
        x.fillStyle = "#fff";
        x.fillRect(0, 0, 90, 90);
        x.fillStyle = "#000";
        x.font = "".concat(k, ' 60px "').concat(f, '", ').concat(/Times|Georgia|Cambria|^serif/.test(f) ? "serif" : "sans-serif");
        x.fillText(h, 18, 66);
        const d = x.getImageData(0, 0, 90, 90).data;
        let x0 = 90, x1 = 0, y0 = 90, y1 = 0;
        for (let i = 0; i < 8100; i++) if (d[i * 4] < 128) {
          const X = i % 90, Y = i / 90 | 0;
          if (X < x0) x0 = X;
          if (X > x1) x1 = X;
          if (Y < y0) y0 = Y;
          if (Y > y1) y1 = Y;
        }
        const w = x1 - x0 + 1, hh = y1 - y0 + 1, v = kare((u, t) => 1 - d[((y0 + t) * 90 + x0 + u) * 4] / 255, w, hh);
        if (!SAB.some((s) => s.h === h && s.v.reduce((a, q, i) => a + q * v[i], 0) > 0.995)) SAB.push({ h, v, o: w / hh });
      });
    }));
    return SAB;
  }
  function bombe(G, W, k, es) {
    es = es || 0.33;
    const h = k.y1 - k.y0, w = k.x1 - k.x0, or = (a2, b) => {
      let s = 0, n = 0;
      for (let y = k.y0 + Math.floor(h * a2); y < k.y0 + Math.ceil(h * b); y++) for (let x = k.x0; x < k.x1; x++) {
        const v = 255 - G[y * W + x];
        if (v > 60) {
          s += (x - k.x0 + 0.5) * v;
          n += v;
        }
      }
      return n ? s / n / w : 0.5;
    }, u = or(0, 0.16), m = or(0.4, 0.6), a = or(0.84, 1);
    return m - u > es && m - a > es ? 1 : u - m > es && a - m > es ? -1 : 0;
  }
  function tani(G, W, k, yalniz, r) {
    const w0 = k.x1 - k.x0, h0 = k.y1 - k.y0, w = r % 2 ? h0 : w0, h = r % 2 ? w0 : h0, al = !r ? (x, y) => G[(k.y0 + y) * W + k.x0 + x] : r === 1 ? (x, y) => G[(k.y0 + h0 - 1 - x) * W + k.x0 + y] : r === 2 ? (x, y) => G[(k.y0 + h0 - 1 - y) * W + k.x0 + w0 - 1 - x] : (x, y) => G[(k.y0 + x) * W + k.x0 + w0 - 1 - y];
    if (w < 2 || h < 5) return ["", 0, 0];
    if (w < h * 0.5 && !(yalniz && !yalniz.includes("1"))) {
      let en2 = 0;
      for (let x = 0; x < w; x++) {
        let n = 0;
        for (let y = 0; y < h; y++) if (Math.min(al(x, y), x ? al(x - 1, y) : 255, x < w - 1 ? al(x + 1, y) : 255) < 170) n++;
        if (n > en2) en2 = n;
      }
      if (en2 > h * 0.88 && (w < h * 0.42 || k.n < w * h * 0.62)) return ["1", 0.9, 0.3];
    }
    const v = kare((x, y) => 1 - al(x, y) / 255, w, h), o = w / h, en = {};
    sablon().forEach((s) => {
      if (yalniz && !yalniz.includes(s.h)) return;
      let b = 0;
      for (let i = 0; i < v.length; i++) b += v[i] * s.v[i];
      b -= Math.max(0, Math.abs(Math.log(o / s.o)) - 0.12) * 0.5;
      if (!(en[s.h] >= b)) en[s.h] = b;
    });
    const l = Object.keys(en).sort((a, b) => en[b] - en[a]);
    return [l[0], en[l[0]], en[l[0]] - (l[1] ? en[l[1]] : 0)];
  }
  function bilesen(G, w, h) {
    const E = new Int32Array(w * h).fill(-1), U = [], kok = (i) => {
      while (U[i] !== i) {
        U[i] = U[U[i]];
        i = U[i];
      }
      return i;
    }, B = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (G[i] >= 188) continue;
      let e = -1;
      for (const j of [x ? i - 1 : -1, y ? i - w : -1, x && y ? i - w - 1 : -1, y && x < w - 1 ? i - w + 1 : -1]) if (j >= 0 && E[j] >= 0) {
        const r = kok(E[j]);
        if (e < 0) e = r;
        else if (r !== e) {
          const a = Math.min(r, e), b = Math.max(r, e);
          U[b] = a;
          e = a;
        }
      }
      if (e < 0) {
        e = U.length;
        U.push(e);
      }
      E[i] = e;
    }
    const K = /* @__PURE__ */ new Map();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const e = E[y * w + x];
      if (e < 0) continue;
      const r = kok(e);
      let k = K.get(r);
      if (!k) {
        k = { x0: x, x1: x, y0: y, y1: y, n: 0 };
        K.set(r, k);
        B.push(k);
      }
      if (x < k.x0) k.x0 = x;
      if (x > k.x1) k.x1 = x;
      if (y > k.y1) k.y1 = y;
      k.n++;
    }
    B.forEach((k) => {
      k.x1++;
      k.y1++;
    });
    return B;
  }
  function kelimeler(t) {
    const { G, w, h } = t, B = bilesen(G, w, h).filter((k) => {
      const y = k.y1 - k.y0, x = k.x1 - k.x0;
      return y >= 9 && y < h * 0.12 && x < y * 1.6 && x > y * 0.1 && k.n > x * y * 0.13;
    });
    if (B.length < 12) return [];
    const say = {};
    B.forEach((k) => {
      const b = Math.round(Math.log2(k.y1 - k.y0) * 4);
      say[b] = (say[b] || 0) + 1;
    });
    const enb = Number(Object.keys(say).sort((a, b) => say[b] + (say[+b + 1] || 0) + (say[+b - 1] || 0) - (say[a] + (say[+a + 1] || 0) + (say[+a - 1] || 0)))[0]), H = Math.pow(2, enb / 4), K = B.filter((k) => {
      const y = k.y1 - k.y0, x = k.x1 - k.x0;
      return y > H * 0.58 && y < H * 1.45 && !(x < y * 0.5 && (y > H * 1.24 || bombe(G, w, k, y > H * 1.12 ? 0.16 : 0.33)));
    }).sort((a, b) => a.x0 - b.x0);
    K.forEach((k) => {
      [k.c, k.s, k.f] = tani(G, w, k);
    });
    const O = [];
    K.forEach((k) => {
      let en = null;
      O.forEach((o) => {
        const s = o[o.length - 1], a = k.x0 - s.x1;
        if (a > -H * 0.3 && a < H * 0.42 && Math.abs((s.y0 + s.y1) / 2 - (k.y0 + k.y1) / 2) < H * 0.4 && (!en || s.x1 > en[en.length - 1].x1)) en = o;
      });
      if (en) en.push(k);
      else O.push([k]);
    });
    const W = [], yaz = (l) => {
      const c = l.map((k) => k.c).join("");
      W.push({ t: c, x0: l[0].x0, x1: l[l.length - 1].x1, y0: Math.min(...l.map((k) => k.y0)), y1: Math.max(...l.map((k) => k.y1)), g: Math.min(...l.map((k) => guven(k.s, k.f))), kr: l });
    };
    O.forEach((o) => {
      const c = o.map((k) => k.c).join(""), kotu = o.filter((k) => k.s < 0.74).length;
      if (o.length > 4 || kotu > o.length * 0.34) return;
      const m = c.match(/^(\d{0,3})([A-E]?)$/);
      if (m) {
        if (m[1]) yaz(o.slice(0, m[1].length));
        if (m[2]) yaz(o.slice(m[1].length));
        return;
      }
      if (o.length <= 4 && o.length > 1) {
        const son = o[o.length - 1], r = tani(G, w, son, "ABCDE"), n = o.slice(0, -1).map((k) => {
          const q = tani(G, w, k, "0123456789");
          k.c = q[0];
          k.s = q[1];
          k.f = q[2];
          return q[1];
        });
        if (Math.min(...n) > 0.7 && r[1] > 0.7 && o.length > 1) {
          yaz(o.slice(0, -1));
          son.c = r[0];
          son.s = r[1];
          son.f = r[2];
          yaz([son]);
        }
      }
    });
    W.H = H;
    return W;
  }
  const guven = (s, f) => Math.max(0, Math.min(100, Math.round(Math.min((s - 0.66) / 0.22, (f + 0.02) / 0.1) * 100)));
  function bosDoldur(r, t, K) {
    const Z = r.Z || [], H = r.H;
    Z.forEach((z) => {
      if (!z.v || z.l.length < 6) return;
      for (let i = 1; i < z.l.length; i++) {
        const a = z.l[i - 1], b = z.l[i], at = b.n - a.n;
        if (at < 2 || Math.abs((b.hx - a.hx) / at) > H * 9 || Math.abs((b.y - a.y) / at) > H * 5 || Math.abs(b.hx - a.hx) > H * 1.6 && Math.abs(b.y - a.y) > H * 1.2) continue;
        const yeni = [];
        for (let q = 1; q < at; q++) {
          const x = a.hx + (b.hx - a.hx) * q / at, y = a.y + (b.y - a.y) * q / at, k = K.filter((k2) => Math.abs((k2.x0 + k2.x1) / 2 - x) < H * 0.8 && Math.abs((k2.y0 + k2.y1) / 2 - y) < H * 0.6).sort((m, n) => Math.abs((m.x0 + m.x1) / 2 - x) - Math.abs((n.x0 + n.x1) / 2 - x))[0];
          if (!k) continue;
          const u = tani(t.G, t.w, k, "ABCDE");
          if (u[1] > 0.7) yeni.push({ n: a.n + q, h: u[0], x, y, hx: x, b: k, g: Math.min(70, guven(u[1], u[2])) });
        }
        z.l.splice(i, 0, ...yeni);
        i += yeni.length;
      }
    });
  }
  function durus(tam) {
    const t = bgTemizle(bgOlcek(tam, tam.width, tam.height, 1500)), E = Math.max(t.w, t.h), uz = (k) => Math.max(k.x1 - k.x0, k.y1 - k.y0), B = bilesen(t.G, t.w, t.h).filter((k) => {
      const x = k.x1 - k.x0, y = k.y1 - k.y0;
      return uz(k) >= 7 && uz(k) < E * 0.07 && Math.min(x, y) >= 2 && k.n > x * y * 0.13;
    });
    if (B.length < 12) return 0;
    const H = med(B.map(uz)), S = B.filter((k) => uz(k) > H * 0.6 && uz(k) < H * 1.5).slice(0, 900), kt = H * 0.3, N = Math.ceil(E * 3 / kt), puan = (a) => {
      const c = Math.cos(a), n = Math.sin(a), X = new Uint16Array(N), Y = new Uint16Array(N), o = N >> 1;
      let p = 0;
      S.forEach((k) => {
        const x = ox(k) - t.w / 2, y = oy(k) - t.h / 2;
        X[o + Math.round((x * c + y * n) / kt)]++;
        Y[o + Math.round((y * c - x * n) / kt)]++;
      });
      for (let i = 0; i < N; i++) p += X[i] * X[i] + Y[i] * Y[i];
      return p;
    };
    let ea = 0, ep = puan(0) * 1.01;
    const bak = (a) => {
      const p = puan(a);
      if (p > ep) {
        ep = p;
        ea = a;
      }
    };
    for (let a = -0.2; a <= 0.2; a += 5e-3) bak(a);
    const m = ea;
    for (let i = -5; i <= 5; i++) bak(m + i * 1e-3);
    const L = S.filter((k) => {
      const o = (k.x1 - k.x0) / (k.y1 - k.y0);
      return o > 0.4 && o < 2.5;
    }), adim = Math.max(1, Math.floor(L.length / 90));
    let yon = 0, yp = -1;
    for (let r = 0; r < 4; r++) {
      let p = 0, n = 0;
      for (let i = 0; i < L.length; i += adim) {
        p += tani(t.G, t.w, L[i], null, r)[1];
        n++;
      }
      p = p / Math.max(1, n) + (r ? 0 : 0.015);
      if (p > yp) {
        yp = p;
        yon = r;
      }
    }
    return yon * Math.PI / 2 - ea;
  }
  function tuval(tam, g, set, o) {
    return __async(this, null, function* () {
      o = o || {};
      const top = g.reduce((a, x) => a + x.n, 0), don = durus(tam);
      let ham = bgOlcek(tam, tam.width, tam.height, 2600);
      if (Math.abs(don) > 2e-3) ham = bgCevir(ham, don);
      yield new Promise((r2) => setTimeout(r2, 0));
      const hizli = (c) => {
        const t2 = bgTemizle(c), W2 = kelimeler(t2), r2 = coz(W2, g, set, o);
        if (r2.Z && r2.Z.length) {
          const K = [].concat(...W2.map((k) => k.kr || [])).concat(bilesen(t2.G, t2.w, t2.h).filter((k) => {
            const y = k.y1 - k.y0;
            return y > (W2.H || 10) * 0.7 && y < (W2.H || 10) * 1.5;
          }));
          bosDoldur(r2, t2, K);
          const D = sonuc(r2.Z, [], W2, r2.H, g, set, o);
          D.t = t2;
          D.ham = c;
          return D;
        }
        r2.t = t2;
        r2.ham = c;
        return r2;
      };
      let iyi = hizli(ham);
      const tamam = (r2) => r2.length && r2[0].n >= top * 0.985 && r2[0].g.filter((x) => x < 0.35).length <= top * 0.04 && !(o.hepsi && r2[0].tut != null && r2[0].tut < 0.4);
      if (tamam(iyi)) return iyi;
      if (o.iptal && o.iptal()) return [];
      if (o.yalnizHizli) return iyi;
      if (o.durum) o.durum("Harfleri okuyorum…");
      let W;
      try {
        W = yield bgKelime(iyi.t.c, "6");
      } catch (e) {
        if (iyi.length) return iyi;
        throw e;
      }
      if (o.iptal && o.iptal()) return [];
      const t = iyi.t, H = med(W.map((k) => k.y1 - k.y0)) || 20, r = coz(W, g, set, o);
      (r.Z || []).forEach((z) => z.l.forEach((p) => {
        const b = p.b, u = tani(t.G, t.w, dar(t, b), "ABCDE");
        if (u[1] > 0.7) {
          if (u[0] !== p.h) {
            if (u[1] > 0.8 && u[2] > 0.05) p.h = u[0];
            p.g = 25;
          } else p.g = Math.max(p.g, guven(u[1], u[2]));
        }
      }));
      if (r.Z) {
        bosDoldur(r, t, bilesen(t.G, t.w, t.h).filter((k) => {
          const y = k.y1 - k.y0;
          return y > H * 0.55 && y < H * 1.5;
        }));
        const D = sonuc(r.Z, [], W, r.H || H, g, set, o);
        D.ham = iyi.ham;
        if (o.hepsi) return D.length && (!iyi.length || (D[0].tut || 0) > (iyi[0].tut || 0) || D.length > iyi.length) ? D : iyi;
        const b = birles(iyi, D);
        b.ham = iyi.ham;
        return b;
      }
      return iyi.length ? iyi : r;
    });
  }
  function dar(t, b) {
    const x0 = Math.max(0, Math.floor(b.x0) - 1), x1 = Math.min(t.w, Math.ceil(b.x1) + 1), y0 = Math.max(0, Math.floor(b.y0) - 1), y1 = Math.min(t.h, Math.ceil(b.y1) + 1);
    let a = x1, c = x0, d = y1, e = y0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (t.G[y * t.w + x] < 150) {
      if (x < a) a = x;
      if (x > c) c = x;
      if (y < d) d = y;
      if (y > e) e = y;
    }
    return { x0: a, x1: Math.max(a, c + 1), y0: d, y1: Math.max(d, e + 1) };
  }
  function birles(A, B) {
    if (!A.length) return B;
    if (!B.length) return A;
    const a = A[0], b = B[0], n = a.a.length;
    let es = 0, or = 0;
    for (let i = 0; i < n; i++) if (a.a[i] !== "." && b.a[i] !== ".") {
      or++;
      if (a.a[i] === b.a[i]) es++;
    }
    if (or > 5 && es / or < 0.5) return a.p >= b.p ? A : B;
    const y = [], g = [];
    for (let i = 0; i < n; i++) {
      const p = a.a[i], q = b.a[i];
      if (p === q) {
        y.push(p);
        g.push(p === "." ? 0 : Math.max(a.g[i], b.g[i], 0.8));
      } else if (p === "." || q === ".") {
        y.push(p === "." ? q : p);
        g.push(p === "." ? b.g[i] : a.g[i]);
      } else {
        y.push(a.g[i] >= b.g[i] ? p : q);
        g.push(0.2);
      }
    }
    return [{ a: y.join(""), g, n: y.filter((x) => x !== ".").length, p: Math.max(a.p, b.p), ku: Object.assign({}, b.ku, a.ku), kt: Object.assign({}, a.kt, b.kt) }];
  }
  function dosya(f, g, set, o) {
    return __async(this, null, function* () {
      yield loadJS("js/belge.js");
      if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name || "")) return pdf(f, g, set, o);
      const c = yield bgResim(f);
      return tuval(c, g, set, o);
    });
  }
  return { sorular, coz, metin, pdf, tuval, dosya, ciftler, zincir, kelimeler, tani, bilesen };
})();
