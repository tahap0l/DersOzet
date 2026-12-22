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
const kc = () => {
  const k = DB.d.kc = DB.d.kc || {};
  ["sus", "hafta", "yorum"].forEach((a) => {
    k[a] = k[a] || {};
  });
  return k;
};
const kcSaat = (h) => String((h + 24) % 24).padStart(2, "0") + ".00";
const kcAra = (p) => "".concat(kcSaat(p.a), " ile ").concat(kcSaat(p.b), " arası");
const KC_DK = 180, KC_GUN = 5;
function hrYaz(ok) {
  const h = (/* @__PURE__ */ new Date()).getHours(), r = DB.d.hr = DB.d.hr || {}, x = r[h] = r[h] || [0, 0];
  x[0]++;
  if (ok) x[1]++;
}
function kcAliskanlik(gun) {
  gun = gun || 42;
  const bas = addDays(fromKey(dayKey()), 1 - gun), b0 = bas.getTime() / 6e4, sa = new Array(24).fill(0), gs = /* @__PURE__ */ new Set(), ders = {}, uz = [];
  (DB.d.log || []).forEach((x) => {
    if (x[0] < b0) return;
    let t = new Date(x[0] * 6e4), kal = x[1];
    gs.add(dayKey(t));
    uz.push(x[1]);
    if (x[2]) ders[x[2]] = (ders[x[2]] || 0) + x[1];
    while (kal > 0) {
      const b = Math.min(kal, 60 - t.getMinutes());
      sa[t.getHours()] += b;
      kal -= b;
      t = new Date(t.getTime() + b * 6e4);
    }
  });
  const top = sa.reduce((a, b) => a + b, 0), hg = new Array(7).fill(0), hn = new Array(7).fill(0), ilk = Object.keys(DB.d.stats.days).filter((k) => DB.d.stats.days[k].focus).sort()[0] || dayKey();
  let aktif = 0, gunS = 0;
  for (let i = 0; i < gun; i++) {
    const d = addDays(bas, i), k = dayKey(d);
    if (k < ilk) continue;
    const dk = (DB.d.stats.days[k] || {}).focus || 0, g = (d.getDay() + 6) % 7;
    hn[g]++;
    gunS++;
    hg[g] += dk;
    if (dk) aktif++;
  }
  let p = null;
  const yeter = top >= KC_DK && gs.size >= KC_GUN;
  if (yeter) {
    let b = 0, bi = 0;
    for (let i = 0; i < 24; i++) {
      const s = sa[i] + sa[(i + 1) % 24] + sa[(i + 2) % 24];
      if (s > b) {
        b = s;
        bi = i;
      }
    }
    let a = bi, u = bi + 3;
    while (u - a > 1 && sa[a % 24] < b * 0.12) a++;
    while (u - a > 1 && sa[(u - 1) % 24] < b * 0.12) u--;
    p = { a: a % 24, b: u % 24, pay: b / top };
  }
  const hr = DB.d.hr || {}, bant = [["Sabah", 6, 12], ["Öğleden sonra", 12, 17], ["Akşam", 17, 22], ["Gece", 22, 30]].map(([ad, a, b]) => {
    let n = 0, d = 0;
    for (let h = a; h < b; h++) {
      const x = hr[h % 24];
      if (x) {
        n += x[0];
        d += x[1];
      }
    }
    return { ad, a: a % 24, b: b % 24, n, d, o: n ? d / n : 0 };
  });
  const dol = bant.filter((x) => x.n >= 20).sort((x, y) => y.o - x.o);
  return { top, gun: gs.size, yeter, sa, p, ders, ort: hg.map((x, i) => hn[i] ? Math.round(x / hn[i]) : 0), hn, uz: uz.length ? Math.round(uz.reduce((a, b) => a + b, 0) / uz.length) : 0, aktif, gunS, bant, iyi: dol.length > 1 ? dol[0] : null, kotu: dol.length > 1 && dol[0].o - dol[dol.length - 1].o >= 0.06 ? dol[dol.length - 1] : null };
}
const kcVerim = (A) => A.iyi && A.kotu ? { a: A.iyi.a, b: A.iyi.b, ad: A.iyi.ad, neden: "dogru" } : A.p ? Object.assign({ neden: "sure" }, A.p) : null;
const kcIcinde = (p, h) => p.a < p.b ? h >= p.a && h < p.b : h >= p.a || h < p.b;
function kcSaatHTML() {
  const A = kcAliskanlik(), bos = !A.top;
  if (!A.yeter) {
    const e1 = Math.max(0, KC_DK - A.top), e2 = Math.max(0, KC_GUN - A.gun);
    return '<section class="block kc-sa"><div class="block-head"><h2>Verimli saatlerin</h2></div><p>'.concat(bos ? "Hangi saatte daha iyi çalıştığını bulmam için birkaç gün kayıt gerekiyor." : "Şimdiye kadar ".concat(A.gun, " günde ").concat(fmtMin(A.top), " kaydın var."), " Bunun için ").concat([e1 ? "<strong>".concat(fmtMin(e1), "</strong> daha çalışma") : "", e2 ? "<strong>".concat(e2, " gün</strong> daha") : ""].filter(Boolean).join(" ve "), ' yeterli. Odak sayacı, kronometre, çalışma ekranı ve çözdüğün testler kendiliğinden sayılır.</p>\n      <div class="row"><a class="btn sm" href="#/odak">Sayacı aç</a></div></section>');
  }
  const p = A.p, mx = Math.max(...A.sa), g0 = A.ort.indexOf(Math.max(...A.ort)), gz = A.ort.map((x, i) => [x, i]).filter((x) => A.hn[x[1]]).sort((a, b) => a[0] - b[0])[0];
  return '<section class="block kc-sa"><div class="block-head"><h2>Verimli saatlerin</h2><span class="hint">son 6 hafta</span></div>\n    <p>En çok <strong>'.concat(kcAra(p), "nda</strong> çalışıyorsun; sürenin %").concat(Math.round(p.pay * 100), " kadarı burada.").concat(A.iyi ? " Soruları en doğru <strong>".concat(A.iyi.ad.toLocaleLowerCase("tr"), "</strong> çözüyorsun: %").concat(Math.round(A.iyi.o * 100), ".").concat(A.kotu ? " ".concat(A.kotu.ad, " bu oran %").concat(Math.round(A.kotu.o * 100), "; zor konuları ").concat(ek(A.iyi.ad.toLocaleLowerCase("tr"), "e", 0), " koy.") : "") : "", "</p>\n    ").concat(grSutun(A.sa.map((v, h) => ({ ad: kcSaat(h), v: Math.round(v), alt: h % 6 === 0 ? String(h).padStart(2, "0") : "", on: kcIcinde(p, h), tip: "".concat(fmtMin(v), "|").concat(kcSaat(h), " - ").concat(kcSaat(h + 1)) })), { ad: "Saatlere göre toplam çalışma", dk: true, soluk: true, bas: ["Saat", "Çalışma"], boy: 120 }), "\n    ").concat(A.gunS >= 14 ? '<h3 class="gr-ad">Haftanın günleri</h3><p>En verimli günün <strong>'.concat(DAYS[g0], "</strong>, ortalama ").concat(fmtMin(A.ort[g0]), ".").concat(gz && gz[1] !== g0 ? " En zayıfı ".concat(DAYS[gz[1]], ": ").concat(fmtMin(gz[0]), ".") : "", "</p>").concat(grSutun(A.ort.map((v, i) => ({ ad: DAYS[i], alt: DAYS_S[i], v, on: i === g0, tip: "".concat(fmtMin(v), "|").concat(DAYS[i], " ortalaması") })), { ad: "Haftanın günlerine göre ortalama çalışma", dk: true, soluk: true, bas: ["Gün", "Ortalama"], boy: 104 })) : "", "\n    ").concat(A.bant.some((x) => x.n) ? '<h3 class="gr-ad">Saate göre doğru oranı</h3>'.concat(grCubuk(A.bant.filter((x) => x.n).map((x) => ({ ad: x.ad, v: x.o * 100, yaz: x.n >= 20 ? "%" + Math.round(x.o * 100) : x.n + " soru", tip: "%".concat(Math.round(x.o * 100), " doğru|").concat(x.ad, ", ").concat(x.n, " soru") })), { top: 100 })).concat(A.bant.some((x) => x.n && x.n < 20) ? '<p class="hint">20 sorudan az çözülen saatlerde oran yazılmaz; yanıltıcı olur.</p>' : "") : "", '\n    <p class="hint">Kesintisiz çalışman ortalama ').concat(fmtMin(A.uz), ". ").concat(mx && A.uz < 20 ? "Biraz daha uzun turlar konunun oturmasına yardım eder." : "", "</p></section>");
}
const kcYuk = (wk, d) => {
  const w = DB.week(wk);
  return w ? w.tasks.reduce((a, t) => a + (t.day === d && !t.done && !t.tk ? taskEst(t) : 0), 0) : 0;
};
function kcKap(wk, d) {
  const P = DB.d.profile.planPrefs, K = DB.d.profile.kap;
  if (K && K.length === 2) return P && P.days && P.days.length && !P.days.includes(d) ? 0 : K[d >= 5 ? 1 : 0] * (P && (P.busy || []).includes(d) ? 0.5 : 1);
  if (P && P.hWk) {
    if (P.days && P.days.length && !P.days.includes(d)) return 0;
    const h = (d >= 5 ? P.hWe : P.hWk) * 60;
    return (P.busy || []).includes(d) ? h / 2 : h;
  }
  const w = DB.week(wk), l = w ? DAYS.map((_, i) => w.tasks.reduce((a, t) => a + (t.day === i && t.mv == null ? taskEst(t) : 0), 0)).filter(Boolean).sort((a, b) => a - b) : [];
  return Math.max(120, DB.d.profile.dailyFocus || 120, l.length ? l[Math.floor(l.length / 2)] : 0) * (d >= 5 ? 1.2 : 1);
}
function kcKalan() {
  const bu = thisWeek(), di = todayIdx(), out = [], w = DB.week(bu);
  if (w) w.tasks.forEach((t) => {
    if (!t.done && !t.tk && t.day < di) out.push({ wk: bu, t });
  });
  if (di <= 2) {
    const ge = wkKey(addDays(fromKey(bu), -7)), g = DB.week(ge);
    if (g) g.tasks.forEach((t) => {
      if (!t.done && !t.tk && !t.brk) out.push({ wk: ge, t });
    });
  }
  return out;
}
const kcZor = (t) => {
  const k = DB.d.konf[(t.subject || "") + "|" + (t.topic || "")];
  return !!k && k[0] === 1;
};
function kcPlan(l) {
  const bu = thisWeek(), di = todayIdx(), h = (/* @__PURE__ */ new Date()).getHours(), gel = wkKey(addDays(fromKey(bu), 7)), gun = [], yer = [], disi = [];
  for (let i = di; i < 7; i++) gun.push({ wk: bu, d: i });
  if (di >= 5) for (let i = 0; i < 3; i++) gun.push({ wk: gel, d: i });
  gun.forEach((g) => {
    g.yuk = kcYuk(g.wk, g.d);
    g.kap = kcKap(g.wk, g.d);
    if (g.wk === bu && g.d === di) g.kap = Math.min(g.kap, g.yuk + Math.max(0, (23 - h) * 45 - g.yuk));
  });
  const onem = (x) => (kcZor(x.t) ? -2 : 0) + (x.t.src === "dershane" ? -1 : 0) + (/deneme/i.test(x.t.text || "") ? 1 : 0);
  let eski = Math.round(gun.reduce((a, g) => a + Math.max(0, g.kap - g.yuk), 0) * 0.4);
  l.slice().sort((a, b) => (a.wk < b.wk ? 1 : a.wk > b.wk ? -1 : 0) || onem(a) - onem(b) || a.t.day - b.t.day).forEach((x) => {
    const s = taskEst(x.t);
    if (x.wk !== bu && s > eski) {
      disi.push(x);
      return;
    }
    let g = gun.find((y) => y.kap > 0 && y.yuk + s <= y.kap * 1.1);
    if (!g) {
      const c = gun.filter((y) => y.kap > 0 && y.yuk < y.kap).sort((a, b) => a.yuk / a.kap - b.yuk / b.kap)[0];
      if (c && c.yuk + s <= c.kap * 1.6) g = c;
    }
    if (!g) {
      disi.push(x);
      return;
    }
    g.yuk += s;
    if (x.wk !== bu) eski -= s;
    yer.push({ wk: x.wk, id: x.t.id, t: x.t, nwk: g.wk, ny: g.d });
  });
  return { yer, disi };
}
function kcUygula(yer) {
  const iz = [];
  yer.forEach((o) => {
    const t = DB.task(o.wk, o.id);
    if (!t || t.done) return;
    if (o.nwk === o.wk) {
      if (t.day === o.ny) return;
      iz.push({ wk: o.wk, id: o.id, g: t.day, mv: t.mv });
      if (t.mv == null) t.mv = t.day;
      t.day = o.ny;
      if (t.day === t.mv) delete t.mv;
    } else {
      const c = Object.assign({}, t, { id: "k" + newId().slice(0, 8), day: o.ny, src: "tasinan", of: o.wk + "|" + o.id, done: false, mv: t.day, mw: 1 });
      ["pid", "pi", "tk", "doneOn", "dk"].forEach((k) => delete c[k]);
      DB.ensureWeek(o.nwk).tasks.push(c);
      t.tk = o.nwk + "|" + c.id;
      iz.push({ wk: o.wk, id: o.id, c: c.id, cw: o.nwk });
    }
  });
  if (iz.length) {
    kc().tasi = { d: dayKey(), l: iz };
    DB.save();
  }
  return iz.length;
}
function kcGeriAl() {
  const T2 = kc().tasi;
  let n = 0;
  if (!T2) return 0;
  T2.l.forEach((o) => {
    const t = DB.task(o.wk, o.id);
    if (o.c) {
      const w = DB.week(o.cw), c = w && w.tasks.find((x) => x.id === o.c);
      if (c && !c.done) {
        w.tasks = w.tasks.filter((x) => x !== c);
        if (t) delete t.tk;
        n++;
      }
    } else if (t && !t.done) {
      t.day = o.g;
      if (o.mv == null) delete t.mv;
      else t.mv = o.mv;
      n++;
    }
  });
  kc().tasi = null;
  DB.save();
  return n;
}
const kcTasindi = (t) => t.tk ? (() => {
  const [w, i] = t.tk.split("|"), n = DB.task(w, i);
  return '<span class="t-mv">'.concat(n ? esc(ek(DAYS[n.day], "e", 0)) + " taşındı" : "Taşındı", "</span>");
})() : t.mv == null ? "" : '<span class="t-mv" title="'.concat(mAd(), ' taşıdı">').concat(t.mw ? "Geçen haftadan" : esc(ek(DAYS[t.mv], "den", 0)), " kaldı</span>");
function kcGunluk() {
  if (isTeacher() || !DB.d.onboarded || !DB.d.weeks || Cloud.enabled && Cloud.booting || Cloud.uid && DB.d.owner !== Cloud.uid) return;
  const k = kc();
  if (k.son === dayKey()) return;
  if (k.oto !== 1) {
    return;
  }
  k.son = dayKey();
  const l = kcKalan();
  if (l.length) kcUygula(kcPlan(l).yer);
  DB.save();
  if (l.length && route.page === "bugun" && !sheetEl) render();
}
function kcYerSheet() {
  const l = kcKalan(), P = kcPlan(l), bu = thisWeek(), di = todayIdx(), gel = wkKey(addDays(fromKey(bu), 7)), sec = {};
  if (!l.length) {
    toast("Yarım kalan görevin yok.");
    return;
  }
  P.yer.forEach((o) => {
    sec[o.wk + "|" + o.id] = o.nwk + "|" + o.ny;
  });
  const gunler = [];
  for (let i = di; i < 7; i++) gunler.push([bu + "|" + i, i === di ? "Bugün" : i === di + 1 ? "Yarın" : DAYS[i]]);
  if (di >= 5) for (let i = 0; i < 3; i++) gunler.push([gel + "|" + i, "Gelecek " + DAYS[i].toLocaleLowerCase("tr")]);
  const box = openSheet("Yarım kalan görevler", '<p class="hint">Her görevi, süresine göre en yakın boş güne yerleştirdim. İstersen günü değiştir ya da olduğu yerde bırak.</p>\n    <ul class="kc-yer">'.concat(l.map((x) => {
    const k = x.wk + "|" + x.t.id;
    return '<li style="--c:'.concat(subjColor(x.t.subject), '"><span class="kc-yb"><strong>').concat(esc(x.t.label || sentence(x.t.text)), "</strong><span>").concat(x.wk === bu ? DAYS[x.t.day] : "Geçen hafta " + DAYS[x.t.day].toLocaleLowerCase("tr"), " · yaklaşık ").concat(dkYaz(taskEst(x.t)), '</span></span><select data-k="').concat(esc(k), '" aria-label="').concat(esc(x.t.label || x.t.text), ' hangi güne"><option value="">Kalsın</option>').concat(gunler.map(([v, ad]) => '<option value="'.concat(v, '"').concat(sec[k] === v ? " selected" : "", ">").concat(ad, "</option>")).join(""), "</select></li>");
  }).join(""), "</ul>\n    ").concat(P.disi.length ? '<p class="hint">'.concat(P.disi.length, ' görev günlerine sığmadı; "Kalsın" olarak bıraktım.</p>') : "", '\n    <label class="switch-row"><input type="checkbox" id="kc-oto"').concat(kc().oto === 1 ? " checked" : "", '><span><strong>Her sabah kendin yerleştir</strong><span class="hint">Kalan görevleri sormadan boş günlere koyarım. Her seferinde geri alabilirsin.</span></span></label>\n    <div class="row"><button class="btn primary" id="kc-go">Yerleştir</button></div>'));
  $("#kc-go", box).addEventListener("click", () => {
    const yer = $$("select[data-k]", box).map((s) => {
      const [wk, id] = s.dataset.k.split("|"), [nwk, ny] = s.value.split("|");
      if (!s.value) {
        const t = DB.task(wk, id);
        if (t && wk !== bu) t.brk = 1;
        return null;
      }
      return { wk, id, nwk, ny: Number(ny) };
    }).filter(Boolean);
    const k = kc();
    k.oto = $("#kc-oto", box).checked ? 1 : 0;
    k.son = dayKey();
    const n = kcUygula(yer);
    DB.save();
    closeSheet();
    render();
    toast(n ? "".concat(n, " görev yerleştirildi.") : "Görevler olduğu yerde kaldı.");
  });
}
function haftaVeri(wk) {
  const mon = fromKey(wk), bu = wk === thisWeek(), say = bu ? todayIdx() + 1 : 7, onc = wkKey(addDays(mon, -7)), hedef = DB.d.profile.dailyFocus || 120, son = dayKey(addDays(mon, 6));
  const gun = (k0) => DAYS.map((ad, i) => {
    const k = dayKey(addDays(fromKey(k0), i)), d = DB.d.stats.days[k] || {};
    return { ad, k, dk: d.focus || 0, soru: d.test || 0, ileri: k0 === wk && i >= say };
  });
  const g = gun(wk), go2 = gun(onc).slice(0, say), top = (l) => l.reduce((a, x) => a + x.dk, 0), a0 = mon.getTime() / 6e4, a1 = addDays(mon, 7).getTime() / 6e4, log = (DB.d.log || []).filter((x) => x[0] >= a0 && x[0] < a1), ders = {};
  log.forEach((x) => {
    if (x[2]) ders[x[2]] = (ders[x[2]] || 0) + x[1];
  });
  const w = DB.week(wk), ts = w ? w.tasks.filter((t) => !t.tk || t.done) : [], bitti = ts.filter((t) => t.done), konf = Object.keys(DB.d.konf || {}).filter((k) => DB.d.konf[k][1] >= wk && DB.d.konf[k][1] <= son).map((k) => ({ k, ders: k.split("|")[0], ad: k.split("|")[1], h: DB.d.konf[k][0] })).filter((x) => x.ad);
  const eniyi = g.slice().sort((a, b) => b.dk - a.dk)[0], ex = myExams().filter((e) => e.on >= wk && e.on <= son);
  return { wk, bu, say, g, dk: top(g), odk: top(go2), oncVar: go2.some((x) => x.dk), hedef, tut: g.filter((x) => x.dk >= hedef).length, aktif: g.filter((x) => dayActive(x.k)).length, soru: g.reduce((a, x) => a + x.soru, 0), osoru: go2.reduce((a, x) => a + x.soru, 0), ders: Object.keys(ders).map((s) => ({ s, dk: ders[s] })).sort((a, b) => b.dk - a.dk), ts, bitti, konf, eniyi, ex };
}
function kcIhmal() {
  const t0 = Date.now() / 6e4 - 14 * 1440, var_ = new Set((DB.d.log || []).filter((x) => x[0] >= t0).map((x) => x[2])), g0 = dayKey(addDays(/* @__PURE__ */ new Date(), -14));
  Object.keys(DB.d.weeks).sort().slice(-4).forEach((k) => DB.d.weeks[k].tasks.forEach((t) => {
    if (t.done && (t.doneOn || k) >= g0) var_.add(t.subject);
  }));
  if (var_.size < 3) return [];
  return (TRACKS[DB.d.profile.track] || TRACKS.TYT).subjects.filter((s) => !var_.has(s));
}
function kcBosGun(dk) {
  const bu = thisWeek(), di = todayIdx(), gel = wkKey(addDays(fromKey(bu), 7)), l = [];
  for (let i = 1; i <= 7; i++) {
    const d = di + i, wk = d < 7 ? bu : gel;
    l.push({ wk, d: d % 7, r: (kcYuk(wk, d % 7) + dk) / Math.max(1, kcKap(wk, d % 7)), i });
  }
  return l.sort((a, b) => (a.r > 1 ? a.r : 0) - (b.r > 1 ? b.r : 0) || a.i - b.i)[0];
}
function kcEkle(o) {
  const g = kcBosGun(o.dk || 40), t = Object.assign({ id: "k" + newId().slice(0, 8), day: g.d, label: o.text, subject: "", topic: "", type: "diger", done: false, src: "kebelek" }, o);
  delete t.dk;
  DB.ensureWeek(g.wk).tasks.push(t);
  DB.save();
  return (g.wk === thisWeek() ? "" : "gelecek ") + DAYS[g.d].toLocaleLowerCase("tr");
}
function haftaOneri(v) {
  const out = [], P = DB.d.profile, ort = Math.round(v.dk / v.say), zor = v.konf.filter((x) => x.h === 1), var_ = (k) => Object.values(DB.d.weeks).some((w) => w.tasks.some((t) => !t.done && !t.tk && t.subject + "|" + t.topic === k));
  const kal = v.bu ? kcKalan().length : 0;
  if (kal) out.push({ id: "kal", t: "".concat(kal, " görev günü geçtiği hâlde duruyor. Boş günlerine dağıtayım."), a: "Yerleştir", act: "kc-yer" });
  zor.slice(0, 2).forEach((x) => {
    if (!var_(x.k)) out.push({ id: "zor" + x.k, t: "".concat(x.ad, " konusunda zorlandığını söyledin. Araya birkaç gün girince kısa bir tekrar ve soru iyi gelir."), a: "Tekrarı programa ekle", act: "kc-ekle", k: JSON.stringify({ text: "".concat(x.ad, " tekrarı ve 15 soru"), subject: x.ders, topic: x.ad, type: "tekrar", dk: 45 }) });
  });
  if (v.dk && v.say >= 5 && ort < v.hedef * 0.6) {
    const n = Math.max(20, Math.ceil(ort * 1.2 / 10) * 10);
    out.push({ id: "hedef-", t: "Günlük hedefin ".concat(v.hedef, " dakika, ortalaman ").concat(ort, ". Tutturabildiğin bir hedef daha çok çalıştırır."), a: "Hedefi ".concat(n, " dakika yap"), act: "kc-hedef", k: n });
  } else if (v.tut >= 5) {
    const n = Math.min(720, Math.round(v.hedef * 1.15 / 10) * 10);
    if (n > v.hedef) out.push({ id: "hedef+", t: "".concat(v.tut, " gün hedefini tutturdun. Biraz yükseltmeye hazırsın."), a: "Hedefi ".concat(n, " dakika yap"), act: "kc-hedef", k: n });
  }
  const ih = kcIhmal()[0];
  if (ih && !Object.values(DB.d.weeks).some((w) => w.tasks.some((t) => !t.done && t.subject === ih))) out.push({ id: "ihmal" + ih, t: "".concat(ih, " dersine iki haftadır hiç dokunmadın. Haftada bir kısa tekrar unutmayı yavaşlatır."), a: "".concat(ih, " ekle"), act: "kc-ekle", k: JSON.stringify({ text: "".concat(ih, " genel tekrar ve 20 soru"), subject: ih, type: "tekrar", dk: 45 }) });
  if (["11", "12", "mezun"].includes(String(P.grade)) && !Object.values(DB.d.weeks).some((w) => w.tasks.some((t) => !t.done && /deneme/i.test(t.text)))) {
    const e = myExams()[0];
    if (!e || e.on < dayKey(addDays(/* @__PURE__ */ new Date(), -14))) out.push({ id: "deneme", t: e ? "İki haftadır deneme girmedin. Süreyi ve netini bir denemeyle ölç." : "Henüz deneme eklemedin. Bir TYT denemesi nereden başlayacağını gösterir.", a: "Denemeyi programa ekle", act: "kc-ekle", k: JSON.stringify({ text: "TYT denemesi", type: "deneme", dk: 165 }) });
  }
  const A = kcAliskanlik(), vr = kcVerim(A);
  if (vr && out.length < 3) out.push({ id: "saat", t: vr.neden === "dogru" ? "Soruları en doğru ".concat(vr.ad.toLocaleLowerCase("tr"), " çözüyorsun. En zor dersi o saate koy.") : "En düzenli çalıştığın aralık ".concat(kcAra(vr), ". En zor dersi bu saate koy.") });
  return out.slice(0, 4);
}
const haftaKisa = (v) => [v.dk ? fmtMin(v.dk) + " çalışma" : "", v.bitti.length ? v.bitti.length + " görev" : ""].filter(Boolean).join(", ");
function haftaSoz(v) {
  const ad = DB.d.profile.name ? ", " + firstName(DB.d.profile.name) : "";
  if (!v.dk && !v.bitti.length && !v.soru) return v.bu ? "Bu hafta henüz kayıt yok".concat(ad, ". Bugün 20 dakikayla başlayabiliriz.") : "Bu haftadan kayıt yok.";
  const f = v.oncVar ? v.dk - v.odk : 0, or = v.ts.length ? v.bitti.length / v.ts.length : 0;
  if (v.oncVar && f > v.odk * 0.15) return "".concat(v.bu ? "Geçen haftadan" : "Bir önceki haftadan", " ").concat(fmtMin(f), " fazla çalıştın").concat(ad, ". Güzel yükseliş.");
  if (or >= 0.8) return "Görevlerinin çoğunu bitirdin".concat(ad, ". Çok düzenli bir hafta.");
  if (v.tut >= 4) return "".concat(v.tut, " gün hedefini tutturdun").concat(ad, ". Emeğin görünüyor.");
  if (v.oncVar && f < -v.odk * 0.25) return "".concat(v.bu ? "Geçen haftaya" : "Bir önceki haftaya", " göre ").concat(fmtMin(-f), " daha az çalıştın").concat(ad, ". Her haftanın temposu aynı olmaz; küçük bir adımla toparlarız.");
  return "".concat(v.aktif, " gün çalıştın").concat(ad, ". Aşağıda neyin iyi gittiğine ve neyi değiştirebileceğimize bak.");
}
function haftaView() {
  const bu = thisWeek(), wk = /^\d{4}-\d\d-\d\d$/.test(route.arg || "") ? wkKey(mondayOf(fromKey(route.arg))) : bu, v = haftaVeri(wk), on = haftaOneri(v), ileri = wk < bu, y = kc().yorum[wk], bos = !v.dk && !v.bitti.length && !v.soru, fark = (a, b, f) => v.oncVar && a !== b ? { iyi: a > b, t: (a > b ? "+" : "−") + f(Math.abs(a - b)) } : null;
  if ((v.bu && todayIdx() >= 6 || wk < bu) && !kc().hafta[wk]) {
    const H = kc().hafta;
    H[wk] = 1;
    Object.keys(H).sort().slice(0, -12).forEach((k) => delete H[k]);
    DB.save();
  }
  const top = v.ders.reduce((a, x) => a + x.dk, 0), iyi = v.konf.filter((x) => x.h === 3), zor = v.konf.filter((x) => x.h === 1), git = (n) => wkKey(addDays(fromKey(wk), n * 7));
  return '<a class="back" href="#/ilerleme/analiz">'.concat(I.back, 'İlerleme</a><header class="page-head"><h1>Haftalık değerlendirme</h1></header>\n  <div class="weeknav"><a class="icon-btn" href="#/hafta/').concat(git(-1), '" aria-label="Önceki hafta">').concat(I.back, '</a><div class="wk-mid"><p class="wk-r">').concat(weekRange(wk), '</p><p class="wk-l">').concat(v.bu ? "Bu hafta, sürüyor" : wk === git(0) && wk === wkKey(addDays(fromKey(bu), -7)) ? "Geçen hafta" : "", "</p></div>").concat(ileri ? '<a class="icon-btn" href="#/hafta/'.concat(git(1), '" aria-label="Sonraki hafta">').concat(I.next, "</a>") : '<span class="icon-btn" aria-hidden="true" style="visibility:hidden"></span>', '</div>\n  <section class="mascot-card kc-soz"><div class="mc-face">').concat(mascotSVG(bos ? "ok" : v.oncVar && v.dk < v.odk * 0.75 ? "think" : "happy", 76), '</div><div class="mc-b"><p class="mc-name">').concat(esc(MASCOT.name), '</p><div class="bubble"><p>').concat(esc(haftaSoz(v)), "</p></div></div></section>\n  ").concat(bos ? "" : '<div class="gr-ks">'.concat(grKutu("Çalışma", fmtMin(v.dk), fark(v.dk, v.odk, fmtMin), v.oncVar ? v.bu ? "geçen haftanın aynı gününe göre" : "önceki haftaya göre" : "")).concat(grKutu("Görev", v.ts.length ? "".concat(v.bitti.length, "/").concat(v.ts.length) : "–", null, v.ts.length ? "%".concat(Math.round(v.bitti.length / v.ts.length * 100), " bitti") : "program yok")).concat(grKutu("Çalışılan gün", "".concat(v.aktif, "/").concat(v.say), null, v.tut ? "".concat(v.tut, " gün hedef tuttu") : "")).concat(grKutu("Soru", String(v.soru), fark(v.soru, v.osoru, String), "uygulamada çözülen"), '</div>\n  <section class="block"><div class="block-head"><h2>Gün gün</h2>').concat(v.eniyi.dk ? '<span class="hint">en iyi gün '.concat(v.eniyi.ad.toLocaleLowerCase("tr"), "</span>") : "", "</div>").concat(grSutun(v.g.map((x, i) => ({ ad: x.ad, alt: DAYS_S[i], v: x.dk, on: x.k === v.eniyi.k && x.dk > 0, yaz: x.k === v.eniyi.k && x.dk ? fmtMin(x.dk) : "", tip: "".concat(x.ileri ? "Henüz gelmedi" : fmtMin(x.dk), "|").concat(x.ad, ", ").concat(fmtDay(fromKey(x.k))) })), { ad: "Gün gün çalışma", dk: true, soluk: true, ref: { v: v.hedef, ad: "hedef " + v.hedef + " dk" }, bas: ["Gün", "Çalışma"] }), "</section>\n  ").concat(v.ders.length ? '<section class="block"><div class="block-head"><h2>Derslere göre</h2></div>'.concat(grCubuk(v.ders.slice(0, 8).map((x) => ({ ad: x.s, v: x.dk, c: subjColor(x.s), yaz: fmtMin(x.dk), tip: "%".concat(Math.round(x.dk / top * 100), "|").concat(x.s) })))).concat(top < v.dk * 0.9 ? '<p class="hint">'.concat(fmtMin(v.dk - top), " için ders seçilmemiş. Sayaçta dersi seçersen dağılım tam olur.</p>") : "", "</section>") : "", "\n  ").concat(iyi.length || zor.length || v.ex.length ? '<section class="block"><div class="block-head"><h2>Öne çıkanlar</h2></div><ul class="kc-on">'.concat(iyi.length ? '<li><b class="iyi">'.concat(I.spark, "</b><span>Oturan konular: ").concat(esc(joinTr(iyi.slice(0, 4).map((x) => x.ad))), "</span></li>") : "").concat(zor.length ? '<li><b class="zor">'.concat(I.refresh, "</b><span>Yeniden bakılacaklar: ").concat(esc(joinTr(zor.slice(0, 4).map((x) => x.ad))), "</span></li>") : "").concat(v.ex.map((e) => {
    const o = examsOf(e.set).filter((x) => x.on < e.on)[0];
    return "<li><b>".concat(I.chart, "</b><span>").concat(SET_NAME[e.set], ": ").concat(fmtNet(e.total), " net").concat(o ? " (".concat(e.total >= o.total ? "+" : "").concat(fmtNet(e.total - o.total), ")") : "", "</span></li>");
  }).join(""), "</ul></section>") : ""), "\n  ").concat(on.length ? '<section class="block"><div class="block-head"><h2>'.concat(v.bu && todayIdx() < 5 ? "Şimdi ne yapalım?" : "Önümüzdeki hafta için", '</h2></div><ul class="kc-one">').concat(on.map((o) => "<li><p>".concat(esc(o.t), "</p>").concat(o.a ? '<button class="btn sm" data-act="'.concat(o.act, '"').concat(o.k != null ? ' data-k="'.concat(esc(String(o.k)), '"') : "", ">").concat(esc(o.a), "</button>") : "", "</li>")).join(""), "</ul></section>") : "", "\n  ").concat(bos ? "" : '<section class="block kc-yorum"><div class="block-head"><h2>'.concat(mAd("in"), " yorumu</h2></div>").concat(y ? '<div class="ch-b">'.concat(mdLite(y), '</div><div class="row"><button class="btn sm" data-act="kc-yorum" data-k="').concat(wk, '">Yeniden yorumla</button></div>') : '<p class="hint">Yukarıdaki sayıları yapay zekâ okuyup sana özel kısa bir değerlendirme yazar.</p><div class="row"><button class="btn" data-act="kc-yorum" data-k="'.concat(wk, '">').concat(I.spark, "Yorumla</button></div>"), "</section>"), '\n  <div class="row"><button class="btn" data-act="share-week">').concat(I.share, "Haftanı paylaş</button></div>");
}
VIEWS.hafta = haftaView;
function haftaMetin(v) {
  return "Hafta: ".concat(weekRange(v.wk)).concat(v.bu ? " (sürüyor, " + v.say + ". gün)" : "", "\nToplam çalışma: ").concat(v.dk, " dk (önceki hafta ").concat(v.oncVar ? v.odk + " dk" : "kayıt yok", "), günlük hedef ").concat(v.hedef, " dk, hedef tutan gün ").concat(v.tut, "\nGün gün dk: ").concat(v.g.filter((x) => !x.ileri).map((x) => x.ad + " " + x.dk).join(", "), "\nGörev: ").concat(v.bitti.length, "/").concat(v.ts.length, "\nBiten: ").concat(v.bitti.slice(0, 10).map((t) => t.label || t.text).join("; ") || "-", "\nBitmeyen: ").concat(v.ts.filter((t) => !t.done).slice(0, 10).map((t) => t.label || t.text).join("; ") || "-", "\nDers dk: ").concat(v.ders.map((x) => x.s + " " + x.dk).join(", ") || "-", "\nÇözülen soru: ").concat(v.soru, "\nZorlandığı konular: ").concat(v.konf.filter((x) => x.h === 1).map((x) => x.ad).join(", ") || "-", "\nDenemeler: ").concat(v.ex.map((e) => SET_NAME[e.set] + " " + e.total + " net").join(", ") || "-");
}
function kcYorum(el) {
  return __async(this, null, function* () {
    const wk = el.dataset.k;
    if (!AI.ready()) {
      aiNeed();
      return;
    }
    el.disabled = true;
    el.innerHTML = '<span class="spinner" aria-hidden="true"></span>Okuyorum…';
    try {
      const t = yield AI.chat([{ role: "system", content: "Sen ".concat(mAd("sin"), ": YKS'ye hazırlanan ").concat(firstName(DB.d.profile.name) || "bir öğrenci", " için sıcak ama dürüst bir çalışma koçu. Verilen haftalık kayıtları yorumla. Kurallar: yalnız verilen sayılara dayan, veri uydurma, sayı yoksa söyleme. En çok 110 kelime. Üç kısa paragraf: iyi giden bir şey, gelişecek bir şey, önümüzdeki hafta için uygulanabilir tek bir öneri. Başlık, selam ve abartılı övgü yazma. Türkçe yaz.") }, { role: "user", content: haftaMetin(haftaVeri(wk)) }], { maxTokens: 700 });
      const s = stripThink(t).trim();
      if (!s) throw new Error("bos");
      const y = kc().yorum;
      y[wk] = s.slice(0, 1600);
      Object.keys(y).sort().slice(0, -8).forEach((k) => delete y[k]);
      DB.save();
      if (route.page === "hafta") render();
    } catch (e) {
      el.disabled = false;
      el.innerHTML = I.spark + "Yorumla";
      toast(aiErrText(e));
    }
  });
}
function kcKapNet(wk, d) {
  let k = kcKap(wk, d);
  if (wk !== thisWeek() || d !== todayIdx()) return k;
  const h = (/* @__PURE__ */ new Date()).getHours() + (/* @__PURE__ */ new Date()).getMinutes() / 60;
  k = Math.max(0, k - ((DB.d.stats.days[dayKey()] || {}).focus || 0));
  return h >= 18 ? Math.min(k, Math.max(0, 24 - h) * 50) : k;
}
const kcSabit = (t) => t.done || t.tk || t.sb || /deneme/i.test(t.text || "") && !t.topic;
function kcTasma(wk) {
  const w = DB.week(wk), bu = thisWeek(), out = [];
  if (!w || wk < bu) return out;
  for (let d = wk === bu ? todayIdx() : 0; d < 7; d++) {
    const l = w.tasks.filter((t) => t.day === d && !t.done && !t.tk);
    if (!l.length || !l.some((t) => !kcSabit(t)) || l.length < 2 && !(wk === bu && d === todayIdx())) continue;
    const yuk = kcYuk(wk, d), kap = Math.round(kcKapNet(wk, d));
    if (yuk > kap * 1.15 && yuk - kap >= 20) out.push({ wk, d, yuk, kap });
  }
  return out;
}
function kcDagit(wk) {
  const T2 = kcTasma(wk), w = DB.week(wk), gel = wkKey(addDays(fromKey(wk), 7)), gun = [], yer = [], kal = [];
  if (!T2.length) return { yer, kal, gun, T: T2 };
  for (let i = wk === thisWeek() ? todayIdx() : 0; i < 7; i++) gun.push({ wk, d: i });
  for (let i = 0; i < 7; i++) gun.push({ wk: gel, d: i });
  gun.forEach((g, i) => {
    g.i = i;
    g.yuk = g.ilk = kcYuk(g.wk, g.d);
    g.kap = kcKapNet(g.wk, g.d);
  });
  const puan = (t) => (t.dk ? 3 : 0) + (t.src === "dershane" ? 2 : 0) + (kcZor(t) ? 1 : 0) + (t.kp ? 1 : 0), sira = (t, a, b) => !t.kp || !w.tasks.some((x) => x !== t && x.kp && x.kp.k === t.kp.k && !x.done && x.day > Math.min(a, b) && x.day <= Math.max(a, b));
  T2.forEach((x) => {
    const g = gun.find((y) => y.wk === wk && y.d === x.d), l = w.tasks.filter((t) => t.day === x.d && !kcSabit(t)).map((t) => ({ t, s: taskEst(t) })), tek = w.tasks.filter((t) => t.day === x.d && !t.done && !t.tk).length;
    for (let n = 0; g.yuk > g.kap * 1.08 && l.length && n < 30; n++) {
      if (tek - n < 2 && !(wk === thisWeek() && x.d === todayIdx())) break;
      const faz = g.yuk - g.kap, bir = l.filter((y) => y.s >= faz * 0.9), s = (bir.length ? bir.sort((a, b) => puan(a.t) - puan(b.t) || a.s - b.s) : l.slice().sort((a, b) => puan(a.t) - puan(b.t) || b.s - a.s))[0];
      l.splice(l.indexOf(s), 1);
      const ad = gun.filter((y) => y !== g && y.kap > 0 && y.yuk + s.s <= y.kap * 1.05 && (y.wk !== wk || sira(s.t, x.d, y.d))).sort((a, b) => (a.wk > b.wk ? 1 : a.wk < b.wk ? -1 : 0) || (a.i < g.i ? 9 : 0) - (b.i < g.i ? 9 : 0) || Math.abs(a.i - g.i) - Math.abs(b.i - g.i))[0];
      if (!ad) {
        kal.push(s.t);
        continue;
      }
      g.yuk -= s.s;
      ad.yuk += s.s;
      yer.push({ wk, id: s.t.id, t: s.t, s: s.s, nwk: ad.wk, ny: ad.d });
    }
  });
  return { yer, kal, gun, T: T2 };
}
const kcGunAd = (wk, d) => wk === thisWeek() ? d === todayIdx() ? "Bugün" : d === todayIdx() + 1 ? "Yarın" : DAYS[d] : wk > thisWeek() && ui.week !== wk ? "Gelecek " + DAYS[d].toLocaleLowerCase("tr") : DAYS[d];
function kcTasSerit(T2) {
  if (!T2.length) return "";
  const x = T2[0], bu = x.wk === thisWeek() && x.d === todayIdx();
  return '<button class="knu-serit kc-tas" data-act="kc-dagit" data-k="'.concat(x.wk, '"><span>').concat(T2.length > 1 ? "".concat(T2.length, " güne sığandan fazla görev var. En dolusu ").concat(esc(DAYS[T2.slice().sort((a, b) => b.yuk / Math.max(30, b.kap) - a.yuk / Math.max(30, a.kap))[0].d].toLocaleLowerCase("tr"))) : "".concat(bu ? "Bugün" : DAYS[x.d], " ").concat(dkYaz(x.yuk), " görev var, ").concat(bu ? "kalan sürene" : "o güne", " ").concat(x.kap ? dkYaz(Math.round(x.kap / 5) * 5) + " sığıyor" : "yer kalmadı"), ".</span><strong>Dağıt</strong></button>");
}
function kcDagitSheet(wk) {
  const box = openSheet("Günleri dengele", '<div id="kd"></div>'), sec = {};
  let P;
  const kur = () => {
    P = kcDagit(wk);
    Object.keys(sec).forEach((k) => delete sec[k]);
    P.yer.forEach((o) => {
      sec[o.id] = o.nwk + "|" + o.ny;
    });
    ciz();
  };
  const yuk = () => {
    const y = {};
    P.gun.forEach((g) => {
      y[g.wk + "|" + g.d] = g.ilk;
    });
    P.yer.concat(P.kal.map((t) => ({ id: t.id, t, s: taskEst(t), wk }))).forEach((o) => {
      if (sec[o.id]) {
        y[wk + "|" + o.t.day] -= o.s;
        y[sec[o.id]] = (y[sec[o.id]] || 0) + o.s;
      }
    });
    return y;
  };
  const ciz = () => {
    const y = yuk(), l = P.gun.filter((g) => g.wk === wk || y[g.wk + "|" + g.d] !== g.ilk), top = Math.max(60, ...l.map((g) => Math.max(g.ilk, g.kap, y[g.wk + "|" + g.d]))), kp = [0, 5].map((d) => Math.round(kcKap(wk, d) / 30) * 30), gorev = P.yer.concat(P.kal.map((t) => ({ id: t.id, t, s: taskEst(t), wk })));
    $("#kd", box).innerHTML = "".concat(P.T.length ? '<p class="hint">Sığmayan görevleri en yakın boş güne aldım. Günü değiştirebilir ya da görevi yerinde bırakabilirsin.</p>' : '<p class="hint">Bu kapasiteyle her gün sığıyor; taşınacak görev yok.</p>', '\n      <ul class="kd-g">').concat(l.map((g) => {
      const v = y[g.wk + "|" + g.d], t = v > g.kap * 1.15 && v - g.kap >= 20;
      return "<li".concat(t ? ' class="tas"' : "", "><span>").concat(esc(kcGunAd(g.wk, g.d)), '</span><i><b style="width:').concat(v / top * 100, '%"></b><u style="left:').concat(Math.min(100, g.kap / top * 100), '%"></u></i><span>').concat(g.ilk && g.ilk !== v ? "<s>".concat(dkYaz(g.ilk), "</s> ") : "").concat(v ? dkYaz(v) : "boş", "</span></li>");
    }).join(""), "</ul>\n      ").concat(gorev.length ? '<ul class="kc-yer">'.concat(gorev.map((o) => '<li style="--c:'.concat(subjColor(o.t.subject), '"><span class="kc-yb"><strong>').concat(esc(o.t.label || sentence(o.t.text)), "</strong><span>").concat(esc(kcGunAd(wk, o.t.day)), " · yaklaşık ").concat(dkYaz(o.s), '</span></span><select data-k="').concat(esc(o.id), '" aria-label="').concat(esc(o.t.label || o.t.text), ' hangi güne"><option value="">Kalsın</option>').concat(P.gun.filter((g) => !(g.wk === wk && g.d === o.t.day)).map((g) => '<option value="'.concat(g.wk, "|").concat(g.d, '"').concat(sec[o.id] === g.wk + "|" + g.d ? " selected" : "", ">").concat(esc(kcGunAd(g.wk, g.d)), "</option>")).join(""), "</select></li>")).join(""), "</ul>") : "", "\n      ").concat(P.kal.length ? '<p class="hint">'.concat(P.kal.length, " görev iki haftaya da sığmadı. Kapasiteni artır ya da bazılarını programdan çıkar.</p>") : "", '\n      <p class="f-h">Bir günde ne kadar çalışabilirsin?</p><div class="kd-k">').concat(["Hafta içi", "Hafta sonu"].map((ad, i) => '<div class="kmp-say"><span>'.concat(ad, '</span><span class="stepper"><button data-kp="').concat(i, '" data-x="-30" aria-label="').concat(ad, ' azalt"').concat(kp[i] <= 30 ? " disabled" : "", ">−</button><strong>").concat(dkYaz(kp[i]), '</strong><button data-kp="').concat(i, '" data-x="30" aria-label="').concat(ad, ' artır"').concat(kp[i] >= 840 ? " disabled" : "", ">+</button></span></div>")).join(""), '</div>\n      <div class="row">').concat(gorev.length ? '<button class="btn primary" id="kd-go">Dağıt</button>' : "", '<button class="btn" data-act="sheet-close">').concat(gorev.length ? "Vazgeç" : "Tamam", "</button></div>");
  };
  box.addEventListener("change", (e) => {
    if (e.target.dataset.k) {
      sec[e.target.dataset.k] = e.target.value;
      ciz();
    }
  });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-kp]");
    if (b) {
      const k = [0, 5].map((d) => Math.round(kcKap(wk, d) / 30) * 30);
      k[b.dataset.kp] = clamp(k[b.dataset.kp] + Number(b.dataset.x), 30, 840);
      DB.d.profile.kap = k;
      DB.save();
      const i = b.dataset.kp + b.dataset.x;
      kur();
      const y = $$("[data-kp]", box).find((q) => q.dataset.kp + q.dataset.x === i);
      if (y) y.focus();
      return;
    }
    if (e.target.closest("#kd-go")) {
      const yer = Object.keys(sec).filter((k) => sec[k]).map((id) => {
        const [nwk, ny] = sec[id].split("|");
        return { wk, id, nwk, ny: Number(ny) };
      }), n = kcUygula(yer);
      if (n) kc().tasi.tur = "dagit";
      DB.save(true);
      closeSheet();
      render();
      if (n) toast("".concat(n, " görev başka güne alındı"), { label: "Geri al", fn: () => {
        const m = kcGeriAl();
        render();
        toast(m + " görev eski gününe döndü");
      } });
      else toast("Görevler olduğu yerde kaldı.");
    }
  });
  kur();
}
function kcOneri() {
  if (isTeacher() || !DB.d.onboarded) return [];
  const out = [], K = kc(), now = /* @__PURE__ */ new Date(), h = now.getHours(), di = todayIdx(), bu = thisWeek(), w = DB.week(bu), gorev = w ? w.tasks.filter((t) => t.day === di && !t.done && !t.tk) : [], bg = DB.d.stats.days[dayKey()] || {}, dk = bg.focus || 0, hedef = DB.d.profile.dailyFocus || 120, st = streakInfo(), A = kcAliskanlik(), sn = sureNow(), ekle = (id, p, t, a, act, k) => {
    if (!(K.sus[id] > Date.now())) out.push({ id, p, t, a, act, k });
  };
  if (sn && SW().running && swMs() > 55 * 6e4 && swMs() < 4 * 36e5) ekle("mola" + Math.floor(swMs() / 33e5), 95, "".concat(Math.floor(swMs() / 6e4), " dakikadır aralıksız çalışıyorsun. 5 dakika ayağa kalk, su iç."), "Mola ver", "kc-mola");
  const T2 = K.tasi, tn = T2 && T2.d === dayKey() ? T2.l.length : 0;
  if (tn) ekle("tasi" + T2.d, T2.tur ? 57 : 80, T2.tur ? "".concat(tn, " görevi başka günlere aldık; günlerin artık dengeli.") : "Yarım kalan ".concat(tn, " görevi boş günlerine yerleştirdim."), "Geri al", "kc-geri");
  const kb = KYD.bak();
  if (kb.length) ekle("kayit" + kb[0].k, 73, kb.length > 1 ? "".concat(kb.length, " çalışma kaydında aynı dakikalar iki kez sayılmış ya da sayaç açık kalmış olabilir.") : kb[0].t === "uzun" ? "".concat(dkYaz(kb[0].a[1]), " süren bir çalışma kaydın var. Sayaç açık kalmış olabilir mi?") : "".concat(dkYaz(kb[0].or), " iki ayrı kayıtta sayılmış. Düzeltelim mi?"), "Kayıtlara bak", "kyd-git");
  const tb = kcTasma(bu), t0 = tb.find((x) => x.d === di) || (tb[0] && tb[0].d === di + 1 ? tb[0] : null);
  if (t0) ekle("tas" + dayKey(), 72, t0.d === di ? t0.kap >= 15 ? "Bugün ".concat(dkYaz(t0.yuk), " görev kaldı ama yaklaşık ").concat(dkYaz(Math.round(t0.kap / 5) * 5), " sığar. Fazlasını boş günlerine alayım mı?") : "Bugünlük yeterince çalıştın ya da gün bitiyor; ".concat(dkYaz(t0.yuk), " görev kaldı. Başka güne alayım mı?") : "Yarın ".concat(dkYaz(t0.yuk), " görev var, sana ").concat(dkYaz(Math.round(t0.kap / 5) * 5), " sığıyor. Şimdiden dağıtalım mı?"), "Dağıt", "kc-dagit", bu);
  const kal = K.son === dayKey() ? [] : kcKalan();
  if (kal.length) ekle("kal" + dayKey(), 78, kal.length === 1 ? "".concat(kal[0].t.label || sentence(kal[0].t.text), " yarım kaldı. Boş bir güne koyayım mı?") : "Önceki günlerden ".concat(kal.length, " görev kaldı. Boş günlerine yerleştireyim mi?"), "Yerleştir", "kc-yer");
  const hk = di === 6 && h >= 17 ? bu : di <= 1 ? wkKey(addDays(fromKey(bu), -7)) : "";
  if (hk && !K.hafta[hk]) {
    const v = haftaVeri(hk);
    if (v.dk || v.bitti.length) ekle("hafta" + hk, 74, "Haftanı topladım: ".concat(haftaKisa(v), ". Birlikte bakalım mı?"), "Haftama bak", "kc-git", "#/hafta/" + hk);
  }
  if (!sn) {
    if (h >= 19 && h < 24 && st.cur >= 2 && !st.today) ekle("seri" + dayKey(), 76, "".concat(st.cur, " günlük serin bugün bitmesin. 10 dakikalık bir çalışma ya da tek bir görev yeter."), gorev[0] ? "Kısa bir görev aç" : "5 soru çöz", gorev[0] ? "kc-ilk" : "kc-git", "#/test/gun");
    if (dk && dk < hedef && hedef - dk <= 30 && h >= 14) ekle("hedef" + dayKey(), 60, "Bugünkü hedefine ".concat(hedef - dk, " dakika kaldı."), "Tamamla", gorev[0] ? "kc-ilk" : "kc-git", "#/odak");
    const vr = kcVerim(A);
    if (vr && kcIcinde(vr, h) && gorev.length) ekle("verim" + dayKey(), 58, "".concat(vr.neden === "dogru" ? "Soruları en doğru çözdüğün saatlerdesin" : "En düzenli çalıştığın saatlerdesin", ". ").concat(gorev[0].label || sentence(gorev[0].text), " ile başlayalım mı?"), "Başla", "kc-ilk");
  }
  const bgN = Math.floor(Date.now() / 864e5), zor = Object.keys(DB.d.konf || {}).filter((k) => {
    const x = DB.d.konf[k], g = bgN - Math.floor(fromKey(x[1]).getTime() / 864e5);
    return x[0] === 1 && g >= 2 && g <= 14;
  }).sort((a, b) => DB.d.konf[a][1] < DB.d.konf[b][1] ? -1 : 1)[0];
  if (zor && zor.split("|")[1]) ekle("zor" + zor + DB.d.konf[zor][1], 55, "".concat(zor.split("|")[1], " konusunda zorlanmıştın. Birkaç soruyla yoklayalım mı?"), zor.split("|")[1].length < 24 ? zor.split("|")[1] + " soruları" : "O konudan soru çöz", "kc-konu", zor);
  if (!hdG() && (myExams().length || Object.keys(DB.d.stats.days).length >= 3)) ekle("hedefsec", 30, "Hedef bölümünü seçersen her testten kaç net gerektiğini söyleyebilirim.", "Hedef seç", "kc-git", "#/hedef");
  const se = myExams()[0], sg = se ? Math.round((fromKey(dayKey()) - fromKey(se.on)) / 864e5) : 0;
  if (se && sg <= 6 && ynKalan(se)) ekle("neden" + se.id, 52, "Son denemende ".concat(ynKalan(se), " yanlışın nedeni boş. İşaretlersen neye çalışacağın netleşir."), "Nedenleri işaretle", "yn-ac", se.id);
  else if (se && sg >= 21 && h >= 9) ekle("deneme" + se.id, 32, "Son denemenin üzerinden ".concat(Math.floor(sg / 7), " hafta geçti. Bu hafta sonu bir deneme çözmeye ne dersin?"), "Deneme çöz", "kc-git", "#/deneme");
  const wd = typeof NT !== "undefined" ? NT.due().length : 0;
  if (wd) ekle("yanlis" + dayKey(), 50, "Yanlış defterinde bugün ".concat(wd, " soru tekrar bekliyor."), "Tekrar et", "m-wrongs");
  const an = w ? w.tasks.find((t) => t.done && t.topic && t.subject !== "İngilizce" && (t.day === di || t.day === di - 1) && (AI.ready() || anlYerel(t.subject, t.topic)) && !anlSon(t.subject, t.topic)) : null;
  if (an) ekle("anlat" + topicSlug(an.subject, an.topic), 44, "".concat(an.topic, " konusunu ").concat(an.day === di ? "bugün" : "dün", " bitirdin. İki dakikada bana anlatabilir misin?"), "Anlat", "kc-git", "#/anlat/" + encodeURIComponent(anlKey(an.subject, an.topic)));
  agcOner(ekle);
  const ih = kcIhmal()[0];
  if (ih) ekle("ihmal" + ih, 34, "".concat(ih, " dersine iki haftadır dokunmadın. Kısa bir testle hatırlayalım mı?"), ih + " testi", "kc-git", "#/test/" + encodeURIComponent(ih));
  if (h < 5 && !sn && dk) ekle("gec" + dayKey(), 40, "Geç oldu. Uyurken beynin bugün çalıştıklarını yerleştirir; yarın devam ederiz.", "", "");
  if (gorev.length && !sn && h >= 6) ekle("ilk" + dayKey(), 20, "Sıradaki: ".concat(gorev[0].label || sentence(gorev[0].text), ", yaklaşık ").concat(dkYaz(taskEst(gorev[0])), "."), "Başla", "kc-ilk");
  return out.sort((a, b) => b.p - a.p);
}
const kcBtn = (o, c) => o.a ? '<button class="'.concat(c, '" data-act="').concat(o.act, '"').concat(o.k != null ? ' data-k="'.concat(esc(String(o.k)), '"') : "", ">").concat(esc(o.a), "</button>") : "";
function kcBaglam() {
  if (isTeacher()) return "";
  const v = haftaVeri(thisWeek()), A = kcAliskanlik(), vr = kcVerim(A), z = Object.keys(DB.d.konf || {}).filter((k) => DB.d.konf[k][0] === 1).slice(-5).map((k) => k.split("|")[1]).filter(Boolean), e = myExams()[0];
  return "\nÇalışma kaydı (yalnız sorulursa ya da işe yararsa kullan, uydurma): bu hafta ".concat(v.dk, " dk, ").concat(v.bitti.length, "/").concat(v.ts.length, " görev, günlük hedef ").concat(v.hedef, " dk.").concat(vr ? " En verimli saatleri: " + (vr.ad || kcAra(vr)) + "." : "").concat(z.length ? " Zorlandığı konular: " + z.join(", ") + "." : "").concat(e ? " Son denemesi: ".concat(SET_NAME[e.set], " ").concat(fmtNet(e.total), " net.") : "").concat(hdG() ? " " + hdSoz() : "").concat(ynSoz());
}
Object.assign(ACT, {
  "kc-yer": () => kcYerSheet(),
  "kc-dagit": (el) => kcDagitSheet(el.dataset.k || thisWeek()),
  "kc-geri": () => {
    const n = kcGeriAl();
    kc().son = dayKey();
    kc().sus["kal" + dayKey()] = Date.now() + 864e5;
    DB.save();
    render();
    toast(n ? "".concat(n, " görev eski gününe döndü.") : "Geri alınacak bir şey yok.");
  },
  "kc-ekle": (el) => {
    let o;
    try {
      o = JSON.parse(el.dataset.k);
    } catch (e) {
      return;
    }
    const g = kcEkle(o);
    el.disabled = true;
    el.textContent = "Eklendi: " + g;
    toast("".concat(o.text, ": ").concat(g, " gününe eklendi."));
  },
  "kc-hedef": (el) => {
    DB.d.profile.dailyFocus = Math.max(15, Math.min(720, Number(el.dataset.k)));
    DB.save();
    el.disabled = true;
    el.textContent = "Hedef ".concat(DB.d.profile.dailyFocus, " dakika");
    toast("Günlük hedefin güncellendi.");
  },
  "kc-git": (el) => go(el.dataset.k),
  "kc-yorum": (el) => kcYorum(el),
  "kc-ilk": () => {
    const w = DB.week(thisWeek()), t = w && w.tasks.find((x) => x.day === todayIdx() && !x.done && !x.tk);
    if (t) calGorev(thisWeek(), t.id);
    else go("#/calis");
  },
  "kc-konu": (el) => {
    const [s, k] = el.dataset.k.split("|");
    tsLoad().then(() => {
      const x = tsKonu(s, k);
      go(x ? "#/test/" + encodeURIComponent(x.subject + "|" + x.topic) : sumFor(topicSlug(s, k)) ? "#/konu/" + encodeURIComponent(topicSlug(s, k)) : "#/test/" + encodeURIComponent(s));
    }, () => go("#/test"));
  },
  "kc-mola": () => {
    if (sdKilit()) return;
    if (SW().running) swPause();
    if (!T().running) {
      pmSetMode("brk");
      ui.fmode = "pm";
      pmStart();
    }
    sureRepaint();
    toast("Mola başladı. Bitince haber veririm.");
  },
  "kc-sus": (el) => {
    kc().sus[el.dataset.k] = Date.now() + 864e5;
    const s = kc().sus;
    Object.keys(s).forEach((k) => {
      if (s[k] < Date.now()) delete s[k];
    });
    DB.save();
  }
});
setTimeout(kcGunluk, 4e3);
let kcGun = dayKey();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && kcGun !== dayKey()) {
    kcGun = dayKey();
    setTimeout(kcGunluk, 1500);
    if (route.page === "bugun" && !sheetEl) render();
  }
});
