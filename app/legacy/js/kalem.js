/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const PAGE_W = 1e3, PAGE_H = 1414;
const INKS = ["#1F1A2E", "#2F5BEA", "#D7263D", "#1E9E5A", "#7C4DFF"];
const MARKS = ["#FFE45C", "#FF9EC0", "#9BE7FF"];
const SIZES = { pen: [4, 7, 12], mark: [22, 32, 44], sil: [12, 22, 40] };
const PAD = { tool: "pen", ink: 0, mark: 0, own: "#E8710A", size: 1, finger: null, penSeen: false, tab: null };
const PENS = {};
let penSon = "";
const penInk = () => PAD.ink === INKS.length ? PAD.own : INKS[PAD.ink];
function wFor(pr) {
  return 0.45 + pr / 100 * 0.9;
}
function drawSeg(g, s, i, k, last) {
  const p = s.p, x0 = p[i - 3], y0 = p[i - 2], x1 = p[i], y1 = p[i + 1];
  if (s.t === "mark") {
    g.lineWidth = s.w * k;
    g.beginPath();
    g.moveTo(x0 * k, y0 * k);
    g.lineTo(x1 * k, y1 * k);
    g.stroke();
    return;
  }
  const mx0 = i >= 6 ? (p[i - 6] + x0) / 2 : x0, my0 = i >= 6 ? (p[i - 5] + y0) / 2 : y0, mx1 = last ? x1 : (x0 + x1) / 2, my1 = last ? y1 : (y0 + y1) / 2;
  g.lineWidth = Math.max(0.6, s.w * k * wFor((p[i - 1] + p[i + 2]) / 2));
  g.beginPath();
  g.moveTo(mx0 * k, my0 * k);
  g.quadraticCurveTo(x0 * k, y0 * k, mx1 * k, my1 * k);
  g.stroke();
}
function drawDot(g, s, k) {
  const p = s.p;
  g.fillStyle = s.c;
  g.beginPath();
  g.arc(p[0] * k, p[1] * k, Math.max(0.6, s.w * k * (s.t === "mark" ? 1 : wFor(p[2])) / 2), 0, Math.PI * 2);
  g.fill();
}
function drawStroke(g, s, k) {
  const p = s.p;
  if (!p || p.length < 3) return;
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = s.c;
  if (s.t === "mark") {
    g.globalAlpha = 0.38;
    g.globalCompositeOperation = "multiply";
  }
  if (p.length === 3) drawDot(g, s, k);
  else if (s.t === "mark") {
    g.lineWidth = s.w * k;
    g.beginPath();
    g.moveTo(p[0] * k, p[1] * k);
    for (let i = 3; i < p.length; i += 3) g.lineTo(p[i] * k, p[i + 1] * k);
    g.stroke();
  } else for (let i = 3; i < p.length; i += 3) drawSeg(g, s, i, k, i + 3 >= p.length);
  g.restore();
}
function strokeNear(s, x, y, r) {
  const p = s.p, rr = (r + s.w / 2) * (r + s.w / 2);
  if (p.length === 3) return (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y) < rr;
  for (let i = 3; i < p.length; i += 3) {
    const ax = p[i - 3], ay = p[i - 2], bx = p[i] - ax, by = p[i + 1] - ay, u = bx || by ? Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by))) : 0, dx = ax + u * bx - x, dy = ay + u * by - y;
    if (dx * dx + dy * dy < rr) return true;
  }
  return false;
}
function shapeFit(p) {
  const n = p.length / 3;
  if (n < 5) return null;
  const pr = p[Math.floor(n / 2) * 3 + 2], x0 = p[0], y0 = p[1], x1 = p[p.length - 3], y1 = p[p.length - 2];
  let len = 0, ax = x0, bx = x0, ay = y0, by = y0;
  for (let i = 0; i < p.length; i += 3) {
    if (i) len += Math.hypot(p[i] - p[i - 3], p[i + 1] - p[i - 2]);
    ax = Math.min(ax, p[i]);
    bx = Math.max(bx, p[i]);
    ay = Math.min(ay, p[i + 1]);
    by = Math.max(by, p[i + 1]);
  }
  const kir = Math.hypot(x1 - x0, y1 - y0);
  if (len < 50) return null;
  if (kir > len * 0.25) {
    let sap = 0;
    for (let i = 0; i < p.length; i += 3) sap = Math.max(sap, Math.abs((x1 - x0) * (y0 - p[i + 1]) - (x0 - p[i]) * (y1 - y0)) / kir);
    return sap < len * 0.12 ? { t: "line", p: [x0, y0, pr, x1, y1, pr] } : null;
  }
  const cx = (ax + bx) / 2, cy = (ay + by) / 2, rx = (bx - ax) / 2, ry = (by - ay) / 2;
  if (rx < 12 || ry < 12) return null;
  let e = 0, r = 0;
  for (let i = 0; i < p.length; i += 3) {
    const dx = Math.abs(p[i] - cx) / rx, dy = Math.abs(p[i + 1] - cy) / ry;
    e += Math.abs(Math.hypot(dx, dy) - 1);
    r += Math.min(1 - dx, 1 - dy);
  }
  e /= n;
  r /= n;
  if (Math.min(e, r) > 0.16) return null;
  const q = [], ko = (v) => Math.round(v * 10) / 10;
  if (r < e) [[ax, ay], [bx, ay], [bx, by], [ax, by], [ax, ay]].forEach(([x, y], j, a) => {
    q.push(ko(x), ko(y), pr);
    if (a[j + 1]) for (let u = 0.04; u < 1; u += 0.92) q.push(ko(x + (a[j + 1][0] - x) * u), ko(y + (a[j + 1][1] - y) * u), pr);
  });
  else {
    const yk = Math.abs(rx - ry) < Math.max(rx, ry) * 0.12, R = (rx + ry) / 2;
    for (let j = 0; j <= 56; j++) {
      const a = j / 56 * Math.PI * 2;
      q.push(ko(cx + (yk ? R : rx) * Math.cos(a)), ko(cy + (yk ? R : ry) * Math.sin(a)), pr);
    }
  }
  return { t: "shape", p: q };
}
function penStack(key, o) {
  if (PENS[key]) PENS[key].stop();
  const wrap = o.wrap, kut = wrap.parentElement, els = $$(".page", wrap), H = o.hist || { undo: [], redo: [] }, CTX = {}, K = {};
  const live = document.createElement("canvas"), lg = live.getContext("2d");
  live.className = "pg-live";
  const halka = document.createElement("div");
  halka.className = "pg-sil";
  halka.hidden = true;
  const parmak = /* @__PURE__ */ new Map(), io = "IntersectionObserver" in window;
  let z = o.zoom || 1, W = 0, cur = null, gest = null, penAt = 0, fl = 0, zt = 0, dead = false, sayfa = -1;
  const oran = (i) => o.oran ? o.oran(i) : PAGE_H / PAGE_W;
  const tel = matchMedia("(pointer: coarse)").matches;
  function boy() {
    const cs = getComputedStyle(kut), ic = kut.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    wrap.style.width = Math.round(Math.min(ic, o.enGenis || 900) * z) + "px";
    W = els.length ? els[0].clientWidth : 0;
    wrap.style.setProperty("--u", W / 100 + "px");
    els.forEach((el, i) => {
      el.style.height = Math.round(W * oran(i)) + "px";
    });
  }
  function ac(i) {
    const el = els[i], c = el && el.querySelector("canvas:not(.pg-b):not(.pg-live)");
    if (!c || !W) return;
    const h = W * oran(i), q = Math.min(2, window.devicePixelRatio || 1, Math.sqrt((tel ? 7e6 : 12e6) / (W * h))), cw = Math.round(W * q), ch = Math.round(h * q);
    if (!CTX[i] || c.width !== cw || c.height !== ch) {
      c.width = cw;
      c.height = ch;
      CTX[i] = c.getContext("2d");
      K[i] = cw / PAGE_W;
    }
    ciz(i);
    if (o.alt) o.alt(i, el.querySelector(".pg-b"), W, h, q);
  }
  function kapat(i) {
    if (!CTX[i] || cur && cur.i === i) return;
    const c = CTX[i].canvas;
    c.width = c.height = 1;
    delete CTX[i];
    if (o.alt) {
      const b = els[i].querySelector(".pg-b");
      if (b) {
        b.width = b.height = 1;
        b.dataset.w = "";
      }
    }
  }
  function ciz(i) {
    const g = CTX[i];
    if (!g) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    if (o.arka) o.arka(g, i, K[i]);
    o.strokes().forEach((s) => {
      if ((s.g || 0) === i) drawStroke(g, s, K[i]);
    });
  }
  const tazele = () => {
    if (!dead) {
      boy();
      Object.keys(CTX).forEach((i) => ac(Number(i)));
    }
  };
  boy();
  const goz = io ? new IntersectionObserver((l) => l.forEach((e) => {
    const i = els.indexOf(e.target);
    e.isIntersecting ? ac(i) : kapat(i);
  }), { root: o.pane ? kut : null, rootMargin: "60% 0px" }) : null;
  els.forEach((el, i) => goz ? goz.observe(el) : ac(i));
  let rt = 0;
  const ro = new ResizeObserver(() => {
    if (dead || !kut.clientWidth) return;
    const w0 = W;
    boy();
    if (Math.abs(W - w0) < 1) return;
    clearTimeout(rt);
    rt = setTimeout(tazele, w0 ? 140 : 0);
  });
  ro.observe(kut);
  const kaydir = (dx, dy) => {
    kut.scrollLeft += dx;
    if (o.pane) kut.scrollTop += dy;
    else window.scrollBy(0, dy);
  };
  function yakin(nz, cx, cy) {
    nz = Math.max(1, Math.min(o.enCok || 3, nz));
    if (Math.abs(nz - z) < 4e-3) return;
    const r0 = wrap.getBoundingClientRect();
    if (cx == null) {
      const k = kut.getBoundingClientRect();
      cx = k.left + k.width / 2;
      cy = Math.max(k.top, 0) + Math.min(k.height, innerHeight) / 2;
    }
    const fx = (cx - r0.left) / r0.width, fy = (cy - r0.top) / r0.height;
    z = nz;
    boy();
    const r1 = wrap.getBoundingClientRect();
    kaydir(r1.left + fx * r1.width - cx, r1.top + fy * r1.height - cy);
    clearTimeout(zt);
    zt = setTimeout(() => {
      tazele();
      if (o.zoomed) o.zoomed(z);
    }, 170);
    yuzde();
  }
  const yuzde = () => {
    const b = o.pane || wrap.closest("[data-pen]") ? $(".pt-z", wrap.closest("[data-pen]") || document) : null;
    if (b) b.textContent = Math.round(z * 100) + "%";
  };
  function gor() {
    if (!o.seen || dead) return;
    const k = o.pane ? kut.getBoundingClientRect() : { top: 0, height: innerHeight }, y = k.top + k.height * 0.4;
    let s = 0;
    for (let i = 0; i < els.length; i++) {
      if (els[i].getBoundingClientRect().top <= y) s = i;
      else break;
    }
    if (s !== sayfa) {
      sayfa = s;
      o.seen(s);
    }
  }
  const kaynak = o.pane ? kut : window;
  let gt = 0;
  const onScroll = () => {
    if (!gt) gt = setTimeout(() => {
      gt = 0;
      gor();
    }, 120);
  };
  kaynak.addEventListener("scroll", onScroll, { passive: true });
  function savrul(v) {
    cancelAnimationFrame(fl);
    let t0 = performance.now();
    const adim = (t) => {
      const dt = Math.min(40, t - t0);
      t0 = t;
      kaydir(0, v * dt);
      v *= Math.pow(0.996, dt);
      if (Math.abs(v) > 0.03 && !dead) fl = requestAnimationFrame(adim);
    };
    fl = requestAnimationFrame(adim);
  }
  const yer = (e, r) => {
    const k = PAGE_W / r.width, q = z > 1.4 ? 10 : 1;
    return [Math.round((e.clientX - r.left) * k * q) / q, Math.round((e.clientY - r.top) * k * q) / q, Math.round((e.pointerType === "pen" && e.pressure ? e.pressure : 0.5) * 100)];
  };
  function katman(el, i, s) {
    const c = CTX[i].canvas;
    if (live.width !== c.width || live.height !== c.height) {
      live.width = c.width;
      live.height = c.height;
    } else lg.clearRect(0, 0, live.width, live.height);
    if (live.parentElement !== el) el.appendChild(live);
    live.style.opacity = s.t === "mark" ? 0.38 : 1;
    live.style.mixBlendMode = s.t === "mark" ? "multiply" : "normal";
    lg.lineCap = lg.lineJoin = "round";
    lg.strokeStyle = s.c;
  }
  function buyut() {
    const s = cur.s, k = K[cur.i];
    for (; cur.j < s.p.length; cur.j += 3) cur.j ? drawSeg(lg, s, cur.j, k, true) : drawDot(lg, s, k);
  }
  function yenile() {
    lg.clearRect(0, 0, live.width, live.height);
    cur.j = 0;
    const s = cur.s, k = K[cur.i];
    if (s.p.length === 3) drawDot(lg, s, k);
    else for (let i = 3; i < s.p.length; i += 3) drawSeg(lg, s, i, k, i + 3 >= s.p.length);
    cur.j = s.p.length;
  }
  function duzelt() {
    if (!cur || !cur.s || cur.sek) return;
    const f = shapeFit(cur.s.p);
    if (!f) return;
    cur.s.p = f.p;
    cur.sek = f.t;
    yenile();
    try {
      if (navigator.vibrate) navigator.vibrate(12);
    } catch (e) {
    }
  }
  function sil(e) {
    const r = SIZES.sil[PAD.size] / z, q = yer(e, cur.r), i = cur.i, l = o.strokes(), kal = l.filter((s) => (s.g || 0) !== i || o.silinir && !o.silinir(s) || !strokeNear(s, q[0], q[1], r) || !(cur.gone.push(s) > 0));
    if (kal.length !== l.length) {
      o.set(kal);
      ciz(i);
    }
    halka.hidden = false;
    const el = els[i], b = cur.r;
    if (halka.parentElement !== el) el.appendChild(halka);
    const d = r * 2 * b.width / PAGE_W;
    halka.style.cssText = "width:".concat(d, "px;height:").concat(d, "px;transform:translate(").concat(e.clientX - b.left - d / 2, "px,").concat(e.clientY - b.top - d / 2, "px)");
  }
  function basla(e, el) {
    const i = Number(el.dataset.pg), pen = e.pointerType === "pen";
    if (!CTX[i]) ac(i);
    if (!CTX[i]) return;
    const silgi = PAD.tool === "erase" || pen && (e.buttons & 34) > 0, mark = PAD.tool === "mark";
    cur = { id: e.pointerId, pen, i, r: el.getBoundingClientRect(), at: Date.now(), j: 0, gone: [] };
    penSon = key;
    if (silgi) {
      cur.sil = true;
      sil(e);
      return;
    }
    cur.s = { g: i, t: mark ? "mark" : "pen", c: mark ? MARKS[PAD.mark] : penInk(), w: SIZES[mark ? "mark" : "pen"][PAD.size], p: yer(e, cur.r) };
    katman(el, i, cur.s);
    buyut();
    if (o.yay) o.yay("bas", cur.s);
  }
  function surdur(e) {
    if (cur.sil) {
      (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(sil);
      return;
    }
    const p = cur.s.p, l = e.getCoalescedEvents ? e.getCoalescedEvents() : [], en = 4 / (z * z);
    let ek = false;
    if (cur.sek) {
      if (cur.sek === "line") {
        const q = yer(e, cur.r);
        p[3] = q[0];
        p[4] = q[1];
        yenile();
      }
      return;
    }
    (l.length ? l : [e]).forEach((ev) => {
      const q = yer(ev, cur.r), dx = q[0] - p[p.length - 3], dy = q[1] - p[p.length - 2];
      if (dx * dx + dy * dy >= en) {
        p.push(q[0], q[1], q[2]);
        ek = true;
      }
    });
    if (!ek) return;
    buyut();
    if (o.yay) o.yay("sur", cur.s);
    clearTimeout(cur.h);
    cur.h = setTimeout(duzelt, 520);
  }
  function bitir(iptal) {
    const c = cur;
    cur = null;
    if (!c) return;
    clearTimeout(c.h);
    halka.hidden = true;
    if (c.sil) {
      if (c.gone.length) {
        H.undo.push({ t: "erase", s: c.gone });
        H.redo.length = 0;
        if (o.yay) o.yay("sil", c.gone);
        degisti();
      }
      return;
    }
    lg.clearRect(0, 0, live.width, live.height);
    if (iptal) {
      if (o.yay) o.yay("vazgec", c.s);
      return;
    }
    o.strokes().push(c.s);
    if (CTX[c.i]) drawStroke(CTX[c.i], c.s, K[c.i]);
    H.undo.push({ t: "add", s: [c.s] });
    if (H.undo.length > 200) H.undo.shift();
    H.redo.length = 0;
    if (o.yay) o.yay("bit", c.s);
    degisti();
  }
  const degisti = () => {
    if (o.changed) o.changed();
    penBarState();
  };
  function down(e) {
    const el = e.target.closest(".page"), pen = e.pointerType === "pen", now = Date.now();
    if (e.target.closest("button, a, input")) return;
    if (pen) {
      penAt = now;
      if (!PAD.penSeen) {
        PAD.penSeen = true;
        PAD.finger = false;
        penBarState();
      }
      if (cur && !cur.pen) bitir(true);
      parmak.clear();
      gest = null;
      cancelAnimationFrame(fl);
    } else if (e.pointerType === "touch") {
      if (cur && cur.pen || now - penAt < 350 || e.width > 100 || e.height > 100) return;
      cancelAnimationFrame(fl);
      parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try {
        wrap.setPointerCapture(e.pointerId);
      } catch (x) {
      }
      if (parmak.size > 1) {
        if (cur) {
          if (now - cur.at > 450) {
            parmak.delete(e.pointerId);
            return;
          }
          bitir(true);
        }
        gest = { iki: true };
        return;
      }
      if (!PAD.finger || o.oku && o.oku() || !el) {
        gest = { v: 0, t: e.timeStamp };
        return;
      }
    } else if (e.button > 0) return;
    else if (o.oku && o.oku() || !el) {
      parmak.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try {
        wrap.setPointerCapture(e.pointerId);
      } catch (x) {
      }
      gest = { v: 0, t: e.timeStamp };
      return;
    }
    if (cur || !el) return;
    e.preventDefault();
    try {
      wrap.setPointerCapture(e.pointerId);
    } catch (x) {
    }
    basla(e, el);
  }
  const orta = () => {
    const [a, b] = Array.from(parmak.values());
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  function move(e) {
    if (cur && cur.id === e.pointerId) {
      if (cur.pen) penAt = Date.now();
      surdur(e);
      return;
    }
    const f = parmak.get(e.pointerId);
    if (!f || !gest) return;
    if (gest.iki) {
      if (parmak.size < 2) return;
      const a = orta();
      f.x = e.clientX;
      f.y = e.clientY;
      const b = orta();
      kaydir(a.x - b.x, a.y - b.y);
      if (a.d > 24) yakin(z * b.d / a.d, b.x, b.y);
      return;
    }
    const dx = f.x - e.clientX, dy = f.y - e.clientY;
    if (!gest.go) {
      if (Math.hypot(dx, dy) < 7) return;
      gest.go = true;
    }
    f.x = e.clientX;
    f.y = e.clientY;
    kaydir(dx, dy);
    const dt = Math.max(1, e.timeStamp - gest.t);
    gest.t = e.timeStamp;
    gest.v = gest.v * 0.6 + dy / dt * 0.4;
  }
  function up(e) {
    if (cur && cur.id === e.pointerId) {
      if (cur.pen) penAt = Date.now();
      parmak.delete(e.pointerId);
      bitir(e.type === "pointercancel" && !cur.pen && Date.now() - cur.at < 300);
      return;
    }
    if (!parmak.delete(e.pointerId) || !gest) return;
    if (!gest.iki && gest.go && e.type === "pointerup" && e.timeStamp - gest.t < 60 && Math.abs(gest.v) > 0.25) savrul(Math.max(-4, Math.min(4, gest.v)));
    if (!parmak.size) gest = null;
  }
  const dur = (e) => {
    if (e.cancelable) e.preventDefault();
  }, teker = (e) => {
    if (!e.ctrlKey) return;
    e.preventDefault();
    yakin(z * Math.exp(-e.deltaY / 260), e.clientX, e.clientY);
  };
  wrap.style.touchAction = "none";
  const din = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["touchmove", dur, { passive: false }], ["wheel", teker, { passive: false }], ["contextmenu", dur]];
  din.forEach(([t, f, x]) => wrap.addEventListener(t, f, x));
  const uygula = (a, geri) => {
    const l = o.strokes(), add = a.t === "add" !== geri;
    o.set(add ? l.concat(a.s) : l.filter((s) => !a.s.includes(s)));
    if (o.yay) o.yay(add ? "ekle" : "sil", a.s);
    Array.from(new Set(a.s.map((s) => s.g || 0))).forEach(ciz);
    degisti();
  };
  const api = PENS[key] = {
    H,
    ciz,
    tazele,
    get z() {
      return z;
    },
    get sayfa() {
      return Math.max(0, sayfa);
    },
    get cizim() {
      return !!cur;
    },
    geri() {
      const a = H.undo.pop();
      if (a) {
        H.redo.push(a);
        uygula(a, true);
      }
    },
    ileri() {
      const a = H.redo.pop();
      if (a) {
        H.undo.push(a);
        uygula(a, false);
      }
    },
    yakin: (k) => yakin(k ? z * k : 1),
    git(i, yavas) {
      const el = els[i];
      if (!el) return;
      const y = el.getBoundingClientRect().top;
      if (o.pane) kut.scrollTo({ top: kut.scrollTop + y - kut.getBoundingClientRect().top - 8, behavior: yavas ? "smooth" : "auto" });
      else window.scrollBy({ top: y - 110, behavior: yavas ? "smooth" : "auto" });
      setTimeout(gor, 60);
    },
    canvas: (i) => CTX[i] && CTX[i].canvas,
    stop() {
      if (dead) return;
      dead = true;
      bitir(true);
      cancelAnimationFrame(fl);
      clearTimeout(zt);
      clearTimeout(rt);
      clearTimeout(gt);
      ro.disconnect();
      if (goz) goz.disconnect();
      kaynak.removeEventListener("scroll", onScroll);
      din.forEach(([t, f, x]) => wrap.removeEventListener(t, f, x));
      live.width = live.height = 1;
      live.remove();
      halka.remove();
      if (PENS[key] === api) delete PENS[key];
    }
  };
  setTimeout(() => {
    gor();
    yuzde();
  }, 0);
  return api;
}
const P_IC = {
  zi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>',
  zo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>'
};
function penBar(o) {
  o = o || {};
  const m = PAD.tool === "mark", c = m ? MARKS : INKS, sec = m ? PAD.mark : PAD.ink;
  if (PAD.finger === null) PAD.finger = matchMedia("(pointer: coarse)").matches;
  return '<div class="pad-tools" role="toolbar" aria-label="Kalem araçları">\n    '.concat([["pen", "Kalem", I.pen], ["mark", "Fosforlu kalem", I.marker], ["erase", "Silgi", I.eraser]].map(([k, l, ic]) => '<button class="pt'.concat(PAD.tool === k ? " on" : "", '" data-act="pt-tool" data-t="').concat(k, '" aria-label="').concat(l, '" title="').concat(l, '" aria-pressed="').concat(PAD.tool === k, '">').concat(ic, "</button>")).join(""), '\n    <span class="pt-sep"></span>\n    ').concat(c.map((x, i) => '<button class="pt-c'.concat(sec === i ? " on" : "", '" data-act="pt-color" data-i="').concat(i, '" style="--k:').concat(x, '" aria-label="Renk ').concat(i + 1, '"></button>')).join("")).concat(m ? "" : '<label class="pt-c own'.concat(PAD.ink === INKS.length ? " on" : "", '" style="--k:').concat(PAD.own, '" title="Kendi rengin"><input type="color" id="pt-own" value="').concat(PAD.own, '" aria-label="Kendi rengin"></label>'), '\n    <span class="pt-sep"></span>\n    ').concat([0, 1, 2].map((i) => '<button class="pt-s'.concat(PAD.size === i ? " on" : "", '" data-act="pt-size" data-i="').concat(i, '" aria-label="').concat(["İnce", "Orta", "Kalın"][i], '"><span style="--d:').concat(4 + i * 4, 'px"></span></button>')).join(""), '\n    <span class="pt-sep"></span>\n    <button class="pt" data-act="pt-undo" aria-label="Geri al" title="Geri al">').concat(I.undo, '</button><button class="pt" data-act="pt-redo" aria-label="Yinele" title="Yinele">').concat(I.redo, '</button>\n    <button class="pt').concat(PAD.finger ? " on" : "", '" data-act="pt-finger" aria-pressed="').concat(!!PAD.finger, '" aria-label="Parmakla çiz" title="').concat(PAD.finger ? "Parmakla çizim açık; iki parmakla kaydır" : "Parmak kaydırır, kalem çizer", '">').concat(I.hand, "</button>\n    ").concat(o.zoom === false ? "" : '<span class="pt-zoom"><button class="pt" data-act="pt-zoom" data-z="0.8" aria-label="Uzaklaştır">'.concat(P_IC.zo, '</button><button class="pt-z" data-act="pt-zoom" data-z="0" aria-label="Sayfaya sığdır">100%</button><button class="pt" data-act="pt-zoom" data-z="1.25" aria-label="Yaklaştır">').concat(P_IC.zi, "</button></span>"), "\n  </div>");
}
function penBarPaint() {
  const a = document.activeElement, k = a && a.dataset && a.dataset.act && a.closest(".pad-tools") ? '[data-act="'.concat(a.dataset.act, '"]').concat(a.dataset.i ? '[data-i="'.concat(a.dataset.i, '"]') : "").concat(a.dataset.t ? '[data-t="'.concat(a.dataset.t, '"]') : "") : "";
  $$(".pad-tools").forEach((el) => {
    const h = el.closest("[data-pen]"), sag = el.scrollLeft;
    el.outerHTML = penBar();
    if (h) {
      const y = $(".pad-tools", h);
      y.scrollLeft = sag;
      if (k) {
        const b = $(k, y);
        if (b) b.focus({ preventScroll: true });
      }
    }
  });
  penBarState();
}
function penBarState() {
  $$("[data-pen]").forEach((h) => {
    const st = PENS[h.dataset.pen], set = (a, off) => {
      const b = $('[data-act="'.concat(a, '"]'), h);
      if (b) b.disabled = off;
    };
    if (!st) return;
    set("pt-undo", !st.H.undo.length);
    set("pt-redo", !st.H.redo.length);
    const z = $(".pt-z", h);
    if (z) z.textContent = Math.round(st.z * 100) + "%";
    const f = $('[data-act="pt-finger"]', h);
    if (f) f.classList.toggle("on", !!PAD.finger);
  });
}
const penOf = (el) => {
  const h = el && el.closest && el.closest("[data-pen]");
  return PENS[h ? h.dataset.pen : penSon] || null;
};
Object.assign(ACT, {
  "pt-tool": (el) => {
    PAD.tool = el.dataset.t;
    penBarPaint();
  },
  "pt-color": (el) => {
    if (PAD.tool === "mark") PAD.mark = Number(el.dataset.i);
    else {
      PAD.ink = Number(el.dataset.i);
      PAD.tool = "pen";
    }
    penBarPaint();
  },
  "pt-size": (el) => {
    PAD.size = Number(el.dataset.i);
    $$(".pt-s").forEach((b) => b.classList.toggle("on", b.dataset.i === el.dataset.i));
  },
  "pt-finger": () => {
    PAD.finger = !PAD.finger;
    penBarState();
    toast(PAD.finger ? "Parmakla çizim açık; iki parmakla kaydır" : "Parmak kaydırır, kalem çizer");
  },
  "pt-undo": (el) => {
    const s = penOf(el);
    if (s) s.geri();
  },
  "pt-redo": (el) => {
    const s = penOf(el);
    if (s) s.ileri();
  },
  "pt-zoom": (el) => {
    const s = penOf(el);
    if (s) s.yakin(Number(el.dataset.z));
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "pt-own") return;
  PAD.own = e.target.value;
  PAD.ink = INKS.length;
  PAD.tool = "pen";
  e.target.parentElement.style.setProperty("--k", PAD.own);
});
document.addEventListener("change", (e) => {
  if (e.target.id === "pt-own") penBarPaint();
});
document.addEventListener("keydown", (e) => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || !/^[zy]$/i.test(e.key) || /^(input|textarea|select)$/i.test(e.target && e.target.tagName || "")) return;
  const s = PENS[penSon] || Object.values(PENS)[0];
  if (!s) return;
  e.preventDefault();
  /y/i.test(e.key) || e.shiftKey ? s.ileri() : s.geri();
});
