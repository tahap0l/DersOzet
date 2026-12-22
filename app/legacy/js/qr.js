/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const QRK = (() => {
  const EC = [0, [10, [1, 16]], [16, [1, 28]], [26, [1, 44]], [18, [2, 32]], [24, [2, 43]], [16, [4, 27]], [18, [4, 31]], [22, [2, 38], [2, 39]], [22, [3, 36], [2, 37]], [26, [4, 43], [1, 44]]];
  const HZ = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const E = new Uint8Array(512), L = new Uint8Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    E[i] = E[i + 255] = x;
    L[x] = i;
    x <<= 1;
    if (x & 256) x ^= 285;
  }
  function duzeltme(d, n) {
    let g = [1];
    for (let i = 0; i < n; i++) {
      const y = new Array(g.length + 1).fill(0);
      g.forEach((v, j) => {
        y[j] ^= v;
        if (v) y[j + 1] ^= E[L[v] + i];
      });
      g = y;
    }
    const r = new Array(n).fill(0);
    d.forEach((b) => {
      const f = b ^ r.shift();
      r.push(0);
      if (f) {
        for (let j = 0; j < n; j++) if (g[j + 1]) r[j] ^= E[L[g[j + 1]] + L[f]];
      }
    });
    return r;
  }
  const veriBoy = (v) => EC[v].slice(1).reduce((t, [a, b]) => t + a * b, 0);
  function baytlar(metin) {
    const d = new TextEncoder().encode(metin);
    let v = 1;
    while (v < 11 && (v > 9 ? 20 : 12) + d.length * 8 > veriBoy(v) * 8) v++;
    if (v > 10) throw new Error("kare kod için uzun metin");
    const bit = [], yaz = (x, n2) => {
      for (let i = n2 - 1; i >= 0; i--) bit.push(x >> i & 1);
    };
    yaz(4, 4);
    yaz(d.length, v > 9 ? 16 : 8);
    d.forEach((b) => yaz(b, 8));
    const top = veriBoy(v) * 8;
    yaz(0, Math.min(4, top - bit.length));
    while (bit.length % 8) bit.push(0);
    const B = [];
    for (let i = 0; i < bit.length; i += 8) B.push(parseInt(bit.slice(i, i + 8).join(""), 2));
    for (let i = 0; B.length < veriBoy(v); i++) B.push(i % 2 ? 17 : 236);
    const V = [], D = [], n = EC[v][0], out = [];
    let y = 0;
    EC[v].slice(1).forEach(([a, b]) => {
      for (let i = 0; i < a; i++) {
        const p = B.slice(y, y += b);
        V.push(p);
        D.push(duzeltme(p, n));
      }
    });
    const uz = Math.max(...V.map((x) => x.length));
    for (let i = 0; i < uz; i++) V.forEach((x) => {
      if (i < x.length) out.push(x[i]);
    });
    for (let i = 0; i < n; i++) D.forEach((x) => out.push(x[i]));
    return { v, out };
  }
  const MASKE = [(r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2 === 0, (r, c) => r * c % 2 + r * c % 3 === 0, (r, c) => (r * c % 2 + r * c % 3) % 2 === 0, (r, c) => ((r + c) % 2 + r * c % 3) % 2 === 0];
  function ceza(m, n) {
    let t = 0, koyu = 0;
    const al = (i, j, d) => d ? m[j * n + i] : m[i * n + j];
    for (let d = 0; d < 2; d++) for (let i = 0; i < n; i++) {
      let s = 0, o = -1, g = "";
      for (let j = 0; j < n; j++) {
        const x = al(i, j, d);
        if (x === o) {
          s++;
          if (s === 5) t += 3;
          else if (s > 5) t++;
        } else {
          o = x;
          s = 1;
        }
        g += x;
      }
      for (let j = 0; j + 11 <= n; j++) {
        const q = g.substr(j, 11);
        if (q === "10111010000" || q === "00001011101") t += 40;
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const x = m[i * n + j];
      koyu += x;
      if (i && j && x === m[i * n + j - 1] && x === m[(i - 1) * n + j] && x === m[(i - 1) * n + j - 1]) t += 3;
    }
    return t + Math.floor(Math.abs(koyu * 20 - n * n * 10) / (n * n)) * 10;
  }
  function kare(metin) {
    const { v, out } = baytlar(metin), n = 17 + 4 * v, m = new Uint8Array(n * n), s = new Uint8Array(n * n), koy = (x, y, d) => {
      if (x < 0 || y < 0 || x >= n || y >= n) return;
      m[y * n + x] = d ? 1 : 0;
      s[y * n + x] = 1;
    };
    for (let i2 = 0; i2 < n; i2++) {
      koy(6, i2, i2 % 2 === 0);
      koy(i2, 6, i2 % 2 === 0);
    }
    [[3, 3], [n - 4, 3], [3, n - 4]].forEach(([x, y]) => {
      for (let a = -4; a < 5; a++) for (let b = -4; b < 5; b++) {
        const u = Math.max(Math.abs(a), Math.abs(b));
        koy(x + a, y + b, u !== 2 && u !== 4);
      }
    });
    HZ[v].forEach((x, i2, l) => l.forEach((y, j) => {
      const k = l.length - 1;
      if (!i2 && !j || !i2 && j === k || i2 === k && !j) return;
      for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) koy(x + a, y + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
    }));
    if (v > 6) {
      let r = v;
      for (let i2 = 0; i2 < 12; i2++) r = r << 1 ^ (r >>> 11) * 7973;
      const b = v << 12 | r;
      for (let i2 = 0; i2 < 18; i2++) {
        const x = n - 11 + i2 % 3, y = Math.floor(i2 / 3);
        koy(x, y, b >> i2 & 1);
        koy(y, x, b >> i2 & 1);
      }
    }
    const bicim = (k) => {
      let r = k;
      for (let i2 = 0; i2 < 10; i2++) r = r << 1 ^ (r >>> 9) * 1335;
      const b = (k << 10 | r) ^ 21522, q = (i2) => b >> i2 & 1;
      for (let i2 = 0; i2 < 6; i2++) koy(8, i2, q(i2));
      koy(8, 7, q(6));
      koy(8, 8, q(7));
      koy(7, 8, q(8));
      for (let i2 = 9; i2 < 15; i2++) koy(14 - i2, 8, q(i2));
      for (let i2 = 0; i2 < 8; i2++) koy(n - 1 - i2, 8, q(i2));
      for (let i2 = 8; i2 < 15; i2++) koy(8, n - 15 + i2, q(i2));
      koy(8, n - 8, 1);
    };
    bicim(0);
    let i = 0;
    for (let x = n - 1; x > 0; x -= 2) {
      if (x === 6) x = 5;
      const yukari = (x + 1 & 2) === 0;
      for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) {
        const c = x - j, r = yukari ? n - 1 - k : k;
        if (s[r * n + c]) continue;
        m[r * n + c] = i < out.length * 8 ? out[i >> 3] >> 7 - (i & 7) & 1 : 0;
        i++;
      }
    }
    let en = 1e9, iyi = null;
    const ham = m.slice();
    for (let k = 0; k < 8; k++) {
      m.set(ham);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!s[r * n + c] && MASKE[k](r, c)) m[r * n + c] ^= 1;
      bicim(k);
      const p = ceza(m, n);
      if (p < en) {
        en = p;
        iyi = m.slice();
      }
    }
    return { n, m: iyi, v };
  }
  function svg(metin, ad) {
    const { n, m } = kare(metin);
    let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!m[y * n + x]) continue;
      let k = 1;
      while (x + k < n && m[y * n + x + k]) k++;
      d += "M".concat(x + 4, " ").concat(y + 4, "h").concat(k, "v1h-").concat(k, "z");
      x += k;
    }
    return '<svg class="qr" viewBox="0 0 '.concat(n + 8, " ").concat(n + 8, '" role="img" aria-label="').concat(ad || "Kare kod", '" shape-rendering="crispEdges"><path fill="#fff" stroke="none" d="M0 0h').concat(n + 8, "v").concat(n + 8, 'H0z"/><path fill="#1D1436" stroke="none" d="').concat(d, '"/></svg>');
  }
  return { kare, svg };
})();
