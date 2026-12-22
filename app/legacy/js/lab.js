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
const LAB = { sims: [], stop: null, cur: null, flt: "", S: null, inst: null, yol: "", uzakta: false, yeni: 0 };
const labId = () => String(route.arg || "").split("/")[0], labKod = () => String(route.arg || "").split("/").slice(1).join("/");
const labOyna = (tur, a, b, c) => {
  LAB.yeni = 1;
  if (!LAB.uzakta && typeof dnOyna === "function") dnOyna(tur, a, b, c);
};
const labAsp = (s) => typeof s.aspect === "function" ? s.aspect() : s.aspect || (s.d3 ? 0.84 : 0.62);
function defSim(o) {
  const s = LAB.sims.find((x) => x.id === o.id);
  if (s) Object.assign(s, o);
  else LAB.sims.push(o);
}
let labKonuT = null;
function labKonuYol(slug) {
  if (!labKonuT) {
    labKonuT = /* @__PURE__ */ Object.create(null);
    Object.keys(TS_LAB).forEach((d) => Object.keys(TS_LAB[d]).forEach((k) => {
      labKonuT[topicSlug(d, k)] = TS_LAB[d][k];
    }));
  }
  return labKonuT[slug] || "";
}
function simsFor(slug) {
  const y = labKonuYol(slug).split("/")[0], l = LAB.sims.filter((s2) => s2.id !== y && (s2.topics || []).includes(slug)), s = y && LAB.sims.find((s2) => s2.id === y);
  return s ? [s].concat(l) : l;
}
const simHref = (slug, s) => "#/lab/" + (labKonuYol(slug).split("/")[0] === s.id ? labKonuYol(slug) : s.id);
const LAB_SUBJ = ["Biyoloji", "Kimya", "Fizik", "Matematik", "Geometri", "Coğrafya"];
const LAB_IC = {
  Fizik: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c3 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.5-6 5.5-10Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/></svg>',
  Kimya: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/></svg>',
  Biyoloji: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5c0 5 10 6 10 11s-10 2-10 6M17 3.5c0 5-10 6-10 11"/><path d="M8.5 7h7M8.5 17h7M10 12h4"/></svg>',
  Matematik: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h5M7.5 4.5v5M14 7h5M5.5 15.5l4 4M9.5 15.5l-4 4M14 16h5M14 19h5"/></svg>',
  Geometri: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 20.5 19h-17Z"/><path d="M7.5 19a4.5 4.5 0 0 0-1.8-3.6"/></svg>',
  "Coğrafya": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.3 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.3-3.8-8.5s1.2-6.1 3.8-8.5Z"/></svg>'
};
const nf = (x, d) => (Number.isFinite(x) ? x : 0).toLocaleString("tr-TR", { maximumFractionDigits: d == null ? 1 : d, minimumFractionDigits: 0 });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
function labCard(s) {
  const seen = DB.d.labSeen && DB.d.labSeen[s.id], [tm, tt] = typeof dnSay === "function" ? dnSay(s.id) : [0, 0];
  return '<li><a class="lab-card" href="#/lab/'.concat(s.id, '" style="--c:').concat(subjColor(s.subject), '">\n    <span class="lc-pic"><img src="img/lab/').concat(s.id, '.webp" alt="" width="320" height="200" loading="lazy" decoding="async" onerror="this.remove()"><span class="lc-ic" aria-hidden="true">').concat(LAB_IC[s.subject] || I.flask, "</span>").concat(s.d3 ? '<span class="lc-3d">3B</span>' : "").concat(tm ? '<span class="lc-ok" title="'.concat(s.kur ? "Görev" : "Tahmin", ": ").concat(tt, " içinden ").concat(tm, ' tamam">').concat(tm >= tt ? "★ " : "").concat(tm, "/").concat(tt, '<span class="sr"> tamam</span></span>') : seen ? '<span class="lc-ok" title="Denedin">✓<span class="sr">denendi</span></span>' : "", '</span>\n    <span class="lc-b"><strong>').concat(esc(s.title), "</strong><span>").concat(esc(s.blurb), "</span></span></a></li>");
}
function labListHTML() {
  const f = LAB.flt, n3 = LAB.sims.filter((s) => s.d3).length;
  const order = (l) => l.slice().sort((a, b) => (b.d3 ? 1 : 0) - (a.d3 ? 1 : 0));
  const kur = LAB.sims.filter((s) => s.kur), ders = LAB_SUBJ.filter((x) => !f || x === f).map((sub) => [sub, order(LAB.sims.filter((s) => s.subject === sub && (f || !s.kur)))]).filter((g) => g[1].length);
  const groups = f === "3b" ? [["3B modeller", LAB.sims.filter((s) => s.d3)]] : f === "kur" ? [["Kendin kur", kur]] : f ? ders : [["Kendin kur", kur]].concat(ders);
  return '<div class="chips-row" role="group" aria-label="Deney filtresi">\n      '.concat([["", "Tümü"], ["kur", "Kendin kur (" + kur.length + ")"], ["3b", "3B modeller (" + n3 + ")"]].concat(LAB_SUBJ.map((x) => [x, x])).map(([k, l]) => '<button class="fchip'.concat(f === k ? " on" : "", '" data-act="lab-f" data-f="').concat(esc(k), '" aria-pressed="').concat(f === k, '">').concat(esc(l), "</button>")).join(""), "</div>\n    ").concat(groups.map(([sub, list]) => '<section class="lab-sec"><h2>'.concat(esc(sub), '<span class="hint">').concat(list.length, '</span></h2><ul class="lab-grid">').concat(list.map(labCard).join(""), "</ul></section>")).join(""));
}
function labView() {
  if (labId() === "defter") return dnDefterView();
  if (route.arg) return simView();
  const seen = Object.keys(DB.d.labSeen || {}).filter((id) => LAB.sims.some((s) => s.id === id)).length;
  return '<header class="page-head"><h1>Laboratuvar</h1></header>\n    <p class="sub">Önce tahmin et, sonra deneyi yap, ne olduğunu gör. '.concat(LAB.sims.length, " deney").concat(seen ? "; ".concat(seen, " tanesini denedin") : "", ".</p>\n    ").concat(dnOzet(), '\n    <div id="lab-list">').concat(labListHTML(), "</div>");
}
const I_TAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
function simView() {
  const s = LAB.sims.find((x) => x.id === labId());
  if (!s) return '<header class="page-head slim"><a class="back" href="#/lab">'.concat(I.back, "Laboratuvar</a></header>") + emptyBlock("Deney bulunamadı", "", '<a class="btn" href="#/lab">Laboratuvara dön</a>');
  return '<header class="page-head slim"><a class="back" href="#/lab">'.concat(I.back, "Laboratuvar</a></header>").concat(simBody(s));
}
function simBody(s, bolme) {
  const topic = (s.topics || []).find((t) => sumFor(t));
  const sd = topic && sumFor(topic);
  const same = LAB.sims.filter((x) => x.subject === s.subject), next = same[(same.indexOf(s) + 1) % same.length];
  return '<div class="sim-page">\n      <div class="sim-head"><p class="sim-chip">'.concat(chip(s.subject)).concat(s.d3 ? '<span class="tag">3B model</span>' : "", "</p>").concat(document.fullscreenEnabled || document.webkitFullscreenEnabled ? '<button class="btn sm sim-full" data-act="sim-full">'.concat(I_TAM, "<span>Tam ekran</span></button>") : "", '</div>\n      <h1 class="page-title">').concat(esc(s.title), '</h1>\n      <p class="sub">').concat(esc(s.lead || s.blurb), '</p>\n      <div class="sim-tah" id="sim-tah"></div>\n      <div class="sim-stage').concat(s.d3 ? " d3" : "").concat(s.kur ? " kur" : "", '" id="sim-stage" style="--asp:').concat(labAsp(s), '"><canvas id="sim-cv" aria-label="').concat(esc(s.title)).concat(s.d3 ? " üç boyutlu modeli. Ok tuşlarıyla döndür, artı ve eksiyle yaklaştır." : " animasyonu", '" role="img"').concat(s.d3 ? ' tabindex="0"' : "", "></canvas>\n        ").concat(s.d3 ? '<div class="sim-labels" id="sim-labels" aria-hidden="true"></div>\n        <div class="sim-tools"><button class="icon-btn sm" data-act="sim-z" data-z="0.8" aria-label="Yaklaştır"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><button class="icon-btn sm" data-act="sim-z" data-z="1.25" aria-label="Uzaklaştır"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button class="icon-btn sm" data-act="sim-home" aria-label="Görünümü sıfırla">'.concat(I.refresh, "</button></div>") : "", '\n        <div class="sim-msg" id="sim-msg" hidden></div></div>\n      <div class="sim-arac" id="sim-arac" hidden></div>\n      <div class="sim-read" id="sim-read" aria-live="polite"></div>\n      <div class="sim-ctl" id="sim-ctl"></div>\n      <div class="sim-def" id="sim-def"></div>\n      ').concat(s.tries && s.tries.length ? '<section class="block sim-try"><h2 class="f-h">Bunu dene</h2><ol>'.concat(s.tries.map((t) => "<li>".concat(esc(t), "</li>")).join(""), "</ol></section>") : "", "\n      ").concat(s.note ? '<section class="block"><h2 class="f-h">Akılda kalsın</h2><p>'.concat(s.note, "</p></section>") : "", "\n      ").concat(bolme ? "" : "".concat(sd ? '<a class="focus-cta" href="#/konu/'.concat(encodeURIComponent(topic), '"><span class="fc-ic">').concat(I.book, "</span><span><strong>Konu özeti: ").concat(esc(sd.topic || sd.name || s.title), '</strong><span>Formüller, kavramlar ve çözümlü sorular</span></span><span class="fc-go">').concat(I.next, "</span></a>") : "", "\n      ").concat(typeof tsSimLink === "function" ? tsSimLink(s) : "", "\n      ").concat(next && next !== s ? '<a class="sim-next" href="#/lab/'.concat(next.id, '"><span class="hint">Sıradaki deney</span><strong>').concat(esc(next.title), "</strong>").concat(I.next, "</a>") : ""), "\n    </div>");
}
function simLinksHTML(slug) {
  const list = simsFor(slug);
  if (!list.length) return "";
  return '<div class="sim-links">'.concat(list.map((s) => '<a class="focus-cta" href="'.concat(simHref(slug, s), '" style="--c:').concat(subjColor(s.subject), '"><span class="fc-ic">').concat(I.flask, "</span><span><strong>Deney: ").concat(esc(s.title), "</strong><span>").concat(esc(s.blurb), '</span></span><span class="fc-go">').concat(I.next, "</span></a>")).join(""), "</div>");
}
labView.after = () => {
  if (route.arg && labId() !== "defter") simView.after();
};
simView.after = () => {
  const s = LAB.sims.find((x) => x.id === labId());
  if (s) openSim(s);
};
const JS_IN = {};
function loadJS(p) {
  return JS_IN[p] = JS_IN[p] || new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = (window.__DO_LEGACY ? "legacy/" : "") + p;
    s.onload = () => res();
    s.onerror = () => {
      delete JS_IN[p];
      s.remove();
      rej(new Error("load " + p));
    };
    document.head.appendChild(s);
  });
}
function stopSim() {
  LAB.cur = LAB.fit = null;
  if (typeof dnDur === "function") dnDur();
  if (LAB.stop) {
    LAB.stop();
    LAB.stop = null;
  }
  LAB.inst = null;
}
function simMsg(html) {
  const m = $("#sim-msg");
  if (!m) return;
  m.hidden = !html;
  m.innerHTML = html || "";
}
function openSim(def) {
  return __async(this, null, function* () {
    stopSim();
    LAB.cur = def.id;
    LAB.yol = route.page === "lab" ? route.arg : "";
    const cv = $("#sim-cv");
    const here = () => LAB.cur === def.id && document.contains(cv);
    if (!def.init) {
      simMsg('<span class="spinner" aria-hidden="true"></span>Deney hazırlanıyor…');
      try {
        for (const f of def.file) yield loadJS(f);
        if (!def.init) throw new Error("eksik " + def.id);
      } catch (e) {
        if (here()) simMsg('<p>Deney indirilemedi. İnternete bağlanınca tekrar dene; bir kez açılınca internetsiz de çalışır.</p><button class="btn sm primary" data-act="sim-again">Tekrar dene</button>');
        return;
      }
      if (here()) {
        LAB.cur = null;
        const b = $("#cal-lab");
        if (b) {
          b.innerHTML = simBody(def, true);
          openSim(def);
        } else render();
      }
      return;
    }
    simMsg("");
    if (def.d3) yield runSim3(def, here);
    else runSim(def);
    if (here() && LAB.stop) dnKur(def);
    if (here() && !(DB.d.labSeen = DB.d.labSeen || {})[def.id]) {
      DB.d.labSeen[def.id] = dayKey();
      DB.save();
    }
  });
}
const simDark = () => matchMedia("(prefers-color-scheme: dark)").matches && document.documentElement.dataset.theme !== "light" || document.documentElement.dataset.theme === "dark";
function simPalette() {
  const cs = getComputedStyle(document.documentElement), v = (n) => cs.getPropertyValue(n).trim(), dark = simDark();
  return {
    ink: v("--ink") || "#221A3A",
    ink2: v("--ink-2") || "#6B6385",
    line: v("--line") || "#E4DEF2",
    bg: v("--surface") || "#fff",
    bg2: v("--surface-2") || "#F3EFFB",
    brand: v("--brand") || "#7C5CE6",
    ok: v("--ok") || "#1E9E5A",
    danger: v("--danger") || "#D7263D",
    dark,
    water: dark ? "rgba(80,150,255,.42)" : "rgba(64,140,255,.30)",
    waterTop: dark ? "rgba(140,190,255,.8)" : "rgba(40,110,230,.55)",
    hot: "#F05A47",
    cold: "#3B82F6",
    warn: "#F59E0B"
  };
}
function simUI(S, ctl, read) {
  ctl.innerHTML = "";
  S.kap = null;
  S.den = {};
  S.rnd = Math.random;
  const bar = $("#sim-arac");
  if (bar) {
    bar.innerHTML = "";
    bar.hidden = true;
  }
  S.arac = (html) => {
    bar.hidden = false;
    bar.innerHTML = html;
    return bar;
  };
  const add = (html) => {
    const d = document.createElement("div");
    d.innerHTML = html;
    const el = d.firstElementChild;
    (S.kap || ctl).appendChild(el);
    return el;
  };
  const degis = (id) => {
    if (S.changed) S.changed(id);
    labOyna("d", id, S.vals[id]);
  };
  S.slider = (id, label, min, max, step, val, fmt) => {
    S.vals[id] = val;
    fmt = fmt || ((x) => nf(x, 2));
    const el = add('<label class="sl"><span class="sl-h"><span>'.concat(esc(label), "</span><b>").concat(esc(fmt(val)), '</b></span><input type="range" min="').concat(min, '" max="').concat(max, '" step="').concat(step, '" value="').concat(val, '"></label>'));
    const inp = el.querySelector("input"), b = el.querySelector("b");
    inp.addEventListener("input", () => {
      S.vals[id] = Number(inp.value);
      b.textContent = fmt(S.vals[id]);
      degis(id);
    });
    S["set_" + id] = (v) => {
      S.vals[id] = v;
      inp.value = v;
      b.textContent = fmt(v);
    };
    S.den[id] = (v) => {
      if (typeof v !== "number" || !Number.isFinite(v)) return;
      S["set_" + id](clamp(v, Number(inp.min), Number(inp.max)));
      if (S.changed) S.changed(id);
    };
    S["max_" + id] = (v) => {
      inp.max = v;
      if (S.vals[id] > v) S["set_" + id](v);
    };
    return el;
  };
  S.choice = (id, label, opts, val) => {
    S.vals[id] = val;
    const el = add('<div class="sc"><span class="sl-h"><span>'.concat(esc(label), '</span></span><div class="chips">').concat(opts.map(([v, l]) => '<button type="button" class="fchip'.concat(v === val ? " on" : "", '" data-v="').concat(esc(String(v)), '">').concat(esc(l), "</button>")).join(""), "</div></div>"));
    el.addEventListener("click", (e) => {
      const bt = e.target.closest("[data-v]");
      if (!bt) return;
      const o = opts.find((x) => String(x[0]) === bt.dataset.v);
      S.vals[id] = o[0];
      el.querySelectorAll("[data-v]").forEach((x) => x.classList.toggle("on", x === bt));
      degis(id);
    });
    S["set_" + id] = (v) => {
      S.vals[id] = v;
      el.querySelectorAll("[data-v]").forEach((x) => x.classList.toggle("on", x.dataset.v === String(v)));
    };
    S.den[id] = (v) => {
      if (!opts.some((o) => o[0] === v)) return;
      S["set_" + id](v);
      if (S.changed) S.changed(id);
    };
    return el;
  };
  S.toggle = (id, label, val) => {
    S.vals[id] = val;
    const el = add('<label class="st"><input type="checkbox"'.concat(val ? " checked" : "", "><span>").concat(esc(label), "</span></label>"));
    const kt = el.querySelector("input");
    kt.addEventListener("change", (e) => {
      S.vals[id] = e.target.checked;
      degis(id);
    });
    S["set_" + id] = (v) => {
      S.vals[id] = !!v;
      kt.checked = !!v;
    };
    S.den[id] = (v) => {
      if (typeof v !== "boolean") return;
      S["set_" + id](v);
      if (S.changed) S.changed(id);
    };
    return el;
  };
  S.button = (label, fn, primary) => {
    const kp = S.kap || ctl;
    let row = kp.querySelector(".sb-row");
    if (!row) {
      row = document.createElement("div");
      row.className = "row sb-row";
      kp.appendChild(row);
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn" + (primary ? " primary" : "");
    b.textContent = label;
    b.addEventListener("click", () => {
      if (kp === ctl) labOyna("b", Array.from(row.children).indexOf(b));
      fn(b);
    });
    row.appendChild(b);
    return b;
  };
  let lastRead = "";
  S.read = (html) => {
    if (html !== lastRead) {
      lastRead = html;
      read.innerHTML = html;
    }
  };
  S.kv = (pairs) => S.read('<dl class="kv">'.concat(pairs.filter(Boolean).map(([k, v, cls]) => "<div".concat(cls ? ' class="'.concat(cls, '"') : "", "><dt>").concat(k, "</dt><dd>").concat(v, "</dd></div>")).join(""), "</dl>"));
}
function runSim(def) {
  const cv = $("#sim-cv");
  if (!cv) return;
  const stage = cv.parentElement, ctl = $("#sim-ctl"), read = $("#sim-read");
  const VW = 1e3, VH = Math.round(1e3 * labAsp(def));
  const g = cv.getContext("2d");
  const S = { W: VW, H: VH, g, vals: {}, t: 0, k: 1, ts: 1, changed: null };
  let taze = true;
  const palette = () => {
    S.c = simPalette();
    taze = true;
    LAB.yeni = 1;
  };
  palette();
  const fit = () => {
    const w = stage.clientWidth || 340, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(w * VH / VW * dpr);
    cv.style.height = Math.round(w * VH / VW) + "px";
    S.k = cv.width / VW;
    S.ts = clamp(560 / w, 1, 1.45);
    taze = true;
    LAB.yeni = 1;
  };
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    taze = true;
    LAB.yeni = 1;
  });
  simUI(S, ctl, read);
  S.font = (size, weight) => {
    g.font = "".concat(weight || 700, " ").concat(size, 'px Nunito, "Segoe UI", system-ui, sans-serif');
  };
  S.text = (str, x, y, o) => {
    o = o || {};
    const fs = (o.size || 30) * (o.fixed ? 1 : S.ts);
    S.font(fs, o.weight);
    g.fillStyle = o.color || S.c.ink;
    g.textAlign = o.align || "left";
    g.textBaseline = o.base || "alphabetic";
    if (o.bg) {
      const w = g.measureText(str).width, h = fs * 1.25, ax = o.align === "center" ? x - w / 2 : o.align === "right" ? x - w : x;
      g.save();
      g.fillStyle = o.bg;
      S.rr(ax - 8, y - h * 0.8, w + 16, h, 8);
      g.fill();
      g.restore();
      g.fillStyle = o.color || S.c.ink;
    }
    g.fillText(str, x, y);
  };
  S.rr = (x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  S.line = (x1, y1, x2, y2, color, w, dash) => {
    g.save();
    g.strokeStyle = color || S.c.ink;
    g.lineWidth = w || 3;
    if (dash) g.setLineDash(dash);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    g.restore();
  };
  S.circle = (x, y, r, fill, stroke, w) => {
    g.beginPath();
    g.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = w || 3;
      g.stroke();
    }
  };
  S.arrow = (x1, y1, x2, y2, color, w, label, lo) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 2) return;
    const a = Math.atan2(y2 - y1, x2 - x1), hw = (w || 6) * 2.6;
    g.save();
    g.strokeStyle = g.fillStyle = color;
    g.lineWidth = w || 6;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2 - Math.cos(a) * hw * 0.8, y2 - Math.sin(a) * hw * 0.8);
    g.stroke();
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - Math.cos(a - 0.45) * hw, y2 - Math.sin(a - 0.45) * hw);
    g.lineTo(x2 - Math.cos(a + 0.45) * hw, y2 - Math.sin(a + 0.45) * hw);
    g.closePath();
    g.fill();
    g.restore();
    if (label) {
      lo = lo || {};
      S.text(label, lo.x != null ? lo.x : x2 + (lo.dx || 14), lo.y != null ? lo.y : y2 + (lo.dy || 0), { size: lo.size || 28, color, base: "middle", align: lo.align, weight: 800 });
    }
  };
  S.axes = (box, xr, yr, o) => {
    o = o || {};
    const [bx, by, bw, bh] = box, c = S.c, X = (x) => bx + (x - xr[0]) / (xr[1] - xr[0]) * bw, Y = (y) => by + bh - (y - yr[0]) / (yr[1] - yr[0]) * bh;
    const each = (r, st, fn) => {
      for (let v = Math.ceil(r[0] / st - 1e-9) * st; v <= r[1] + st * 1e-6; v += st) fn(Math.abs(v) < st * 1e-6 ? 0 : v);
    };
    if (o.gx) each(xr, o.gx, (v) => S.line(X(v), by, X(v), by + bh, c.line, 1.5));
    if (o.gy) each(yr, o.gy, (v) => S.line(bx, Y(v), bx + bw, Y(v), c.line, 1.5));
    const ax = X(clamp(0, xr[0], xr[1])), ay = Y(clamp(0, yr[0], yr[1]));
    S.line(bx, ay, bx + bw, ay, c.ink2, 3);
    S.line(ax, by, ax, by + bh, c.ink2, 3);
    if (o.tx) each(xr, o.tx, (v) => {
      if (v || !o.ty) S.text(o.fx ? o.fx(v) : nf(v, 2).replace("-", "−"), X(v), ay + 10, { size: 19, color: c.ink2, align: "center", base: "top" });
    });
    if (o.ty) each(yr, o.ty, (v) => {
      if (v) S.text(o.fy ? o.fy(v) : nf(v, 2).replace("-", "−"), ax - 9, Y(v), { size: 19, color: c.ink2, align: "right", base: "middle" });
    });
    if (o.xl) S.text(o.xl, bx + bw, ay - 12, { size: 21, color: c.ink2, align: "right", weight: 800 });
    if (o.yl) S.text(o.yl, ax + 12, by + 14, { size: 21, color: c.ink2, weight: 800, base: "middle" });
    const A = {
      X,
      Y,
      iX: (x) => xr[0] + (x - bx) / bw * (xr[1] - xr[0]),
      iY: (y) => yr[0] + (by + bh - y) / bh * (yr[1] - yr[0]),
      clip(fn) {
        g.save();
        g.beginPath();
        g.rect(bx, by, bw, bh);
        g.clip();
        fn();
        g.restore();
      },
      plot(fn, color, w, a, b) {
        A.clip(() => {
          a = a == null ? xr[0] : a;
          b = b == null ? xr[1] : b;
          g.strokeStyle = color;
          g.lineWidth = w || 5;
          g.lineJoin = "round";
          g.beginPath();
          let on = false;
          const n = 240;
          for (let i = 0; i <= n; i++) {
            const x = a + (b - a) * i / n, y = fn(x);
            if (!Number.isFinite(y) || Math.abs(y) > 1e5) {
              on = false;
              continue;
            }
            if (on) g.lineTo(X(x), Y(y));
            else {
              g.moveTo(X(x), Y(y));
              on = true;
            }
          }
          g.stroke();
        });
      }
    };
    return A;
  };
  S.tempColor = (t) => {
    t = clamp(t, 0, 1);
    const r = Math.round(lerp(59, 240, t)), gg = Math.round(lerp(130, 90, t)), b = Math.round(lerp(246, 71, t));
    return "rgb(".concat(r, ",").concat(gg, ",").concat(b, ")");
  };
  LAB.S = S;
  const inst = LAB.inst = def.init(S) || {};
  const toV = (e) => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * VW / r.width, (e.clientY - r.top) * VH / r.height];
  };
  let dragging = false;
  const pil = inst.pinch ? /* @__PURE__ */ new Map() : null;
  let ara = 0;
  if (inst.down) {
    cv.style.touchAction = "none";
    cv.classList.add("draggable");
    const cift = () => {
      const a = Array.from(pil.values());
      return [Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
    };
    cv.addEventListener("pointerdown", (e) => {
      const [x, y] = toV(e);
      if (pil) {
        pil.set(e.pointerId, [x, y]);
        if (pil.size === 2) {
          if (dragging) {
            dragging = false;
            if (inst.up) inst.up(true);
          }
          ara = cift()[0];
          cv.setPointerCapture(e.pointerId);
          return;
        }
        if (pil.size > 2) return;
      }
      if (inst.down(x, y, e) !== false) {
        dragging = true;
        labOyna("p", "d", x, y);
        try {
          cv.setPointerCapture(e.pointerId);
        } catch (z) {
        }
        e.preventDefault();
      } else if (pil) try {
        cv.setPointerCapture(e.pointerId);
      } catch (z) {
      }
    });
    cv.addEventListener("pointermove", (e) => {
      const [x, y] = toV(e);
      if (pil && pil.has(e.pointerId)) {
        pil.set(e.pointerId, [x, y]);
        if (pil.size === 2) {
          const c = cift();
          if (ara && c[0] > 20) inst.pinch(ara / c[0], c[1], c[2]);
          ara = c[0];
          return;
        }
      }
      if (!dragging) {
        if (inst.ust && e.pointerType === "mouse") inst.ust(x, y);
        return;
      }
      if (inst.move) {
        inst.move(x, y);
        labOyna("p", "m", x, y);
      }
    });
    const up = (e) => {
      if (pil && e) {
        pil.delete(e.pointerId);
        ara = 0;
      }
      if (dragging) {
        dragging = false;
        if (inst.up) inst.up();
        labOyna("p", "u");
      }
    };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    if (inst.pinch) cv.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey && !stage.parentElement.classList.contains("tam")) return;
      e.preventDefault();
      const [x, y] = toV(e);
      inst.pinch(Math.exp(clamp(e.deltaY, -60, 60) * 6e-3), x, y);
    }, { passive: false });
  }
  if (inst.tus) {
    cv.tabIndex = 0;
    cv.addEventListener("keydown", (e) => {
      if (inst.tus(e)) e.preventDefault();
    });
  }
  let raf = 0, last = performance.now(), alive = true, seen = true;
  const io = window.IntersectionObserver ? new IntersectionObserver((es) => {
    seen = es[es.length - 1].isIntersecting;
  }) : null;
  if (io) io.observe(stage);
  const frame = (now) => {
    if (!alive) return;
    const dt = clamp((now - last) / 1e3, 0, 0.05);
    last = now;
    if (!document.hidden && (seen ? taze || !(inst.durgun && inst.durgun()) : LAB.yeni)) {
      const gor = seen;
      if (gor) S.t += dt;
      taze = !gor;
      LAB.yeni = 0;
      g.setTransform(S.k, 0, 0, S.k, 0, 0);
      g.clearRect(0, 0, VW, VH);
      g.fillStyle = S.c.bg;
      g.fillRect(0, 0, VW, VH);
      try {
        if (inst.draw) inst.draw(gor ? dt : 0, S.t);
      } catch (err) {
        console.error(err);
        alive = false;
      }
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  const ro = new ResizeObserver(fit);
  ro.observe(stage);
  LAB.fit = fit;
  const mq = matchMedia("(prefers-color-scheme: dark)"), onMq = () => palette();
  mq.addEventListener("change", onMq);
  LAB.stop = () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    if (io) io.disconnect();
    mq.removeEventListener("change", onMq);
    if (inst.bitir) inst.bitir();
  };
}
window.addEventListener("hashchange", () => {
  if (!/^(lab|calis|oda)$/.test(route.page) || !route.arg) stopSim();
});
["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => document.addEventListener(ev, () => {
  const p = $(".sim-page");
  if (!p) return;
  const on = (document.fullscreenElement || document.webkitFullscreenElement) === p, b = $(".sim-full span", p);
  p.classList.toggle("tam", on);
  if (b) b.textContent = on ? "Küçült" : "Tam ekran";
  if (LAB.fit) LAB.fit();
}));
VIEWS.lab = labView;
Object.assign(ACT, {
  "lab-f": (el) => {
    LAB.flt = el.dataset.f;
    const l = $("#lab-list");
    if (!l) return;
    const x = $(".chips-row", l).scrollLeft;
    l.innerHTML = labListHTML();
    $(".chips-row", l).scrollLeft = x;
  },
  "sim-again": () => {
    const b = $("#cal-lab"), s = LAB.sims.find((x) => x.id === (b ? b.dataset.id : labId()));
    if (s) openSim(s);
  },
  "sim-z": (el) => {
    if (LAB.zoom) LAB.zoom(Number(el.dataset.z));
  },
  "sim-home": () => {
    if (LAB.home) LAB.home();
  },
  "sim-full": () => {
    const d = document, p = $(".sim-page");
    if (!p) return;
    if (d.fullscreenElement || d.webkitFullscreenElement) {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      return;
    }
    const r = (p.requestFullscreen || p.webkitRequestFullscreen).call(p);
    if (r && r.catch) r.catch(() => toast("Tarayıcı tam ekrana izin vermedi."));
  }
});
[
  [["js/lab3d.js", "js/sims-3b-canli.js"], "Biyoloji", [
    ["hucre", "Hücre modeli", "Hayvan ve bitki hücresinin organellerini tanı, kendini sına.", ["biyoloji--canlilarin-karakteristik-ozellikleri", "biyoloji--genel-tekrar"]],
    ["dna", "DNA ve eşlenme", "Sarmalı aç, bazları ve hidrojen bağlarını say.", ["biyoloji--genel-tekrar"]],
    ["bolunme", "Mitoz ve mayoz", "Kromozomların evre evre nereye gittiğini izle.", ["biyoloji--genel-tekrar"]]
  ]],
  [["js/lab3d.js", "js/sims-3b-kimya.js"], "Kimya", [
    ["atom3d", "Atom modeli ve iyonlar", "Proton, nötron, elektron: 20 elementi kur, iyon oluştur.", ["kimya--periyodik-sistem", "kimya--iyonik-bagli-bilesikler"]],
    ["molekul", "Molekül şekilleri", "Su neden kırık doğru, metan neden dörtyüzlü?", ["kimya--kovalent-bag", "kimya--guclu-etkilesimler", "kimya--kimyasal-turler-arasi-etkilesimler"]],
    ["kristal", "Katıların iç yapısı", "Tuz, elmas, grafit, metal ve buzun içine gir.", ["kimya--katilar", "kimya--maddenin-halleri", "kimya--guclu-ve-zayif-etkilesimler"]],
    ["orbital", "Orbitaller", "s, p ve d orbitallerinin biçimi ve kuantum sayıları.", ["kimya--periyodik-sistem"]]
  ]],
  [["js/lab3d.js", "js/sims-3b-uzay.js"], "Geometri", [
    ["cisimler", "Katı cisimler ve açınımları", "Prizma, piramit, silindir, koni: aç, hacmini ve alanını gör.", []]
  ]],
  [["js/lab3d.js", "js/sims-3b-uzay.js"], "Coğrafya", [
    ["mevsim", "Dünya'nın hareketleri ve mevsimler", "Güneş ışınları nereye dik geliyor, gündüz kaç saat?", []],
    ["izohips", "İzohipsler ve yer şekilleri", "Araziyi döndür, haritadaki eğrilerle karşılaştır.", []]
  ]],
  [["js/lab3d.js", "js/sims-3b-uzay.js"], "Fizik", [
    ["manyetik", "Akımın manyetik alanı", "Tel, halka ve bobinin çevresindeki alanın yönünü bul.", []]
  ]],
  [["js/sims-ek-fizik.js"], "Fizik", [
    ["devre", "Elektrik devresi", "Seri ve paralel lambalar: hangisi daha parlak yanar?", []],
    ["optik", "Mercekler ve aynalar", "Cismi sürükle, görüntünün yerini ve boyunu izle.", []],
    ["kirilma", "Işığın kırılması", "Kırılma, sınır açısı ve tam yansıma.", []],
    ["atis", "Eğik atış", "Açıyı ve hızı seç, topu at, menzili karşılaştır.", []],
    ["dalga", "Dalgalar", "Dalga boyu, frekans, hız ve girişim.", []],
    ["harmonik", "Yay ve sarkaç", "Periyot neye bağlı, neye bağlı değil?", ["fizik--is-guc-ve-enerji"]]
  ]],
  [["js/kur.js", "js/sims-devre.js"], "Fizik", [
    ["devrekur", "Devre atölyesi", "Pil, lamba, direnç ve ölçü aletleriyle kendi devreni kur.", [], 8]
  ]],
  [["js/kur.js", "js/sims-optik.js"], "Fizik", [
    ["optikmasa", "Optik masası", "Lazer, mercek, ayna ve prizmayı istediğin yere koy.", [], 8]
  ]],
  [["js/kur.js", "js/sims-alan.js"], "Fizik", [
    ["alan", "Serbest deney alanı", "Cisim, eğik düzlem, yay ve ip: deneyini kendin tasarla.", ["fizik--is-guc-ve-enerji"], 8]
  ]],
  [["js/kur.js", "js/sims-cekim.js"], "Fizik", [
    ["cekim", "Kütle çekimi ve yörüngeler", "Gezegen fırlat, Kepler yasalarını sına, yıldız sistemi kur.", [], 7]
  ]],
  [["js/kur.js", "js/sims-fonk.js"], "Matematik", [
    ["fonk", "Grafik çizer", "Kendi fonksiyonunu yaz: kökler, tepe noktası, kesişim, alan.", [], 10]
  ]],
  [["js/lab3d.js", "js/sims-3b-vucut.js"], "Biyoloji", [
    ["vucut", "İnsan vücudu", "Yedi sistem, 55 organ ve kemik: dokun, lokmanın ve kanın yolunu izle.", ["biyoloji--hormonlar"]]
  ]],
  [["js/sims-ek-fen.js"], "Kimya", [
    ["ph", "Asit, baz ve titrasyon", "Asidin üstüne baz ekle, pH eğrisini çiz.", ["biyoloji--su-asit-ve-baz"]],
    ["hiz", "Tepkime hızı", "Tanecikler çarpışsın: sıcaklık, derişim ve katalizör.", []]
  ]],
  [["js/sims-ek-fen.js"], "Biyoloji", [
    ["osmoz", "Osmoz", "Hücre şişer mi, büzülür mü? Plazmoliz ve turgor.", ["biyoloji--su-asit-ve-baz", "biyoloji--inorganik-bilesikler"]],
    ["caprazlama", "Kalıtım: çaprazlama", "Anne babayı seç, yavruların oranını bul.", []],
    ["fotosentez", "Fotosentez hızı", "Işık, karbondioksit ve sıcaklık: hangisi sınırlıyor?", []]
  ]],
  [["js/sims-ek-mat.js"], "Matematik", [
    ["parabol", "Parabol", "a, b ve c'yi değiştir; köklere ve tepe noktasına bak.", []],
    ["birim", "Birim çember", "Açıyı çevir: sinüs, kosinüs, tanjant nereden geliyor?", []],
    ["turev", "Türev ve integral", "Teğetin eğimi ve eğrinin altındaki alan.", []],
    ["zar", "Olasılık deneyi", "Zarı bin kez at, sonuç teoriye yaklaşsın.", []]
  ]],
  [["js/sims-ek-mat.js"], "Geometri", [
    ["dogru", "Doğrunun denklemi", "İki noktayı sürükle: eğim, denklem, uzaklık.", []],
    ["cember", "Çemberde açılar", "Merkez açı, çevre açı ve çapı gören açı.", []]
  ]]
].forEach(([file, subject, list]) => list.forEach(([id, title, blurb, topics, gs]) => defSim({ id, subject, title, blurb, topics, file, gs: gs || 2, d3: file[0] === "js/lab3d.js", kur: file[0] === "js/kur.js" })));
