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
defSim({
  id: "devre",
  aspect: 0.64,
  lead: "İki lambayı seri ya da paralel bağla. Dirençleri ve pili değiştir; akımı, gerilimi ve parlaklığı karşılaştır.",
  tries: ["Seri bağlı 4 Ω ve 8 Ω: hangisi daha parlak? Aynısını paralel bağla, ne değişti?", "Seri devrede 2. lambayı sök: 1. lamba yanar mı? Paralelde yanar mı?", "İki direnci eşitle ve seriden paralele geç: ana kol akımı kaç katına çıktı?"],
  note: "Seri bağlamada <b>akım</b>, paralel bağlamada <b>gerilim</b> aynıdır. Lambanın parlaklığı güçle artar: <b>P = V·i = i²·R = V²/R</b>. Elektronlar akıma <b>ters</b> yönde hareket eder.",
  init(S) {
    S.choice("b", "Bağlantı", [["seri", "Seri"], ["par", "Paralel"]], "seri");
    S.slider("V", "Pilin gerilimi", 1.5, 24, 1.5, 12, (x) => nf(x, 1) + " V");
    S.slider("r1", "1. lambanın direnci", 1, 20, 1, 4, (x) => x + " Ω");
    S.slider("r2", "2. lambanın direnci", 1, 20, 1, 8, (x) => x + " Ω");
    S.toggle("k", "Anahtar kapalı (devre tamam)", true);
    S.toggle("sok", "2. lambayı sök", false);
    const ph = {}, T = 120, B = 540, L = 130, R = 870;
    const solve = () => {
      const { b, V, r1, r2, k, sok } = S.vals, on = k, two = !sok;
      let i1 = 0, i2 = 0, req = null;
      if (b === "seri") {
        req = two ? r1 + r2 : null;
        if (on && two) i1 = i2 = V / (r1 + r2);
      } else {
        req = two ? r1 * r2 / (r1 + r2) : r1;
        if (on) {
          i1 = V / r1;
          if (two) i2 = V / r2;
        }
      }
      return { i1, i2, it: b === "seri" ? i1 : i1 + i2, req, v1: i1 * r1, v2: i2 * r2, p1: i1 * i1 * r1, p2: i2 * i2 * r2 };
    };
    const wire = (id, pts, i, dt) => {
      const g = S.g, c = S.c;
      g.strokeStyle = c.ink2;
      g.lineWidth = 7;
      g.lineJoin = "round";
      g.beginPath();
      pts.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
      g.stroke();
      if (!i) return;
      ph[id] = ((ph[id] || 0) - dt * clamp(i * 55, 14, 420) / 62) % 1;
      if (ph[id] < 0) ph[id] += 1;
      let left = ph[id] * 62;
      for (let n = 1; n < pts.length; n++) {
        const a = pts[n - 1], b = pts[n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        while (left < l) {
          S.circle(lerp(a[0], b[0], left / l), lerp(a[1], b[1], left / l), 7.5, "#3B82F6");
          left += 62;
        }
        left -= l;
      }
    };
    const lamp = (x, y, p, no, r, gone) => {
      const g = S.g, c = S.c, q = clamp(Math.sqrt(p) / 6, 0, 1);
      if (gone) {
        g.save();
        g.setLineDash([10, 9]);
        S.circle(x, y, 44, c.bg, c.line, 4);
        g.restore();
        S.text("sökük", x, y, { size: 21, align: "center", base: "middle", color: c.ink2 });
        return;
      }
      if (q > 0.02) {
        const gr = g.createRadialGradient(x, y, 20, x, y, 60 + 120 * q);
        gr.addColorStop(0, "rgba(255,205,60,".concat(0.25 + 0.6 * q, ")"));
        gr.addColorStop(1, "rgba(255,205,60,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, 60 + 120 * q, 0, 7);
        g.fill();
      }
      S.circle(x, y, 44, q > 0.02 ? "rgb(255,".concat(Math.round(245 - 25 * q), ",").concat(Math.round(225 - 150 * q), ")") : c.bg2, c.ink, 5);
      g.strokeStyle = q > 0.02 ? "#B45309" : c.ink2;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x - 28, y - 28);
      g.lineTo(x + 28, y + 28);
      g.moveTo(x + 28, y - 28);
      g.lineTo(x - 28, y + 28);
      g.stroke();
      S.text(no + ". lamba", x, y - 62, { size: 24, align: "center", weight: 800, bg: c.bg });
      S.text(r + " Ω", x, y + 84, { size: 24, align: "center", color: c.ink2, weight: 800, bg: c.bg });
    };
    return {
      draw(dt) {
        const g = S.g, c = S.c, q = solve(), v = S.vals, ser = v.b === "seri";
        if (ser) {
          wire("a", [[L, 300], [L, T], [R, T], [R, B], [560, B]], q.it, dt);
          wire("b", [[440, B], [L, B], [L, 360]], q.it, dt);
          lamp(370, T, q.p1, 1, v.r1);
          lamp(660, T, q.p2, 2, v.r2, v.sok);
        } else {
          wire("a", [[L, 300], [L, T], [520, T]], q.it, dt);
          wire("b", [[520, T], [520, B]], q.i1, dt);
          wire("c", [[520, T], [R - 40, T], [R - 40, B], [520, B]], q.i2, dt);
          wire("d", [[520, B], [390, B]], q.it, dt);
          wire("e", [[270, B], [L, B], [L, 360]], q.it, dt);
          [[520, T], [520, B]].forEach((p) => S.circle(p[0], p[1], 10, c.ink));
          lamp(520, 330, q.p1, 1, v.r1);
          lamp(R - 40, 330, q.p2, 2, v.r2, v.sok);
        }
        g.fillStyle = c.bg;
        g.fillRect(L - 50, 296, 100, 68);
        S.line(L - 44, 306, L + 44, 306, c.danger, 9);
        S.line(L - 22, 352, L + 22, 352, c.ink, 13);
        S.line(L, 296, L, 306, c.ink2, 7);
        S.line(L, 352, L, 364, c.ink2, 7);
        S.text("+", L - 62, 306, { size: 30, color: c.danger, base: "middle", align: "center", weight: 900 });
        S.text(nf(v.V, 1) + " V", L + 58, 330, { size: 28, weight: 900, base: "middle" });
        const k0 = ser ? 440 : 270, k1 = ser ? 560 : 390;
        g.fillStyle = c.bg;
        g.fillRect(k0, B - 60, k1 - k0, 80);
        S.line(k0, B, v.k ? k1 : k1 - 22, v.k ? B : B - 62, c.ink, 9);
        S.circle(k0, B, 10, c.ink);
        S.circle(k1, B, 10, c.ink);
        S.text(v.k ? "Anahtar kapalı" : "Anahtar açık", (k0 + k1) / 2, B + 46, { size: 22, align: "center", color: c.ink2 });
        if (q.it) S.arrow(L + 26, 240, L + 26, 160, c.danger, 6, "i = " + nf(q.it, 2) + " A", { dx: 14, dy: 34, size: 24 });
        const br = v.sok ? null : Math.abs(q.p1 - q.p2) < 1e-6 ? "Eşit parlaklıkta" : q.p1 > q.p2 ? "1. lamba" : "2. lamba", row = (i, V, P) => i ? "".concat(nf(V, 1), " V, ").concat(nf(i, 2), " A, ").concat(nf(P, 1), " W") : "Yanmıyor";
        S.kv([["Eşdeğer direnç", q.req == null ? "Devre kopuk" : nf(q.req, 2) + " Ω"], ["Ana kol akımı", nf(q.it, 2) + " A", "hl"], ["1. lamba", row(q.i1, q.v1, q.p1)], ["2. lamba", v.sok ? "Sökük" : row(q.i2, q.v2, q.p2)], q.it && br ? ["Daha parlak yanan", br] : null]);
      }
    };
  }
});
defSim({
  id: "optik",
  aspect: 0.6,
  lead: "Cismi (mor ok) ekseni boyunca sürükle. İki ışının kesiştiği yerde görüntü oluşur; uzantıları kesişiyorsa görüntü sanaldır.",
  tries: ["İnce kenarlı mercekte cismi 2F'ye, F'ye ve F'nin içine getir: görüntü nasıl değişti?", "Kalın kenarlı mercekte cismi nereye koyarsan koy görüntünün hep aynı olan özelliklerini bul.", "Çukur aynayı makyaj aynası gibi kullanmak için cisim nerede durmalı?"],
  note: "<b>1/f = 1/D<sub>c</sub> + 1/D<sub>g</sub></b> ve <b>H<sub>g</sub>/H<sub>c</sub> = D<sub>g</sub>/D<sub>c</sub></b>. Kalın kenarlı mercek ve tümsek aynada görüntü her zaman <b>sanal, düz ve küçüktür</b>.",
  init(S) {
    S.choice("t", "Araç", [["ince", "İnce kenarlı mercek"], ["kalin", "Kalın kenarlı mercek"], ["cukur", "Çukur ayna"], ["tumsek", "Tümsek ayna"]], "ince");
    S.slider("d", "Cismin uzaklığı", 2, 45, 0.5, 26, (x) => nf(x, 1) + " cm");
    S.slider("f", "Odak uzaklığı", 5, 20, 1, 10, (x) => x + " cm");
    S.slider("h", "Cismin boyu", 2, 12, 1, 8, (x) => x + " cm");
    const K = 10.4, AX = 300;
    return {
      down(x, y) {
        const ox = X0() - S.vals.d * K;
        if (Math.abs(x - ox) < 90) {
          return true;
        }
        return false;
      },
      move(x) {
        S.set_d(Math.round(clamp((X0() - x) / K, 2, 45) * 2) / 2);
      },
      draw() {
        const g = S.g, c = S.c, { t, d, h } = S.vals, mir = t === "cukur" || t === "tumsek", f = (t === "ince" || t === "cukur" ? 1 : -1) * S.vals.f, x0 = X0(), inf = Math.abs(d - f) < 0.26, di = inf ? Infinity : 1 / (1 / f - 1 / d), m = -di / d, ox = x0 - d * K, oy = AX - h * K;
        S.line(20, AX, 980, AX, c.ink2, 3);
        const af = Math.abs(f);
        (mir ? [[-af, "F"], [-2 * af, "M"], ...f < 0 ? [[af, "F"], [2 * af, "M"]] : []].filter((q) => f > 0 ? q[0] < 0 : q[0] > 0) : [[-af, "F"], [-2 * af, "2F"], [af, "F"], [2 * af, "2F"]]).forEach(([q, l]) => {
          const x = x0 + q * K;
          if (x < 20 || x > 980) return;
          S.circle(x, AX, 7, c.ink);
          S.text(l, x, AX + 34, { size: 23, align: "center", color: c.ink2, weight: 800 });
        });
        const HH = 235;
        g.strokeStyle = "#3B82F6";
        g.lineWidth = 6;
        g.fillStyle = "rgba(59,130,246,.18)";
        g.beginPath();
        if (t === "ince") {
          g.moveTo(x0, AX - HH);
          g.quadraticCurveTo(x0 + 52, AX, x0, AX + HH);
          g.quadraticCurveTo(x0 - 52, AX, x0, AX - HH);
          g.fill();
          g.stroke();
        } else if (t === "kalin") {
          g.moveTo(x0 - 30, AX - HH);
          g.lineTo(x0 + 30, AX - HH);
          g.quadraticCurveTo(x0 - 12, AX, x0 + 30, AX + HH);
          g.lineTo(x0 - 30, AX + HH);
          g.quadraticCurveTo(x0 + 12, AX, x0 - 30, AX - HH);
          g.fill();
          g.stroke();
        } else {
          const s = t === "cukur" ? -1 : 1;
          g.moveTo(x0 + s * 38, AX - HH);
          g.quadraticCurveTo(x0 - s * 38, AX, x0 + s * 38, AX + HH);
          g.stroke();
          g.lineWidth = 3;
          for (let i = -9; i <= 9; i++) {
            const y = AX + i * 25, u = i / 9.4, x = x0 + s * 38 * (u * u) + 0;
            g.beginPath();
            g.moveTo(x + 3, y);
            g.lineTo(x + 20, y - 13);
            g.stroke();
          }
        }
        g.save();
        g.setLineDash([7, 9]);
        g.strokeStyle = c.line;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x0, AX - HH);
        g.lineTo(x0, AX + HH);
        g.stroke();
        g.restore();
        const ix = mir ? x0 - di * K : x0 + di * K, iy = AX - m * h * K, out = mir ? -1 : 1;
        g.save();
        g.beginPath();
        g.rect(0, 0, 1e3, S.H);
        g.clip();
        [[oy, "#E5484D"], [AX, "#F59E0B"]].forEach(([yh, col]) => {
          S.arrow(ox, oy, lerp(ox, x0, 0.55), lerp(oy, yh, 0.55), col, 4);
          S.line(ox, oy, x0, yh, col, 4);
          let dx, dy;
          if (inf) {
            dx = out;
            dy = (AX - oy) / (x0 - ox);
          } else {
            dx = ix - x0;
            dy = iy - yh;
            if (Math.sign(dx) !== out) {
              dx = -dx;
              dy = -dy;
            }
          }
          const k = 1100 / Math.max(1, Math.abs(dx));
          const ex = x0 + dx * k, ey = yh + dy * k;
          S.line(x0, yh, ex, ey, col, 4);
          const n = Math.hypot(dx, dy), q = 130 / n;
          if (n > 0.01) S.arrow(x0, yh, x0 + dx * q, yh + dy * q, col, 4);
          if (!inf && di < 0) S.line(x0, yh, ix, iy, col, 3, [12, 10]);
        });
        S.arrow(ox, AX, ox, oy, c.brand, 10);
        S.text("cisim", ox, oy - 14, { size: 23, align: "center", color: c.brand, weight: 900 });
        if (!inf && ix > -40 && ix < 1040) {
          g.globalAlpha = di < 0 ? 0.6 : 1;
          S.arrow(ix, AX, ix, clamp(iy, -400, 1200), c.ok, 9);
          g.globalAlpha = 1;
          S.text("görüntü", clamp(ix, 60, 940), clamp(iy > AX ? iy + 34 : iy - 14, 30, S.H - 12), { size: 23, align: "center", color: c.ok, weight: 900 });
        }
        g.restore();
        const am = Math.abs(m), boy = Math.abs(am - 1) < 0.03 ? "aynı boyda" : am > 1 ? "büyük" : "küçük";
        const use = t === "kalin" ? "Miyop gözlüğü" : t === "tumsek" ? "Dikiz ve güvenlik aynası" : t === "cukur" ? d < f ? "Makyaj ve diş hekimi aynası" : "Far, güneş ocağı" : d < f ? "Büyüteç" : d > 2 * f ? "Göz, fotoğraf makinesi" : "Projeksiyon aleti";
        S.kv(inf ? [["Görüntü", "Sonsuzda: yansıyan ya da kırılan ışınlar birbirine paralel", "hl wide"], ["Cismin yeri", "Tam odakta"]] : [["Görüntünün özellikleri", "".concat(di > 0 ? "Gerçek, ters" : "Sanal, düz", ", ").concat(boy), "hl"], ["Görüntünün uzaklığı", nf(Math.abs(di), 1) + " cm" + (mir ? di > 0 ? " (aynanın önünde)" : " (aynanın arkasında)" : di > 0 ? " (öbür tarafta)" : " (cisimle aynı tarafta)")], ["Görüntünün boyu", nf(am * h, 1) + " cm"], ["Kullanıldığı yer", use]]);
      }
    };
    function X0() {
      return S.vals.t === "cukur" || S.vals.t === "tumsek" ? 640 : 500;
    }
  }
});
const ORTAM = { hava: ["Hava", 1, "rgba(120,170,255,.05)"], su: ["Su", 1.33, "rgba(64,140,255,.20)"], cam: ["Cam", 1.5, "rgba(70,190,170,.26)"], elmas: ["Elmas", 2.42, "rgba(150,120,240,.34)"] };
defSim({
  id: "kirilma",
  aspect: 0.72,
  lead: "Işık kaynağını parmağınla çevir. Işık çok yoğun ortamdan az yoğun ortama geçerken açı büyürse hiç çıkamaz: tam yansıma.",
  tries: ["Havadan suya gönder: ışın normale yaklaşır mı, uzaklaşır mı?", "Işığı sudan havaya çevir ve açıyı artır: hangi açıdan sonra tam yansıma oluyor?", "Aynısını elmasta dene: sınır açısı neden daha küçük? (Elmasın parlaklığı buradan gelir.)"],
  note: "<b>n₁·sin θ₁ = n₂·sin θ₂</b>. Işık yavaşladığı ortamda normale yaklaşır. Tam yansıma için iki koşul: ışık <b>çok kırıcıdan az kırıcıya</b> gitmeli ve gelme açısı <b>sınır açısından büyük</b> olmalı.",
  init(S) {
    const o = Object.keys(ORTAM).map((k) => [k, ORTAM[k][0] + " (" + nf(ORTAM[k][1], 2) + ")"]);
    S.choice("a", "Işığın geldiği ortam", o, "hava");
    S.choice("b", "Işığın gittiği ortam", o, "su");
    S.slider("q", "Gelme açısı", 0, 89, 1, 50, (x) => x + "°");
    const CX = 500, CY = 350, R = 330, D = Math.PI / 180;
    let grab = false;
    const arc = (r, a0, a1, col, txt, ta) => {
      const g = S.g;
      g.strokeStyle = col;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(CX, CY, r, Math.min(a0, a1), Math.max(a0, a1));
      g.stroke();
      if (txt) S.text(txt, CX + Math.cos(ta) * (r + 46), CY + Math.sin(ta) * (r + 34), { size: 25, color: col, align: "center", base: "middle", weight: 900 });
    };
    return {
      down(x, y) {
        grab = y < CY + 20;
        if (grab) this.move(x, y);
        return grab;
      },
      move(x, y) {
        if (grab) S.set_q(clamp(Math.round(Math.atan2(Math.abs(x - CX), Math.max(1, CY - y)) / D), 0, 89));
      },
      draw() {
        const g = S.g, c = S.c, A = ORTAM[S.vals.a], B = ORTAM[S.vals.b], t1 = S.vals.q * D, s2 = A[1] / B[1] * Math.sin(t1), tir = s2 > 1, t2 = tir ? null : Math.asin(s2), crit = A[1] > B[1] ? Math.asin(B[1] / A[1]) / D : null;
        g.fillStyle = A[2];
        g.fillRect(0, 0, 1e3, CY);
        g.fillStyle = B[2];
        g.fillRect(0, CY, 1e3, S.H - CY);
        S.line(0, CY, 1e3, CY, c.ink2, 4);
        S.line(CX, 30, CX, S.H - 30, c.ink2, 2.5, [12, 10]);
        S.text("normal", CX + 12, 46, { size: 22, color: c.ink2 });
        S.text("".concat(A[0], ", n = ").concat(nf(A[1], 2)), 26, CY - 24, { size: 26, weight: 800 });
        S.text("".concat(B[0], ", n = ").concat(nf(B[1], 2)), 26, CY + 48, { size: 26, weight: 800 });
        const ca = Math.cos(t1), cb = tir ? 0 : Math.cos(t2), rs = tir ? 1 : Math.pow((A[1] * ca - B[1] * cb) / (A[1] * ca + B[1] * cb), 2), rp = tir ? 1 : Math.pow((A[1] * cb - B[1] * ca) / (A[1] * cb + B[1] * ca), 2), refl = A === B ? 0 : (rs + rp) / 2;
        const ray = (x1, y1, x2, y2, al, col) => {
          g.save();
          g.globalAlpha = al;
          S.line(x1, y1, x2, y2, col, 8);
          S.arrow(x1, y1, lerp(x1, x2, 0.58), lerp(y1, y2, 0.58), col, 8);
          g.restore();
        }, sx = CX - Math.sin(t1) * R, sy = CY - ca * R;
        ray(sx, sy, CX, CY, 1, "#E5484D");
        if (refl > 0) ray(CX, CY, CX + Math.sin(t1) * R, sy, clamp(0.16 + refl * 0.95, 0, 1), "#F59E0B");
        if (!tir) ray(CX, CY, CX + Math.sin(t2) * R, CY + cb * R, clamp(1.1 - refl, 0.15, 1), "#7C5CE6");
        S.circle(sx, sy, 22, "#E5484D", c.bg, 5);
        const up = -Math.PI / 2;
        if (t1 > 0.05) {
          arc(92, up - t1, up, "#E5484D", S.vals.q + "°", up - t1 / 2);
          arc(78, up, up + t1, "#F59E0B", S.vals.q + "°", up + t1 / 2);
          if (!tir) {
            arc(92, Math.PI / 2 - t2, Math.PI / 2, "#7C5CE6");
            S.text(nf(t2 / D, 1) + "°", CX - 14, CY + 112, { size: 25, color: "#7C5CE6", align: "right", weight: 900 });
          }
        }
        const st = tir ? "Tam yansıma: ışık öbür ortama geçemez" : S.vals.q === 0 ? "Dik geldi: doğrultusu değişmez" : A[1] === B[1] ? "Aynı ortam: kırılmaz" : A[1] < B[1] ? "Yavaşlar, normale yaklaşır" : "Hızlanır, normalden uzaklaşır";
        S.kv([["Ne oldu?", st, "hl"], ["Kırılma açısı", tir ? "Yok" : nf(t2 / D, 1) + "°"], ["Sınır açısı", crit ? nf(crit, 1) + "°" : "Yok (az kırıcıdan çok kırıcıya geçiyor)"], ["Işığın hızı", "".concat(nf(3e5 / A[1], 0), " → ").concat(nf(3e5 / B[1], 0), " km/s")]]);
      }
    };
  }
});
defSim({
  id: "atis",
  aspect: 0.62,
  lead: "Açıyı ve hızı seç, topu at. Yatayda sabit hızlı, düşeyde ivmeli hareket: okların boyuna bak.",
  tries: ["30° ve 60° ile at: menzilleri karşılaştır.", "Yerden atışta en uzağa giden açıyı bul.", "Aynı atışı Ay'da yap: uçuş süresi neden bu kadar uzadı?"],
  note: "Yatay hız <b>v·cos θ</b> hiç değişmez; tepe noktasında düşey hız sıfırdır. Yerden atışta birbirini 90°'ye tamamlayan açıların <b>menzili eşittir</b>, en büyük menzil <b>45°</b>'dedir (hava direnci yoksa).",
  init(S) {
    S.slider("v", "İlk hız", 5, 50, 1, 20, (x) => x + " m/s");
    S.slider("a", "Atış açısı", 0, 90, 1, 45, (x) => x + "°");
    S.slider("h", "Atıldığı yükseklik", 0, 50, 1, 0, (x) => x + " m");
    S.choice("g", "Nerede?", [[10, "Dünya (10)"], [1.6, "Ay (1,6)"], [3.7, "Mars (3,7)"]], 10);
    let t = null;
    const old = [], calc = (q) => {
      const r = q.a * Math.PI / 180, vx = q.v * Math.cos(r), vy = q.v * Math.sin(r), T = (vy + Math.sqrt(vy * vy + 2 * q.g * q.h)) / q.g;
      return __spreadProps(__spreadValues({}, q), { vx, vy, T, R: vx * T, H: q.h + vy * vy / (2 * q.g) });
    };
    const now = () => calc({ v: S.vals.v, a: S.vals.a, h: S.vals.h, g: S.vals.g });
    S.button("At", () => {
      t = 0;
    }, true);
    S.button("İzleri temizle", () => {
      old.length = 0;
      t = null;
    });
    S.changed = () => {
      t = null;
    };
    return {
      draw(dt) {
        const g = S.g, c = S.c, p = now(), all = old.concat([p]), W = Math.max(8, ...all.map((q2) => q2.R)), H = Math.max(4, ...all.map((q2) => q2.H)), k = Math.min(800 / W, 440 / H), X = (x2) => 90 + x2 * k, Y = (y2) => 540 - y2 * k;
        g.fillStyle = c.dark ? "#20321F" : "#DDF0CF";
        g.fillRect(0, 540, 1e3, S.H - 540);
        S.line(0, 540, 1e3, 540, c.ok, 4);
        const st = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((s2) => s2 * k > 95) || 500;
        for (let x2 = 0; X(x2) < 990; x2 += st) {
          S.line(X(x2), 540, X(x2), 554, c.ink2, 3);
          S.text(x2 + " m", X(x2), 586, { size: 21, align: "center", color: c.ink2 });
        }
        if (p.h > 0) {
          g.fillStyle = c.bg2;
          g.strokeStyle = c.ink2;
          g.lineWidth = 3;
          g.beginPath();
          g.rect(X(0) - 56, Y(p.h), 56, p.h * k);
          g.fill();
          g.stroke();
          S.text(p.h + " m", X(0) - 28, Y(p.h / 2), { size: 20, align: "center", base: "middle", color: c.ink2 });
        }
        const path = (q2, to, col, w, dash) => {
          g.save();
          g.strokeStyle = col;
          g.lineWidth = w;
          if (dash) g.setLineDash(dash);
          g.beginPath();
          for (let i = 0; i <= 60; i++) {
            const s2 = to * i / 60, x2 = X(q2.vx * s2), y2 = Y(q2.h + q2.vy * s2 - q2.g * s2 * s2 / 2);
            i ? g.lineTo(x2, y2) : g.moveTo(x2, y2);
          }
          g.stroke();
          g.restore();
        };
        old.forEach((q2, i) => {
          path(q2, q2.T, ["#F59E0B", "#22A06B", "#3B82F6", "#E5484D"][q2.n % 4], 4);
          S.text(q2.a + "°", X(q2.R), 526 - i % 2 * 30, { size: 22, align: "center", weight: 900, color: ["#B45309", "#22A06B", "#3B82F6", "#E5484D"][q2.n % 4], bg: c.bg });
        });
        path(p, p.T, c.brand, 3, [4, 12]);
        if (t != null) {
          t = Math.min(p.T, t + dt * Math.max(1, p.T / 4));
          path(p, t, c.brand, 6);
          if (t >= p.T) {
            if (!old.some((q2) => q2.a === p.a && q2.v === p.v && q2.h === p.h && q2.g === p.g)) {
              p.n = old.length ? old[old.length - 1].n + 1 : 0;
              old.push(p);
              if (old.length > 4) old.shift();
            }
            t = null;
          }
        }
        const s = t == null ? 0 : t, x = X(p.vx * s), y = Y(p.h + p.vy * s - p.g * s * s / 2), vy = p.vy - p.g * s, q = 130 / p.v;
        S.circle(x, y, 15, c.brand, c.bg, 4);
        if (Math.abs(p.vx) > 0.05) S.arrow(x, y, x + p.vx * q, y, "#3B82F6", 6, "vₓ", { dx: 12, size: 24 });
        if (Math.abs(vy) > 0.3) S.arrow(x, y, x, y - vy * q, "#E5484D", 6, "v_y".replace("_y", "ᵧ"), { dx: 12, size: 24 });
        S.kv([["Menzil", nf(p.R, 1) + " m", "hl"], ["Uçuş süresi", nf(p.T, 2) + " s"], ["Çıktığı en büyük yükseklik", nf(p.H, 1) + " m"], ["İlk hızın bileşenleri", "yatay ".concat(nf(p.vx, 1), ", düşey ").concat(nf(p.vy, 1), " m/s")]]);
      }
    };
  }
});
defSim({
  id: "dalga",
  aspect: 0.6,
  lead: "Frekansı kaynak, hızı ortam belirler; dalga boyu ikisine göre ayarlanır. Kırmızı taneciğe bak: dalga ilerler, tanecik yerinde titreşir.",
  tries: ["Frekansı 2 katına çıkar: dalga boyu ne oldu, hız değişti mi?", "Boyuna dalgaya geç: kırmızı tanecik hangi doğrultuda titreşiyor?", "Girişimde faz farkını 180° yap: iki dalga birbirini nasıl yok etti?"],
  note: "<b>v = λ·f</b> ve <b>T = 1/f</b>. Ortam değişirse hız ve dalga boyu değişir, <b>frekans değişmez</b>. Ses boyuna, ışık enine dalgadır.",
  init(S) {
    S.choice("t", "Dalga", [["enine", "Enine"], ["boyuna", "Boyuna"], ["girisim", "Girişim (iki dalga)"]], "enine");
    S.slider("f", "Frekans", 0.5, 3, 0.1, 1, (x) => nf(x, 1) + " Hz");
    S.slider("v", "Yayılma hızı (ortam)", 1, 6, 0.5, 4, (x) => nf(x, 1) + " m/s");
    S.slider("A", "Genlik", 10, 60, 5, 40, (x) => x + " cm");
    const fz = S.slider("q", "Faz farkı", 0, 360, 15, 60, (x) => x + "°");
    let t = 0;
    const M = 100;
    return {
      draw(dt) {
        t += dt * 0.5;
        const g = S.g, c = S.c, { f, v, A, q } = S.vals, l = v / f, k = 2 * Math.PI / l, w = 2 * Math.PI * f, y0 = 270, girisim = S.vals.t === "girisim";
        fz.hidden = !girisim;
        const u = (x, p) => Math.sin(k * x - w * t + (p || 0)), curve = (fn, col, wd, y) => {
          g.strokeStyle = col;
          g.lineWidth = wd;
          g.lineJoin = "round";
          g.beginPath();
          for (let x = 0; x <= 1e3; x += 4) {
            const yy = y - fn(x / M);
            x ? g.lineTo(x, yy) : g.moveTo(x, yy);
          }
          g.stroke();
        };
        const mark = (x1, y, txt) => {
          const x2 = x1 + l * M;
          if (x2 > 990) return;
          S.line(x1, y - 14, x1, y + 14, c.ink2, 3);
          S.line(x2, y - 14, x2, y + 14, c.ink2, 3);
          S.arrow((x1 + x2) / 2, y, x2, y, c.ink2, 4);
          S.arrow((x1 + x2) / 2, y, x1, y, c.ink2, 4);
          S.text(txt, (x1 + x2) / 2, y - 16, { size: 25, align: "center", weight: 900, bg: c.bg });
        };
        const crest = (() => {
          let x = (Math.PI / 2 + w * t) / k % l;
          while (x < 0.3) x += l;
          return x * M;
        })();
        if (S.vals.t === "enine") {
          S.line(0, y0, 1e3, y0, c.line, 3, [12, 10]);
          curve((x) => A * 2.4 * u(x), c.brand, 7, y0);
          for (let x = 25; x < 1e3; x += 50) S.circle(x, y0 - A * 2.4 * u(x / M), 9, x === 525 ? "#E5484D" : c.brand);
          S.line(525, y0 - A * 2.4 - 24, 525, y0 + A * 2.4 + 24, "#E5484D", 3, [8, 8]);
          S.circle(525, y0 - A * 2.4 * u(5.25), 14, "#E5484D", c.bg, 4);
          mark(crest, y0 + A * 2.4 + 84, "λ = " + nf(l, 2) + " m");
          S.arrow(40, 40, 170, 40, c.ink2, 6, "yayılma yönü", { size: 23 });
        } else if (S.vals.t === "boyuna") {
          const amp = Math.min(A * 0.9, l * M / 2 / Math.PI * 0.86);
          for (let x = -40; x < 1040; x += 20) {
            const X = x + amp * u(x / M);
            for (let r = 0; r < 7; r++) S.circle(X, 130 + r * 42, 7.5, x === 520 ? "#E5484D" : c.brand);
          }
          S.line(520 - amp, 430, 520 + amp, 430, "#E5484D", 5);
          S.text("titreşim", 520, 466, { size: 23, align: "center", color: "#E5484D", weight: 800 });
          let cc = (Math.PI + w * t) / k % l;
          while (cc < 0.3) cc += l;
          mark(cc * M, 92, "λ = " + nf(l, 2) + " m (sıkışmadan sıkışmaya)");
          S.arrow(40, 530, 170, 530, c.ink2, 6, "yayılma yönü", { size: 23 });
        } else {
          const p = q * Math.PI / 180;
          S.text("1. dalga", 14, 40, { size: 22, color: "#3B82F6", weight: 800 });
          S.text("2. dalga", 14, 74, { size: 22, color: "#22A06B", weight: 800 });
          S.text("Toplam", 14, 330, { size: 24, color: c.brand, weight: 900 });
          S.line(0, 150, 1e3, 150, c.line, 2);
          S.line(0, 440, 1e3, 440, c.line, 2);
          curve((x) => A * 1.5 * u(x), "#3B82F6", 5, 150);
          curve((x) => A * 1.5 * u(x, p), "#22A06B", 5, 150);
          curve((x) => A * 1.15 * (u(x) + u(x, p)), c.brand, 8, 440);
        }
        const top = Math.abs(2 * A * Math.cos(q * Math.PI / 360));
        S.kv([["Dalga boyu λ = v / f", nf(l, 2) + " m", "hl"], ["Periyot T = 1 / f", nf(1 / f, 2) + " s"], girisim ? ["Toplam dalganın genliği", nf(top, 0) + " cm"] : ["Titreşim doğrultusu", S.vals.t === "enine" ? "Yayılma yönüne dik" : "Yayılma yönüne paralel"], girisim ? ["Girişim", q === 0 || q === 360 ? "Tam yapıcı" : q === 180 ? "Tam yıkıcı" : top > A ? "Yapıcıya yakın" : "Yıkıcıya yakın"] : ["Örnek", S.vals.t === "enine" ? "Işık, ipteki dalga" : "Ses, yaydaki sıkışma"]]);
      }
    };
  }
});
defSim({
  id: "harmonik",
  aspect: 0.66,
  lead: "Kütleyi, yayı, ipin boyunu ve yer çekimini değiştir. Hangisi periyodu etkiliyor, hangisi etkilemiyor?",
  tries: ["Sarkacın kütlesini artır: periyot değişti mi?", "Yayda kütleyi 4 katına çıkar: periyot kaç katına çıktı?", "Yer çekimini azalt: yay mı, sarkaç mı etkilendi?"],
  note: "Yay: <b>T = 2π√(m/k)</b>. Sarkaç: <b>T = 2π√(L/g)</b>. Genlik (küçük açılarda) periyodu etkilemez. Denge noktasında hız en büyük, uçlarda ivme en büyüktür.",
  init(S) {
    S.choice("t", "Düzenek", [["yay", "Yaylı kütle"], ["sarkac", "Basit sarkaç"]], "yay");
    S.slider("m", "Kütle", 0.5, 4, 0.5, 1, (x) => nf(x, 1) + " kg");
    const sk = S.slider("k", "Yay sabiti", 10, 100, 5, 40, (x) => x + " N/m"), sl = S.slider("L", "İpin boyu", 0.2, 2, 0.1, 1, (x) => nf(x, 1) + " m");
    S.slider("A", "Genlik", 20, 100, 5, 70, (x) => "%" + x);
    S.slider("g", "Yer çekimi ivmesi", 1.6, 25, 0.1, 10, (x) => nf(x, 1) + " m/s²");
    let ph = 0;
    const hist = [];
    S.changed = (id) => {
      if (id === "t" || id === "A") hist.length = 0;
    };
    return {
      draw(dt) {
        const g = S.g, c = S.c, v = S.vals, yay = v.t === "yay";
        sk.hidden = !yay;
        sl.hidden = yay;
        const T = yay ? 2 * Math.PI * Math.sqrt(v.m / v.k) : 2 * Math.PI * Math.sqrt(v.L / v.g), w = 2 * Math.PI / T;
        ph += w * dt;
        const x = Math.cos(ph) * v.A / 100, cx = 215, r = 26 + 9 * v.m;
        let ke, pe;
        S.line(60, 50, 370, 50, c.ink2, 8);
        for (let i = 0; i < 11; i++) S.line(70 + i * 29, 48, 90 + i * 29, 26, c.ink2, 3);
        if (yay) {
          const y0 = 330, y = y0 + x * 120;
          g.strokeStyle = "#8C6CF0";
          g.lineWidth = 6;
          g.lineJoin = "round";
          g.beginPath();
          g.moveTo(cx, 50);
          const n = 14, top = 74, bot = y - r - 16;
          g.lineTo(cx, top);
          for (let i = 0; i < n; i++) g.lineTo(cx + (i % 2 ? 38 : -38), top + (bot - top) * (i + 0.5) / n);
          g.lineTo(cx, bot);
          g.lineTo(cx, y - r);
          g.stroke();
          S.line(80, y0, 350, y0, c.ink2, 2.5, [10, 9]);
          S.text("denge", 356, y0 + 8, { size: 21, color: c.ink2 });
          g.fillStyle = "#E5A03B";
          S.rr(cx - r, y - r, 2 * r, 2 * r, 10);
          g.fill();
          S.text(nf(v.m, 1) + " kg", cx, y, { size: 22, align: "center", base: "middle", weight: 900, color: "#2A2140" });
        } else {
          const len = 130 + v.L * 145, a0 = v.A / 100 * 0.42, a = Math.cos(ph) * a0, px = cx + Math.sin(a) * len, py = 50 + Math.cos(a) * len;
          S.line(cx, 50, cx, 50 + len + 34, c.ink2, 2.5, [10, 9]);
          S.line(cx, 50, px, py, c.ink, 5);
          S.circle(px, py, r * 0.86, "#E5A03B", c.bg, 3);
          S.text(nf(v.m, 1), px, py, { size: 21, align: "center", base: "middle", weight: 900, color: "#2A2140" });
        }
        pe = x * x / Math.pow(v.A / 100, 2);
        ke = 1 - pe;
        hist.push([S.t, x]);
        while (hist.length && S.t - hist[0][0] > 6) hist.shift();
        const ax = S.axes([440, 60, 530, 300], [0, 6], [-1.1, 1.1], { gx: 1, yl: "konum" });
        S.text("zaman (son 6 s)", 970, 392, { size: 21, color: c.ink2, align: "right", weight: 800 });
        g.strokeStyle = c.brand;
        g.lineWidth = 6;
        g.lineJoin = "round";
        g.beginPath();
        hist.forEach((q, i) => {
          const X = ax.X(6 - (S.t - q[0])), Y = ax.Y(q[1]);
          i ? g.lineTo(X, Y) : g.moveTo(X, Y);
        });
        g.stroke();
        S.circle(ax.X(6), ax.Y(x), 11, "#E5A03B");
        const bar = (y, k, col, t) => {
          S.text(t, 440, y - 10, { size: 23, color: c.ink2, weight: 800 });
          g.fillStyle = c.bg2;
          S.rr(440, y, 530, 26, 13);
          g.fill();
          if (k > 0.03) {
            g.fillStyle = col;
            S.rr(440, y, Math.max(27, 530 * k), 26, 13);
            g.fill();
          }
        };
        bar(450, ke, "#3B82F6", "Kinetik enerji");
        bar(540, pe, "#E5484D", yay ? "Potansiyel enerji (yay)" : "Potansiyel enerji");
        S.kv([[yay ? "Periyot T = 2π√(m/k)" : "Periyot T = 2π√(L/g)", nf(T, 2) + " s", "hl"], ["Frekans", nf(1 / T, 2) + " Hz"], ["Periyodu etkileyen", yay ? "Kütle ve yay sabiti" : "İpin boyu ve yer çekimi"], ["Etkilemeyen", yay ? "Genlik ve yer çekimi" : "Kütle ve (küçük açıda) genlik"]]);
      }
    };
  }
});
