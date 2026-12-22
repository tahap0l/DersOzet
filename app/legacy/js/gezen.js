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
const GZ = { el: null, x: 0, y: 0, dok: 0, son: Date.now(), gos: /* @__PURE__ */ new Set(), balon: 0, pip: null, tut: null, uyku: false };
function gzPref(set) {
  let p = {};
  try {
    p = JSON.parse(localStorage.getItem("dersozetim.gezen") || "{}");
  } catch (e) {
  }
  if (set) {
    Object.assign(p, set);
    try {
      localStorage.setItem("dersozetim.gezen", JSON.stringify(p));
    } catch (e) {
    }
  }
  return Object.assign({ on: null, k: 0, x: 1, y: 1 }, p);
}
const gzAcik = () => {
  const p = gzPref();
  return ENV !== "artifact" && (p.on == null ? navWide() && matchMedia("(pointer: fine)").matches : !!p.on);
};
const gzYavas = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const gzBoy = () => gzPref().k || document.body.classList.contains("in-cal") ? 52 : innerWidth < 700 ? 66 : 92;
function gzGizli() {
  const b = document.body.classList;
  return !gzAcik() || !DB.d || !DB.d.onboarded || Cloud.enabled && (Cloud.booting || !Cloud.uid && !DB.d.guest) || route.page === "oda" || route.page === "odam" || route.page === "giris" || route.page === "asistan" && (!route.arg || route.arg === "sor") || b.contains("sure-full") || !!SES.el || !!GZ.pip || EX().running || GZ.kartta && !GZ.cikti || !!$('.cal-p[data-p="kebelek"]');
}
function gzKur() {
  const el = GZ.el = document.createElement("div");
  el.id = "gezen";
  el.className = "gz";
  el.hidden = true;
  el.innerHTML = '<div class="gz-s" hidden></div><button class="gz-b" aria-label="'.concat(esc(MASCOT.name), ': öneri al, soru sor, taşımak için sürükle" aria-expanded="false"><span class="gz-f"></span></button>');
  document.body.appendChild(el);
  const b = $(".gz-b", el);
  b.addEventListener("pointerdown", gzBas);
  b.addEventListener("click", (e) => {
    if (GZ.tasindi || Date.now() - GZ.dok < 700) {
      GZ.tasindi = false;
      e.preventDefault();
      return;
    }
    gzDokun();
  });
  b.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    gzYerles(GZ.x + d[0] * 28, GZ.y + d[1] * 28);
    gzKaydet();
  });
  let yon = 0, say = 0, sx = 0, st = 0;
  b.addEventListener("pointermove", (e) => {
    if (GZ.tut || e.pointerType === "touch") return;
    const y = Math.sign(e.clientX - sx);
    if (Math.abs(e.clientX - sx) < 5) return;
    if (Date.now() - st > 700) say = 0;
    if (y && y !== yon) {
      yon = y;
      say++;
    }
    sx = e.clientX;
    st = Date.now();
    if (say >= 5) {
      say = 0;
      gzTepki("sev");
    }
  });
}
function gzDokun() {
  if (GZ.uyku) gzUyan();
  gzPanel();
}
function gzYuz(m) {
  const f = GZ.el && $(".gz-f", GZ.el);
  if (f && GZ.yuz !== m + gzBoy()) {
    GZ.yuz = m + gzBoy();
    f.innerHTML = mascotSVG(m, gzBoy());
  }
}
const gzSinir = () => {
  const s = gzBoy(), alt = document.body.classList.contains("has-nav") && !navWide() ? 78 : 10;
  return { w: Math.max(1, innerWidth - s - 16), h: Math.max(1, innerHeight - s * 1.04 - alt - 8), s };
};
function gzYerles(x, y, ham) {
  const L = gzSinir();
  if (!ham) {
    x = Math.max(8, Math.min(8 + L.w, x));
    y = Math.max(8, Math.min(8 + L.h, y));
  }
  GZ.x = x;
  GZ.y = y;
  if (GZ.el) {
    GZ.el.style.transform = "translate3d(".concat(Math.round(x), "px,").concat(Math.round(y), "px,0)");
    GZ.el.dataset.y = x + L.s / 2 > innerWidth / 2 ? "sag" : "sol";
  }
}
function gzYuva() {
  const p = gzPref(), L = gzSinir(), mp = $(".mplayer");
  if (mp && !mp.hidden && !p.k && p.x > 0.6 && p.y > 0.6) {
    const r = mp.getBoundingClientRect();
    if (r.height) return { x: 8 + p.x * L.w, y: Math.max(8, Math.min(8 + p.y * L.h, r.top - L.s * 1.04 - 8)) };
  }
  if (p.k || document.body.classList.contains("in-cal")) return { x: p.x < 0.5 ? 8 - L.s * 0.34 : 8 + L.w + L.s * 0.34, y: 8 + p.y * L.h };
  return { x: 8 + p.x * L.w, y: 8 + p.y * L.h };
}
function gzKaydet() {
  const L = gzSinir();
  gzPref({ x: Math.max(0, Math.min(1, (GZ.x - 8) / L.w)), y: Math.max(0, Math.min(1, (GZ.y - 8) / L.h)) });
}
function gzKart() {
  const f = route.page === "bugun" && gzAcik() && !GZ.pip ? $("#app .mascot-card .mc-face") : null;
  if (f === GZ.kart) return;
  if (GZ.io) GZ.io.disconnect();
  GZ.io = null;
  GZ.kart = f;
  GZ.kartta = false;
  if (!f) return;
  const r = f.getBoundingClientRect();
  GZ.kartta = r.bottom > 30 && r.top < innerHeight - 30;
  f.classList.add("al");
  f.classList.toggle("bos", !!GZ.cikti);
  f.title = GZ.cikti ? "Geri çağır" : "Tut ve istediğin yere taşı";
  if (window.IntersectionObserver) {
    GZ.io = new IntersectionObserver((l) => {
      const e = l[l.length - 1], g = e.isIntersecting;
      if (g === GZ.kartta) return;
      GZ.kartta = g;
      if (!g) GZ.kr = e.boundingClientRect;
      gzPaint();
    }, { threshold: 0.15 });
    GZ.io.observe(f);
  }
}
function gzKarta() {
  GZ.cikti = false;
  GZ.tur = 0;
  if (GZ.kart) {
    GZ.kart.classList.remove("bos");
    GZ.kart.title = "Tut ve istediğin yere taşı";
    GZ.kart.classList.remove("zip");
    void GZ.kart.offsetWidth;
    GZ.kart.classList.add("zip");
  }
  gzPaint();
}
document.addEventListener("pointerdown", (e) => {
  const f = e.target.closest && e.target.closest(".mc-face.al");
  if (!f || f !== GZ.kart || e.button || GZ.cikti) return;
  const x0 = e.clientX, y0 = e.clientY, r = f.getBoundingClientRect(), git = (v) => {
    if (v.pointerId !== e.pointerId || Math.hypot(v.clientX - x0, v.clientY - y0) < 6) return;
    bit();
    GZ.cikti = true;
    f.classList.add("bos");
    f.title = "Geri çağır";
    if (gzPref().k) gzPref({ k: 0 });
    gzPaint();
    gzYerles(r.left + r.width / 2 - gzBoy() / 2 + v.clientX - x0, r.top + r.height / 2 - gzBoy() / 2 + v.clientY - y0, true);
    gzBas(v, $(".gz-b", GZ.el), true);
  }, bit = () => {
    window.removeEventListener("pointermove", git);
    window.removeEventListener("pointerup", bit);
    window.removeEventListener("pointercancel", bit);
  };
  window.addEventListener("pointermove", git);
  window.addEventListener("pointerup", bit);
  window.addEventListener("pointercancel", bit);
});
document.addEventListener("click", (e) => {
  const f = e.target.closest && e.target.closest(".mascot-card .mc-face");
  if (!f) return;
  if (f === GZ.kart && GZ.cikti) {
    if (!GZ.tasindi) gzKarta();
    return;
  }
  f.classList.remove("zip");
  void f.offsetWidth;
  f.classList.add("zip");
});
function gzPaint() {
  gzKart();
  if (gzGizli()) {
    if (GZ.el) {
      GZ.el.hidden = true;
      gzPanel(false);
    }
    document.body.classList.remove("gz-var");
    return;
  }
  if (!GZ.el) gzKur();
  const ilk = GZ.el.hidden, k = gzPref().k || document.body.classList.contains("in-cal");
  GZ.el.hidden = false;
  GZ.el.classList.toggle("kucuk", !!k);
  document.body.classList.toggle("gz-var", !k);
  gzYuz(GZ.uyku ? "sleepy" : mascotMood());
  if (!GZ.tut && !GZ.tur) {
    const y = gzYuva();
    const kr = ilk && GZ.kr && !gzYavas() ? GZ.kr : null;
    GZ.kr = null;
    if (ilk) GZ.el.classList.add("ani");
    if (kr) gzYerles(kr.left, Math.max(-gzBoy(), Math.min(innerHeight, kr.top)), true);
    else gzYerles(y.x, y.y, true);
    if (ilk) requestAnimationFrame(() => requestAnimationFrame(() => {
      GZ.el.classList.remove("ani");
      if (!kr || GZ.tut) return;
      GZ.el.classList.add("ucuyor");
      gzYerles(y.x, y.y, true);
      setTimeout(() => {
        if (!GZ.tur) GZ.el.classList.remove("ucuyor");
      }, 1500);
    }));
  }
}
function gzBas(e, b, hemen) {
  if (e.button > 0) return;
  b = b || e.currentTarget;
  const x0 = e.clientX, y0 = e.clientY, dx = e.clientX - GZ.x, dy = e.clientY - GZ.y;
  let on = false, son = [x0, y0, performance.now()], hiz = 0;
  GZ.tasindi = false;
  clearTimeout(GZ.tur);
  GZ.tur = 0;
  const basla = () => {
    on = true;
    GZ.tut = 1;
    GZ.tasindi = true;
    GZ.uyku = false;
    try {
      b.setPointerCapture(e.pointerId);
    } catch (x) {
    }
    GZ.el.classList.remove("ucuyor", "kucuk", "uyku");
    GZ.el.classList.add("tut");
    document.body.classList.add("gz-tut");
    gzPanel(false);
    gzSus();
    gzYuz("happy");
  };
  const git = (v) => {
    if (v.pointerId !== e.pointerId) return;
    if (!on) {
      if (Math.hypot(v.clientX - x0, v.clientY - y0) < 6) return;
      basla();
    }
    const t = performance.now();
    hiz = hiz * 0.7 + (v.clientX - son[0]) / Math.max(8, t - son[2]) * 16 * 0.3;
    son = [v.clientX, v.clientY, t];
    gzYerles(v.clientX - dx, v.clientY - dy, true);
    GZ.el.style.setProperty("--egim", Math.max(-22, Math.min(22, hiz * 1.6)) + "deg");
  }, bit = (v) => {
    if (v.pointerId !== e.pointerId) return;
    window.removeEventListener("pointermove", git);
    window.removeEventListener("pointerup", bit);
    window.removeEventListener("pointercancel", bit);
    if (!on) {
      if (v.type === "pointerup") {
        GZ.dok = Date.now();
        gzDokun();
      }
      return;
    }
    GZ.tut = null;
    GZ.el.classList.remove("tut");
    document.body.classList.remove("gz-tut");
    GZ.el.style.setProperty("--egim", "0deg");
    setTimeout(() => {
      GZ.tasindi = false;
    }, 60);
    if (GZ.kart && GZ.kartta) {
      const r = GZ.kart.getBoundingClientRect(), s2 = gzBoy() / 2;
      if (Math.hypot(r.left + r.width / 2 - GZ.x - s2, r.top + r.height / 2 - GZ.y - s2) < 70) {
        gzKarta();
        return;
      }
    }
    const s = gzBoy(), kenar = GZ.x < -s * 0.12 || GZ.x > innerWidth - s * 0.88, cal = document.body.classList.contains("in-cal");
    if (!cal) gzPref({ k: kenar ? 1 : 0 });
    const yeni = gzPref();
    gzKaydet();
    if (yeni.k) gzPref({ x: GZ.x < innerWidth / 2 ? 0 : 1 });
    gzPaint();
  };
  window.addEventListener("pointermove", git);
  window.addEventListener("pointerup", bit);
  window.addEventListener("pointercancel", bit);
  if (hemen) basla();
}
function gzTepki(k) {
  const el = GZ.el;
  if (GZ.kart && GZ.kartta && !GZ.cikti) {
    GZ.kart.classList.remove("zip");
    void GZ.kart.offsetWidth;
    GZ.kart.classList.add("zip");
    return;
  }
  if (!el || el.hidden) return;
  gzUyan();
  gzYuz("happy");
  el.classList.remove("zip");
  void el.offsetWidth;
  el.classList.add("zip");
  clearTimeout(GZ.tt);
  GZ.tt = setTimeout(() => {
    el.classList.remove("zip");
    GZ.yuz = "";
    gzPaint();
  }, 2200);
  if (gzYavas()) return;
  for (let i = 0; i < (k === "sev" ? 4 : 7); i++) {
    const s = document.createElement("i");
    s.className = "gz-k";
    s.textContent = k === "sev" ? "♥" : "★";
    s.style.cssText = "--a:".concat((i - (k === "sev" ? 1.5 : 3)) * 18, "deg;--g:").concat(i * 70, "ms");
    el.appendChild(s);
    setTimeout(() => s.remove(), 1700);
  }
}
function gzUyan() {
  GZ.son = Date.now();
  if (!GZ.uyku) return;
  GZ.uyku = false;
  if (GZ.el) GZ.el.classList.remove("uyku");
  gzPaint();
}
function gzTur() {
  const el = GZ.el;
  if (!el || el.hidden || document.hidden || GZ.tut || GZ.uyku || GZ.panel || GZ.balonda || gzYavas() || gzPref().k || document.body.classList.contains("in-cal") || sheetEl || sureNow() || Date.now() - GZ.son < 8e3 || /^(konu|test|oyun|satranc|lab|not|hafta)$/.test(route.page) || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "")) return;
  const y = gzYuva(), L = gzSinir(), n = 2 + Math.floor(Math.random() * 2), yol = Array.from({ length: n }, () => [Math.max(8, Math.min(8 + L.w, y.x + (Math.random() - 0.5) * 260)), Math.max(8, Math.min(8 + L.h, y.y + (Math.random() - 0.7) * 200))]).concat([[y.x, y.y]]);
  el.classList.add("ucuyor");
  let i = 0;
  const adim = () => {
    if (GZ.tut || !GZ.el || GZ.el.hidden) {
      GZ.tur = 0;
      el.classList.remove("ucuyor");
      return;
    }
    if (i >= yol.length) {
      GZ.tur = 0;
      el.classList.remove("ucuyor");
      el.style.setProperty("--egim", "0deg");
      return;
    }
    const [a, b] = yol[i++];
    el.style.setProperty("--egim", Math.max(-14, Math.min(14, (a - GZ.x) / 12)) + "deg");
    gzYerles(a, b);
    GZ.tur = setTimeout(adim, 1500);
  };
  adim();
}
document.addEventListener("pointermove", (e) => {
  GZ.son = Date.now();
  if (GZ.uyku) gzUyan();
  if (!GZ.el || GZ.el.hidden || e.pointerType === "touch" || gzYavas()) return;
  if (GZ.bak) return;
  GZ.bak = 1;
  requestAnimationFrame(() => {
    GZ.bak = 0;
    const g = GZ.el && $(".m-eye", GZ.el);
    if (!g) return;
    const s = gzBoy(), dx = e.clientX - GZ.x - s / 2, dy = e.clientY - GZ.y - s * 0.47, r = Math.hypot(dx, dy) || 1, k = Math.min(1, r / 160) * 2.6;
    g.style.translate = "".concat((dx / r * k).toFixed(1), "px ").concat((dy / r * k).toFixed(1), "px");
  });
}, { passive: true });
document.addEventListener("keydown", () => {
  GZ.son = Date.now();
  if (GZ.uyku) gzUyan();
}, { passive: true });
function gzSigdir(p) {
  if (!p) return;
  p.style.transform = "";
  GZ.el.dataset.d = "ust";
  let r = p.getBoundingClientRect();
  if (r.top < 8 && innerHeight - r.bottom > r.top + r.height) {
    GZ.el.dataset.d = "alt";
    r = p.getBoundingClientRect();
  }
  const dx = r.left < 8 ? 8 - r.left : r.right > innerWidth - 8 ? innerWidth - 8 - r.right : 0, dy = r.top < 8 ? 8 - r.top : r.bottom > innerHeight - 8 ? innerHeight - 8 - r.bottom : 0;
  if (dx || dy) p.style.transform = "translate(".concat(Math.round(dx), "px,").concat(Math.round(dy), "px)");
}
function gzSus() {
  GZ.balonda = null;
  clearTimeout(GZ.bt);
  const s = GZ.el && $(".gz-s", GZ.el);
  if (s) s.hidden = true;
}
function gzSoyle(o, ms) {
  const s = GZ.el && $(".gz-s", GZ.el);
  if (!s || GZ.el.hidden || GZ.panel) return;
  gzUyan();
  GZ.balonda = o;
  s.innerHTML = "<p>".concat(esc(o.t), "</p><div>").concat(kcBtn(o, "gz-e"), '<button class="gz-x" data-act="gz-kapat" aria-label="Balonu kapat">').concat(o.a ? "Sonra" : "Tamam", "</button></div>");
  s.hidden = false;
  gzSigdir(s);
  clearTimeout(GZ.bt);
  GZ.bt = setTimeout(gzSus, ms || 16e3);
  s.onpointerenter = () => clearTimeout(GZ.bt);
}
function gzOner() {
  if (!GZ.el || GZ.el.hidden || document.hidden || sheetEl || GZ.panel || GZ.tut || GZ.tur || GZ.balonda || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || "") || /^(bugun|test|oyun|hafta)$/.test(route.page) || gzPref().k || document.body.classList.contains("in-cal")) return;
  const l = kcOneri(), o = l.find((x) => !GZ.gos.has(x.id) && (sureNow() ? x.p >= 90 : x.p >= 50));
  if (!o || o.p < 90 && Date.now() - GZ.balon < 15 * 6e4) return;
  GZ.gos.add(o.id);
  GZ.balon = Date.now();
  gzSoyle(o);
}
function gzPanel(ac) {
  const el = GZ.el, b = el && $(".gz-b", el);
  if (!el) return;
  if (ac === void 0) ac = !GZ.panel;
  if (!ac) {
    if (GZ.panel) {
      GZ.panel.remove();
      GZ.panel = null;
      b.setAttribute("aria-expanded", "false");
      if (CH.akis === GZ.akis) CH.akis = null;
    }
    return;
  }
  gzSus();
  const o = kcOneri()[0], w = DB.week(thisWeek()), t = !isTeacher() && w && w.tasks.find((x) => x.day === todayIdx() && !x.done && !x.tk), sn = sureNow(), p = GZ.panel = document.createElement("section");
  p.className = "gz-p";
  p.setAttribute("aria-label", MASCOT.name);
  p.innerHTML = "<header><strong>".concat(esc(MASCOT.name), '</strong><button class="icon-btn sm" data-act="gz-panel-kapat" aria-label="Kapat">').concat(I.close, '</button></header>\n    <div class="gz-c" aria-live="polite"><p>').concat(esc(o ? o.t : "Merhaba".concat(DB.d.profile.name ? " " + firstName(DB.d.profile.name) : "", "! Sana nasıl yardım edeyim?")), "</p>").concat(o ? kcBtn(o, "mc-btn") : "", '</div>\n    <form class="gz-i"><input class="input" autocomplete="off" maxlength="600" placeholder="Soru sor ya da komut ver" aria-label="').concat(esc(MASCOT.name), ' için mesaj">').concat(SES_SR ? '<button type="button" class="icon-btn" data-act="gz-ses" aria-label="Sesli konuş">'.concat(SES_MIK, "</button>") : "", '<button class="btn primary" aria-label="Gönder">').concat(I.send, '</button></form>\n    <div class="gz-h">').concat(t ? '<button class="fchip" data-act="kc-ilk">'.concat(SI.play, "Çalışmaya başla</button>") : "", '<button class="fchip" data-act="gz-sure">').concat(I.timer).concat(sn ? "Süreyi duraklat" : "Süre başlat", '</button><a class="fchip" href="#/asistan/sor">').concat(I.chat, 'Sohbet</a></div>\n    <footer><button class="link sm" data-act="gz-kucult">').concat(gzPref().k ? "Büyüt" : "Küçült", "</button>").concat(window.documentPictureInPicture ? '<button class="link sm" data-act="gz-pip">Masaüstüne çıkar</button>' : "", '<button class="link sm" data-act="gz-gizle">Gizle</button></footer>');
  el.appendChild(p);
  gzSigdir(p);
  b.setAttribute("aria-expanded", "true");
  const inp = $("input", p);
  if (matchMedia("(pointer: fine)").matches) inp.focus({ preventScroll: true });
  $("form", p).addEventListener("submit", (e) => __async(this, null, function* () {
    e.preventDefault();
    const q = inp.value.trim(), c = $(".gz-c", p);
    if (!q || CH.busy) return;
    inp.value = "";
    const r = komut(q);
    if (r) {
      c.innerHTML = "<p>".concat(esc(r.y), "</p>");
      gzSigdir(p);
      gzYuz("happy");
      if (r.f || r.git) setTimeout(() => {
        gzPanel(false);
        komutGit(r);
      }, 700);
      return;
    }
    if (!AI.ready()) {
      gzPanel(false);
      aiNeed();
      return;
    }
    c.innerHTML = '<p class="ch-wait"><span class="spinner" aria-hidden="true"></span>Düşünüyorum…</p>';
    gzYuz("think");
    GZ.akis = CH.akis = (s, son, err) => {
      if (!GZ.panel) return;
      if (err) c.innerHTML = '<p class="err">'.concat(esc(err), "</p>");
      else if (s) {
        c.innerHTML = mdLite(s);
        c.scrollTop = c.scrollHeight;
      }
      gzSigdir(p);
      if (son || err) {
        CH.akis = null;
        gzYuz("happy");
        if (!err) c.insertAdjacentHTML("beforeend", '<a class="link sm" href="#/asistan/sor">Sohbette devam et</a>');
      }
    };
    yield chSend(q);
  }));
}
document.addEventListener("pointerdown", (e) => {
  if (GZ.panel && !e.target.closest("#gezen") && !e.target.closest(".sheet-wrap")) gzPanel(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || sheetEl) return;
  if (GZ.panel) {
    gzPanel(false);
    $(".gz-b", GZ.el).focus();
  } else if (GZ.balonda) gzSus();
}, true);
function gzMasaustu() {
  return __async(this, null, function* () {
    gzPanel(false);
    try {
      const w = yield window.documentPictureInPicture.requestWindow({ width: 230, height: 270 }), cs = getComputedStyle(document.documentElement), v = (n) => "".concat(n, ":").concat(cs.getPropertyValue(n), ";");
      GZ.pip = w;
      const d = w.document;
      d.title = MASCOT.name;
      d.documentElement.lang = "tr";
      const st = d.createElement("style");
      st.textContent = ":root{".concat(["--bg", "--surface", "--ink", "--ink-2", "--line", "--brand", "--brand-ink", "--brand-soft"].map((n) => cs.getPropertyValue(n) ? v(n) : "").join(""), "}\n      *{box-sizing:border-box}body{margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:10px;background:var(--bg);color:var(--ink);font:600 13px/1.35 Nunito,system-ui,sans-serif;text-align:center;overflow:hidden}#s{margin:0;padding:8px 11px;border-radius:14px;background:var(--surface);max-height:96px;overflow:auto}#s:empty{display:none}#m{animation:sal 3.4s ease-in-out infinite;cursor:pointer}#t{font-size:26px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1}#t:empty{display:none}\n      button{border:0;border-radius:11px;padding:7px 14px;font:inherit;font-weight:800;background:var(--brand);color:var(--brand-ink);cursor:pointer}.mascot{display:block;overflow:visible;stroke:#2A1D52;stroke-width:1.7}.mascot .m-ns{stroke:none}.m-eye{transform-origin:60px 56px;animation:blink 5.5s infinite}.m-wing{transform-origin:60px 66px;animation:kanat 3s ease-in-out infinite}.m-kuy{transform-origin:78px 108px;animation:kuyruk 3.6s ease-in-out infinite}.m-kulak{transform-origin:46px 38px;animation:kulak 6.4s ease-in-out infinite}.m-kulak.k2{transform-origin:72px 36px;animation-delay:.35s}.m-sal{transform-origin:60px 12px;animation:salla 4.8s ease-in-out infinite}.m-boy{transform-origin:62px 112px;animation:boy 2.8s ease-in-out infinite}.m-isik,.m-hale{animation:isik 2.8s ease-in-out infinite}.zip #m{animation:zip .5s 3}\n      @keyframes blink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}@keyframes kanat{0%,62%,100%{transform:scaleX(1)}70%{transform:scaleX(.8)}78%{transform:scaleX(1)}86%{transform:scaleX(.84)}}@keyframes sal{50%{transform:translateY(-6px)}}@keyframes kuyruk{50%{transform:rotate(-8deg)}}@keyframes kulak{0%,82%,100%{transform:rotate(0)}88%{transform:rotate(-9deg)}94%{transform:rotate(4deg)}}@keyframes salla{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes boy{50%{transform:scale(1.03,.95)}}@keyframes isik{50%{opacity:.35}}@keyframes zip{50%{transform:translateY(-16px)}}@media (prefers-reduced-motion:reduce){*{animation:none !important}}");
      d.head.appendChild(st);
      d.body.innerHTML = '<p id="s" role="status"></p><div id="m"></div><div id="t"></div><button id="b"></button>';
      const q = (i) => d.getElementById(i);
      let yuz = "", sonO = 0;
      const ciz = () => {
        const n = sureNow(), m = n ? "ok" : mascotMood();
        if (yuz !== m) {
          yuz = m;
          q("m").innerHTML = mascotSVG(m, 104);
        }
        q("t").textContent = n ? n.txt : "";
        q("b").textContent = n ? "Duraklat" : "Süreyi başlat";
        if (Date.now() - sonO > 9e4) {
          sonO = Date.now();
          const o = kcOneri().find((x) => n ? x.p >= 90 : true);
          q("s").textContent = n ? o ? o.t : "".concat(n.ad, " sürüyor. Yanındayım.") : o ? o.t : "Buradayım.";
        }
      };
      q("b").addEventListener("click", () => {
        sureToggle();
        sonO = 0;
        ciz();
      });
      q("m").addEventListener("click", () => {
        sonO = 0;
        ciz();
        try {
          window.focus();
        } catch (e) {
        }
      });
      ciz();
      const h = setInterval(ciz, 500);
      w.addEventListener("pagehide", () => {
        clearInterval(h);
        GZ.pip = null;
        gzPaint();
      });
      gzPaint();
    } catch (e) {
      GZ.pip = null;
      toast("Masaüstü penceresi açılamadı.");
      gzPaint();
    }
  });
}
Object.assign(ACT, {
  "gz-kapat": () => {
    const o = GZ.balonda;
    if (o && o.a) ACT["kc-sus"]({ dataset: { k: o.id } });
    gzSus();
  },
  "gz-panel-kapat": () => gzPanel(false),
  "gz-ses": () => {
    gzPanel(false);
    sesKonus();
    gzPaint();
  },
  "gz-sure": () => {
    sureToggle();
    gzPanel(false);
    toast(sureNow() ? "Süre başladı." : "Süre duraklatıldı.");
  },
  "gz-kucult": () => {
    const k = gzPref().k;
    gzPanel(false);
    gzPref({ k: k ? 0 : 1, x: GZ.x < innerWidth / 2 ? 0 : 1 });
    gzPaint();
    if (!k) toast("Küçüldü. Geri büyütmek için içeri sürükle.");
  },
  "gz-pip": () => gzMasaustu(),
  "gz-gizle": () => {
    gzPanel(false);
    gzPref({ on: 0 });
    gzPaint();
    toast("Maskot gizlendi. Profil sayfasından yeniden açabilirsin.");
  },
  "gz-ayar": () => {
    const p = gzPref(), on = gzAcik();
    gzPref({ on: on ? 0 : 1, k: 0, x: p.x, y: p.y });
    gzPaint();
    render();
    toast(on ? "Gezen maskot kapandı." : "Gezen maskot açıldı.");
  }
});
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("#gezen .gz-e, #gezen .gz-c [data-act], #gezen .gz-h a");
  if (b) setTimeout(() => {
    gzSus();
    gzPanel(false);
  }, 0);
});
window.addEventListener("resize", () => {
  if (GZ.el) gzPaint();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) GZ.son = Date.now();
});
setInterval(() => {
  if (!GZ.el || GZ.el.hidden || document.hidden) return;
  if (!GZ.uyku && !GZ.panel && !sureNow() && Date.now() - GZ.son > 4 * 6e4) {
    GZ.uyku = true;
    GZ.el.classList.add("uyku");
    gzSus();
    gzPaint();
  } else if (Math.random() < 0.14) gzTur();
}, 15e3);
setInterval(gzOner, 6e4);
setTimeout(gzOner, 12e3);
