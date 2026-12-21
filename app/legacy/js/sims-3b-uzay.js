/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const piYaz = (x) => nf(x, 2) + "π ≈ " + nf(x * Math.PI, 1);
defSim({
  id: "cisimler",
  lead: 'Cismi döndür, ölçülerini değiştir, sonra "Aç" kaydırıcısıyla açınımına bak: yüzey alanı bu parçaların toplamıdır.',
  tries: ["Silindiri aç: dikdörtgenin eni neden 2πr?", "Aynı taban ve yükseklikte silindir ile koninin hacimlerini karşılaştır.", "Küpün bir ayrıtını 2 katına çıkar: hacim kaç katına çıktı?"],
  note: "Tabanı ve yüksekliği aynı olan <b>piramit ve koninin hacmi</b>, prizma ve silindirin hacminin <b>üçte biridir</b>. Ayrıtlar k katına çıkarsa alan k², hacim k³ katına çıkar.",
  view: { yaw: 0.65, pitch: 0.42, dist: 15, min: 6, max: 30 },
  init(S) {
    S.choice("c", "Cisim", [["prizma", "Dikdörtgenler prizması"], ["kup", "Küp"], ["piramit", "Kare piramit"], ["silindir", "Silindir"], ["koni", "Koni"], ["kure", "Küre"]], "prizma");
    const cm = (x) => nf(x, 1) + " cm", sl = { a: S.slider("a", "a ayrıtı", 1, 5, 0.5, 4, cm), b: S.slider("b", "b ayrıtı", 1, 5, 0.5, 3, cm), r: S.slider("r", "Yarıçap r", 1, 3, 0.5, 2, cm), h: S.slider("h", "Yükseklik h", 1, 6, 0.5, 4, cm) };
    const open = S.slider("t", "Aç (açınım)", 0, 100, 1, 0, (x) => "%" + nf(x, 0));
    const use = { prizma: "abh", kup: "a", piramit: "ah", silindir: "rh", koni: "rh", kure: "r" }, C1 = "#8C6CF0", C2 = "#F5B83D", C3 = "#4FC3AE", C4 = "#F28BB2", edge = S.c.dark ? "#E9E3FF" : "#3B2F63";
    const g = S.group(), P2 = Math.PI * 2;
    let bb;
    const face = (fn, col, nu, nv) => {
      for (let i = 0; i <= 12; i++) for (let j = 0; j <= 4; j++) fn(i / 12, j / 4).forEach((v, k) => {
        bb[k][0] = Math.min(bb[k][0], v);
        bb[k][1] = Math.max(bb[k][1], v);
      });
      return S.surf(fn, nu || 1, nv || 1, col, { op: 0.86 }, g);
    }, ln = (pts, loop) => {
      if (pts.length > 5) {
        S.tube(pts, 0.022, edge, { closed: !!loop, seg: pts.length * 2 }, g);
        return;
      }
      pts.forEach((p, i) => {
        const q = pts[i + 1] || (loop ? pts[0] : null);
        if (q) S.rod(p, q, 0.022, edge, null, g);
        S.ball(0.022, edge, p, null, g);
      });
    };
    const quad = (o, u, v, col) => {
      const p = (s, t) => [0, 1, 2].map((i) => o[i] + u[i] * s + v[i] * t);
      face(p, col);
      ln([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], true);
    };
    const disc = (cen, u, v, r, col) => {
      const p = (s, w) => [0, 1, 2].map((i) => cen[i] + r * s * (Math.cos(w * P2) * u[i] + Math.sin(w * P2) * v[i]));
      face(p, col, 1, 56);
      ln(Array.from({ length: 56 }, (_, i) => p(1, i / 56)), true);
    };
    const build = () => {
      S.clear(g);
      S.unlabel();
      bb = [0, 1, 2].map(() => [1e9, -1e9]);
      const k = S.vals.c, t = S.vals.t / 100, a = S.vals.a, b = k === "kup" || k === "piramit" ? a : S.vals.b, h = k === "kup" ? a : S.vals.h, r = S.vals.r;
      Object.keys(sl).forEach((x) => {
        sl[x].hidden = !use[k].includes(x);
      });
      open.querySelector(".sl-h span").textContent = k === "kure" ? "İkiye ayır" : "Aç (açınım)";
      let kv;
      if (k === "prizma" || k === "kup") {
        const q = t * Math.PI / 2, s = Math.sin(q), c = Math.cos(q), x = a / 2, z2 = b / 2, al = q - (1 - t) * Math.PI / 2;
        quad([-x, 0, -z2], [a, 0, 0], [0, 0, b], C1);
        quad([-x, 0, z2], [a, 0, 0], [0, c * h, s * h], C2);
        quad([-x, 0, -z2], [a, 0, 0], [0, c * h, -s * h], C2);
        quad([x, 0, -z2], [0, 0, b], [s * h, c * h, 0], C3);
        quad([-x, 0, -z2], [0, 0, b], [-s * h, c * h, 0], C3);
        quad([-x, c * h, -z2 - s * h], [a, 0, 0], [0, Math.cos(al) * b, -Math.sin(al) * b], C1);
        S.label("a = " + cm(a), [0, -0.15, z2 + (t ? 0 : 0.25)], "mini");
        if (t > 0.9) S.label("h = " + cm(h), [x + h / 2, 0, z2], "mini");
        if (k === "prizma") S.label("b = " + cm(b), [x + 0.25, -0.1, 0], "mini");
        if (t < 0.05) S.label((k === "kup" ? "a = " : "h = ") + cm(h), [x + 0.2, h / 2, z2 + 0.1], "mini");
        kv = k === "kup" ? [["Hacim = a³", nf(a * a * a, 2) + " cm³", "hl"], ["Yüzey alanı = 6a²", nf(6 * a * a, 2) + " cm²"], ["Cisim köşegeni = a√3", nf(a * Math.sqrt(3), 2) + " cm"], ["Yüz, ayrıt, köşe", "6, 12, 8"]] : [["Hacim = a·b·h", nf(a * b * h, 2) + " cm³", "hl"], ["Yüzey alanı = 2(ab + ah + bh)", nf(2 * (a * b + a * h + b * h), 2) + " cm²"], ["Cisim köşegeni = √(a²+b²+h²)", nf(Math.hypot(a, b, h), 2) + " cm"], ["Yüz, ayrıt, köşe", "6, 12, 8"]];
      } else if (k === "piramit") {
        const m = Math.hypot(h, a / 2), f = Math.atan2(h, -a / 2) * (1 - t), x = a / 2;
        quad([-x, 0, -x], [a, 0, 0], [0, 0, a], C1);
        [0, 1, 2, 3].forEach((i) => {
          const w = i * Math.PI / 2, cw = Math.cos(w), sw = Math.sin(w), p = (u, s) => {
            const X = (u * 2 - 1) * x * (1 - s), Y = m * s * Math.sin(f), Z = x + m * s * Math.cos(f);
            return [X * cw + Z * sw, Y, -X * sw + Z * cw];
          };
          face(p, i % 2 ? C3 : C2, 1, 1);
          ln([p(0, 0), p(1, 0), p(0.5, 1)], true);
        });
        if (t < 0.05) {
          S.line([[0, 0, 0], [0, h, 0]], "#E5484D", null, g);
          S.label("h = " + cm(h), [0, h * 0.45, 0], "mini");
        }
        S.label("a = " + cm(a), [0, -0.2, x + 0.1], "mini");
        kv = [["Hacim = a²·h / 3", nf(a * a * h / 3, 2) + " cm³", "hl"], ["Yan yüz yüksekliği = √(h² + a²/4)", nf(m, 2) + " cm"], ["Yüzey alanı = a² + 2·a·y", nf(a * a + 2 * a * m, 2) + " cm²"], ["Yüz, ayrıt, köşe", "5, 8, 5"]];
      } else if (k === "silindir") {
        const e = Math.max(1e-3, 1 - t), R = r / e, side = (u, v) => {
          const ps = (u * 2 - 1) * Math.PI * e;
          return [R * Math.sin(ps), v * h, R * Math.cos(ps) - R + r];
        };
        face(side, C2, 72, 1);
        ln(Array.from({ length: 73 }, (_, i) => side(i / 72, 0)));
        ln(Array.from({ length: 73 }, (_, i) => side(i / 72, 1)));
        [0, 1].forEach((u) => ln([side(u, 0), side(u, 1)]));
        const q = t * Math.PI / 2, d1 = [0, Math.sin(q), -Math.cos(q)], d2 = [0, -Math.sin(q), -Math.cos(q)];
        disc([0, h + d1[1] * r, r + d1[2] * r], [1, 0, 0], d1, r, C1);
        disc([0, d2[1] * r, r + d2[2] * r], [1, 0, 0], d2, r, C1);
        if (t < 0.05) {
          S.label("r = " + cm(r), [r / 2, h + 0.15, 0], "mini");
          S.label("h = " + cm(h), [r + 0.25, h / 2, 0], "mini");
        } else if (t > 0.9) S.label("2πr = " + cm(P2 * r), [0, h / 2, r + 0.1], "mor");
        kv = [["Hacim = π·r²·h", piYaz(r * r * h) + " cm³", "hl"], ["Yanal alan = 2πr·h", piYaz(2 * r * h) + " cm²"], ["Yüzey alanı = 2πr(h + r)", piYaz(2 * r * (h + r)) + " cm²"], ["Açınımı", "1 dikdörtgen, 2 daire"]];
      } else if (k === "koni") {
        const l = Math.hypot(r, h), b0 = Math.asin(r / l), R = r + (l - r) * t, be = Math.asin(Math.min(1, R / l)), ex = Math.PI * r / R, d = b0 - be, ax = [0, -Math.cos(d), Math.sin(d)], w = [0, Math.sin(d), Math.cos(d)];
        const side = (u, s) => {
          const f = (u * 2 - 1) * ex, cb = Math.cos(be) * l * s, sb = Math.sin(be) * l * s;
          return [sb * Math.sin(f), h + ax[1] * cb + w[1] * sb * Math.cos(f), ax[2] * cb + w[2] * sb * Math.cos(f)];
        };
        face(side, C2, 72, 1);
        ln(Array.from({ length: 73 }, (_, i) => side(i / 72, 1)));
        [0, 1].forEach((u) => ln([side(u, 0), side(u, 1)]));
        const q = t * (Math.PI / 2 + b0), dd = [0, -Math.sin(q), -Math.cos(q)];
        disc([0, dd[1] * r, r + dd[2] * r], [1, 0, 0], dd, r, C1);
        if (t < 0.05) {
          S.line([[0, 0, 0], [0, h, 0]], "#E5484D", null, g);
          S.label("h = " + cm(h), [0, h * 0.4, 0], "mini");
          S.label("ℓ = " + cm(l), [r * 0.62, h * 0.55, 0], "mini");
          S.label("r = " + cm(r), [r / 2, -0.15, 0], "mini");
        } else if (t > 0.9) S.label("Merkez açı: " + nf(360 * r / l, 0) + "°", side(0.5, 0.4), "mor");
        kv = [["Hacim = π·r²·h / 3", piYaz(r * r * h / 3) + " cm³", "hl"], ["Ana doğru ℓ = √(r² + h²)", nf(l, 2) + " cm"], ["Yüzey alanı = πr(ℓ + r)", piYaz(r * (l + r)) + " cm²"], ["Açınımı", "Daire dilimi (".concat(nf(360 * r / l, 0), "°) ve daire")]];
      } else {
        const gap = t * 1.4;
        [1, -1].forEach((q) => {
          face((u, v) => {
            const f = u * P2, w = v * Math.PI / 2;
            return [r * Math.cos(f) * Math.cos(w), q * (r * Math.sin(w) + gap) + r, r * Math.sin(f) * Math.cos(w)];
          }, q > 0 ? C2 : C4, 60, 24);
          disc([0, r + q * gap, 0], [1, 0, 0], [0, 0, 1], r, C1);
        });
        S.label("r = " + cm(r), [r / 2, r + gap + 0.12, 0], "mini");
        kv = [["Hacim = 4πr³ / 3", piYaz(4 * r * r * r / 3) + " cm³", "hl"], ["Yüzey alanı = 4πr²", piYaz(4 * r * r) + " cm²"], ["En büyük kesit = πr²", piYaz(r * r) + " cm²"], ["Açınımı", "Yoktur; küre düzleme açılamaz"]];
      }
      const flat = k === "silindir" || k === "koni", en = bb[0][1] - bb[0][0], boy = flat ? bb[1][1] - bb[1][0] : bb[2][1] - bb[2][0], z = k === "kure" ? 1 : lerp(1, Math.min(1.25, 9.6 / en, 7.6 / boy), t);
      S.root.scale.setScalar(z);
      S.root.position.set(...bb.map((q) => -(q[0] + q[1]) / 2 * z));
      S.kv(kv);
    };
    S.changed = (id) => {
      build();
      if (id !== "t" && id !== "c") return;
      const k = S.vals.c, t = S.vals.t / 100, v = S.view;
      if (k === "kure") return;
      if (t > 0) v.auto = false;
      v.yaw = lerp(0.65, 0, t);
      v.pitch = lerp(0.42, k === "silindir" || k === "koni" ? 0.05 : 1.3, t);
    };
    build();
    return { live: false };
  }
});
const EGIM = 23.44;
defSim({
  id: "mevsim",
  lead: "Dünya'yı yörüngesinde ilerlet. Eksen eğikliği yüzünden ışınların dik geldiği yer ve gündüz süresi değişir.",
  tries: ["21 Haziran'a git: Türkiye'de gündüz kaç saat? Güneş ışınları nereye dik geliyor?", '"Eksen eğik olmasaydı"yı aç: mevsimlere ve gündüz süresine ne oldu?', "21 Aralık'ta Kuzey Kutbu'nun karanlık kaldığını \"Yakından\" görünümünde bul."],
  note: "Mevsimlerin nedeni Güneş'e uzaklık değil, <b>eksen eğikliği ve yıllık harekettir</b>. 21 Haziran'da ışınlar <b>Yengeç Dönencesi</b>'ne, 21 Aralık'ta <b>Oğlak Dönencesi</b>'ne, 21 Mart ve 23 Eylül'de <b>Ekvator</b>'a dik gelir.",
  view: { yaw: 0, pitch: 0.55, dist: 19.5, min: 3.2, max: 30, lo: -0.6, hi: 1.45, auto: false },
  aspect: 0.74,
  init(S) {
    const T = S.T, D = 6;
    let spin = 0, tex = null;
    const gun = (n) => {
      const d = new Date(2027, 0, Math.round(n));
      return d.getDate() + " " + MONTHS[d.getMonth()];
    };
    S.slider("n", "Tarih", 1, 365, 1, 172, gun);
    const row = document.createElement("div");
    row.className = "sc";
    row.innerHTML = '<div class="chips">'.concat([[80, "21 Mart"], [172, "21 Haziran"], [266, "23 Eylül"], [355, "21 Aralık"]].map(([n, t]) => '<button type="button" class="fchip" data-n="'.concat(n, '">').concat(t, "</button>")).join(""), "</div>");
    $("#sim-ctl").appendChild(row);
    S.choice("bak", "Görünüm", [["yor", "Yörünge"], ["yakin", "Yakından"]], "yor");
    S.slider("enl", "Gündüz süresi hesaplanan enlem", -90, 90, 1, 39, (x) => x === 0 ? "Ekvator" : Math.abs(x) + "° " + (x > 0 ? "Kuzey" : "Güney") + (x === 39 ? " (Türkiye)" : ""));
    S.toggle("dik", "Eksen eğik olmasaydı", false);
    S.lights(0.55, 0);
    const sun = S.ball(0.95, "#FFC93C", [0, 0, 0], { glow: 1 });
    S.ball(1.25, "#FFD66B", [0, 0, 0], { op: 0.22, glow: 1 });
    const lamp = new T.PointLight(16774364, 5.2, 0, 0);
    S.root.add(lamp);
    S.line(Array.from({ length: 120 }, (_, i) => [Math.cos(i / 60 * Math.PI) * D, 0, Math.sin(i / 60 * Math.PI) * D]), S.c.dark ? "#8F82C9" : "#A99BDD", { loop: true });
    const where = (n) => {
      const a = 2 * Math.PI * (n - 80) / 365 + Math.PI / 2;
      return [D * Math.cos(a), 0, -D * Math.sin(a)];
    };
    const marks = [[80, "21 Mart"], [172, "21 Haziran"], [266, "23 Eylül"], [355, "21 Aralık"]].map(([n, t]) => {
      const p = where(n);
      S.ball(0.09, "#8C6CF0", p);
      return [n, S.label(t, [p[0] * 1.02, n === 80 ? 1.5 : -1.45, p[2] * 1.02], "mini")];
    });
    const sl = S.label("Güneş", [0, -1.55, 0], "mini");
    const tilt = S.group(), ball = S.group(tilt), RE = 0.95;
    const earth = S.mesh(new T.SphereGeometry(RE, 56, 40), new T.MeshStandardMaterial({ color: "#4C8FDD", roughness: 0.85 }), null, ball);
    new T.TextureLoader().load("img/dunya.webp", (t) => {
      t.colorSpace = T.SRGBColorSpace;
      tex = t;
      earth.material.map = t;
      earth.material.color.set("#fff");
      earth.material.needsUpdate = true;
      S.dirty = true;
    });
    S.rod([0, -RE * 1.5, 0], [0, RE * 1.5, 0], 0.022, "#E5484D", { glow: 0.5 }, tilt);
    const enlem = (f, c) => {
      const r = RE * 1.006 * Math.cos(f * Math.PI / 180), y = RE * 1.006 * Math.sin(f * Math.PI / 180);
      return S.line(Array.from({ length: 72 }, (_, i) => [Math.cos(i / 36 * Math.PI) * r, y, Math.sin(i / 36 * Math.PI) * r]), c, { loop: true }, tilt);
    };
    enlem(0, "#FFFFFF");
    enlem(EGIM, "#FFD166");
    enlem(-EGIM, "#FFD166");
    enlem(90 - EGIM, "#BFE3FF");
    enlem(EGIM - 90, "#BFE3FF");
    let mine = null;
    const pin = S.group(ball), beam = S.arrow([0, 0, 0], [1, 0, 0], 1.5, 0.035, "#FFB703", { glow: 0.7 }), bl = S.label("Dik gelen ışın", [0, 0, 0], "mini");
    const gunduz = (f, d) => {
      const x = -Math.tan(f * Math.PI / 180) * Math.tan(d * Math.PI / 180);
      return Math.abs(f) >= 89.9 ? f * d > 0 ? 24 : Math.abs(d) < 0.3 ? 12 : 0 : x <= -1 ? 24 : x >= 1 ? 0 : Math.acos(x) * 24 / Math.PI;
    };
    const sa = (h) => {
      const m = Math.round(h * 60);
      return Math.floor(m / 60) + " sa" + (m % 60 ? " " + m % 60 + " dk" : "");
    };
    const pose = () => {
      const n = S.vals.n, p = where(n), e = S.vals.dik ? 0 : EGIM, near = S.vals.bak === "yakin", dec = Math.asin(Math.sin(e * Math.PI / 180) * -p[0] / D) * 180 / Math.PI, f = S.vals.enl;
      tilt.position.set(...p);
      tilt.rotation.z = -e * Math.PI / 180;
      if (mine) {
        mine.geometry.dispose();
        tilt.remove(mine);
      }
      mine = enlem(clamp(f, -89, 89), "#FF5C8A");
      S.clear(pin);
      const la = 39 * Math.PI / 180, lo = 35 * Math.PI / 180;
      S.ball(0.045, "#FF2E63", [Math.cos(la) * Math.cos(lo) * RE * 1.01, Math.sin(la) * RE * 1.01, -Math.cos(la) * Math.sin(lo) * RE * 1.01], { glow: 0.8 }, pin);
      const u = p.map((v2) => -v2 / D), st = p.map((v2, i) => v2 + u[i] * (RE + 1.55));
      beam.position.set(...st);
      beam.quaternion.setFromUnitVectors(S.V(0, 1, 0), S.V(-u[0], -u[1], -u[2]));
      beam.visible = near;
      bl.on = near;
      bl.pos = [st[0], st[1] + 0.25, st[2]];
      marks.forEach((m) => {
        m[1].on = !near;
      });
      sl.on = !near;
      const v = S.view;
      [v.tx, v.ty, v.tz] = near ? p : [0, 0, 0];
      const dy = gunduz(f, dec), north = f >= 0, ek = n >= 80 && n < 172 ? ["İlkbahar", "Sonbahar"] : n >= 172 && n < 266 ? ["Yaz", "Kış"] : n >= 266 && n < 355 ? ["Sonbahar", "İlkbahar"] : ["Kış", "Yaz"];
      S.kv([[gun(n), S.vals.dik ? "Eksen dik: mevsim oluşmaz" : "Kuzey Yarım Küre: ".concat(ek[0], ", Güney: ").concat(ek[1]), "hl wide"], ["Işınların dik geldiği enlem", Math.abs(dec) < 0.35 ? "Ekvator (0°)" : nf(Math.abs(dec), 1) + "° " + (dec > 0 ? "Kuzey" : "Güney")], ["".concat(f === 39 ? "Türkiye'de" : f === 0 ? "Ekvator'da" : Math.abs(f) + "° " + (north ? "K" : "G") + " enleminde", " gündüz"), sa(dy)], ["Gece", sa(24 - dy)]]);
    };
    row.addEventListener("click", (e) => {
      const b = e.target.closest("[data-n]");
      if (b) {
        S.set_n(Number(b.dataset.n));
        pose();
        S.dirty = true;
      }
    });
    S.changed = (id) => {
      if (id === "bak") {
        const near = S.vals.bak === "yakin", p = where(S.vals.n);
        S.look(near ? { dist: 6, pitch: 0.12, yaw: Math.atan2(p[0], p[2]) + Math.PI / 2 } : { dist: 19.5, pitch: 0.55, yaw: 0 });
      }
      if (id === "n" && S.vals.bak === "yakin") {
        const p = where(S.vals.n);
        S.view.yaw = Math.atan2(p[0], p[2]) + Math.PI / 2;
      }
      pose();
    };
    pose();
    return { draw(dt) {
      spin += dt * 0.7;
      ball.rotation.y = spin;
    } };
  }
});
const YER = /* @__PURE__ */ (() => {
  const e = (x, z, a, b, sx, sz, h) => h * Math.exp(-((x - a) * (x - a) / sx + (z - b) * (z - b) / sz));
  const bump = (x, z) => 18 * Math.sin(x * 2.3 + 0.7) * Math.cos(z * 2.1 - 0.4);
  return {
    tepe: ["Tepe", (x, z) => {
      const s = x > -0.7 ? 5.2 : 0.75;
      return 60 + 760 * Math.exp(-((x + 0.7) * (x + 0.7) / s + z * z / 2.6)) + bump(x, z);
    }, "İç içe kapalı eğriler; ortadaki en yüksek yer. Eğrilerin sık olduğu batı yamacı dik, seyrek olduğu doğu yamacı az eğimlidir.", [["Tepe", -0.7, 0], ["Dik yamaç", -1.75, 0.25], ["Az eğimli yamaç", 1.7, 0.3]]],
    boyun: ["Boyun", (x, z) => 70 + e(x, z, -1.45, 0.1, 1.15, 1.6, 720) + e(x, z, 1.5, -0.1, 1, 1.5, 560) + bump(x, z), "İki tepe arasındaki alçak geçit. Ulaşım yolları çoğunlukla boyunlardan geçirilir.", [["Tepe", -1.45, 0.1], ["Boyun", 0.12, 0], ["Tepe", 1.5, -0.1]]],
    vadi: ["Vadi ve sırt", (x, z) => {
      const up = (3 - z) / 6;
      return 90 + 700 * up * (0.42 + 0.58 * Math.pow(Math.abs(Math.sin((x + 0.12 * Math.sin(z * 2)) * 1.05)), 1.25)) + 6 * Math.sin(x * 3);
    }, 'Vadide eğrilerin "V"si yükseğe (akarsuyun kaynağına), sırtta alçağa bakar. Akarsu vadi tabanından akar.', [["Vadi", 0, 0.3], ["Sırt", 1.5, 0.3], ["Sırt", -1.5, 0.3]]],
    cukur: ["Kapalı çukur", (x, z) => 560 - e(x, z, 0.1, 0, 1.5, 1.2, 420) + 26 * x + bump(x, z), "Çevresinden alçak yer (krater, dolin, polye). Eğriler içe doğru alçalır; yönü ok ile gösterilir.", [["Çukur", 0.1, 0]]]
  };
})();
defSim({
  id: "izohips",
  lead: 'Aynı yükseklikteki noktaları birleştiren eğrilere izohips denir. Araziyi döndür, sonra "Haritaya bak" ile tam üstten gör. Bir yere dokun, yükseltisini oku.',
  tries: ["Tepede eğrilerin sıklaştığı yamacı bul, sonra 3B görünümde ne kadar dik olduğuna bak.", 'Vadide "V" harfinin ucu nereye bakıyor? Sırttakiyle karşılaştır.', "Deniz seviyesini yükselt: hangi izohips kıyı çizgisi oldu?"],
  note: "Eğriler <b>sıklaşırsa eğim artar</b>, seyrekleşirse azalır. İki eğri birbirini kesmez; komşu eğriler arasındaki yükselti farkı (izohips aralığı) haritanın her yerinde aynıdır. En yüksek yer, en içteki kapalı eğrinin içindedir.",
  view: { yaw: 0.5, pitch: 0.72, dist: 10.6, min: 4, max: 18, lo: 0.08, hi: 1.5707, auto: false },
  init(S) {
    const T = S.T, HALF = 3, N = 120, UP = 28e-4;
    let spot = null, go = null, top = 0, low = 0, cv = document.createElement("canvas");
    S.choice("s", "Yer şekli", Object.keys(YER).map((k) => [k, YER[k][0]]), "tepe");
    S.slider("ara", "İzohips aralığı", 50, 200, 50, 100, (x) => x + " m");
    S.slider("su", "Deniz seviyesi", 0, 600, 10, 0, (x) => x + " m");
    const btn = S.button("Haritaya bak", () => {
      const map = S.view.pitch < 1.4;
      go = map ? [1.5707, 0, 10.6] : [0.72, 0.5, 10.6];
      btn.textContent = map ? "3B görünüme dön" : "Haritaya bak";
      S.view.auto = false;
      S.dirty = true;
    }, true);
    const g = S.group(), H = (x, z) => Math.max(0, YER[S.vals.s][1](x, z));
    const TON = [[0, 126, 190, 120], [200, 178, 214, 132], [400, 240, 222, 140], [600, 224, 170, 96], [800, 186, 116, 70], [1e3, 160, 96, 66]];
    const tone = (h) => {
      let i = 0;
      while (i < TON.length - 2 && h > TON[i + 1][0]) i++;
      const a = TON[i], b = TON[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
      return [1, 2, 3].map((k) => Math.round(lerp(a[k], b[k], t)));
    };
    const paint = () => {
      const P = 768, M = 128, c = cv.getContext("2d"), st = S.vals.ara, X = (x) => (x + HALF) / (2 * HALF) * P, h = [];
      cv.width = cv.height = P;
      for (let j = 0; j <= M; j++) {
        h.push([]);
        for (let i = 0; i <= M; i++) h[j].push(H(i / M * 6 - 3, j / M * 6 - 3));
      }
      const q = document.createElement("canvas");
      q.width = q.height = M;
      const qc = q.getContext("2d"), im = qc.createImageData(M, M);
      for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
        const t = tone((Math.floor(h[j][i] / st) + 0.5) * st), o = (j * M + i) * 4;
        im.data[o] = t[0];
        im.data[o + 1] = t[1];
        im.data[o + 2] = t[2];
        im.data[o + 3] = 255;
      }
      qc.putImageData(im, 0, 0);
      c.imageSmoothingEnabled = true;
      c.drawImage(q, 0, 0, P, P);
      const s = P / M;
      c.strokeStyle = "#5B3216";
      c.lineCap = "round";
      for (let L = st; L < 1e3; L += st) {
        c.lineWidth = L % (st * 5) === 0 ? 4.6 : 2.8;
        c.beginPath();
        for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
          const v = [h[j][i], h[j][i + 1], h[j + 1][i + 1], h[j + 1][i]], pt = [];
          const ed = [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]];
          for (let k = 0; k < 4; k++) {
            const a = v[k], b = v[(k + 1) % 4];
            if (a < L !== b < L) {
              const t = (L - a) / (b - a), d = ed[k];
              pt.push([(i + d[0] + (d[2] - d[0]) * t) * s, (j + d[1] + (d[3] - d[1]) * t) * s]);
            }
          }
          for (let k = 0; k + 1 < pt.length; k += 2) {
            c.moveTo(pt[k][0], pt[k][1]);
            c.lineTo(pt[k + 1][0], pt[k + 1][1]);
          }
        }
        c.stroke();
        for (let t = 0.25; t < 3.6; t += 0.02) {
          const ax = 0.1 + t * 0.55, az = t * 0.78, a = H(ax, az), b = H(ax + 0.011, az + 0.0156);
          if (ax < 2.8 && az < 2.8 && a < L !== b < L) {
            c.font = "800 21px Nunito, system-ui, sans-serif";
            c.textAlign = "center";
            c.textBaseline = "middle";
            const w = c.measureText(L).width + 8, tn = tone(L);
            c.fillStyle = "rgb(" + tn + ")";
            c.fillRect(X(ax) - w / 2, X(az) - 12, w, 24);
            c.fillStyle = "#4A2710";
            c.fillText(L, X(ax), X(az));
            break;
          }
        }
      }
      if (S.vals.s === "cukur") {
        c.strokeStyle = c.fillStyle = "#4A2710";
        c.lineWidth = 3.4;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach((d) => {
          const a = [X(0.1 + d[0] * 1.02), X(d[1] * 0.92)], b = [X(0.1 + d[0] * 0.55), X(d[1] * 0.5)], n = Math.atan2(b[1] - a[1], b[0] - a[0]);
          c.beginPath();
          c.moveTo(...a);
          c.lineTo(...b);
          c.stroke();
          c.beginPath();
          c.moveTo(...b);
          c.lineTo(b[0] - Math.cos(n - 0.5) * 15, b[1] - Math.sin(n - 0.5) * 15);
          c.lineTo(b[0] - Math.cos(n + 0.5) * 15, b[1] - Math.sin(n + 0.5) * 15);
          c.fill();
        });
      }
      if (S.vals.s === "vadi") {
        c.strokeStyle = "#2F7FE0";
        c.lineWidth = 6;
        c.beginPath();
        for (let z = -2.6; z <= 3; z += 0.1) c.lineTo(X(-0.12 * Math.sin(z * 2)), X(z));
        c.stroke();
      }
    };
    const build = () => {
      S.clear(g);
      S.unlabel();
      spot = null;
      paint();
      const pos = [], uv = [], idx = [], n = N + 1;
      top = 0;
      low = 1e9;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        const x = i / N * 6 - 3, z = j / N * 6 - 3, h = H(x, z);
        top = Math.max(top, h);
        low = Math.min(low, h);
        pos.push(x, h * UP, z);
        uv.push(i / N, 1 - j / N);
      }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const a = j * n + i;
        idx.push(a, a + n, a + 1, a + n, a + n + 1, a + 1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const tex = new T.CanvasTexture(cv);
      tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = 8;
      const land = S.mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.95 }), null, g);
      land.userData.id = "yer";
      S.pick.length = 0;
      S.pick.push(land);
      const side = (f) => {
        const p = [], ix = [];
        for (let i = 0; i <= N; i++) {
          const [x, z] = f(i / N * 6 - 3);
          p.push(x, H(x, z) * UP, z, x, -0.25, z);
          if (i < N) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
        }
        const s = new T.BufferGeometry();
        s.setAttribute("position", new T.Float32BufferAttribute(p, 3));
        s.setIndex(ix);
        s.computeVertexNormals();
        S.mesh(s, "#B08968", { two: true, rough: 1 }, g);
      };
      side((t) => [t, 3]);
      side((t) => [t, -3]);
      side((t) => [3, t]);
      side((t) => [-3, t]);
      if (S.vals.su > 0) {
        const w = S.mesh(new T.BoxGeometry(6, 0.02, 6), "#2F7FE0", { op: 0.62, rough: 0.2 }, g);
        w.position.y = S.vals.su * UP;
      }
      YER[S.vals.s][3].forEach(([t, x, z]) => S.label(t, [x, H(x, z) * UP + 0.42 - 0.75, z], "mini"));
      g.position.y = -0.75;
      info();
    };
    const info = () => {
      const y = YER[S.vals.s], st = S.vals.ara;
      S.kv([[y[0], y[2], "hl wide"], ["En yüksek yer", nf(top, 0) + " m"], ["İzohips aralığı", st + " m"], spot != null ? ["Dokunduğun yer", "≈ " + nf(spot, 0) + " m, " + nf(Math.floor(spot / st) * st, 0) + "–" + nf((Math.floor(spot / st) + 1) * st, 0) + " m arası"] : ["Yükselti", "Araziye dokun, oku"]]);
    };
    let pin = null;
    S.changed = build;
    build();
    return {
      live: () => !!go,
      draw(dt) {
        if (!go) return;
        const v = S.view, k = 1 - Math.exp(-dt * 6);
        v.pitch += (go[0] - v.pitch) * k;
        v.yaw += (go[1] - v.yaw) * k;
        v.dist += (go[2] - v.dist) * k;
        if (Math.abs(go[0] - v.pitch) + Math.abs(go[1] - v.yaw) < 4e-3) {
          v.pitch = go[0];
          v.yaw = go[1];
          go = null;
        }
      },
      tap(id, hit) {
        if (!id || !hit) return;
        const p = S.root.worldToLocal(hit.point.clone());
        spot = H(p.x, p.z);
        if (pin) pin.remove();
        pin = S.label("● " + nf(spot, 0) + " m", [p.x, spot * UP - 0.75, p.z], "mor");
        pin.first = true;
        info();
      }
    };
  }
});
defSim({
  id: "manyetik",
  lead: "Akımın yönünü ve büyüklüğünü değiştir; çevresinde oluşan manyetik alan çizgilerinin yönüne bak.",
  tries: ["Düz telde akımı ters çevir: alan çizgilerinin yönü ne oldu?", "Düz telde uzaklığı 2 katına çıkar: alan nasıl değişti?", "Bobinin sarım sayısını artır: hangi ucu N kutbu, sağ elinle bul."],
  note: "Sağ el kuralı: düz telde başparmak <b>akımı</b>, kıvrılan parmaklar <b>alanı</b> gösterir. Halka ve bobinde parmaklar <b>akımı</b>, başparmak <b>içteki alanı (N kutbunu)</b> gösterir.",
  view: { yaw: 0.55, pitch: 0.38, dist: 13, min: 5, max: 24 },
  init(S) {
    const T = S.T;
    let flow = [], path = null, len = 1, ph = 0;
    const memo = {};
    const lines = (R, turns, H, starts) => {
      const k = [R, turns].join();
      if (memo[k]) return memo[k];
      const src = [], M = 26;
      for (let t = 0; t < turns; t++) for (let n = 0; n < M; n++) {
        const a = (n + 0.5) / M * Math.PI * 2, d = Math.PI * 2 * R / M;
        src.push([Math.cos(a) * R, turns > 1 ? (t / (turns - 1) - 0.5) * H : 0, -Math.sin(a) * R, -Math.sin(a) * d, -Math.cos(a) * d]);
      }
      const B = (r, y) => {
        let x = 0, z = 0;
        for (const s of src) {
          const a = r - s[0], b = y - s[1], c = -s[2], q = Math.pow(a * a + b * b + c * c + 4e-3, -1.5);
          x += -s[4] * b * q;
          z += (s[4] * a - s[3] * c) * q;
        }
        const l = Math.hypot(x, z) || 1;
        return [x / l, z / l];
      };
      return memo[k] = starts.map((f) => {
        const r0 = R * f, up = [[r0, 0]], st = 0.08;
        let r = r0, y = 0, closed = false;
        for (let n = 1; n < 260; n++) {
          const a = B(r, y), b = B(r + a[0] * st / 2, y + a[1] * st / 2);
          r += b[0] * st;
          y += b[1] * st;
          if (n > 8 && y <= 0) {
            up.push([r, 0]);
            closed = true;
            break;
          }
          if (Math.hypot(r, y) > 5) break;
          if (n % 3 === 0) up.push([r, y]);
        }
        const down = up.slice(1, closed ? -1 : void 0).map((p) => [p[0], -p[1]]).reverse();
        return closed ? [up.concat(down), true] : [down.concat(up), false];
      });
    };
    S.choice("tel", "Akım taşıyan tel", [["duz", "Düz tel"], ["halka", "Halka"], ["bobin", "Bobin"]], "duz");
    S.slider("i", "Akım", -10, 10, 1, 5, (x) => x === 0 ? "0 A" : Math.abs(x) + " A, " + (x > 0 ? "ileri" : "ters"));
    const sd = S.slider("d", "Uzaklık / yarıçap", 1, 10, 1, 4, (x) => x + " cm"), sn = S.slider("sar", "Sarım sayısı", 50, 500, 50, 200, (x) => nf(x, 0));
    const g = S.group(), CU = "#D98A4E", BL = "#3B82F6";
    const build = () => {
      S.clear(g);
      S.unlabel();
      flow = [];
      const k = S.vals.tel, i = S.vals.i, sg = Math.sign(i), d = S.vals.d;
      sd.hidden = k === "bobin";
      sn.hidden = k !== "bobin";
      sd.querySelector(".sl-h span").textContent = k === "halka" ? "Halkanın yarıçapı" : "Tele uzaklık";
      let pts;
      if (k === "duz") pts = [[0, -3.6, 0], [0, -1.2, 0], [0, 1.2, 0], [0, 3.6, 0]];
      if (k === "halka") {
        const R = 0.9 + d * 0.14;
        pts = Array.from({ length: 49 }, (_, n) => [Math.cos(n / 24 * Math.PI) * R, 0, -Math.sin(n / 24 * Math.PI) * R]);
      }
      if (k === "bobin") {
        const tr = 9, m = tr * 26;
        pts = Array.from({ length: m + 1 }, (_, n) => {
          const a = n / 26 * Math.PI * 2;
          return [Math.cos(a) * 1.05, (n / m - 0.5) * 4, -Math.sin(a) * 1.05];
        });
      }
      path = new T.CatmullRomCurve3(pts.map((p) => S.V(...p)));
      len = path.getLength();
      S.mesh(new T.TubeGeometry(path, k === "bobin" ? 460 : 120, k === "duz" ? 0.13 : 0.085, 12), CU, null, g);
      const cnt = Math.round(len / 0.62);
      for (let n = 0; n < cnt; n++) flow.push(S.ball(k === "duz" ? 0.17 : 0.125, "#F5C02C", null, { glow: 0.6 }, g));
      flow.forEach((m) => {
        m.visible = !!sg;
      });
      const op = 0.35 + Math.abs(i) / 10 * 0.6, field = (p, loop, every, off) => {
        if (!sg) return;
        const c = new T.CatmullRomCurve3(p.map((q) => S.V(...q)), loop), L = c.getLength();
        if (L < 0.4) return;
        S.mesh(new T.TubeGeometry(c, Math.min(200, Math.round(L * 14)), 0.022, 6, loop), BL, { op }, g);
        const m = Math.max(1, Math.round(L / every));
        for (let n = 0; n < m; n++) {
          const u = ((n + 0.5) / m + (off || 0)) % 1, q = c.getPointAt(u), t = c.getTangentAt(u).multiplyScalar(sg), h = S.mesh(S.geo.cone, BL, null, g);
          h.scale.set(0.085, 0.27, 0.085);
          h.position.copy(q);
          h.quaternion.setFromUnitVectors(S.V(0, 1, 0), t);
        }
      };
      if (k === "duz") {
        [-1.9, 0, 1.9].forEach((y, a) => [0.75, 1.35, 2.05].forEach((r, b) => field(Array.from({ length: 40 }, (_, n) => [Math.cos(n / 20 * Math.PI) * r, y, -Math.sin(n / 20 * Math.PI) * r]), true, 2.3, a * 0.11 + b * 0.07)));
        const x = 0.5 + d * 0.22;
        if (sg) {
          S.ball(0.1, "#FF2E63", [x, 0, 0], { glow: 0.6 }, g);
          S.arrow([x, 0, 0], [0, 0, -sg], 0.5 + 1.6 * Math.min(1, Math.abs(i) / d / 3), 0.05, "#FF2E63", { glow: 0.3 }, g);
          S.label("B", [x + 0.25, 0.3, -sg * 0.5], "mini");
        }
        const B = 2 * Math.abs(i) / (d / 100);
        S.label("i", [0.35, 3.4 * (sg || 1), 0], "mini");
        S.kv([["B = K·2i / d", nf(B / 100, 2) + "·10⁻⁵ T", "hl"], ["Akım yönü", sg > 0 ? "Yukarı" : sg < 0 ? "Aşağı" : "Akım yok"], ["Alanın yönü (üstten)", sg > 0 ? "Saat yönünün tersi" : sg < 0 ? "Saat yönü" : "–"], ["Uzaklık artarsa", "Alan ters orantılı azalır"]]);
      } else {
        const hal = k === "halka", R = hal ? 0.9 + d * 0.14 : 1.05, dirs = hal ? 6 : 5;
        field([[0, hal ? -3 : -3.7, 0], [0, 0, 0], [0, hal ? 3 : 3.7, 0]], false, 2.2);
        lines(R, hal ? 1 : 22, 4, hal ? [0.4, 0.62, 0.8] : [0.5, 0.86]).forEach(([p, closed], a) => {
          for (let n = 0; n < dirs; n++) {
            const w = (n + a % 2 / 2) / dirs * Math.PI * 2;
            field(p.map((q) => [Math.cos(w) * q[0], q[1], Math.sin(w) * q[0]]), closed, 2.6, n * 0.13);
          }
        });
        const yN = k === "halka" ? 1.5 : 2.75;
        if (sg) {
          S.label("N", [0, sg * yN, 0], "kutup n");
          S.label("S", [0, -sg * yN, 0], "kutup s");
        }
        if (k === "halka") S.kv([["Merkezde B = K·2πi / r", nf(2 * Math.PI * Math.abs(i) / (d / 100) / 100, 2) + "·10⁻⁵ T", "hl"], ["Akım (üstten)", sg > 0 ? "Saat yönünün tersi" : sg < 0 ? "Saat yönü" : "Akım yok"], ["Merkezdeki alan", sg > 0 ? "Yukarı" : sg < 0 ? "Aşağı" : "–"], ["Yarıçap artarsa", "Merkezdeki alan azalır"]]);
        else S.kv([["İçinde B = K·4πNi / L", nf(4 * Math.PI * S.vals.sar * Math.abs(i) / 0.2 / 1e4, 2) + "·10⁻³ T", "hl"], ["Bobin", "".concat(nf(S.vals.sar, 0), " sarım, 20 cm")], ["N kutbu", sg > 0 ? "Üst uç" : sg < 0 ? "Alt uç" : "Akım yok"], ["İçindeki alan", "Düzgün; mıknatıs gibi davranır"]]);
      }
      move(0);
    };
    const move = (dt) => {
      if (!flow.length) return;
      ph = (ph + dt * S.vals.i * 0.12 / len * 2 + 1) % 1;
      flow.forEach((m, n) => m.position.copy(path.getPointAt((n / flow.length + ph) % 1)));
    };
    S.changed = build;
    build();
    return { live: () => S.vals.i !== 0, draw: move };
  }
});
