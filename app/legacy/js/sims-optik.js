/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const OP_AD = { laz: "Lazer", par: "Paralel ışın demeti", nok: "Nokta kaynak", bey: "Beyaz ışık", inc: "İnce kenarlı mercek", kal: "Kalın kenarlı mercek", duz: "Düz ayna", cuk: "Çukur ayna", tum: "Tümsek ayna", cam: "Saydam cisim", per: "Perde", hed: "Hedef" };
const OP_V = { par: [4, 24, 14], nok: [20, 360, 60], inc: [5, 40, 20], kal: [5, 40, 20], cuk: [5, 40, 20], tum: [5, 40, 20], duz: [8, 50, 20], per: [8, 60, 30] };
const OP_H = 760, OP_R = 90, OP_HR = 26, OP_ENCOK = 30;
const OP_RENK = ["#E5383B", "#F3722C", "#E3B100", "#2FA84F", "#2F7DE1", "#7B3FE4"], OP_LAZ = ["#E5383B", "#22A35A", "#2F7DE1", "#C026D3"];
const OP_MAD = { su: ["Su", 1.33], cam: ["Cam", 1.5], elm: ["Elmas", 2.42] };
const OP_BIC = {
  uc60: ["60° prizma", [[0, -103.923], [90, 51.9615], [-90, 51.9615]]],
  uc90: ["Dik prizma", [[-60, 60], [-60, -100], [100, 60]]],
  blok: ["Blok", [[-120, -55], [120, -55], [120, 55], [-120, 55]]],
  yarim: ["Yarım disk", null]
};
const opKay = (t) => t === "laz" || t === "par" || t === "nok" || t === "bey";
function opHazir(P) {
  return P.map((p) => {
    const a = p.a * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return Object.assign({ p, c, s }, p);
  });
}
const opIc = (e, x, y) => [(x - e.x) * e.c - (y - e.y) * e.s, (x - e.x) * e.s + (y - e.y) * e.c];
const opDis = (e, u, w) => [e.x + u * e.c + w * e.s, e.y - u * e.s + w * e.c];
function opIcinde(e, x, y) {
  const [u, w] = opIc(e, x, y);
  if (e.s_ === "yarim") return u >= 0 && u * u + w * w <= 1e4;
  const k = OP_BIC[e.s_][1];
  let ic = false;
  for (let i = 0, j = k.length - 1; i < k.length; j = i++) {
    const a = k[i], b = k[j];
    if (a[1] > w !== b[1] > w && u < (b[0] - a[0]) * (w - a[1]) / (b[1] - a[1]) + a[0]) ic = !ic;
  }
  return ic;
}
function opKes(e, x, y, dx, dy) {
  const [ou, ow] = opIc(e, x, y), du = dx * e.c - dy * e.s, dw = dx * e.s + dy * e.c, EPS = 1e-3;
  let t = Infinity, nu = 1, nw = 0, w0 = 0;
  const duz = (H) => {
    if (Math.abs(du) < 1e-9) return;
    const k = -ou / du, w = ow + k * dw;
    if (k > EPS && Math.abs(w) <= H) {
      t = k;
      w0 = w;
    }
  };
  if (e.t === "inc" || e.t === "kal") duz(OP_R);
  else if (e.t === "duz" || e.t === "per") duz(e.v * 5);
  else if (e.t === "hed") {
    const b = ou * du + ow * dw, c = ou * ou + ow * ow - OP_HR * OP_HR, d = b * b - c;
    if (d > 0) {
      const k = -b - Math.sqrt(d);
      if (k > EPS) t = k;
      else if (c < 0) t = EPS;
    }
  } else if (e.t === "cuk" || e.t === "tum") {
    const k = (e.t === "cuk" ? 1 : -1) / (40 * e.v), A = k * dw * dw, B = 2 * k * ow * dw - du, C = k * ow * ow - ou, dene = (q) => {
      const w = ow + q * dw;
      if (q > EPS && q < t && Math.abs(w) <= OP_R) {
        t = q;
        w0 = w;
      }
    };
    if (Math.abs(A) < 1e-12) {
      if (Math.abs(B) > 1e-12) dene(-C / B);
    } else {
      const D = B * B - 4 * A * C;
      if (D >= 0) {
        const q = Math.sqrt(D);
        dene((-B - q) / (2 * A));
        dene((-B + q) / (2 * A));
      }
    }
    if (t < Infinity) {
      const m = Math.hypot(1, 2 * k * w0);
      nu = 1 / m;
      nw = -2 * k * w0 / m;
    }
  } else if (e.t === "cam") {
    if (e.s_ === "yarim") {
      const R = 100;
      if (Math.abs(du) > 1e-9) {
        const k = -ou / du, w = ow + k * dw;
        if (k > EPS && Math.abs(w) <= R) {
          t = k;
          nu = -1;
          nw = 0;
        }
      }
      const b = ou * du + ow * dw, c = ou * ou + ow * ow - R * R, D = b * b - c;
      if (D >= 0) [-b - Math.sqrt(D), -b + Math.sqrt(D)].forEach((k) => {
        const u = ou + k * du;
        if (k > EPS && k < t && u >= 0) {
          t = k;
          nu = u / R;
          nw = (ow + k * dw) / R;
        }
      });
    } else {
      const k = OP_BIC[e.s_][1];
      for (let i = 0; i < k.length; i++) {
        const a = k[i], b = k[(i + 1) % k.length], ex = b[0] - a[0], ey = b[1] - a[1], D = du * ey - dw * ex;
        if (Math.abs(D) < 1e-9) continue;
        const q = ((a[0] - ou) * ey - (a[1] - ow) * ex) / D, z = ((a[0] - ou) * dw - (a[1] - ow) * du) / D;
        if (q > EPS && q < t && z >= 0 && z <= 1) {
          t = q;
          const m = Math.hypot(ex, ey);
          nu = ey / m;
          nw = -ex / m;
        }
      }
    }
  }
  if (t === Infinity) return null;
  if (du * nu + dw * nw > 0 && e.t === "cam") {
    nu = -nu;
    nw = -nw;
  }
  return { t, e, w: w0, du, dw, nx: nu * e.c + nw * e.s, ny: -nu * e.s + nw * e.c, on: du * nu + dw * nw < 0 };
}
function opIz(E, x, y, dx, dy, renk) {
  const yol = [[x, y]], H = [], CAM = E.filter((e) => e.t === "cam"), yuzey = E.filter((e) => !opKay(e.t));
  let son = null;
  const ort = (a, b) => {
    let n = 1;
    CAM.forEach((e) => {
      if (opIcinde(e, a, b)) {
        const m = OP_MAD[e.n][1];
        n = Math.max(n, m + (renk || 0) * (m - 1) * 0.16);
      }
    });
    return n;
  };
  if (x < 0 || y < 0 || x > 1e3 || y > OP_H) return { yol, H, d: [dx, dy], son };
  for (let k = 0; k < 60; k++) {
    let en = null;
    for (const e2 of yuzey) {
      const h2 = opKes(e2, x, y, dx, dy);
      if (h2 && (!en || h2.t < en.t)) en = h2;
    }
    const sinir = Math.min(dx > 0 ? (1e3 - x) / dx : dx < 0 ? -x / dx : 1e9, dy > 0 ? (OP_H - y) / dy : dy < 0 ? -y / dy : 1e9);
    if (!en || en.t >= sinir) {
      yol.push([x + dx * sinir, y + dy * sinir]);
      break;
    }
    x += dx * en.t;
    y += dy * en.t;
    yol.push([x, y]);
    const e = en.e, h = { e, x, y, nx: en.nx, ny: en.ny, g: [dx, dy], tur: "dur" };
    H.push(h);
    if (e.t === "hed" || e.t === "per") {
      son = e;
      break;
    }
    if (e.t === "inc" || e.t === "kal") {
      const f = (e.t === "inc" ? 10 : -10) * e.v, s = en.dw / Math.abs(en.du) - en.w / f, m2 = Math.hypot(1, s), u = Math.sign(en.du) / m2, w = s / m2;
      dx = u * e.c + w * e.s;
      dy = -u * e.s + w * e.c;
      h.tur = "mer";
    } else if (e.t === "cam") {
      const n1 = ort(x + h.nx * 0.03, y + h.ny * 0.03), n2 = ort(x - h.nx * 0.03, y - h.ny * 0.03), c1 = -(dx * h.nx + dy * h.ny), r = n1 / n2, k2 = 1 - r * r * (1 - c1 * c1);
      h.n1 = n1;
      h.n2 = n2;
      if (n1 === n2) {
        H.pop();
        yol.pop();
        continue;
      }
      if (k2 < 0) {
        dx += 2 * c1 * h.nx;
        dy += 2 * c1 * h.ny;
        h.tur = "tam";
      } else {
        const q = r * c1 - Math.sqrt(k2);
        dx = r * dx + q * h.nx;
        dy = r * dy + q * h.ny;
        h.tur = "kir";
      }
    } else {
      if (!en.on) {
        son = e;
        break;
      }
      const c1 = dx * h.nx + dy * h.ny;
      dx -= 2 * c1 * h.nx;
      dy -= 2 * c1 * h.ny;
      h.tur = "yan";
    }
    const m = Math.hypot(dx, dy);
    dx /= m;
    dy /= m;
    h.d = [dx, dy];
  }
  return { yol, H, d: [dx, dy], son };
}
function opIsinlar(P) {
  const E = opHazir(P), Y = [];
  let li = 0;
  E.filter((e) => opKay(e.t)).forEach((e) => {
    const at = (u, w, a, renk, i) => {
      const [x, y] = opDis(e, u, w), q = a * Math.PI / 180, c = Math.cos(q), s = Math.sin(q);
      const r = opIz(E, x, y, e.c * c - e.s * s, -(e.s * c + e.c * s), e.t === "bey" ? (i - 2.5) / 2.5 : 0);
      r.k = e;
      r.renk = renk;
      Y.push(r);
    };
    if (e.t === "laz") at(42, 0, 0, OP_LAZ[li++ % OP_LAZ.length]);
    else if (e.t === "bey") OP_RENK.forEach((c, i) => at(42, 0, 0, c, i));
    else if (e.t === "par") {
      const n = 7;
      for (let i = 0; i < n; i++) at(24, (i / (n - 1) - 0.5) * e.v * 10, 0, "#F08C00");
    } else {
      const tam = e.v >= 360, n = tam ? 24 : Math.max(5, Math.round(e.v / 12) * 2 + 1);
      for (let i = 0; i < n; i++) at(0, 0, tam ? i * 15 : (i / (n - 1) - 0.5) * e.v, "#F08C00");
    }
  });
  return { E, Y };
}
const opP = (t, x, y, a, v, ek) => Object.assign({ t, x, y, a: a || 0 }, v != null ? { v } : {}, ek || {});
const OP_HAZIR = {
  odak: { p: [opP("par", 90, 380, 0, 14), opP("inc", 380, 380, 0, 20)], uz: 0 },
  ayna: { p: [opP("laz", 200, 200, 330), opP("duz", 620, 440, 110, 30)], uz: 0 },
  cukur: { p: [opP("par", 90, 380, 0, 14), opP("cuk", 760, 380, 180, 25)], uz: 0 },
  gor: { p: [opP("nok", 160, 380, 0, 40), opP("inc", 460, 380, 0, 10)], uz: 0 },
  priz: { p: [opP("bey", 100, 480, 19), opP("cam", 440, 400, 0, null, { s: "uc60", n: "cam" }), opP("per", 900, 500, 180, 30)], uz: 0 },
  tam: { p: [opP("laz", 110, 380), opP("cam", 500, 380, 150, null, { s: "yarim", n: "cam" })], uz: 0 },
  dur: { p: [opP("par", 80, 380, 0, 14), opP("inc", 260, 380, 0, 30), opP("inc", 460, 380, 0, 10)], uz: 0 }
};
const OP_AYNALI = (h) => h.e.t === "duz" || h.e.t === "cuk" || h.e.t === "tum";
const opHer = (g, t, kos) => g.E.filter((e) => e.t === t).some((k) => {
  const r = g.Y.filter((y) => y.k === k);
  return r.length > 0 && r.every(kos) && (kos.son ? kos.son(r, k) : true);
});
const opAra = (a, b) => Math.acos(clamp(a[0] * b[0] + a[1] * b[1], -1, 1)) * 180 / Math.PI;
defSim({
  id: "optikmasa",
  aspect: OP_H / 1e3,
  lead: "Parçayı seç, masaya dokun. Sürükleyip taşı, yuvarlak tutamaçla döndür. Işınlar anında yeniden çizilir.",
  tries: ["Düz aynayı 10° çevir: yansıyan ışın kaç derece döndü?", "Nokta kaynağı merceğin tam odağına koy: çıkan ışınlar nasıl oldu?", "Yarım diskin maddesini cam, su ve elmas yap: sınır açısı nasıl değişti?", "Çukur aynanın önündeki kaynağı 2F'ye getir: ışınlar nereye döndü?"],
  note: "<b>Yansımada</b> gelme açısı yansıma açısına eşittir; ikisi de normale göre ölçülür. <b>Kırılmada</b> n₁·sin θ₁ = n₂·sin θ₂. Çok kırıcıdan az kırıcıya geçerken sınır açısı aşılırsa <b>tam yansıma</b> olur. Mercekte <b>1/f = 1/d<sub>c</sub> + 1/d<sub>g</sub></b>. Renklerin ayrılması kolay görülsün diye olduğundan büyük çizilir.",
  gorev: [
    { q: "Aynayı çevirip lazeri hedefe gönder.", ip: "Aynaya dokun, yanındaki yuvarlak tutamacı döndür. İnce ayarı “Açı” kaydırıcısından yap.", w: "Gelme açısı yansıma açısına eşittir. Bu yüzden ayna 10° dönünce yansıyan ışın 20° döner.", el: 1, kur: { p: [opP("laz", 80, 580), opP("duz", 620, 580, 160, 20), opP("hed", 764, 185)], uz: 0 }, ok: (g) => g.Y.some((y) => y.son && y.son.t === "hed" && y.H.some((h) => h.tur === "yan" && h.e.t === "duz")) },
    { q: "Periskop yap: iki düz aynayla ışığı duvarın üstünden aşırıp hedefe ulaştır.", ip: "İlk ayna ışını yukarı, ikincisi yeniden sağa çevirsin. İkisi de 45° eğik ve birbirine paralel durur.", w: "Paralel iki ayna ışını iki kez 90° çevirir. Işın aynı doğrultuda ama daha yüksekte yoluna devam eder; denizaltı periskopu böyle çalışır.", el: 2, kur: { p: [opP("laz", 80, 600), opP("duz", 260, 600, 90, 14), opP("duz", 260, 160, 270, 14), opP("per", 560, 600, 0, 40), opP("hed", 900, 160)], uz: 0 }, ok: (g) => g.Y.some((y) => y.son && y.son.t === "hed" && y.H.filter((h) => h.tur === "yan" && h.e.t === "duz").length >= 2) },
    { q: "Paralel ışınların hepsini hedefte topla.", ip: "Hedefi merceğin odağına (F) sürükle ya da merceğin odak uzaklığını değiştir. Çukur aynayla da olur.", w: "Asal eksene paralel gelen ışınlar ince kenarlı mercekte ve çukur aynada odakta toplanır. Güneş ışığını mercekle toplayınca kâğıdın ısınması bundandır.", el: 1, kur: { p: [opP("par", 90, 380, 0, 14), opP("inc", 380, 380, 0, 20), opP("hed", 850, 380)], uz: 0 }, ok: (g) => {
      const k = (y) => !!y.son && y.son.t === "hed" && y.H.some((h) => h.e.t === "inc" || h.e.t === "cuk");
      k.son = (r) => r.every((y) => y.son === r[0].son);
      return opHer(g, "par", k);
    } },
    { q: "Paralel ışınları dağıt ve uzantılarını göster: nerede kesişiyorlar?", ip: "Kalın kenarlı mercek ya da tümsek ayna koy, sonra “Işınların uzantısını göster” kutusunu işaretle.", w: "Dağılan ışınların uzantıları sanal odakta kesişir. Göz, ışınlar oradan geliyormuş gibi görür; kalın kenarlı mercekte ve tümsek aynada görüntü bu yüzden sanaldır.", el: 2, ok: (g) => {
      const k = (y) => y.H.some((h) => h.e.t === "kal" && h.tur === "mer" || h.e.t === "tum" && h.tur === "yan");
      k.son = (r) => opAra(r[0].d, r[r.length - 1].d) > 5;
      return !!g.uz && opHer(g, "par", k);
    } },
    { q: "Ayna kullanmadan lazeri 90° döndür.", ip: "Dik prizma koy. Işık bir dik kenara dik girsin, uzun kenarda 45° ile yansısın.", w: "Camdan havaya sınır açısı yaklaşık 42°'dir. Işık uzun kenara 45° ile geldiği için dışarı çıkamaz, tam yansır. Dürbünlerde ayna yerine bu prizmalar kullanılır.", el: 2, ok: (g) => g.Y.some((y) => y.k.t === "laz" && y.H.some((h) => h.tur === "tam") && !y.H.some(OP_AYNALI) && y.H.length && y.H[y.H.length - 1].tur !== "tam" && Math.abs(y.d[0] * y.k.c - y.d[1] * y.k.s) < 0.03) },
    { q: "Beyaz ışığı renklerine ayır; hedefe yalnız kırmızı ışık düşsün.", ip: "Beyaz ışığı 60° prizmaya eğik gönder. Hedefi prizmadan uzağa, renk demetinin en az sapan ucuna koy.", w: "Camın kırma indisi her renk için biraz farklıdır. En çok mor, en az kırmızı kırılır; gökkuşağında aynı işi su damlaları yapar.", el: 2, ok: (g) => g.E.some((k) => {
      if (k.t !== "bey") return false;
      const r = g.Y.filter((y) => y.k === k), h = (y) => !!y.son && y.son.t === "hed";
      return h(r[0]) && r[0].H.some((x) => x.tur === "kir") && !r.slice(1).some(h);
    }) },
    { q: "Nokta kaynağı ince kenarlı merceğin 2F noktasına koy, ışınları karşıdaki 2F'de duran hedefte topla.", ip: "Merceğe dokununca F ve 2F noktaları görünür. Kaynak ile hedef merceğe aynı uzaklıkta olmalı.", w: "Cisim 2F'deyken görüntü de öbür yandaki 2F'de, ters ve cisimle aynı boyda oluşur: 1/f = 1/2f + 1/2f. Fotokopi makinesi bire bir çekimde böyle çalışır.", el: 1, kur: { p: [opP("nok", 320, 380, 0, 40), opP("inc", 500, 380, 0, 15), opP("hed", 900, 380)], uz: 0 }, ok: (g) => g.E.some((s) => {
      if (s.t !== "nok") return false;
      const r = g.Y.filter((y) => y.k === s && y.H.length && y.H[0].e.t === "inc");
      if (r.length < 3) return false;
      const m = r[0].H[0].e, h = r[0].son;
      return !!h && h.t === "hed" && r.every((y) => y.H.length === 2 && y.H[0].e === m && y.son === h) && Math.abs(Math.abs(opIc(m, s.x, s.y)[0]) - 20 * m.v) < m.v && Math.abs(Math.abs(opIc(m, h.x, h.y)[0]) - 20 * m.v) < 2 * m.v;
    }) },
    { q: "İki mercekle paralel demeti daralt: çıkan ışınlar yine paralel olsun.", ip: "İki ince kenarlı merceğin arası f₁ + f₂ kadar olsun; ikincinin odak uzaklığını küçük seç.", w: "İlk merceğin odağı ikincinin odağıyla çakışınca paralel giren demet paralel çıkar. Demet f₂ / f₁ oranında daralır; teleskobun düzeni budur.", el: 2, ok: (g) => {
      const k = (y) => y.H.filter((h) => h.tur === "mer").length >= 2;
      k.son = (r, s) => {
        const a = r[0], b = r[r.length - 1], p = a.yol[a.yol.length - 2], q = b.yol[b.yol.length - 2], en = Math.abs((q[0] - p[0]) * a.d[1] - (q[1] - p[1]) * a.d[0]);
        return opAra(a.d, b.d) < 0.8 && en < s.v * 7 && en > 2;
      };
      return opHer(g, "par", k);
    } }
  ],
  init(S) {
    let P = [], R = { E: [], Y: [] }, sec = null, tut = null, golge = null, kay = false;
    const temiz = (p) => {
      if (!p || !OP_AD[p.t] || !Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y))) return null;
      const q = { t: p.t, x: kurSay(p.x, 0, 1e3, 500, 1), y: kurSay(p.y, 0, OP_H, 380, 1), a: (kurSay(p.a, -720, 720, 0, 10) % 360 + 360) % 360 };
      if (OP_V[p.t]) q.v = kurSay(p.v, OP_V[p.t][0], OP_V[p.t][1], OP_V[p.t][2], 1);
      if (p.t === "cam") {
        q.s = Object.prototype.hasOwnProperty.call(OP_BIC, p.s) ? p.s : "uc60";
        q.n = Object.prototype.hasOwnProperty.call(OP_MAD, p.n) ? p.n : "cam";
      }
      return q;
    };
    const coz = () => {
      R = opIsinlar(P.map((p) => p.t === "cam" ? { t: p.t, x: p.x, y: p.y, a: p.a, s_: p.s, n: p.n, asil: p } : Object.assign({ asil: p }, p)));
    };
    const al = () => ({ p: P.map((p) => Object.assign({}, p)), uz: S.vals.uz ? 1 : 0 });
    const ver = (d) => {
      const i = P.indexOf(sec), say = P.length;
      P = (d && Array.isArray(d.p) ? d.p : []).slice(0, OP_ENCOK).map(temiz).filter(Boolean);
      sec = i >= 0 && P.length === say ? P[i] || null : null;
      if (d && d.uz != null && S.set_uz) S.set_uz(!!d.uz);
      coz();
      panel();
    };
    const M = kurSvg, K = kurTez(S, {
      araclar: [
        ["sec", "Seç", M('<path d="M11 3.5v15l4-3.6 2.6 5.6 2.6-1.2-2.6-5.500 5.400-.5Z"/>')],
        ["laz", "Lazer", M('<path d="M3 8h11v8H3zM14 10l3 1v2l-3 1M19 12h10"/>')],
        ["par", "Demet", M('<path d="M4 4v16M8 6h19M8 12h19M8 18h19"/>')],
        ["nok", "Nokta", M('<circle cx="16" cy="12" r="2.500"/><path d="M16 3v3.500M16 17.500V21M7 12h3.500M21.500 12H25M9.600 5.600l2.500 2.500M19.900 15.900l2.500 2.500M9.600 18.400l2.500-2.500M19.900 8.100l2.500-2.500"/>')],
        ["bey", "Beyaz ışık", M('<path d="M3 8h9v8H3zM12 12h4M16 12l12-7M16 12l13-2.500M16 12l13 2.500M16 12l12 7"/>')],
        ["inc", "İnce kenarlı", M('<path d="M16 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/>')],
        ["kal", "Kalın kenarlı", M('<path d="M11 3h10c-3.500 5-3.500 13 0 18H11c3.500-5 3.500-13 0-18Z"/>')],
        ["duz", "Düz ayna", M('<path d="M14 3v18M14 6l5-3M14 11l5-3M14 16l5-3M14 21l5-3"/>')],
        ["cuk", "Çukur ayna", M('<path d="M13 3c6 5 6 13 0 18M17 8l4-2M17.500 13l4-1.500M16 18l4-1.500"/>')],
        ["tum", "Tümsek ayna", M('<path d="M19 3c-6 5-6 13 0 18M17 6l5-2M15 11l5-2M15.500 16l5-2"/>')],
        ["cam", "Prizma", M('<path d="M16 4 26 20H6Z"/>')],
        ["per", "Perde", M('<path d="M16 3v18" stroke-width="4"/>')],
        ["hed", "Hedef", M('<circle cx="16" cy="12" r="8.500"/><circle cx="16" cy="12" r="3.500"/>')]
      ],
      ilk: "sec",
      al,
      ver,
      bos: () => ({ p: [], uz: 0 }),
      hazir: [["Mercek ve odak", OP_HAZIR.odak], ["Düz ayna", OP_HAZIR.ayna], ["Çukur ayna", OP_HAZIR.cukur], ["Nokta kaynak ve mercek", OP_HAZIR.gor], ["Prizma ve renkler", OP_HAZIR.priz], ["Tam yansıma", OP_HAZIR.tam], ["İki mercek", OP_HAZIR.dur]],
      secildi: (a) => {
        golge = null;
        if (a !== "sec") {
          sec = null;
          panel();
        }
      }
    });
    S.toggle("uz", "Işınların uzantısını göster", false);
    S.toggle("ac", "Normali ve açıları göster", true);
    const bitti = () => {
      coz();
      K.kayit();
    }, dondur = (p, a) => {
      p.a = (Math.round(a) % 360 + 360) % 360;
      if (S.set_p_a && sec === p) S.set_p_a(p.a);
    };
    const sil = () => {
      P = P.filter((q) => q !== sec);
      sec = null;
      panel();
      bitti();
    };
    const panel = () => {
      const p = sec;
      if (!p) S.set_p_a = null;
      K.panel(p ? (kutu) => {
        const b = document.createElement("p");
        b.className = "f-h";
        b.textContent = p.t === "cam" ? OP_BIC[p.s][0] : OP_AD[p.t];
        kutu.appendChild(b);
        if (p.t === "cam") {
          S.choice("p_s", "Biçim", Object.keys(OP_BIC).map((k) => [k, OP_BIC[k][0]]), p.s);
          S.choice("p_n", "Madde", Object.keys(OP_MAD).map((k) => [k, OP_MAD[k][0] + " (n = " + nf(OP_MAD[k][1], 2) + ")"]), p.n);
        }
        if (p.t !== "hed") S.slider("p_a", "Açı", 0, 359, 1, p.a, (x) => Math.round(x) + "°");
        if (OP_V[p.t]) S.slider("p_v", p.t === "par" ? "Demetin genişliği" : p.t === "nok" ? "Işınların yayıldığı açı" : p.t === "duz" || p.t === "per" ? "Boyu" : "Odak uzaklığı", OP_V[p.t][0], OP_V[p.t][1], 1, p.v, (x) => x + (p.t === "nok" ? "°" : " cm"));
        S.button("Kopyala", () => {
          if (P.length >= OP_ENCOK) return toast("Masa doldu; birkaç parçayı silip devam et.");
          const q = Object.assign({}, p, { x: clamp(p.x + 60, 20, 980), y: clamp(p.y + 60, 20, OP_H - 20) });
          P.push(q);
          sec = q;
          bitti();
          panel();
        });
        S.button("Sil", sil);
      } : null);
    };
    let bek = 0;
    S.changed = (id) => {
      if (id === "uz") return K.kayit();
      if (id === "ac" || !sec) return;
      if (id === "p_a") sec.a = S.vals.p_a;
      if (id === "p_v") sec.v = S.vals.p_v;
      if (id === "p_s") {
        sec.s = S.vals.p_s;
        panel();
      }
      if (id === "p_n") sec.n = S.vals.p_n;
      coz();
      clearTimeout(bek);
      bek = setTimeout(K.kayit, 350);
    };
    const boy = (p) => p.t === "laz" || p.t === "bey" ? 0 : p.t === "par" ? p.v * 5 + 12 : p.t === "duz" || p.t === "per" ? p.v * 5 : p.t === "inc" || p.t === "kal" || p.t === "cuk" || p.t === "tum" ? OP_R : 0;
    const uzak = (p, x, y) => {
      const a = p.a * Math.PI / 180, e = { x: p.x, y: p.y, c: Math.cos(a), s: Math.sin(a), s_: p.s };
      if (p.t === "cam" && opIcinde(e, x, y)) return 4;
      const [u, w] = opIc(e, x, y);
      if (p.t === "laz" || p.t === "bey") return Math.hypot(Math.max(0, Math.abs(u) - 40), w);
      return Math.hypot(u, Math.max(0, Math.abs(w) - boy(p)));
    };
    const bulP = (x, y) => {
      let en = null, m = 46;
      P.forEach((p) => {
        const d = uzak(p, x, y) - (p === sec ? 8 : 0);
        if (d < m) {
          m = d;
          en = p;
        }
      });
      return en;
    };
    const TUT = { laz: 130, bey: 130, par: 110, nok: 96, cam: 150 };
    const tutamac = (p) => {
      if (!p || p.t === "hed") return null;
      const a = p.a * Math.PI / 180, r = TUT[p.t] || 96;
      let k = 1;
      const x = p.x + r * Math.cos(a), y = p.y - r * Math.sin(a);
      if (x < 24 || x > 976 || y < 24 || y > OP_H - 24) k = -1;
      return { x: p.x + k * r * Math.cos(a), y: p.y - k * r * Math.sin(a), k };
    };
    const yer = (x, y) => [clamp(Math.round(x / 10) * 10, 10, 990), clamp(Math.round(y / 10) * 10, 10, OP_H - 10)];
    const yeni = (t, x, y) => {
      const [a, b] = yer(x, y);
      return temiz({ t, x: a, y: b, a: t === "cuk" || t === "tum" || t === "duz" || t === "per" ? 180 : 0, v: OP_V[t] && OP_V[t][2], s: "uc60", n: "cam" });
    };
    const tarak = (g, yol, yon) => {
      g.lineWidth = 3;
      for (let i = 1; i < yol.length; i++) {
        const [x0, y0] = yol[i - 1], [x1, y1] = yol[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 16));
        for (let j = 0; j < n; j++) {
          const q = (j + 0.5) / n, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + yon * 13, y + 10);
          g.stroke();
        }
      }
    };
    const ciz = (p, soluk) => {
      const g = S.g, c = S.c, camR = c.dark ? "rgba(120,180,255,.22)" : "rgba(80,150,255,.20)", camC = c.dark ? "#8FC1FF" : "#2F6FC9";
      g.save();
      if (soluk) g.globalAlpha = 0.45;
      g.translate(p.x, p.y);
      g.rotate(-p.a * Math.PI / 180);
      g.lineCap = "round";
      g.lineJoin = "round";
      if (p.t === "laz" || p.t === "bey") {
        S.rr(-42, -19, 72, 38, 9);
        g.fillStyle = c.dark ? "#4A4366" : "#3C3557";
        g.fill();
        if (p.t === "laz") {
          g.fillStyle = OP_LAZ[Math.max(0, P.filter((q) => q.t === "laz").indexOf(p)) % OP_LAZ.length];
          g.fillRect(-26, -19, 12, 38);
        } else OP_RENK.forEach((r, i) => {
          g.fillStyle = r;
          g.fillRect(-32 + i * 6, -19, 6, 38);
        });
        S.rr(28, -11, 14, 22, 4);
        g.fillStyle = c.ink2;
        g.fill();
      } else if (p.t === "par") {
        const h = p.v * 5 + 14;
        S.rr(-22, -h, 34, 2 * h, 10);
        g.fillStyle = c.dark ? "#4A4366" : "#3C3557";
        g.fill();
        for (let i = 0; i < 7; i++) S.circle(14, (i / 6 - 0.5) * p.v * 10, 6, "#F08C00");
      } else if (p.t === "nok") {
        const r = g.createRadialGradient(0, 0, 4, 0, 0, 38);
        r.addColorStop(0, "rgba(255,190,40,.9)");
        r.addColorStop(1, "rgba(255,190,40,0)");
        S.circle(0, 0, 38, r);
        S.circle(0, 0, 13, "#FFC533", "#B45309", 4);
      } else if (p.t === "inc" || p.t === "kal") {
        const H = OP_R, q = clamp(26 - p.v * 0.4, 10, 24);
        g.beginPath();
        if (p.t === "inc") {
          g.moveTo(0, -H);
          g.quadraticCurveTo(q * 2, 0, 0, H);
          g.quadraticCurveTo(-q * 2, 0, 0, -H);
        } else {
          const k = q * 0.5 + 8;
          g.moveTo(-k, -H);
          g.lineTo(k, -H);
          g.quadraticCurveTo(-k * 0.6, 0, k, H);
          g.lineTo(-k, H);
          g.quadraticCurveTo(k * 0.6, 0, -k, -H);
        }
        g.closePath();
        g.fillStyle = camR;
        g.fill();
        g.strokeStyle = camC;
        g.lineWidth = 4;
        g.stroke();
      } else if (p.t === "duz") {
        const h = p.v * 5;
        g.strokeStyle = c.ink2;
        tarak(g, [[0, -h], [0, h]], -1);
        g.strokeStyle = camC;
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(0, -h);
        g.lineTo(0, h);
        g.stroke();
      } else if (p.t === "cuk" || p.t === "tum") {
        const k = (p.t === "cuk" ? 1 : -1) / (40 * p.v), yol = [];
        for (let i = 0; i <= 12; i++) {
          const w = (i / 6 - 1) * OP_R;
          yol.push([k * w * w, w]);
        }
        g.strokeStyle = c.ink2;
        tarak(g, yol, -1);
        g.strokeStyle = camC;
        g.lineWidth = 7;
        g.beginPath();
        yol.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.stroke();
      } else if (p.t === "cam") {
        g.beginPath();
        if (p.s === "yarim") g.arc(0, 0, 100, -Math.PI / 2, Math.PI / 2);
        else OP_BIC[p.s][1].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
        g.closePath();
        g.fillStyle = camR;
        g.fill();
        g.strokeStyle = camC;
        g.lineWidth = 4;
        g.stroke();
      } else if (p.t === "per") {
        const h = p.v * 5;
        g.strokeStyle = c.ink;
        g.lineWidth = 12;
        g.lineCap = "butt";
        g.beginPath();
        g.moveTo(0, -h);
        g.lineTo(0, h);
        g.stroke();
      } else if (p.t === "hed") {
        const n = R.Y.filter((y) => y.son && y.son.asil === p).length;
        if (n && !soluk) {
          const r = g.createRadialGradient(0, 0, 10, 0, 0, 62);
          r.addColorStop(0, "rgba(47,185,110,.65)");
          r.addColorStop(1, "rgba(47,185,110,0)");
          S.circle(0, 0, 62, r);
        }
        S.circle(0, 0, OP_HR, n ? c.ok : c.bg, n ? c.ok : c.ink2, 5);
        S.circle(0, 0, 13, null, n ? "#fff" : c.ink2, 4);
        S.circle(0, 0, 4, n ? "#fff" : c.ink2);
      }
      g.restore();
    };
    const isin = (yol, i0, renk, w, a) => {
      const g = S.g;
      if (yol.length < 2) return;
      g.save();
      g.strokeStyle = renk;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      for (let i = i0; i < yol.length; i++) if (i === i0) g.moveTo(yol[i][0], yol[i][1]);
      else g.lineTo(yol[i][0], yol[i][1]);
      if (S.c.dark) {
        g.globalAlpha = 0.22 * (a || 1);
        g.lineWidth = w * 2.6;
        g.stroke();
      }
      g.globalAlpha = a || 1;
      g.lineWidth = w;
      g.stroke();
      g.restore();
    };
    const oklar = (yol, tek, renk) => {
      const g = S.g;
      for (let i = 1; i < (tek ? yol.length : 2); i++) {
        const [x0, y0] = yol[i - 1], [x1, y1] = yol[i], L = Math.hypot(x1 - x0, y1 - y0);
        if (L < 90) continue;
        const q = L > 420 ? i > 1 ? 0.8 : 0.4 : 0.55, x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, a = Math.atan2(y1 - y0, x1 - x0);
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.fillStyle = renk;
        g.beginPath();
        g.moveTo(13, 0);
        g.lineTo(-9, -10);
        g.lineTo(-9, 10);
        g.closePath();
        g.fill();
        g.restore();
      }
    };
    const uzanti = (y) => {
      let k = -1;
      y.H.forEach((h2, i) => {
        if (h2.tur === "mer" || h2.tur === "yan") k = i;
      });
      if (k < 0) return;
      const h = y.H[k];
      S.g.save();
      S.g.globalAlpha = 0.75;
      S.line(h.x, h.y, h.x - h.d[0] * 1300, h.y - h.d[1] * 1300, y.renk, 3, [12, 12]);
      S.g.restore();
    };
    const yay = (h, v, w, renk) => {
      const g = S.g, a = Math.atan2(v[1], v[0]), b = Math.atan2(w[1], w[0]);
      let f = b - a;
      while (f > Math.PI) f -= 2 * Math.PI;
      while (f < -Math.PI) f += 2 * Math.PI;
      const der = Math.abs(f) * 180 / Math.PI;
      if (der < 2) return;
      g.save();
      g.strokeStyle = renk;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(h.x, h.y, 46, a, b, f < 0);
      g.stroke();
      g.restore();
      const o = a + f / 2, r = 46 + 30 * S.ts + (der < 25 ? 24 : 0);
      S.text(nf(der, der < 10 ? 1 : 0) + "°", h.x + Math.cos(o) * r, h.y + Math.sin(o) * r, { size: 20, align: "center", base: "middle", weight: 900, color: S.c.ink, bg: S.c.bg });
    };
    const acilar = (y) => {
      y.H.filter((h) => h.tur === "yan" || h.tur === "kir" || h.tur === "tam").slice(0, 3).forEach((h) => {
        const N = [h.nx, h.ny], G = [-h.g[0], -h.g[1]], sgn = h.tur === "yan" && !(G[0] * N[0] + G[1] * N[1] > 0) ? -1 : 1, n = [N[0] * sgn, N[1] * sgn];
        S.line(h.x - n[0] * 84, h.y - n[1] * 84, h.x + n[0] * 84, h.y + n[1] * 84, S.c.ink2, 2.5, [9, 8]);
        yay(h, n, G, S.c.brand);
        yay(h, h.tur === "kir" ? [-n[0], -n[1]] : n, h.d, S.c.ok);
      });
    };
    P = OP_HAZIR.odak.p.map((p) => temiz(p));
    coz();
    K.basla();
    panel();
    const okuma = () => {
      const c = [], p = sec, laz = p && p.t === "laz" ? R.Y.find((y2) => y2.k.asil === p) : null, y = laz || (!p && R.Y.length === 1 ? R.Y[0] : null);
      const ac = (h, u, w) => nf(opAra([u * h.nx, u * h.ny], w), 0) + "°";
      if (y) {
        y.H.slice(0, 3).forEach((h) => {
          const G = [-h.g[0], -h.g[1]], s = G[0] * h.nx + G[1] * h.ny > 0 ? 1 : -1;
          if (h.tur === "yan") c.push([OP_AD[h.e.t], "Gelme " + ac(h, s, G) + ", yansıma " + ac(h, s, h.d)]);
          if (h.tur === "kir") c.push([h.n2 > h.n1 ? "Havadan cisme" : "Cisimden havaya", "Gelme " + ac(h, s, G) + ", kırılma " + ac(h, -s, h.d)]);
          if (h.tur === "tam") c.push(["Tam yansıma", ac(h, s, G) + ", sınır açısını (" + nf(Math.asin(h.n2 / h.n1) * 180 / Math.PI, 0) + "°) aştı", "hl"]);
        });
        if (!c.length) c.push(["Lazer", "Henüz bir ayna ya da cama çarpmadı"]);
      } else if (p && (p.t === "inc" || p.t === "kal" || p.t === "cuk" || p.t === "tum")) {
        const e = R.E.find((q) => q.asil === p), ayna = p.t === "cuk" || p.t === "tum", f = (p.t === "inc" || p.t === "cuk" ? 1 : -1) * p.v;
        c.push(["Odak uzaklığı", p.v + " cm" + (f < 0 ? " (sanal odak)" : ""), "hl"]);
        const n = R.Y.filter((q) => q.k.t === "nok" && q.H.length && q.H[0].e === e && q.H[0].tur !== "dur").map((q) => q.k)[0];
        if (n) {
          const u = Math.abs(opIc(e, n.x, n.y)[0]) / 10;
          c.push(["Cismin uzaklığı", nf(u, 1) + " cm"]);
          if (Math.abs(u - f) < 0.15) c.push(["Görüntü", "Sonsuzda: ışınlar paralel çıkar"]);
          else {
            const v = u * f / (u - f);
            c.push(["Görüntünün uzaklığı", nf(Math.abs(v), 1) + " cm"], ["Görüntü", v > 0 ? "Gerçek" : "Sanal, " + (ayna ? "aynanın arkasında" : "cisimle aynı yanda")]);
          }
        }
      } else if (p && p.t === "cam") c.push(["Kırma indisi", nf(OP_MAD[p.n][1], 2), "hl"], ["Havaya çıkarken sınır açısı", nf(Math.asin(1 / OP_MAD[p.n][1]) * 180 / Math.PI, 0) + "°"]);
      else {
        const H = R.E.filter((e) => e.t === "hed"), v = H.filter((e) => R.Y.some((q) => q.son === e));
        c.push(["Işık kaynağı", String(R.E.filter((e) => opKay(e.t)).length), "hl"]);
        if (H.length) c.push(["Vurulan hedef", v.length + " / " + H.length]);
        const s = p && p.t === "hed" ? R.Y.filter((q) => q.son && q.son.asil === p).length : 0;
        if (s) c.push(["Bu hedefe ulaşan ışın", String(s)]);
      }
      S.kv(c);
    };
    return {
      al,
      ver: K.ver,
      kur: K.ac,
      gor: () => ({ E: R.E, Y: R.Y, uz: S.vals.uz }),
      tus(e) {
        if (K.tus(e)) return true;
        if (!sec) return false;
        const y = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
        if (y) {
          sec.x = clamp(sec.x + y[0], 10, 990);
          sec.y = clamp(sec.y + y[1], 10, OP_H - 10);
          bitti();
          return true;
        }
        if (e.key === "Delete" || e.key === "Backspace") {
          sil();
          return true;
        }
        if (e.key === "+" || e.key === "-") {
          dondur(sec, sec.a + (e.key === "+" ? 5 : -5));
          bitti();
          return true;
        }
        return false;
      },
      ust(x, y) {
        golge = K.arac !== "sec" ? yeni(K.arac, x, y) : null;
      },
      down(x, y) {
        kay = false;
        golge = null;
        if (K.arac !== "sec") {
          if (P.length >= OP_ENCOK) {
            toast("Masa doldu; birkaç parçayı silip devam et.");
            return false;
          }
          const p2 = yeni(K.arac, x, y);
          P.push(p2);
          K.sec("sec");
          sec = p2;
          tut = { p: p2, dx: 0, dy: 0, yeni: true };
          coz();
          panel();
          return true;
        }
        const h = tutamac(sec);
        if (h && Math.hypot(h.x - x, h.y - y) < 52 && uzak(sec, x, y) > 20) {
          tut = { don: h.k };
          return true;
        }
        const p = bulP(x, y);
        if (!p) {
          if (sec) {
            sec = null;
            panel();
          }
          return false;
        }
        if (sec !== p) {
          sec = p;
          panel();
        }
        tut = { p, dx: p.x - x, dy: p.y - y, x, y };
        return true;
      },
      move(x, y) {
        if (!tut) return;
        if (tut.don) {
          const a = Math.atan2(-(y - sec.y) * tut.don, (x - sec.x) * tut.don) * 180 / Math.PI;
          dondur(sec, Math.round(a / 5) * 5);
          kay = true;
          coz();
          return K.gecici();
        }
        if (!kay && !tut.yeni && Math.hypot(x - tut.x, y - tut.y) < 14) return;
        kay = true;
        [tut.p.x, tut.p.y] = yer(x + tut.dx, y + tut.dy);
        coz();
        K.gecici();
      },
      up(vaz) {
        const t = tut;
        tut = null;
        if (t && (kay || t.yeni) && vaz !== true) bitti();
      },
      draw() {
        const g = S.g, c = S.c;
        for (let x = 50; x < 1e3; x += 50) for (let y = 30; y < OP_H; y += 50) S.circle(x, y, 2.5, c.line);
        S.line(850, OP_H - 24, 950, OP_H - 24, c.ink2, 4);
        S.line(850, OP_H - 32, 850, OP_H - 16, c.ink2, 4);
        S.line(950, OP_H - 32, 950, OP_H - 16, c.ink2, 4);
        S.text("10 cm", 900, OP_H - 40, { size: 18, align: "center", color: c.ink2, weight: 800 });
        const odak = [];
        P.forEach((p) => {
          if (!/^(inc|kal|cuk|tum)$/.test(p.t)) return;
          const e = R.E.find((q) => q.asil === p);
          if (!e) return;
          const L = p === sec ? p.v * 20 + 40 : p.v * 10 + 30, a = opDis(e, -L, 0), b = opDis(e, L, 0), ayna = p.t === "cuk" || p.t === "tum";
          S.line(a[0], a[1], b[0], b[1], c.line, 3, [10, 8]);
          (ayna ? [p.t === "cuk" ? 1 : -1] : [-1, 1]).forEach((k) => [1].concat(p === sec ? [2] : []).forEach((m) => {
            const q = opDis(e, k * m * p.v * 10, 0);
            odak.push([q[0], q[1], m === 2 ? ayna ? "M" : "2F" : "F"]);
          }));
        });
        const beyaz = {};
        R.Y.forEach((y) => {
          if (y.k.t === "bey") {
            const i = P.indexOf(y.k.asil);
            (beyaz[i] = beyaz[i] || []).push(y);
          }
        });
        if (S.vals.uz) R.Y.forEach((y) => {
          if (y.k.t !== "bey") uzanti(y);
        });
        R.Y.forEach((y, i) => {
          if (y.k.t === "bey") return;
          isin(y.yol, 0, y.renk, y.k.t === "laz" ? 6 : 4, y.k.t === "laz" ? 1 : 0.9);
          oklar(y.yol, y.k.t === "laz" || !R.Y[i - 1] || R.Y[i - 1].k !== y.k || !R.Y[i + 1] || R.Y[i + 1].k !== y.k, y.renk);
        });
        Object.values(beyaz).forEach((l) => {
          let o = 0;
          while (l.every((y) => y.yol[o + 1] && Math.hypot(y.yol[o + 1][0] - l[0].yol[o + 1][0], y.yol[o + 1][1] - l[0].yol[o + 1][1]) < 0.7)) o++;
          const ort = l[0].yol.slice(0, o + 1);
          isin(ort, 0, c.dark ? "#FFFFFF" : "#8B84A3", c.dark ? 9 : 12);
          if (!c.dark) isin(ort, 0, "#FFFFFF", 7);
          l.forEach((y) => isin(y.yol, o, y.renk, 5));
        });
        P.forEach((p) => ciz(p));
        if (golge) ciz(golge, true);
        odak.forEach(([x, y, ad]) => {
          S.circle(x, y, 7, c.brand, c.bg, 2);
          S.text(ad, x, y + 30, { size: 20, align: "center", base: "middle", weight: 900, color: c.brand, bg: c.bg });
        });
        R.Y.forEach((y) => {
          if (y.son && y.son.t === "per") {
            const h = y.H[y.H.length - 1];
            S.circle(h.x, h.y, 8, y.renk);
          }
        });
        if (S.vals.ac) {
          const L = R.E.filter((e) => e.t === "laz"), s = sec && sec.t === "laz" ? sec : L.length === 1 ? L[0].asil : null, y = s && R.Y.find((q) => q.k.asil === s);
          if (y) acilar(y);
        }
        if (sec) {
          const h = tutamac(sec);
          if (h) {
            S.line(sec.x, sec.y, h.x, h.y, c.brand, 3, [6, 7]);
            S.circle(h.x, h.y, 21, c.brand, c.bg, 5);
            g.save();
            g.translate(h.x, h.y);
            g.strokeStyle = c.dark ? "#17112B" : "#fff";
            g.lineWidth = 4;
            g.lineCap = "round";
            g.beginPath();
            g.arc(0, 0, 9, -0.6, 4.1);
            g.stroke();
            g.beginPath();
            g.moveTo(7.5, -11);
            g.lineTo(8, -4.5);
            g.lineTo(1.5, -4);
            g.stroke();
            g.restore();
          }
          g.save();
          g.globalAlpha = 0.9;
          S.circle(sec.x, sec.y, 7, c.brand, c.bg, 3);
          g.restore();
        }
        if (!P.length) S.text("Aşağıdan bir parça seç, masaya dokun", 500, OP_H / 2, { size: 26, align: "center", base: "middle", color: c.ink2 });
        okuma();
      },
      bitir() {
        clearTimeout(bek);
      }
    };
  }
});
