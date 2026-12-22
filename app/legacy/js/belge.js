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
const BG = { w: null, no: 0, cv: null, url: "", ilerle: null, sec: null };
const bgYol = (p) => new URL("vendor/ocr/" + p, document.baseURI).href;
const bgDuz = (s) => String(s).toLocaleUpperCase("tr").replace(/[ÇĞİÖŞÜÂÎÛ]/g, (c) => ({ Ç: "C", Ğ: "G", İ: "I", Ö: "O", Ş: "S", Ü: "U", Â: "A", Î: "I", Û: "U" })[c]);
const bgHarf = (s) => bgDuz(s).replace(/[^A-Z]/g, "");
const BG_DERS = [
  ["TURKDILIVEEDEBIYATISOSYALBILIMLER", "Edebiyat ve Sosyal 1", "AYT"],
  ["TURKDILIVEEDEBIYATI", "Edebiyat", "AYT"],
  ["TURKDILIEDEBIYATI", "Edebiyat", "AYT"],
  ["TDEDEBIYATI", "Edebiyat", "AYT"],
  ["TURKEDEBIYATI", "Edebiyat", "AYT"],
  ["EDEBIYATSOSYAL", "Edebiyat ve Sosyal 1", "AYT"],
  ["EDEBIYAT", "Edebiyat", "AYT"],
  ["EDB", "Edebiyat", "AYT"],
  ["TDE", "Edebiyat", "AYT"],
  ["TURKCE", "Türkçe", "TYT"],
  ["TUR", "Türkçe", "TYT"],
  ["TEMELMATEMATIK", "Matematik", "TYT"],
  ["MATEMATIK", "Matematik", ""],
  ["MAT", "Matematik", ""],
  ["GEOMETRI", "Geometri", ""],
  ["GEO", "Geometri", ""],
  ["SOSYALBILIMLER", "Sosyal Bilimler", ""],
  ["SOSYALBIL", "Sosyal Bilimler", ""],
  ["SOSYAL", "Sosyal Bilimler", ""],
  ["SOS", "Sosyal Bilimler", ""],
  ["FENBILIMLERI", "Fen Bilimleri", ""],
  ["FENBIL", "Fen Bilimleri", ""],
  ["FEN", "Fen Bilimleri", ""],
  ["TARIH", "Tarih", ""],
  ["TAR", "Tarih", ""],
  ["COGRAFYA", "Coğrafya", ""],
  ["COG", "Coğrafya", ""],
  ["FELSEFEGRUBU", "Felsefe", "AYT"],
  ["FELSEFE", "Felsefe", ""],
  ["FEL", "Felsefe", ""],
  ["DINKULTURUVEAHLAKBILGISI", "Din Kültürü", ""],
  ["DINKULTURUAHLAKBILGISI", "Din Kültürü", ""],
  ["DINKULTVEAHLAKBIL", "Din Kültürü", ""],
  ["DINKULTURU", "Din Kültürü", ""],
  ["DINKULT", "Din Kültürü", ""],
  ["DKAB", "Din Kültürü", ""],
  ["DIN", "Din Kültürü", ""],
  ["FIZIK", "Fizik", ""],
  ["FIZ", "Fizik", ""],
  ["KIMYA", "Kimya", ""],
  ["KIM", "Kimya", ""],
  ["BIYOLOJI", "Biyoloji", ""],
  ["BIY", "Biyoloji", ""],
  ["YABANCIDIL", "İngilizce", "YDT"],
  ["INGILIZCE", "İngilizce", "YDT"],
  ["ING", "İngilizce", "YDT"],
  ["TOPLAM", "Toplam", ""],
  ["GENELTOPLAM", "Toplam", ""]
];
const BG_MAX = { "Türkçe": 40, Matematik: 40, Geometri: 12, "Sosyal Bilimler": 40, "Fen Bilimleri": 40, "Edebiyat ve Sosyal 1": 40, "Sosyal 2": 40, Edebiyat: 24, Tarih: 11, "Coğrafya": 11, Felsefe: 12, "Din Kültürü": 6, Fizik: 14, Kimya: 13, Biyoloji: 13, "İngilizce": 80, Toplam: 200 };
const BG_S = { Fizik: { 7: "TYT", 14: "AYT" }, Kimya: { 7: "TYT", 13: "AYT" }, Biyoloji: { 6: "TYT", 13: "AYT" }, Tarih: { 5: "TYT", 10: "AYT", 11: "AYT" }, "Coğrafya": { 5: "TYT", 6: "AYT", 11: "AYT" }, Felsefe: { 5: "TYT", 12: "AYT" }, "Din Kültürü": { 5: "TYT", 6: "AYT" }, "Sosyal Bilimler": { 20: "TYT", 25: "TYT", 40: "AYT" }, "Fen Bilimleri": { 20: "TYT", 40: "AYT" } };
const BG_SUT = { SORU: "s", SORUSAYISI: "s", SORUS: "s", SS: "s", S: "s", DOGRU: "d", DOG: "d", D: "d", YANLIS: "y", YAN: "y", Y: "y", BOS: "b", B: "b", NET: "n", N: "n", NETI: "n" };
function bgFark(a, b, en) {
  if (Math.abs(a.length - b.length) > en) return en + 1;
  let o = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const y = [i];
    let k = i;
    for (let j = 1; j <= b.length; j++) {
      y[j] = Math.min(o[j] + 1, y[j - 1] + 1, o[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      k = Math.min(k, y[j]);
    }
    if (k > en) return en + 1;
    o = y;
  }
  return o[b.length];
}
function bgSatirlar(w) {
  const R = [];
  w.filter((k) => k.t.trim()).sort((a, b) => a.x0 - b.x0).forEach((k) => {
    const m = (k.y0 + k.y1) / 2, h = Math.max(6, k.y1 - k.y0);
    let en = null, ef = 1e9;
    R.forEach((r) => {
      const s = r[r.length - 1], f = Math.abs((s.y0 + s.y1) / 2 - m), t = Math.min(h, s.y1 - s.y0) * 0.55 + Math.max(0, k.x0 - s.x1) * 6e-3;
      if (f < t && f < ef && k.x0 > s.x0) {
        en = r;
        ef = f;
      }
    });
    if (en) en.push(k);
    else R.push([k]);
  });
  const y = (r) => r.reduce((a, k) => a + k.y0 + k.y1, 0) / r.length;
  return R.sort((a, b) => y(a) - y(b));
}
function bgDersler(r) {
  const out = [];
  let i = 0;
  while (i < r.length) {
    let en = null, h = "";
    for (let j2 = i; j2 < Math.min(r.length, i + 7); j2++) {
      const p = bgHarf(r[j2].t);
      if (j2 > i && /\d/.test(r[j2].t) && !p) break;
      if (j2 === i && !p) break;
      h += p;
      if (h.length > 36) break;
      for (const D of BG_DERS) {
        const k = D[0], t = k.length >= 9 ? 2 : k.length >= 5 ? 1 : 0;
        if (Math.abs(h.length - k.length) > t) continue;
        const u = bgFark(h, k, t), puan = k.length - u * 2;
        if (u <= t && (!en || puan > en.puan)) en = { D, j: j2, puan };
      }
    }
    if (!en || en.D[0].length < 4 && /^LISE/.test(bgHarf((r[en.j + 1] || { t: "" }).t))) {
      i++;
      continue;
    }
    let ad = en.D[1], set = en.D[2], j = en.j;
    const s = r[j], son = bgDuz(s.t).match(/[^\d]([12])$/), n = r[j + 1];
    let ek = son ? son[1] : "";
    if (!ek && n && /^[-–]?[12]$/.test(n.t) && /^(Tarih|Coğrafya|Sosyal Bilimler|Edebiyat ve Sosyal 1)$/.test(ad) && n.x0 - s.x1 < (s.y1 - s.y0) * 0.75) {
      ek = n.t.slice(-1);
      j++;
    }
    if (ek) {
      if (ad === "Sosyal Bilimler") {
        ad = ek === "2" ? "Sosyal 2" : "Edebiyat ve Sosyal 1";
        set = "AYT";
      } else if (/^(Tarih|Coğrafya)$/.test(ad)) {
        set = "AYT";
        if (ek === "2") ad += "-2";
      }
    }
    out.push({ ad, set, i, j, x: (r[i].x0 + s.x1) / 2, x0: r[i].x0, x1: r[j].x1 });
    i = j + 1;
  }
  return out;
}
function bgSayi(k) {
  let t = k.t.replace(/[|[\]{}()_'"`:;%*=~“”‘’]/g, "").replace(/^[.,]+|[.,]+$/g, ""), et = "";
  const x = (k.x0 + k.x1) / 2;
  if (!t) return null;
  if (/^[-–—]+$/.test(t)) return { v: [0], o: 0, et, x, bos: 1 };
  let m = t.match(/^([A-Za-zÇĞİÖŞÜçğıöşü]{1,7})[.\-]?(\d[\d.,]*)$/);
  if (m && BG_SUT[bgHarf(m[1])] && !/^[OISZ]$/i.test(m[1])) {
    et = BG_SUT[bgHarf(m[1])];
    t = m[2];
  } else {
    m = t.match(/^(-?\d[\d.,]*)([A-Za-zÇĞİÖŞÜçğıöşü]{1,7})$/);
    if (m && BG_SUT[bgHarf(m[2])] && !/^[OISZ]$/.test(m[2])) {
      et = BG_SUT[bgHarf(m[2])];
      t = m[1];
    }
  }
  if (/^[Oo]$/.test(t)) t = "0";
  else if (/\d/.test(t)) t = t.replace(/[OoQD]/g, "0").replace(/[lIİı!]/g, "1").replace(/S/g, "5").replace(/Z/g, "2").replace(/B/g, "8");
  t = t.replace(/[–—]/g, "-").replace(",", ".");
  if (!/^-?\d{1,4}(\.\d{1,3})?$/.test(t)) return null;
  const n = Number(t), o = (t.split(".")[1] || "").length, h = t.replace(/^-/, "");
  return { v: !o && h.length >= 3 ? [n, n / 10, n / 100] : [n], o, et, x };
}
const bgTam = (v) => v >= 0 && Math.abs(v - Math.round(v)) < 1e-9;
function bgCoz(N, H, en) {
  const et = {};
  N.forEach((a2) => {
    if (a2.et && et[a2.et] == null) et[a2.et] = a2.v[0];
  });
  if (et.d != null && (et.y != null || et.n != null)) {
    const y = et.y != null ? et.y : Math.round((et.d - et.n) * 4);
    if (bgTam(et.d) && bgTam(y) && et.d + y <= en) return { d: et.d, y, s: et.s, bak: et.n != null && Math.abs(et.d - y / 4 - et.n) > 0.06 };
  }
  const S = {};
  if (H && H.length > 1) {
    const ara = Math.min(...H.slice(1).map((h, i) => h.x - H[i].x));
    N.forEach((a2) => {
      const h = H.reduce((m, y) => !m || Math.abs(y.x - a2.x) < Math.abs(m.x - a2.x) ? y : m, null);
      if (Math.abs(h.x - a2.x) < Math.max(ara * 0.62, 14) && !S[h.k]) S[h.k] = a2;
    });
  }
  let iyi = null;
  for (let i = 0; i < N.length; i++) for (let j = i + 1; j <= Math.min(i + 2, N.length - 1); j++) for (let k = j + 1; k <= Math.min(j + 3, N.length - 1); k++) for (const d of N[i].v) for (const y of N[j].v) for (const n of N[k].v) {
    if (!bgTam(d) || !bgTam(y) || d + y > en || Math.abs(d - y / 4 - n) > (N[k].o === 1 ? 0.051 : 0.011)) continue;
    let p = 10 - i * 0.6 + (j === i + 1 ? 2 : 0), s = null;
    const ara = N.slice(j + 1, k).map((a2) => a2.v[0]);
    if (i && N[i - 1].v[0] >= d + y && N[i - 1].v[0] <= en && ara.concat([0]).some((b) => N[i - 1].v[0] === d + y + b)) {
      s = N[i - 1].v[0];
      p += 8;
    }
    if (S.d === N[i]) p += 4;
    if (S.y === N[j]) p += 4;
    if (S.n === N[k]) p += 3;
    if (S.d && S.d !== N[i]) p -= 5;
    if (!d && !y) p -= 6;
    if (n !== N[k].v[0]) p -= 1;
    if (s == null && ara.length === 1) s = d + y + ara[0];
    if (s == null && S.s) s = S.s.v[0];
    if (!iyi || p > iyi.p) iyi = { d, y, n, s, p, bak: false };
  }
  if (iyi && (iyi.p >= 9 || S.d)) return iyi;
  const v = {};
  Object.keys(S).forEach((k) => {
    v[k] = S[k].v[0];
  });
  const aday = [];
  if (v.d != null && v.y != null) aday.push([v.d, v.y]);
  if (v.d != null && v.n != null) aday.push([v.d, Math.round((v.d - v.n) * 4)]);
  if (v.y != null && v.n != null) aday.push([Math.round(v.n + v.y / 4), v.y]);
  if (v.s != null && v.b != null && v.n != null) {
    const y = Math.round((v.s - v.b - v.n) * 0.8);
    aday.push([v.s - v.b - y, y]);
  }
  if (v.s != null && v.b != null && v.d != null) aday.push([v.d, v.s - v.b - v.d]);
  const puan = ([d, y]) => (d === v.d) + (y === v.y) + (v.n != null && Math.abs(d - y / 4 - v.n) < 0.06) * 1.5 + (v.s != null && v.b != null && d + y + v.b === v.s) * 1.5;
  const a = aday.filter(([d, y]) => bgTam(d) && bgTam(y) && d + y <= en).sort((x, y) => puan(y) - puan(x))[0];
  if (a) return { d: a[0], y: a[1], s: v.s, bak: puan(a) < 3.5 };
  for (let i = 0; i + 2 < N.length; i++) {
    const [s, d, y, b] = [0, 1, 2, 3].map((q) => N[i + q] ? N[i + q].v[0] : null);
    if (s && s <= en && bgTam(d) && bgTam(y) && b != null && d + y + b === s) return { d, y, s, bak: false };
    if (s && s <= en && bgTam(d) && bgTam(y) && d + y === s && N.length === 3) return { d, y, s, bak: true };
  }
  if (N.length === 2 && N[1].o && bgTam(N[0].v[0]) && bgTam((N[0].v[0] - N[1].v[0]) * 4) && N[0].v[0] + (N[0].v[0] - N[1].v[0]) * 4 <= en) return { d: N[0].v[0], y: (N[0].v[0] - N[1].v[0]) * 4, bak: true };
  if (N.length === 2 && bgTam(N[0].v[0]) && bgTam(N[1].v[0]) && N[0].v[0] + N[1].v[0] <= en) return { d: N[0].v[0], y: N[1].v[0], bak: true };
  return null;
}
const bgSutAd = (a) => BG_SUT[a] || a.length > 3 && (bgFark(a, "DOGRU", 1) < 2 ? "d" : bgFark(a, "YANLIS", 2) < 3 ? "y" : bgFark(a, "SORU", 1) < 2 ? "s" : "") || "";
const bgSutunlar = (r) => {
  const o = [];
  for (let i = 0; i < r.length; i++) {
    let a = bgHarf(r[i].t), k = !/\d/.test(r[i].t) && bgSutAd(a), j = i;
    if (a === "SORU" && r[i + 1] && /^SAY/.test(bgHarf(r[i + 1].t))) j = i + 1;
    if (k) {
      o.push({ k, x: (r[i].x0 + r[j].x1) / 2 });
      i = j;
    }
  }
  return o;
};
const bgSinav = (t) => {
  const s = [];
  if (/\bTYT\b|TEMEL ?YETERL/.test(t)) s.push("TYT");
  if (/\bAYT\b|ALAN ?YETERL/.test(t)) s.push("AYT");
  if (/\bYDT\b|YABANCI ?DIL ?TEST/.test(t)) s.push("YDT");
  return s.length === 1 ? s[0] : "";
};
function bgCozumle(sayfalar) {
  const D = [], top = [], M = [];
  let sec = "", cok = false;
  const ben = bgHarf(firstName(DB.d.profile.name || ""));
  sayfalar.forEach((w, si) => {
    const ilk = D.length;
    const R = bgSatirlar(w);
    let H = null, T = null;
    const bitir = () => {
      if (!T || !T.v.length) {
        T = null;
        return;
      }
      let v = T.v[0];
      if (T.v.length > 1) {
        const b = ben.length > 2 && T.v.filter((x) => x.ad.includes(ben));
        if (b && b.length === 1) v = b[0];
        else if (T.v.some((x) => x.ad.length > 5 && !/ORT|TOPLAM/.test(x.ad))) {
          cok = true;
          T = null;
          return;
        }
      }
      v.l.forEach((x) => D.push(x));
      T = null;
    };
    R.forEach((r, ri) => {
      const metin = r.map((k) => k.t).join(" "), duz = bgDuz(metin), L = bgDersler(r), sn = bgSinav(duz), H2 = bgSutunlar(r);
      M.push({ t: metin, h: Math.max(...r.map((k) => k.y1 - k.y0)) });
      const say = r.map(bgSayi).map((s, i) => s && Object.assign(s, { i })).filter(Boolean);
      if (L.filter((x) => x.ad !== "Toplam").length >= 3 && say.length < L.length) {
        bitir();
        L.forEach((y) => {
          y.y = r[0].y0;
        });
        T = { L, sub: null, v: [], sec: sn || sec };
        return;
      }
      if (T) {
        if (H2.length >= 4 && H2.length >= T.L.length && !say.length) {
          const G = [];
          H2.forEach((h) => {
            let g = G[G.length - 1];
            if (!g || g.some((y) => y.k === h.k)) G.push(g = []);
            g.push(h);
          });
          T.sub = G.map((g, i) => ({ L: G.length === T.L.length ? T.L[i] : T.L.reduce((m, x) => {
            const o = (g[0].x + g[g.length - 1].x) / 2;
            return !m || Math.abs(x.x - o) < Math.abs(m.x - o) ? x : m;
          }, null), g }));
          return;
        }
        const tur = bgSutAd(bgHarf(r[0].t + (/^SAY/.test(bgHarf((r[1] || { t: "" }).t)) ? "SAYISI" : "")));
        if (!tur && say.length >= T.L.length * 1.8) {
          const sub = T.sub || T.L.map((L2) => ({ L: L2, g: null })), hep = [].concat(...sub.map((s) => s.g ? s.g.map((h) => ({ h, s })) : [{ h: s.L, s }])), al = /* @__PURE__ */ new Map();
          say.forEach((a) => {
            const y = hep.reduce((m, q) => !m || Math.abs(q.h.x - a.x) < Math.abs(m.h.x - a.x) ? q : m, null);
            if (!al.has(y.s)) al.set(y.s, []);
            al.get(y.s).push(a);
          });
          const l2 = [];
          al.forEach((n, s) => {
            const c = bgCoz(n, s.g, BG_MAX[s.L.ad]);
            if (c) l2.push(Object.assign(c, { ad: s.L.ad, set: s.L.set, sec: T.sec, q: r[0].y0 + s.L.x / 1e4 }));
          });
          const ad = bgHarf(r.filter((k, i) => !say.some((a) => a.i === i)).map((k) => k.t).join(""));
          if (l2.length >= T.L.length * 0.5) T.v.push({ ad, l: l2 });
          return;
        }
        if (tur && say.length >= Math.min(3, T.L.length)) {
          T.r = T.r || {};
          say.forEach((a) => {
            const x = T.L.reduce((m, y) => !m || Math.abs(y.x - a.x) < Math.abs(m.x - a.x) ? y : m, null), o = T.r[x.ad + x.set] = T.r[x.ad + x.set] || { x, l: [] };
            o.l.push(Object.assign(a, { et: tur }));
          });
          T.v = [{ ad: "", l: Object.values(T.r).map((o) => {
            const c = bgCoz(o.l, null, BG_MAX[o.x.ad]);
            return c && Object.assign(c, { ad: o.x.ad, set: o.x.set, sec: T.sec, q: T.L[0].y + o.x.x / 1e4 });
          }).filter(Boolean) }];
          return;
        }
        if (sn || L.length && say.length >= 2) bitir();
        else return;
      }
      if (H2.length >= 2 && H2.some((h) => h.k === "d") && say.length < 2) {
        H = H2.filter((h, i) => H2.findIndex((y) => y.k === h.k) === i);
        if (sn) sec = sn;
        return;
      }
      let l = L;
      if (!l.length && say.length >= 3) {
        const x = r[say[0].i].x0, sol = (q) => (R[q] || []).filter((k) => k.x1 < x && !/^\d/.test(k.t)), a = sol(ri - 1), b = sol(ri + 1), orta = (r[0].y0 + r[0].y1) / 2, yak = (q) => q.length && Math.abs((q[0].y0 + q[0].y1) / 2 - orta) < (r[0].y1 - r[0].y0) * 1.7;
        if (yak(a) && !(R[ri - 1] || []).some((k) => bgSayi(k))) l = bgDersler(a.concat(yak(b) ? b : [])).slice(0, 1).map((y) => Object.assign(y, { j: -1 }));
      }
      if (!l.length) {
        if (sn) sec = sn;
        return;
      }
      let oku = 0;
      l.forEach((x, i) => {
        const N = say.filter((a) => a.i > x.j && (!l[i + 1] || a.i < l[i + 1].i));
        if (N.length < 2) return;
        const c = bgCoz(N, l.length === 1 ? H : null, BG_MAX[x.ad]);
        if (!c) return;
        oku++;
        Object.assign(c, { ad: x.ad, set: x.set || sn, sec, q: r[0].y0 + x.x / 1e4 });
        (x.ad === "Toplam" ? top : D).push(c);
      });
      if (!oku && sn) sec = sn;
    });
    bitir();
    for (let i = ilk; i < D.length; i++) D[i].q += si * 1e5;
  });
  return bgToparla(D, top, M, cok);
}
const bgToparla = (D, top, M, cok) => Object.assign(bgTaslak(D.sort((a, b) => a.q - b.q), top), { D, tp: top, M, cok, tarih: bgTarih(M), ad: bgAd(M) });
function bgBirles(a, b) {
  const an = (D2) => {
    const s = {};
    return D2.map((c) => {
      const k = "".concat(c.sec, "|").concat(c.ad, "|").concat(c.set);
      s[k] = (s[k] || 0) + 1;
      return [k + s[k], c];
    });
  }, B = new Map(an(b.D)), D = [];
  an(a.D).forEach(([k, c]) => {
    const o = B.get(k);
    B.delete(k);
    if (!o) {
      D.push(c);
      return;
    }
    const ayni = o.d === c.d && o.y === c.y;
    D.push(ayni ? Object.assign({}, c, { bak: c.bak && o.bak }) : c.bak && !o.bak ? o : !c.bak && o.bak ? c : Object.assign({}, (o.p || 0) > (c.p || 0) ? o : c, { bak: true }));
  });
  B.forEach((c) => D.push(c));
  return bgToparla(D, a.tp.concat(b.tp), a.M, a.cok && b.cok);
}
function bgTaslak(D, top) {
  const K = { TYT: {}, AYT: {}, YDT: {} };
  D.forEach((c) => {
    let s = c.set || c.s && (BG_S[c.ad] || {})[c.s] || c.sec || "", ad = c.ad;
    const lim = (EXAM_DEF.TYT.find((x) => x[0] === ad) || [])[1] || (/^(Sosyal|Fen) Bilimleri?$/.test(ad) ? 20 : 0);
    if ((!s || s === "TYT") && !c.set && lim && c.d + c.y > lim) s = "AYT";
    if (!s) s = K.TYT[ad] ? "AYT" : "TYT";
    if (ad === "İngilizce") s = "YDT";
    if (s === "AYT" && (ad === "Tarih" || ad === "Coğrafya") && (c.s === 11 || K.AYT[ad])) ad += "-2";
    if (s === "AYT" && ad === "Sosyal Bilimler") ad = K.AYT["Edebiyat ve Sosyal 1"] ? "Sosyal 2" : "Edebiyat ve Sosyal 1";
    if (!K[s][ad]) K[s][ad] = c;
    else if (s === "TYT" && !c.set && !c.sec && !K.AYT[ad]) K.AYT[ad] = c;
  });
  const topla = (o, a, b, en) => {
    if (o[b]) {
      const x = o[a];
      if (!x) return;
      if (x.d + x.y + o[b].d + o[b].y <= en) o[a] = { d: x.d + o[b].d, y: x.y + o[b].y, bak: x.bak || o[b].bak };
      delete o[b];
    }
  };
  topla(K.TYT, "Matematik", "Geometri", 40);
  topla(K.AYT, "Matematik", "Geometri", 40);
  const kur = (set) => {
    const o = K[set.slice(0, 3)], G = EXAM_GRUP[set] || {}, nets = {}, bak = {}, eksik = [], koy = (k, c) => {
      nets[k] = { d: c.d, y: c.y, n: Math.round((c.d - c.y / 4) * 100) / 100 };
      bak[k] = c.bak ? "bak" : "ok";
    };
    const bitti = /* @__PURE__ */ new Set();
    Object.keys(G).forEach((g) => {
      const alt = G[g], var1 = alt.filter((a) => o[a]), tam = var1.length === alt.length, d = var1.reduce((a, k) => a + o[k].d, 0), y = var1.reduce((a, k) => a + o[k].y, 0);
      if (o[g] && !(tam && d === o[g].d && y === o[g].y)) {
        koy(g, o[g]);
        alt.forEach((a) => bitti.add(a));
      }
    });
    EXAM_DEF[set].forEach(([s, n]) => {
      if (bitti.has(s)) return;
      if (o[s]) koy(s, o[s].d + o[s].y > n ? Object.assign({}, o[s], { bak: true }) : o[s]);
      else eksik.push(s);
    });
    const t = Object.values(nets).reduce((a, x) => a + x.n, 0), tb = top.filter((x) => !x.bak).map((x) => x.d - x.y / 4);
    return { set, nets, bak, eksik, top: t, uyari: tb.length && !tb.some((x) => Math.abs(x - t) < 0.06) && !eksik.length ? tb[0] : null, n: Object.keys(nets).length };
  };
  const out = [], dolu = (k) => K.AYT[k] && K.AYT[k].d + K.AYT[k].y > 0;
  if (Object.keys(K.TYT).length >= 2) out.push(kur("TYT"));
  if (Object.keys(K.AYT).length >= 1) {
    const say = ["Fizik", "Kimya", "Biyoloji", "Fen Bilimleri"].some(dolu), ed = dolu("Edebiyat") || dolu("Edebiyat ve Sosyal 1"), sz = ["Tarih-2", "Coğrafya-2", "Felsefe", "Sosyal 2"].some(dolu), a = [say && "AYT-SAY", ed && dolu("Matematik") && "AYT-EA", ed && sz && "AYT-SOZ"].filter(Boolean), ben = defaultAyt(), s = a.includes(ben) || !a.length ? ben : a[0], t = kur(s);
    if (t.n) out.push(t);
  }
  if (K.YDT["İngilizce"]) out.push(kur("YDT"));
  return { l: out, iyi: out.reduce((a, t) => a + Object.values(t.bak).filter((x) => x === "ok").length, 0), hep: out.reduce((a, t) => a + t.n, 0) };
}
function bgTarih(M) {
  const bug = dayKey(), alt = dayKey(addDays(/* @__PURE__ */ new Date(), -500)), l = [];
  M.forEach(({ t }) => {
    const r = /(^|[^\d])(\d{1,2})\s?[.,/-]?\s?(\d{1,2})\s?[.,/-]\s?(20\d\d|\d\d)(?!\d)/g;
    let m;
    while (m = r.exec(t)) {
      const k = "".concat(m[4].length === 2 ? "20" + m[4] : m[4], "-").concat(pad(+m[3]), "-").concat(pad(+m[2]));
      if (+m[3] >= 1 && +m[3] <= 12 && +m[2] >= 1 && +m[2] <= 31 && k <= bug && k >= alt) l.push([k, /SINAV|DENEME|TARIH/.test(bgDuz(t))]);
    }
  });
  return (l.find((x) => x[1]) || l[0] || [""])[0];
}
function bgAd(M) {
  const l = M.filter(({ t: t2 }) => {
    const d = bgDuz(t2);
    return /DENEME|PROVA|\b(TYT|AYT|YDT)\b/.test(d) && t2.length >= 6 && t2.length <= 70 && !/DOGRU|YANLIS|OGRENCI|NUMARA|ORTALAMA|SIRA/.test(d) && (d.match(/\d/g) || []).length <= 8;
  }).sort((a, b) => /DENEME/i.test(bgDuz(b.t)) - /DENEME/i.test(bgDuz(a.t)) || b.h - a.h)[0];
  if (!l) return "";
  let t = l.t.replace(/[|_*~]/g, "").replace(/\s*SINAVI?\s*SONU[ÇC].*$/i, "").replace(/\s*(SONU[ÇC]\s*BELGES[İI]|KARNES[İI]).*$/i, "").replace(/\s*\d{1,2}[./-]\d{1,2}[./-]\d{2,4}.*$/, "").replace(/\s+/g, " ").trim();
  if (t === t.toLocaleUpperCase("tr")) t = t.split(" ").map((w) => /^(TYT|AYT|YDT|YKS|3D)/.test(w) || /\d/.test(w) ? w : w.charAt(0) + w.slice(1).toLocaleLowerCase("tr")).join(" ");
  return t.length >= 4 ? t.slice(0, 80) : "";
}
function bgResim(file) {
  return __async(this, null, function* () {
    const url = URL.createObjectURL(file);
    try {
      const img = yield new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = () => rej(new Error("resim"));
        i.src = url;
      });
      return bgOlcek(img, img.naturalWidth, img.naturalHeight, Math.min(4096, Math.max(img.naturalWidth, img.naturalHeight)));
    } finally {
      URL.revokeObjectURL(url);
    }
  });
}
function bgOlcek(src, w, h, en) {
  const k = Math.min(3, (en || 2400) / Math.max(w, h)), c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = "high";
  g.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
function bgKutu(A, w, h, r) {
  const T = new Float32Array(A.length), O = new Float32Array(A.length);
  for (let y = 0; y < h; y++) {
    let s = 0;
    const b = y * w;
    for (let x = -r; x < w; x++) {
      if (x + r < w) s += A[b + x + r];
      if (x - r - 1 >= 0) s -= A[b + x - r - 1];
      if (x >= 0) T[b + x] = s;
    }
  }
  const S = new Float32Array(w);
  for (let y = -r; y < h; y++) {
    if (y + r < h) {
      const b = (y + r) * w;
      for (let x = 0; x < w; x++) S[x] += T[b + x];
    }
    if (y - r - 1 >= 0) {
      const b = (y - r - 1) * w;
      for (let x = 0; x < w; x++) S[x] -= T[b + x];
    }
    if (y >= 0) O.set(S, y * w);
  }
  return O;
}
function bgTemizle(c) {
  const w = c.width, h = c.height, o = document.createElement("canvas");
  o.width = w;
  o.height = h;
  const g = o.getContext("2d");
  g.drawImage(c, 0, 0);
  const im = g.getImageData(0, 0, w, h), d = im.data, n = w * h, G = new Uint8ClampedArray(n);
  for (let i = 0, p = 0; i < n; i++, p += 4) G[i] = d[p] * 77 + d[p + 1] * 151 + d[p + 2] * 28 >> 8;
  const B = Math.max(16, Math.round(Math.max(w, h) / 44)), bw = Math.ceil(w / B), bh = Math.ceil(h / B);
  let P = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
    const H = new Uint16Array(64);
    let k = 0;
    for (let v = y * B; v < Math.min(h, (y + 1) * B); v += 2) for (let u = x * B; u < Math.min(w, (x + 1) * B); u += 2) {
      H[G[v * w + u] >> 2]++;
      k++;
    }
    let q = 63;
    for (let s = 0; q > 0 && (s += H[q]) < k * 0.15; ) q--;
    P[y * bw + x] = q * 4 + 3;
  }
  const kom = (A, r2, f) => {
    const O = new Float32Array(A.length);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      let m = 0, s = 0, k = 0;
      for (let v = Math.max(0, y - r2); v <= Math.min(bh - 1, y + r2); v++) for (let u = Math.max(0, x - r2); u <= Math.min(bw - 1, x + r2); u++) {
        const z = A[v * bw + u];
        if (z > m) m = z;
        s += z;
        k++;
      }
      O[y * bw + x] = f ? m : s / k;
    }
    return O;
  };
  P = kom(kom(P, 2, 1), 2, 0);
  const K = new Float32Array(n), Q = new Float32Array(n);
  for (let y = 0; y < h; y++) {
    const fy = Math.max(0, Math.min(bh - 1, (y + 0.5) / B - 0.5)), y0 = Math.floor(fy), y1 = Math.min(bh - 1, y0 + 1), ty = fy - y0;
    for (let x = 0, i = y * w; x < w; x++, i++) {
      const fx = Math.max(0, Math.min(bw - 1, (x + 0.5) / B - 0.5)), x0 = fx | 0, x1 = x0 + 1 < bw ? x0 + 1 : x0, tx = fx - x0, k = (P[y0 * bw + x0] * (1 - tx) + P[y0 * bw + x1] * tx) * (1 - ty) + (P[y1 * bw + x0] * (1 - tx) + P[y1 * bw + x1] * tx) * ty, q = G[i] / Math.max(24, k);
      Q[i] = q;
      K[i] = q < 0.55 ? 1 : 0;
    }
  }
  const r = Math.max(5, Math.round(Math.max(w, h) / 140)), al = (2 * r + 1) * (2 * r + 1), S = bgKutu(K, w, h, r);
  for (let i = 0; i < n; i++) K[i] *= Q[i];
  const SK = bgKutu(K, w, h, r), SQ = bgKutu(Q, w, h, r);
  for (let i = 0; i < n; i++) {
    const s = S[i], q = Q[i];
    let v;
    if (s > al * 0.55) {
      const k = SK[i] / s;
      v = 1 - (q - k) / Math.max(0.25, 0.9 - k);
    } else {
      const m = Math.max(0.35, (SQ[i] - SK[i]) / Math.max(1, al - s));
      v = (q / m - 0.28) / 0.6;
    }
    G[i] = v * 255;
  }
  const L = new Uint8Array(n), sil = (say, adim, ara, en) => {
    const alt = Math.max(w, h) * 0.03;
    for (let a = 0; a < say; a++) {
      let b = -1;
      for (let q = 0; q <= en; q++) {
        const koyu = q < en && G[a * ara + q * adim] < 150;
        if (koyu && b < 0) b = q;
        else if (!koyu && b >= 0) {
          if (q - b >= alt) for (let z = b; z < q; z++) L[a * ara + z * adim] = 1;
          b = -1;
        }
      }
    }
  };
  sil(h, 1, w, w);
  sil(w, w, 1, h);
  for (let i = 0; i < n; i++) if (L[i]) {
    G[i] = 255;
    if (i > 0 && !L[i - 1] && G[i - 1] < 235) G[i - 1] = 255;
    if (i + 1 < n && !L[i + 1] && G[i + 1] < 235) G[i + 1] = 255;
    if (i >= w && !L[i - w] && G[i - w] < 235) G[i - w] = 255;
    if (i + w < n && !L[i + w] && G[i + w] < 235) G[i + w] = 255;
  }
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    d[p] = d[p + 1] = d[p + 2] = G[i];
    d[p + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  return { c: o, G, w, h };
}
function bgAci(t) {
  const { G, w, h } = t, X = [], Y = [], K = [], V = new Uint8Array(w * h), en = Math.max(w, h) * 0.045;
  for (let i = w + 1; i < w * (h - 1); i++) {
    if (V[i] || G[i] >= 130) continue;
    const L = [i];
    V[i] = 1;
    let x0 = w, x1 = 0, y0 = h, y1 = 0;
    for (let q = 0; q < L.length; q++) {
      const p = L[q], px = p % w, py = (p - px) / w;
      if (px < x0) x0 = px;
      if (px > x1) x1 = px;
      if (py < y0) y0 = py;
      if (py > y1) y1 = py;
      if (px < 1 || px > w - 2 || py < 1 || py > h - 2) continue;
      for (const s of [p - 1, p + 1, p - w, p + w, p - w - 1, p - w + 1, p + w - 1, p + w + 1]) if (!V[s] && G[s] < 130) {
        V[s] = 1;
        L.push(s);
      }
    }
    if (L.length < 5 || x1 - x0 > en || y1 - y0 > en || Math.max(x1 - x0, y1 - y0) < 4) continue;
    L.forEach((p) => {
      X.push(p % w);
      Y.push(p / w | 0);
    });
    K.push([(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0)]);
  }
  if (X.length < 150) return { aci: 0, dik: false };
  const boy = K.map((k) => k[2]).sort((a, b) => a - b)[Math.floor(K.length * 0.6)] || 1, H1 = K.filter((k) => k[2] > boy * 0.55), at = Math.max(1, Math.floor(H1.length / 700));
  let yan = 0, ust = 0;
  for (let i = 0; i < H1.length; i += at) {
    let en2 = 1e9, dx = 0, dy = 0;
    const a = H1[i];
    for (let j = 0; j < H1.length; j++) {
      if (j === i) continue;
      const u = Math.abs(H1[j][0] - a[0]), v = Math.abs(H1[j][1] - a[1]), m = u * u + v * v;
      if (m < en2) {
        en2 = m;
        dx = u;
        dy = v;
      }
    }
    if (dx > dy * 1.5) yan++;
    else if (dy > dx * 1.5) ust++;
  }
  const adim = Math.max(1, Math.floor(X.length / 4e4)), N = w + h + 400, E = (a, dik2) => {
    const H = new Float32Array(N * 2), tn = Math.tan(a);
    for (let i = 0; i < X.length; i += adim) H[Math.round((dik2 ? X[i] + Y[i] * tn : Y[i] - X[i] * tn) + N * 0.5)]++;
    let e = 0;
    for (let i = 1; i < H.length; i++) {
      const f = H[i] - H[i - 1];
      e += f * f;
    }
    return e;
  };
  const bul = (dik2) => {
    let en2 = [0, -1];
    for (let a = -9; a <= 9; a += 0.5) {
      const e = E(a * Math.PI / 180, dik2);
      if (e > en2[1]) en2 = [a, e];
    }
    for (let a = en2[0] - 0.4, u = en2[0] + 0.41; a < u; a += 0.1) {
      const e = E(a * Math.PI / 180, dik2);
      if (e > en2[1]) en2 = [a, e];
    }
    return en2;
  }, dik = ust > yan * 1.3;
  return { aci: bul(dik)[0] * Math.PI / 180, dik };
}
function bgCevir(c, a) {
  const s = Math.abs(Math.sin(a)), k = Math.abs(Math.cos(a)), o = document.createElement("canvas");
  o.width = Math.round(c.width * k + c.height * s);
  o.height = Math.round(c.width * s + c.height * k);
  const g = o.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, o.width, o.height);
  g.imageSmoothingQuality = "high";
  g.translate(o.width / 2, o.height / 2);
  g.rotate(a);
  g.drawImage(c, -c.width / 2, -c.height / 2);
  return o;
}
function bgKutuk() {
  return BG.lib = BG.lib || new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "vendor/ocr/tesseract.min.js";
    s.onload = () => window.Tesseract ? res() : rej(new Error("eski"));
    s.onerror = () => {
      s.remove();
      rej(new Error("ag"));
    };
    document.head.appendChild(s);
  }).catch((e) => {
    BG.lib = null;
    throw e;
  });
}
function bgMotor() {
  return BG.w = BG.w || (() => __async(this, null, function* () {
    if (typeof WebAssembly !== "object" || !window.Worker) throw new Error("eski");
    yield bgKutuk();
    const simd = WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));
    try {
      return yield Tesseract.createWorker("tur", 1, { workerPath: bgYol("worker.min.js"), workerBlobURL: false, corePath: bgYol(simd ? "tesseract-core-simd-lstm.wasm.js" : "tesseract-core-lstm.wasm.js"), langPath: bgYol("").replace(/\/$/, ""), cacheMethod: "none", logger: (m) => {
        if (BG.ilerle) BG.ilerle(m);
      }, errorHandler: () => {
      } });
    } catch (e) {
      throw new Error("ag");
    }
  }))().catch((e) => {
    BG.w = null;
    throw e;
  });
}
function bgKapat() {
  const w = BG.w;
  BG.w = null;
  if (w) w.then((x) => x.terminate(), () => {
  });
}
function bgKelime(c, psm, rakam) {
  return __async(this, null, function* () {
    const w = yield bgMotor();
    yield w.setParameters({ tessedit_pageseg_mode: psm, tessedit_char_whitelist: rakam ? "0123456789,.-" : "", preserve_interword_spaces: "1", user_defined_dpi: "300" });
    const { data } = yield w.recognize(c, {}, { blocks: true, text: false }), out = [];
    (data.blocks || []).forEach((b) => (b.paragraphs || []).forEach((p) => (p.lines || []).forEach((l) => (l.words || []).forEach((k) => {
      String(k.text).split(/\s+/).filter(Boolean).forEach((t, i, a) => {
        const g = (k.bbox.x1 - k.bbox.x0) / a.length;
        out.push({ t, x0: k.bbox.x0 + g * i, x1: k.bbox.x0 + g * (i + 1), y0: k.bbox.y0, y1: k.bbox.y1, g: k.confidence });
      });
    }))));
    return out;
  });
}
function bgRakam(t, w1) {
  return __async(this, null, function* () {
    const { G, w, h } = t, S = [], kalan = [], H0 = 34;
    bgSatirlar(w1).forEach((r) => {
      const L = bgDersler(r), say = r.map((k, i) => {
        const s = bgSayi(k);
        return s && Object.assign(s, { i });
      }).filter(Boolean), boy = r.map((k) => k.y1 - k.y0).sort((a2, b2) => a2 - b2)[r.length >> 1];
      let bas = -1;
      if (L.length && L.length < 3) bas = L[0].j;
      else if (say.length >= 3) bas = say[0].i - 1;
      else {
        kalan.push(...r);
        return;
      }
      if (say.some((s) => s.et) || L.length && r.slice(bas + 1).filter((k) => bgHarf(k.t).length > 3).length > 1) {
        kalan.push(...r);
        return;
      }
      const sol = r.slice(0, bas + 1), x0 = Math.max(0, Math.round(bas >= 0 ? sol[bas].x1 + 2 : r[0].x0 - boy * 0.4)), orta = r.map((k) => (k.y0 + k.y1) / 2).sort((a2, b2) => a2 - b2)[r.length >> 1], a = Math.max(0, Math.round(orta - boy * 0.72)), b = Math.min(h, Math.round(orta + boy * 0.72)), hc = [];
      let q = null, bos = 0;
      for (let x = x0; x <= w; x++) {
        let u = 0;
        if (x < w) {
          for (let y = a; y < b; y++) if (G[y * w + x] < 140) u++;
        }
        if (u > 0) {
          if (!q) q = [x, x];
          q[1] = x;
          bos = 0;
        } else if (q && (++bos > boy * 0.42 || x === w)) {
          hc.push(q);
          q = null;
        }
      }
      const K = hc.map(([p, s]) => {
        let y0 = b, y1 = a, n = 0;
        for (let y = a; y < b; y++) for (let x = p; x <= s; x++) if (G[y * w + x] < 140) {
          n++;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
        return { x0: p, x1: s + 1, y0, y1: y1 + 1, n };
      }).filter((k) => k.n > boy * 0.8 && (k.y1 - k.y0 > boy * 0.38 || k.x1 - k.x0 > boy * 0.22));
      if (K.length < 2 || K.length > 40) {
        kalan.push(...r);
        return;
      }
      S.push({ sol, r, K, y0: orta - boy / 2, y1: orta + boy / 2, boy });
    });
    if (!S.length) return null;
    const ara = H0 * 3.4, sat = H0 * 2.4;
    S.forEach((s) => {
      const B = s.K.map((k2) => k2.y1 - k2.y0).filter((y) => y > s.boy * 0.38).sort((a, b) => a - b), k = Math.min(4, H0 / (B[B.length >> 1] || s.boy * 0.75));
      let x = 40;
      s.k = k;
      s.K.forEach((c2) => {
        c2.p = x;
        x += (c2.x1 - c2.x0) * k + ara;
      });
      s.en = x;
    });
    const c = document.createElement("canvas");
    c.width = Math.min(6e3, Math.ceil(Math.max(...S.map((s) => s.en)) + 40));
    c.height = Math.ceil(S.length * sat + 60);
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = "high";
    S.forEach((s, i) => {
      const alt = 30 + i * sat + sat * 0.72, tb = s.K.map((k) => k.y1).sort((a, b) => a - b)[s.K.length >> 1];
      s.K.forEach((k) => {
        if (k.y1 - k.y0 <= s.boy * 0.38) return;
        g.drawImage(t.c, k.x0 - 1, k.y0 - 1, k.x1 - k.x0 + 2, k.y1 - k.y0 + 2, k.p, alt - (tb - k.y0) * s.k, (k.x1 - k.x0 + 2) * s.k, (k.y1 - k.y0 + 2) * s.k);
      });
    });
    const W = yield bgKelime(c, "6", true), yeni = [];
    S.forEach((s, i) => {
      s.K.forEach((k) => {
        const l = W.filter((q) => {
          const m = (q.x0 + q.x1) / 2, y2 = (q.y0 + q.y1) / 2;
          return m > k.p - ara * 0.4 && m < k.p + (k.x1 - k.x0) * s.k + ara * 0.4 && Math.floor((y2 - 30) / sat) === i;
        }).sort((a, b) => a.x0 - b.x0), y = k.y1 - k.y0 <= s.boy * 0.38 ? "-" : l.map((q) => q.t).join("");
        if (y) yeni.push({ t: y, x0: k.x0, x1: k.x1, y0: s.y0, y1: s.y1, g: 90 });
      });
      s.sol.forEach((k) => yeni.push(k));
    });
    return kalan.concat(yeni);
  });
}
function bgCanvasOku(tam, iptal) {
  return __async(this, null, function* () {
    const A = bgAci(bgTemizle(bgOlcek(tam, tam.width, tam.height, 1e3)));
    let ham = bgOlcek(tam, tam.width, tam.height), don = 0;
    if (A.dik || Math.abs(A.aci) > 3e-3) {
      don = (A.dik ? -Math.PI / 2 : 0) - A.aci;
      ham = bgCevir(ham, don);
    }
    let iyi = null;
    const tamam = (s2) => s2 && s2.l.length > 0 && s2.iyi >= 3 && s2.iyi === s2.hep && s2.l.every((x) => !x.eksik.length);
    const dene = (h, psm, don2) => __async(this, null, function* () {
      const t = bgTemizle(h), w = yield bgKelime(t.c, psm);
      if (iptal()) return null;
      let s2 = bgCozumle([w]);
      s2.g = w.length ? w.reduce((a, x) => a + x.g, 0) / w.length : 0;
      s2.w = w;
      const w2 = yield bgRakam(t, w);
      if (iptal()) return null;
      if (w2) {
        const g = s2.g, b = bgBirles(s2, bgCozumle([w2]));
        if (b.iyi >= s2.iyi) s2 = Object.assign(b, { g, w: w2 });
      }
      s2.ham = h;
      s2.don = don2;
      if (!iyi || s2.iyi > iyi.iyi || s2.iyi === iyi.iyi && s2.hep > iyi.hep) iyi = s2;
      return s2;
    });
    let s = yield dene(ham, "6", don);
    if (!s || tamam(s)) return s;
    if (s.iyi < 2 && s.g < 64) {
      s = yield dene(bgCevir(ham, Math.PI), "6", don + Math.PI);
      if (!s || tamam(s)) return s;
    }
    const ilk = iyi;
    s = yield dene(iyi.ham, "4", iyi.don);
    if (!s) return null;
    if (ilk.D.length && s !== ilk) {
      const b = bgBirles(ilk, s);
      if (b.iyi >= iyi.iyi) iyi = Object.assign(b, { g: iyi.g, w: iyi.w, ham: iyi.ham, don: iyi.don });
    }
    return iyi;
  });
}
function bgPdf(file, iptal) {
  return __async(this, null, function* () {
    const doc = yield pdfAc(file), sy = [], n = Math.min(doc.numPages, 4);
    let harf = 0;
    try {
      for (let i = 1; i <= n; i++) {
        const p = yield doc.getPage(i), vp = p.getViewport({ scale: 1 }), tc = yield p.getTextContent(), l = [];
        tc.items.forEach((it) => {
          if (!it.str || !it.str.trim()) return;
          const [a, b, , , x, y] = it.transform, h = it.height || Math.hypot(a, b) || 8, w = it.width || 1, u = it.str.length, Y = vp.height - y;
          harf += u;
          const r = /\S+/g;
          let m;
          while (m = r.exec(it.str)) l.push({ t: m[0], x0: x + w * m.index / u, x1: x + w * (m.index + m[0].length) / u, y0: Y - h * 0.8, y1: Y + h * 0.1, g: 99 });
        });
        sy.push(l);
      }
      const ciz = (i) => __async(this, null, function* () {
        const p = yield doc.getPage(i), v = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: 2400 / Math.max(v.width, v.height) }), c = document.createElement("canvas");
        c.width = Math.round(vp.width);
        c.height = Math.round(vp.height);
        const g = c.getContext("2d");
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        yield p.render({ canvasContext: g, viewport: vp }).promise;
        return c;
      });
      if (harf > 40) {
        const s = bgCozumle(sy);
        if (s.l.length) {
          s.ham = yield ciz(1);
          return s;
        }
      }
      let iyi = null;
      for (let i = 1; i <= Math.min(n, 2) && !iptal(); i++) {
        const s = yield bgCanvasOku(yield ciz(i), iptal);
        if (s && (!iyi || s.iyi > iyi.iyi)) iyi = s;
        if (iyi && iyi.iyi >= 4) break;
      }
      return iyi;
    } finally {
      yield doc.destroy();
    }
  });
}
function belgeSheet() {
  BG.no++;
  const el = window.matchMedia && matchMedia("(pointer: coarse)").matches;
  const box = openSheet("Sonuç belgesinden doldur", '<p>Deneme sonuç belgeni göster; doğru, yanlış ve netlerini okuyup forma yazayım. Kaydetmeden önce sen bakarsın.</p>\n    <div class="row">'.concat(el ? '<label class="btn primary">'.concat(I.camera, 'Fotoğraf çek<input type="file" accept="image/*" capture="environment" data-bg class="sr"></label>') : "", '<label class="btn').concat(el ? "" : " primary", '">Fotoğraf ya da PDF seç<input type="file" accept="image/*,application/pdf" data-bg class="sr"></label>').concat(aktBtn("[data-bg]"), '</div>\n    <ul class="bg-ip"><li>Belgeyi düz bir yere koy, tam üstünden ve aydınlıkta çek.</li><li>Derslerin ve netlerin olduğu tablo kadrajı doldursun.</li>').concat(el ? "" : "<li>Ekran görüntüsünü Ctrl+V ile de yapıştırabilirsin.</li>", '</ul>\n    <p class="hint">Okuma bu cihazda yapılır, belgen hiçbir yere gönderilmez. Fotoğraf okuyucu ilk seferde bir kez iner (yaklaşık 4 MB).</p>'));
  box.addEventListener("change", (e) => {
    if (e.target.matches("[data-bg]") && e.target.files[0]) bgBasla(e.target.files[0]);
  });
  return box;
}
document.addEventListener("paste", (e) => {
  if (!sheetEl || !$("[data-bg]", sheetEl)) return;
  const f = [...(e.clipboardData || {}).files || []].find((x) => /^image\/|pdf$/.test(x.type));
  if (f) {
    e.preventDefault();
    bgBasla(f);
  }
});
function bgBekle() {
  const box = openSheet("Belge okunuyor", '<div class="bg-is" role="status">'.concat(mascotSVG("think", 84), '<p id="bg-m"><strong>Belgeye bakıyorum…</strong></p><div class="bg-c"><i id="bg-c"></i></div></div><div class="row"><button class="btn" data-act="sheet-close">Vazgeç</button></div>'));
  BG.ilerle = (m) => {
    const c = $("#bg-c", box), y = $("#bg-m", box);
    if (!c) return;
    const oku = m.status === "recognizing text", p = Math.max(0, Math.min(1, m.progress || 0));
    c.style.width = (oku ? 30 + p * 70 : /core/.test(m.status) ? p * 14 : 14 + p * 14) + "%";
    y.innerHTML = oku ? "<strong>Sayıları okuyorum…</strong> %".concat(Math.round(p * 100)) : "<strong>Okuyucu hazırlanıyor…</strong>";
  };
  return box;
}
function bgBasla(src) {
  return __async(this, null, function* () {
    const no = ++BG.no, box = bgBekle(), iptal = () => no !== BG.no || !document.body.contains(box) || !$("#bg-m", box);
    yield new Promise((r) => setTimeout(r, 60));
    let s = null;
    try {
      if (src.getContext) {
        BG.cv = src;
        s = yield bgCanvasOku(src, iptal);
      } else if (/pdf$/i.test(src.type) || /\.pdf$/i.test(src.name || "")) {
        BG.cv = null;
        s = yield bgPdf(src, iptal);
      } else {
        const c = yield bgResim(src);
        BG.cv = c;
        s = yield bgCanvasOku(c, iptal);
      }
    } catch (e) {
      if (iptal()) {
        bgKapat();
        return;
      }
      BG.w = null;
      bgHata(e);
      return;
    }
    if (iptal()) {
      bgKapat();
      return;
    }
    const yok = !s || !s.l.length || s.hep < 2 && !s.l.some((x) => x.set === "YDT");
    if (yok && s && s.don && BG.cv) BG.cv = bgCevir(BG.cv, s.don);
    else if (s && s.ham && (!yok || !BG.cv)) BG.cv = s.ham;
    if (yok) {
      bgYok(s);
      return;
    }
    bgKapat();
    bgAc(s, 0, "");
  });
}
function bgHata(e) {
  const m = String(e && e.name + " " + e.message), t = /eski/.test(m) ? "Tarayıcın belge okumak için eski kalmış. Netlerini elle yazabilirsin." : /\bag\b/.test(m) ? "Okuyucu indirilemedi. İnternete bağlanıp tekrar dene; bir kez inince internetsiz de çalışır." : /resim/.test(m) ? "Bu fotoğraf açılamadı. Başka bir fotoğraf ya da ekran görüntüsü dene." : /pdf|password|Invalid|Missing/i.test(m) ? pkHata(e) : "Belge okunamadı. Başka bir fotoğraf dene ya da netlerini elle yaz.";
  openSheet("Okuyamadım", "<p>".concat(esc(t), '</p><div class="row"><button class="btn primary" data-act="ex-belge">Tekrar dene</button><button class="btn" data-act="ex-new">Elle yaz</button></div>'));
}
function bgAc(s, i, kim) {
  const t = s.l[i], bk = Object.keys(t.bak).filter((k) => t.bak[k] === "bak"), dig = s.l[i + 1];
  if (BG.url) {
    URL.revokeObjectURL(BG.url);
    BG.url = "";
  }
  const uy = [bk.length ? "".concat(bk.length === 1 ? "İşaretli satırı" : "İşaretli satırları", " belgeyle karşılaştır; ").concat(bk.length === 1 ? "sayısı" : "sayıları", " tam okunmadı.") : "", t.eksik.length ? "Bulamadığım ".concat(t.eksik.length > 1 ? "dersler" : "ders", ": ").concat(joinTr(t.eksik.map((x) => x.replace(/-2$/, " 2"))), ". Belgede varsa elle ekle.") : "", t.uyari != null ? "Belgedeki toplam net ".concat(fmtNet(t.uyari), ", okuduklarım ").concat(fmtNet(t.top), ". Bir satırda hata olabilir.") : ""].filter(Boolean);
  const not = '<div class="bg-not'.concat(uy.length ? " dik" : "", '"><p><strong>').concat(kim || "".concat(SET_NAME[t.set], " sonucunu okudum: ").concat(fmtNet(t.top), " net."), "</strong> ").concat(uy.length ? uy.map(esc).join(" ") : "Bütün satırların hesabı tutuyor; yine de bir göz at.", "</p>").concat(dig ? '<p class="hint">Belgede '.concat(SET_NAME[dig.set], " de var; bunu kaydedince sıradaki açılır.</p>") : "", '<details class="bg-on"><summary>Belgeyi göster</summary><img alt="Yüklediğin sonuç belgesi"></details></div>');
  examSheet({ id: newId(), on: s.tarih || dayKey(), set: t.set, name: s.ad || "", nets: t.nets }, { yeni: true, not, bak: t.bak, sonra: dig ? () => setTimeout(() => bgAc(s, i + 1, ""), 350) : null });
  const img = sheetEl && $(".bg-on img", sheetEl);
  if (img && BG.cv) BG.cv.toBlob((b) => {
    if (!b) return;
    BG.url = URL.createObjectURL(b);
    img.src = BG.url;
  }, "image/jpeg", 0.85);
}
function bgYok(s) {
  const ai = typeof AI !== "undefined" && AI.ready();
  if (!BG.cv) {
    bgHata(new Error(""));
    return;
  }
  const box = openSheet("Tabloyu bulamadım", "<p>".concat(s && s.cok ? "Belgede birden çok öğrenci var. Üstteki başlıkla birlikte yalnız kendi satırını çevrele." : "Derslerin ve netlerin olduğu yeri çevrele, yalnız orayı büyütüp okuyayım.", '</p>\n    <div class="bg-sec" id="bg-sec"><img alt="Yüklediğin belge" draggable="false"><i hidden></i></div>\n    <div class="row"><button class="btn primary" data-act="bg-kes" disabled>Burayı oku</button><button class="btn" data-act="bg-don">Döndür</button><button class="btn" data-act="ex-belge">Başka fotoğraf</button><button class="btn" data-act="ex-new">Elle yaz</button></div>\n    ').concat(ai ? '<div class="bg-ai"><button class="btn" data-act="bg-ai">'.concat(mAd(), ' okusun</button><p class="hint">Bunu seçersen fotoğraf yapay zekâ servisine gönderilir.</p></div>') : ""));
  const al = $("#bg-sec", box), im = $("img", al), k = $("i", al);
  im.src = bgOlcek(BG.cv, BG.cv.width, BG.cv.height, Math.min(1400, Math.max(BG.cv.width, BG.cv.height))).toDataURL("image/jpeg", 0.8);
  let b = null;
  BG.sec = null;
  const yer = (e) => {
    const r = im.getBoundingClientRect();
    return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))];
  };
  al.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    b = yer(e);
    try {
      al.setPointerCapture(e.pointerId);
    } catch (x) {
    }
  });
  al.addEventListener("pointermove", (e) => {
    if (!b) return;
    const p = yer(e), q = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.abs(b[0] - p[0]), Math.abs(b[1] - p[1])];
    k.hidden = false;
    k.style.cssText = "left:".concat(q[0] * 100, "%;top:").concat(q[1] * 100, "%;width:").concat(q[2] * 100, "%;height:").concat(q[3] * 100, "%");
    BG.sec = q[2] > 0.08 && q[3] > 0.03 ? q : null;
    $('[data-act="bg-kes"]', box).disabled = !BG.sec;
  });
  const son = () => {
    b = null;
  };
  al.addEventListener("pointerup", son);
  al.addEventListener("pointercancel", son);
}
function bgKebelek() {
  return __async(this, null, function* () {
    const no = ++BG.no, box = bgBekle(), cv = BG.cv;
    $("#bg-m", box).innerHTML = "<strong>".concat(mAd(), " belgeye bakıyor…</strong>");
    $(".bg-c", box).hidden = true;
    try {
      const t = yield AI.chat([{ role: "system", content: 'Bir YKS deneme sonuç belgesinin fotoğrafını okuyorsun. Yalnız şu biçimde JSON yaz, başka hiçbir şey yazma: {"tarih":"YYYY-AA-GG","ad":"denemenin adı","dersler":[{"sinav":"TYT ya da AYT ya da YDT","ders":"Türkçe","dogru":30,"yanlis":6,"net":28.5}]}. Her satırdaki sayıları belgede yazdığı gibi al. Okuyamadığın sayıya null yaz, tahmin etme. Öğrencinin adını ve numarasını yazma.' }, { role: "user", content: [{ type: "text", text: "Bu belgedeki ders ders doğru, yanlış ve netleri yaz." }, { type: "image_url", image_url: { url: bgOlcek(cv, cv.width, cv.height, 1600).toDataURL("image/jpeg", 0.85) } }] }], { maxTokens: 1500 });
      if (no !== BG.no || !document.body.contains(box)) return;
      const j = JSON.parse((stripThink(t).match(/\{[\s\S]*\}/) || ["{}"])[0]);
      const D = (Array.isArray(j.dersler) ? j.dersler : []).map((x) => {
        const l = bgDersler(String(x.ders || "").split(/\s+/).map((k, i) => ({ t: k, x0: i * 60, x1: i * 60 + 50, y0: 0, y1: 20 })))[0];
        if (!l || l.ad === "Toplam" || typeof x.dogru !== "number" || typeof x.yanlis !== "number") return null;
        return { ad: l.ad, set: l.set || (/^(TYT|AYT|YDT)$/.test(x.sinav) ? x.sinav : ""), d: Math.max(0, Math.round(x.dogru)), y: Math.max(0, Math.round(x.yanlis)), bak: typeof x.net !== "number" || Math.abs(x.dogru - x.yanlis / 4 - x.net) > 0.06 };
      }).filter(Boolean);
      const s = Object.assign(bgTaslak(D, []), { tarih: bgTarih([{ t: String(j.tarih || "").replace(/^(\d{4})-(\d\d)-(\d\d)$/, "$3.$2.$1") }]), ad: String(j.ad || "").slice(0, 80) });
      if (!s.l.length) throw new Error("bos");
      bgAc(s, 0, "".concat(mAd(), " belgeyi okudu; sayıları belgeyle karşılaştır."));
    } catch (e) {
      if (no !== BG.no || !document.body.contains(box)) return;
      openSheet("Okuyamadım", "<p>".concat(esc(e.message === "bos" || e instanceof SyntaxError ? "".concat(mAd(), " bu fotoğrafta ders satırlarını seçemedi. Daha yakın ve net bir fotoğraf dene.") : aiErrText(e)), '</p><div class="row"><button class="btn primary" data-act="ex-belge">Başka fotoğraf</button><button class="btn" data-act="ex-new">Elle yaz</button></div>'));
    }
  });
}
Object.assign(ACT, {
  "bg-kes": () => {
    const q = BG.sec, c = BG.cv;
    if (!q || !c) return;
    const o = document.createElement("canvas"), p = 0.01;
    const x = Math.max(0, q[0] - p) * c.width, y = Math.max(0, q[1] - p) * c.height, w = Math.min(c.width - x, (q[2] + p * 2) * c.width), h = Math.min(c.height - y, (q[3] + p * 2) * c.height);
    o.width = w;
    o.height = h;
    o.getContext("2d").drawImage(c, x, y, w, h, 0, 0, w, h);
    bgBasla(o);
  },
  "bg-don": () => {
    BG.cv = bgCevir(BG.cv, Math.PI / 2);
    bgYok(null);
  },
  "bg-ai": () => bgKebelek()
});
