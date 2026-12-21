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
const has3D = /* @__PURE__ */ (() => {
  let r;
  return () => {
    if (r === void 0) {
      try {
        const g = document.createElement("canvas").getContext("webgl2");
        r = !!g;
        const x = g && g.getExtension("WEBGL_lose_context");
        if (x) x.loseContext();
      } catch (e) {
        r = false;
      }
    }
    return r;
  };
})();
function runSim3(def, here) {
  return __async(this, null, function* () {
    const cv = $("#sim-cv"), stage = $("#sim-stage"), ctl = $("#sim-ctl"), read = $("#sim-read"), lay = $("#sim-labels");
    if (!has3D()) {
      simMsg('<p>Bu cihazın tarayıcısı 3B çizimi desteklemiyor. Tarayıcını güncelle ya da bu modeli başka bir cihazda aç; diğer deneyler burada da çalışır.</p><a class="btn sm" href="#/lab">Diğer deneyler</a>');
      return;
    }
    if (!window.THREE) {
      simMsg('<span class="spinner" aria-hidden="true"></span>3B model yükleniyor…');
      try {
        yield loadScript("vendor/three.min.js", "THREE");
      } catch (e) {
        if (here()) simMsg('<p>3B model indirilemedi. İnternete bağlanınca tekrar dene; bir kez açılınca internetsiz de çalışır.</p><button class="btn sm primary" data-act="sim-again">Tekrar dene</button>');
        return;
      }
      if (!here()) return;
      simMsg("");
    }
    const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
    let R;
    try {
      R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    } catch (e) {
      simMsg('<p>3B görünüm açılamadı. Diğer sekmeleri kapatıp tekrar dene.</p><button class="btn sm primary" data-act="sim-again">Tekrar dene</button>');
      return;
    }
    R.setClearColor(0, 0);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.1, 200);
    const S = { T, V, scene, cam, root: new T.Group(), vals: {}, t: 0, changed: null, dirty: true, pick: [], c: simPalette() };
    scene.add(S.root);
    scene.add(cam);
    const sky = new T.HemisphereLight(16777215, 12036582, 1.7), key = new T.DirectionalLight(16777215, 2.1), fill = new T.DirectionalLight(16777215, 0.5);
    key.position.set(3, 5, 6);
    fill.position.set(-6, -2, 3);
    cam.add(key, fill);
    scene.add(sky);
    S.lights = (a, b) => {
      sky.intensity = a;
      key.intensity = b;
      fill.intensity = b / 4;
    };
    simUI(S, ctl, read);
    const user = { fn: null };
    Object.defineProperty(S, "changed", { get: () => (id) => {
      S.dirty = true;
      if (user.fn) user.fn(id);
    }, set: (f) => {
      user.fn = f;
    } });
    const G = { ball: new T.SphereGeometry(1, 32, 20), cyl: new T.CylinderGeometry(1, 1, 1, 24), cone: new T.ConeGeometry(1, 1, 24) }, mats = {}, UP = V(0, 1, 0);
    S.geo = G;
    S.mat = (color, o2) => {
      o2 = o2 || {};
      const k = color + JSON.stringify(o2);
      if (mats[k]) return mats[k];
      const m = new T.MeshStandardMaterial({ color, roughness: o2.rough == null ? 0.42 : o2.rough, metalness: 0.03, side: o2.two ? T.DoubleSide : T.FrontSide });
      if (o2.op != null) {
        m.transparent = true;
        m.opacity = o2.op;
        m.depthWrite = false;
      }
      if (o2.glow) {
        m.emissive = new T.Color(color);
        m.emissiveIntensity = o2.glow;
      }
      return mats[k] = m;
    };
    const mk = (geo, color, o2, parent) => {
      const m = new T.Mesh(geo, color && color.isMaterial ? color : S.mat(color, o2));
      (parent || S.root).add(m);
      return m;
    };
    S.mesh = mk;
    S.ball = (r, color, p, o2, parent) => {
      const m = mk(G.ball, color, o2, parent);
      if (Array.isArray(r)) m.scale.set(r[0], r[1], r[2]);
      else m.scale.setScalar(r);
      if (p) m.position.set(p[0], p[1], p[2]);
      return m;
    };
    S.setRod = (m, a, b, r) => {
      const d = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length() || 1e-4;
      m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      m.scale.set(r, l, r);
      m.quaternion.setFromUnitVectors(UP, d.normalize());
      return m;
    };
    S.rod = (a, b, r, color, o2, parent) => S.setRod(mk(G.cyl, color, o2, parent), a, b, r);
    S.tube = (pts2, r, color, o2, parent) => mk(new T.TubeGeometry(new T.CatmullRomCurve3(pts2.map((p) => V(p[0], p[1], p[2])), !!(o2 && o2.closed)), o2 && o2.seg || pts2.length * 6, r, 10, !!(o2 && o2.closed)), color, o2 && { op: o2.op, two: o2.two, key: o2.key }, parent);
    S.arrow = (a, dir, len, r, color, o2, parent) => {
      const g = new T.Group(), d = V(dir[0], dir[1], dir[2]).normalize(), h = Math.min(len * 0.45, r * 5);
      const s = mk(G.cyl, color, o2, g), c = mk(G.cone, color, o2, g);
      s.scale.set(r, len - h, r);
      s.position.y = (len - h) / 2;
      c.scale.set(r * 2.3, h, r * 2.3);
      c.position.y = len - h / 2;
      g.position.set(a[0], a[1], a[2]);
      g.quaternion.setFromUnitVectors(UP, d);
      (parent || S.root).add(g);
      return g;
    };
    S.surf = (fn, nu, nv, color, o2, parent) => {
      const pos = [], idx = [];
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...fn(i / nu, j / nv));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j, b = a + nv + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return mk(g, color, Object.assign({ two: true }, o2), parent);
    };
    S.line = (pts2, color, o2, parent) => {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute([].concat(...pts2), 3));
      const m = new T.LineBasicMaterial({ color, transparent: true, opacity: o2 && o2.op != null ? o2.op : 1 }), L = o2 && o2.loop ? new T.LineLoop(g, m) : new T.Line(g, m);
      (parent || S.root).add(L);
      return L;
    };
    S.group = (parent) => {
      const g = new T.Group();
      (parent || S.root).add(g);
      return g;
    };
    const drop = (o2) => {
      o2.traverse((x) => {
        if (x.geometry && !Object.values(G).includes(x.geometry)) x.geometry.dispose();
        if (x.isLine && x.material) x.material.dispose();
      });
    };
    S.clear = (g) => {
      drop(g);
      g.clear();
    };
    const labels = [], tmp = V(0, 0, 0);
    S.label = (txt, pos, cls) => {
      const el = document.createElement("span");
      el.className = "sl3" + (cls ? " " + cls : "");
      el.textContent = txt;
      lay.appendChild(el);
      const L = { el, pos, on: true, w: 0, keep: /atm|big/.test(cls || ""), set(t) {
        if (el.textContent !== t) {
          el.textContent = t;
          L.w = 0;
        }
      }, remove() {
        el.remove();
        labels.splice(labels.indexOf(L), 1);
      } };
      labels.push(L);
      return L;
    };
    S.unlabel = () => {
      labels.slice().forEach((l) => l.remove());
    };
    const putLabels = () => {
      const w = stage.clientWidth, h = cv.clientHeight, put = [];
      labels.slice().sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0)).forEach((L) => {
        const p = typeof L.pos === "function" ? L.pos() : L.pos;
        if (!L.on || !p) {
          L.el.style.opacity = 0;
          return;
        }
        if (p.isObject3D) p.getWorldPosition(tmp);
        else if (Array.isArray(p)) S.root.localToWorld(tmp.set(p[0], p[1], p[2]));
        else tmp.copy(p);
        tmp.project(cam);
        let vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05, x = (tmp.x + 1) / 2 * w, y = (1 - tmp.y) / 2 * h;
        if (vis) {
          if (!L.w) {
            L.w = L.el.offsetWidth;
            L.h = L.el.offsetHeight;
          }
          const bw = L.w / 2, bh = Math.max(10, L.h / 2 - 1);
          x = clamp(x, bw + 4, w - bw - 4);
          y = clamp(y, bh + 3, h - bh - 3);
          if (!L.keep) {
            vis = !put.some((q) => Math.abs(q[0] - x) < q[2] + bw - 5 && Math.abs(q[1] - y) < q[3] + bh - 3);
            if (vis) put.push([x, y, bw, bh]);
          }
        }
        L.el.style.opacity = vis ? 1 : 0;
        if (vis) L.el.style.transform = "translate(".concat(x.toFixed(1), "px,").concat(y.toFixed(1), "px) translate(-50%,-50%)");
      });
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const o = S.view = Object.assign({ yaw: 0.6, pitch: 0.35, dist: 10, min: 3, max: 26, lo: -1.45, hi: 1.45, tx: 0, ty: 0, tz: 0, auto: true }, def.view);
    if (calm) o.auto = false;
    const o0 = Object.assign({}, o);
    S.look = (v) => {
      Object.assign(o, v);
      Object.assign(o0, v);
      S.dirty = true;
    };
    let vy = 0, vp = 0, held = false;
    const place = () => {
      const cp = Math.cos(o.pitch);
      cam.position.set(o.tx + o.dist * cp * Math.sin(o.yaw), o.ty + o.dist * Math.sin(o.pitch), o.tz + o.dist * cp * Math.cos(o.yaw));
      cam.lookAt(o.tx, o.ty, o.tz);
    };
    const zoom = (k) => {
      o.dist = clamp(o.dist * k, o.min, o.max);
      S.dirty = true;
    };
    LAB.zoom = (k) => {
      o.auto = false;
      zoom(k);
    };
    LAB.home = () => {
      ["yaw", "pitch", "dist", "auto"].forEach((k) => {
        o[k] = o0[k];
      });
      vy = vp = 0;
      S.dirty = true;
    };
    const pts = /* @__PURE__ */ new Map();
    let moved = 0, gap = 0, lastMove = 0;
    cv.classList.add("draggable");
    cv.addEventListener("pointerdown", (e) => {
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (x) {
      }
      held = true;
      o.auto = false;
      vy = vp = 0;
      if (pts.size === 1) moved = 0;
      gap = 0;
    });
    cv.addEventListener("pointermove", (e) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1];
      p[0] = e.clientX;
      p[1] = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      if (pts.size === 1) {
        vy = -dx * 85e-4;
        vp = dy * 85e-4;
        o.yaw += vy;
        o.pitch = clamp(o.pitch + vp, o.lo, o.hi);
        lastMove = performance.now();
      } else {
        const a = Array.from(pts.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]);
        if (gap) zoom(gap / Math.max(20, d));
        gap = d;
      }
      S.dirty = true;
    });
    const ray = new T.Raycaster(), nd = new T.Vector2();
    const up = (e) => {
      if (!pts.delete(e.pointerId)) return;
      gap = 0;
      if (pts.size) return;
      held = false;
      if (performance.now() - lastMove > 60) vy = vp = 0;
      if (e.type === "pointerup" && moved < 9 && inst.tap) {
        const r = cv.getBoundingClientRect();
        nd.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
        ray.setFromCamera(nd, cam);
        const hit = ray.intersectObjects(S.pick, true).find((h) => {
          let x2 = h.object;
          while (x2) {
            if (!x2.visible) return false;
            x2 = x2.parent;
          }
          return true;
        });
        let x = hit && hit.object;
        while (x && x.userData.id == null) x = x.parent;
        inst.tap(x ? x.userData.id : null, hit);
        S.dirty = true;
      }
    };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      o.auto = false;
      zoom(Math.exp(clamp(e.deltaY, -60, 60) * 6e-3));
    }, { passive: false });
    cv.addEventListener("keydown", (e) => {
      const m = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key];
      if (m) {
        o.yaw += m[0];
        o.pitch = clamp(o.pitch + m[1], o.lo, o.hi);
      } else if (e.key === "+" || e.key === "=") zoom(0.85);
      else if (e.key === "-") zoom(1.18);
      else return;
      e.preventDefault();
      o.auto = false;
      S.dirty = true;
    });
    const inst = def.init(S) || {};
    const fit = () => {
      const w = stage.clientWidth || 340, tam = stage.parentElement.classList.contains("tam"), h = Math.round(tam ? clamp(w < 700 ? w : window.innerHeight - 104, 260, 1600) : clamp(w * (def.aspect || 0.84), 260, 540));
      labels.forEach((L) => {
        L.w = 0;
      });
      R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      R.setSize(w, h, false);
      cv.style.height = h + "px";
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      S.dirty = true;
    };
    fit();
    let raf = 0, last = performance.now(), alive = true, seen = true;
    const frame = (now) => {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1e3);
      last = now;
      if (document.hidden || !seen) return;
      const live = typeof inst.live === "function" ? inst.live() : inst.live !== false;
      if (o.auto) {
        o.yaw += dt * 0.28;
        S.dirty = true;
      }
      if (!held && Math.abs(vy) + Math.abs(vp) > 6e-4) {
        o.yaw += vy;
        o.pitch = clamp(o.pitch + vp, o.lo, o.hi);
        vy *= 0.93;
        vp *= 0.93;
        S.dirty = true;
      }
      if (!live && !S.dirty) return;
      S.dirty = false;
      S.t += dt;
      try {
        if (inst.draw) inst.draw(dt, S.t);
        place();
        cam.updateMatrixWorld();
        R.render(scene, cam);
        putLabels();
      } catch (err) {
        console.error(err);
        alive = false;
      }
    };
    raf = requestAnimationFrame(frame);
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    LAB.fit = fit;
    const io = window.IntersectionObserver ? new IntersectionObserver((es) => {
      seen = es[es.length - 1].isIntersecting;
      S.dirty = true;
    }) : null;
    if (io) io.observe(stage);
    LAB.stop = () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (io) io.disconnect();
      LAB.zoom = LAB.home = null;
      drop(scene);
      Object.values(G).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      lay.innerHTML = "";
      R.dispose();
      try {
        R.forceContextLoss();
      } catch (e) {
      }
    };
    LAB.S = S;
  });
}
