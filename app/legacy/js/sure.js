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
const T = () => DB.d.timer;
const modeMins = (m) => m === "focus" ? DB.d.focus.focus : m === "brk" ? DB.d.focus.brk : DB.d.focus.long;
const MODE_NAME = { focus: "Odak", brk: "Kısa mola", long: "Uzun mola" };
const pmFmt = (s) => {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600);
  return (h ? h + ":" : "") + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
};
const pmLeft = () => T().running ? (T().endAt - Date.now()) / 1e3 : T().left;
let audioCtx = null;
function audioWake() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
  } catch (e) {
  }
}
function pmSetMode(m) {
  const t = T();
  t.mode = m;
  t.left = modeMins(m) * 60;
  t.running = false;
  t.endAt = 0;
  DB.save(true);
}
function pmStart() {
  if (sdKilit()) return;
  const t = T();
  t.running = true;
  t.endAt = Date.now() + t.left * 1e3;
  DB.save(true);
  audioWake();
  pmLoop();
}
function pmPause() {
  const t = T();
  t.left = Math.max(0, Math.round((t.endAt - Date.now()) / 1e3));
  t.running = false;
  DB.save(true);
  pmLoop();
}
function pmLoop() {
  sureLoop();
}
function beep() {
  if (DB.d.profile.sound !== false && audioCtx) {
    try {
      [0, 0.3, 0.6].forEach((s) => {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.connect(g);
        g.connect(audioCtx.destination);
        o.frequency.value = 784;
        g.gain.setValueAtTime(0.18, audioCtx.currentTime + s);
        g.gain.exponentialRampToValueAtTime(1e-3, audioCtx.currentTime + s + 0.25);
        o.start(audioCtx.currentTime + s);
        o.stop(audioCtx.currentTime + s + 0.26);
      });
    } catch (e) {
    }
  }
  try {
    if (navigator.vibrate) navigator.vibrate([180, 90, 180]);
  } catch (e) {
  }
}
function sureNotify(text) {
  try {
    if (document.hidden && "Notification" in window && Notification.permission === "granted" && navigator.serviceWorker) navigator.serviceWorker.ready.then((r) => r.showNotification(APP.name, { body: text, icon: "icons/icon-192.png", badge: "icons/favicon.png", tag: "sure", data: { url: "./#/odak" } })).catch(() => {
    });
  } catch (e) {
  }
}
function pmTick() {
  const t = T();
  if (!t.running) return pmLoop();
  if (t.endAt - Date.now() <= 0) {
    const was = t.mode;
    let msg;
    t.running = false;
    if (was === "focus") {
      const before = (DB.d.stats.days[dayKey()] || {}).focus || 0, min = modeMins("focus"), goalMin = DB.d.profile.dailyFocus || 120;
      sureLog(min, "o", { at: t.endAt - min * 6e4 });
      if (typeof gzTepki === "function") gzTepki("odak");
      if (before < goalMin && before + min >= goalMin) setTimeout(() => toast("Günlük odak hedefine ulaştın: " + goalMin + " dakika. Harika!"), 1800);
      if (t.roundsDay !== dayKey()) {
        t.roundsDay = dayKey();
        t.rounds = 0;
      }
      t.rounds++;
      pmSetMode(t.rounds % 4 === 0 ? "long" : "brk");
      msg = "Odak turu bitti. Şimdi mola.";
    } else {
      pmSetMode("focus");
      msg = "Mola bitti. Hazırsan devam.";
    }
    toast(msg);
    sureNotify(msg);
    beep();
    DB.save(true);
    if (route.page === "odak" || route.page === "bugun") render();
    else sureRepaint();
    return pmLoop();
  }
}
const SW = () => {
  const w = DB.d.sw;
  if (!Array.isArray(w.laps)) w.laps = [];
  return w;
};
const swMs = () => SW().acc + (SW().running ? Date.now() - SW().startAt : 0);
const swFmt = (ms) => {
  const s = Math.floor(ms / 1e3), h = Math.floor(s / 3600);
  return (h ? h + ":" : "") + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
};
function swLoop() {
  sureLoop();
}
function swStart() {
  const w = SW();
  if (w.running || sdKilit()) return;
  if (!w.acc) {
    w.first = Date.now();
    w.seg = [];
  }
  w.running = true;
  w.startAt = Date.now();
  w.gor = 0;
  DB.save(true);
  audioWake();
  swLoop();
}
function swPause() {
  const w = SW();
  if (!w.running) return;
  const n = Date.now();
  w.seg = (w.seg || []).concat([[w.startAt, n]]).slice(-80);
  w.acc += n - w.startAt;
  w.running = false;
  DB.save(true);
  swLoop();
}
function swClear() {
  const w = SW();
  Object.assign(w, { running: false, acc: 0, startAt: 0, first: 0, laps: [], seg: [], gor: 0 });
}
function swSeg() {
  const w = SW(), ms = swMs(), s = (w.seg || []).concat(w.running ? [[w.startAt, Date.now()]] : []);
  return Math.abs(s.reduce((a, x) => a + x[1] - x[0], 0) - ms) < 1500 ? s : [[w.first || Date.now() - ms, (w.first || Date.now() - ms) + ms]];
}
function swKis(ms) {
  const w = SW(), s = swSeg();
  let t = 0;
  ms = Math.max(0, Math.min(swMs(), Math.round(ms)));
  w.seg = [];
  s.forEach(([a, b]) => {
    const k = Math.min(b - a, ms - t);
    if (k > 0) {
      w.seg.push([a, a + k]);
      t += k;
    }
  });
  w.acc = ms;
  w.running = false;
  w.startAt = 0;
  w.laps = w.laps.filter((x) => x <= ms);
}
function swAra(ms) {
  const w = SW(), n = Date.now(), b = Math.max(w.startAt, n - ms);
  if (!w.running) return;
  if (b > w.startAt) w.seg = (w.seg || []).concat([[w.startAt, b]]);
  w.acc += b - w.startAt;
  w.startAt = n;
  if (!w.acc) w.first = n;
}
const lapLen = (i) => SW().laps[i] - (i ? SW().laps[i - 1] : 0);
function swCommit() {
  const w = SW(), ms = swMs(), min = Math.floor(ms / 6e4), n = w.q ? w.laps.length : 0, G = [];
  if (n) {
    const k = (w.s || "") + "|" + (w.k || ""), m = DB.d.qt = DB.d.qt || {}, x = m[k] = m[k] || [0, 0];
    x[0] += n;
    x[1] += Math.round(w.laps[n - 1] / 1e3);
  }
  if (min >= 1) {
    swSeg().forEach(([a, b]) => {
      const s = G[G.length - 1];
      if (s && a - s.b < 3e5) {
        s.ms += b - a;
        s.b = b;
      } else G.push({ a, b, ms: b - a });
    });
    const B = G.filter((g) => g.ms >= 6e4), l = B.length ? B : [{ a: w.first || Date.now() - ms, ms }], en = l.reduce((x, y) => y.ms > x.ms ? y : x);
    let kal = min;
    l.forEach((g, i) => {
      const m = i === l.length - 1 ? kal : Math.min(kal, Math.floor(g.ms / 6e4));
      kal -= m;
      if (m >= 1) sureLog(m, w.q ? "s" : "k", { at: g.a, n: g === en ? n : 0 });
    });
  }
  swClear();
  DB.save(true);
  swLoop();
  return min;
}
function swSave() {
  const min = swCommit();
  toast(min >= 1 ? min + " dakika çalışma kaydedildi." : "1 dakikadan kısa olduğu için kaydedilmedi.");
  if (route.page === "calis") sureRepaint();
  else render();
}
const EX_PLAN = {
  TYT: { dk: 165, b: () => [["Türkçe", 40, 45], ["Sosyal", 20, 20], ["Matematik", 40, 60], ["Fen", 20, 30]] },
  AYT: { dk: 180, b: () => ({ EA: [["Matematik", 40, 90], ["Edebiyat ve Sosyal-1", 40, 80]], SOZ: [["Edebiyat ve Sosyal-1", 40, 80], ["Sosyal-2", 40, 90]] })[DB.d.profile.track] || [["Matematik", 40, 85], ["Fen", 40, 85]] },
  YDT: { dk: 120, b: () => [["Kelime, dil bilgisi, cloze", 30, 35], ["Cümle ve çeviri", 20, 30], ["Paragraf", 30, 50]] }
};
const exNew = (ad, o) => {
  const dk = o && o.dk || EX_PLAN[ad].dk;
  return Object.assign({ ad, dk, left: dk * 60, endAt: 0, running: false, i: 0, uy: 0, first: 0, b: (o && o.b || EX_PLAN[ad].b()).map(([n, q, o2]) => ({ n, q, o: o2, ms: 0 })) }, o && o.dnm ? { dnm: o.dnm, sb: 1 } : {});
};
const EX = () => DB.d.ex && DB.d.ex.b ? DB.d.ex : DB.d.ex = exNew(DB.d.profile.track === "DIL" ? "YDT" : "TYT");
const exLeft = () => {
  const x = EX();
  return Math.max(0, x.running ? (x.endAt - Date.now()) / 1e3 : x.left);
};
const exUsed = () => Math.max(0, EX().dk * 60 - exLeft() - (EX().kac || 0));
const exAd = () => EX().ad === "Karma" ? "Karma deneme" : EX().ad + " denemesi";
const exOn = () => {
  const x = EX();
  return x.running || x.left < x.dk * 60;
};
const exPart = () => exUsed() * 1e3 - EX().b.reduce((a, p) => a + p.ms, 0);
function exGo() {
  const x = EX();
  if (x.running) {
    if (sdKilit()) return;
    x.left = exLeft();
    x.running = false;
  } else {
    if (!exOn()) x.first = Date.now();
    x.running = true;
    x.endAt = Date.now() + x.left * 1e3;
    audioWake();
  }
  DB.save(true);
  sureLoop();
}
function exGec(j) {
  const x = EX();
  if (!x.sb || j === x.i || !x.b[j]) return;
  const p = exPart();
  if (x.b[x.i] && p > 0) x.b[x.i].ms += p;
  x.i = j;
  if (sureMode() === "ex") sureRepaint();
}
function exNext() {
  const x = EX();
  if (x.i >= x.b.length) return;
  if (x.sb) {
    dnmBolumGec((x.i + 1) % x.b.length);
    return;
  }
  x.b[x.i].ms = Math.max(0, exPart());
  x.i++;
  DB.save(true);
  sureRepaint();
  if (x.i >= x.b.length) toast("Bütün bölümler bitti. Kalan sürede boşlarına dön ya da denemeyi bitir.");
}
function exEnd(el) {
  const uzak = EX().endAt && !EX().running && Date.now() - EX().endAt > 6e5, x = EX(), dn = x.dnm && DNM.al(x.dnm), used = exUsed(), min = Math.round(used / 60);
  if (x.i < x.b.length && exPart() > (x.sb ? 0 : 3e4)) x.b[x.i].ms += exPart();
  const b = x.b.filter((p) => p.ms > 0).map((p) => [p.n, Math.round(p.ms / 6e4), p.q]), ad = x.ad;
  if (min >= 5) {
    sureLog(min, "d", { at: x.first || Date.now() - used * 1e3, k: dn ? DNM.ad(dn) : ad + " denemesi", s: "" });
    DB.d.exT = (DB.d.exT || []).concat([{ d: dayKey(), ad, dk: min, b }]).slice(-60);
  }
  DB.d.ex = EX_PLAN[ad] ? exNew(ad) : null;
  DB.save(true);
  sureLoop();
  sureRepaint();
  beep();
  if (dn) {
    dnmBitti(dn, { sn: used, b, uzak, el });
    return;
  }
  if (min < 5) {
    toast("5 dakikadan kısa sürdüğü için kaydedilmedi.");
    return;
  }
  openSheet(ad + " denemesi bitti", '<div class="m-head">'.concat(mascotSVG("happy", 56), "<p><strong>").concat(swFmt(used * 1e3), "</strong> sürdü").concat(min < EX_PLAN[ad].dk ? ", " + (EX_PLAN[ad].dk - min) + " dakikan arttı" : "", ".</p></div>\n    ").concat(b.length ? '<ul class="kv-l">'.concat(b.map(([n, m, q]) => "<li><span>".concat(esc(n), "</span><strong>").concat(m, ' dk</strong><span class="hint">').concat(q, " soru, soru başına ").concat(Math.round(m * 60 / q), " sn</span></li>")).join(""), "</ul>") : "", '\n    <div class="row"><button class="btn primary" data-act="ex-new">Netlerini gir</button><button class="btn" data-act="sheet-close">Sonra</button></div>\n    ').concat(uzak ? '<p class="hint">Süre, uygulama kapalıyken doldu. <button class="link sm" data-act="kyd-dn">Denemeyi bitirmemiştim, kaydı sil</button></p>' : ""));
}
function exTick() {
  const x = EX();
  if (!x.running) return;
  const left = exLeft();
  if (left <= 0) {
    if (x.sd && sdPasif()) return;
    x.left = 0;
    x.running = false;
    sureNotify("Süre doldu, deneme bitti.");
    exEnd();
    return;
  }
  [[900, 1, "Son 15 dakika."], [300, 2, "Son 5 dakika. Boş bıraktıklarına son kez bak."]].forEach(([s, b, m]) => {
    if (left <= s && !(x.uy & b) && x.dk * 60 > s * 2) {
      x.uy |= b;
      toast(m);
      sureNotify(m);
      beep();
    }
  });
}
const sureFor = () => {
  const w = SW();
  return { s: w.s || "", k: w.k || "", tid: w.tid || "" };
};
function sureSet(o) {
  const w = SW();
  w.s = o.s || "";
  w.k = o.k || "";
  w.tid = o.tid || "";
  DB.save();
  sureRepaint();
}
const sureTask = () => {
  const [wk, id] = (SW().tid || "").split("|");
  return id ? DB.task(wk, id) : null;
};
function sureLog(min, t, o) {
  const f = sureFor(), task = sureTask();
  if (typeof calMin === "function") calMin(min);
  logWork(min, Object.assign({ s: f.s, k: f.k, t }, o || {}));
  if (task && t !== "d") task.dk = (task.dk || 0) + min;
}
const sureMode = () => ui.fmode || (EX().running ? "ex" : SW().running || SW().acc ? "sw" : "pm");
function sureNow() {
  if (EX().running) return { m: "ex", txt: pmFmt(exLeft()), ad: exAd() };
  if (SW().running) return { m: "sw", txt: swFmt(swMs()), ad: SW().k || SW().s || "Kronometre" };
  if (T().running) return { m: "pm", txt: pmFmt(pmLeft()), ad: MODE_NAME[T().mode] };
  return null;
}
const SURE = { t: null, lock: null, pip: null };
function sureLoop() {
  clearInterval(SURE.t);
  SURE.t = sureNow() ? setInterval(sureTick, 250) : null;
  sureWake();
  surePaint();
  if (typeof ortSayac === "function") ortSayac();
}
function sureTick() {
  if (T().running && T().endAt <= Date.now()) pmTick();
  if (EX().running) exTick();
  KYD.nabiz();
  surePaint();
}
function sureWake() {
  return __async(this, null, function* () {
    const want = !!sureNow() && !document.hidden && /^(odak|calis|oda)$/.test(route.page);
    try {
      if (want && !SURE.lock && navigator.wakeLock) {
        SURE.lock = "bekle";
        const l = yield navigator.wakeLock.request("screen");
        SURE.lock = l;
        l.addEventListener("release", () => {
          if (SURE.lock === l) SURE.lock = null;
        });
      } else if (!want && SURE.lock && SURE.lock.release) {
        const l = SURE.lock;
        SURE.lock = null;
        yield l.release();
      }
    } catch (e) {
      SURE.lock = null;
    }
  });
}
function sureSor(ms) {
  if (!SW().running || ms < 10 * 6e4 || sheetEl) return;
  const dk = Math.round(ms / 6e4), n = Date.now(), son = n - ms;
  if (dk > 150 || dk > 60 && KYD.gece(son / 6e4, n / 6e4) >= 60) return kydSor(son);
  const box = openSheet("Süre işlemeye devam etti", '<div class="m-head">'.concat(mascotSVG("think", 56), "<p>Ekrandan <strong>").concat(dkYaz(dk), '</strong> uzak kaldın. Kâğıttan mı çalışıyordun, yoksa ara mı verdin?</p></div><div class="row"><button class="btn primary" data-act="sheet-close">Çalışıyordum, say</button><button class="btn" id="ss-x">Ara verdim, çıkar</button></div><button class="link sm" id="ss-n">Bir kısmında çalıştım</button>'));
  $("#ss-x", box).addEventListener("click", () => {
    swAra(Date.now() - son);
    DB.save(true);
    closeSheet();
    sureRepaint();
  });
  $("#ss-n", box).addEventListener("click", () => {
    closeSheet();
    kydSor(son);
  });
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (SW().running) {
      SW().gor = Date.now();
      DB.persist();
    }
    return;
  }
  const uz = SW().running && SW().gor ? Date.now() - SW().gor : 0;
  SW().gor = 0;
  sureLoop();
  if (uz) sureSor(uz);
});
window.addEventListener("pagehide", () => {
  if (DB.d && SW().running) {
    SW().gor = Date.now();
    DB.persist();
  }
});
window.addEventListener("hashchange", () => {
  sureWake();
  document.body.classList.remove("sure-full");
});
const SI = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5Z" style="fill:currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13" style="stroke-width:3.4"/></svg>',
  flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V4M6 5c4-2.5 7 2.5 12 0v9c-5 2.5-8-2.5-12 0"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.5 12.5 4 4 9-9.5"/></svg>',
  pip: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><rect x="12" y="11.5" width="7" height="5" rx="1.2" style="fill:currentColor"/></svg>'
};
const dialHTML = (f, run, ic, alt, cls) => {
  const g = (DB.d.stats.days[dayKey()] || {}).focus || 0, hedef = DB.d.profile.dailyFocus || 120;
  return '<div class="dial '.concat(cls || "").concat(run ? " run" : "", '"><svg viewBox="0 0 240 240" aria-hidden="true">\n    <circle class="dial-tick" cx="120" cy="120" r="113" pathLength="60"/><circle class="dial-bg" cx="120" cy="120" r="98"/>\n    <circle class="dial-fg" cx="120" cy="120" r="98" pathLength="100" style="').concat(run && run.s ? "animation:dial-s ".concat(run.s, "s linear ").concat(-run.b, "s infinite") : "stroke-dashoffset:".concat(100 * (1 - f)), '"/>\n    <g class="dial-dot" style="').concat(run && run.s ? "animation:dial-d ".concat(run.s, "s linear ").concat(-run.b, "s infinite") : "transform:rotate(".concat(360 * f, "deg)"), '"><circle cx="120" cy="22" r="7.5"/></g>\n    <circle class="dial-gb" cx="120" cy="120" r="84"/><circle class="dial-gf" cx="120" cy="120" r="84" pathLength="100" style="stroke-dashoffset:').concat(100 * (1 - Math.min(1, g / hedef)), '"/></svg>\n    <div class="dial-c"><p class="sure-t" role="timer" aria-live="off">').concat(ic, '</p><p class="sure-u">').concat(alt, "</p></div></div>");
};
function sureHTML(pane) {
  const m = ui.fmode = sureMode(), f = sureFor(), day = DB.d.stats.days[dayKey()] || {}, goal = DB.d.profile.dailyFocus || 120;
  const seg = '<div class="seg sure-seg" role="tablist" aria-label="Sayaç türü">'.concat([["pm", "Odak sayacı"], ["sw", "Kronometre"], ["ex", "Deneme"]].map(([k, l]) => '<button class="seg-b'.concat(m === k ? " on" : "", '" data-act="f-mode" data-m="').concat(k, '" role="tab" aria-selected="').concat(m === k, '">').concat(l).concat({ pm: T(), sw: SW(), ex: EX() }[k].running && m !== k ? '<i class="seg-on" title="çalışıyor"></i>' : "", "</button>")).join(""), "</div>");
  const kon = '<button class="sure-s" data-act="sure-s" style="--c:'.concat(subjColor(f.s), '"><span class="sure-sd" aria-hidden="true"></span><span>').concat(f.s || f.k ? esc([f.s, f.k].filter(Boolean).join(" · ")) : "Ne çalışıyorsun? Ders seç", "</span>").concat(I.next, "</button>");
  let body;
  if (m === "pm") {
    const t = T(), left = pmLeft(), top = modeMins(t.mode) * 60;
    body = '<div class="seg small" role="tablist" aria-label="Tur">'.concat(["focus", "brk", "long"].map((x) => '<button class="seg-b'.concat(t.mode === x ? " on" : "", '" data-act="pm-mode" data-m="').concat(x, '" role="tab" aria-selected="').concat(t.mode === x, '"').concat(t.running ? " disabled" : "", ">").concat(MODE_NAME[x], "</button>")).join(""), "</div>\n      ").concat(kon).concat(dialHTML(Math.max(0, Math.min(1, left / top)), t.running ? {} : null, pmFmt(left), MODE_NAME[t.mode] + ", " + modeMins(t.mode) + " dk", t.mode === "focus" ? "" : "mola"), '\n      <div class="sure-ctl"><button class="sure-b" data-act="pm-reset">').concat(I.refresh, '<span>Sıfırla</span></button><button class="sure-go" data-act="pm-go" aria-label="').concat(t.running ? "Duraklat" : "Başlat", '">').concat(t.running ? SI.pause : SI.play, '</button><button class="sure-b" data-act="focus-set">').concat(I.gear, '<span>Süreler</span></button></div>\n      <p class="hint center">Bugün ').concat(t.roundsDay === dayKey() ? t.rounds : 0, " tur bitti. ").concat(t.running && t.mode === "focus" ? "Bitince mola kendiliğinden gelir." : "Her 4 turdan sonra uzun mola.", "</p>");
  } else if (m === "sw") {
    const w = SW(), ms = swMs(), L = w.laps.length, on = w.running || w.acc, son = ms - (L ? w.laps[L - 1] : 0), lens = w.laps.map((x, i) => lapLen(i)), ort = L ? w.laps[L - 1] / L : 0, mx = Math.max(1, ...lens);
    body = "".concat(kon).concat(dialHTML(ms / 1e3 % 60 / 60, w.running ? { s: 60, b: ms / 1e3 % 60 } : null, swFmt(ms), '<span class="sure-lap">'.concat(L || w.q ? (w.q ? "Soru " : "Tur ") + (L + 1) + " · " + swFmt(son) : "Bugün " + (day.focus || 0) + "/" + goal + " dk", "</span>")), '\n      <div class="sure-ctl"><button class="sure-b" data-act="sw-lap"').concat(w.running ? "" : " disabled", ">").concat(SI.flag, "<span>").concat(w.q ? "Soru bitti" : "Tur", '</span></button><button class="sure-go" data-act="sw-go" aria-label="').concat(w.running ? "Duraklat" : "Başlat", '">').concat(w.running ? SI.pause : SI.play, '</button><button class="sure-b" data-act="sw-save"').concat(on ? "" : " disabled", ">").concat(SI.stop, '<span>Bitir</span></button></div>\n      <div class="sure-alt"><label class="st"><input type="checkbox" id="sw-q"').concat(w.q ? " checked" : "", "><span>Soru say: her soruda bir kez dokun, soru başına süreni gör</span></label>").concat(on && !w.running ? '<button class="link sm" data-act="sw-reset">Kaydetmeden sıfırla</button>' : "", "</div>\n      ").concat(L ? '<div class="laps"><p class="laps-h"><strong>'.concat(L, " ").concat(w.q ? "soru" : "tur", "</strong><span>ortalama ").concat(swFmt(ort), '</span><button class="link sm" data-act="sw-unlap">Sonuncuyu geri al</button></p><ol reversed>').concat(lens.map((x, i) => [x, i]).slice(-30).reverse().map(([x, i]) => "<li".concat(L > 2 && x === mx ? ' class="uz"' : "", "><span>").concat(i + 1, '</span><i style="width:').concat(Math.max(4, Math.round(x / mx * 100)), '%"></i><b>').concat(swFmt(x), "</b></li>")).join(""), "</ol></div>") : "");
  } else {
    const x = EX(), left = exLeft(), on = exOn(), cur = x.b[x.i];
    body = "".concat(on ? "" : '<div class="seg small" role="tablist" aria-label="Sınav">'.concat(Object.keys(EX_PLAN).map((k) => '<button class="seg-b'.concat(x.ad === k ? " on" : "", '" data-act="ex-pick" data-x="').concat(k, '" role="tab" aria-selected="').concat(x.ad === k, '">').concat(k, "</button>")).join(""), "</div>"), "\n      ").concat(dialHTML(Math.max(0, Math.min(1, left / (x.dk * 60))), x.running ? {} : null, pmFmt(left), on ? cur ? '<span class="sure-lap">'.concat(esc(cur.n), " · ").concat(swFmt(cur.ms + exPart()), "</span>") : "Kontrol zamanı" : x.ad + ", " + x.dk + " dakika", left < 300 ? "az" : ""), '\n      <div class="sure-ctl"><button class="sure-b" data-act="ex-part"').concat(x.running && cur ? "" : " disabled", ">").concat(SI.flag, "<span>Bölüm bitti</span></button>").concat(x.sd && x.running ? "" : '<button class="sure-go" data-act="ex-go" aria-label="'.concat(x.running ? "Duraklat" : "Başlat", '">').concat(x.running ? SI.pause : SI.play, "</button>"), '<button class="sure-b" data-act="ex-end"').concat(on ? "" : " disabled", ">").concat(SI.stop, "<span>").concat(x.sd ? "Teslim et" : "Bitir", "</span></button></div>\n      ").concat(x.sd && x.running ? '<p class="hint center">Süre bütün sınıfta aynı anda işler, durdurulamaz.</p>' : "", '<ol class="ex-b">').concat(x.b.map((p, i) => '<li class="'.concat(i === x.i && on ? "on" : (x.sb ? p.ms > 0 : i < x.i) ? "ok" : "", '"><span>').concat(esc(p.n), "<small>").concat(p.q, ' soru</small></span><b class="').concat(p.o && p.ms > p.o * 6e4 ? "uz" : "", '">').concat((x.sb ? p.ms > 0 : i < x.i) ? swFmt(p.ms) : p.o ? "öneri " + p.o + " dk" : "", "</b></li>")).join(""), "</ol>").concat(pane || isTeacher() ? "" : '<p class="center">'.concat(x.dnm && DNM.al(x.dnm) ? '<button class="link" data-act="dnm-ac" data-id="'.concat(x.dnm, '">').concat(esc(DNM.ad(DNM.al(x.dnm))), ": optik formu aç</button>") : '<a class="link" href="#/deneme">Cevaplarını dijital optiğe işaretle, netin ve analizin çıksın</a>', "</p>"));
  }
  return '<section class="sure'.concat(pane ? " pane" : "", '" data-m="').concat(m, '">').concat(seg).concat(body, "</section>");
}
function sureRepaint() {
  const el = $(".sure");
  if (el) el.outerHTML = sureHTML(el.classList.contains("pane"));
  surePaint();
  if (typeof calHead === "function") calHead();
}
function surePaint() {
  const m = sureMode(), el = $(".sure"), now = sureNow();
  if (el && el.dataset.m === m) {
    const t = $(".sure-t", el), lap = $(".sure-lap", el), set = (s) => {
      if (t && t.textContent !== s) t.textContent = s;
    };
    if (m === "sw") {
      const w = SW(), L = w.laps.length, ms = swMs();
      set(swFmt(ms));
      if (lap && (L || w.q)) lap.textContent = (w.q ? "Soru " : "Tur ") + (L + 1) + " · " + swFmt(ms - (L ? w.laps[L - 1] : 0));
    } else {
      const left = m === "pm" ? pmLeft() : exLeft(), top = m === "pm" ? modeMins(T().mode) * 60 : EX().dk * 60, f = Math.max(0, Math.min(1, left / top));
      set(pmFmt(left));
      if (m === "ex" && lap && EX().b[EX().i]) lap.textContent = EX().b[EX().i].n + " · " + swFmt(EX().b[EX().i].ms + exPart());
      const fg = $(".dial-fg", el), dot = $(".dial-dot", el);
      if (fg) {
        fg.style.strokeDashoffset = 100 * (1 - f);
        dot.style.transform = "rotate(".concat(360 * f, "deg)");
      }
    }
  }
  const badge = $("#tab-odak-b");
  if (badge) {
    badge.textContent = now ? now.txt : "";
    badge.hidden = !now;
  }
  const cl = $("#cal-t");
  if (cl) {
    const s = now ? now.txt : swMs() ? swFmt(swMs()) : "Başlat";
    if (cl.textContent !== s) cl.textContent = s;
  }
  if (SURE.pip && !SURE.pip.closed) {
    const d = SURE.pip.document, b = d.getElementById("t");
    if (b) {
      b.textContent = now ? now.txt : pmFmt(0);
      d.getElementById("a").textContent = now ? now.ad : "Durdu";
    }
  }
  document.title = now ? now.txt + " · " + now.ad : APP.name;
  if (typeof odmTik === "function") odmTik();
}
const pmPaint = surePaint, swPaint = surePaint;
function focusView() {
  const t = T();
  if (t.roundsDay !== dayKey()) {
    t.roundsDay = dayKey();
    t.rounds = 0;
  }
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(/* @__PURE__ */ new Date(), -i);
    days.push({ d, m: (DB.d.stats.days[dayKey(d)] || {}).focus || 0 });
  }
  const mx = Math.max(60, ...days.map((x) => x.m)), total = days.reduce((a, x) => a + x.m, 0), bas = +fromKey(dayKey(days[0].d)) / 6e4;
  const ders = {};
  (DB.d.log || []).forEach((l) => {
    if (l[0] >= bas && l[2]) ders[l[2]] = (ders[l[2]] || 0) + l[1];
  });
  const dl = Object.entries(ders).sort((a, b) => b[1] - a[1]).slice(0, 6), dm = dl.length ? dl[0][1] : 1;
  return '\n  <header class="page-head"><h1>Odak</h1><div class="row nowrap ph-r">'.concat("documentPictureInPicture" in window ? '<button class="icon-btn" data-act="sure-pip" aria-label="Küçük pencerede göster" title="Küçük pencerede göster">'.concat(SI.pip, "</button>") : "", '<button class="icon-btn" data-act="sure-full" aria-label="Tam ekran" title="Tam ekran">').concat(I.expand, "</button></div></header>\n  ").concat(kydSerit()).concat(sureHTML()).concat(ortSerit(), '\n  <a class="focus-cta" href="#/calis"><span class="fc-ic">').concat(I.notebook, "</span><span><strong>Çalışma ekranı</strong><span>Video, PDF, defter ve ").concat(mAd(), ' yan yana; süre de orada işler.</span></span><span class="fc-go">').concat(I.next, "</span></a>\n  ").concat(typeof SP !== "undefined" && SP.on ? '<section class="block sp-card mini"><div class="sp-head">'.concat(SP_ICON, '<div><h2>Spotify</h2></div><a class="link sm" href="#/medya">Listeler</a></div><div id="sp-mini">').concat(spNowHTML(true), "</div></section>") : "", '\n  <div class="fc-l"><a class="focus-cta sade" href="#/odam"><span class="fc-ic">').concat(I.oda, "</span><span><strong>Odam</strong><span>").concat(isTeacher() ? "Odanı" : "XP'nle", " döşe, ").concat(mAd("le"), ' birlikte çalış.</span></span><span class="fc-go">').concat(I.next, '</span></a>\n  <a class="focus-cta sade" href="#/medya"><span class="fc-ic">').concat(I.music, "</span><span><strong>").concat(Player.cur ? "Çalıyor: " + esc(Player.cur.title || "") : "Müzik ve video", "</strong><span>YouTube'da ders videosu, Spotify'da çalışma listesi.</span></span><span class=\"fc-go\">").concat(I.next, "</span></a>\n  ").concat(Cloud.enabled ? '<a class="focus-cta sade" href="#/odalar"><span class="fc-ic">'.concat(I.rooms, '</span><span><strong>Arkadaşlarınla çalış</strong><span>Ortak sayaçlı bir odaya gir; kamera isteğe bağlı.</span></span><span class="fc-go">').concat(I.next, "</span></a>") : "", "</div>\n  ").concat(DB.d.profile.why ? '<aside class="why small"><p class="why-t">'.concat(esc(DB.d.profile.why), "</p></aside>") : "", '\n  <section class="block">\n    <div class="block-head"><h2>Son 7 gün</h2><span class="hint">').concat(total >= 60 ? Math.floor(total / 60) + " sa " + total % 60 + " dk" : total + " dk", '</span></div>\n    <div class="bars">').concat(days.map((x) => '<div class="bar-c"><div class="bar" style="height:'.concat(Math.round(x.m / mx * 100), '%" title="').concat(x.m, ' dk"></div><span>').concat(DAYS_S[(x.d.getDay() + 6) % 7], "</span></div>")).join(""), "</div>\n    ").concat(dl.length ? '<ul class="d-bars">'.concat(dl.map(([s, m]) => '<li style="--c:'.concat(subjColor(s), '"><span>').concat(esc(s), '</span><i style="width:').concat(Math.max(4, Math.round(m / dm * 100)), '%"></i><b>').concat(m, " dk</b></li>")).join(""), "</ul>") : "", '\n    <p class="hint">Bugün ').concat((DB.d.stats.days[dayKey()] || {}).focus || 0, "/").concat(DB.d.profile.dailyFocus || 120, ' dakika. En az 10 dakikalık odak günlük serine sayılır.</p>\n    <a class="link" href="#/kayit">Kayıtları gör ve düzelt</a>\n  </section>');
}
function sureSubjSheet() {
  const w = DB.week(thisWeek()), ts = w ? w.tasks.filter((t) => t.day === todayIdx() && !t.done) : [], f = sureFor();
  const subs = Array.from(new Set((TRACKS[DB.d.profile.track] ? TRACKS[DB.d.profile.track].subjects : SUBJ_ORDER).concat(f.s ? [f.s] : [])));
  const box = openSheet("Ne çalışıyorsun?", "".concat(ts.length ? '<p class="f-h">Bugünün görevleri</p><ul class="menu">'.concat(ts.map((t) => '<li><button data-tid="'.concat(esc(t.id), '" style="--c:').concat(subjColor(t.subject), '"><span class="sure-sd" aria-hidden="true"></span><span>').concat(esc(t.label || sentence(t.text)), "</span></button></li>")).join(""), "</ul>") : "", '\n    <p class="f-h">Dersler</p><div class="chips">').concat(subs.map((s) => '<button class="fchip'.concat(f.s === s && !f.tid ? " on" : "", '" data-s="').concat(esc(s), '">').concat(esc(s), "</button>")).join(""), '<button class="fchip').concat(!f.s && !f.k ? " on" : "", '" data-s="">Ders seçmeden</button></div>'));
  box.addEventListener("click", (e) => {
    const a = e.target.closest("[data-tid]"), b = e.target.closest("[data-s]");
    if (!a && !b) return;
    if (a) {
      const t = ts.find((x) => x.id === a.dataset.tid);
      sureSet({ s: t.subject, k: t.topic || "", tid: thisWeek() + "|" + t.id });
    } else sureSet({ s: b.dataset.s });
    closeSheet();
  });
}
function surePip() {
  return __async(this, null, function* () {
    if (SURE.pip && !SURE.pip.closed) {
      SURE.pip.close();
      SURE.pip = null;
      return;
    }
    try {
      const w = SURE.pip = yield window.documentPictureInPicture.requestWindow({ width: 260, height: 130 }), cs = getComputedStyle(document.documentElement), v = (n) => cs.getPropertyValue(n);
      w.document.body.innerHTML = '<div id="t" role="timer"></div><div id="a"></div><button id="b"></button>';
      const st = w.document.createElement("style");
      st.textContent = "body{margin:0;height:100vh;display:grid;place-content:center;text-align:center;font-family:Nunito,system-ui,sans-serif;background:".concat(v("--bg"), ";color:").concat(v("--ink"), "}#t{font-size:44px;font-weight:800;font-variant-numeric:tabular-nums;line-height:1.1}#a{color:").concat(v("--ink-2"), ";font-size:13px;margin-bottom:6px}#b{border:0;border-radius:10px;padding:6px 14px;font:inherit;font-weight:700;background:").concat(v("--brand"), ";color:").concat(v("--brand-ink"), ";cursor:pointer}");
      w.document.head.appendChild(st);
      const b = w.document.getElementById("b"), ad = () => {
        b.textContent = sureNow() ? "Duraklat" : "Devam et";
      };
      ad();
      b.addEventListener("click", () => {
        sureToggle();
        ad();
      });
      surePaint();
    } catch (e) {
      toast("Küçük pencere açılamadı.");
    }
  });
}
const tamMi = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function tamEkran() {
  const d = document, el = d.documentElement;
  try {
    const r = tamMi() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (el.requestFullscreen || el.webkitRequestFullscreen || (() => {
    })).call(el);
    if (r && r.catch) r.catch(() => {
    });
  } catch (e) {
  }
}
function sureToggle() {
  if (sdKilit()) return;
  const m = sureMode(), on = { pm: () => T().running, sw: () => SW().running, ex: () => EX().running }, go = { pm: () => T().running ? pmPause() : pmStart(), sw: () => SW().running ? swPause() : swStart(), ex: exGo };
  if (!on[m]()) Object.keys(on).forEach((k) => {
    if (k !== m && on[k]()) {
      go[k]();
      toast({ pm: "Odak sayacı", sw: "Kronometre", ex: "Deneme süresi" }[k] + " duraklatıldı.");
    }
  });
  go[m]();
  sureRepaint();
}
Object.assign(ACT, {
  "pm-go": () => sureToggle(),
  "sw-go": () => sureToggle(),
  "ex-go": () => sureToggle(),
  "pm-reset": () => {
    pmSetMode(T().mode);
    pmLoop();
    sureRepaint();
  },
  "pm-mode": (el) => {
    if (T().running) return;
    pmSetMode(el.dataset.m);
    sureRepaint();
  },
  "f-mode": (el) => {
    ui.fmode = el.dataset.m;
    sureRepaint();
  },
  "sw-lap": () => {
    const w = SW(), ms = swMs();
    if (!w.running || ms - (w.laps[w.laps.length - 1] || 0) < 800) return;
    w.laps.push(Math.round(ms));
    if (w.laps.length > 300) w.laps.shift();
    DB.save();
    try {
      if (navigator.vibrate) navigator.vibrate(18);
    } catch (e) {
    }
    sureRepaint();
  },
  "sw-unlap": () => {
    SW().laps.pop();
    DB.save();
    sureRepaint();
  },
  "sw-save": () => swSave(),
  "sw-reset": (el) => {
    if (el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.textContent = "Süre silinsin mi? Tekrar bas";
      return;
    }
    swClear();
    DB.save(true);
    swLoop();
    sureRepaint();
  },
  "ex-pick": (el) => {
    DB.d.ex = exNew(el.dataset.x);
    DB.save();
    sureRepaint();
  },
  "ex-part": () => exNext(),
  "ex-end": (el) => {
    const d = EX().sd && DNM.al(EX().dnm || "");
    if (d) {
      dnmBitirSor(d);
      return;
    }
    if (el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      const s = el.querySelector("span");
      if (s) s.textContent = "Bitsin mi?";
      return;
    }
    exEnd();
  },
  "sure-s": () => sureSubjSheet(),
  "sure-pip": () => surePip(),
  "sure-full": () => {
    const on = document.body.classList.toggle("sure-full");
    if (on !== tamMi()) tamEkran();
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "sw-q") {
    SW().q = e.target.checked;
    DB.save();
    sureRepaint();
  }
});
["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => document.addEventListener(ev, () => {
  if (!document.fullscreenElement && !document.webkitFullscreenElement) document.body.classList.remove("sure-full");
}));
document.addEventListener("keydown", (e) => {
  if (route.page !== "odak" || sheetEl || e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select|button|a)$/i.test(e.target && e.target.tagName || "")) return;
  if (e.key === " ") {
    e.preventDefault();
    sureToggle();
  } else if (/^t$/i.test(e.key)) {
    if (sureMode() === "sw") ACT["sw-lap"]();
    else if (sureMode() === "ex" && EX().running) exNext();
  } else if (/^f$/i.test(e.key)) ACT["sure-full"]();
});
