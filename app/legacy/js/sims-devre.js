/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const DV_N = 9, DV_M = 7, DV_A = 111, DV_X = 56, DV_Y = 57, DV_MAX = 90;
const DV_AD = { tel: "Kablo", pil: "Pil", dir: "Direnç", lam: "Lamba", anh: "Anahtar", amp: "Ampermetre", vol: "Voltmetre" };
function dvGauss(A, b) {
  const n = b.length, x = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-13) continue;
    [A[i], A[p]] = [A[p], A[i]];
    [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) {
      const f = A[r][i] / A[i][i];
      if (!f) continue;
      for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
      b[r] -= f * b[i];
    }
  }
  for (let i = n - 1; i >= 0; i--) {
    if (Math.abs(A[i][i]) < 1e-13) continue;
    let s = b[i];
    for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c];
    x[i] = s / A[i][i];
  }
  return x;
}
const dvMat = (n) => Array.from({ length: n }, () => new Array(n).fill(0));
function dvCoz(P) {
  const no = (x2, y) => y * DV_N + x2, uf = {}, bul = (a) => {
    while (uf[a] !== a) a = uf[a] = uf[uf[a]];
    return a;
  };
  const E = P.map((p) => ({ p, a: no(p.x, p.y), b: p.h ? no(p.x, p.y + 1) : no(p.x + 1, p.y), i: 0, v: 0, kd: false })), tel = (e) => e.p.t === "tel" || e.p.t === "amp" || e.p.t === "anh" && !!e.p.k;
  E.forEach((e) => {
    if (uf[e.a] === void 0) uf[e.a] = e.a;
    if (uf[e.b] === void 0) uf[e.b] = e.b;
  });
  E.forEach((e) => {
    if (tel(e)) uf[bul(e.a)] = bul(e.b);
  });
  const ix = {};
  let n = 0;
  Object.keys(uf).forEach((k) => {
    const r = bul(+k);
    if (ix[r] === void 0) ix[r] = n++;
  });
  const nd = (k) => ix[bul(k)], PL = E.filter((e) => e.p.t === "pil"), m = PL.length, ada = Array.from({ length: n }, (_, i) => i), kok = (i) => {
    while (ada[i] !== i) i = ada[i];
    return i;
  };
  E.forEach((e) => {
    e.na = nd(e.a);
    e.nb = nd(e.b);
    if (!tel(e) && e.p.t !== "anh") ada[kok(e.na)] = kok(e.nb);
  });
  const A = dvMat(n + m), b = new Array(n + m).fill(0), gec = (e) => e.p.t === "vol" ? 1e-7 : e.p.t === "dir" || e.p.t === "lam" ? 1 / e.p.v : 0;
  E.forEach((e) => {
    const g = gec(e);
    if (!g || e.na === e.nb) return;
    A[e.na][e.na] += g;
    A[e.nb][e.nb] += g;
    A[e.na][e.nb] -= g;
    A[e.nb][e.na] -= g;
  });
  PL.forEach((e, j) => {
    const p = e.p.d ? e.nb : e.na, q = e.p.d ? e.na : e.nb, s = n + j;
    A[p][s] -= 1;
    A[q][s] += 1;
    A[s][p] += 1;
    A[s][q] -= 1;
    A[s][s] += Math.max(1e-4, e.p.r || 0);
    b[s] = e.p.v;
  });
  for (let i = 0; i < n; i++) if (kok(i) === i) {
    A[i].fill(0);
    A[i][i] = 1;
    b[i] = 0;
  }
  const x = n ? dvGauss(A, b) : [];
  E.forEach((e) => {
    if (tel(e)) return;
    e.v = x[e.na] - x[e.nb];
    e.i = e.v * gec(e);
    e.kd = e.na === e.nb;
  });
  PL.forEach((e, j) => {
    e.i = e.p.d ? x[n + j] : -x[n + j];
  });
  const J = {}, kum = {};
  E.forEach((e) => {
    if (!tel(e)) {
      J[e.b] = (J[e.b] || 0) + e.i;
      J[e.a] = (J[e.a] || 0) - e.i;
    }
  });
  E.filter(tel).forEach((e) => {
    (kum[e.na] = kum[e.na] || []).push(e);
  });
  Object.values(kum).forEach((l) => {
    const di = {}, dl = [];
    l.forEach((e) => [e.a, e.b].forEach((k) => {
      if (di[k] === void 0) {
        di[k] = dl.length;
        dl.push(k);
      }
    }));
    const L = dvMat(dl.length), r = dl.map((k) => J[k] || 0);
    l.forEach((e) => {
      const u = di[e.a], w = di[e.b];
      L[u][u]++;
      L[w][w]++;
      L[u][w]--;
      L[w][u]--;
    });
    L[0].fill(0);
    L[0][0] = 1;
    r[0] = 0;
    const v = dvGauss(L, r);
    l.forEach((e) => {
      e.i = v[di[e.a]] - v[di[e.b]];
    });
  });
  E.forEach((e) => {
    if (Math.abs(e.i) < 1e-5) e.i = 0;
    e.g = e.p.t === "dir" || e.p.t === "lam" ? Math.abs(e.v * e.i) : 0;
  });
  const kisa = PL.some((e) => Math.abs(e.i) > 400), yan = E.filter((e) => e.p.t === "lam" && e.g > 0.02), tek = m === 1 && !kisa ? PL[0] : null;
  return { E, PL, kisa, yan, it: tek ? Math.abs(tek.i) : 0, req: tek && Math.abs(tek.i) > 1e-4 ? Math.abs(tek.v / tek.i) : null };
}
function dvYap(yollar, parcalar) {
  const M = /* @__PURE__ */ new Map(), an = (p) => p.x + "," + p.y + "," + p.h;
  yollar.forEach((y) => {
    for (let i = 1; i < y.length; i++) {
      let [x, z] = y[i - 1];
      const [X, Z] = y[i];
      while (x !== X || z !== Z) {
        const dx = Math.sign(X - x), dz = dx ? 0 : Math.sign(Z - z), p = { t: "tel", x: Math.min(x, x + dx), y: Math.min(z, z + dz), h: dz ? 1 : 0 };
        M.set(an(p), p);
        x += dx;
        z += dz;
      }
    }
  });
  parcalar.forEach(([t, x, y, h, v, e]) => {
    const p = Object.assign({ t, x, y, h }, v != null ? { v } : {}, e || {});
    M.set(an(p), p);
  });
  return { p: Array.from(M.values()) };
}
const DV_KUTU = [[1, 1], [7, 1], [7, 5], [1, 5], [1, 1]];
const DV_HAZIR = {
  tek: dvYap([DV_KUTU], [["pil", 1, 3, 1, 12, { d: 0 }], ["lam", 4, 1, 0, 6], ["anh", 4, 5, 0, null, { k: 0 }]]),
  seri: dvYap([DV_KUTU], [["pil", 1, 3, 1, 12, { d: 0 }], ["lam", 2, 1, 0, 4], ["lam", 5, 1, 0, 8], ["amp", 4, 5, 0]]),
  par: dvYap([[[1, 1], [6, 1], [6, 5], [1, 5], [1, 1]], [[4, 1], [4, 5]]], [["pil", 1, 3, 1, 12, { d: 0 }], ["lam", 4, 3, 1, 4], ["lam", 6, 3, 1, 8], ["amp", 2, 1, 0]]),
  kar: dvYap([[[1, 1], [7, 1], [7, 5], [1, 5], [1, 1]], [[5, 1], [5, 5]]], [["pil", 1, 3, 1, 12, { d: 0 }], ["lam", 2, 1, 0, 4], ["lam", 5, 3, 1, 4], ["lam", 7, 3, 1, 4]]),
  kop: dvYap([[[1, 0], [4, 0]], [[4, 0], [2, 0], [2, 5], [6, 5], [6, 0], [4, 0]], [[2, 3], [6, 3]], [[4, 5], [4, 6], [1, 6], [1, 0]]], [["pil", 1, 3, 1, 12, { d: 0 }], ["dir", 2, 1, 1, 4], ["dir", 6, 1, 1, 8], ["dir", 2, 4, 1, 6], ["dir", 6, 4, 1, 6], ["amp", 4, 3, 0]]),
  ic: dvYap([DV_KUTU, [[1, 2], [0, 2], [0, 5], [1, 5]]], [["pil", 1, 3, 1, 12, { d: 0, r: 1 }], ["vol", 0, 3, 1], ["lam", 4, 1, 0, 5], ["anh", 4, 5, 0, null, { k: 1 }]])
};
const dvAkan = (R) => R.E.filter((e) => (e.p.t === "dir" || e.p.t === "lam") && Math.abs(e.i) > 0.01);
defSim({
  id: "devrekur",
  aspect: 0.78,
  lead: "Aracı seç, iki noktanın arasına dokun. Kabloyu parmağını sürükleyerek çek. Parçaya dokununca değerini değiştirirsin.",
  tries: ["Aynı iki lambayı önce seri, sonra paralel bağla: pilden çıkan akım kaç katına çıktı?", "Voltmetreyi devreye seri bağla: lamba neden söndü?", "Lambanın iki ucunu kabloyla birleştir: akım hangi yolu seçti?", "İki pili önce aynı yönde, sonra ters yönde seri bağla: gerilim ne oldu?"],
  note: "<b>V = i·R</b>, <b>P = V·i</b>. Seri bağlı dirençler toplanır; paralel bağlılarda <b>1/R<sub>eş</sub> = 1/R<sub>1</sub> + 1/R<sub>2</sub></b>. Ampermetre <b>seri</b> (iç direnci çok küçük), voltmetre <b>paralel</b> (iç direnci çok büyük) bağlanır.",
  gorev: [
    { q: "Anahtara dokunup lambayı yak.", ip: "“Seç” aracıyla alttaki anahtara dokun. Lamba yoksa “Hazır düzenler”den “Tek lamba”yı aç.", w: "Akım ancak kapalı bir yolda dolanır. Anahtar açıkken yol kopuktur, hiçbir yerde akım yoktur.", ok: (g) => g.R.yan.length > 0 && g.P.some((p) => p.t === "anh" && p.k) },
    { q: "Bir lambanın akımını ampermetreyle, gerilimini voltmetreyle ölç.", ip: "Ampermetreyi lambayla aynı kola, voltmetreyi lambanın iki ucuna bağla.", w: "Ampermetre seri, voltmetre paralel bağlanır. Voltmetrenin okuduğunu ampermetreninkine bölersen lambanın direncini bulursun: R = V / i.", el: 2, ok: (g) => g.R.E.some((e) => e.p.t === "amp" && Math.abs(e.i) > 0.01) && g.R.E.some((e) => e.p.t === "vol" && Math.abs(e.v) > 0.1 && g.R.yan.some((l) => l.na === e.na && l.nb === e.nb || l.na === e.nb && l.nb === e.na)) },
    { q: "Üç lamba bağla; hangisini silersen sil öbür ikisi yanmaya devam etsin.", ip: "Her lambanın kendi yolu olmalı: üçü de pilin iki ucuna ayrı ayrı bağlansın.", w: "Paralel kolların her biri pilin gerilimini doğrudan alır. Bir kol kopunca öbürleri etkilenmez; evdeki prizler de böyle bağlıdır.", el: 3, ok: (g) => g.R.yan.length >= 3 && !g.R.kisa && g.R.yan.every((l) => g.coz(g.P.filter((p) => p !== l.p)).yan.length === g.R.yan.length - 1) },
    { q: "Dirençleri eşit üç lambadan ikisi aynı, biri daha parlak yansın.", ip: "Birini ana kola koy, öbür ikisini kendi aralarında paralel bağla.", w: "Ana koldaki lambadan akımın tamamı geçer, paralel kollara yarısı düşer. P = i²·R olduğundan ana koldaki 4 kat güçlü yanar.", el: 1, ok: (g) => {
      const l = g.R.yan.map((e) => e.g).sort((a, b) => a - b), r = g.R.yan.map((e) => e.p.v);
      return l.length === 3 && r.every((x) => x === r[0]) && Math.abs(l[1] - l[0]) < 0.01 * l[1] && l[2] > 1.3 * l[1];
    } },
    { q: "İki lambadan birini kısa devre et: o sönsün, öbürü yanmaya devam etsin.", ip: "Lambaların seri olduğu bir devrede, birinin iki ucunu kabloyla birleştir.", w: "Akım dirençsiz yolu seçer. İki ucu telle birleşen lambanın uçları arasında gerilim kalmaz, bu yüzden söner. Devrenin direnci azaldığı için öbürü daha parlak yanar.", el: 1, ok: (g) => !g.R.kisa && g.R.yan.length > 0 && g.R.E.some((e) => e.p.t === "lam" && e.kd) },
    { q: "En az iki direnç ya da lamba kullan, ampermetre tam 2 A göstersin.", ip: "Pil 12 V ise devrenin eşdeğer direnci 6 Ω olmalı.", w: "i = V / R: ana kolun akımını pilin gerilimi ile eşdeğer direnç birlikte belirler. Aynı 2 A birçok farklı devreyle elde edilir.", el: 2, ok: (g) => !g.R.kisa && dvAkan(g.R).length >= 2 && g.R.E.some((e) => e.p.t === "amp" && Math.abs(Math.abs(e.i) - 2) < 4e-3) },
    { q: "Köprüyü dengele: ortadaki ampermetre 0 göstersin, dört direncin hepsinden akım geçsin.", ip: "Sol koldaki oran (üst / alt) sağ koldakine eşit olmalı. Bir direncin değerini değiştir.", w: "R₁/R₃ = R₂/R₄ olunca köprünün iki ucu aynı gerilimde olur, aradan akım geçmez (Wheatstone köprüsü). O kolu yok sayabilirsin.", el: 1, kur: DV_HAZIR.kop, ok: (g) => {
      const a = g.R.E.find((e) => e.p.t === "amp" && Math.abs(e.i) < 2e-3);
      if (!a || dvAkan(g.R).length < 4) return false;
      const R = g.coz(g.P.filter((p) => p !== a.p)), kac = (k) => dvAkan(R).filter((e) => e.na === k || e.nb === k).length, u = R.E.find((e) => e.a === a.a || e.b === a.a), w = R.E.find((e) => e.a === a.b || e.b === a.b);
      if (!u || !w) return false;
      const nu = u.a === a.a ? u.na : u.nb, nw = w.a === a.b ? w.na : w.nb;
      return nu !== nw && kac(nu) >= 2 && kac(nw) >= 2;
    } },
    { q: "Pile iç direnç ver: lamba yanarken pilin uçlarındaki voltmetre, pilin üstünde yazandan az göstersin.", ip: "“İç dirençli pil” düzenini aç ya da pile dokunup iç direncini artır; voltmetreyi pilin iki ucuna bağla.", w: "Uçlar arasındaki gerilim V = E − i·r. Akım geçtikçe gerilimin bir kısmı pilin içinde harcanır; anahtarı açınca voltmetre yeniden E değerini gösterir.", el: 1, ok: (g) => g.R.yan.length > 0 && !g.R.kisa && g.R.PL.some((b) => b.p.r > 0 && g.R.E.some((e) => e.p.t === "vol" && (e.na === b.na && e.nb === b.nb || e.na === b.nb && e.nb === b.na) && Math.abs(e.v) < b.p.v - 0.1)) }
  ],
  init(S) {
    let P = [], R = dvCoz([]), sec = null, tut = null, golge = null, yol = null, kay = false;
    const ph = {};
    const X = (x) => DV_X + x * DV_A, Y = (y) => DV_Y + y * DV_A, an = (p) => p.x + "," + p.y + "," + p.h, bul = (k) => P.find((p) => an(p) === k);
    const yeni = (t, x, y, h) => Object.assign({ t, x, y, h }, t === "pil" ? { v: 12, r: 0, d: 0 } : t === "dir" ? { v: 10 } : t === "lam" ? { v: 6 } : t === "anh" ? { k: 1 } : {});
    const temiz = (p) => {
      if (!p || !DV_AD[p.t]) return null;
      const h = p.h ? 1 : 0, x = Number(p.x), y = Number(p.y);
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x > DV_N - (h ? 1 : 2) || y > DV_M - (h ? 2 : 1)) return null;
      const q = yeni(p.t, x, y, h);
      if (p.t === "pil") {
        q.v = kurSay(p.v, 1.5, 24, 12);
        q.r = kurSay(p.r || 0, 0, 5, 0);
        q.d = p.d ? 1 : 0;
      }
      if (p.t === "dir") q.v = kurSay(p.v, 1, 50, 10);
      if (p.t === "lam") q.v = kurSay(p.v, 1, 20, 6);
      if (p.t === "anh") q.k = p.k ? 1 : 0;
      return q;
    };
    const al = () => ({ p: P.map((p) => Object.assign({}, p)) });
    const ver = (d) => {
      const M = /* @__PURE__ */ new Map();
      (d && Array.isArray(d.p) ? d.p : []).slice(0, DV_MAX).forEach((p) => {
        const q = temiz(p);
        if (q) M.set(an(q), q);
      });
      const k = sec && an(sec);
      P = Array.from(M.values());
      sec = k ? bul(k) || null : null;
      coz();
      panel();
    };
    const coz = () => {
      R = dvCoz(P);
    };
    const K = kurTez(S, {
      araclar: [["sec", "Seç", kurSvg('<path d="M11 3.5v15l4-3.6 2.6 5.6 2.6-1.2-2.6-5.5 5.4-.5Z"/>')], ["tel", "Kablo", kurSvg('<path d="M3 17h8V7h10v10h8"/>')], ["pil", "Pil", kurSvg('<path d="M3 12h10M13 5v14M19 12h10"/><path d="M19 8v8" stroke-width="4"/>')], ["lam", "Lamba", kurSvg('<circle cx="16" cy="12" r="7"/><path d="M3 12h6M23 12h6M11 7l10 10M21 7 11 17"/>')], ["dir", "Direnç", kurSvg('<path d="M3 12h4l2-5 3.5 10L16 7l3.5 10L23 7l2 5h4"/>')], ["anh", "Anahtar", kurSvg('<path d="M3 16h6M23 16h6M9 16 22 7"/><circle cx="9" cy="16" r="1.6"/><circle cx="23" cy="16" r="1.6"/>')], ["amp", "Ampermetre", kurSvg('<circle cx="16" cy="12" r="8"/><path d="M3 12h5M24 12h5M12.5 16 16 7.5l3.5 8.5M13.8 13.4h4.4"/>')], ["vol", "Voltmetre", kurSvg('<circle cx="16" cy="12" r="8"/><path d="M3 12h5M24 12h5M12.7 8l3.3 8.4L19.3 8"/>')], ["sil", "Sil", kurSvg('<path d="M9 7h14M13 7V4.500h6V7M11 7l1 13h8l1-13"/>')]],
      ilk: "sec",
      al,
      ver,
      bos: () => ({ p: [] }),
      hazir: [["Tek lamba", DV_HAZIR.tek], ["Seri iki lamba", DV_HAZIR.seri], ["Paralel iki lamba", DV_HAZIR.par], ["Karışık üç lamba", DV_HAZIR.kar], ["Wheatstone köprüsü", DV_HAZIR.kop], ["İç dirençli pil", DV_HAZIR.ic]],
      secildi: () => {
        golge = null;
        if (K.arac !== "sec") {
          sec = null;
          panel();
        }
      }
    });
    const bitti = () => {
      coz();
      K.kayit();
    };
    const sil = (p) => {
      P = P.filter((q) => q !== p);
      if (sec === p) sec = null;
      coz();
    };
    const panel = () => {
      const p = sec;
      K.panel(p ? (kutu) => {
        const b = document.createElement("p");
        b.className = "f-h";
        b.textContent = DV_AD[p.t];
        kutu.appendChild(b);
        if (p.t === "pil") {
          S.slider("p_v", "Gerilim", 1.5, 24, 1.5, p.v, (x) => nf(x, 1) + " V");
          S.slider("p_r", "İç direnç", 0, 4, 0.5, p.r, (x) => nf(x, 1) + " Ω");
          S.button("Ters çevir", () => {
            p.d = p.d ? 0 : 1;
            bitti();
          });
        }
        if (p.t === "dir") S.slider("p_v", "Direnç", 1, 50, 1, p.v, (x) => x + " Ω");
        if (p.t === "lam") S.slider("p_v", "Lambanın direnci", 1, 20, 1, p.v, (x) => x + " Ω");
        if (p.t === "anh") S.button(p.k ? "Aç (devreyi kopar)" : "Kapat (devreyi tamamla)", () => {
          p.k = p.k ? 0 : 1;
          bitti();
          panel();
        }, true);
        if (p.t === "amp" || p.t === "vol") {
          const n = document.createElement("p");
          n.className = "hint";
          n.textContent = p.t === "amp" ? "Seri bağlanır, geçen akımı gösterir. İç direnci sıfır sayılır." : "Ölçülecek parçanın iki ucuna, paralel bağlanır. Üstünden akım geçmez sayılır.";
          kutu.appendChild(n);
        }
        S.button("Sil", () => {
          sil(p);
          panel();
          K.kayit();
        });
      } : null);
    };
    let bek = 0;
    S.changed = (id) => {
      if (!sec) return;
      if (id === "p_v") sec.v = S.vals.p_v;
      if (id === "p_r") sec.r = S.vals.p_r;
      coz();
      clearTimeout(bek);
      bek = setTimeout(K.kayit, 350);
    };
    const kenar = (x, y) => {
      const u = (x - DV_X) / DV_A, w = (y - DV_Y) / DV_A, l = [];
      const x0 = Math.floor(u), y0 = Math.round(w);
      if (x0 >= 0 && x0 < DV_N - 1 && y0 >= 0 && y0 < DV_M) l.push([Math.abs(w - y0) + Math.max(0, Math.abs(u - x0 - 0.5) - 0.38), { x: x0, y: y0, h: 0 }]);
      const x1 = Math.round(u), y1 = Math.floor(w);
      if (x1 >= 0 && x1 < DV_N && y1 >= 0 && y1 < DV_M - 1) l.push([Math.abs(u - x1) + Math.max(0, Math.abs(w - y1 - 0.5) - 0.38), { x: x1, y: y1, h: 1 }]);
      l.sort((a, b) => a[0] - b[0]);
      return l.length && l[0][0] < 0.46 ? l[0][1] : null;
    };
    const nokta = (x, y) => {
      const u = clamp(Math.round((x - DV_X) / DV_A), 0, DV_N - 1), w = clamp(Math.round((y - DV_Y) / DV_A), 0, DV_M - 1);
      return [u, w];
    };
    const koy = (t, k) => {
      const e = bul(an(k));
      if (!e && P.length >= DV_MAX) return null;
      const p = yeni(t, k.x, k.y, k.h);
      if (e) P = P.filter((q) => q !== e);
      P.push(p);
      return p;
    };
    const adim = (x, y) => {
      const h = nokta(x, y);
      if (Math.hypot(X(h[0]) - x, Y(h[1]) - y) > DV_A * 0.44) return;
      let g = 0;
      while ((yol[0] !== h[0] || yol[1] !== h[1]) && g++ < 20) {
        const dx = Math.sign(h[0] - yol[0]), dy = dx ? 0 : Math.sign(h[1] - yol[1]), k = { x: Math.min(yol[0], yol[0] + dx), y: Math.min(yol[1], yol[1] + dy), h: dy ? 1 : 0 };
        if (!bul(an(k))) koy("tel", k);
        yol = [yol[0] + dx, yol[1] + dy];
        kay = true;
      }
      coz();
      K.gecici();
    };
    const lead = (g, a, b, w) => {
      g.lineWidth = w || 7;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(a, 0);
      g.moveTo(b, 0);
      g.lineTo(DV_A, 0);
      g.stroke();
    };
    const elek = (e, dt) => {
      const m = Math.abs(e.i);
      if (!m || R.kisa) return;
      const k = m.toFixed(3), ad = DV_A / 3;
      if (ph[k] === void 0) ph[k] = 0;
      if (ph["_" + k] !== S.t) {
        ph["_" + k] = S.t;
        ph[k] = (ph[k] + dt * clamp(m * 60, 12, 330) / ad) % 1;
      }
      const f = e.i > 0 ? 1 - ph[k] : ph[k], dolu = e.p.t === "tel";
      for (let j = 0; j < 3; j++) {
        const u = (j + f) * ad;
        if (dolu || u < 24 || u > DV_A - 24) S.circle(X(e.p.x) + (e.p.h ? 0 : u), Y(e.p.y) + (e.p.h ? u : 0), 7, "#3B82F6");
      }
    };
    const ciz = (p, e, soluk) => {
      const g = S.g, c = S.c, A = DV_A, O = A / 2, ax = X(p.x), ay = Y(p.y), cx = ax + (p.h ? 0 : O), cy = ay + (p.h ? O : 0);
      g.save();
      g.globalAlpha = soluk ? 0.45 : 1;
      if (p.t === "lam" && e && e.g > 0.02) {
        const q = clamp(Math.sqrt(e.g) / 6, 0.05, 1), gr = g.createRadialGradient(cx, cy, 14, cx, cy, 40 + 70 * q);
        gr.addColorStop(0, "rgba(255,200,50,".concat(0.3 + 0.55 * q, ")"));
        gr.addColorStop(1, "rgba(255,200,50,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(cx, cy, 40 + 70 * q, 0, 7);
        g.fill();
      }
      g.translate(ax, ay);
      if (p.h) g.rotate(Math.PI / 2);
      g.strokeStyle = c.ink2;
      g.lineCap = "round";
      g.lineJoin = "round";
      if (p.t === "tel") lead(g, A, A);
      else if (p.t === "pil") {
        lead(g, O - 9, O + 9);
        const u = p.d ? O + 9 : O - 9, w = p.d ? O - 9 : O + 9;
        g.strokeStyle = c.danger;
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(u, -32);
        g.lineTo(u, 32);
        g.stroke();
        g.strokeStyle = c.ink;
        g.lineWidth = 13;
        g.lineCap = "butt";
        g.beginPath();
        g.moveTo(w, -17);
        g.lineTo(w, 17);
        g.stroke();
      } else if (p.t === "dir") {
        lead(g, 22, A - 22);
        g.strokeStyle = "#C2571A";
        if (c.dark) g.strokeStyle = "#F2A65A";
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(22, 0);
        for (let i = 0; i < 6; i++) g.lineTo(22 + (i + 0.5) * (A - 44) / 6, i % 2 ? 16 : -16);
        g.lineTo(A - 22, 0);
        g.stroke();
      } else if (p.t === "anh") {
        lead(g, 24, A - 24);
        g.strokeStyle = c.ink;
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(24, 0);
        if (p.k) g.lineTo(A - 24, 0);
        else g.lineTo(A - 34, -34);
        g.stroke();
        S.circle(24, 0, 8, c.ink);
        S.circle(A - 24, 0, 8, c.ink);
      } else {
        lead(g, O - 28, O + 28);
        const q = p.t === "lam" && e ? clamp(Math.sqrt(e.g) / 6, 0, 1) : 0;
        S.circle(O, 0, 28, p.t === "lam" ? q > 0.01 ? "rgb(255,".concat(Math.round(243 - 25 * q), ",").concat(Math.round(215 - 145 * q), ")") : c.bg2 : c.bg, p.t === "amp" ? "#1D6FD1" : p.t === "vol" ? "#1F8A5B" : c.ink, 5);
        if (p.t === "lam") {
          g.strokeStyle = q > 0.01 ? "#B45309" : c.ink2;
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(O - 18, -18);
          g.lineTo(O + 18, 18);
          g.moveTo(O + 18, -18);
          g.lineTo(O - 18, 18);
          g.stroke();
        }
      }
      g.restore();
      if (soluk) return;
      if (p.t === "amp" || p.t === "vol") S.text(p.t === "amp" ? "A" : "V", cx, cy + 1, { size: 30, fixed: true, align: "center", base: "middle", weight: 900, color: p.t === "amp" ? "#1D6FD1" : "#1F8A5B" });
      if (p.t === "pil") {
        const u = p.d ? 1 : -1, o = 24;
        S.text("+", p.h ? cx - 34 : cx + u * o, p.h ? cy + u * o : cy - 30, { size: 26, fixed: true, align: "center", base: "middle", weight: 900, color: c.danger });
      }
      const yaz = p.t === "pil" ? nf(p.v, 1) + " V" : p.t === "dir" || p.t === "lam" ? p.v + " Ω" : p.t === "amp" ? R.kisa ? "!" : nf(Math.abs(e.i), 2) + " A" : p.t === "vol" ? nf(Math.abs(e.v), 2) + " V" : "";
      if (yaz) S.text(yaz, p.h ? cx + 40 : cx, p.h ? cy : cy + (p.y ? -46 : 48), { size: 21, align: p.h ? "left" : "center", base: "middle", weight: 800, bg: c.bg, color: p.t === "amp" ? c.dark ? "#7CB7FF" : "#1D6FD1" : p.t === "vol" ? c.dark ? "#6FD3A2" : "#17704A" : c.ink });
      if (p.t === "lam" && e.kd) S.text("kısa devre", p.h ? cx + 40 : cx, p.h ? cy + 30 : cy + 48, { size: 18, align: p.h ? "left" : "center", base: "middle", weight: 800, bg: c.bg, color: c.danger });
    };
    P = DV_HAZIR.tek.p.map((p) => Object.assign({}, p));
    coz();
    K.basla();
    panel();
    return {
      al,
      ver: K.ver,
      kur: K.ac,
      gor: () => ({ P, R, coz: dvCoz }),
      tus(e) {
        if (K.tus(e)) return true;
        if ((e.key === "Delete" || e.key === "Backspace") && sec) {
          sil(sec);
          panel();
          K.kayit();
          return true;
        }
        if ((e.key === " " || e.key === "Enter") && sec && sec.t === "anh") {
          sec.k = sec.k ? 0 : 1;
          bitti();
          panel();
          return true;
        }
        return false;
      },
      ust(x, y) {
        const k = !/^(sec|tel|sil)$/.test(K.arac) && kenar(x, y);
        golge = k ? Object.assign(yeni(K.arac, k.x, k.y, k.h)) : null;
      },
      down(x, y) {
        const k = kenar(x, y), e = k && bul(an(k));
        kay = false;
        tut = null;
        if (K.arac === "tel") {
          const n = nokta(x, y);
          yol = n;
          tut = { t: "tel", x, y, k };
          return true;
        }
        if (K.arac === "sil") {
          tut = { t: "sil" };
          if (e) {
            sil(e);
            kay = true;
          }
          return true;
        }
        if (K.arac === "sec") {
          if (!e) {
            if (sec) {
              sec = null;
              panel();
            }
            return false;
          }
          tut = { t: "sec", e, x, y };
          return true;
        }
        if (!k) return false;
        tut = { t: "koy" };
        golge = yeni(K.arac, k.x, k.y, k.h);
        return true;
      },
      move(x, y) {
        if (!tut) return;
        if (tut.t === "tel") return adim(x, y);
        const k = kenar(x, y);
        if (tut.t === "sil") {
          const e = k && bul(an(k));
          if (e) {
            sil(e);
            kay = true;
          }
          return;
        }
        if (tut.t === "koy") {
          golge = k ? yeni(K.arac, k.x, k.y, k.h) : null;
          return;
        }
        if (!kay && Math.hypot(x - tut.x, y - tut.y) < 26) return;
        kay = true;
        golge = k ? Object.assign({}, tut.e, k) : null;
      },
      up(vaz) {
        const t = tut;
        tut = null;
        if (!t || vaz === true) {
          golge = null;
          return;
        }
        if (t.t === "tel") {
          if (!kay && t.k) {
            const e = bul(an(t.k));
            if (!e) koy("tel", t.k);
            else if (e.t === "tel") sil(e);
            else {
              K.sec("sec");
              sec = e;
              panel();
            }
          }
          yol = null;
          return bitti();
        }
        if (t.t === "sil") return bitti();
        if (t.t === "koy") {
          const k2 = golge;
          golge = null;
          if (!k2) return;
          const p = koy(K.arac, k2);
          if (!p) return toast("Masa doldu; birkaç parçayı silip devam et.");
          sec = p;
          bitti();
          return panel();
        }
        const k = golge;
        golge = null;
        if (kay) {
          if (k && an(k) !== an(t.e)) {
            const e = bul(an(k));
            P = P.filter((q) => q !== e);
            t.e.x = k.x;
            t.e.y = k.y;
            t.e.h = k.h;
            sec = t.e;
            bitti();
            panel();
          }
          return;
        }
        if (t.e.t === "anh") t.e.k = t.e.k ? 0 : 1;
        sec = t.e;
        bitti();
        panel();
      },
      draw(dt, t) {
        const g = S.g, c = S.c;
        for (let i = 0; i < DV_N; i++) for (let j = 0; j < DV_M; j++) S.circle(X(i), Y(j), 5, c.line);
        if (sec) {
          const h = sec.h;
          g.save();
          g.strokeStyle = c.brand;
          g.lineWidth = 4;
          g.setLineDash([12, 9]);
          S.rr(X(sec.x) - (h ? 40 : 6), Y(sec.y) - (h ? 6 : 40), h ? 80 : DV_A + 12, h ? DV_A + 12 : 80, 18);
          g.stroke();
          g.restore();
        }
        const E = R.E, tel = E.filter((e2) => e2.p.t === "tel"), obur = E.filter((e2) => e2.p.t !== "tel");
        tel.forEach((e2) => ciz(e2.p, e2));
        obur.forEach((e2) => ciz(e2.p, e2, tut && tut.t === "sec" && kay && tut.e === e2.p));
        E.forEach((e2) => elek(e2, dt));
        if (golge) ciz(golge, null, true);
        if (R.kisa) R.PL.filter((e2) => Math.abs(e2.i) > 400).forEach((e2) => {
          const cx = X(e2.p.x) + (e2.p.h ? 0 : DV_A / 2), cy = Y(e2.p.y) + (e2.p.h ? DV_A / 2 : 0);
          for (let i = 0; i < 4; i++) {
            const u = (t * 0.6 + i / 4) % 1;
            g.globalAlpha = 0.5 * (1 - u);
            S.circle(cx + Math.sin(i * 2 + t * 2) * 14, cy - 30 - u * 90, 10 + u * 22, c.ink2);
          }
          g.globalAlpha = 1;
        });
        if (!P.length) S.text("Aşağıdan bir parça seç, iki noktanın arasına dokun", 500, S.H / 2, { size: 26, align: "center", base: "middle", color: c.ink2, bg: c.bg });
        const e = sec && E.find((q) => q.p === sec), aA = (i) => R.kisa ? "Çok büyük" : nf(Math.abs(i), 2) + " A";
        if (R.kisa) return S.kv([["Kısa devre", "Pilin iki ucu dirençsiz bir yolla birleşti. Akım çok büyür, pil ısınır. Bir kabloyu sil ya da araya lamba koy.", "hl wide"]]);
        if (e && e.p.t !== "tel") return S.kv([[DV_AD[e.p.t] + (e.p.t === "pil" ? ": uçları arası" : ": gerilim"), nf(Math.abs(e.v), 2) + " V", "hl"], ["Akım", aA(e.i)], e.g ? ["Güç", nf(e.g, 2) + " W"] : e.kd ? ["Neden sönük?", "İki ucu telle birleşik"] : null, R.req != null ? ["Devrenin eşdeğer direnci", nf(R.req, 2) + " Ω"] : null]);
        const L = E.filter((q) => q.p.t === "lam");
        S.kv([["Pilden çıkan akım", R.PL.length === 1 ? nf(R.it, 2) + " A" : R.PL.length ? R.PL.map((q) => nf(Math.abs(q.i), 2) + " A").join(", ") : "Pil yok", "hl"], ["Eşdeğer direnç", R.PL.length > 1 ? "Tek pilde hesaplanır" : R.req == null ? "Devre açık" : nf(R.req, 2) + " Ω"], L.length ? ["Yanan lamba", R.yan.length + " / " + L.length] : null, R.PL.length && R.req != null ? ["Toplam güç", nf(R.it * R.it * R.req, 1) + " W"] : null]);
      },
      bitir() {
        clearTimeout(bek);
      }
    };
  }
});
