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
const YT_SEED = {
  Matematik: ["Rehber Matematik", "Bıyıklı Matematik", "Mert Hoca"],
  Fizik: ["Altuğ Güneş FİZİK", "Fizikle Barış", "VIP FİZİK"]
};
const ytNorm = (s) => String(s || "").toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (c) => ASCII_TR[c] || c).replace(/[^a-z0-9]+/g, "");
const YT = {
  busy: {},
  store() {
    if (!DB.d.vids || typeof DB.d.vids !== "object") DB.d.vids = {};
    return DB.d.vids;
  },
  chans() {
    if (!DB.d.ytCh || typeof DB.d.ytCh !== "object") DB.d.ytCh = {};
    return DB.d.ytCh;
  },
  teachers(subject) {
    const t = DB.d.profile.teachers || {};
    return Array.isArray(t[subject]) ? t[subject] : [];
  },
  setTeachers(subject, list) {
    DB.d.profile.teachers = Object.assign({}, DB.d.profile.teachers || {}, { [subject]: list.slice(0, 3) });
    DB.save();
  },
  memo: {},
  memoN: 0,
  kon: {},
  tried: {},
  hazirP: null,
  /* dersin bilinen konuları: müfredat + kitaplık, kökleriyle */
  konular(s) {
    if (this.kon[s]) return this.kon[s];
    const m = {}, ekle = (ad, x) => {
      if (/^(genel tekrar|dershane dersleri)$/i.test(ad)) return;
      const k = ytNorm(ad);
      if (m[k]) {
        if (x && !m[k].x.includes(x)) m[k].x.push(x);
      } else m[k] = { ad, s, x: x ? [x] : [], k: YTS.anahtar(ad), ham: YTS.ham(ad) };
    };
    ["TYT", "AYT", "YDT"].forEach((x) => ((MUF[x] || {})[s] || []).forEach((ad) => ekle(ad, x)));
    topicsOfSubject(s).forEach((ad) => ekle(ad, ""));
    return this.kon[s] = Object.values(m);
  },
  /* metinde geçen bilinen konu (konu.js); es: başka bir söyleyişle bulunduysa o sözün kökleri */
  bul(text, s) {
    const r = KNU.bul(text, s ? { s } : null);
    if (!r || !r.k) return null;
    const x = this.konular(r.s).find((y) => ytNorm(y.ad) === ytNorm(r.k)) || { ad: r.k, s: r.s, x: r.x || [], k: YTS.anahtar(r.k), ham: YTS.ham(r.k) };
    return r.es && r.kk ? Object.assign({}, x, { es: r.kk }) : x;
  },
  /* görev ne arıyor: { q konu, s ders, x sınav, n bölüm, l istenen bölümler, u numaranın türü, g sınıf, k tür, e ek söz, ust müfredat konusu, tea hocalar }; belirli bir konu yoksa null */
  ask(t) {
    const text = String(t.label || t.text || ""), g = String(DB.d.profile.grade || ""), mk = [t.subject, t.topic, text, g, this.teachers(t.subject).join()].join("|");
    if (mk in this.memo) return this.memo[mk];
    if (++this.memoN > 400) {
      this.memo = {};
      this.memoN = 0;
    }
    return this.memo[mk] = this.askOf(t, text, g);
  },
  askOf(t, text, g) {
    let s = t.subject || "", tea = this.teachers(s).slice(), ham = text;
    const ch = ytNorm(text), kn = tea.concat(YT_SEED[s] || [], Object.keys(this.chans()[s] || {})).find((n) => ytNorm(n).length >= 7 && ch.includes(ytNorm(n)));
    if (kn) {
      const ks = YTS.duz(kn).split(" ");
      ham = text.split(/\s+/).filter((w) => !ks.includes(YTS.duz(w))).join(" ");
      tea = [kn].concat(tea.filter((n) => n !== kn)).slice(0, 3);
    }
    const c = YTS.temiz(ham, s), all = YTS.duz((t.text || "") + " " + text), genel = /^(genel tekrar|dershane dersleri)$/i.test(t.topic || "");
    const k = /(genel|full|son|hizli) tekrar/.test(all) ? "tekrar" : /soru coz/.test(all) ? "soru" : "konu";
    let b = c.q ? this.bul(c.q, s) || this.bul(ham, s) : null;
    if (!b && t.topic && !genel) b = this.bul(t.topic, s) || { ad: t.topic, s, x: [], ham: YTS.ham(t.topic) };
    if (b) s = b.s;
    const vn = KNU.videolar(text), l = vn.l.length ? vn.l : c.n ? [c.n] : [];
    if (!b && !c.q) {
      if (!s || k !== "tekrar") return null;
      return { q: "Genel tekrar", s, x: this.exam(all, s, null, g), n: 0, l: [], u: "", g, k, e: "", tea };
    }
    let q = b ? b.ad : c.q, ust = "";
    if (b && b.es) {
      const w = c.q.split(" ").filter((x) => YTS.ham(x).some((z) => b.es.some((a) => YTS.ayni(a, z)))).join(" ");
      if (YTS.kokler(w).length) {
        ust = b.ad;
        q = w;
      }
    }
    const bk = YTS.kokler(q);
    const e = b ? c.q.split(" ").filter((w) => {
      const y = YTS.kokler(w);
      return y.length && !y.some((a) => bk.some((z) => YTS.ayni(a, z)));
    }).slice(0, 3).join(" ") : "";
    return { q, s, x: this.exam(all, s, b, g), n: l[0] || 0, l, u: vn.tur, g, k, e, ust, tea };
  },
  exam(all, s, b, g) {
    if (/\bayt\b/.test(all)) return "AYT";
    if (/\btyt\b/.test(all)) return "TYT";
    if (s === "İngilizce") return "YDT";
    if (b && b.x.length === 1) return b.x[0];
    if (b && !b.x.length) {
      const u = this.konular(s).find((y) => y.x.length === 1 && y.k.length && y.k.every((a) => b.ham.some((z) => YTS.ayni(a, z))));
      if (u) return u.x[0];
    }
    return g === "9" || g === "10" ? "TYT" : "";
  },
  key(t) {
    const o = this.ask(t);
    return o ? ytNorm(o.s) + "|" + ytNorm(o.q + o.e).slice(0, 60) + (o.x ? "|" + o.x : "") + (o.l.length > 1 ? "|" + o.l.join("-") : o.n > 1 ? "|" + o.n : "") + (o.k !== "konu" ? "|" + o.k : "") : "";
  },
  query(t) {
    const o = this.ask(t);
    return o ? o.q + (o.e ? " " + o.e : "") : YTS.temiz(t.label || t.text || "", "").q || String(t.label || t.text || "").slice(0, 80);
  },
  /* bu göreve video uyar mı: konu çalışması ya da izleme görevi; soru, deneme, tekrar değil */
  wants(t) {
    if (!t || t.src === "focus") return false;
    if (t.vid || t.kp || t.kk || this.link(t)) return true;
    const ty = t.type && t.type !== "diger" ? t.type : guessTask(t.text || t.label || "").type;
    if (ty !== "video" && (ty === "soru" || /deneme|yanlış defter/i.test(t.text || ""))) return false;
    if (ty === "video") return true;
    return !!(t.topic || t.subject && /konu|anlat/i.test((t.text || "") + " " + (t.label || ""))) && !!this.ask(t);
  },
  /* görev metnine yazılmış YouTube bağlantısı */
  link(t) {
    const m = String(t.text || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s]*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})/);
    return m ? { id: m[1], title: t.vt || "Görevdeki video", ch: t.vc || "", len: "" } : null;
  },
  tag(o) {
    return o.tea.map(ytNorm).join();
  },
  fresh(e, o) {
    return e && e.s === 3 && e.h === this.tag(o) && Date.now() - e.at < (e.v ? 45 : 2) * 864e5;
  },
  /* görevin videosu. Kendi seçtiği video (vm) her zaman; eski sürümün kendiliğinden eklediği ise ancak konuya uyuyorsa */
  of(t) {
    const l = !t.vm && this.link(t);
    if (l) return l;
    const sr = this.seri(t);
    if (sr && sr.vs.length) return sr.vs.find((v) => !v.ok) || sr.vs[0];
    const o = this.ask(t);
    if (t.vid && (t.vm || !o || !t.vt || YTS.uyar(t.vt, o))) return { id: t.vid, title: t.vt || "", ch: t.vc || "", len: t.vl || "" };
    if (!o) return null;
    const e = this.store()[this.key(t)];
    return e && e.s === 3 && e.h === this.tag(o) && e.v || null;
  },
  /* görevin video dizisi { ch, vs: [{ n, id, title, ch, len, ok }], eksik, k: kamp }; tek videoluk görevde null */
  seri(t) {
    const g = typeof KMP !== "undefined" ? KMP.gorev(t) : null, iz = Array.isArray(t.vz) ? t.vz : [];
    if (g) {
      if (g.bek) {
        KMP.iste(g.k.id);
        return { k: g.k, ch: g.k.ch, vs: [], eksik: [], bek: true };
      }
      const vs = KMP.vs(g.k.id), ks = KMP.kisa(g.k.id);
      return { k: g.k, ch: g.k.ch, vs: g.i.map((i) => ({ n: i + 1, id: vs[i][0], title: ks[i].ad, ch: g.k.ch, len: vidSaat(vs[i][2]), ok: KMP.izli(g.k, vs[i][0]) })), eksik: [] };
    }
    const yaz = (l, eksik) => ({ ch: l[0][3], vs: l.map((v) => ({ n: v[0], id: v[1], title: v[2], ch: v[3], len: v[4], ok: iz.includes(v[1]) })), eksik: eksik || [] });
    if (Array.isArray(t.vs) && t.vs.length) return yaz(t.vs, t.ve);
    if (t.vm || t.vid && this.link(t)) return null;
    const o = this.ask(t);
    if (!o || o.l.length < 2) return null;
    const e = this.store()[this.key(t)];
    return e && e.sr && e.sr.vs.length && this.fresh(e, o) ? yaz(e.sr.vs, e.sr.e) : null;
  },
  /* dizideki bir videoyu izlendi yap */
  izle(t, id, on) {
    const g = typeof KMP !== "undefined" ? KMP.gorev(t) : null;
    if (g) KMP.izle(g.k, id, on);
    else {
      t.vz = (Array.isArray(t.vz) ? t.vz : []).filter((x) => x !== id);
      if (on) t.vz.push(id);
      if (!t.vz.length) delete t.vz;
    }
    DB.save();
  },
  hazir() {
    return __async(this, null, function* () {
      if (!this.hazirP) this.hazirP = fetch("data/videolar.json").then((r) => {
        if (!r.ok) throw 0;
        return r.json();
      }).then((j) => {
        const m = {};
        Object.keys(j.v).forEach((k) => {
          const [x, s, ad] = k.split("|");
          (m[ytNorm(s) + "|" + ytNorm(ad)] = m[ytNorm(s) + "|" + ytNorm(ad)] || []).push([x].concat(j.v[k]));
        });
        return m;
      }).catch(() => {
        this.hazirP = null;
        return {};
      });
      return this.hazirP;
    });
  },
  seedOf(o) {
    return __async(this, null, function* () {
      if (o.k !== "konu" || o.n > 1 || o.l.length > 1) return null;
      const l = (yield this.hazir())[ytNorm(o.s) + "|" + ytNorm(o.q)];
      if (!l) return null;
      const v = l.find((y) => y[0] === o.x) || l[0];
      return { id: v[1], title: v[2], ch: v[3], len: v[4] };
    });
  },
  find(t, force) {
    return __async(this, null, function* () {
      const o = this.ask(t);
      if (!o) return null;
      const k = this.key(t), st = this.store(), e = st[k];
      if (!force && this.fresh(e, o)) return e.v;
      if (this.busy[k]) return this.busy[k];
      const kaydet = (v, l, sr) => {
        st[k] = Object.assign({ at: Date.now(), s: 3, h: this.tag(o), v }, l ? { l } : {}, sr ? { sr } : {});
        Object.keys(st).forEach((y) => {
          if (st[y].s !== 3) delete st[y];
        });
        const ks = Object.keys(st);
        if (ks.length > 150) ks.sort((a, b) => st[a].at - st[b].at).slice(0, ks.length - 150).forEach((y) => delete st[y]);
        DB.save();
        return v;
      };
      this.busy[k] = (() => __async(this, null, function* () {
        try {
          const hz = yield this.seedOf(o);
          if (hz && !force && !o.tea.length && !o.e) return kaydet(hz);
          try {
            const j = yield this.sor(o), list = this.rank(j.videos || [], o);
            this.learn(o.s, list.filter((v2) => v2.iyi));
            this.tried[k] = Date.now();
            const sr = o.l.length > 1 ? this.seriAl(j, list, o) : null, v = sr && sr.vs.length ? { id: sr.vs[0][1], title: sr.vs[0][2], ch: sr.vs[0][3], len: sr.vs[0][4] } : list[0] && list[0].iyi ? list[0] : hz;
            return kaydet(v ? { id: v.id, title: v.title, ch: v.ch, len: v.len } : null, list.slice(0, 7).map((y) => ({ id: y.id, title: y.title.slice(0, 110), ch: y.ch, len: y.len, age: y.age, views: y.views, mine: !!y.mine, iyi: y.iyi })), sr);
          } catch (x) {
            this.tried[k] = Date.now();
            return hz && !force ? kaydet(hz) : null;
          }
        } finally {
          delete this.busy[k];
        }
      }))();
      return this.busy[k];
    });
  },
  sor(o, ch) {
    return __async(this, null, function* () {
      const p = Object.entries({ q: o.q, s: o.s, x: o.x, n: o.n > 1 ? o.n : "", g: o.g, k: o.k === "konu" ? "" : o.k, e: o.e, l: o.l.length > 1 ? o.l.slice(0, 12).join(",") : "", u: o.l.length > 1 && o.u !== "video" ? o.u : "", t: ch || o.tea.join("|") }).filter((y) => y[1]).map((y) => y[0] + "=" + encodeURIComponent(y[1])).join("&");
      const r = yield fetch(apiUrl("/api/yt?" + p));
      if (!r.ok) throw new Error("ag");
      return r.json();
    });
  },
  /* sunucunun bulduğu dizi; sunucu eskiyse eldeki sonuçlardan çıkarılır → { vs: [[n, kimlik, başlık, kanal, süre]], e: bulunamayanlar } */
  seriAl(j, list, o) {
    let s = j.seri && Array.isArray(j.seri.vs) ? { vs: j.seri.vs.filter((v) => v && /^[\w-]{11}$/.test(v.id)), eksik: j.seri.eksik || [] } : null;
    if (!s) {
      const y = YTS.seri(list, o, o.l, o.u);
      s = y && { vs: o.l.filter((n) => y.v[n]).map((n) => Object.assign({ n }, y.v[n])), eksik: y.eksik };
    }
    return s && s.vs.length ? { vs: s.vs.map((v) => [v.n, v.id, String(v.title || "").slice(0, 110), String(v.ch || "").slice(0, 60), v.len || ""]), e: s.eksik.slice(0, 25) } : null;
  },
  rank(list, o) {
    const k = YTS.anahtar(o.q), mine = o.tea.map(ytNorm), sn = (v) => v.sec || String(v.len || "").split(":").reduce((a, b) => a * 60 + (+b || 0), 0);
    return YTS.sirala(list.map((v) => Object.assign({}, v, { sec: sn(v) })).filter((v) => v.sec >= 240), Object.assign({}, o, { mine: mine.length ? (v) => v.mine || mine.some((m) => ytNorm(v.ch).includes(m)) : null, rakip: this.konular(o.s).filter((y) => y.ad !== o.ust).map((y) => y.k).filter((r) => r.some((a) => !k.some((b) => YTS.ayni(a, b)))) }));
  },
  /* ders ve konuya göre video listesi (en fazla 8) */
  list(t, force) {
    return __async(this, null, function* () {
      const o = this.ask(t), k = this.key(t), e = this.store()[k];
      if (!o) return [];
      if (!force && e && e.l && this.fresh(e, o)) return e.l;
      yield this.find(t, true);
      const e2 = this.store()[k];
      return e2 && e2.l ? e2.l : [];
    });
  },
  searchUrl(t) {
    const o = this.ask(t);
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent(o ? YTS.sorgu(o) : [this.query(t), t.subject || ""].join(" ").trim());
  },
  /* aramalarda görülen kanallar hoca önerisi olur */
  learn(subject, list) {
    if (!subject || !list.length) return;
    const c = this.chans(), m = c[subject] = c[subject] || {};
    list.forEach((v) => {
      if (v.ch) m[v.ch.trim()] = (m[v.ch.trim()] || 0) + 1;
    });
    const top = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 12);
    c[subject] = Object.fromEntries(top);
  },
  suggestions(subject) {
    const mine = this.teachers(subject).map(ytNorm);
    const seen = Object.entries(this.chans()[subject] || {}).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    const all = Array.from(new Set(seen.concat(YT_SEED[subject] || [])));
    return all.filter((n) => !mine.includes(ytNorm(n))).slice(0, 6);
  },
  /* taslaktaki konulara video bul: aynı anda 3 istek */
  fill(list, onEach) {
    return __async(this, null, function* () {
      const todo = [];
      const seen = /* @__PURE__ */ new Set();
      list.forEach((t) => {
        if (this.wants(t) && this.ask(t)) {
          const k = this.key(t);
          if (!seen.has(k)) {
            seen.add(k);
            todo.push(t);
          }
        }
      });
      let i = 0;
      const worker = () => __async(this, null, function* () {
        while (i < todo.length) {
          const t = todo[i++];
          yield this.find(t);
          if (onEach) onEach();
        }
      });
      yield Promise.all([worker(), worker(), worker()]);
    });
  },
  /* ekranda görünen ve videosu henüz bilinmeyen görevler sırayla aranır; bulununca yalnız o satır değişir */
  warm() {
    return __async(this, null, function* () {
      if (this.warming || ENV === "artifact") return;
      this.warming = true;
      try {
        for (let n = 0; n < 12; n++) {
          const el = document.querySelector(".t-vid[data-yt]");
          if (!el) break;
          const [wk, id] = el.dataset.yt.split("|"), w = DB.week(wk), t = w && w.tasks.find((y) => y.id === id);
          if (t) yield this.find(t);
          document.querySelectorAll(".t-vid[data-yt]").forEach((y) => {
            if (y.dataset.yt === wk + "|" + id) y.outerHTML = t ? taskVideoHTML(wk, t, true) : "";
          });
          if (typeof taskEstPaint === "function") taskEstPaint();
        }
      } catch (e) {
      }
      this.warming = false;
    });
  }
};
const ytUrl = (id) => "https://www.youtube.com/watch?v=" + encodeURIComponent(id);
function taskVideoHTML(wk, t, son) {
  if (ENV === "artifact" || !YT.wants(t)) return "";
  const k = wk + "|" + esc(t.id), sr = YT.seri(t);
  if (sr && (sr.vs.length > 1 || sr.k || sr.eksik.length)) return seriHTML(wk, t, sr);
  const v = YT.of(t), o = YT.ask(t), key = YT.key(t);
  if (v) return '<div class="t-vid"><a class="t-vid-a" href="'.concat(ytUrl(v.id), '" target="_blank" rel="noopener" aria-label="YouTube\'da izle: ').concat(esc(v.title), '">').concat(YT_IC, '<span class="t-vid-t">').concat(esc(v.title || "YouTube'da izle"), "</span>").concat(v.ch || v.len ? '<span class="t-vid-m">'.concat(esc([v.ch, v.len].filter(Boolean).join(" · ")), "</span>") : "", '</a><button class="tlink soft" data-act="yt-list" data-k="').concat(k, '">Değiştir</button></div>');
  const e = o && YT.store()[key], bekle = o && !son && !YT.fresh(e, o) && Date.now() - (YT.tried[key] || 0) > 6e5;
  if (bekle) return '<div class="t-vid" data-yt="'.concat(k, '"><span class="t-vid-w">').concat(YT_IC, "Konuya uygun video aranıyor…</span></div>");
  return '<div class="t-vid"><a class="t-vid-a" href="'.concat(esc(YT.searchUrl(t)), '" target="_blank" rel="noopener">').concat(YT_IC, '<span class="t-vid-t">YouTube\'da ara</span><span class="t-vid-m">').concat(esc(YT.query(t)), '</span></a><button class="tlink soft" data-act="yt-list" data-k="').concat(k, '">Video seç</button></div>');
}
function seriHTML(wk, t, s) {
  const k = wk + "|" + esc(t.id), n = s.vs.length, b = s.vs.filter((v) => v.ok).length, acik = ui.ser === t.id, i0 = s.vs.findIndex((v) => !v.ok), i = Math.max(0, Math.min(n - 3, i0 < 0 ? 0 : i0)), l = acik || n <= 3 ? s.vs : s.vs.slice(i, i + 3);
  if (s.bek) return '<div class="t-vid"><span class="t-vid-w">'.concat(YT_IC, "Kampın videoları alınıyor…</span></div>");
  if (!n) return "";
  return '<div class="t-ser"><ul>'.concat(l.map((v) => '<li class="'.concat(v.ok ? "ok" : "", '"><button class="ts-iz" data-act="yt-iz" data-k="').concat(k, '" data-v="').concat(esc(v.id), '" role="checkbox" aria-checked="').concat(v.ok, '" aria-label="').concat(v.n, '. video izlendi">').concat(I.check, '</button><a class="t-vid-a" href="').concat(ytUrl(v.id), '" target="_blank" rel="noopener" aria-label="YouTube\'da izle: ').concat(v.n, ". video, ").concat(esc(v.title), '"><span class="ts-n">').concat(v.n, '</span><span class="t-vid-t">').concat(esc(v.title), '</span><span class="t-vid-m">').concat(esc(v.len), "</span></a></li>")).join(""), '</ul>\n    <p class="ts-alt"><span>').concat(b ? "".concat(b, "/").concat(n, " izlendi") : n > 1 ? n + " video" : "").concat(s.ch ? (b || n > 1 ? " · " : "") + esc(s.ch) : "", "</span>").concat(n > 3 ? '<button class="tlink soft" data-act="yt-ser" data-id="'.concat(esc(t.id), '">').concat(acik ? "Daralt" : "".concat(n - 3, " video daha"), "</button>") : "").concat(s.k ? '<a class="tlink soft" href="#/kamp/'.concat(esc(s.k.id), '">Kampı aç</a>') : "", '<button class="tlink soft" data-act="yt-list" data-k="').concat(k, '">Değiştir</button></p>\n    ').concat(s.eksik.length ? '<p class="hint ts-ek">'.concat(s.eksik.map((x) => x + ".").join(" ve "), ' video bulunamadı. <a class="link sm" href="').concat(esc(YT.searchUrl(t)), '" target="_blank" rel="noopener">YouTube\'da ara</a></p>') : "", "</div>");
}
function ytSeriSec(t, v) {
  return __async(this, null, function* () {
    const o = YT.ask(t);
    ytPick(t, v);
    if (!o || o.l.length < 2) return;
    let s = null;
    try {
      s = YT.seriAl(yield YT.sor(o, v.ch), [], o);
    } catch (e) {
    }
    if (!s || s.vs.length < 2 || ytNorm(s.vs[0][3]) !== ytNorm(v.ch)) return;
    t.vs = s.vs;
    if (s.e.length) t.ve = s.e;
    else delete t.ve;
    ["vid", "vt", "vc", "vl"].forEach((x) => delete t[x]);
    DB.save();
    render();
    toast("".concat(v.ch, " kanalından ").concat(s.vs.length, " video eklendi"));
  });
}
const YT_IC = '<svg viewBox="0 0 24 24" aria-hidden="true" class="yt-ic"><path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8Z" fill="currentColor" stroke="none"/><path d="m10 15 5.2-3L10 9Z" fill="#fff" stroke="none"/></svg>';
const ytViews = (n) => !n ? "" : n >= 1e6 ? (n / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " Mn izlenme" : n >= 1e3 ? Math.round(n / 1e3) + " B izlenme" : n + " izlenme";
function ytPick(t, v) {
  ["vs", "ve", "vz", "kk", "kp"].forEach((x) => delete t[x]);
  if (typeof KMP !== "undefined") KMP.memo = {};
  t.vid = v.id;
  t.vt = v.title;
  t.vc = v.ch;
  t.vl = v.len || "";
  t.vm = 1;
  DB.save();
}
function ytListSheet(wk, t) {
  const title = (t.topic || YT.query(t) || "Konu videoları") + (t.subject ? " · " + t.subject : "");
  const box = openSheet(title, '<div id="ytl"><div class="progress"><span class="spinner" aria-hidden="true"></span><span>Videolar aranıyor…</span></div></div>');
  const paint = (list) => {
    const el = $("#ytl", box);
    if (!el) return;
    const cur = YT.of(t), tea = YT.teachers(t.subject), km = KMP.l().filter((k) => !t.subject || !k.s || k.s === t.subject || (KNU_YAKIN[t.subject] || []).includes(k.s)).slice(0, 4), g = KMP.gorev(t);
    el.innerHTML = (km.length ? '<div class="yt-km"><p class="f-h">Kampından</p><div class="chips">'.concat(km.map((k) => '<button class="fchip'.concat(g && g.k === k ? " on" : "", '" data-km="').concat(esc(k.id), '">').concat(esc(k.ad), "</button>")).join(""), "</div></div>") : "") + (list.length ? '<p class="hint">'.concat(list.some((v) => v.iyi) ? "Başlığı konuyla eşleşen videolar önce" : "Tam eşleşen video bulunamadı, en yakınları bunlar").concat(tea.length ? "; seçtiğin hocalar üstte" : "", '. Dokununca bu göreve kaydedilir ve YouTube\'da açılır.</p>\n      <ul class="yt-list">').concat(list.map((v) => '<li><a class="ytl'.concat(cur && cur.id === v.id ? " on" : "", '" href="').concat(ytUrl(v.id), '" target="_blank" rel="noopener" data-id="').concat(esc(v.id), '">\n        <img src="https://i.ytimg.com/vi/').concat(encodeURIComponent(v.id), '/mqdefault.jpg" alt="" loading="lazy" width="120" height="68">\n        <span class="ytl-b"><strong>').concat(esc(v.title), "</strong><span>").concat(esc([v.ch, v.len, v.age, ytViews(v.views)].filter(Boolean).join(" · ")), "</span>\n        ").concat(v.mine || cur && cur.id === v.id ? '<span class="ytl-tags">'.concat(v.mine ? '<span class="tag">Senin hocan</span>' : "").concat(cur && cur.id === v.id ? '<span class="tag t">Görevdeki video</span>' : "", "</span>") : "", "</span></a></li>")).join(""), "</ul>") : '<p class="hint">Bu konu için video bulunamadı. YouTube\'da arayıp bağlantısını aşağıya yapıştırabilirsin.</p>') + '<form class="yt-own" id="yt-own"><label class="lbl" for="yt-own-i">Kendi videon ya da oynatma listen varsa bağlantısını yapıştır</label><div class="row"><input class="input" id="yt-own-i" inputmode="url" autocomplete="off" placeholder="https://youtu.be/…"><button class="btn primary">Kaydet</button></div><p class="err" id="yt-own-e" hidden></p></form>' + '<div class="row"><a class="btn" href="'.concat(YT.searchUrl(t), '" target="_blank" rel="noopener">').concat(YT_IC, 'YouTube\'da ara</a><button class="btn" data-act="yt-teach">Hocalarını seç</button></div>');
    el.querySelectorAll("a.ytl").forEach((a) => a.addEventListener("click", () => {
      const v = list.find((x) => x.id === a.dataset.id);
      if (!v) return;
      ytSeriSec(t, v);
      setTimeout(() => {
        closeSheet();
        render();
      }, 300);
    }));
    el.querySelectorAll("[data-km]").forEach((b) => b.addEventListener("click", () => kmpEkle(b.dataset.km, t)));
    $("#yt-own", el).addEventListener("submit", (ev) => __async(this, null, function* () {
      ev.preventDefault();
      const ls = KMP.linkId($("#yt-own-i", el).value), er = $("#yt-own-e", el), m = YT.link({ text: $("#yt-own-i", el).value.trim() }), b = ev.target.querySelector("button");
      if (ls) {
        closeSheet();
        kmpEkle(ls, t);
        return;
      }
      const de = (s) => {
        er.hidden = false;
        er.textContent = s;
        b.disabled = false;
      };
      if (!m) return de("Bu bir YouTube video bağlantısına benzemiyor. Videoda Paylaş, Bağlantıyı kopyala de ve buraya yapıştır.");
      b.disabled = true;
      let j = {};
      try {
        const r = yield fetch(apiUrl("/api/yt?v=" + m.id));
        if (r.status === 404) return de("Bu video bulunamadı. Bağlantıyı kontrol et.");
        if (r.ok) j = yield r.json();
      } catch (x) {
      }
      ytPick(t, { id: m.id, title: j.title || "Kendi eklediğim video", ch: j.ch || "", len: "" });
      closeSheet();
      render();
      toast("Video göreve eklendi");
    }));
  };
  YT.list(t).then(paint, () => paint([]));
}
function teachersHTML(subjects) {
  return '<div class="yt-teach">'.concat(subjects.map((s) => {
    const mine = YT.teachers(s), sug = YT.suggestions(s);
    return '<div class="yt-row" style="--c:'.concat(subjColor(s), '"><p class="yt-s">').concat(esc(s), '</p>\n      <div class="chips-row wrap">').concat(mine.map((n) => '<span class="fchip on">'.concat(esc(n), '<button class="x" data-act="yt-t-rm" data-s="').concat(esc(s), '" data-n="').concat(esc(n), '" aria-label="').concat(esc(n), ' hocasını çıkar">×</button></span>')).join(""), "\n      ").concat(mine.length < 3 ? sug.map((n) => '<button class="fchip" data-act="yt-t-add" data-s="'.concat(esc(s), '" data-n="').concat(esc(n), '">+ ').concat(esc(n), "</button>")).join("") + '<button class="fchip ghost" data-act="yt-t-new" data-s="'.concat(esc(s), '">+ Başka kanal</button>') : "", "</div></div>");
  }).join(""), "</div>");
}
function ytDiscover(subjects) {
  return __async(this, null, function* () {
    const need = subjects.filter((s) => !Object.keys(YT.chans()[s] || {}).length && !(YT_SEED[s] || []).length);
    for (const s of need.slice(0, 4)) {
      try {
        const r = yield fetch(apiUrl("/api/yt?q=" + encodeURIComponent("TYT AYT " + s) + "&s=" + encodeURIComponent(s)));
        if (r.ok) {
          const j = yield r.json();
          YT.learn(s, j.videos || []);
        }
      } catch (e) {
      }
    }
    if (need.length) DB.save();
    return need.length > 0;
  });
}
function teachersSheet() {
  const subs = ui.plan && ui.plan.subjects && ui.plan.subjects.length ? ui.plan.subjects : TRACKS[DB.d.profile.track].subjects;
  const box = openSheet("YouTube hocaların", '<p class="hint">Programına konu videosu eklenirken bu kanalların videoları önce gelir. Her ders için en fazla 3 kanal seçebilirsin.</p><div id="yt-tb">'.concat(teachersHTML(subs), "</div>"));
  ytDiscover(subs).then((ch) => {
    if (ch && sheetEl) {
      const b = $("#yt-tb");
      if (b) b.innerHTML = teachersHTML(subs);
    }
  });
  return box;
}
const ytRepaint = () => {
  const b = $("#yt-tb");
  if (b) {
    const subs = ui.plan && ui.plan.subjects && ui.plan.subjects.length ? ui.plan.subjects : TRACKS[DB.d.profile.track].subjects;
    b.innerHTML = teachersHTML(subs);
  } else render();
};
Object.assign(ACT, {
  "yt-iz": (el) => {
    const [wk, id] = el.dataset.k.split("|"), t = DB.task(wk, id);
    if (!t) return;
    const on = el.getAttribute("aria-checked") !== "true";
    YT.izle(t, el.dataset.v, on);
    render();
    const s = YT.seri(t);
    if (on && !t.done && s && s.vs.every((v) => v.ok)) toast("Bu görevin videoları bitti", { label: "Görevi bitir", fn: () => {
      taskDone(wk, id, true);
      DB.save();
      render();
    } });
  },
  "yt-ser": (el) => {
    ui.ser = ui.ser === el.dataset.id ? "" : el.dataset.id;
    render();
  },
  "yt-teach": () => teachersSheet(),
  "yt-t-add": (el) => {
    const s = el.dataset.s;
    YT.setTeachers(s, YT.teachers(s).concat([el.dataset.n]));
    ytRepaint();
  },
  "yt-t-rm": (el) => {
    const s = el.dataset.s;
    YT.setTeachers(s, YT.teachers(s).filter((n) => n !== el.dataset.n));
    ytRepaint();
  },
  "yt-t-new": (el) => {
    const s = el.dataset.s, row = el.closest(".chips-row");
    if (!row || row.querySelector("input")) return;
    el.insertAdjacentHTML("beforebegin", '<span class="yt-new"><input class="input sm" maxlength="40" placeholder="Kanal ya da hoca adı" aria-label="'.concat(esc(s), ' için kanal adı"><button class="btn sm primary">Ekle</button></span>'));
    const inp = row.querySelector(".yt-new input"), go = () => {
      const n = inp.value.trim();
      if (n) {
        YT.setTeachers(s, YT.teachers(s).concat([n]));
        ytRepaint();
      }
    };
    inp.focus();
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        go();
      }
    });
    row.querySelector(".yt-new .btn").addEventListener("click", go);
  },
  "yt-list": (el) => {
    const [wk, id] = el.dataset.k.split("|"), w = DB.week(wk), t = w && w.tasks.find((x) => x.id === id);
    if (t) ytListSheet(wk, t);
  }
});
