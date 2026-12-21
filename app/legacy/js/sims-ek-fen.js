/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixCol = (a, b, t, al) => {
  const x = hexRgb(a), y = hexRgb(b);
  return "rgba(".concat(x.map((v, i) => Math.round(lerp(v, y[i], t))).join(","), ",").concat(al == null ? 1 : al, ")");
};
const INDIK = { fen: ["Fenolftalein", 8.2, 10, "#DCE8F7", "#F0489A", "renksiz", "pembe"], met: ["Metil oranj", 3.1, 4.4, "#E5484D", "#F5B83D", "kırmızı", "sarı"], tur: ["Turnusol", 5, 8, "#E5484D", "#3B6FE0", "kırmızı", "mavi"] };
defSim({
  id: "ph",
  aspect: 0.66,
  lead: "50 mL asidin üstüne yavaş yavaş baz ekle. pH'ın eşdeğerlik noktasında nasıl fırladığını izle.",
  tries: ["Baz eklemeden pH'ı oku: 0,1 M HCl için neden 1?", "Eşdeğerlik noktasına kadar ekle: kuvvetli asitte pH 7, zayıf asitte neden 7'den büyük?", "Bazın derişimini 2 katına çıkar: eşdeğerlik noktasına kaç mL'de gelindi?"],
  note: "<b>pH = −log[H⁺]</b>, 25 °C'de <b>pH + pOH = 14</b>. Eşdeğerlik noktasında <b>n(H⁺) = n(OH⁻)</b>, yani <b>M<sub>a</sub>·V<sub>a</sub> = M<sub>b</sub>·V<sub>b</sub></b> (tesir değerlikleri 1 ise).",
  init(S) {
    S.choice("as", "Asit", [["hcl", "HCl (kuvvetli)"], ["ac", "CH₃COOH (zayıf)"]], "hcl");
    S.slider("V", "Eklenen NaOH", 0, 100, 0.5, 0, (x) => nf(x, 1) + " mL");
    S.slider("ma", "Asidin derişimi", 0.05, 0.2, 0.05, 0.1, (x) => nf(x, 2) + " M");
    S.slider("mb", "Bazın derişimi", 0.05, 0.2, 0.05, 0.1, (x) => nf(x, 2) + " M");
    S.choice("in", "Ayıraç (indikatör)", Object.keys(INDIK).map((k) => [k, INDIK[k][0]]), "fen");
    let run = false, drop = 0;
    const b = S.button("Damlat", () => {
      if (S.vals.V >= 100) S.set_V(0);
      run = !run;
      b.textContent = run ? "Durdur" : "Damlat";
    }, true);
    const pH = (V) => {
      const va = 50, t = va + V, ca = S.vals.ma * va / t, cb = S.vals.mb * V / t, Ka = S.vals.as === "hcl" ? 1e7 : 18e-6;
      let lo = 0, hi = 14;
      for (let i = 0; i < 44; i++) {
        const m = (lo + hi) / 2, h = Math.pow(10, -m);
        if (h + cb - 1e-14 / h - ca * Ka / (Ka + h) > 0) lo = m;
        else hi = m;
      }
      return (lo + hi) / 2;
    };
    S.changed = (id) => {
      if (id === "V" && run) {
        run = false;
        b.textContent = "Damlat";
      }
    };
    return {
      draw(dt) {
        if (run) {
          S.set_V(Math.min(100, Math.round((S.vals.V + dt * 9) * 100) / 100));
          if (S.vals.V >= 100) {
            run = false;
            b.textContent = "Baştan damlat";
          }
        }
        const g = S.g, c = S.c, V = S.vals.V, p = pH(V), q = INDIK[S.vals.in], t = clamp((p - q[1]) / (q[2] - q[1]), 0, 1), eq = S.vals.ma * 50 / S.vals.mb, top = 520 - (50 + V) * 1.55;
        g.fillStyle = "rgba(64,140,255,.25)";
        g.fillRect(196, 40 + V * 1.3, 28, 170 - V * 1.3);
        g.strokeStyle = c.ink2;
        g.lineWidth = 4;
        g.strokeRect(196, 24, 28, 186);
        S.line(210, 210, 210, 236, c.ink2, 7);
        S.text("NaOH", 240, 60, { size: 24, weight: 800, color: c.ink2 });
        if (run) {
          drop = (drop + dt * 3.2) % 1;
          S.circle(210, lerp(240, top, drop), 7, "#3B82F6");
        }
        g.fillStyle = mixCol(q[3], q[4], t, 0.8);
        g.beginPath();
        g.moveTo(66, top);
        g.lineTo(354, top);
        g.lineTo(354, 520);
        g.lineTo(66, 520);
        g.fill();
        g.strokeStyle = c.ink;
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(62, 268);
        g.lineTo(62, 523);
        g.lineTo(358, 523);
        g.lineTo(358, 268);
        g.stroke();
        S.text("pH " + nf(p, 2), 210, 484, { size: 40, align: "center", weight: 900, color: t > 0.5 && S.vals.in !== "met" ? "#fff" : "#261E3A" });
        S.text("".concat(nf(50 + V, 0), " mL çözelti"), 210, 562, { size: 23, align: "center", color: c.ink2 });
        const A = S.axes([470, 40, 490, 500], [0, 100], [0, 14], { gx: 20, gy: 2, tx: 20, ty: 2, yl: "pH" });
        S.text("eklenen baz (mL)", 960, 604, { size: 22, align: "right", color: c.ink2, weight: 800 });
        g.fillStyle = mixCol(q[3], q[4], 0.6, 0.28);
        g.fillRect(470, A.Y(q[2]), 490, A.Y(q[1]) - A.Y(q[2]));
        S.line(470, A.Y(7), 960, A.Y(7), c.ink2, 2, [6, 8]);
        A.plot(pH, c.line, 5);
        A.plot(pH, c.brand, 7, 0, Math.max(0.01, V));
        if (eq <= 100) {
          S.line(A.X(eq), 40, A.X(eq), 540, c.ok, 2.5, [9, 8]);
          S.text("eşdeğerlik", A.X(eq) + (eq > 60 ? -10 : 10), 526, { size: 21, color: c.ok, weight: 800, align: eq > 60 ? "right" : "left", bg: c.bg });
        }
        S.circle(A.X(V), A.Y(p), 12, c.brand, c.bg, 4);
        const nh = S.vals.ma * 50, no = S.vals.mb * V;
        S.kv([["pH", nf(p, 2) + (Math.abs(p - 7) < 0.05 ? " (nötr)" : p < 7 ? " (asidik)" : " (bazik)"), "hl"], ["Asit ve eklenen baz", "".concat(nf(nh, 2), " ve ").concat(nf(no, 2), " mmol")], ["Eşdeğerlik noktası", nf(eq, 1) + " mL" + (eq > 100 ? " (kapsam dışı)" : "")], ["Ayıracın rengi", t < 0.05 ? q[5] : t > 0.95 ? q[6] : "dönüyor"], ["Artan", Math.abs(nh - no) < 1e-9 ? "Yok, tam nötrleşti" : nh > no ? nf(nh - no, 2) + " mmol asit" : nf(no - nh, 2) + " mmol baz"]]);
      }
    };
  }
});
defSim({
  id: "hiz",
  aspect: 0.66,
  lead: "Kırmızı ve mavi tanecikler yeterli enerjiyle çarpışırsa ürüne dönüşür. Koşulları değiştir, ürün eğrisinin dikliğini karşılaştır.",
  tries: ["Sıcaklığı artır ve baştan başlat: etkin çarpışma oranı ne oldu?", "Tanecik sayısını 2 katına çıkar: çarpışma sayısı arttı mı, etkin olanların oranı değişti mi?", "Katalizör ekle: enerji tepesi ne oldu, tepkime ısısı değişti mi?"],
  note: "Hız = k·[A]·[B]. <b>Derişim</b> hızı artırır ama k'yi değiştirmez; <b>sıcaklık</b> ve <b>katalizör</b> k'yi büyütür. Katalizör eşik enerjisini düşürür, <b>ΔH'yi değiştirmez</b>.",
  init(S) {
    S.slider("T", "Sıcaklık", 250, 600, 10, 300, (x) => x + " K");
    S.slider("n", "Her birinden tanecik sayısı", 6, 30, 2, 16, (x) => String(x));
    S.toggle("kat", "Katalizör var", false);
    let P = [], hit = 0, good = 0, t = 0, hist = [], fl = [];
    const X0 = 24, Y0 = 24, X1 = 560, Y1 = 610, r = 14;
    const start = () => {
      P = [];
      hit = good = t = 0;
      hist = [[0, 0]];
      fl = [];
      for (let i = 0; i < S.vals.n * 2; i++) {
        const a = Math.random() * 6.28;
        P.push({ x: X0 + 30 + Math.random() * (X1 - X0 - 60), y: Y0 + 30 + Math.random() * (Y1 - Y0 - 60), a, k: i % 2 ? "B" : "A" });
      }
    };
    S.button("Baştan başlat", start, true);
    S.changed = (id) => {
      if (id === "n" || id === "kat") start();
    };
    start();
    return {
      draw(dt) {
        const g = S.g, c = S.c, T = S.vals.T, sp = 150 * Math.sqrt(T / 300), Ea = S.vals.kat ? 422 : 844, prob = Math.exp(-Ea / T);
        t += dt;
        P.forEach((p) => {
          const v = p.k === "AB" ? sp * 0.7 : sp;
          p.x += Math.cos(p.a) * v * dt;
          p.y += Math.sin(p.a) * v * dt;
          if (p.x < X0 + r || p.x > X1 - r) {
            p.a = Math.PI - p.a;
            p.x = clamp(p.x, X0 + r, X1 - r);
          }
          if (p.y < Y0 + r || p.y > Y1 - r) {
            p.a = -p.a;
            p.y = clamp(p.y, Y0 + r, Y1 - r);
          }
          if (p.w) p.w -= dt;
        });
        for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
          const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y;
          if (dx * dx + dy * dy > 4 * r * r || a.w > 0 || b.w > 0) continue;
          const n = Math.atan2(dy, dx);
          a.w = b.w = 0.12;
          if (a.k !== b.k && a.k !== "AB" && b.k !== "AB") {
            hit++;
            if (Math.random() < prob) {
              good++;
              fl.push([(a.x + b.x) / 2, (a.y + b.y) / 2, 1]);
              a.k = "AB";
              a.x = (a.x + b.x) / 2;
              a.y = (a.y + b.y) / 2;
              a.r = n;
              P.splice(j, 1);
              j--;
              continue;
            }
          }
          a.a = n + Math.PI + (Math.random() - 0.5);
          b.a = n + (Math.random() - 0.5);
        }
        g.fillStyle = c.bg2;
        S.rr(X0, Y0, X1 - X0, Y1 - Y0, 18);
        g.fill();
        fl = fl.filter((f) => (f[2] -= dt * 2) > 0);
        fl.forEach((f) => {
          g.globalAlpha = f[2];
          S.circle(f[0], f[1], 60 - 34 * f[2], "#FFD54A");
          g.globalAlpha = 1;
        });
        P.forEach((p) => {
          if (p.k === "AB") {
            p.r += dt * 2;
            const x = Math.cos(p.r) * 11, y = Math.sin(p.r) * 11;
            S.circle(p.x - x, p.y - y, r, "#E5484D");
            S.circle(p.x + x, p.y + y, r, "#3B82F6");
          } else S.circle(p.x, p.y, r, p.k === "A" ? "#E5484D" : "#3B82F6");
        });
        const e = S.axes([620, 40, 350, 230], [0, 1], [0, 1], {});
        S.text("enerji", 634, 60, { size: 22, color: c.ink2, weight: 800 });
        const hill = (x, h) => lerp(0.42, 0.18, 1 / (1 + Math.exp(-(x - 0.5) * 22))) + h * Math.exp(-Math.pow((x - 0.48) / 0.12, 2));
        if (S.vals.kat) e.plot((x) => hill(x, 0.55), c.line, 5);
        e.plot((x) => hill(x, S.vals.kat ? 0.27 : 0.55), S.vals.kat ? c.ok : c.danger, 7);
        S.text(S.vals.kat ? "Eₐ düştü" : "Eₐ (eşik)", 970, 84, { size: 21, align: "right", color: S.vals.kat ? c.ok : c.danger, weight: 800 });
        S.text("girenler", 626, e.Y(0.42) + 30, { size: 20, color: c.ink2 });
        S.text("ürün", 966, e.Y(0.18) - 12, { size: 20, color: c.ink2, align: "right" });
        if (t - hist[hist.length - 1][0] > 0.2) hist.push([t, good]);
        const tm = Math.max(20, t), A = S.axes([620, 340, 350, 250], [0, tm], [0, S.vals.n], { gy: S.vals.n / 4 });
        S.text("ürün miktarı", 634, 360, { size: 22, color: c.ink2, weight: 800 });
        S.text("zaman", 970, 622, { size: 21, color: c.ink2, align: "right" });
        g.strokeStyle = c.brand;
        g.lineWidth = 6;
        g.lineJoin = "round";
        g.beginPath();
        hist.forEach((q, i) => i ? g.lineTo(A.X(q[0]), A.Y(q[1])) : g.moveTo(A.X(q[0]), A.Y(q[1])));
        g.lineTo(A.X(t), A.Y(good));
        g.stroke();
        const s = Math.min(t, 5), old = hist.find((q) => q[0] >= t - 5) || hist[0];
        S.kv([["Oluşan ürün", "".concat(good, " / ").concat(S.vals.n), "hl"], ["Etkin çarpışma", hit ? "".concat(hit, " çarpışmada ").concat(good, " (%").concat(nf(good / hit * 100, 0), ")") : "–"], ["Hız (son 5 saniye)", s > 1 ? nf((good - old[1]) / s, 1) + " ürün/s" : "–"], ["Hız sabiti k", S.vals.kat ? "Katalizörle büyüdü" : T > 320 ? "Sıcaklıkla büyüdü" : T < 290 ? "Soğukta küçüldü" : "Oda sıcaklığındaki değeri"]]);
      }
    };
  }
});
defSim({
  id: "osmoz",
  aspect: 0.66,
  lead: "Hücreyi farklı derişimdeki çözeltilere koy. Su, çözünen maddenin çok olduğu tarafa geçer.",
  tries: ["Hayvan hücresini saf suya koy ve bekle: ne oldu?", "Bitki hücresini de saf suya koy: neden patlamadı?", "Bitki hücresini çok derişik çözeltiye al, sonra saf suya geri koy: zar duvara yeniden yapıştı mı?"],
  note: "Hipertonik ortamda hücre su kaybeder: bitkide zarın duvardan ayrılması <b>plazmoliz</b>, yeniden su alması <b>deplazmoliz</b>. Alyuvarın saf suda patlaması <b>hemoliz</b>. <b>Emme kuvveti = osmotik basınç − turgor basıncı</b>.",
  init(S) {
    S.choice("h", "Hücre", [["hayvan", "Hayvan (alyuvar)"], ["bitki", "Bitki"]], "hayvan");
    S.slider("ce", "Çözeltinin tuz derişimi", 0, 3, 0.1, 1, (x) => "%" + nf(x * 0.9, 2));
    let v = 1, burst = 0, dots = [], salt = [];
    const rnd = Math.random, reset = () => {
      v = 1;
      burst = 0;
    };
    S.button("Yeni hücre", reset, true);
    S.changed = (id) => {
      if (id === "h") reset();
    };
    for (let i = 0; i < 130; i++) dots.push([rnd() * 1e3, rnd() * 640, rnd() * 6.28]);
    for (let i = 0; i < 90; i++) salt.push([rnd() * 1e3, rnd() * 640, rnd() * 6.28]);
    return {
      draw(dt) {
        const g = S.g, c = S.c, ce = S.vals.ce, plant = S.vals.h === "bitki", ci = 1 / v, cx = 500, cy = 320;
        let flow = ci - ce;
        const cap = plant ? 1.1 : 99;
        if (plant && v >= cap && flow > 0) flow = 0;
        if (!burst) {
          v = clamp(v + clamp(flow, -1.6, 1.6) * 0.16 * dt * (v > 0.5 ? 1 : 0.6), 0.36, cap);
          if (!plant && v > 1.75) burst = 1e-3;
        } else burst = Math.min(1, burst + dt * 1.2);
        g.fillStyle = c.water;
        g.fillRect(0, 0, 1e3, S.H);
        const k = Math.cbrt(v), R = 190 * k, W = 300, HH = 205, inC = (x, y) => plant ? Math.abs(x - cx) < W * k * 0.97 && Math.abs(y - cy) < HH * k * 0.97 : Math.hypot(x - cx, y - cy) < R;
        if (plant) {
          g.fillStyle = c.dark ? "#1f3320" : "#E3F3D3";
          S.rr(cx - W - 14, cy - HH - 14, 2 * W + 28, 2 * HH + 28, 26);
          g.fill();
          g.strokeStyle = "#6FAE4E";
          g.lineWidth = 16;
          g.stroke();
          const a = W * Math.min(1, k) - 6, b = HH * Math.min(1, k) - 6, ro = lerp(120, 26, clamp((k - 0.72) / 0.28, 0, 1));
          g.fillStyle = c.dark ? "#33491f" : "#CBE7A6";
          S.rr(cx - a, cy - b, 2 * a, 2 * b, ro);
          g.fill();
          g.strokeStyle = "#D9739F";
          g.lineWidth = 6;
          g.stroke();
          g.fillStyle = c.dark ? "rgba(90,160,230,.5)" : "rgba(120,190,245,.75)";
          g.beginPath();
          g.ellipse(cx + 20 * k, cy, a * 0.66 * k, b * 0.62 * k, 0, 0, 7);
          g.fill();
          S.circle(cx - a * 0.72, cy - b * 0.45, 34, "#8C6CF0");
        } else if (!burst) {
          g.fillStyle = c.dark ? "#7a2c35" : "#F7A8A8";
          g.beginPath();
          const sp = clamp((0.9 - v) * 2.4, 0, 1);
          for (let i = 0; i <= 120; i++) {
            const a = i / 120 * Math.PI * 2, q = R * (1 + 0.09 * sp * Math.cos(a * 11));
            i ? g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : g.moveTo(cx + q, cy);
          }
          g.closePath();
          g.fill();
          g.strokeStyle = "#D6455B";
          g.lineWidth = 8;
          g.stroke();
        } else {
          g.save();
          g.globalAlpha = 1 - burst * 0.75;
          g.strokeStyle = "#D6455B";
          g.lineWidth = 8;
          for (let i = 0; i < 8; i++) {
            const a = i / 8 * 6.28, q = 230 + burst * 190;
            g.beginPath();
            g.arc(cx + Math.cos(a) * burst * 60, cy + Math.sin(a) * burst * 60, q, a, a + 0.5);
            g.stroke();
          }
          g.restore();
        }
        dots.forEach((d) => {
          const a = Math.atan2(cy - d[1], cx - d[0]), dr = clamp(flow, -1, 1) * 70, far = Math.hypot(d[0] - cx, d[1] - cy);
          d[2] += (rnd() - 0.5) * 0.6;
          d[0] += (Math.cos(d[2]) * 50 + (burst ? 0 : Math.cos(a) * dr)) * dt;
          d[1] += (Math.sin(d[2]) * 50 + (burst ? 0 : Math.sin(a) * dr)) * dt;
          if (far < 40 && flow > 0.02 || d[0] < -10 || d[0] > 1010 || d[1] < -10 || d[1] > 650) {
            if (flow > 0.02) {
              const q = rnd() * 6.28;
              d[0] = cx + Math.cos(q) * 520;
              d[1] = cy + Math.sin(q) * 330;
            } else {
              d[0] = cx + (rnd() - 0.5) * 200;
              d[1] = cy + (rnd() - 0.5) * 160;
            }
          }
          S.circle(d[0], d[1], 5.5, "#3B82F6");
        });
        const need = Math.round(ce * 22);
        let o = 0, n = 0;
        salt.forEach((d) => {
          const ins = inC(d[0], d[1]) && !burst;
          if (ins && n < 22) {
            n++;
          } else if (!ins && o < need + (burst ? 22 : 0)) o++;
          else {
            d[0] = rnd() * 1e3;
            d[1] = rnd() * 640;
            return;
          }
          d[2] += (rnd() - 0.5) * 0.4;
          const x = d[0] + Math.cos(d[2]) * 26 * dt, y = d[1] + Math.sin(d[2]) * 26 * dt;
          if (burst || inC(x, y) === ins) {
            d[0] = x;
            d[1] = y;
          } else d[2] += 3;
          S.circle(d[0], d[1], 9, "#F59E0B");
        });
        if (!burst && Math.abs(flow) > 0.03) {
          const w = 8 + 10 * Math.min(1, Math.abs(flow));
          [0, 1, 2, 3].forEach((i) => {
            const a = i * Math.PI / 2 + Math.PI / 4, e = plant ? 1.32 : 1.05, r1 = (plant ? 250 : R) * e + 62, r2 = (plant ? 250 : R) * e - 40, p = (q) => [cx + Math.cos(a) * q * (plant ? 1.15 : 1), cy + Math.sin(a) * q * (plant ? 0.82 : 1)], s = p(flow > 0 ? r1 : r2), t = p(flow > 0 ? r2 : r1);
            S.arrow(s[0], s[1], t[0], t[1], "#2563C9", w);
          });
        }
        const env = Math.abs(ce - 1) < 0.05 ? "İzotonik (derişimler eşit)" : ce < 1 ? "Hipotonik (hücreden seyreltik)" : "Hipertonik (hücreden derişik)", tur = plant ? v >= 1.09 ? "Yüksek" : v >= 1 ? "Var" : "Yok" : "Yok (çeperi yok)";
        const st = burst ? "Patladı: hemoliz" : plant ? v < 0.93 ? "Plazmoliz: zar duvardan ayrıldı" : v > 1.04 ? "Turgor: hücre gergin, dik durur" : "Normal" : v < 0.92 ? "Büzüldü" : v > 1.1 ? "Şişti" : "Normal";
        S.kv([["Hücrenin durumu", st, burst ? "hl" : "hl"], ["Ortam", env], ["Suyun yönü", burst ? "–" : Math.abs(flow) < 0.03 ? "Dengede: giren çıkana eşit" : flow > 0 ? "Hücrenin içine" : "Hücrenin dışına"], ["Turgor basıncı", tur]]);
        S.text("● çözünen madde", 20, S.H - 22, { size: 22, color: "#B45309", weight: 800, bg: c.bg });
        S.text("● su", 330, S.H - 22, { size: 22, color: "#2563C9", weight: 800, bg: c.bg });
      }
    };
  }
});
const KALITIM = {
  mono: { ad: "Tam baskınlık", p: ["MM", "Mm", "mm"], d: ["Mm", "Mm"], g: (x) => x.split(""), ph: (x) => x.includes("M") ? "Mor çiçek" : "Beyaz çiçek", c: { "Mor çiçek": "#8C5CE0", "Beyaz çiçek": "#F4F1FA" }, not: "M (mor) baskın, m (beyaz) çekinik." },
  eksik: { ad: "Eksik baskınlık", p: ["KK", "KB", "BB"], d: ["KB", "KB"], g: (x) => x.split(""), ph: (x) => x === "KK" ? "Kırmızı" : x === "BB" ? "Beyaz" : "Pembe", c: { "Kırmızı": "#E5383B", Pembe: "#F59BB4", Beyaz: "#F4F1FA" }, not: "Akşamsefasında melezler iki rengin arasında, pembe olur." },
  kan: { ad: "Kan grubu", p: ["AA", "A0", "BB", "B0", "AB", "00"], d: ["A0", "B0"], g: (x) => x.split(""), ph: (x) => x.includes("A") && x.includes("B") ? "AB grubu" : x.includes("A") ? "A grubu" : x.includes("B") ? "B grubu" : "0 grubu", c: { "A grubu": "#E5484D", "B grubu": "#3B82F6", "AB grubu": "#8C6CF0", "0 grubu": "#F5B83D" }, not: "A ve B eş baskın, 0 ikisine de çekinik." },
  xbag: { ad: "X'e bağlı (renk körlüğü)", anne: ["XᴿXᴿ", "XᴿXʳ", "XʳXʳ"], baba: ["XᴿY", "XʳY"], d: ["XᴿXʳ", "XᴿY"], g: (x) => x.match(/X[ᴿʳ]|Y/g), ph: (x) => x.includes("Y") ? x.includes("Xᴿ") ? "Sağlıklı erkek" : "Renk körü erkek" : x.includes("Xᴿ") ? x.includes("Xʳ") ? "Taşıyıcı kız" : "Sağlıklı kız" : "Renk körü kız", c: { "Sağlıklı kız": "#F2A7C3", "Taşıyıcı kız": "#E06C9F", "Renk körü kız": "#8E2457", "Sağlıklı erkek": "#8FBCF5", "Renk körü erkek": "#1D4E9E" }, not: "Renk körlüğü geni (Xʳ) çekiniktir; erkekte tek X olduğu için hemen ortaya çıkar." },
  iki: { ad: "İki karakter", p: ["AABB", "AaBb", "aabb", "Aabb", "aaBb"], d: ["AaBb", "AaBb"], g: (x) => {
    const o = [];
    [x[0], x[1]].forEach((a) => [x[2], x[3]].forEach((b) => o.push(a + b)));
    return o;
  }, ph: (x) => (x.includes("A") ? "Sarı" : "Yeşil") + ", " + (x.includes("B") ? "düz" : "buruşuk"), c: { "Sarı, düz": "#F5C02C", "Sarı, buruşuk": "#C98A1B", "Yeşil, düz": "#4CAF50", "Yeşil, buruşuk": "#1F6B33" }, not: "A sarı, a yeşil; B düz, b buruşuk tohum. Genler ayrı kromozomlarda." }
};
defSim({
  id: "caprazlama",
  aspect: 0.74,
  lead: 'Anne ve babanın genotipini seç. Tablo bütün olasılıkları verir; "100 yavru" düğmesi gerçekte ne çıkabileceğini gösterir.',
  tries: ["Mm × Mm: beyaz çiçekli yavru olasılığı kaç?", "A0 × B0: hangi kan grupları çıkabilir?", "Taşıyıcı anne ve sağlıklı babanın erkek çocuklarının yüzde kaçı renk körü olur?"],
  note: "Mm × Mm: genotip <b>1 : 2 : 1</b>, fenotip <b>3 : 1</b>. AaBb × AaBb: fenotip <b>9 : 3 : 3 : 1</b>. Oranlar her doğum için olasılıktır; önceki çocuklar sonrakini etkilemez.",
  init(S) {
    S.choice("t", "Kalıtım biçimi", Object.keys(KALITIM).map((k) => [k, KALITIM[k].ad]), "mono");
    const row = document.createElement("div");
    row.className = "sc";
    $("#sim-ctl").appendChild(row);
    let par = ["Mm", "Mm"], obs = null, squares = [];
    const norm = (a, b, t) => t === "xbag" ? b === "Y" || a === "Y" ? a === "Y" ? b + a : a + b : a === "Xʳ" && b === "Xᴿ" ? b + a : a + b : t === "iki" ? [a[0] + b[0], a[1] + b[1]].map((p) => p.split("").sort((x, y) => x < y ? -1 : 1).join("")).join("") : t === "eksik" ? a === b ? a + b : "KB" : a + b === "0A" || a + b === "0B" || a + b === "BA" || a + b === "mM" ? b + a : a + b;
    const build = () => {
      const q = KALITIM[S.vals.t], line = (i, n, l) => '<span class="sl-h"><span>'.concat(n, '</span></span><div class="chips">').concat(l.map((x) => '<button type="button" class="fchip'.concat(par[i] === x ? " on" : "", '" data-i="').concat(i, '" data-p="').concat(x, '">').concat(x, "</button>")).join(""), "</div>");
      row.innerHTML = line(0, "Anne", q.anne || q.p) + '<div style="height:10px"></div>' + line(1, "Baba", q.baba || q.p);
      const A = q.g(par[0]), B = q.g(par[1]);
      squares = A.map((a) => B.map((b) => norm(a, b, S.vals.t)));
    };
    row.addEventListener("click", (e) => {
      const b = e.target.closest("[data-p]");
      if (b) {
        par[Number(b.dataset.i)] = b.dataset.p;
        obs = null;
        build();
      }
    });
    S.changed = () => {
      par = KALITIM[S.vals.t].d.slice();
      obs = null;
      build();
    };
    build();
    S.button("100 yavru üret", () => {
      const all = [].concat(...squares), q = KALITIM[S.vals.t];
      obs = {};
      for (let i = 0; i < 100; i++) {
        const f = q.ph(all[Math.floor(Math.random() * all.length)]);
        obs[f] = (obs[f] || 0) + 1;
      }
    }, true);
    const cnt = (l) => {
      const o = {};
      l.forEach((x) => {
        o[x] = (o[x] || 0) + 1;
      });
      return o;
    }, gcd = (a, b) => b ? gcd(b, a % b) : a, ratio = (o, raw) => {
      const v = raw ? Object.values(o) : Object.values(o).sort((a, b) => b - a), d = v.reduce(gcd);
      return v.map((x) => x / d).join(" : ");
    };
    return {
      draw() {
        const g = S.g, c = S.c, q = KALITIM[S.vals.t], A = q.g(par[0]), B = q.g(par[1]), n = B.length, m = A.length, sz = n > 2 ? 112 : 190, x0 = n > 2 ? 122 : 130, y0 = n > 2 ? 128 : 170, all = [].concat(...squares), F = cnt(all.map(q.ph)), G = cnt(all), dk = (h) => {
          const r = hexRgb(h);
          return r[0] * 0.3 + r[1] * 0.59 + r[2] * 0.11 < 140;
        };
        S.text("Baba: " + par[1], x0 + sz * n / 2, 44, { size: 27, align: "center", weight: 900, color: "#2563C9" });
        g.save();
        g.translate(n > 2 ? 22 : 34, y0 + sz * m / 2);
        g.rotate(-Math.PI / 2);
        S.text("Anne: " + par[0], 0, 0, { size: 27, align: "center", base: "middle", weight: 900, color: "#C0366F" });
        g.restore();
        B.forEach((b, j) => {
          S.circle(x0 + sz * (j + 0.5), y0 - 38, 32, c.bg2, "#2563C9", 3);
          S.text(b, x0 + sz * (j + 0.5), y0 - 37, { size: 23, align: "center", base: "middle", weight: 900 });
        });
        A.forEach((a, i) => {
          S.circle(x0 - 36, y0 + sz * (i + 0.5), 32, c.bg2, "#C0366F", 3);
          S.text(a, x0 - 36, y0 + sz * (i + 0.5) + 1, { size: 23, align: "center", base: "middle", weight: 900 });
        });
        squares.forEach((r, i) => r.forEach((z, j) => {
          const col = q.c[q.ph(z)];
          g.fillStyle = col;
          S.rr(x0 + sz * j + 5, y0 + sz * i + 5, sz - 10, sz - 10, 16);
          g.fill();
          g.strokeStyle = c.line;
          g.lineWidth = 2;
          g.stroke();
          S.text(z, x0 + sz * (j + 0.5), y0 + sz * (i + 0.5), { size: n > 2 ? 23 : 32, align: "center", base: "middle", weight: 900, color: dk(col) ? "#fff" : "#261E3A" });
        }));
        const lx = n > 2 ? 598 : 560, w = 960 - lx;
        S.text(obs ? "Fenotip: beklenen ve çıkan" : "Fenotip olasılıkları", lx, 60, { size: 25, weight: 900 });
        Object.keys(F).sort((a, b) => F[b] - F[a]).forEach((f, i) => {
          const y = 92 + i * 116, p = F[f] / all.length, o = obs ? (obs[f] || 0) / 100 : 0;
          S.circle(lx + 13, y + 16, 13, q.c[f], c.line, 2);
          S.text(f, lx + 36, y + 25, { size: 23, weight: 800 });
          S.text("%" + nf(p * 100, 1), 966, y + 25, { size: 23, weight: 900, align: "right" });
          g.fillStyle = c.bg2;
          S.rr(lx, y + 42, w, 18, 9);
          g.fill();
          g.fillStyle = c.brand;
          S.rr(lx, y + 42, Math.max(18, w * p), 18, 9);
          g.fill();
          if (obs) {
            g.fillStyle = "#F59E0B";
            S.rr(lx, y + 64, Math.max(18, w * o), 18, 9);
            g.fill();
            S.text(nf(o * 100, 0) + " yavru", 966, y + 100, { size: 20, color: "#B45309", align: "right", weight: 800 });
          }
        });
        S.kv([["Fenotip oranı", ratio(F), "hl"], ["Genotip oranı", ratio(G, true)], ["Genotipler (sırayla)", Object.keys(G).join(", ")], ["Bilgi", q.not, "wide"]]);
      }
    };
  }
});
defSim({
  id: "fotosentez",
  aspect: 0.62,
  lead: "Su bitkisinin çıkardığı oksijen kabarcıkları fotosentezin hızını gösterir. Hızı, o an en az olan etken belirler.",
  tries: ["Işığı artır: bir yerden sonra hız neden artmıyor? Şimdi karbondioksiti artır.", "Sıcaklığı 45 °C yap: enzimlere ne oldu?", "Yeşil ışığa geç: bitki neden neredeyse durdu?"],
  note: "<b>Minimum yasası:</b> hızı en az bulunan etken sınırlar. En çok <b>mor ve kırmızı</b>, en az <b>yeşil</b> ışıkta hızlanır. Sıcaklık, enzimler üzerinden etkiler; açığa çıkan O₂ <b>sudan</b> gelir.",
  init(S) {
    S.slider("i", "Işık şiddeti", 0, 100, 1, 40, (x) => "%" + x);
    S.slider("co", "Karbondioksit", 0, 100, 1, 60, (x) => "%" + x);
    S.slider("T", "Sıcaklık", 0, 50, 1, 25, (x) => x + " °C");
    S.choice("r", "Işığın rengi", [["beyaz", "Beyaz"], ["mor", "Mor-mavi"], ["kirmizi", "Kırmızı"], ["yesil", "Yeşil"]], "beyaz");
    const RF = { beyaz: [1, "255,236,170"], mor: [1.05, "150,130,255"], kirmizi: [0.95, "255,120,110"], yesil: [0.14, "140,230,140"] }, tf = (T) => T >= 48 ? 0 : clamp(T <= 32 ? 0.12 + 0.88 * Math.pow(T / 32, 1.4) : 1 - Math.pow((T - 32) / 16, 1.7), 0, 1), soft = (a, b) => {
      const k = 0.08;
      return Math.max(0, (a + b - Math.sqrt((a - b) * (a - b) + k * k * 4)) / 2);
    }, rate = (i, co) => i <= 0 || co <= 0 ? 0 : soft(i / 100 * 1.6 * RF[S.vals.r][0], co / 100 * 1.15) * tf(S.vals.T) / 1.1;
    let bub = [], acc = 0;
    return {
      draw(dt) {
        const g = S.g, c = S.c, v = S.vals, R = rate(v.i, v.co), q = RF[v.r];
        const gr = g.createLinearGradient(60, 90, 420, 420);
        gr.addColorStop(0, "rgba(".concat(q[1], ",").concat(0.15 + v.i / 100 * 0.8, ")"));
        gr.addColorStop(1, "rgba(".concat(q[1], ",0)"));
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(66, 70);
        g.lineTo(440, 170);
        g.lineTo(440, 560);
        g.lineTo(120, 560);
        g.fill();
        S.circle(66, 70, 40, "rgb(".concat(q[1], ")"), c.ink2, 4);
        g.fillStyle = c.water;
        g.fillRect(150, 190, 290, 380);
        g.strokeStyle = c.ink;
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(147, 130);
        g.lineTo(147, 573);
        g.lineTo(443, 573);
        g.lineTo(443, 130);
        g.stroke();
        [-62, 0, 62].forEach((dx, s) => {
          g.strokeStyle = "#2E7D32";
          g.lineWidth = 8;
          g.beginPath();
          const top = 330 - s % 2 * 50;
          for (let y = 565; y >= top; y -= 12) y === 565 ? g.moveTo(295 + dx, y) : g.lineTo(295 + dx + Math.sin(y * 0.03 + S.t * 0.8 + s) * 9, y);
          g.stroke();
          for (let y = 545; y > top; y -= 24) {
            const x = 295 + dx + Math.sin(y * 0.03 + S.t * 0.8 + s) * 9;
            g.fillStyle = "#4CAF50";
            [-1, 1].forEach((k) => {
              g.save();
              g.translate(x, y);
              g.rotate(k * 0.95 - Math.PI / 2 * 0);
              g.beginPath();
              g.ellipse(k * 21, 0, 22, 7, 0, 0, 7);
              g.fill();
              g.restore();
            });
          }
        });
        acc += dt * R * 26;
        while (acc > 1) {
          acc--;
          bub.push([295 + (Math.floor(Math.random() * 3) - 1) * 62 + (Math.random() - 0.5) * 20, 330 + Math.random() * 180, 5 + Math.random() * 6]);
        }
        bub = bub.filter((b2) => (b2[1] -= dt * (90 + b2[2] * 8)) > 190);
        bub.forEach((b2) => S.circle(b2[0] + Math.sin(b2[1] * 0.06) * 5, b2[1], b2[2], "rgba(255,255,255,.75)", "#6BA8F5", 2.5));
        S.text("O₂", 295, 172, { size: 26, align: "center", weight: 900, color: "#3B82F6" });
        const A = S.axes([545, 60, 420, 440], [0, 100], [0, 1.1], { gx: 20, gy: 0.22 });
        S.text("fotosentez hızı", 560, 82, { size: 23, color: c.ink2, weight: 800 });
        S.text("ışık şiddeti", 965, 540, { size: 22, color: c.ink2, align: "right", weight: 800 });
        A.plot((x) => rate(x, v.co), c.brand, 7);
        S.circle(A.X(v.i), A.Y(R), 14, "#F59E0B", c.bg, 4);
        const a = v.i / 100 * 1.6 * q[0], b = v.co / 100 * 1.15, t = tf(v.T), lim = R < 5e-3 ? v.i === 0 ? "Işık yok" : v.co === 0 ? "Karbondioksit yok" : v.T >= 48 ? "Sıcaklık: enzimlerin yapısı bozuldu" : "Işık" : t < Math.min(a, b, 0.75) ? "Sıcaklık (enzimler yavaş)" : a < b ? v.r === "yesil" ? "Işığın rengi: yeşil soğurulmaz" : "Işık" : "Karbondioksit";
        S.kv([["Fotosentez hızı", "%" + nf(R * 100, 0), "hl"], ["Hızı sınırlayan", lim], ["Artırmak için", /Işık$|yok$/.test(lim) ? /Karbon/.test(lim) ? "Karbondioksit ver" : "Işığı artır" : /renk/.test(lim) ? "Mor ya da kırmızı ışık kullan" : /Karbon/.test(lim) ? "Karbondioksiti artır" : v.T > 32 ? "Serinlet (en uygunu 30–35 °C)" : "Isıt (en uygunu 30–35 °C)"]]);
      }
    };
  }
});
