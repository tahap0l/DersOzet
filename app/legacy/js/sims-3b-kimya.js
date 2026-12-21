/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const ELEM = [
  ["H", "Hidrojen", 0],
  ["He", "Helyum", 2],
  ["Li", "Lityum", 4],
  ["Be", "Berilyum", 5],
  ["B", "Bor", 6],
  ["C", "Karbon", 6],
  ["N", "Azot", 7],
  ["O", "Oksijen", 8],
  ["F", "Flor", 10],
  ["Ne", "Neon", 10],
  ["Na", "Sodyum", 12],
  ["Mg", "Magnezyum", 12],
  ["Al", "Alüminyum", 14],
  ["Si", "Silisyum", 14],
  ["P", "Fosfor", 16],
  ["S", "Kükürt", 16],
  ["Cl", "Klor", 18],
  ["Ar", "Argon", 22],
  ["K", "Potasyum", 20],
  ["Ca", "Kalsiyum", 20]
];
const katman = (e) => {
  const out = [];
  [2, 8, 8, 2].forEach((c) => {
    if (e > 0) {
      out.push(Math.min(c, e));
      e -= c;
    }
  });
  return out;
};
const ustSayi = (n) => String(Math.abs(n)).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[c]).join("");
const iyonYaz = (s, q) => s + (q ? (Math.abs(q) > 1 ? ustSayi(q) : "") + (q > 0 ? "⁺" : "⁻") : "");
defSim({
  id: "atom3d",
  lead: "Atom numarasını değiştir, çekirdeği ve katmanlardaki elektronları gör. Elektron ver ya da al, iyon oluştur.",
  tries: ["Sodyumu (11) seç ve 1 elektron ver: dizilim hangi soy gaza benzedi?", "Klorun (17) kararlı olması için kaç elektron alması gerekir?", "Aynı gruptaki lityum, sodyum ve potasyumun son katmanlarını karşılaştır."],
  note: "Atom numarası = <b>proton sayısı</b>. Kütle numarası = proton + nötron. İyon oluşurken yalnızca <b>elektron</b> sayısı değişir; proton sayısı değişirse element değişir.",
  view: { yaw: 0.5, pitch: 0.55, dist: 13, min: 4, max: 20 },
  init(S) {
    const T = S.T, el = (x) => ELEM[x - 1];
    S.slider("z", "Atom numarası", 1, 20, 1, 11, (x) => x + ", " + el(x)[1]);
    S.slider("q", "İyon yükü", -3, 3, 1, 0, (x) => x === 0 ? "Nötr" : x > 0 ? x + " elektron verdi (" + x + "+)" : -x + " elektron aldı (" + -x + "−)");
    const g = S.group(), core = S.group();
    let shells = [], sym;
    const build = () => {
      S.clear(g);
      S.clear(core);
      S.unlabel();
      shells = [];
      const z = S.vals.z, n = el(z)[2], N = z + n;
      let e = z - S.vals.q;
      if (e < 0) {
        S.set_q(z);
        e = 0;
      }
      if (S.vals.q < 0 && e > 20) {
        S.set_q(z - 20);
        e = 20;
      }
      const kinds = [];
      for (let i = 0; i < N; i++) kinds.push(Math.floor((i + 1) * z / N) > Math.floor(i * z / N));
      kinds.forEach((p, i) => {
        const r = N === 1 ? 0 : 0.185 * Math.cbrt(N) * Math.cbrt((i + 0.5) / N), y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, s = Math.sqrt(1 - y * y);
        S.ball(0.165, p ? "#E5484D" : "#8B93A7", [Math.cos(a) * s * r, y * r, Math.sin(a) * s * r], null, core);
      });
      katman(e).forEach((c, k) => {
        const R = 1.45 + k * 0.92, h = S.group(g);
        h.rotation.set(k * 0.28 - 0.2, 0, k % 2 ? 0.2 : -0.16);
        const ring = S.mesh(new T.TorusGeometry(R, 0.014, 8, 120), S.c.dark ? "#8F82C9" : "#B9ACE6", null, h);
        ring.rotation.x = Math.PI / 2;
        const es = S.group(h);
        for (let i = 0; i < c; i++) {
          const a = i / c * Math.PI * 2;
          S.ball(0.125, "#2E7DF6", [Math.cos(a) * R, 0, Math.sin(a) * R], { glow: 0.35 }, es);
        }
        shells.push([es, 1.15 / (k + 1)]);
      });
      S.root.scale.setScalar(clamp(3.5 / (1.45 + Math.max(0, shells.length - 1) * 0.92), 0.82, 1.7));
      sym = S.label(iyonYaz(el(z)[0], S.vals.q), () => S.V(0, 0.62 + 0.18 * Math.cbrt(N), 0), "big");
      const ks = katman(e), nk = katman(z), val = nk[nk.length - 1], grp = z === 2 ? "8A" : val + "A", per = nk.length, ok = [2, 10, 18].includes(e);
      S.kv([
        ["Element", "".concat(el(z)[1], " (").concat(iyonYaz(el(z)[0], S.vals.q), ")"), "hl"],
        ["Katman dizilimi", ks.length ? ks.join(" – ") : "Elektron kalmadı"],
        ['<span class="dot3" style="background:#E5484D"></span>Proton', z],
        ['<span class="dot3" style="background:#8B93A7"></span>Nötron', n],
        ['<span class="dot3" style="background:#2E7DF6"></span>Elektron', e],
        ["Yeri", "".concat(per, ". periyot, ").concat(grp, " grubu")],
        ["Kararlı mı?", ok ? '<span class="ok-t">Evet, soy gaz düzeninde</span>' : e === 0 ? "Yalnız çekirdek kaldı" : "Hayır, son katmanı dolu değil", "wide"]
      ]);
    };
    S.changed = (id) => {
      if (id === "z") S.set_q(0);
      build();
    };
    build();
    return { draw(dt) {
      shells.forEach(([m, v]) => {
        m.rotation.y += dt * v;
      });
      core.rotation.y += dt * 0.15;
    } };
  }
});
const ATM = { H: ["#F1F1F6", 0.3], C: ["#4A4A55", 0.46], N: ["#3B6FE0", 0.44], O: ["#E5383B", 0.43], F: ["#63C95A", 0.4], Cl: ["#35B257", 0.52], B: ["#F0A58A", 0.44] };
const yon = (t, f) => [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)], kat = (v, k) => v.map((x) => x * k), DRC = Math.PI / 180;
const MOLEK = (() => {
  const out = {}, L = 1.5, cevre = (m, dirs, el, d) => [[m, 0, 0, 0]].concat(dirs.map((v) => [el, ...kat(v, d || L)]));
  const st = (n) => Array.from({ length: n }, (_, i) => [0, i + 1, 1]);
  const w = 52.25 * DRC, py = 111.8 * DRC, t = 1 / Math.sqrt(3);
  out.h2o = { f: "H₂O", ad: "Su", a: cevre("O", [[Math.sin(w), -Math.cos(w), 0], [-Math.sin(w), -Math.cos(w), 0]], "H"), b: st(2), lp: [[0, [0, 0.58, 0.81]], [0, [0, 0.58, -0.81]]], ang: [1, 0, 2, "104,5°"], geo: "Kırık doğru (açısal)", hib: "sp³", pol: "Polar", bag: "2 sigma" };
  out.nh3 = { f: "NH₃", ad: "Amonyak", a: cevre("N", [0, 120, 240].map((k) => yon(py, k * DRC)), "H"), b: st(3), lp: [[0, [0, 1, 0]]], ang: [1, 0, 2, "107°"], geo: "Üçgen piramit", hib: "sp³", pol: "Polar", bag: "3 sigma" };
  out.ch4 = { f: "CH₄", ad: "Metan", a: cevre("C", [[0, 1, 0]].concat([0, 120, 240].map((k) => yon(109.47 * DRC, k * DRC))), "H"), b: st(4), lp: [], ang: [1, 0, 2, "109,5°"], geo: "Düzgün dörtyüzlü", hib: "sp³", pol: "Apolar", bag: "4 sigma" };
  out.bf3 = { f: "BF₃", ad: "Bor triflorür", a: cevre("B", [90, 210, 330].map((k) => [Math.cos(k * DRC), Math.sin(k * DRC), 0]), "F"), b: st(3), lp: [], ang: [1, 0, 2, "120°"], geo: "Düzlem üçgen", hib: "sp²", pol: "Apolar", bag: "3 sigma" };
  out.co2 = { f: "CO₂", ad: "Karbon dioksit", a: cevre("C", [[1, 0, 0], [-1, 0, 0]], "O"), b: [[0, 1, 2], [0, 2, 2]], lp: [[1, [t, t, t]], [1, [t, -t, -t]], [2, [-t, t, -t]], [2, [-t, -t, t]]], ang: [1, 0, 2, "180°"], geo: "Doğrusal", hib: "sp", pol: "Apolar", bag: "2 sigma, 2 pi" };
  out.hcl = { f: "HCl", ad: "Hidrojen klorür", a: [["Cl", 0.5, 0, 0], ["H", -1.05, 0, 0]], b: [[0, 1, 1]], lp: [0, 120, 240].map((k) => [0, [0.33, 0.94 * Math.cos(k * DRC), 0.94 * Math.sin(k * DRC)]]), ang: null, geo: "Doğrusal (iki atomlu)", hib: "–", pol: "Polar", bag: "1 sigma" };
  const s = Math.sin(121 * DRC), c = -Math.cos(121 * DRC);
  out.c2h4 = { f: "C₂H₄", ad: "Eten (etilen)", a: [["C", -0.78, 0, 0], ["C", 0.78, 0, 0], ["H", -0.78 - c * 1.35, s * 1.35, 0], ["H", -0.78 - c * 1.35, -s * 1.35, 0], ["H", 0.78 + c * 1.35, s * 1.35, 0], ["H", 0.78 + c * 1.35, -s * 1.35, 0]], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]], lp: [], ang: [2, 0, 1, "≈120°"], geo: "Her karbonun çevresi düzlem üçgen", hib: "sp²", pol: "Apolar", bag: "5 sigma, 1 pi" };
  out.c2h2 = { f: "C₂H₂", ad: "Etin (asetilen)", a: [["C", -0.72, 0, 0], ["C", 0.72, 0, 0], ["H", -2.05, 0, 0], ["H", 2.05, 0, 0]], b: [[0, 1, 3], [0, 2, 1], [1, 3, 1]], lp: [], ang: [2, 0, 1, "180°"], geo: "Doğrusal", hib: "sp", pol: "Apolar", bag: "3 sigma, 2 pi" };
  const hx = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos(i * 60 * DRC), Math.sin(i * 60 * DRC)]);
  out.c6h6 = { f: "C₆H₆", ad: "Benzen", a: hx.map((p) => ["C", p[0] * 1.4, p[1] * 1.4, 0]).concat(hx.map((p) => ["H", p[0] * 2.55, p[1] * 2.55, 0])), b: hx.map((p, i) => [i, (i + 1) % 6, i % 2 ? 1 : 2]).concat(hx.map((p, i) => [i, i + 6, 1])), lp: [], ang: [1, 0, 5, "120°"], geo: "Düzlem altıgen halka", hib: "sp²", pol: "Apolar", bag: "12 sigma, 3 pi" };
  return out;
})();
defSim({
  id: "molekul",
  lead: "Molekülü döndürerek şekline her yönden bak. Bağ açısını ve ortaklanmamış elektron çiftlerini gör.",
  tries: ["CH₄, NH₃ ve H₂O'yu sırayla aç: ortaklanmamış çift arttıkça bağ açısı neden küçülüyor?", "CO₂ polar bağlı ama apolar bir molekül: şekline bakıp nedenini bul.", '"Dolu model"e geç: atomların gerçek boyutu nasıl görünüyor?'],
  note: "Ortaklanmamış elektron çiftleri bağları iter ve açıyı küçültür: <b>CH₄ 109,5° &gt; NH₃ 107° &gt; H₂O 104,5°</b>. Bağları polar olsa da simetrik molekül <b>apolardır</b> (CO₂, BF₃, CH₄).",
  view: { yaw: 0.45, pitch: 0.22, dist: 8.2, min: 4, max: 16 },
  aspect: 0.78,
  init(S) {
    S.choice("m", "Molekül", Object.keys(MOLEK).map((k) => [k, MOLEK[k].f]), "h2o");
    S.choice("tarz", "Görünüm", [["cubuk", "Top ve çubuk"], ["dolu", "Dolu model"]], "cubuk");
    S.toggle("lp", "Ortaklanmamış elektronları göster", true);
    S.toggle("aci", "Bağ açısını göster", true);
    const g = S.group();
    const build = () => {
      S.clear(g);
      S.unlabel();
      const m = MOLEK[S.vals.m], fill = S.vals.tarz === "dolu", k = fill ? 0.82 : 1;
      S.root.scale.setScalar(clamp(2.35 / (0.35 + Math.max(...m.a.map((a) => Math.hypot(a[1], a[2], a[3])))), 0.8, 1.3));
      const P = m.a.map((a) => [a[1] * k, a[2] * k, a[3] * k]);
      m.a.forEach((a, i) => {
        const q = ATM[a[0]];
        S.ball(q[1] * (fill ? 2.15 : 1), q[0], P[i], null, g);
        if (!fill) S.label(a[0], P[i], "atm" + (a[0] === "H" ? " koyu" : ""));
      });
      if (!fill) m.b.forEach(([i, j, n]) => {
        const a = S.V(...P[i]), b = S.V(...P[j]), d = b.clone().sub(a).normalize();
        let u = S.V(0, 0, 1).cross(d);
        if (u.lengthSq() < 0.01) u = S.V(0, 1, 0);
        u.normalize();
        if (S.vals.m === "c6h6" && n === 2) {
          const mid = a.clone().add(b).multiplyScalar(0.5);
          if (u.dot(mid) > 0) u.negate();
        }
        (n === 1 ? [0] : n === 2 ? [-0.105, 0.105] : [-0.16, 0, 0.16]).forEach((o) => {
          const q = u.clone().multiplyScalar(o);
          S.rod(a.clone().add(q).toArray(), b.clone().add(q).toArray(), n === 1 ? 0.085 : 0.06, S.c.dark ? "#D8D2EE" : "#A7A1BE", null, g);
        });
      });
      if (S.vals.lp && !fill) m.lp.forEach(([i, v]) => {
        const d = S.V(...v).normalize(), c = S.V(...P[i]).add(d.clone().multiplyScalar(0.72)), h = S.group(g);
        h.position.copy(c);
        h.quaternion.setFromUnitVectors(S.V(0, 1, 0), d);
        S.ball([0.3, 0.42, 0.3], "#F5C02C", null, { op: 0.38 }, h);
        S.ball(0.07, "#D88A00", [0.13, 0.05, 0], null, h);
        S.ball(0.07, "#D88A00", [-0.13, 0.05, 0], null, h);
      });
      if (S.vals.aci && m.ang && !fill) {
        const [i, c, j, txt] = m.ang, o = S.V(...P[c]), a = S.V(...P[i]).sub(o).normalize(), b = S.V(...P[j]).sub(o).normalize(), tot = a.angleTo(b), pts = [];
        let ax = a.clone().cross(b);
        if (ax.lengthSq() < 1e-4) ax = S.V(0, 0, 1);
        ax.normalize();
        for (let q = 0; q <= 20; q++) pts.push(a.clone().applyAxisAngle(ax, tot * q / 20).multiplyScalar(0.82).add(o).toArray());
        S.tube(pts, 0.022, "#7C5CE6", { seg: 40 }, g);
        S.label(txt, a.clone().applyAxisAngle(ax, tot / 2).multiplyScalar(1.22).add(o).toArray(), "mor");
      }
      S.kv([[m.f, m.ad, "hl"], ["Molekül geometrisi", m.geo], ["Hibritleşme", m.hib], ["Molekül polarlığı", m.pol], ["Bağlar", m.bag], ["Ortaklanmamış çift", m.lp.length ? S.vals.m === "co2" ? "4 (oksijenlerde)" : S.vals.m === "hcl" ? "3 (klorda)" : m.lp.length + " (merkez atomda)" : S.vals.m === "bf3" ? "Merkez atomda yok" : "Yok"]]);
    };
    S.changed = build;
    build();
    return { live: false };
  }
});
const KATI = {
  nacl: ["Sofra tuzu (NaCl)", "İyonik katı", "Na⁺ ve Cl⁻ iyonları", "İyonik bağ", "Katıyken iletmez; erimiş hâli ve sulu çözeltisi iletir", "Yüksek (801 °C), sert ve kırılgan"],
  elmas: ["Elmas (C)", "Kovalent (ağ örgülü) katı", "Karbon atomları", "Kovalent bağ (her C 4 bağ yapar)", "İletmez", "Çok yüksek, bilinen en sert doğal madde"],
  grafit: ["Grafit (C)", "Kovalent (ağ örgülü) katı", "Karbon atomları", "Katman içinde kovalent, katmanlar arasında zayıf etkileşim", "İletir (serbest elektronları vardır)", "Çok yüksek, ama katmanları kaydığı için yumuşak"],
  metal: ["Metal (ör. bakır)", "Metalik katı", "Metal iyonları ve serbest elektronlar", "Metalik bağ (elektron denizi)", "Katıyken de sıvıyken de iletir", "Değişken; dövülebilir, tel hâline gelir"],
  buz: ["Buz (H₂O)", "Moleküler katı", "Su molekülleri", "Moleküller arasında hidrojen bağı", "İletmez", "Düşük (0 °C); boşluklu yapısı yüzünden suda yüzer"]
};
defSim({
  id: "kristal",
  lead: "Tuzun, elmasın, metalin ve buzun içine gir. Tanecikleri ayırarak düzenlerine bak.",
  tries: ["Elmas ile grafit aynı atomdan: grafit neden yumuşak ve iletken?", "Metalde hareket eden küçük sarı toplar ne? Akımı onlar taşır.", "Buzun içindeki boşluklara bak: buzun yoğunluğu neden sudan küçük?"],
  note: "Erime noktası sıralaması çoğunlukla <b>kovalent &gt; iyonik &gt; moleküler</b> katıdır; metallerinki çok değişir. Katı hâlde elektriği <b>metaller</b> ve <b>grafit</b> iletir.",
  view: { yaw: 0.55, pitch: 0.35, dist: 10.5, min: 3, max: 18 },
  init(S) {
    S.choice("k", "Katı", [["nacl", "Tuz"], ["elmas", "Elmas"], ["grafit", "Grafit"], ["metal", "Metal"], ["buz", "Buz"]], "nacl");
    S.slider("ayir", "Tanecikleri ayır", 0, 100, 1, 0, (x) => "%" + nf(x, 0));
    const g = S.group(), rnd = seedK(3);
    let items = [], links = [], el = [];
    function seedK(n) {
      let a = n;
      return () => {
        a = (a * 1103515245 + 12345) % 2147483648;
        return a / 2147483648;
      };
    }
    const atom = (r, c, p, o) => {
      const m = S.ball(r, c, p, o, g);
      items.push([m, p]);
      return items.length - 1;
    };
    const diamond = (a, R) => {
      const b = [[0, 0, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], out = [];
      for (let x = -2; x <= 1; x++) for (let y = -2; y <= 1; y++) for (let z = -2; z <= 1; z++) b.forEach((q) => [0, 0.25].forEach((s) => {
        const p = [(x + q[0] + s - 0.125) * a, (y + q[1] + s - 0.125) * a, (z + q[2] + s - 0.125) * a];
        if (Math.hypot(...p) < R) out.push(p);
      }));
      return out;
    };
    const bonds = (P, d) => {
      const out = [];
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (Math.abs(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]) - d) < d * 0.06) out.push([i, j]);
      return out;
    };
    const build = () => {
      S.clear(g);
      S.unlabel();
      items = [];
      links = [];
      el = [];
      const k = S.vals.k, grey = S.c.dark ? "#B9B3CF" : "#8F89A6";
      if (k === "nacl") {
        for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) for (let z = 0; z < 4; z++) {
          const na = (x + y + z) % 2 === 0;
          atom(na ? 0.33 : 0.56, na ? "#8C6CF0" : "#3FBF6B", [(x - 1.5) * 0.94, (y - 1.5) * 0.94, (z - 1.5) * 0.94]);
        }
        S.label("Na⁺", items[0][0], "mini");
        S.label("Cl⁻", items[1][0], "mini");
      }
      if (k === "elmas") {
        const P = diamond(2.35, 2.75);
        P.forEach((p) => atom(0.2, "#5A5A66", p));
        links = bonds(P, 2.35 * Math.sqrt(3) / 4).map(([i, j]) => [i, j, S.rod([0, 0, 0], [0, 1, 0], 0.06, grey, null, g), 0.06]);
      }
      if (k === "grafit") {
        const P = [], d = 0.72;
        [-1.5, 0, 1.5].forEach((y, L) => {
          const sh = L % 2 ? d : 0;
          for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) [0, d].forEach((o) => {
            const p = [i * 1.5 * d + sh - d / 2, y, (j * Math.sqrt(3) + (i & 1 ? Math.sqrt(3) / 2 : 0)) * d], q2 = [p[0] + o, y, p[2]];
            if (Math.hypot(q2[0], q2[2]) < 2.75) P.push(q2);
          });
        });
        P.forEach((p) => atom(0.17, "#4A4A55", p));
        links = bonds(P, d).map(([i, j]) => [i, j, S.rod([0, 0, 0], [0, 1, 0], 0.05, grey, null, g), 0.05]);
      }
      if (k === "metal") {
        const P = [];
        for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) {
          P.push([(x - 1) * 1.5, (y - 1) * 1.5, (z - 1) * 1.5]);
          if (x < 2 && y < 2 && z < 2) P.push([(x - 0.5) * 1.5, (y - 0.5) * 1.5, (z - 0.5) * 1.5]);
        }
        P.forEach((p) => atom(0.46, "#D98A4E", p));
        S.label("+", items[0][0], "atm");
        for (let i = 0; i < 46; i++) {
          const p = [0, 1, 2].map(() => (rnd() * 2 - 1) * 2.1);
          el.push([S.ball(0.075, "#F5C02C", p, { glow: 0.5 }, g), p, [0, 1, 2].map(() => rnd() * 2 - 1)]);
        }
      }
      if (k === "buz") {
        const a = 2.7, P = diamond(a, 2.9), B = bonds(P, a * Math.sqrt(3) / 4), cnt = P.map(() => 0);
        P.forEach((p) => atom(0.24, "#E5383B", p));
        B.forEach(([i, j]) => {
          const near = cnt[i] <= cnt[j] ? i : j, far = near === i ? j : i;
          if (cnt[near] >= 2) return;
          cnt[near]++;
          const p = P[near].map((v, n) => lerp(v, P[far][n], 0.36)), h = atom(0.14, "#F1F1F6", p);
          links.push([near, h, S.rod([0, 0, 0], [0, 1, 0], 0.055, "#F1B4B5", null, g), 0.055]);
          links.push([h, far, S.rod([0, 0, 0], [0, 1, 0], 0.016, "#3B82F6", { op: 0.75 }, g), 0.016]);
        });
      }
      const q = KATI[k];
      S.kv([[q[1], q[0], "hl"], ["Tanecikleri", q[2]], ["Bir arada tutan kuvvet", q[3]], ["Elektrik iletkenliği", q[4]], ["Erime noktası ve sertlik", q[5], "wide"]]);
      pose();
    };
    const pose = () => {
      const s = 1 + S.vals.ayir / 100 * 0.75;
      items.forEach(([m, p]) => m.position.set(p[0] * s, p[1] * s, p[2] * s));
      links.forEach(([i, j, m, r]) => S.setRod(m, items[i][0].position.toArray(), items[j][0].position.toArray(), r));
    };
    S.changed = (id) => {
      if (id === "k") build();
      else pose();
    };
    build();
    return {
      live: () => el.length > 0,
      draw(dt) {
        el.forEach((e) => {
          for (let i = 0; i < 3; i++) {
            e[1][i] += e[2][i] * dt * 1.6;
            if (Math.abs(e[1][i]) > 2.15) {
              e[2][i] *= -1;
              e[1][i] = clamp(e[1][i], -2.15, 2.15);
            }
          }
          if (rnd() < 0.02) e[2] = [0, 1, 2].map(() => rnd() * 2 - 1);
          e[0].position.set(...e[1]);
        });
      }
    };
  }
});
const ORB = {
  s: [["s", 0, () => 0.62]],
  p: [["pₓ", 1, (x, y, z) => x], ["p_y", 1, (x, y, z) => y], ["p_z", 1, (x, y, z) => z]],
  d: [["d_xy", 2, (x, y, z) => 2 * x * y], ["d_xz", 2, (x, y, z) => 2 * x * z], ["d_yz", 2, (x, y, z) => 2 * y * z], ["d_x²−y²", 2, (x, y) => x * x - y * y], ["d_z²", 2, (x, y, z) => (3 * z * z - 1) / 2]]
};
defSim({
  id: "orbital",
  lead: "Orbitaller elektronların bulunma olasılığının yüksek olduğu bölgelerdir. Türünü ve enerji düzeyini değiştir.",
  tries: ["Baş kuantum sayısı 1 iken p orbitalini seç: neden yok?", "p orbitallerini sırayla aç: üçü birbirine dik.", "d türünde kaç orbital var, toplam kaç elektron alır?"],
  note: "Bir alt kabukta <b>2ℓ + 1</b> orbital bulunur ve her orbital en çok <b>2 elektron</b> alır: s 2, p 6, d 10, f 14. Bir katmandaki orbital sayısı <b>n²</b>, elektron sayısı <b>2n²</b>'dir.",
  view: { yaw: 0.65, pitch: 0.4, dist: 9.2, min: 4, max: 18 },
  init(S) {
    const T = S.T;
    let idx = 0;
    S.slider("n", "Baş kuantum sayısı (n)", 1, 4, 1, 2, (x) => String(x));
    S.choice("l", "Orbital türü", [["s", "s (ℓ = 0)"], ["p", "p (ℓ = 1)"], ["d", "d (ℓ = 2)"]], "p");
    const pick = document.createElement("div");
    pick.className = "sc";
    $("#sim-ctl").appendChild(pick);
    const g = S.group(), ax = S.group(), A = S.c.dark ? "#8F82C9" : "#A79CC8";
    [[[2.5, 0, 0], "x"], [[0, 0, 2.5], "y"], [[0, 2.5, 0], "z"]].forEach(([v, t]) => {
      S.rod(v.map((q) => -q), v, 0.016, A, null, ax);
      S.label(t, v.map((q) => q * 1.08), "mini");
    });
    const nice = (t) => esc(t).replace(/_(\S+)/, "<sub>$1</sub>");
    const build = () => {
      S.clear(g);
      const l = S.vals.l, L = { s: 0, p: 1, d: 2 }[l], n = S.vals.n, list = ORB[l];
      if (idx >= list.length) idx = 0;
      pick.innerHTML = list.length > 1 ? '<span class="sl-h"><span>Hangi orbital?</span></span><div class="chips">'.concat(list.map((o, i) => '<button type="button" class="fchip'.concat(i === idx ? " on" : "", '" data-i="').concat(i, '">').concat(nice(o[0]), "</button>")).join(""), "</div>") : "";
      const ok = L < n;
      if (ok) {
        const geo = new T.SphereGeometry(1, 110, 72), p = geo.attributes.position, c = new Float32Array(p.count * 3), R = 1 + n * 0.32, a = new T.Color("#8C6CF0"), b = new T.Color("#F29A38");
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getZ(i), z = p.getY(i), v = list[idx][2](x, y, z), r = Math.abs(v) * R;
          p.setXYZ(i, p.getX(i) * r, p.getY(i) * r, p.getZ(i) * r);
          const q = v >= 0 ? a : b;
          c[i * 3] = q.r;
          c[i * 3 + 1] = q.g;
          c[i * 3 + 2] = q.b;
        }
        geo.setAttribute("color", new T.Float32BufferAttribute(c, 3));
        geo.computeVertexNormals();
        const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: T.DoubleSide, transparent: true, opacity: 0.93 });
        S.mesh(geo, m, null, g);
      }
      S.ball(0.07, "#E5484D", [0, 0, 0], null, g);
      S.kv([[ok ? "Orbital" : "Böyle bir orbital yok", ok ? n + nice(list[idx][0]) : "ℓ en çok n − 1 olabilir; ".concat(n).concat(l, " yoktur"), "hl"], ["Açısal momentum (ℓ)", L], ["Manyetik (mℓ)", L ? "−".concat(L, " … +").concat(L) : "0"], ["".concat(l, " alt kabuğu"), "".concat(2 * L + 1, " orbital, en çok ").concat(2 * (2 * L + 1), " elektron")], ["n = ".concat(n, " katmanı"), "".concat(n * n, " orbital, en çok ").concat(2 * n * n, " elektron")]]);
    };
    pick.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]");
      if (b) {
        idx = Number(b.dataset.i);
        build();
        S.dirty = true;
      }
    });
    S.changed = (id) => {
      if (id === "l") {
        idx = 0;
        const need = { s: 1, p: 2, d: 3 }[S.vals.l];
        if (S.vals.n < need) S.set_n(need);
      }
      build();
    };
    build();
    return { live: false };
  }
});
