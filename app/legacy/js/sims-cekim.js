/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const CK_G = 4 * Math.PI * Math.PI, CK_KMS = 4.7405, CK_DM = 1 / 332946, CK_ADIM = 1 / 2e3, CK_OK = 12, CK_ENCOK = 10;
const CK_RENK = ["#5AA9FF", "#FF9F6B", "#7FDC8B", "#F08FD8", "#FFD166", "#A8B0FF"];
const CK_KUT = [[1, "Dünya"], [17, "Neptün"], [318, "Jüpiter"], [3180, "10 Jüpiter"]];
const CK_GZ = { dunya: ["Dünya", 6371, 9.8, "#3B82F6"], ay: ["Ay", 1737, 1.6, "#A5A8B5"], mars: ["Mars", 3390, 3.7, "#D9653B"], venus: ["Venüs", 6052, 8.9, "#E0A94A"], jup: ["Jüpiter", 69911, 24.8, "#C79A6B"] };
const ckYc = (c) => c.t === "y" ? 0.09 * Math.cbrt(c.m) : 0.02 + 4e-3 * Math.cbrt(c.m / CK_DM);
function ckKur(c) {
  const W = { t: 0, carp: [], C: c.map((q, i) => ({ i, t: q.t, m: q.m, x: q.x, y: q.y, vx: q.vx, vy: q.vy, ax: 0, ay: 0, r: ckYc(q), var: true, iz: [], sk: null, don: 0, top: 0, per: null })) };
  ckIvme(W);
  W.C.forEach((k) => {
    const e = ckOge(W, k);
    k.T0 = e && e.T || 1;
  });
  return W;
}
function ckIvme(W) {
  const C = W.C;
  for (const c of C) {
    c.ax = 0;
    c.ay = 0;
  }
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
    const a = C[i], b = C[j];
    if (!a.var || !b.var) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, k = CK_G / (d2 * Math.sqrt(d2) || 1e-12);
    a.ax += k * b.m * dx;
    a.ay += k * b.m * dy;
    b.ax -= k * a.m * dx;
    b.ay -= k * a.m * dy;
  }
}
function ckRef(W, c) {
  let en = null, g = 0;
  W.C.forEach((b) => {
    if (b === c || !b.var || b.m <= c.m * (c.t === "y" ? 0.999 : 1)) return;
    const d2 = (b.x - c.x) * (b.x - c.x) + (b.y - c.y) * (b.y - c.y), k = b.m / (d2 || 1e-12);
    if (k > g) {
      g = k;
      en = b;
    }
  });
  return en;
}
function ckOge(W, c) {
  const b = ckRef(W, c);
  if (!b) return null;
  const dx = c.x - b.x, dy = c.y - b.y, vx = c.vx - b.vx, vy = c.vy - b.vy, r = Math.hypot(dx, dy), mu = CK_G * (b.m + c.m), E = (vx * vx + vy * vy) / 2 - mu / r, L = dx * vy - dy * vx, e = Math.sqrt(Math.max(0, 1 + 2 * E * L * L / (mu * mu))), a = -mu / (2 * E);
  return { b, r, v: Math.hypot(vx, vy), e, a: E < 0 ? a : null, T: E < 0 ? 2 * Math.PI * Math.sqrt(a * a * a / mu) : null, q: E < 0 ? a * (1 - e) : null, E };
}
function ckAdim(W, H, enSub) {
  const C = W.C;
  let n = 1;
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
    const a = C[i], b = C[j];
    if (!a.var || !b.var) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, s = 8e-3 * Math.sqrt(d2 * Math.sqrt(d2) / (CK_G * (a.m + b.m)));
    n = Math.max(n, Math.ceil(H / s));
  }
  n = Math.min(n, enSub || 160);
  const h = H / n;
  for (let k = 0; k < n; k++) {
    for (const c of C) if (c.var) {
      c.vx += c.ax * h / 2;
      c.vy += c.ay * h / 2;
      c.x += c.vx * h;
      c.y += c.vy * h;
    }
    ckIvme(W);
    for (const c of C) if (c.var) {
      c.vx += c.ax * h / 2;
      c.vy += c.ay * h / 2;
    }
    for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
      let a = C[i], b = C[j];
      if (!a.var || !b.var) continue;
      const R = a.r + b.r, dx = a.x - b.x, dy = a.y - b.y;
      if (dx * dx + dy * dy > R * R) continue;
      if (b.m > a.m) [a, b] = [b, a];
      const M = a.m + b.m;
      a.vx = (a.vx * a.m + b.vx * b.m) / M;
      a.vy = (a.vy * a.m + b.vy * b.m) / M;
      a.x = (a.x * a.m + b.x * b.m) / M;
      a.y = (a.y * a.m + b.y * b.m) / M;
      a.m = M;
      if (a.t === "y") a.r = ckYc(a);
      b.var = false;
      W.carp.push({ t: W.t, a: a.i, b: b.i });
      ckIvme(W);
    }
  }
  W.t += H;
}
function ckYaz(W, H) {
  W.C.forEach((c) => {
    if (!c.var) return;
    const s = c.iz[c.iz.length - 1];
    if (!s || Math.hypot(s[0] - c.x, s[1] - c.y) > 0.018) {
      c.iz.push([c.x, c.y]);
      if (c.iz.length > 900) c.iz.shift();
    }
    const b = ckRef(W, c);
    if (!b) return;
    const dx = c.x - b.x, dy = c.y - b.y, d2 = dx * dx + dy * dy, L = dx * (c.vy - b.vy) - dy * (c.vx - b.vx);
    c.top += L / d2 * H;
    if (Math.abs(c.top) >= 2 * Math.PI * (c.don + 1)) {
      c.don++;
      if (c.don === 1) c.per = W.t;
    }
    const D = c.T0 / 12;
    if (!c.sk || c.sk.b !== b.i) c.sk = { b: b.i, l: [], p: [[dx, dy]], A: 0, t: 0 };
    const k = c.sk;
    k.A += Math.abs(L) * H / 2;
    k.t += H;
    if (k.t >= D * k.p.length / 16) k.p.push([dx, dy]);
    if (k.t >= D - H / 2) {
      k.p.push([dx, dy]);
      k.l.push({ p: k.p, A: k.A });
      if (k.l.length > 12) k.l.shift();
      k.p = [[dx, dy]];
      k.A = 0;
      k.t = 0;
    }
  });
}
const ckY = (m, x, y, vx, vy) => ({ t: "y", m, x: x || 0, y: y || 0, vx: vx || 0, vy: vy || 0 }), ckG = (m, x, y, vx, vy) => ({ t: "g", m: m * CK_DM, x, y, vx, vy });
const CK_KEN = 2 * Math.PI, ckD = (o) => Object.assign({ mod: "sis", c: [], o: 170, mx: 0, my: 0, al: 0, gz: "dunya", d: 1, kg: 60 }, o);
const ckCift = (m1, m2, d) => {
  const v = Math.sqrt(CK_G * (m1 + m2) / d), M = m1 + m2;
  return [ckY(m1, -d * m2 / M, 0, 0, -v * m2 / M), ckY(m2, d * m1 / M, 0, 0, v * m1 / M)];
};
const CK_HAZIR = {
  dunya: ckD({ c: [ckY(1), ckG(1, 1.5, 0, 0, CK_KEN / Math.sqrt(1.5))] }),
  elips: ckD({ c: [ckY(1), ckG(1, 2, 0, 0, 3)], al: 1 }),
  iki: ckD({ c: [ckY(1), ckG(1, 1, 0, 0, CK_KEN), ckG(1, 0, 2, -CK_KEN / Math.SQRT2, 0)], o: 170 }),
  cift: ckD({ c: ckCift(1, 1, 1.6), o: 200 }),
  jup: ckD({ c: [ckY(1), ckG(1, 1, 0, 0, CK_KEN), ckG(318, -5.2, 0, 0, -CK_KEN / Math.sqrt(5.2))], o: 72 })
};
const ckGz = (W, f) => W.C.filter((c) => c.t === "g" && c.var).some(f);
defSim({
  id: "cekim",
  aspect: 0.78,
  lead: "Yıldız ve gezegen koy, gezegenin okunu çekerek fırlat. Kesikli çizgi gideceği yolu gösterir.",
  tries: ["Gezegenin kütlesini Jüpiter'inki yap: çember yörüngesi değişti mi?", "Yıldızın kütlesini 4 katına çıkar: çember için gereken hız kaç katına çıktı?", "Gezegeni durgun bırak: ne oldu?", "“Yüzeyde ve uzakta” bölümünde Dünya'nın merkezine in: ağırlığın kaç oldu?"],
  note: "<b>F = G·m₁·m₂ / d²</b>. Çember yörüngede çekim, merkezcil kuvvettir: <b>v = √(G·M/r)</b>. Kepler: yörüngeler elipstir, yıldız odaklardan birindedir; eşit sürede eşit alan taranır; <b>T²/a³</b> aynı yıldızın bütün gezegenlerinde aynıdır (a: yarı büyük eksen). Gök cisimleri görünsün diye olduğundan çok büyük çizilir.",
  gorev: [
    { q: "Gezegeni çember yörüngeye oturt.", ip: "Gezegene dokun, okunu çekip hızını değiştir. Kesikli çizgi yıldızı ortasına alan bir çember olmalı.", w: "Çekim kuvveti merkezcil kuvvet görevini görür: G·M·m/r² = m·v²/r, buradan v = √(G·M/r). Gezegenin kütlesi sadeleşir; uzaklaştıkça gereken hız azalır.", el: 1, kur: ckD({ c: [ckY(1), ckG(1, 1.5, 0, 0, 3.2)] }), ok: (g) => g.W.t > 0.2 && ckGz(g.W, (c) => {
      const e = ckOge(g.W, c);
      return !!e && e.e < 0.05;
    }) },
    { q: "Yıldıza 1 AB uzaktaki gezegeni kaçır; ilk hızı 44 km/s'yi geçmesin.", ip: "Yörünge çizgisi açılıp geri dönmeyinceye kadar hızı artır.", w: "Kurtulma hızı, aynı uzaklıktaki çember yörünge hızının √2 katıdır: 29,8 × 1,41 ≈ 42 km/s. Bu hızda kinetik enerji çekim potansiyel enerjisini tam karşılar.", el: 1, kur: ckD({ c: [ckY(1), ckG(1, 1, 0, 0, CK_KEN)], o: 120 }), ok: (g) => g.r > 0 && g.W.t > 0.3 && g.W.C.some((c, i) => {
      const s = g.D.c[i], y = g.D.c.find((q) => q.t === "y");
      if (!s || s.t !== "g" || !y || !c.var || Math.abs(y.m - 1) > 0.01) return false;
      const d = Math.hypot(s.x - y.x, s.y - y.y), v = Math.hypot(s.vx - y.vx, s.vy - y.vy) * CK_KMS, e = ckOge(g.W, c);
      return Math.abs(d - 1) < 0.06 && v <= 44.05 && !!e && e.a === null;
    }) },
    { q: "Gezegene belirgin bir elips çizdir, eşit alanları aç: gezegen en hızlı nerede?", ip: "Hızı çember hızından az ya da çok yap, “Eşit sürede taranan alanlar” kutusunu işaretle ve bir tur izle.", w: "Gezegen yıldıza yaklaşınca hızlanır, uzaklaşınca yavaşlar. Yıldızla arasındaki çizgi eşit sürelerde eşit alan tarar (Kepler'in 2. yasası).", el: 2, ok: (g) => !!g.al && ckGz(g.W, (c) => {
      const e = ckOge(g.W, c);
      return !!e && e.e > 0.25 && e.e < 0.95 && !!c.sk && c.sk.l.length >= 9;
    }) },
    { q: "Aynı yıldızın çevresinde iki gezegen döndür: dıştakinin periyodu içtekinin 8 katı olsun.", ip: "T²/a³ iki gezegende de aynı: T 8 katıysa a kaç katıdır? 8² = 64 = 4³.", w: "Kepler'in 3. yasası: T² ile a³ doğru orantılıdır. Periyodun 8 kat olması için uzaklık 4 kat olmalıdır; gezegenlerin kütlesi önemli değildir.", el: 2, kur: CK_HAZIR.iki, ok: (g) => {
      const l = g.W.C.filter((c) => c.t === "g" && c.var).map((c) => ckOge(g.W, c)).filter((e) => e && e.T && e.e < 0.3);
      return g.W.t > 0.2 && l.some((a) => l.some((b) => a.b === b.b && Math.abs(a.T / b.T - 8) < 0.4));
    } },
    { q: "Çift yıldız kur: biri öbürünün en az 3 katı kütlede olsun ve birbirine çarpmadan dolansınlar.", ip: "İkinci yıldızı koy, birinin kütlesini 3 yap, sonra “Çember hızı ver”e dokun.", w: "İki yıldız ortak kütle merkezinin çevresinde aynı sürede dolanır: m₁·r₁ = m₂·r₂. Ağır olan merkeze yakındır, küçük çember çizer. Güneş de Jüpiter yüzünden böyle hafifçe sallanır.", el: 2, ok: (g) => {
      const y = g.W.C.filter((c) => c.t === "y" && c.var);
      if (y.length !== 2 || Math.max(y[0].m, y[1].m) < 2.95 * Math.min(y[0].m, y[1].m)) return false;
      const k = y[0].m < y[1].m ? y[0] : y[1], e = ckOge(g.W, k);
      return !!e && !!e.T && e.e < 0.7 && k.don >= 1;
    } },
    { q: "“Yüzeyde ve uzakta” bölümünde, ağırlığının yüzeydekinin dörtte birine indiği yüksekliği bul.", ip: "Kişiyi gezegenden uzağa sürükle, grafiği ve “Yüzeydekine oranı” satırını izle.", w: "Yüzeyden yarıçap kadar yükselince merkeze uzaklık 2R olur. Çekim uzaklığın karesiyle ters orantılıdır: dörtte bire iner.", el: 1, ok: (g) => g.D.mod === "yuz" && Math.abs(g.D.d - 2) < 0.025 },
    { q: "Gezegenin içinde, ağırlığın yüzeydekinin yarısı kadar olduğu yeri bul.", ip: "Kişiyi merkeze doğru sürükle.", w: "İçeride yalnız ayağının altında kalan küre çeker. Yoğunluk her yerde aynıysa g uzaklıkla doğru orantılıdır: R/2'de yarıya iner, merkezde sıfır olur.", el: 1, ok: (g) => g.D.mod === "yuz" && Math.abs(g.D.d - 0.5) < 0.02 }
  ],
  init(S) {
    let D = ckD({}), W = ckKur([]), sec = -1, tut = null, kay = false, r = 0, p = 0, no = 0, acc = 0, golge = null, on = null, okundu = 0;
    const B = {};
    const say = (v, a, b, y, k) => kurSay(v, a, b, y, k || 1e3);
    const temiz = (d) => {
      d = d || {};
      return { mod: d.mod === "yuz" ? "yuz" : "sis", c: (Array.isArray(d.c) ? d.c : []).slice(0, CK_ENCOK).map((q) => {
        if (!q) return null;
        const y = q.t === "y";
        return { t: y ? "y" : "g", m: y ? say(q.m, 0.2, 5, 1) : clamp(Number(q.m) || CK_DM, 0.1 * CK_DM, 3200 * CK_DM), x: say(q.x, -40, 40, 0), y: say(q.y, -40, 40, 0), vx: say(q.vx, -40, 40, 0), vy: say(q.vy, -40, 40, 0) };
      }).filter(Boolean), o: say(d.o, 20, 500, 170), mx: say(d.mx, -40, 40, 0), my: say(d.my, -40, 40, 0), al: d.al ? 1 : 0, gz: Object.prototype.hasOwnProperty.call(CK_GZ, d.gz) ? d.gz : "dunya", d: say(d.d, 0, 4, 1), kg: say(d.kg, 10, 150, 60, 1) };
    };
    const al = () => {
      const q = JSON.parse(JSON.stringify(D));
      delete q.o;
      delete q.mx;
      delete q.my;
      return q;
    }, adla = () => K.ad("bas", !r ? "Başlat" : p ? "Devam et" : "Durdur");
    const git = (z) => {
      let n = 0;
      while (W.t < z - CK_ADIM / 2 && n++ < 6e4) {
        ckAdim(W, CK_ADIM);
        ckYaz(W, CK_ADIM);
      }
    };
    const ongoru = () => {
      on = null;
      if (D.mod !== "sis" || !D.c.length) return;
      const V = ckKur(D.c);
      let T = 1.5;
      V.C.forEach((c) => {
        const e = ckOge(V, c);
        if (e) T = Math.max(T, e.T ? e.T * 1.01 : 4);
      });
      T = Math.min(T, 24);
      const H = Math.max(1 / 700, T / 2600), iz = V.C.map((c) => [[c.x, c.y]]);
      while (V.t < T) {
        ckAdim(V, H, 14);
        V.C.forEach((c, i) => {
          if (!c.var) return;
          const s = iz[i][iz[i].length - 1];
          if (Math.hypot(s[0] - c.x, s[1] - c.y) > 6 / D.o) iz[i].push([c.x, c.y]);
        });
      }
      on = { iz, vur: V.carp.map((k) => k.b), T };
    };
    const degisti = () => {
      r = p = 0;
      acc = 0;
      W = ckKur(D.c);
      ongoru();
      adla();
    }, bitti = () => {
      degisti();
      K.kayit();
    };
    const ver = (d, uzak) => {
      const y = temiz(d), eski = JSON.stringify([D.c, D.mod]), turu = D.c.map((c) => c.t).join();
      if (d && d.o == null) {
        y.o = D.o;
        y.mx = D.mx;
        y.my = D.my;
      }
      D = y;
      const ayni = JSON.stringify([D.c, D.mod]) === eski;
      if (D.c.map((c) => c.t).join() !== turu) sec = -1;
      ["mod", "gz", "d", "kg"].forEach((k) => {
        if (S["set_" + k]) S["set_" + k](D[k]);
      });
      if (S.set_al) S.set_al(!!D.al);
      if (S.set_yk) S.set_yk(D.o);
      if (d && d.hz && S.set_hz) S.set_hz(say(d.hz, 0.05, 2, 0.25));
      goster();
      panel();
      if (uzak && d && Number(d.r) > 0) {
        const z = clamp(Number(d.z) || 0, 0, 200);
        if (r !== d.r || !ayni || d.p && W.t > z + CK_ADIM * 1.5) {
          W = ckKur(D.c);
          ongoru();
        }
        r = d.r;
        p = d.p ? 1 : 0;
        acc = 0;
        if (W.t < z) git(z);
        adla();
      } else degisti();
    };
    const basla = () => {
      if (!D.c.length) return toast("Önce bir yıldız ve gezegen koy.");
      if (!r) {
        r = ++no + Math.floor(Math.random() * 1e6);
        p = 0;
        W = ckKur(D.c);
        acc = 0;
      } else p = p ? 0 : 1;
      adla();
    };
    const M = kurSvg, K = kurTez(S, {
      araclar: [["sec", "Seç", M('<path d="M11 3.5v15l4-3.6 2.6 5.6 2.6-1.2-2.6-5.500 5.400-.5Z"/>')], ["yil", "Yıldız", M('<circle cx="16" cy="12" r="5"/><path d="M16 2.500v2M16 19.500v2M6.500 12h2M23.500 12h2M9.300 5.300l1.400 1.400M21.300 17.300l1.400 1.400M9.300 18.700l1.400-1.400M21.300 6.700l1.400-1.400"/>')], ["gez", "Gezegen", M('<circle cx="16" cy="12" r="6"/><path d="M6 15.500c2 2.500 20-3.500 20-7" />')], ["sil", "Sil", M('<path d="M9 7h14M13 7V4.500h6V7M11 7l1 13h8l1-13"/>')]],
      dug: [["bas", "Başlat", () => basla()], ["basa", "Başa al", () => degisti()]],
      ilk: "sec",
      al,
      ver,
      bos: () => ckD({ c: [ckY(1)], o: D.o }),
      hazir: [["Çember yörünge", CK_HAZIR.dunya], ["Eliptik yörünge", CK_HAZIR.elips], ["İki gezegen", CK_HAZIR.iki], ["Çift yıldız", CK_HAZIR.cift], ["Güneş, Dünya, Jüpiter", CK_HAZIR.jup]],
      secildi: (a) => {
        golge = null;
        if (a !== "sec") {
          sec = -1;
          panel();
        }
      }
    });
    const arac = $("#sim-arac");
    S.choice("mod", "Bölüm", [["sis", "Yörüngeler"], ["yuz", "Yüzeyde ve uzakta"]], "sis");
    B.sis = [S.slider("hz", "Zamanın akışı", 0.05, 2, 0.05, 0.25, (x) => nf(x, 2) + " yıl/s"), S.slider("yk", "Yakınlık", 20, 500, 5, 170, (x) => "×" + nf(x / 170, 1)), S.toggle("al", "Eşit sürede taranan alanlar", false), S.toggle("ok", "Çekim kuvveti ve hız oklarını göster", true)];
    B.yuz = [S.choice("gz", "Gök cismi", Object.keys(CK_GZ).map((k) => [k, CK_GZ[k][0]]), "dunya"), S.slider("d", "Merkeze uzaklık", 0, 4, 0.01, 1, (x) => nf(x, 2) + " R"), S.slider("kg", "Kütlen", 10, 150, 1, 60, (x) => x + " kg")];
    const goster = () => {
      const y = D.mod === "yuz";
      B.sis.forEach((e) => {
        e.hidden = y;
      });
      B.yuz.forEach((e) => {
        e.hidden = !y;
      });
      if (arac) arac.hidden = y;
    };
    const panel = () => {
      const c = D.c[sec];
      K.panel(c && D.mod === "sis" ? (kutu) => {
        const b = document.createElement("p");
        b.className = "f-h";
        b.textContent = c.t === "y" ? "Yıldız" : "Gezegen";
        kutu.appendChild(b);
        if (c.t === "y") S.slider("p_m", "Kütle", 0.2, 5, 0.1, c.m, (x) => nf(x, 1) + " Güneş");
        else S.choice("p_k", "Kütle", CK_KUT.map(([k, ad]) => [k, ad]), (CK_KUT.find((k) => Math.abs(k[0] * CK_DM / c.m - 1) < 0.02) || [0])[0]);
        S.slider("p_s", "İlk hız", 0, 80, 0.1, say(Math.hypot(c.vx, c.vy) * CK_KMS, 0, 80, 0, 10), (x) => nf(x, 1) + " km/s");
        S.slider("p_y", "Hızın yönü", -180, 180, 1, Math.round(Math.atan2(c.vy, c.vx) * 180 / Math.PI), (x) => nf(x, 0) + "°");
        S.button("Çember hızı ver", () => {
          cember(sec);
          bitti();
          panel();
        });
        S.button("Sil", () => sil(sec));
      } : null);
    };
    const sil = (i) => {
      D.c.splice(i, 1);
      sec = -1;
      panel();
      bitti();
    };
    const cember = (i) => {
      const c = D.c[i], V = ckKur(D.c), b = ckRef(V, V.C[i]) || V.C.find((q2) => q2.t === "y" && q2.i !== i);
      if (!c || !b) return;
      const q = D.c[b.i], dx = c.x - q.x, dy = c.y - q.y, d = Math.hypot(dx, dy) || 1, Mt = c.m + q.m, v = Math.sqrt(CK_G * Mt / d), yon2 = dx * (c.vy - q.vy) - dy * (c.vx - q.vx) < 0 ? -1 : 1, ux = -dy / d * yon2, uy = dx / d * yon2;
      if (c.t === "y" && q.t === "y") {
        c.vx = say(ux * v * q.m / Mt, -40, 40, 0);
        c.vy = say(uy * v * q.m / Mt, -40, 40, 0);
        q.vx = say(-ux * v * c.m / Mt, -40, 40, 0);
        q.vy = say(-uy * v * c.m / Mt, -40, 40, 0);
      } else {
        c.vx = say(q.vx + ux * v, -40, 40, 0);
        c.vy = say(q.vy + uy * v, -40, 40, 0);
      }
    };
    const cemberMi = (i) => {
      const V = ckKur(D.c), e = V.C[i] && ckOge(V, V.C[i]);
      return !!e && e.e < 0.02;
    };
    let bek = 0;
    const sonra = () => {
      degisti();
      clearTimeout(bek);
      bek = setTimeout(K.kayit, 350);
    };
    S.changed = (id) => {
      const v = S.vals;
      if (id === "ok" || id === "hz") return;
      if (id === "yk") {
        D.o = v.yk;
        return r ? 0 : ongoru();
      }
      if (id === "mod") {
        D.mod = v.mod;
        sec = -1;
        goster();
        panel();
        return bitti();
      }
      if (id === "al") {
        D.al = v.al ? 1 : 0;
        return K.kayit();
      }
      if (id === "gz") {
        D.gz = v.gz;
        return K.kayit();
      }
      if (id === "d" || id === "kg") {
        D[id] = v[id];
        clearTimeout(bek);
        bek = setTimeout(K.kayit, 350);
        return;
      }
      const c = D.c[sec];
      if (!c) return;
      if (id === "p_m") c.m = v.p_m;
      if (id === "p_k") c.m = v.p_k * CK_DM;
      if (id === "p_s" || id === "p_y") {
        const a = v.p_y * Math.PI / 180, s = v.p_s / CK_KMS;
        c.vx = say(s * Math.cos(a), -40, 40, 0);
        c.vy = say(s * Math.sin(a), -40, 40, 0);
      }
      sonra();
    };
    const X = (x) => 500 + (x - D.mx) * D.o, Y = (y) => S.H / 2 - (y - D.my) * D.o, iX = (x) => (x - 500) / D.o + D.mx, iY = (y) => (S.H / 2 - y) / D.o + D.my, cap = (c) => c.t === "y" ? Math.max(15, ckYc(c) * D.o) : 9 + 2.6 * Math.log10(Math.max(1, c.m / CK_DM));
    const simdi = (i) => r ? W.C[i] : D.c[i], ucu = (c) => {
      const v = Math.hypot(c.vx, c.vy);
      return v ? [X(c.x) + c.vx * CK_OK, Y(c.y) - c.vy * CK_OK] : [X(c.x) + cap(c) + 40, Y(c.y)];
    };
    const bulC = (x, y) => {
      let e = -1, m = 34;
      D.c.forEach((c, i) => {
        const q = simdi(i);
        if (r && !q.var) return;
        const d = Math.hypot(X(q.x) - x, Y(q.y) - y) - cap(c);
        if (d < m) {
          m = d;
          e = i;
        }
      });
      return e;
    };
    const yon = (x, y) => {
      D.d = clamp(Math.round(Math.hypot(x - 230, y - 300) / 170 * 50) / 50, 0, 4);
      if (S.set_d) S.set_d(D.d);
    };
    D = temiz(CK_HAZIR.dunya);
    W = ckKur(D.c);
    ongoru();
    goster();
    K.basla();
    panel();
    const YAZI = "#EDE9FF", YAZ2 = "#A9A2C9", yildizlar = Array.from({ length: 70 }, (_, i) => [i * 379.7 % 1e3, (i * 233.3 + i * i * 7) % 1e3, 0.8 + i % 4 * 0.5]);
    const cizSis = () => {
      const g = S.g, c = S.c, H = S.H;
      g.fillStyle = "#14102A";
      g.fillRect(0, 0, 1e3, H);
      yildizlar.forEach((q) => {
        if (q[1] < H) S.circle(q[0], q[1], q[2], "rgba(255,255,255,.45)");
      });
      let ab = 1;
      if (D.o < 60) ab = 5;
      if (D.o > 300) ab = 0.5;
      const L = ab * D.o;
      S.line(970 - L, H - 26, 970, H - 26, YAZ2, 4);
      S.line(970 - L, H - 34, 970 - L, H - 18, YAZ2, 4);
      S.line(970, H - 34, 970, H - 18, YAZ2, 4);
      S.text(nf(ab, 1) + " AB", 970 - L / 2, H - 42, { size: 18, align: "center", color: YAZ2, weight: 800 });
      if (!r && on) on.iz.forEach((iz, i) => {
        if (D.c[i].t === "y" && D.c.length < 3 && iz.length < 4) return;
        g.save();
        g.strokeStyle = D.c[i].t === "y" ? "#FFD166" : CK_RENK[i % CK_RENK.length];
        g.globalAlpha = 0.75;
        g.lineWidth = 3;
        g.setLineDash([10, 9]);
        g.beginPath();
        iz.forEach((q, k2) => k2 ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1])));
        g.stroke();
        g.restore();
        if (on.vur.includes(i)) {
          const s = iz[iz.length - 1];
          S.text("çarpar", X(s[0]), Y(s[1]) - 30, { size: 19, align: "center", color: "#FF8A8A", weight: 900 });
        }
      });
      const iA = sec >= 0 && D.c[sec].t === "g" ? sec : D.c.findIndex((q) => q.t === "g"), k = r && D.al && W.C[iA] && W.C[iA].var && W.C[iA].sk;
      if (k) {
        const b = W.C[k.b], ciz = (l, renk) => {
          if (l.length < 2) return;
          g.fillStyle = renk;
          g.beginPath();
          g.moveTo(X(b.x), Y(b.y));
          l.forEach((q2) => g.lineTo(X(b.x + q2[0]), Y(b.y + q2[1])));
          g.closePath();
          g.fill();
        };
        k.l.forEach((s, i) => ciz(s.p, i % 2 ? "rgba(168,146,255,.42)" : "rgba(255,190,90,.38)"));
        const q = W.C[iA];
        ciz(k.p.concat([[q.x - b.x, q.y - b.y]]), "rgba(255,255,255,.28)");
      }
      if (r) W.C.forEach((q, i) => {
        if (q.iz.length < 2) return;
        g.save();
        g.strokeStyle = q.t === "y" ? "#FFD166" : CK_RENK[i % CK_RENK.length];
        g.lineWidth = 3;
        g.globalAlpha = 0.7;
        g.beginPath();
        q.iz.forEach((z, j) => j ? g.lineTo(X(z[0]), Y(z[1])) : g.moveTo(X(z[0]), Y(z[1])));
        g.stroke();
        g.restore();
      });
      D.c.forEach((q, i) => {
        const z = simdi(i);
        if (r && !z.var) return;
        const x = X(z.x), y = Y(z.y), R = r && q.t === "y" ? Math.max(15, z.r * D.o) : cap(q);
        if (q.t === "y") {
          const G = g.createRadialGradient(x, y, R * 0.6, x, y, R * 2.6);
          G.addColorStop(0, "rgba(255,200,70,.75)");
          G.addColorStop(1, "rgba(255,180,40,0)");
          S.circle(x, y, R * 2.6, G);
          S.circle(x, y, R, "#FFD45E", "#FFF1B8", 3);
        } else {
          S.circle(x, y, R, CK_RENK[i % CK_RENK.length]);
          g.save();
          g.globalAlpha = 0.35;
          S.circle(x - R * 0.3, y - R * 0.3, R * 0.35, "#fff");
          g.restore();
          if (D.c.filter((q2) => q2.t === "g").length > 1) S.text(String(D.c.slice(0, i + 1).filter((q2) => q2.t === "g").length), x, y + R + 22, { size: 19, align: "center", base: "middle", color: YAZI, weight: 900 });
        }
        if (sec === i) S.circle(x, y, R + 9, null, "#fff", 3);
        const v = Math.hypot(z.vx, z.vy);
        if (S.vals.ok || sec === i && !r) {
          if (v > 0.05) S.arrow(x, y, x + z.vx * CK_OK, y - z.vy * CK_OK, "#5CD396", 6);
          if (q.t === "g" && S.vals.ok) {
            const w = r ? W.C[i] : on && ckKurIvme(i), a = Math.hypot(w.ax, w.ay);
            if (a > 0.01) {
              const L2 = clamp(26 * Math.sqrt(a / 10), 16, 120);
              S.arrow(x, y, x + w.ax / a * (L2 + R), y - w.ay / a * (L2 + R), "#FF8A8A", 6);
            }
          }
        }
      });
      if (golge) {
        g.save();
        g.globalAlpha = 0.5;
        S.circle(golge[0], golge[1], golge[2] === "yil" ? 0.09 * D.o : 10, golge[2] === "yil" ? "#FFD45E" : "#5AA9FF");
        g.restore();
      }
      if (!r && sec >= 0) {
        const u = ucu(D.c[sec]);
        S.circle(u[0], u[1], 17, "#5CD396", "#14102A", 5);
        S.text("hız", u[0], u[1] - 32, { size: 18, align: "center", base: "middle", color: YAZI, weight: 800 });
      }
      if (!D.c.length) S.text("Aşağıdan yıldız ya da gezegen seç, uzaya dokun", 500, H / 2, { size: 26, align: "center", base: "middle", color: YAZI });
    };
    let ivK = "", ivW = null;
    const ckKurIvme = (i) => {
      const k = JSON.stringify(D.c);
      if (k !== ivK) {
        ivK = k;
        ivW = ckKur(D.c);
      }
      return ivW.C[i];
    };
    const oran = (d) => d <= 1 ? d : 1 / (d * d);
    const cizYuz = () => {
      const g = S.g, c = S.c, [ad, Rk, g0, renk] = CK_GZ[D.gz], ox = 230, oy = 300, R = 170, x = ox + R * D.d, k = oran(D.d);
      const G = g.createRadialGradient(ox - 50, oy - 60, 20, ox, oy, R);
      G.addColorStop(0, renk);
      G.addColorStop(1, c.dark ? "#1B1530" : "#4B4566");
      g.save();
      g.globalAlpha = 0.9;
      S.circle(ox, oy, R, G);
      g.restore();
      if (D.d < 1) {
        g.save();
        g.globalAlpha = 0.35;
        S.circle(ox, oy, R * D.d, "#fff");
        g.restore();
      }
      for (let i = 1; i < 5; i++) {
        const u = ox + R * i;
        S.line(u, oy + (i === 1 ? 0 : -10), u, 488, c.line, 2, [6, 8]);
        S.text(i === 1 ? "R" : i + "R", i === 1 ? u + 22 : u, oy + 34, { size: 20, align: "center", base: "middle", color: c.ink2, weight: 800, bg: i === 1 ? null : c.bg });
      }
      S.line(ox, oy, 960, oy, c.ink2, 2.5, [8, 8]);
      S.circle(ox, oy, 6, "#fff");
      S.text(ad, ox, oy - R - 28, { size: 24, align: "center", base: "middle", weight: 900 });
      S.circle(x, oy - 62, 15, c.brand, c.bg, 3);
      g.strokeStyle = c.brand;
      g.lineWidth = 9;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(x, oy - 42);
      g.lineTo(x, oy - 18);
      g.moveTo(x - 15, oy - 34);
      g.lineTo(x + 15, oy - 34);
      g.moveTo(x, oy - 18);
      g.lineTo(x - 10, oy);
      g.moveTo(x, oy - 18);
      g.lineTo(x + 10, oy);
      g.stroke();
      if (k > 4e-3) {
        const L = 26 + 150 * k;
        S.arrow(x, oy - 96, x - L, oy - 96, c.danger, 8);
      }
      S.text(nf(D.kg * g0 * k, 0) + " N", Math.min(x + 14, 880), Math.min(oy - 98, D.d < 1 ? oy - R - 8 : 999), { size: 24, base: "middle", weight: 900, color: c.danger });
      const A = S.axes([ox, 500, R * 4, 200], [0, 4], [0, 1.12], { gx: 1, tx: 1, fx: (v) => v ? v === 1 ? "R" : v + "R" : "0" });
      S.text("g", ox - 14, 506, { size: 22, align: "right", base: "middle", weight: 900 });
      S.text(nf(g0, 1), ox - 12, A.Y(1), { size: 19, align: "right", base: "middle", color: c.ink2 });
      S.line(ox, A.Y(1), A.X(1), A.Y(1), c.line, 2, [6, 7]);
      A.plot(oran, c.brand, 6, 0, 4);
      S.circle(A.X(D.d), A.Y(k), 12, c.danger, c.bg, 4);
    };
    return {
      al: () => Object.assign(al(), { o: D.o, mx: D.mx, my: D.my }, r ? { r, p, z: Math.round(W.t * 1e5) / 1e5, hz: S.vals.hz } : {}),
      ver: K.ver,
      kur: K.ac,
      gor: () => ({ D, W, r, al: D.al }),
      tus(e) {
        if (K.tus(e)) return true;
        if (D.mod !== "sis") return false;
        if (e.key === " " || e.key === "Enter") {
          basla();
          labOyna("h");
          return true;
        }
        if ((e.key === "Delete" || e.key === "Backspace") && sec >= 0 && !r) {
          sil(sec);
          return true;
        }
        return false;
      },
      ust(x, y) {
        golge = D.mod === "sis" && (K.arac === "yil" || K.arac === "gez") ? [x, y, K.arac] : null;
      },
      pinch(k, x, y) {
        if (D.mod !== "sis") return;
        const a = iX(x), b = iY(y);
        D.o = clamp(D.o / k, 20, 500);
        D.mx = clamp(a - (x - 500) / D.o, -40, 40);
        D.my = clamp(b - (S.H / 2 - y) / D.o, -40, 40);
        S.set_yk(D.o);
      },
      down(x, y) {
        kay = false;
        golge = null;
        if (D.mod === "yuz") {
          if (y > 440 && !(y > 490 && x > 215)) return false;
          tut = { t: "yuz" };
          yon(x, y > 440 ? 300 : y);
          return true;
        }
        const a = K.arac;
        if (a !== "sec" && r) degisti();
        if (a === "yil" || a === "gez") {
          if (D.c.length >= CK_ENCOK) {
            toast("En çok " + CK_ENCOK + " gök cismi konabilir.");
            return false;
          }
          const q = a === "yil" ? ckY(1, 0, 0) : ckG(1, 0, 0, 0, 0);
          q.x = say(iX(x), -40, 40, 0, 20);
          q.y = say(iY(y), -40, 40, 0, 20);
          const y0 = D.c.filter((k) => k.t === "y");
          D.c.push(q);
          sec = D.c.length - 1;
          if (a === "gez" ? y0.length : y0.length === 1 && Math.hypot(y0[0].vx, y0[0].vy) < 0.01) cember(sec);
          K.sec("sec");
          sec = D.c.length - 1;
          degisti();
          panel();
          tut = { t: "c", dx: 0, dy: 0, yeni: true, cem: a === "gez" || y0.length === 1 };
          return true;
        }
        if (a === "sil") {
          const i2 = bulC(x, y);
          if (i2 >= 0) sil(i2);
          return false;
        }
        if (!r && sec >= 0) {
          const u = ucu(D.c[sec]);
          if (Math.hypot(u[0] - x, u[1] - y) < 44) {
            tut = { t: "v" };
            return true;
          }
        }
        const i = bulC(x, y);
        if (i < 0) {
          if (sec >= 0) {
            sec = -1;
            panel();
          }
          tut = { t: "pan", x, y, mx: D.mx, my: D.my };
          return true;
        }
        if (sec !== i) {
          sec = i;
          panel();
        }
        if (r) return false;
        tut = { t: "c", x, y, dx: X(D.c[i].x) - x, dy: Y(D.c[i].y) - y, cem: cemberMi(i) };
        return true;
      },
      move(x, y) {
        if (!tut) return;
        if (tut.t === "yuz") return yon(x, y > 440 ? 300 : y);
        if (tut.t === "pan") {
          D.mx = clamp(tut.mx - (x - tut.x) / D.o, -40, 40);
          D.my = clamp(tut.my + (y - tut.y) / D.o, -40, 40);
          return;
        }
        const c = D.c[sec];
        if (!c) return;
        if (tut.t === "v") {
          kay = true;
          const vx = (x - X(c.x)) / CK_OK, vy = (Y(c.y) - y) / CK_OK, v = Math.hypot(vx, vy);
          if (v * CK_OK < cap(c) + 6) c.vx = c.vy = 0;
          else {
            const s = Math.min(80, Math.round(v * CK_KMS * 2) / 2) / CK_KMS, a = Math.round(Math.atan2(vy, vx) * 36 / Math.PI) * 5 * Math.PI / 180;
            c.vx = say(s * Math.cos(a), -40, 40, 0);
            c.vy = say(s * Math.sin(a), -40, 40, 0);
          }
          if (S.set_p_s) {
            S.set_p_s(say(Math.hypot(c.vx, c.vy) * CK_KMS, 0, 80, 0, 10));
            S.set_p_y(Math.round(Math.atan2(c.vy, c.vx) * 180 / Math.PI));
          }
        } else {
          if (!kay && !tut.yeni && Math.hypot(x - tut.x, y - tut.y) < 14) return;
          kay = true;
          c.x = say(iX(x + tut.dx), -40, 40, 0, 20);
          c.y = say(iY(y + tut.dy), -40, 40, 0, 20);
          if (tut.cem) cember(sec);
        }
        degisti();
        K.gecici();
      },
      up(vaz) {
        const t = tut;
        tut = null;
        if (!t || vaz === true || t.t === "pan") return;
        if (t.t === "yuz") return K.kayit();
        if (kay || t.yeni) {
          bitti();
          panel();
        }
      },
      draw(dt) {
        if (D.mod === "yuz") {
          cizYuz();
          const [, Rk, g0] = CK_GZ[D.gz], k = oran(D.d), h = (D.d - 1) * Rk;
          return S.kv([["Çekim ivmesi", nf(g0 * k, 2) + " m/s²", "hl"], ["Ağırlığın", nf(D.kg * g0 * k, 0) + " N"], ["Kütlen (değişmez)", D.kg + " kg"], ["Yüzeydekine oranı", "%" + nf(k * 100, 0)], [h >= 0 ? "Yüzeyden yükseklik" : "Yüzeyden derinlik", nf(Math.abs(h), 0) + " km"]]);
        }
        if (r && !p) {
          acc += dt * S.vals.hz;
          let n = 0;
          while (acc >= CK_ADIM && n++ < 260) {
            ckAdim(W, CK_ADIM);
            ckYaz(W, CK_ADIM);
            acc -= CK_ADIM;
          }
          if (W.t > 200) {
            p = 1;
            adla();
          }
        }
        cizSis();
        if (r && !p && S.t - okundu < 0.12) return;
        okundu = S.t;
        const L = [["Süre", nf(W.t, 2) + " yıl", "hl"]], GZ = D.c.map((q2, i2) => i2).filter((i2) => D.c[i2].t === "g"), i = sec >= 0 ? sec : GZ.length === 1 ? GZ[0] : -1, c = W.C[i], tur = (e) => e.a === null ? "Açık: geri dönmez" : e.q < e.b.r + 0.02 ? "Elips, yıldıza çarpar" : e.e < 0.03 ? "Çember" : "Elips";
        if (c && !c.var) L.push(["Sonuç", "Yıldıza çarptı"]);
        else if (c) {
          const e = ckOge(W, c);
          L.push(["Sürat", nf(Math.hypot(c.vx, c.vy) * CK_KMS, 1) + " km/s"]);
          if (e) {
            L.push(["Uzaklık", nf(e.r, 2) + " AB"], ["Yörünge", tur(e)]);
            if (e.T) L.push(["Periyot", nf(e.T, 2) + " yıl"], c.t === "g" ? ["T²/a³", nf(e.T * e.T / (e.a * e.a * e.a), 2)] : null);
          }
        } else if (GZ.length) GZ.slice(0, 5).forEach((i2, k) => {
          const q2 = W.C[i2], e = q2.var && ckOge(W, q2);
          L.push([k + 1 + ". gezegen", !q2.var ? "Yıldıza çarptı" : !e ? "Yıldız yok" : e.T ? "a = " + nf(e.a, 2) + " AB, T = " + nf(e.T, 2) + " yıl, T²/a³ = " + nf(e.T * e.T / (e.a * e.a * e.a), 2) : "Kaçıyor"]);
        });
        const q = W.C[i >= 0 ? i : GZ[0]], s = D.al && q && q.sk;
        if (s && s.l.length > 1) L.push(["Eşit sürede taranan alan", s.l.slice(-3).map((z) => nf(z.A, 3)).join(" = ") + " AB²"]);
        S.kv(L);
      },
      bitir() {
        clearTimeout(bek);
      }
    };
  }
});
