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
const CAL = { id: "", max: "", oto: false };
const CAL_IC = {
  video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="3.5"/><path d="m10.3 9.4 4.4 2.6-4.4 2.6Z" style="fill:currentColor"/></svg>',
  pdf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h4.5"/></svg>',
  duzen: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M12 4.5v15M12 12h8.5"/></svg>',
  yatay: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M12 4.5v15"/></svg>',
  dikey: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M3.5 12h17"/></svg>',
  takas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h11l-3-3M17 17H6l3 3"/></svg>',
  kucult: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  zaman: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h9l5 5v5M5 4v16h6"/><circle cx="17" cy="18" r="4"/><path d="M17 16v2l1.4 1"/></svg>'
};
const CAL_T = {
  video: { ad: "Video", ic: () => CAL_IC.video, kur: (el, c) => vidKur(el, c), kapat: () => vidKapat(), ek: ["vid-sec", "Değiştir"] },
  pdf: { ad: "PDF", ic: () => CAL_IC.pdf, kur: (el, c) => pkKur(el, c), kapat: () => pkKapat(), ek: ["pk-liste", "PDF'ler"] },
  defter: { ad: "Defter", ic: () => I.pen, kur: (el, c) => calDefter(el, c), kapat: () => {
    if (PENS.not) PENS.not.stop();
    ntFlush().catch(() => {
    });
    NT.cur = null;
  }, ek: ["cal-notlar", "Notlar"] },
  kebelek: { get ad() {
    return mAd();
  }, ic: () => I.spark, kur: (el) => {
    el.innerHTML = '<div class="cal-ask">'.concat(askHTML(), "</div>");
    askAfter();
  } },
  sure: { ad: "Süre", ic: () => I.timer, kur: (el) => {
    el.innerHTML = sureHTML(true);
    surePaint();
  } },
  deney: { ad: "Deney", ic: () => I.flask, kur: (el, c) => calDeney(el, c), kapat: () => stopSim(), ek: ["cal-deneyler", "Deneyler"] },
  ozet: { ad: "Özet", ic: () => I.book, kur: (el, c) => calOzet(el, c), ek: ["cal-konu", "Konu seç"] }
};
const calCur = () => CAL.id && DB.d.cal.find((c) => c.id === CAL.id) || null;
const calDar = () => innerWidth < 700 || innerHeight < 480 && innerWidth < 950;
const calSay = () => calDar() ? 2 : 3;
const calEl = (k) => $('.cal-p[data-p="'.concat(k, '"] .cal-b'));
const vidSaat = (s) => {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600);
  return (h ? h + ":" : "") + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
};
function calPref(set) {
  const c = calCur(), vid = !!c && c.t[0] === "video", dik = calDar() && innerWidth < innerHeight, k = (calDar() ? "t" : "g") + (innerWidth > innerHeight ? "y" : "d") + (vid ? "v" : "");
  let m = {};
  try {
    m = JSON.parse(localStorage.getItem("dersozetim.cal") || "{}");
  } catch (e) {
  }
  const p = Object.assign({ y: innerWidth > innerHeight ? "y" : "d", a: dik ? vid ? 45 : 62 : 55, b: 55 }, m[k]);
  if (set) {
    m[k] = Object.assign(p, set);
    try {
      localStorage.setItem("dersozetim.cal", JSON.stringify(m));
    } catch (e) {
    }
  }
  return p;
}
function calNew(o) {
  const c = Object.assign({ id: Date.now().toString(36), at: Date.now(), ad: "", s: "", k: "", tid: "", t: ["defter"], dk: 0 }, o);
  DB.d.cal = [c].concat(DB.d.cal).slice(0, 12);
  DB.save();
  return c;
}
function calAraclar(t) {
  const ty = t.type && t.type !== "diger" ? t.type : guessTask(t.text || t.label || "").type, u = String(t.text || "").toLocaleUpperCase("tr"), oz = t.topic && sumFor(topicSlug(t.subject, t.topic));
  if (/DENEME/.test(u) && !t.topic) return { tur: "deneme", t: ["optik", "sure", "defter"], ex: /AYT/.test(u) ? "AYT" : /YDT|YDS/.test(u) ? "YDT" : "TYT" };
  if (ty === "soru") return { tur: "soru", t: ["defter", "sure", "kebelek"] };
  if (ty === "tekrar") return { tur: "tekrar", t: oz ? ["ozet", "defter", "kebelek"] : ["defter", "kebelek"] };
  if (YT.wants(t) || t.topic) return { tur: "konu", t: ["video", "defter", "kebelek"] };
  return { tur: "diger", t: ["defter", "kebelek"] };
}
function calGorev(wk, id) {
  const t = DB.task(wk, id);
  if (!t) return;
  const tid = wk + "|" + id;
  let c = DB.d.cal.find((x) => x.tid === tid && !x.bit);
  if (!c) {
    const a = calAraclar(t), v = a.t.includes("video") ? YT.of(t) : null;
    c = calNew({ ad: t.label || sentence(t.text), s: t.subject || "", k: t.topic || "", tid, tur: a.tur, ex: a.ex || "", t: a.t, v: v ? { id: v.id, title: v.title, ch: v.ch, t: 0 } : null });
  } else if (c.v) {
    const s = YT.seri(t), x = s && s.vs.find((y2) => y2.id === c.v.id), y = x && x.ok && s.vs.find((z) => !z.ok);
    if (y) c.v = { id: y.id, title: y.title, ch: y.ch, t: 0 };
  }
  CAL.oto = true;
  go("#/calis/" + c.id);
}
function calSayac(c) {
  const f = sureFor();
  if (swMs() > 0 && (f.s !== c.s || f.k !== c.k || f.tid !== c.tid)) {
    const m = swCommit();
    if (m) toast("".concat(m, " dakika önceki çalışmana kaydedildi."));
  }
  sureSet({ s: c.s, k: c.k, tid: c.tid });
}
function calBaglam() {
  const c = calCur();
  return !c || !(c.s || c.k) ? "" : "\nŞu an çalışma ekranında: ".concat([c.s, c.k].filter(Boolean).join(", "), ".").concat(VID.id && c.v ? ' Yanında "'.concat(c.v.title, '" videosu açık (dakika ').concat(vidSaat(VID.t), ").") : "", " Kısa sorularını bu konuya göre anla.");
}
function calMin(min) {
  const w = SW(), c = calCur() || DB.d.cal.find((x) => x.tid && x.tid === w.tid && !x.bit);
  if (c) c.dk = (c.dk || 0) + min;
}
const SORU_SN = { Matematik: 105, Geometri: 105, Fizik: 95, Kimya: 85, Biyoloji: 60, "Türkçe": 65, Edebiyat: 45, Tarih: 45, "Coğrafya": 50, Felsefe: 50, "İngilizce": 60 };
function qSec(s, k) {
  const q = DB.d.qt || {}, a = q[(s || "") + "|" + (k || "")], b = [0, 0];
  if (a && a[0] >= 10) return a[1] / a[0];
  Object.keys(q).forEach((y) => {
    if (y.split("|")[0] === s) {
      b[0] += q[y][0];
      b[1] += q[y][1];
    }
  });
  return b[0] >= 15 ? b[1] / b[0] : SORU_SN[s] || 75;
}
function taskEst(t) {
  const u = String(t.text || t.label || "").toLocaleLowerCase("tr"), bes = (m2) => Math.max(5, Math.min(240, Math.round(m2 / 5) * 5));
  let m;
  if (m = u.match(/(\d{1,3})\s*(?:dk|dakika)/)) return Math.max(1, Math.min(240, Number(m[1])));
  if (m = u.match(/(\d{1,2})(?:[.,](\d))?\s*saat/)) return bes((Number(m[1]) + (m[2] ? Number(m[2]) / 10 : 0)) * 60);
  if (/deneme/.test(u) && !t.topic) return /ayt/.test(u) ? 180 : /ydt|yds/.test(u) ? 120 : t.subject && !/tyt/.test(u) ? 40 : 165;
  if (m = u.match(/(\d{1,3})\s*(?:adet\s*)?(?:soru|paragraf|problem)/)) return bes(Number(m[1]) * qSec(t.subject, t.topic) / 60);
  const ty = t.type && t.type !== "diger" ? t.type : guessTask(u).type, l = [];
  Object.values(DB.d.weeks).forEach((w) => w.tasks.forEach((x) => {
    if (x.done && x.dk >= 5 && x.subject === t.subject && (x.type || "diger") === (t.type || "diger")) l.push(x.dk);
  }));
  if (l.length >= 3) {
    l.sort((a, b) => a - b);
    return bes(l[Math.floor(l.length / 2)]);
  }
  const izl = ty !== "soru" && ty !== "tekrar" && typeof YT !== "undefined" && YT.wants(t), sr = izl ? YT.seri(t) : null, v = izl ? YT.of(t) : null, say = (x) => x && x.len ? x.len.split(":").reduce((a, b) => a * 60 + Number(b), 0) : 0;
  const sn = sr && sr.vs.length ? sr.vs.reduce((a, x) => a + (x.ok && !t.done ? 0 : say(x)), 0) / (sr.k && sr.k.hz || 1) || say(sr.vs[0]) : say(v);
  return sn ? bes(sn / 60 * (sr && sr.k ? 1.15 : 1.3)) : { video: 40, soru: 40, tekrar: 25, ders: 40 }[ty] || (t.topic ? 45 : 30);
}
function taskEstPaint() {
  $$(".t-go").forEach((b) => {
    const [wk, id] = b.dataset.k.split("|"), t = DB.task(wk, id), s = $("span", b);
    if (t && s) {
      const y = dkYaz(taskEst(t));
      if (s.textContent !== y) {
        s.textContent = y;
        b.setAttribute("aria-label", "Çalışmaya başla: ".concat(t.label || t.text, ", yaklaşık ").concat(taskEst(t), " dakika"));
      }
    }
  });
  const k = $(".kalan"), w = DB.week(thisWeek());
  if (k && w) {
    const n = w.tasks.filter((t) => t.day === todayIdx() && !t.done).reduce((a, t) => a + taskEst(t), 0);
    if (n) k.innerHTML = kalanYaz(n);
  }
}
const kalanYaz = (n) => dkYaz(n) + '<span class="kd"> kaldı</span>';
const dkYaz = (m) => m >= 60 ? Math.floor(m / 60) + " sa" + (m % 60 ? " " + m % 60 + " dk" : "") : m + " dk";
const calNere = (c) => [c.v && c.v.t > 20 ? "video " + vidSaat(c.v.t) : "", c.pdf && c.pg ? "PDF sayfa " + (c.pg + 1) : "", c.dnm && DNM.al(c.dnm) ? DNM.al(c.dnm).c.replace(/\./g, "").length + " soru işaretli" : "", c.dk ? c.dk + " dk çalıştın" : ""].filter(Boolean).join(" · ");
const calKart = (c) => '<li><button class="cal-k" data-act="cal-ac" data-id="'.concat(c.id, '" style="--c:').concat(subjColor(c.s), '"><span class="cal-ki">').concat((CAL_T[c.t[0]] || CAL_T.defter).ic(), '</span><span class="cal-kb"><strong>').concat(esc(c.ad || c.k || "Serbest çalışma"), "</strong><span>").concat(esc([c.s, calNere(c)].filter(Boolean).join(" · ") || ntWhen(c.at)), '</span></span><span class="cal-kg">').concat(SI.play, "</span></button></li>");
const calAcik = () => DB.d.cal.filter((c) => !c.bit && Date.now() - c.at < 14 * 864e5).sort((a, b) => b.at - a.at);
function calCard() {
  const c = calAcik().find((x) => x.dk || x.v && x.v.t > 20 || x.pg || Date.now() - x.at < 864e5);
  return c ? '<section class="cal-dev"><p class="cal-dh">Kaldığın yerden</p><ul class="cal-l">'.concat(calKart(c), "</ul></section>") : "";
}
function calHome() {
  const w = DB.week(thisWeek()), ts = (w ? w.tasks : []).filter((t) => t.day === todayIdx() && !t.done), l = calAcik().slice(0, 5);
  return '<header class="page-head"><h1>Çalışma ekranı</h1></header>\n  <p class="sub">Video, PDF, defter, '.concat(mAd(), ", süre ve deneyler aynı ekranda. Kaldığın yer kendiliğinden kaydedilir.</p>\n  ").concat(l.length ? '<h2 class="menu-h">Kaldığın yerden</h2><ul class="cal-l">'.concat(l.map(calKart).join(""), "</ul>") : "", "\n  ").concat(ts.length ? '<h2 class="menu-h">Bugünkü görevlerin</h2><ul class="cal-l">'.concat(ts.map((t) => '<li><button class="cal-k" data-act="cal-gorev" data-k="'.concat(thisWeek(), "|").concat(esc(t.id), '" style="--c:').concat(subjColor(t.subject), '"><span class="cal-ki">').concat(CAL_T[calAraclar(t).t[0]].ic(), '</span><span class="cal-kb"><strong>').concat(esc(t.label || sentence(t.text)), "</strong><span>").concat(esc([t.subject, "yaklaşık " + dkYaz(taskEst(t))].filter(Boolean).join(" · ")), '</span></span><span class="cal-kg">').concat(SI.play, "</span></button></li>")).join(""), "</ul>") : "", '\n  <h2 class="menu-h">Görevsiz başla</h2>\n  <div class="cal-ts">').concat(Object.keys(CAL_T).filter((k) => k !== "ozet").map((k) => '<button data-act="cal-bos" data-t="'.concat(k, '">').concat(CAL_T[k].ic(), "<span>").concat(CAL_T[k].ad, "</span></button>")).join(""), "</div>");
}
function calView() {
  if (!route.arg) return calHome();
  if (CAL.id && CAL.id !== route.arg) calLeave();
  const c = DB.d.cal.find((x) => x.id === route.arg);
  if (!c) {
    history.replaceState(null, "", "#/calis");
    route.arg = "";
    document.body.classList.remove("in-cal");
    return calHome();
  }
  CAL.id = c.id;
  CAL.max = "";
  return '<div class="cal" id="cal">\n    <header class="cal-top"><button class="icon-btn" data-act="cal-out" aria-label="Çalışma ekranından çık">'.concat(I.back, '</button>\n      <button class="cal-ad" data-act="cal-konu" id="cal-ad" title="Dersi ya da konuyu değiştir"></button>\n      <div class="cal-sure"><button class="cal-pp" id="cal-pp" data-act="cal-say"></button><button class="cal-st" id="cal-t" data-act="cal-tool" data-t="sure" aria-label="Süre bölmesini aç ya da kapat"></button></div>\n      <button class="icon-btn" data-act="cal-menu" aria-label="Ekran düzeni" title="Ekran düzeni">').concat(CAL_IC.duzen, '</button>\n      <button class="btn primary sm" data-act="cal-bitir">Bitir</button></header>\n    <nav class="cal-rail" id="cal-rail" aria-label="Araçlar"></nav>\n    <div class="cal-stage" id="cal-stage">').concat(["a", "b"].map((d) => '<div class="cal-d" data-d="'.concat(d, '" role="separator" tabindex="0" aria-label="Bölmelerin oranı" aria-valuemin="20" aria-valuemax="80" hidden></div>')).join(""), "</div>\n  </div>");
}
calView.after = () => {
  const c = calCur();
  if (!c || !$("#cal")) return;
  c.at = Date.now();
  calSayac(c);
  if (c.dnm && dnmHazir(c)) {
    if (CAL.oto && !DNM.al(c.dnm).sureli && !sureNow()) swStart();
  } else if (c.tur === "deneme" && !exOn()) {
    if (EX().ad !== c.ex && c.ex) DB.d.ex = exNew(c.ex);
    ui.fmode = "ex";
  } else ui.fmode = sureNow() ? sureNow().m : "sw";
  if (c.tur === "soru") SW().q = true;
  if (CAL.oto && c.tur !== "deneme" && !sureNow()) swStart();
  CAL.oto = false;
  calLayout();
  calVv();
  DB.save();
};
const calIzin = (c, k) => {
  const x = c.dnm && DNM.al(c.dnm);
  return !(x && x.sd && !x.bit) || /^(optik|pdf|defter|sure)$/.test(k);
};
function calHead() {
  const c = calCur(), h = $(".cal-top");
  if (!c || !h) return;
  const run = !!sureNow(), sd = sdSuruyor(), b = $("#cal-pp"), dn = c.dnm && DNM.al(c.dnm), a = "<strong>".concat(esc(c.k || c.ad || "Serbest çalışma"), "</strong><span>").concat(esc(dn ? "".concat(DNM.tur(dn), " · ").concat(dn.c.replace(/\./g, "").length, "/").concat(dn.c.length) : c.s || "Ders seç"), "</span>");
  const r = sd ? "sd" : String(run);
  if (b.dataset.r !== r) {
    b.dataset.r = r;
    b.innerHTML = sd ? I.timer : run ? SI.pause : SI.play;
    b.setAttribute("aria-label", sd ? "Kalan süre" : run ? "Süreyi duraklat" : "Süreyi başlat");
    h.classList.toggle("run", run);
  }
  const ad = $("#cal-ad");
  if (ad.dataset.a !== a) {
    ad.dataset.a = a;
    ad.innerHTML = a;
  }
  if (c.dnm) dnmBas();
}
function calLayout() {
  const c = calCur(), st = $("#cal-stage");
  if (!c || !st) return;
  const vis = c.t.filter((k) => CAL_T[k] && calIzin(c, k)).slice(0, calSay()), p = calPref();
  if (!vis.includes(CAL.max)) CAL.max = "";
  $$(".cal-p", st).forEach((el) => {
    if (!vis.includes(el.dataset.p)) {
      const k = CAL_T[el.dataset.p];
      if (k.kapat) k.kapat();
      el.remove();
    }
  });
  const yeni = [];
  vis.forEach((k, i) => {
    let el = $('.cal-p[data-p="'.concat(k, '"]'), st);
    const T = CAL_T[k];
    if (!el) {
      el = document.createElement("section");
      el.className = "cal-p";
      el.dataset.p = k;
      el.setAttribute("aria-label", T.ad);
      el.innerHTML = '<header class="cal-h"><span class="cal-tut" title="Sürükleyip yerini değiştir">'.concat(T.ic(), "<strong>").concat(T.ad, "</strong></span>").concat(T.ek ? '<button class="link sm" data-act="'.concat(T.ek[0], '">').concat(T.ek[1], "</button>") : "", '<button class="icon-btn sm" data-act="cal-max" data-t="').concat(k, '" aria-label="').concat(T.ad, ' bölmesini büyüt">').concat(I.expand, '</button><button class="icon-btn sm" data-act="cal-tool" data-t="').concat(k, '" aria-label="').concat(T.ad, ' bölmesini kapat">').concat(I.close, '</button></header><div class="cal-b" data-k="').concat(k, '"></div>');
      st.appendChild(el);
      yeni.push([k, el]);
    }
    const yuz = !!CAL.max && CAL.max !== k && k === "video" && !!VID.id;
    el.dataset.s = "abc"[i];
    el.classList.toggle("max", CAL.max === k);
    el.classList.toggle("yuz", yuz);
    el.hidden = !!CAL.max && CAL.max !== k && !yuz;
    const b = $('[data-act="cal-max"]', el);
    b.innerHTML = CAL.max === k || yuz ? CAL_IC.kucult : I.expand;
    b.setAttribute("aria-label", T.ad + (CAL.max === k ? " bölmesini küçült" : " bölmesini büyüt"));
  });
  st.dataset.n = CAL.max ? 1 : vis.length;
  st.dataset.y = p.y;
  calOran("a", p.a);
  calOran("b", p.b);
  $$(".cal-d", st).forEach((d) => {
    const a = d.dataset.d === "a";
    d.hidden = !!CAL.max || vis.length < (a ? 2 : 3);
    d.setAttribute("aria-orientation", a === (p.y === "y") ? "vertical" : "horizontal");
  });
  $("#cal-rail").innerHTML = Object.keys(CAL_T).filter((k) => calIzin(c, k)).map((k) => '<button class="cal-rt'.concat(vis.includes(k) ? " on" : "", '" data-act="cal-tool" data-t="').concat(k, '" aria-pressed="').concat(vis.includes(k), '">').concat(CAL_T[k].ic(), "<span>").concat(CAL_T[k].ad, "</span></button>")).join("");
  yeni.forEach(([k, el]) => {
    try {
      CAL_T[k].kur($(".cal-b", el), c);
    } catch (e) {
      console.error(e);
      $(".cal-b", el).innerHTML = '<p class="err">Bu bölme açılamadı.</p>';
    }
  });
  $("#cal").dataset.k = (calDar() ? "t" : "g") + (innerWidth > innerHeight ? "y" : "d");
  calHead();
  surePaint();
}
function calOran(d, v) {
  const st = $("#cal-stage");
  if (!st) return;
  st.style.setProperty("--" + d, v + "%");
  const el = $('.cal-d[data-d="'.concat(d, '"]'), st);
  if (el) el.setAttribute("aria-valuenow", Math.round(v));
}
function calLeave() {
  if (!CAL.id) return;
  const c = calCur();
  vidYaz(c);
  if (c) c.at = Date.now();
  if (SW().running) {
    swPause();
    toast("Süre duraklatıldı. Kaldığın yer kaydedildi.");
  }
  vidKapat();
  pkKapat();
  stopSim();
  if (PENS.not) PENS.not.stop();
  CAL.id = "";
  CAL.max = "";
  document.body.classList.remove("in-cal");
  DB.save();
}
window.addEventListener("hashchange", () => {
  if (CAL.id && !(route.page === "calis" && route.arg === CAL.id)) calLeave();
});
window.addEventListener("pagehide", () => {
  if (CAL.id) {
    vidYaz(calCur());
    DB.persist();
  }
});
let calRt = 0;
window.addEventListener("resize", () => {
  if (!CAL.id) return;
  clearTimeout(calRt);
  calRt = setTimeout(() => {
    const el = $("#cal");
    if (el && el.dataset.k !== (calDar() ? "t" : "g") + (innerWidth > innerHeight ? "y" : "d") && !el.classList.contains("klavye")) calLayout();
  }, 120);
});
function calVv() {
  const el = $("#cal"), v = window.visualViewport;
  if (!el || !v || v.scale > 1.05) return;
  const kl = innerHeight - v.height > 140;
  el.classList.toggle("klavye", kl);
  el.style.height = kl ? v.height + "px" : "";
  el.style.transform = kl && v.offsetTop ? "translateY(".concat(v.offsetTop, "px)") : "";
}
if (window.visualViewport) ["resize", "scroll"].forEach((t) => visualViewport.addEventListener(t, () => {
  if (CAL.id) calVv();
}));
function calSur(e, hedef, git, bitti) {
  const el = $("#cal");
  try {
    hedef.setPointerCapture(e.pointerId);
  } catch (x) {
  }
  const mv = (ev) => {
    if (ev.pointerId === e.pointerId) git(ev);
  }, up = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    hedef.removeEventListener("pointermove", mv);
    hedef.removeEventListener("pointerup", up);
    hedef.removeEventListener("pointercancel", up);
    if (el) el.classList.remove("tut");
    bitti(ev);
  };
  hedef.addEventListener("pointermove", mv);
  hedef.addEventListener("pointerup", up);
  hedef.addEventListener("pointercancel", up);
}
document.addEventListener("pointerdown", (e) => {
  if (!CAL.id || e.button > 0) return;
  const d = e.target.closest(".cal-d"), t = e.target.closest(".cal-tut"), st = $("#cal-stage");
  if (!st || !d && !t) return;
  const R = st.getBoundingClientRect();
  if (d) {
    e.preventDefault();
    $("#cal").classList.add("tut");
    const x = d.dataset.d === "a" === (calPref().y === "y");
    let v = 0;
    calSur(e, d, (ev) => {
      v = Math.max(20, Math.min(80, (x ? (ev.clientX - R.left) / R.width : (ev.clientY - R.top) / R.height) * 100));
      if (Math.abs(v - 50) < 1.6) v = 50;
      calOran(d.dataset.d, v);
    }, () => {
      if (v) calPref({ [d.dataset.d]: Math.round(v * 10) / 10 });
    });
    return;
  }
  const p = t.closest(".cal-p"), x0 = e.clientX, y0 = e.clientY;
  let go2 = false, hd = null;
  if (p.classList.contains("yuz")) {
    const r = p.getBoundingClientRect();
    $("#cal").classList.add("tut");
    calSur(e, t, (ev) => {
      p.style.transform = "translate(".concat(ev.clientX - x0, "px,").concat(ev.clientY - y0, "px)");
    }, (ev) => {
      p.style.transform = "";
      p.dataset.kose = (r.top + r.height / 2 + ev.clientY - y0 < R.top + R.height / 2 ? "u" : "a") + (r.left + r.width / 2 + ev.clientX - x0 < R.left + R.width / 2 ? "l" : "r");
    });
    return;
  }
  if (CAL.max || $$(".cal-p", st).length < 2) return;
  calSur(e, t, (ev) => {
    if (!go2) {
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
      go2 = true;
      $("#cal").classList.add("tut");
      p.classList.add("tas");
    }
    const u = document.elementFromPoint(ev.clientX, ev.clientY), q = u && u.closest(".cal-p"), y = q && q !== p ? q : null;
    if (y !== hd) {
      if (hd) hd.classList.remove("hedef");
      hd = y;
      if (hd) hd.classList.add("hedef");
    }
  }, () => {
    p.classList.remove("tas");
    if (!hd) return;
    hd.classList.remove("hedef");
    const c = calCur(), i = c.t.indexOf(p.dataset.p), j = c.t.indexOf(hd.dataset.p);
    [c.t[i], c.t[j]] = [c.t[j], c.t[i]];
    DB.save();
    calLayout();
  });
});
document.addEventListener("dblclick", (e) => {
  const d = CAL.id && e.target.closest(".cal-d");
  if (d) {
    calPref({ [d.dataset.d]: 50 });
    calOran(d.dataset.d, 50);
  }
});
document.addEventListener("keydown", (e) => {
  const d = CAL.id && e.target.closest && e.target.closest(".cal-d");
  if (!d) return;
  const k = d.dataset.d, v = calPref()[k], y = { ArrowLeft: v - 3, ArrowUp: v - 3, ArrowRight: v + 3, ArrowDown: v + 3, Home: 20, End: 80, Enter: 50 }[e.key];
  if (y == null) return;
  e.preventDefault();
  const n = Math.max(20, Math.min(80, y));
  calPref({ [k]: n });
  calOran(k, n);
});
const calBekle = (t) => '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>'.concat(t, "</span></div>");
function calDefter(el, c, yeni) {
  return __async(this, null, function* () {
    el.innerHTML = calBekle("Defter açılıyor…");
    if (typeof ntLoad === "function" && !NT.list) ntLoad();
    const ayni = !yeni && !c.note && c.k ? (NT.list || []).find((n2) => n2.kind === "note" && n2.subject === c.s && n2.topic === c.k) : null;
    const id = yeni ? "" : c.note || (ayni ? ayni.id : "");
    let n = id ? yield ntGet(id) : null;
    if (!el.isConnected || calCur() !== c) return;
    if (!n) n = newNote("note", { subject: c.s, topic: c.k, title: c.k || "" });
    c.note = n.id;
    NT.cur = n;
    NT.state = "";
    el.innerHTML = noteEd(n, true);
    ntMount();
  });
}
function calNote(id) {
  const c = calCur(), el = calEl("defter");
  if (!c || !el) return;
  ntFlush().catch(() => {
  });
  if (PENS.not) PENS.not.stop();
  c.note = id;
  DB.save();
  calDefter(el, c, !id);
}
function calDeney(el, c) {
  const s = c.lab && LAB.sims.find((x) => x.id === c.lab);
  if (!el.dataset.d) {
    el.dataset.d = 1;
    el.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#/lab/"]');
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      const y = calCur();
      y.lab = a.getAttribute("href").slice(6);
      DB.save();
      calDeney(el, y);
    });
  }
  stopSim();
  el.scrollTop = 0;
  if (s) {
    el.innerHTML = '<div class="cal-lab" id="cal-lab" data-id="'.concat(esc(s.id), '">').concat(simBody(s, true), "</div>");
    openSim(s);
    return;
  }
  const slug = c.k ? topicSlug(c.s, c.k) : "", uy = slug ? simsFor(slug) : [], ders = LAB.sims.filter((x) => x.subject === c.s && !uy.includes(x)), kalan = LAB_SUBJ.map((d) => [d, LAB.sims.filter((x) => x.subject === d && !uy.includes(x) && !ders.includes(x))]), bol = (ad, l) => l.length ? '<section class="lab-sec"><h2>'.concat(esc(ad), '<span class="hint">').concat(l.length, '</span></h2><ul class="lab-grid">').concat(l.map(labCard).join(""), "</ul></section>") : "";
  el.innerHTML = '<div class="cal-dl">'.concat(bol("Bu konunun deneyleri", uy)).concat(bol(c.s + " deneyleri", ders)).concat(kalan.map(([d, l]) => bol(d, l)).join(""), "</div>");
}
function calOzet(el, c) {
  const slug = c.oz || (c.k ? topicSlug(c.s, c.k) : ""), sd = slug && sumFor(slug);
  el.scrollTop = 0;
  if (sd) {
    el.innerHTML = '<div class="reader cal-oz">'.concat(topicDocHTML({ slug, subject: sd.subject, name: sd.name, tasks: [] }, sd, false), "</div>");
    return;
  }
  const l = Object.keys(LIB.summaries).map((k) => [k, sumFor(k)]).filter((x) => x[1] && (!c.s || x[1].subject === c.s)).sort((a, b) => String(a[1].name).localeCompare(b[1].name, "tr"));
  el.innerHTML = '<div class="cal-dl"><p class="hint">'.concat(c.k ? esc(c.k) + " için hazır özet yok. " : "").concat(c.s ? esc(c.s) + " özetleri:" : "Bir özet seç:", '</p><ul class="menu">').concat(l.map(([k, s]) => '<li><button data-act="cal-ozac" data-s="'.concat(esc(k), '"><span>').concat(esc(s.name), "</span>").concat(c.s ? "" : '<span class="mv">'.concat(esc(s.subject), "</span>"), "</button></li>")).join(""), "</ul></div>");
}
const VID = { f: null, id: "", t: 0, d: 0, st: -1, hiz: 1, h: 0, yaz: 0 }, VID_O = "https://www.youtube-nocookie.com";
const vidMsg = (o) => {
  try {
    VID.f.contentWindow.postMessage(JSON.stringify(o), VID_O);
  } catch (e) {
  }
};
const vidCmd = (func, ...args) => vidMsg({ event: "command", func, args });
const vidGorev = (c) => calTask(c) || { text: c.k || c.ad || "", label: c.k || c.ad, subject: c.s, topic: c.k, type: "video" };
function vidBul(el, c) {
  return __async(this, null, function* () {
    const t = vidGorev(c);
    if (!YT.ask(t)) {
      vidSec(el, c);
      return;
    }
    const no = el.dataset.bul = String(Date.now());
    el.innerHTML = '<div class="vid-sec">'.concat(calBekle("Konuya uygun video aranıyor…"), '<div class="row"><button class="btn sm" data-act="vid-sec">Listeden seç</button></div></div>');
    let v = YT.of(t);
    if (!v) try {
      v = yield YT.find(t);
    } catch (e) {
    }
    if (!el.isConnected || el.dataset.bul !== no || calCur() !== c || c.v && c.v.id) return;
    if (v) {
      c.v = { id: v.id, title: v.title, ch: v.ch || "", t: 0 };
      DB.save();
      vidKur(el, c);
    } else vidSec(el, c);
  });
}
function vidKur(el, c) {
  if (!c.v || !c.v.id) {
    vidBul(el, c);
    return;
  }
  const v = c.v;
  Object.assign(VID, { id: v.id, t: v.t || 0, d: v.d || 0, st: -1, hiz: 1, yaz: Date.now() });
  el.innerHTML = '<div class="vid"><div class="vid-f"><iframe id="vid-f" title="'.concat(esc(v.title || "Ders videosu"), '" src="').concat(VID_O, "/embed/").concat(encodeURIComponent(v.id), "?enablejsapi=1&rel=0&playsinline=1&hl=tr").concat(VID.t > 20 ? "&start=" + Math.floor(VID.t - 3) : "", "&origin=").concat(encodeURIComponent(location.origin), '" allow="autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>\n    <div class="vid-c"><button data-act="vid-atla" data-s="-10" aria-label="10 saniye geri">−10 sn</button><button data-act="vid-atla" data-s="10" aria-label="10 saniye ileri">+10 sn</button><button data-act="vid-hiz" id="vid-hiz" aria-label="Oynatma hızı">1×</button><button class="vid-n" data-act="vid-not">').concat(CAL_IC.zaman, "<span>Dakikayı nota yaz</span></button></div>\n    ").concat(vidDiziHTML(c), '<div class="vid-son" id="vid-son" hidden></div>\n    <p class="vid-t"><strong>').concat(esc(v.title || ""), "</strong><span>").concat(esc(v.ch || ""), '</span><a class="link sm" href="https://youtu.be/').concat(encodeURIComponent(v.id), '" target="_blank" rel="noopener">YouTube\'da aç</a></p><div class="vid-y" id="vid-y"></div></div>');
  vidYerler();
  const f = VID.f = $("#vid-f", el);
  clearInterval(VID.h);
  f.addEventListener("load", () => {
    let n = 0;
    clearInterval(VID.h);
    VID.ok = false;
    const sor = () => {
      if (VID.ok || ++n > 40 || VID.f !== f) return clearInterval(VID.h);
      vidMsg({ event: "listening", id: 1, channel: "widget" });
      vidCmd("addEventListener", "onError");
    };
    VID.h = setInterval(sor, 250);
    sor();
  });
}
function vidYerler() {
  const el = $("#vid-y");
  if (!el) return;
  const l = NT.cur ? ntYerler(NT.cur.body).filter((o) => !o.v || o.v === VID.id) : [];
  el.innerHTML = l.length ? '<p class="f-h">Notlarındaki yerler</p><ul>'.concat(l.slice(0, 60).map((o) => '<li><button data-act="cal-git" data-s="'.concat(o.s, '"><b>').concat(o.t, "</b><span>").concat(esc(o.y || "Not"), "</span></button></li>")).join(""), "</ul>") : '<p class="hint">"Dakikayı nota yaz" videonun o anını defterine ekler; sonra dokununca oraya dönersin.</p>';
}
function vidDizi(c) {
  if (!c || !c.v) return null;
  const t = calTask(c), s = t && YT.seri(t);
  let vs = null, yaz = null;
  if (s && s.vs.some((v) => v.id === c.v.id)) {
    vs = s.vs;
    yaz = (id, on) => YT.izle(t, id, on);
  } else if (c.v.kp) {
    const k = KMP.bul(c.v.kp), l = k && KMP.vs(k.id);
    if (l) {
      const ks = KMP.kisa(k.id);
      vs = l.map((v, i) => ({ n: i + 1, id: v[0], title: ks[i].ad, ch: k.ch, ok: KMP.izli(k, v[0]) }));
      yaz = (id, on) => {
        KMP.izle(k, id, on);
        DB.save();
      };
    }
  }
  if (!vs || vs.length < 2) return null;
  return { vs, i: vs.findIndex((v) => v.id === c.v.id), yaz };
}
function vidDiziHTML(c) {
  const d = vidDizi(c);
  if (!d) return "";
  const x = d.vs[d.i], a = d.vs[d.i - 1], b = d.vs[d.i + 1], az = d.vs.length <= 8;
  return '<div class="vid-dz" id="vid-dz">'.concat(az ? '<div class="vid-dl" role="group" aria-label="Videolar">'.concat(d.vs.map((v, i) => '<button class="'.concat(i === d.i ? "on" : "").concat(v.ok ? " ok" : "", '" data-act="vid-dizi" data-i="').concat(i, '" aria-label="').concat(v.n, ". video").concat(v.ok ? ", izlendi" : "", ": ").concat(esc(v.title), '"').concat(i === d.i ? ' aria-current="true"' : "", ">").concat(v.ok ? I.check : v.n, "</button>")).join(""), "</div>") : '<button class="btn sm" data-act="vid-dizi" data-i="'.concat(d.i - 1, '"').concat(a ? "" : " disabled", '>Önceki</button><span class="hint">').concat(d.i + 1, " / ").concat(d.vs.length, '</span><button class="btn sm" data-act="vid-dizi" data-i="').concat(d.i + 1, '"').concat(b ? "" : " disabled", ">Sonraki</button>"), '<button class="link sm" data-act="vid-izlendi" aria-pressed="').concat(x.ok, '">').concat(x.ok ? "İzlenmedi yap" : "İzlendi say", "</button></div>");
}
function vidDiziGit(i) {
  const c = calCur(), d = vidDizi(c), v = d && d.vs[i], el = calEl("video");
  if (!v || !el) return;
  const kp = c.v.kp;
  vidKapat();
  c.v = Object.assign({ id: v.id, title: v.title, ch: v.ch || "", t: 0 }, kp ? { kp } : {});
  if (kp) {
    const k = KMP.bul(kp), x = k && KMP.konu(k, i);
    if (x) {
      c.s = x.s;
      c.k = x.k;
    }
    c.ad = v.title;
    calHead();
  }
  DB.save();
  vidKur(el, c);
}
function vidIzle(c, on) {
  const d = vidDizi(c);
  if (!d || d.i < 0 || d.vs[d.i].ok === on) return;
  d.yaz(d.vs[d.i].id, on);
  const e = $("#vid-dz");
  if (e) e.outerHTML = vidDiziHTML(c);
}
function vidKapat() {
  vidYaz(calCur());
  clearInterval(VID.h);
  VID.f = null;
  VID.id = "";
  VID.st = -1;
}
function vidYaz(c) {
  if (c && c.v && VID.id && c.v.id === VID.id && VID.t) {
    c.v.t = Math.floor(VID.t);
    if (VID.d) c.v.d = Math.floor(VID.d);
    if (VID.d > 60 && VID.t > VID.d * 0.95) vidIzle(c, true);
  }
}
window.addEventListener("message", (e) => {
  if (!VID.f || e.origin !== VID_O || e.source !== VID.f.contentWindow) return;
  let j;
  try {
    j = JSON.parse(e.data);
  } catch (x) {
    return;
  }
  if (!j) return;
  VID.ok = true;
  if (j.event === "onError") {
    const s = $("#vid-son");
    if (s) {
      s.hidden = false;
      s.innerHTML = '<p>Bu video uygulama içinde oynatılamıyor.</p><div class="row"><button class="btn sm primary" data-act="vid-sec">Başka video seç</button><a class="btn sm" href="https://youtu.be/'.concat(encodeURIComponent(VID.id), '" target="_blank" rel="noopener">YouTube\'da aç</a></div>');
    }
    return;
  }
  const i = j.info;
  if (!i || typeof i !== "object") return;
  if (typeof i.currentTime === "number") VID.t = i.currentTime;
  if (i.duration) VID.d = i.duration;
  if (typeof i.playbackRate === "number") {
    VID.hiz = i.playbackRate;
    const b = $("#vid-hiz");
    if (b) b.textContent = String(VID.hiz).replace(".", ",") + "×";
  }
  if (typeof i.playerState === "number" && i.playerState !== VID.st) {
    VID.st = i.playerState;
    const c = calCur(), s = $("#vid-son");
    if (VID.st === 2 || VID.st === 0) {
      vidYaz(c);
      DB.save();
    }
    if (s) {
      s.hidden = VID.st !== 0;
      if (VID.st === 0) {
        if (c && c.v) c.v.t = 0;
        vidIzle(c, true);
        const dz = vidDizi(c), sr = dz ? dz.vs.findIndex((v, i2) => i2 > dz.i && !v.ok) : -1;
        s.innerHTML = "<p><strong>Video bitti.</strong> Öğrendiğini hemen soruyla pekiştir.</p>".concat(sr >= 0 ? '<div class="row"><button class="btn sm primary" data-act="vid-dizi" data-i="'.concat(sr, '">Sıradaki: ').concat(dz.vs[sr].n, ". video</button></div>") : "").concat(c && c.s && typeof tsKonuLink === "function" ? tsKonuLink(c.s, c.k) : "", '<div class="row"><button class="btn sm primary" data-act="cal-bitir">Çalışmayı bitir</button></div>');
      }
    }
  }
  if (VID.st === 1 && Date.now() - VID.yaz > 2e4) {
    VID.yaz = Date.now();
    vidYaz(calCur());
    DB.save();
  }
});
function vidGit(s, id) {
  const cc = calCur();
  if (id && cc && (!cc.v || cc.v.id !== id)) {
    const m = (NT.cur && NT.cur.body || "").split("\n").find((y) => y.includes(id)) || "";
    vidYaz(cc);
    cc.v = { id, title: m.replace(/^\s*Video:\s*/, "").replace(/https?:\/\/\S+/g, "").trim() || "Ders videosu", ch: "", t: s + 3 };
    DB.save();
    const el = calEl("video");
    if (el) {
      vidKapat();
      vidKur(el, cc);
    } else calTool("video", true);
    return;
  }
  if (!VID.f) {
    const c = calCur();
    if (c && c.v) {
      c.v.t = s + 3;
      calTool("video", true);
    }
    return;
  }
  vidCmd("seekTo", s, true);
  vidCmd("playVideo");
  VID.t = s;
}
function vidNot() {
  return __async(this, null, function* () {
    const c = calCur();
    if (!c || !c.v) return;
    const t = VID.t;
    if (!calEl("defter")) calTool("defter", true);
    else if (CAL.max && CAL.max !== "defter") {
      CAL.max = "";
      calLayout();
    }
    for (let i = 0; i < 50 && !NT.cur; i++) yield new Promise((r) => setTimeout(r, 100));
    const n = NT.cur;
    if (!n) return;
    const bag = "youtu.be/" + c.v.id, bas = n.body && !/\n$/.test(n.body) ? "\n" : "";
    n.body += bas + (n.body.includes(bag) ? "" : "Video: ".concat(c.v.title || "", " https://").concat(bag, "\n")) + "[".concat(vidSaat(t), "] ");
    PAD.tab = "text";
    ntSave(n);
    ntRepaint();
    const b = $("#nt-body");
    if (b) {
      b.focus();
      b.setSelectionRange(b.value.length, b.value.length);
      b.scrollTop = b.scrollHeight;
    }
  });
}
const calTask = (c) => {
  const [wk, id] = (c.tid || "").split("|");
  return id && DB.task(wk, id) || null;
};
function vidSec(el, c, q) {
  return __async(this, null, function* () {
    const t = vidGorev(c), o = q ? null : YT.ask(t);
    delete el.dataset.bul;
    el.innerHTML = '<div class="vid-sec"><form class="vid-ara"><input class="input" type="search" autocomplete="off" placeholder="Konu yaz ya da YouTube bağlantısı yapıştır" aria-label="Video ara" value="'.concat(esc(q || ""), '"><button class="btn primary">Ara</button></form><p class="err" hidden></p><div class="vid-l">').concat(o || q ? calBekle("Videolar aranıyor…") : '<p class="hint">Çalışacağın konuyu yaz; konu anlatım videolarını getireyim.</p>', "</div></div>");
    const err = (m) => {
      const p = $(".err", el);
      if (p) {
        p.hidden = !m;
        p.textContent = m;
      }
    }, tak = (v) => __async(this, null, function* () {
      err("");
      let j = {};
      try {
        const r = yield fetch(apiUrl("/api/yt?v=" + v.id));
        if (r.status === 404) return err("Bu video bulunamadı. Bağlantıyı kontrol et.");
        if (r.ok) j = yield r.json();
      } catch (x) {
      }
      if (j.embed === false) return err("Bu videonun sahibi yalnız YouTube'da izlenmesine izin vermiş. Listeden başka bir video seç.");
      c.v = { id: v.id, title: v.title || j.title || "Ders videosu", ch: v.ch || j.ch || "", t: 0 };
      const g = calTask(c);
      if (g) ytPick(g, Object.assign({ len: "" }, v, { title: c.v.title, ch: c.v.ch }));
      else DB.save();
      if (el.isConnected) vidKur(el, c);
    });
    $(".vid-ara", el).addEventListener("submit", (e) => {
      e.preventDefault();
      const x = $(".vid-ara input", el).value.trim();
      if (!x) return;
      const l2 = YT.link({ text: x });
      if (l2) tak({ id: l2.id });
      else vidSec(el, c, x);
    });
    if (!o && !q) return;
    let l = [];
    try {
      if (q) {
        const arama = { q, s: c.s || "", tea: [], l: [], k: "konu" };
        l = YT.rank((yield YT.sor(arama)).videos || [], arama);
      } else l = yield YT.list(t);
    } catch (x) {
    }
    const ilk = q ? null : YT.of(t);
    if (ilk && !l.some((v) => v.id === ilk.id)) l = [ilk].concat(l);
    const kut = $(".vid-l", el);
    if (!kut || !el.isConnected) return;
    kut.innerHTML = l.length ? '<ul class="yt-list">'.concat(l.slice(0, 10).map((v, i) => '<li><button class="ytl'.concat(c.v && c.v.id === v.id ? " on" : "", '" data-i="').concat(i, '"><img src="https://i.ytimg.com/vi/').concat(encodeURIComponent(v.id), '/mqdefault.jpg" alt="" loading="lazy" width="120" height="68"><span class="ytl-b"><strong>').concat(esc(v.title), "</strong><span>").concat(esc([v.ch, v.len, v.age].filter(Boolean).join(" · ")), "</span></span></button></li>")).join(""), "</ul>") : '<p class="hint">Uygun video bulunamadı. Başka sözcüklerle ara ya da YouTube\'dan bağlantı yapıştır.</p>';
    kut.addEventListener("click", (e) => {
      const b = e.target.closest("[data-i]");
      if (b) tak(l[b.dataset.i]);
    });
  });
}
function calTool(k, ac) {
  const c = calCur(), n = calSay();
  if (!c) return;
  if (!calIzin(c, k)) {
    toast("Bu araç, sınıf denemesi bitince açılır.");
    return;
  }
  const vis = c.t.slice(0, n);
  if (vis.includes(k)) {
    if (ac) return;
    if (CAL.max && CAL.max !== k) {
      CAL.max = k;
      calLayout();
      return;
    }
    if (vis.length < 2) {
      toast("En az bir araç açık kalır.");
      return;
    }
    CAL.max = "";
    c.t = c.t.slice(0, n).filter((x) => x !== k);
  } else {
    CAL.max = "";
    const l = vis.slice();
    if (l.length >= n) {
      let i = n - 1;
      if (l[i] === "video" && VID.st === 1) i--;
      l[i] = k;
    } else l.push(k);
    c.t = l;
  }
  DB.save();
  calLayout();
}
function calKonuSheet() {
  const c = calCur(), w = DB.week(thisWeek()), ts = w ? w.tasks.filter((t) => t.day === todayIdx() && !t.done) : [], subs = Array.from(new Set((TRACKS[DB.d.profile.track] ? TRACKS[DB.d.profile.track].subjects : SUBJ_ORDER).concat(c.s ? [c.s] : [])));
  let s = c.s;
  const box = openSheet("Ne çalışıyorsun?", '<div id="ck"></div>'), ciz = () => {
    $("#ck", box).innerHTML = "".concat(ts.length ? '<p class="f-h">Bugünkü görevlerin</p><ul class="menu">'.concat(ts.map((t) => '<li><button data-g="'.concat(esc(t.id), '" style="--c:').concat(subjColor(t.subject), '"><span class="sure-sd" aria-hidden="true"></span><span>').concat(esc(t.label || sentence(t.text)), "</span></button></li>")).join(""), "</ul>") : "", '\n    <p class="f-h">Ders</p><div class="chips">').concat(subs.map((x) => '<button class="fchip'.concat(s === x ? " on" : "", '" data-s="').concat(esc(x), '">').concat(esc(x), "</button>")).join(""), "</div>").concat(s ? '<p class="f-h">Konu</p><div class="chips ck-k">'.concat(topicsOfSubject(s).map((x) => '<button class="fchip'.concat(c.k === x ? " on" : "", '" data-k="').concat(esc(x), '">').concat(esc(x), "</button>")).join(""), '</div><div class="row"><button class="btn primary" data-tamam>Yalnız ').concat(esc(s), "</button></div>") : "");
  };
  const sec = (o) => {
    closeSheet();
    Object.assign(c, { v: null, oz: "", ad: "", tid: "" }, o);
    calSayac(c);
    DB.save();
    ["video", "ozet"].forEach((k) => {
      const el = calEl(k);
      if (el) {
        if (k === "video") vidKapat();
        CAL_T[k].kur(el, c);
      }
    });
    const n = NT.cur;
    if (n && !n.topic && !n.subject) {
      n.subject = c.s;
      n.topic = c.k;
      if (!n.title) n.title = c.k;
      if (n.body || n.strokes.length) ntSave(n);
      ntRepaint();
    }
    calHead();
    sureRepaint();
  };
  ciz();
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.g) {
      const t = ts.find((x) => x.id === b.dataset.g), v = YT.wants(t) ? YT.of(t) : null;
      sec({ s: t.subject || "", k: t.topic || "", ad: t.label || sentence(t.text), tid: thisWeek() + "|" + t.id, v: v ? { id: v.id, title: v.title, ch: v.ch, t: 0 } : null });
    } else if (b.dataset.s) {
      s = b.dataset.s;
      ciz();
    } else if (b.dataset.k) sec({ s, k: b.dataset.k });
    else if ("tamam" in b.dataset) sec({ s, k: "" });
  });
}
function calBitir() {
  const c = calCur(), t = c && calTask(c);
  if (!c) return;
  if (c.dnm && DNM.al(c.dnm) && !DNM.al(c.dnm).bit) {
    dnmBitirSor(DNM.al(c.dnm));
    return;
  }
  const dk = Math.floor(swMs() / 6e4);
  let his = 0;
  const box = openSheet("Çalışmayı bitir", "<p>".concat(esc(c.k || c.ad || "Bu çalışma")).concat(dk ? " için <strong>".concat(dk, " dakika</strong> çalıştın.") : swMs() ? " bir dakikadan kısa sürdü, süre kaydedilmez." : ".", "</p>\n    ").concat(c.k ? '<p class="f-h" id="cb-h">Konu ne kadar oturdu?</p><div class="cal-his" role="group" aria-labelledby="cb-h">'.concat([[1, "Zorlandım"], [2, "Fena değil"], [3, "Oturdu"]].map(([v, l]) => '<button data-h="'.concat(v, '" aria-pressed="false">').concat(l, "</button>")).join(""), "</div>") : "", "\n    ").concat(t && !t.done ? '<label class="cal-tm"><input type="checkbox" id="cb-t"'.concat(c.tur === "deneme" || dk >= 10 ? " checked" : "", "><span>Görev tamamlandı: ").concat(esc(t.label || sentence(t.text)), "</span></label>") : "", '\n    <div class="row"><button class="btn primary" id="cb-go">Bitir</button><button class="btn" data-act="sheet-close">Çalışmaya dön</button></div>'));
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-h]");
    if (!b) return;
    his = his === Number(b.dataset.h) ? 0 : Number(b.dataset.h);
    $$("[data-h]", box).forEach((x) => {
      const on = Number(x.dataset.h) === his;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", on);
    });
  });
  $("#cb-go", box).addEventListener("click", () => {
    const tamam = $("#cb-t", box) && $("#cb-t", box).checked, min = swCommit();
    if (his && c.k) DB.d.konf[(c.s || "") + "|" + c.k] = [his, dayKey()];
    c.bit = Date.now();
    vidYaz(c);
    if (tamam) taskDone(...c.tid.split("|").concat(true));
    DB.save(true);
    closeSheet();
    const w = DB.week(thisWeek()), sira = w && w.tasks.find((x) => x.day === todayIdx() && !x.done);
    go("#/bugun");
    openSheet(min ? min + " dakika kaydedildi" : "Çalışma bitti", '<div class="m-head">'.concat(mascotSVG("happy", 64), "<p>").concat(his === 1 ? "Zorlandığın konuyu birkaç gün içinde yeniden karşına çıkaracağım." : his === 3 ? "Güzel. Birkaç soruyla kalıcı yap." : "Eline sağlık. Kısa bir mola iyi gelir.", "</p></div>\n      ").concat(c.s && typeof tsKonuLink === "function" ? tsKonuLink(c.s, c.k) : "", '\n      <div class="row">').concat(sira ? '<button class="btn primary" data-act="cal-gorev" data-k="'.concat(thisWeek(), "|").concat(esc(sira.id), '">Sıradaki görev: ').concat(esc(sira.label || sentence(sira.text)), "</button>") : "", '<button class="btn" data-act="sheet-close">Tamam</button></div>'));
  });
}
Object.assign(ACT, {
  "cal-gorev": (el) => {
    closeSheet();
    calGorev(...el.dataset.k.split("|"));
  },
  "cal-ac": (el) => {
    CAL.oto = true;
    go("#/calis/" + el.dataset.id);
  },
  "cal-bos": (el) => {
    const k = el.dataset.t, c = calNew({ t: k === "defter" ? ["defter"] : k === "sure" ? ["sure", "defter"] : [k, "defter"] });
    CAL.oto = true;
    go("#/calis/" + c.id);
  },
  "cal-out": () => go("#/bugun"),
  "cal-say": () => sureToggle(),
  "cal-tool": (el) => calTool(el.dataset.t),
  "cal-max": (el) => {
    const k = el.dataset.t;
    CAL.max = CAL.max === k || el.closest(".yuz") ? "" : k;
    calLayout();
  },
  "cal-konu": () => calKonuSheet(),
  "cal-bitir": () => calBitir(),
  "cal-git": (el) => vidGit(Number(el.dataset.s), el.dataset.v),
  "cal-deneyler": () => {
    const c = calCur(), el = calEl("deney");
    c.lab = "";
    calDeney(el, c);
  },
  "cal-ozac": (el) => {
    const c = calCur();
    c.oz = el.dataset.s;
    DB.save();
    calOzet(calEl("ozet"), c);
  },
  "cal-notlar": () => {
    const c = calCur(), l = (NT.list || []).filter((n) => n.kind === "note").sort((a, b) => (b.subject === c.s ? 1 : 0) - (a.subject === c.s ? 1 : 0)).slice(0, 40);
    const box = openSheet("Notların", '<div class="row"><button class="btn primary" data-n="">Yeni not</button></div>'.concat(l.length ? '<ul class="menu">'.concat(l.map((n) => '<li><button data-n="'.concat(n.id, '"><span>').concat(esc(n.title || n.topic || "Adsız not"), '</span><span class="mv">').concat(esc(n.subject || ntWhen(n.updated_at)), "</span></button></li>")).join(""), "</ul>") : '<p class="hint">Henüz kayıtlı notun yok.</p>'));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-n]");
      if (b) {
        closeSheet();
        calNote(b.dataset.n);
      }
    });
  },
  "cal-menu": () => {
    const p = calPref(), c = calCur(), box = openSheet("Ekran düzeni", '<div class="cal-dz">'.concat([["y", "Yan yana", CAL_IC.yatay], ["d", "Üst üste", CAL_IC.dikey]].map(([k, l, ic]) => '<button data-y="'.concat(k, '" class="').concat(p.y === k ? "on" : "", '" aria-pressed="').concat(p.y === k, '">').concat(ic, "<span>").concat(l, "</span></button>")).join(""), '</div>\n      <ul class="menu"><li><button data-m="takas"><span>Bölmelerin yerini değiştir</span></button></li><li><button data-m="sifir"><span>Bölmeleri eşitle</span></button></li>').concat(document.fullscreenEnabled || document.webkitFullscreenEnabled ? '<li><button data-m="tam"><span>Tam ekran</span></button></li>' : "", '<li><button data-m="ses"><span>Ortam sesi').concat(ORTAM.cal ? ": " + esc(ortAd()) : "", '</span></button></li><li><button data-m="konu"><span>Dersi ya da konuyu değiştir</span></button></li><li><button data-m="sil" class="danger"><span>Bu çalışmayı listeden sil</span></button></li></ul>\n      <p class="hint">Aradaki çizgiyi sürükleyerek bölmeleri büyütüp küçültebilir, bölme adını sürükleyerek yerini değiştirebilirsin.</p>'));
    box.addEventListener("click", (e) => {
      const y = e.target.closest("[data-y]"), m = e.target.closest("[data-m]");
      if (!y && !m) return;
      if (m && m.dataset.m === "sil" && m.dataset.armed !== "1") {
        m.dataset.armed = "1";
        m.querySelector("span").textContent = "Silinsin mi? Süren ve notun durur. Tekrar bas";
        return;
      }
      closeSheet();
      const k = m && m.dataset.m;
      if (y) {
        calPref({ y: y.dataset.y });
        calLayout();
      }
      if (k === "takas") {
        const n = Math.min(c.t.length, calSay()), l = c.t.slice(0, n);
        c.t = l.slice(1).concat(l[0]);
        DB.save();
        calLayout();
      }
      if (k === "sifir") {
        calPref({ a: 50, b: 50 });
        calLayout();
      }
      if (k === "konu") calKonuSheet();
      if (k === "tam") tamEkran();
      if (k === "ses") ACT["ort-panel"]();
      if (k === "sil") {
        const m2 = swCommit();
        if (m2) toast(m2 + " dakika kaydedildi.");
        DB.d.cal = DB.d.cal.filter((x) => x.id !== c.id);
        DB.save();
        go("#/calis");
      }
    });
  },
  "vid-dizi": (el) => vidDiziGit(Number(el.dataset.i)),
  "vid-izlendi": (el) => vidIzle(calCur(), el.getAttribute("aria-pressed") !== "true"),
  "vid-sec": () => {
    const c = calCur(), el = calEl("video");
    if (!c || !el) return;
    vidKapat();
    vidSec(el, c);
  },
  "vid-atla": (el) => {
    const t = Math.max(0, VID.t + Number(el.dataset.s));
    vidCmd("seekTo", t, true);
    VID.t = t;
  },
  "vid-hiz": () => {
    const l = [1, 1.25, 1.5, 1.75, 2, 0.75], h = l[(l.indexOf(VID.hiz) + 1) % l.length];
    VID.hiz = h;
    vidCmd("setPlaybackRate", h);
    const b = $("#vid-hiz");
    if (b) b.textContent = String(h).replace(".", ",") + "×";
  },
  "vid-not": () => vidNot()
});
VIEWS.calis = calView;
