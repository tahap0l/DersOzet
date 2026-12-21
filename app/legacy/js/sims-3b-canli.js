/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const seed3 = (n) => {
  let a = n >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};
const HUCRE = {
  cekirdek: ["Çekirdek", "Hücreyi yönetir, kalıtım bilgisini (DNA) taşır.", "Çift zarlı", "Hayvan ve bitki", "#7A5BE0"],
  mito: ["Mitokondri", "Oksijenli solunumla ATP (enerji) üretir. Kendi DNA'sı ve ribozomu vardır.", "Çift zarlı", "Hayvan ve bitki", "#EE6C4D"],
  kloroplast: ["Kloroplast", "Fotosentezle besin üretir. Kendi DNA'sı ve ribozomu vardır.", "Çift zarlı", "Yalnızca bitki (ve algler)", "#3FA34D"],
  er: ["Endoplazmik retikulum", "Madde taşır. Üstünde ribozom varsa granüllü ER, yoksa düz ER denir.", "Tek zarlı", "Hayvan ve bitki", "#5B7BE8"],
  golgi: ["Golgi cisimciği", "Maddeleri paketler ve salgılar.", "Tek zarlı", "Hayvan ve bitki", "#F2A33A"],
  ribozom: ["Ribozom", "Protein sentezler. Bütün hücrelerde (bakteride de) bulunur.", "Zarsız", "Bütün hücreler", "#3D3470"],
  lizozom: ["Lizozom", "Hücre içi sindirim yapar.", "Tek zarlı", "Hayvan", "#D64C8F"],
  koful: ["Koful", "Su, besin ve atık depolar. Bitkide az sayıda ve büyüktür.", "Tek zarlı", "Bitkide büyük, hayvanda küçük", "#6BB7F0"],
  sentrozom: ["Sentrozom", "Hücre bölünürken iğ ipliklerini oluşturur.", "Zarsız", "Hayvan", "#2FA7A0"],
  zar: ["Hücre zarı", "Seçici geçirgendir; madde giriş çıkışını denetler.", "Canlı, esnek", "Bütün hücreler", "#D9739F"],
  duvar: ["Hücre duvarı", "Hücreye şekil ve dayanıklılık verir. Selülozdan oluşur.", "Cansız, tam geçirgen", "Bitki", "#6FAE4E"]
};
defSim({
  id: "hucre",
  lead: 'Hücreyi parmağınla döndür, bir organele dokun ve görevini öğren. Hazır olunca "Beni sına" ile kendini dene.',
  tries: ["Bitki hücresine geç: hangi organeller eklendi, hangileri kayboldu?", "Çift zarlı üç yapıyı bul (ikisinin kendi DNA'sı var).", '"Beni sına" ile adı söylenen organele dokun.'],
  note: "<b>Çift zarlı:</b> çekirdek, mitokondri, kloroplast. <b>Tek zarlı:</b> ER, Golgi, lizozom, koful. <b>Zarsız:</b> ribozom, sentrozom.",
  view: { yaw: 0.35, pitch: 0.95, dist: 11.5, min: 5, max: 18, lo: 0.15, hi: 1.5, auto: false },
  init(S) {
    const T = S.T;
    let parts = {}, sel = "cekirdek", tag = null, quiz = null, names = [];
    const col = (k) => HUCRE[k][4];
    S.choice("tip", "Hücre", [["hayvan", "Hayvan hücresi"], ["bitki", "Bitki hücresi"]], "hayvan");
    S.toggle("ad", "Organel adlarını göster", true);
    const list = document.createElement("div");
    const part = (id, at) => {
      const g = S.group(cell);
      g.userData.id = id;
      if (at) g.position.set(at[0], at[1], at[2]);
      (parts[id] = parts[id] || []).push(g);
      S.pick.push(g);
      return g;
    };
    const M = (id, c, o) => S.mat(c || col(id), Object.assign({ key: id }, o));
    let cell = null;
    const mito = (x, z, r) => {
      const g = part("mito", [x, 0.18, z]);
      g.rotation.y = r;
      const out = S.mesh(new T.SphereGeometry(1, 36, 24, 0, Math.PI * 2, 0.95, Math.PI - 0.95), M("mito", null, { two: true }), null, g);
      out.scale.set(0.62, 0.3, 0.32);
      const inn = S.ball([0.56, 0.2, 0.27], M("mito", "#FFC79A"), [0, -0.03, 0], null, g);
      inn.scale.y = 0.15;
      const p = [];
      for (let i = 0; i <= 18; i++) p.push([-0.44 + i * 0.049, 0.13, (i % 2 ? 0.14 : -0.14) * (1 - Math.pow((i - 9) / 10.5, 2))]);
      S.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => S.V(...q))), 90, 0.032, 8), M("mito", "#C8452B"), null, g);
    };
    const build = () => {
      if (cell) {
        S.clear(cell);
        S.root.remove(cell);
      }
      S.unlabel();
      S.pick.length = 0;
      parts = {};
      names = [];
      cell = S.group();
      const plant = S.vals.tip === "bitki", rnd = seed3(7), taken = [];
      if (plant) {
        const wall = part("duvar"), zar = part("zar"), W = 3.5, D = 2.55, H = 1.5;
        const box = (g, w, h, d, x, y, z, m) => {
          const b = S.mesh(new T.BoxGeometry(w, h, d), m, null, g);
          b.position.set(x, y, z);
        };
        const w1 = M("duvar"), w2 = M("zar", "#CBE5A0");
        [[W * 2 + 0.4, H, 0.2, 0, -H / 2 + 0.12, D + 0.1], [W * 2 + 0.4, H, 0.2, 0, -H / 2 + 0.12, -D - 0.1], [0.2, H, D * 2, W + 0.1, -H / 2 + 0.12, 0], [0.2, H, D * 2, -W - 0.1, -H / 2 + 0.12, 0], [W * 2 + 0.4, 0.2, D * 2 + 0.4, 0, -H + 0.1, 0]].forEach((b) => box(wall, b[0], b[1], b[2], b[3], b[4], b[5], w1));
        [[W * 2, 0.1, 0.1, 0, 0.06, D - 0.05], [W * 2, 0.1, 0.1, 0, 0.06, -D + 0.05], [0.1, 0.1, D * 2, W - 0.05, 0.06, 0], [0.1, 0.1, D * 2, -W + 0.05, 0.06, 0]].forEach((b) => box(zar, b[0], b[1], b[2], b[3], b[4], b[5], w2));
        const cy = S.mesh(new T.PlaneGeometry(W * 2, D * 2), "#EEF7DC", { rough: 0.8 }, cell);
        cy.rotation.x = -Math.PI / 2;
        cy.position.y = -0.02;
      } else {
        const zar = part("zar");
        const bowl = S.mesh(new T.SphereGeometry(3, 60, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M("zar", "#F0B9D0", { two: true, rough: 0.6 }), null, zar);
        bowl.scale.y = 0.55;
        const rim = S.mesh(new T.TorusGeometry(3, 0.1, 14, 90), M("zar"), null, zar);
        rim.rotation.x = Math.PI / 2;
        const cy = S.mesh(new T.CircleGeometry(2.96, 64), "#FCE9F1", { rough: 0.8 }, cell);
        cy.rotation.x = -Math.PI / 2;
        cy.position.y = -0.02;
      }
      const nx = plant ? -2.1 : -0.75, nz = plant ? -1.05 : -0.35, nr = plant ? 0.82 : 1.02;
      const n = part("cekirdek", [nx, 0.12, nz]);
      const shell = S.mesh(new T.SphereGeometry(nr, 44, 30, 0.35, Math.PI * 2 - 1.7), M("cekirdek", null, { two: true }), null, n);
      shell.rotation.y = 2.45;
      S.ball(nr * 0.9, M("cekirdek", "#BBA8F5"), [-0.02, -0.16, -0.02], null, n).scale.y = nr * 0.55;
      S.ball(nr * 0.32, M("cekirdek", "#4A2FA8"), [nr * 0.16, nr * 0.3, nr * 0.42], null, n);
      taken.push([nx, nz, nr + 0.9]);
      const er = part("er", [nx, 0.1, nz]);
      for (let k = 0; k < 3; k++) {
        const r = nr + 0.24 + k * 0.23, a0 = plant ? 0.2 : 2.2 - k * 0.1, a1 = a0 + 2 - k * 0.15, p = [];
        for (let i = 0; i <= 26; i++) {
          const a = lerp(a0, a1, i / 26);
          p.push([Math.cos(a) * r, 0.05 * Math.sin(i * 1.3), Math.sin(a) * r]);
        }
        const tb = S.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map((q) => S.V(...q))), 60, 0.085, 8), M("er"), null, er);
        tb.scale.y = 1.7;
        for (let i = 1; i < 26; i += 2) S.ball(0.045, M("ribozom"), [p[i][0] * 1, 0.18, p[i][2] * 1], null, er);
      }
      const gx = plant ? -2.35 : 1.55, gz = plant ? 1.45 : 1.15, go = part("golgi", [gx, 0.16, gz]);
      go.rotation.y = plant ? 0.4 : 0.7;
      for (let k = 0; k < 5; k++) {
        const m = S.mesh(new T.TorusGeometry(0.62 - k * 0.05, 0.062, 10, 36, 1.9 - k * 0.14), M("golgi"), null, go);
        m.rotation.set(Math.PI / 2, 0, -Math.PI / 2 - (1.9 - k * 0.14) / 2);
        m.position.z = k * 0.15 - 0.3;
        m.scale.z = 1.7;
      }
      [[0.5, 0.55], [-0.5, 0.52], [0.05, 0.72], [0.3, 0.75]].forEach((q) => S.ball(0.08, M("golgi"), [q[0], 0, q[1]], null, go));
      taken.push([gx, gz, 0.95]);
      (plant ? [[-0.55, 1.95, 0.2], [2.7, -2, 0.5]] : [[1.35, -0.75, 0.5], [-1.6, 1.5, -0.6], [0.25, 1.95, 0.15]]).forEach((q) => {
        mito(q[0], q[1], q[2]);
        taken.push([q[0], q[1], 0.75]);
      });
      if (plant) {
        const v = part("koful", [1.05, 0.05, 0.1]);
        S.ball([1.75, 0.62, 1.35], M("koful", null, { op: 0.62 }), null, null, v);
        S.ball([1.6, 0.5, 1.2], M("koful", "#A9D8F8", { op: 0.5 }), null, null, v);
        taken.push([1.05, 0.1, 1.95]);
        [[0.35, -2, 0.1], [1.75, -2.05, -0.1], [0.9, 2.02, 0], [2.6, 1.85, 0.25]].forEach((q) => {
          const c = part("kloroplast", [q[0], 0.16, q[1]]);
          c.rotation.y = q[2];
          const sh = S.mesh(new T.SphereGeometry(1, 34, 22, 0, Math.PI * 2, 0.9, Math.PI - 0.9), M("kloroplast", null, { two: true }), null, c);
          sh.scale.set(0.6, 0.3, 0.36);
          S.ball([0.54, 0.12, 0.31], M("kloroplast", "#A8DA8B"), [0, -0.03, 0], null, c);
          [-0.28, 0, 0.28].forEach((x, i) => {
            for (let k = 0; k < 4; k++) {
              const d = S.mesh(S.geo.cyl, M("kloroplast", "#2A7D38"), null, c);
              d.scale.set(0.105, 0.035, 0.105);
              d.position.set(x, 0.08 + k * 0.048, i === 1 ? 0.06 : -0.04);
            }
          });
          taken.push([q[0], q[1], 0.75]);
        });
      } else {
        [[2.15, 0.15], [-0.35, 1.25], [0.75, 0.45]].forEach((q, i) => {
          const l = part("lizozom", [q[0], 0.14, q[1]]);
          S.ball(0.21, M("lizozom", null, { op: 0.8 }), null, null, l);
          for (let k = 0; k < 5; k++) S.ball(0.045, M("lizozom", "#7D1F52"), [Math.cos(k * 1.26 + i) * 0.1, 0.06, Math.sin(k * 1.26 + i) * 0.1], null, l);
          taken.push([q[0], q[1], 0.4]);
        });
        [[0.95, -1.75], [-2.3, 0.55]].forEach((q) => {
          const k = part("koful", [q[0], 0.1, q[1]]);
          S.ball([0.34, 0.24, 0.34], M("koful", null, { op: 0.75 }), null, null, k);
          taken.push([q[0], q[1], 0.5]);
        });
        const c = part("sentrozom", [0.72, 0.25, -0.62]);
        [0, 1].forEach((k) => {
          const g = S.group(c);
          if (k) {
            g.rotation.z = Math.PI / 2;
            g.position.set(0.3, 0.02, 0.1);
          }
          for (let i = 0; i < 9; i++) {
            const a = i / 9 * Math.PI * 2;
            S.rod([Math.cos(a) * 0.1, -0.18, Math.sin(a) * 0.1], [Math.cos(a) * 0.1, 0.18, Math.sin(a) * 0.1], 0.028, M("sentrozom"), null, g);
          }
        });
        taken.push([0.8, -0.6, 0.5]);
      }
      const rb = part("ribozom");
      let left = 70, guard = 0;
      while (left && guard++ < 900) {
        const x = (rnd() * 2 - 1) * (plant ? 3.3 : 2.8), z = (rnd() * 2 - 1) * (plant ? 2.4 : 2.8);
        if (!plant && Math.hypot(x, z) > 2.75) continue;
        if (taken.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] * 0.95)) continue;
        S.ball(0.05, M("ribozom"), [x, 0.03, z], null, rb);
        left--;
      }
      S.look(plant ? { dist: 13.2, yaw: 0.1, pitch: 1 } : { dist: 9.9, yaw: 0.35, pitch: 0.95 });
      const at = { cekirdek: [nx, nr + 0.42, nz - 0.1], sentrozom: [0.85, 0.3, -1.12], ribozom: plant ? [-1.2, 0.2, 0.4] : [-1.15, 0.2, 2.35], zar: plant ? [0, 0.25, 2.5] : [2.55, 0.25, -1.65], duvar: [3.6, 0.3, -1.2], er: plant ? [-1.35, 0.35, -0.1] : [-2.1, 0.35, -0.9] };
      Object.keys(parts).forEach((id) => {
        const g = parts[id][0];
        names.push([id, S.label(HUCRE[id][0], at[id] || [g.position.x, 0.62, g.position.z], "mini")]);
      });
      if (!parts[sel]) sel = "cekirdek";
      chips();
      show();
    };
    const chips = () => {
      list.className = "sc";
      list.innerHTML = '<span class="sl-h"><span>Organeller</span></span><div class="chips">' + Object.keys(parts).map((id) => '<button type="button" class="fchip" data-o="'.concat(id, '">').concat(esc(HUCRE[id][0]), "</button>")).join("") + "</div>";
    };
    const glow = () => {
      S.scene.traverse((m) => {
        if (!m.isMesh || !m.material.emissive) return;
        let x = m;
        while (x && x.userData.id == null) x = x.parent;
        const on = x && x.userData.id === sel && !quiz;
        m.material.emissive.set(on ? m.material.color : "#000");
        m.material.emissiveIntensity = on ? 0.45 : 0;
      });
      names.forEach(([id, l]) => {
        l.first = id === sel;
        l.on = !quiz && (S.vals.ad || id === sel);
        l.el.classList.toggle("on", id === sel && !quiz);
      });
      list.querySelectorAll("[data-o]").forEach((b) => {
        b.classList.toggle("on", b.dataset.o === sel && !quiz);
        b.disabled = !!quiz;
      });
      S.dirty = true;
    };
    const show = () => {
      if (quiz) {
        S.read('<div class="sim-quiz"><strong>'.concat(esc(HUCRE[quiz.list[quiz.i]][0]), '</strong> hangisi? Modelde dokun. <span class="hint">').concat(quiz.i + 1, "/").concat(quiz.list.length, ", ").concat(quiz.ok, " doğru</span>").concat(quiz.msg ? '<p class="'.concat(quiz.good ? "ok-t" : "no-t", '">').concat(esc(quiz.msg), "</p>") : "", "</div>"));
        glow();
        return;
      }
      const h = HUCRE[sel];
      S.kv([[h[0], h[1], "hl wide"], ["Zar yapısı", h[2]], ["Nerede bulunur?", h[3]]]);
      glow();
    };
    list.addEventListener("click", (e) => {
      const b = e.target.closest("[data-o]");
      if (b && !quiz) {
        sel = b.dataset.o;
        show();
      }
    });
    $("#sim-ctl").appendChild(list);
    const btn = S.button("Beni sına", () => {
      if (quiz) {
        quiz = null;
        btn.textContent = "Beni sına";
        show();
        return;
      }
      const ids = Object.keys(parts).filter((k) => k !== "ribozom");
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      quiz = { list: ids.slice(0, 6), i: 0, ok: 0, msg: "", good: false };
      btn.textContent = "Sınamayı bitir";
      show();
      $("#sim-stage").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, true);
    S.changed = (id) => {
      if (id === "tip") {
        quiz = null;
        btn.textContent = "Beni sına";
        build();
      } else glow();
    };
    build();
    return {
      live: false,
      tap(id) {
        if (!id) return;
        if (!quiz) {
          sel = id;
          show();
          return;
        }
        const want = quiz.list[quiz.i];
        quiz.good = id === want;
        if (quiz.good) quiz.ok++;
        quiz.msg = quiz.good ? "Doğru! ".concat(HUCRE[want][0], ": ").concat(HUCRE[want][1]) : "Orası ".concat(HUCRE[id][0], ". ").concat(HUCRE[want][0], ": ").concat(HUCRE[want][1]);
        quiz.i++;
        if (quiz.i >= quiz.list.length) {
          const q = quiz;
          quiz = null;
          btn.textContent = "Beni sına";
          sel = want;
          show();
          S.read('<div class="sim-quiz"><strong>'.concat(q.list.length, " organelden ").concat(q.ok, " tanesini buldun.</strong> ").concat(q.ok === q.list.length ? "Hepsi doğru!" : "Adlara bakıp bir daha dene.", '<p class="').concat(q.good ? "ok-t" : "no-t", '">').concat(esc(q.msg), "</p></div>"));
          return;
        }
        show();
      }
    };
  }
});
const BAZ = { A: ["#E5484D", "Adenin"], T: ["#F5C02C", "Timin"], G: ["#2FA866", "Guanin"], C: ["#3B82F6", "Sitozin"] }, BAZ_ES = { A: "T", T: "A", G: "C", C: "G" };
defSim({
  id: "dna",
  lead: "Sarmalı döndür. Baz oranını değiştir, zinciri aç ve eşlenmeyi izle.",
  tries: ["Adenin oranını %30 yap: guanin yüzde kaç oldu?", "A–T ve G–C çiftlerinin hidrojen bağlarını say: hangi DNA daha zor açılır?", '"Zinciri aç" kaydırıcısını sona getir: iki yeni DNA oluşur, her birinde bir eski zincir kalır.'],
  note: "A = T ve G = C olduğundan <b>A + G = T + C</b>. A ile T arasında 2, G ile C arasında 3 hidrojen bağı vardır. Eşlenme <b>yarı korunumludur</b>: her yeni DNA'da bir eski, bir yeni zincir bulunur.",
  view: { yaw: 0.4, pitch: 0.12, dist: 12.8, min: 5, max: 20 },
  init(S) {
    const N = 20, dy = 0.36;
    S.slider("a", "Adenin oranı", 10, 40, 5, 30, (x) => "%" + nf(x, 0));
    S.slider("u", "Zinciri aç ve eşle", 0, 100, 1, 0, (x) => "%" + nf(x, 0));
    const g = S.group();
    let seq = [], pairs = [], strands = [];
    const mkSeq = () => {
      const at2 = Math.round(N * S.vals.a / 50), l = [];
      for (let i = 0; i < N; i++) l.push(i < at2 ? "A" : "G");
      const r = seed3(11);
      for (let i = N - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [l[i], l[j]] = [l[j], l[i]];
      }
      seq = l.map((x) => r() < 0.5 ? BAZ_ES[x] : x);
    };
    const build = () => {
      S.clear(g);
      S.unlabel();
      mkSeq();
      pairs = seq.map((b) => {
        const e = BAZ_ES[b], one = (k, op) => S.mesh(S.geo.cyl, BAZ[k][0], op, g);
        return { b, e, l: one(b), r: one(e), nl: one(e, { glow: 0.25 }), nr: one(b, { glow: 0.25 }), h: (b === "A" || b === "T" ? [-1, 1] : [-1, 0, 1]).map((k) => [k, S.mesh(S.geo.cyl, S.c.dark ? "#FFFFFF" : "#8E86A8", null, g)]) };
      });
      strands = [];
    };
    const at = (i) => {
      const f = S.vals.u / 100 * (N + 6), u = clamp((f - (N - 1 - i)) / 5, 0, 1), e = u * u * (3 - 2 * u), th = i * Math.PI / 5 * (1 - e * 0.35);
      return { y: (i - (N - 1) / 2) * dy, th, e, off: e * 1.75 };
    };
    const layout = () => {
      strands.forEach((m) => {
        m.geometry.dispose();
        g.remove(m);
      });
      strands = [];
      const R = 1.12, L = [], Rr = [], NL = [], NR = [];
      g.scale.setScalar(1 - S.vals.u / 100 * 0.2);
      pairs.forEach((p, i) => {
        const q = at(i), c = Math.cos(q.th), s = Math.sin(q.th), P = (sx, r) => [sx * q.off + c * r, q.y, s * r];
        const a = P(-1, -R), b = P(1, R), m1 = P(-1, -0.09), m2 = P(1, 0.09);
        L.push(a);
        Rr.push(b);
        S.setRod(p.l, a, m1, 0.1);
        S.setRod(p.r, m2, b, 0.1);
        const on = q.e > 0.55, k = clamp((q.e - 0.55) / 0.45, 0, 1);
        p.nl.visible = p.nr.visible = on;
        if (on) {
          const nb = P(-1, 0.09 + (R - 0.09) * k), na = P(1, -0.09 - (R - 0.09) * k);
          S.setRod(p.nl, P(-1, 0.09), nb, 0.1);
          S.setRod(p.nr, na, P(1, -0.09), 0.1);
          if (k > 0.95) {
            NL.push(nb);
            NR.push(na);
          }
        }
        p.h.forEach(([k2, m]) => {
          m.visible = q.e < 0.05;
          const z = k2 * 0.055;
          S.setRod(m, [c * -0.09 - s * z, q.y + z * 0.4, s * -0.09 + c * z], [c * 0.09 - s * z, q.y + z * 0.4, s * 0.09 + c * z], 0.014);
        });
      });
      const old1 = "#7C5CE6", old2 = "#9B7BF0", nw = "#F28BB2", tb = (p, c) => {
        if (p.length > 2) strands.push(S.tube(p, 0.13, c, { seg: p.length * 5 }, g));
      };
      tb(L, old1);
      tb(Rr, old2);
      tb(NL, nw);
      tb(NR, nw);
    };
    const info = () => {
      const at2 = seq.filter((x) => x === "A" || x === "T").length, gc = N - at2, A = S.vals.a, u = S.vals.u;
      S.kv([
        ["Adenin = Timin", "%".concat(nf(A, 0), " = %").concat(nf(A, 0))],
        ["Guanin = Sitozin", "%".concat(nf(50 - A, 0), " = %").concat(nf(50 - A, 0)), "hl"],
        ["Hidrojen bağı", "".concat(at2, "·2 + ").concat(gc, "·3 = ").concat(at2 * 2 + gc * 3)],
        ["Durum", u === 0 ? "Çift sarmal" : u < 95 ? "Zincir açılıyor, eşleniyor" : "İki yeni DNA (yarı korunumlu)"],
        ["Renkler", Object.keys(BAZ).map((k) => '<span class="dot3" style="background:'.concat(BAZ[k][0], '"></span>').concat(k)).join(" ") + ' <span class="dot3" style="background:#F28BB2"></span>yeni zincir', "wide"]
      ]);
    };
    S.changed = (id) => {
      if (id === "a") build();
      layout();
      info();
    };
    build();
    layout();
    info();
    return { live: false };
  }
});
const EVRE = {
  mitoz: [
    ["İnterfaz", "DNA eşlenir, hücre bölünmeye hazırlanır.", "4 (2n)", "1 hücre"],
    ["Profaz", "Kromatin iplikler kısalıp kalınlaşır, kromozomlar görünür. Çekirdek zarı erir, iğ iplikleri oluşur.", "4 (2n)", "1 hücre"],
    ["Metafaz", "Kromozomlar hücrenin ortasında tek sıra dizilir. En net bu evrede görülürler.", "4 (2n)", "1 hücre"],
    ["Anafaz", "Kardeş kromatitler ayrılır, zıt kutuplara çekilir. Kromozom sayısı kısa süreliğine iki katına çıkar.", "8 (4n)", "1 hücre"],
    ["Telofaz ve sitokinez", "Çekirdek zarları oluşur, sitoplazma bölünür. İki hücre birbirinin ve ana hücrenin aynısıdır.", "4 (2n)", "2 hücre"]
  ],
  mayoz: [
    ["İnterfaz", "DNA bir kez eşlenir.", "4 (2n)", "1 hücre"],
    ["Profaz I", "Homolog kromozomlar yan yana gelir, parça değişimi (krossing over) olur: çeşitlilik artar.", "4 (2n)", "1 hücre"],
    ["Metafaz I", "Homolog çiftler ortada karşılıklı, çift sıra dizilir.", "4 (2n)", "1 hücre"],
    ["Anafaz I", "Homolog kromozomlar ayrılır; kardeş kromatitler hâlâ birliktedir. Sayı burada yarıya iner.", "2 + 2", "1 hücre"],
    ["Telofaz I", "İki hücre oluşur. Her birinde 2 kromozom (n) vardır.", "2 (n)", "2 hücre"],
    ["Metafaz II", "Kromozomlar her hücrenin ortasında tek sıra dizilir. DNA yeniden eşlenmez.", "2 (n)", "2 hücre"],
    ["Anafaz II", "Bu kez kardeş kromatitler ayrılır.", "2 + 2", "2 hücre"],
    ["Telofaz II", "Dört hücre oluşur; hepsi n kromozomlu ve genetik olarak birbirinden farklıdır.", "2 (n)", "4 hücre"]
  ]
};
defSim({
  id: "bolunme",
  lead: "2n = 4 kromozomlu bir hücrenin bölünmesini evre evre izle. Kırmızılar anneden, maviler babadan gelen kromozomlar.",
  tries: ["Mitozu oynat: iki hücredeki kromozomlar aynı mı?", "Mayoza geç: homolog kromozomlar hangi evrede ayrılıyor?", "Mayoz sonunda oluşan dört hücrenin renklerini karşılaştır."],
  note: "<b>Mitoz:</b> 1 bölünme, 2 hücre, sayı değişmez (2n → 2n). <b>Mayoz:</b> 2 bölünme, 4 hücre, sayı yarıya iner (2n → n). Homologlar <b>Anafaz I</b>'de, kardeş kromatitler <b>Anafaz II</b>'de ayrılır.",
  view: { yaw: 0.1, pitch: 0.12, dist: 13, min: 6, max: 20, auto: false },
  aspect: 0.72,
  init(S) {
    let play = false;
    S.choice("mod", "Bölünme", [["mitoz", "Mitoz"], ["mayoz", "Mayoz"]], "mitoz");
    const steps = () => EVRE[S.vals.mod].length - 1;
    S.slider("e", "Evre", 0, 100, 0.5, 0, (x) => EVRE[S.vals.mod || "mitoz"][Math.round(x / 100 * (EVRE[S.vals.mod || "mitoz"].length - 1))][0]);
    const btn = S.button("Oynat", () => {
      play = !play;
      if (play && S.vals.e >= 100) S.set_e(0);
      btn.textContent = play ? "Durdur" : "Oynat";
      S.dirty = true;
    }, true);
    const RED = "#E5484D", BLUE = "#3B82F6", chr = [];
    for (let p = 0; p < 2; p++) for (let h = 0; h < 2; h++) for (let s = 0; s < 2; s++) {
      const g = S.group(), L = p ? 0.42 : 0.72, k = s ? 1 : -1, c = h ? BLUE : RED;
      S.tube([[k * 0.17, L, 0], [k * 0.07, L * 0.45, 0], [0, 0, 0], [k * 0.07, -L * 0.45, 0], [k * 0.17, -L, 0]], 0.092, c, { seg: 26 }, g);
      [L, -L].forEach((y) => S.ball(0.092, c, [k * 0.17, y, 0], null, g));
      const tip = S.group(g);
      S.tube([[k * 0.172, L * 1.02, 0], [k * 0.13, L * 0.76, 0], [k * 0.095, L * 0.6, 0]], 0.1, h ? RED : BLUE, { seg: 10 }, tip);
      S.ball(0.1, h ? RED : BLUE, [k * 0.172, L * 1.02, 0], null, tip);
      chr.push({ g, p, h, s, k, tip, cross: h === 0 && s === 1 || h === 1 && s === 0 });
      S.ball(0.1, "#4A3F8F", [0, 0, 0], null, g);
    }
    const wool = [RED, BLUE, RED, BLUE].map((c, i) => {
      const r = seed3(21 + i * 7), p = [];
      for (let n = 0; n < 16; n++) {
        const a = r() * 6.283, b = Math.acos(2 * r() - 1), q = 0.35 + r() * 0.72;
        p.push([Math.sin(b) * Math.cos(a) * q, Math.sin(b) * Math.sin(a) * q, Math.cos(b) * q * 0.8]);
      }
      return S.tube(p, 0.03, c, { seg: 130 });
    });
    const cells = [0, 1, 2, 3].map(() => S.ball(1, S.mat("#9AD0C2", { op: 0.2 }))), nucs = [0, 1, 2, 3].map(() => S.ball(1, S.mat("#8C6CF0", { op: 0.28 })));
    const poles = [0, 1].map(() => S.ball(0.13, "#F2A33A")), fib = chr.map(() => S.rod([0, 0, 0], [0, 1, 0], 0.012, "#F2A33A", { op: 0.7 }));
    const rnd = seed3(5), home = chr.map(() => 0);
    for (let i = 0; i < 8; i += 2) {
      const a = i / 8 * Math.PI * 2 + 0.6;
      home[i] = home[i + 1] = [Math.cos(a) * 0.62, Math.sin(a) * 0.62, rnd() * 0.5 - 0.25, rnd() * 3];
    }
    const at = (mod, f, c, i) => {
      const q = home[i], sp = c.k * 0.045, row = [1.42, -0.4, 0.52, -1.3][c.p * 2 + c.h];
      if (mod === "mitoz") {
        if (f === 0) return [q[0], q[1], q[2], q[3], 0.55];
        if (f === 1) return [q[0] * 1.5 + sp, q[1] * 1.5, q[2], q[3] * 0.6, 0.85];
        if (f === 2) return [sp, row, 0, 0, 0.78];
        if (f === 3) return [c.k * 1.25, row * 0.82, 0, c.k * 0.2, 0.78];
        return [c.k * 2.1 + (c.p ? 0.3 : -0.3), (c.h ? -1 : 1) * (c.p ? 0.36 : 0.44), 0, c.k * 0.15 + (c.p ? 0.5 : 0), 0.56];
      }
      const y = c.p ? -0.75 : 0.65, side = c.h ? 1 : -1, sd = c.p ? -side : side;
      if (f === 0) return [q[0], q[1], q[2], q[3], 0.55];
      if (f === 1) return [sd * 0.27 + sp, y, 0, 0, 1];
      if (f === 2) return [sd * 0.34 + sp, y, 0, 0, 1];
      if (f === 3) return [sd * 1.4 + sp, y * 0.85, 0, 0, 1];
      if (f === 4) return [sd * 2.05 + (c.p ? 0.4 : -0.36) + sp, 0, 0, 0, 0.8];
      const x = sd * 2.05 + (c.p ? 0.62 : -0.44);
      if (f === 5) return [x, c.k * 0.045, 0, Math.PI / 2, 0.8];
      if (f === 6) return [x, c.k * 0.85, 0, Math.PI / 2, 0.76];
      return [sd * 2.05 + (c.p ? 0.24 : -0.24), c.k * 1.4, 0, Math.PI / 2 * 0, 0.6];
    };
    const cellAt = (mod, f, i) => {
      if (mod === "mitoz") return f < 3 ? [0, 0, 2.3, i === 0] : f === 3 ? [i % 2 ? 0.75 : -0.75, 0, 2, i < 2] : [i % 2 ? 2.1 : -2.1, 0, 1.6, i < 2];
      const x = i % 2 ? 1 : -1, y = i < 2 ? 1 : -1;
      if (f < 3) return [0, 0, 2.3, i === 0];
      if (f === 3) return [x * 0.8, 0, 2, i < 2];
      if (f < 6) return [x * 2.05, 0, 1.6, i < 2];
      if (f === 6) return [x * 2.05, y * 0.5, 1.45, true];
      return [x * 2.05, y * 1.4, 1.12, true];
    };
    const nucOn = (mod, f) => mod === "mitoz" ? f === 0 ? 1 : f === 4 ? 1 : 0 : f === 0 || f === 4 || f === 7 ? 1 : 0;
    const info = () => {
      const e = EVRE[S.vals.mod], i = Math.round(S.vals.e / 100 * steps()), x = e[i];
      S.kv([["".concat(i + 1, ". ").concat(x[0]), x[1], "hl wide"], ["Kromozom sayısı", x[2]], ["Hücre sayısı", x[3]]]);
    };
    const pose = () => {
      const mod = S.vals.mod, n = steps(), x = S.vals.e / 100 * n, f = Math.min(n - 1, Math.floor(x)), r = x - f, k = r * r * (3 - 2 * r);
      const mix = (a, b) => a.map((v, i) => typeof v === "number" ? lerp(v, b[i], k) : v);
      chr.forEach((c, i) => {
        const q = mix(at(mod, f, c, i), at(mod, f + 1, c, i));
        c.g.position.set(q[0], q[1], q[2]);
        c.g.rotation.z = q[3];
        c.g.scale.setScalar(q[4]);
        c.tip.visible = mod === "mayoz" && c.cross && x > 1.15;
      });
      const seenAt = cellAt(mod, r > 0.02 ? f + 1 : f, 0) && [0, 1, 2, 3].map((i) => cellAt(mod, r > 0.02 ? f + 1 : f, i)[3]);
      cells.forEach((m, i) => {
        const a = cellAt(mod, f, i), b = cellAt(mod, f + 1, i);
        m.visible = seenAt[i];
        m.position.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), 0);
        m.scale.setScalar(lerp(a[2], b[2], k));
      });
      const thread = x < 0.5;
      wool.forEach((m) => {
        m.visible = thread;
      });
      chr.forEach((c) => {
        c.g.visible = !thread;
      });
      const no = lerp(nucOn(mod, f), nucOn(mod, f + 1), k);
      nucs.forEach((m, i) => {
        m.visible = cells[i].visible && no > 0.35 && !(x > 0.6 && x < 2);
        m.position.copy(cells[i].position);
        m.scale.setScalar(cells[i].scale.x * 0.62 * no);
      });
      let ex = 0, ey = 0;
      cells.forEach((m) => {
        if (m.visible) {
          ex = Math.max(ex, Math.abs(m.position.x) + m.scale.x);
          ey = Math.max(ey, Math.abs(m.position.y) + m.scale.x);
        }
      });
      S.root.scale.setScalar(Math.min(4.6 / ex, 3.45 / ey));
      const m1 = mod === "mitoz", spin = m1 ? x > 0.8 && x < 3.6 : x > 0.8 && x < 3.6, pr = spin ? lerp(1, 2, clamp(x - 0.8, 0, 1)) + clamp(x - 2, 0, 1) * 0.5 : 0;
      poles.forEach((m, i) => {
        m.visible = spin;
        m.position.set((i ? 1 : -1) * pr, 0, 0);
      });
      chr.forEach((c, i) => {
        const on = spin && x > 1.5, side = m1 ? c.k : (c.p ? -1 : 1) * (c.h ? 1 : -1);
        fib[i].visible = on;
        if (on) S.setRod(fib[i], [side * pr, 0, 0], [c.g.position.x, c.g.position.y, 0], 0.014);
      });
    };
    S.changed = (id) => {
      if (id === "mod") {
        S.set_e(0);
        play = false;
        btn.textContent = "Oynat";
      }
      if (id === "e" && play) {
        play = false;
        btn.textContent = "Oynat";
      }
      pose();
      info();
    };
    pose();
    info();
    return {
      live: () => play,
      draw(dt) {
        if (!play) return;
        const v = Math.min(100, S.vals.e + dt * 100 / (steps() * 2.6));
        S.set_e(v);
        pose();
        info();
        if (v >= 100) {
          play = false;
          btn.textContent = "Baştan oynat";
        }
      }
    };
  }
});
