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
const DNM_SIRA = ["Türkçe", "Sosyal Bilimler", "Edebiyat ve Sosyal 1", "Sosyal 2", "Matematik", "Fen Bilimleri", "İngilizce"];
const DNM_DK = { "AYT-SAY": { Matematik: ["Matematik", 85], "Fen Bilimleri": ["Fen", 85] }, "AYT-EA": { "Edebiyat ve Sosyal 1": ["Edebiyat ve Sosyal-1", 80], Matematik: ["Matematik", 90] }, "AYT-SOZ": { "Edebiyat ve Sosyal 1": ["Edebiyat ve Sosyal-1", 80], "Sosyal 2": ["Sosyal-2", 90] } };
const DNM_BRANS = { Matematik: [40, 60], Geometri: [20, 35], "Türkçe": [40, 45], Fizik: [14, 25], Kimya: [13, 20], Biyoloji: [13, 15], Edebiyat: [24, 25], Tarih: [10, 10], "Coğrafya": [10, 10], Felsefe: [12, 12], "Din Kültürü": [6, 6], "İngilizce": [80, 120] };
const DNM_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="8.6" cy="8" r="1.3"/><circle cx="12" cy="8" r="1.3" style="fill:currentColor"/><circle cx="15.4" cy="8" r="1.3"/><circle cx="8.6" cy="12" r="1.3" style="fill:currentColor"/><circle cx="12" cy="12" r="1.3"/><circle cx="15.4" cy="12" r="1.3"/><circle cx="8.6" cy="16" r="1.3"/><circle cx="12" cy="16" r="1.3"/><circle cx="15.4" cy="16" r="1.3" style="fill:currentColor"/></svg>';
const DNM = {
  op: null,
  ix: {},
  no: 0,
  l() {
    return Array.isArray(DB.d.dnm) ? DB.d.dnm : DB.d.dnm = [];
  },
  al(id) {
    return this.l().find((x) => x.id === id) || null;
  },
  /* testler kitapçıktaki sırayla: { ad, n, alt: [[ders, soru]], no(q): basılı soru numarası } */
  testler(x) {
    if (x.g) return x.g.map(([ad, n, s]) => ({ ad, n, alt: [[s || ad, n]], no: (q) => q + 1 }));
    const G = EXAM_GRUP[x.set] || {};
    return exSatir(x.set, () => true).sort((a, b) => DNM_SIRA.indexOf(a[0]) - DNM_SIRA.indexOf(b[0])).map(([ad, n]) => {
      const alt = EXAM_DEF[x.set].filter(([s]) => s === ad || (G[ad] || []).includes(s)), son = alt[alt.length - 1], ek = x.din && son[0] === "Din Kültürü" ? son[1] : 0;
      return { ad, n, alt, no: (q) => q + 1 + (ek && q >= n - ek ? ek : 0) };
    });
  },
  yer(x, i) {
    let o = 0;
    const G = this.testler(x);
    for (let j = 0; j < G.length; o += G[j].n, j++) if (i < o + G[j].n) {
      const q = i - o;
      let k = q;
      for (const [s, n] of G[j].alt) {
        if (k < n) return { j, q, no: G[j].no(q), ad: G[j].ad, ders: s, s: s.replace(/-2$/, "") };
        k -= n;
      }
    }
    return null;
  },
  /* sayacın bölümleri [ad, soru, önerilen dk]: YDT'de soru aralıkları, ötekilerde testler */
  bol(x) {
    if (x.g) {
      const h = (g) => g[1] * (DNM_BRANS[g[2] || g[0]] || [2, 3])[1] / (DNM_BRANS[g[2] || g[0]] || [2, 3])[0], t2 = x.g.reduce((a, g) => a + h(g), 0);
      return x.g.map((g) => [g[0], g[1], x.dk ? Math.max(1, Math.round(x.dk * h(g) / t2)) : 0]);
    }
    const t = kindOf(x.set);
    return t === "TYT" || t === "YDT" ? EX_PLAN[t].b() : this.testler(x).map((g) => {
      const d = DNM_DK[x.set][g.ad] || [g.ad, 85];
      return [d[0], g.n, d[1]];
    });
  },
  bolum(x, i) {
    let o = 0;
    const b = this.bol(x);
    for (let j = 0; j < b.length; j++) {
      o += b[j][1];
      if (i < o) return j;
    }
    return b.length - 1;
  },
  dk(x) {
    return x.dk || (x.g ? 0 : EX_PLAN[kindOf(x.set)].dk);
  },
  kok(x) {
    return x.g ? x.g.length > 1 ? "Karma" : x.g[0][0] : kindOf(x.set);
  },
  tur(x) {
    return x.g ? x.g.length > 1 ? "Karma deneme" : x.g[0][0] : SET_NAME[x.set];
  },
  ad(x) {
    return x.ad || (x.g && x.g.length > 1 ? "Karma deneme" : this.tur(x) + " denemesi");
  },
  yeni(o) {
    const x = Object.assign({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ad: "", set: "TYT", at: Date.now(), by: {}, sn: {}, pg: {}, dg: {}, kt: {} }, o);
    x.c = ".".repeat(this.testler(x).reduce((a, g) => a + g.n, 0));
    x.k = "";
    const l = [x].concat(this.l());
    l.filter((y) => y.bit).slice(12).forEach((y) => {
      ["sn", "pg", "dg", "by"].forEach((a) => {
        y[a] = {};
      });
    });
    DB.d.dnm = l.filter((y, i) => i < 40 || !y.bit).slice(0, 60);
    DB.save(true);
    return x;
  },
  sayac(x) {
    return EX().dnm === x.id && exOn();
  },
  /* işaret: aynı harfe ikinci dokunuş siler */
  yaz(x, i, h) {
    const e = x.c[i];
    if (h === e) h = ".";
    x.c = x.c.slice(0, i) + h + x.c.slice(i + 1);
    if (e !== "." && h !== e && !x.dg[i]) x.dg[i] = e;
    if (x.dg[i] && x.dg[i] === h) delete x.dg[i];
    this.an(x, i);
    if (x.sd) sdIsaret(x, i);
    DB.save();
    return h;
  },
  bayrak(x, i) {
    if (x.by[i]) delete x.by[i];
    else x.by[i] = 1;
    this.an(x, i);
    DB.save();
    return !!x.by[i];
  },
  /* bir soruya dokunuldu: aradaki süre o sorunun, sayaç da o sorunun bölümünde */
  an(x, i) {
    if (this.sayac(x) && EX().running) {
      const t = exUsed(), d = t - (x.gt > (x.st || 0) && t - x.gt >= 45 ? x.gt : x.st || 0);
      if (d > 0) x.sn[i] = Math.round((x.sn[i] || 0) + Math.min(900, d));
      x.st = t;
      exGec(this.bolum(x, i));
    }
    if (x.pdf && PK.id === x.pdf && PENS.pdf) x.pg[i] = PENS.pdf.sayfa;
  },
  /* sonuç: soru soru 'd' doğru, 'y' yanlış, 'b' boş, 'i' iptal, 'e' anahtarda yok */
  hesap(x) {
    const r = { d: 0, y: 0, b: 0, i: 0, e: 0, sn: 0, ders: [], test: [], s: [] };
    let o = 0;
    this.testler(x).forEach((g, j) => {
      const t = { ad: g.ad, n: g.n, o, d: 0, y: 0, b: 0, i: 0, e: 0, sn: 0 };
      let q = 0;
      g.alt.forEach(([ad, n]) => {
        const a = { ad, n, j, d: 0, y: 0, b: 0, i: 0, e: 0, sn: 0 };
        for (let k = 0; k < n; k++, q++) {
          const i = o + q, c = x.c[i] || ".", w = (x.k || "")[i] || ".", v = w === "*" ? "i" : w === "." ? "e" : c === "." ? "b" : c === w ? "d" : "y", sn = +x.sn[i] || 0;
          r.s.push(v);
          [a, t, r].forEach((z) => {
            z[v]++;
            z.sn += sn;
          });
        }
        r.ders.push(a);
      });
      r.test.push(t);
      o += g.n;
    });
    [r].concat(r.ders, r.test).forEach((z) => {
      z.net = netOf(z.d, z.y);
    });
    return r;
  },
  /* sonucu denemelere, soru sayısına, soru başına süreye ve (anahtarda konular yazıyorsa) konu haritasına işler; anahtar düzeltilince farkı işlenir */
  kaydet(x) {
    const H = this.hesap(x), gun = dayKey(new Date(x.bit || Date.now())), coz = H.d + H.y, es = x.is || {};
    bump(gun, "test", coz - (es.n || 0));
    const is = { n: coz };
    if (!es.q && H.sn > 60) {
      const Q = DB.d.qt = DB.d.qt || {};
      H.ders.forEach((a) => {
        const n = a.d + a.y;
        if (n && a.sn) {
          const k = a.ad.replace(/-2$/, "") + "|", y = Q[k] = Q[k] || [0, 0];
          y[0] += n;
          y[1] += a.sn;
        }
      });
    }
    is.q = es.q || (H.sn > 60 ? 1 : 0);
    const T = ts().t, ekle = (m, s) => Object.keys(m || {}).forEach((k) => {
      const a = T[k] || [0, 0], n = Math.max(0, a[0] + s * m[k][0]), d = Math.max(0, Math.min(n, a[1] + s * m[k][1]));
      if (n) T[k] = [n, d];
      else delete T[k];
    });
    ekle(es.t, -1);
    if (x.ktam) {
      const m = {};
      H.s.forEach((v, i) => {
        const k = x.kt[i];
        if (k && (v === "d" || v === "y")) {
          const a = m[k] = m[k] || [0, 0];
          a[0]++;
          if (v === "d") a[1]++;
        }
      });
      ekle(m, 1);
      is.t = m;
    }
    x.is = is;
    if (!x.g && H.d + H.y + H.b) {
      const e = (DB.d.exams || []).find((y2) => y2.id === x.ex), y = e || { id: newId(), at: Date.now() }, nets = {};
      H.ders.forEach((a) => {
        if (a.d + a.y + a.b) nets[a.ad] = { d: a.d, y: a.y, n: Math.round(a.net * 100) / 100 };
      });
      if (y.yn) Object.keys(y.yn).forEach((s) => {
        if (!nets[s] || y.yn[s].reduce((a, b) => a + b, 0) > nets[s].y) delete y.yn[s];
      });
      Object.assign(y, { set: x.set, on: gun, name: this.ad(x).slice(0, 80), nets, total: Math.round(H.net * 100) / 100, dnm: x.id });
      x.ex = y.id;
      DB.d.exams = (DB.d.exams || []).filter((z) => z.id !== y.id).concat([y]);
      exPush(y);
    }
    DB.save(true);
    return H;
  }
};
function optKur(el, G, o) {
  const bas = [];
  let top = 0;
  G.forEach((g) => {
    bas.push(top);
    top += g.n;
  });
  const S = { j: Math.min(o.j || 0, G.length - 1), i: 0 };
  S.i = bas[S.j];
  el.innerHTML = '<div class="op'.concat(o.kilit ? " kilit" : "", '"><div class="op-ust" role="tablist" aria-label="Testler"').concat(G.length < 2 ? " hidden" : "", '></div><div class="op-l" tabindex="-1"></div><div class="op-alt"><button class="link sm" data-op="bos"></button><button class="link sm" data-op="don"></button>').concat(o.alt || "", "</div></div>");
  const L = $(".op-l", el), test = (i) => {
    let j = 0;
    while (j + 1 < G.length && bas[j + 1] <= i) j++;
    return j;
  };
  const ust = () => {
    const c = o.c();
    $(".op-ust", el).innerHTML = G.map((g, j) => {
      let n = 0;
      for (let q = 0; q < g.n; q++) if (c[bas[j] + q] !== ".") n++;
      return '<button class="op-t'.concat(j === S.j ? " on" : "", '" role="tab" aria-selected="').concat(j === S.j, '" data-j="').concat(j, '">').concat(esc(g.ad), "<b>").concat(n, "/").concat(g.n, "</b></button>");
    }).join("");
    let b = 0, d = 0;
    for (let i = 0; i < top; i++) {
      if (c[i] === ".") b++;
      if (o.bay(i)) d++;
    }
    const x = $('[data-op="bos"]', el), y = $('[data-op="don"]', el);
    x.textContent = b ? b + " boş" : "Boş yok";
    x.disabled = !b;
    y.textContent = d + " dönülecek";
    y.hidden = !d;
  };
  const sat = (i) => {
    const j = test(i), q = i - bas[j], c = o.c()[i], no = G[j].no(q), by = o.bay(i);
    return '<div class="op-r'.concat(i === S.i ? " su" : "").concat(c === "." ? "" : " dolu", '" data-i="').concat(i, '" role="radiogroup" aria-label="').concat(no, '. soru">').concat(o.git ? '<button class="op-n" data-op="git" aria-label="'.concat(no, ". soruyu PDF'te aç\">").concat(no, "</button>") : '<span class="op-n">'.concat(no, "</span>")).concat("ABCDE".split("").map((h) => '<button class="op-h'.concat(c === h ? " on" : "", '" data-h="').concat(h, '" role="radio" aria-checked="').concat(c === h, '"').concat(o.kilit ? " disabled" : "", ">").concat(h, "</button>")).join(""), '<button class="op-f').concat(by ? " on" : "", '" data-op="bayrak" aria-pressed="').concat(by, '" aria-label="').concat(no, '. soruya sonra bak" title="Sonra bak"').concat(o.kilit ? " disabled" : "", ">").concat(SI.flag, "</button></div>");
  };
  const ciz = () => {
    const g = G[S.j];
    let q = 0;
    L.innerHTML = g.alt.map(([ad, n]) => {
      const r = Array.from({ length: n }, (_, k) => sat(bas[S.j] + q + k)).join("");
      q += n;
      return "".concat(g.alt.length > 1 ? '<p class="op-d">'.concat(esc(ad.replace(/-2$/, "")), "</p>") : "", '<div class="op-k">').concat(r, "</div>");
    }).join("");
    ust();
  };
  const tek = (i) => {
    const r = $('.op-r[data-i="'.concat(i, '"]'), L);
    if (r) r.outerHTML = sat(i);
  };
  const git = (i, od) => {
    i = Math.max(0, Math.min(top - 1, i));
    const e = S.i, j = test(i);
    S.i = i;
    if (j !== S.j) {
      S.j = j;
      ciz();
      if (o.test) o.test(j);
    } else {
      tek(e);
      tek(i);
    }
    const r = $('.op-r[data-i="'.concat(i, '"]'), L);
    if (!r) return;
    if (r.offsetTop < L.scrollTop + 40) L.scrollTop = Math.max(0, r.offsetTop - 60);
    else if (r.offsetTop + r.offsetHeight > L.scrollTop + L.clientHeight - 8) L.scrollTop = r.offsetTop + r.offsetHeight - L.clientHeight + Math.min(90, L.clientHeight * 0.3);
    if (od) L.focus({ preventScroll: true });
  };
  const bul = (f) => {
    for (let k = 1; k <= top; k++) {
      const i = (S.i + k) % top;
      if (f(i)) return i;
    }
    return -1;
  };
  const isaret = (i, h) => {
    if (o.kilit) return;
    const v = o.yaz(i, h);
    ust();
    if (v !== "." && i + 1 < bas[S.j] + G[S.j].n) git(i + 1);
    else {
      const e = S.i;
      S.i = i;
      tek(e);
      tek(i);
    }
  };
  el.onclick = (e) => {
    const t = e.target.closest("[data-j]"), b = e.target.closest("[data-op]"), h = e.target.closest("[data-h]"), r = e.target.closest(".op-r"), i = r ? Number(r.dataset.i) : -1;
    if (t) {
      const j = Number(t.dataset.j);
      if (j !== S.j) {
        S.j = j;
        const c = o.c();
        let q = 0;
        while (q < G[j].n - 1 && c[bas[j] + q] !== ".") q++;
        S.i = bas[j] + (q < G[j].n - 1 ? q : 0);
        ciz();
        L.scrollTop = 0;
        git(S.i);
        if (o.test) o.test(j);
      }
      L.focus({ preventScroll: true });
      return;
    }
    if (h && r) {
      isaret(i, h.dataset.h);
      L.focus({ preventScroll: true });
      return;
    }
    if (!b) return;
    const a = b.dataset.op;
    if (a === "bayrak" && !o.kilit) {
      o.bayrak(i);
      tek(i);
      ust();
    }
    if (a === "git") {
      git(i);
      o.git(i);
    }
    if (a === "bos" || a === "don") {
      const k = bul(a === "bos" ? (i2) => o.c()[i2] === "." : o.bay);
      if (k >= 0) git(k, true);
    }
  };
  el.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    const k = e.key.toLocaleUpperCase("tr"), h = /^[A-E]$/.test(k) ? k : /^[1-5]$/.test(k) ? "ABCDE"[k - 1] : "";
    let ok = true;
    if (h) isaret(S.i, h);
    else if (e.key === "ArrowDown") git(S.i + 1);
    else if (e.key === "ArrowUp") git(S.i - 1);
    else if ((e.key === "Backspace" || e.key === "Delete") && !o.kilit) {
      if (o.c()[S.i] !== ".") o.yaz(S.i, o.c()[S.i]);
      tek(S.i);
      ust();
    } else if (k === "S" && !o.kilit) {
      o.bayrak(S.i);
      tek(S.i);
      ust();
    } else ok = false;
    if (ok) e.preventDefault();
  };
  ciz();
  return { S, git, ciz, bolum: (j) => git(bas[Math.min(j, G.length - 1)]) };
}
CAL_T.optik = { ad: "Optik", ic: () => DNM_IC, kur: (el, c) => dnmPane(el, c), kapat: () => {
  DNM.op = null;
} };
function dnmPane(el, c) {
  const x = c.dnm && DNM.al(c.dnm);
  DNM.op = null;
  if (!x) {
    el.innerHTML = '<div class="op-yok">'.concat(DNM_IC, '<h3>Dijital optik</h3><p>Kâğıttan ya da PDF\'ten çözdüğün denemenin cevaplarını burada işaretle. Bitince anahtarı göster, netlerin ve analizin çıksın.</p><button class="btn primary" data-act="dnm-yeni">Formu hazırla</button></div>');
    return;
  }
  if (x.bit && x.sd && !x.k) {
    el.innerHTML = '<div class="op-yok">'.concat(DNM_IC, "<h3>").concat(esc(DNM.ad(x)), ' bitti</h3><p>Hocan sonuçları açınca netin ve analizin çıkar.</p><a class="btn primary" href="#/sdeneme/').concat(x.sd, '">Sınıf denemesinin sayfası</a></div>');
    return;
  }
  if (x.bit) {
    el.innerHTML = '<div class="op-yok">'.concat(DNM_IC, "<h3>").concat(esc(DNM.ad(x)), " bitti</h3><p>").concat(x.k ? "Sonucun ve analizin hazır." : "Cevap anahtarını gösterince netlerin çıkar.", '</p><a class="btn primary" href="#/deneme/').concat(x.id, '">').concat(x.k ? "Sonucu gör" : "Anahtarı göster", "</a></div>");
    return;
  }
  el.innerHTML = '<div class="dnm-p"><div id="dnm-bas"></div><div class="dnm-op"></div></div>';
  const G = DNM.testler(x), X = () => DNM.al(x.id) || x;
  DNM.op = optKur($(".dnm-op", el), G, { c: () => X().c, bay: (i) => !!X().by[i], yaz: (i, h) => {
    if (X().bit) return X().c[i];
    const v = DNM.yaz(X(), i, h);
    calHead();
    return v;
  }, bayrak: (i) => DNM.bayrak(X(), i), test: (j) => {
    if (DNM.sayac(x) && EX().running && EX().b.length === G.length) {
      exGec(j);
      X().gt = exUsed();
    }
  }, git: x.pdf ? (i) => dnmGit(X(), i) : null, j: DNM.sayac(x) && EX().b.length === G.length ? EX().i : 0, alt: "".concat(x.sl ? '<a class="link sm" href="'.concat(esc(x.sl), '" target="_blank" rel="noopener noreferrer">Kitapçık</a>') : "", '<button class="btn sm primary" data-act="dnm-bitir">').concat(x.sd ? "Teslim et" : "Denemeyi bitir", "</button>") });
  dnmBas();
  if (x.pdf) setTimeout(() => dnmYerler(x).catch(() => {
  }), 2500);
}
function dnmTazele() {
  const k = route.page === "calis" && calCur(), x = k && k.dnm && DNM.al(k.dnm), el = x && calEl("optik");
  if (!el) return;
  if (x.bit || !DNM.op) {
    if (!$(".op-yok", el) || !x.bit) CAL_T.optik.kur(el, k);
  } else DNM.op.ciz();
}
function dnmBas() {
  const el = $("#dnm-bas"), c = calCur(), x = c && c.dnm && DNM.al(c.dnm);
  if (!el || !x) return;
  const s = x.sureli && EX().dnm === x.id, h = x.sd ? SD.hata[x.id] ? '<div class="dnm-bb" role="status"><span>İnternet yok. İşaretlemeye devam et; hepsi cihazında duruyor, bağlanınca gider.</span></div>' : "" : !x.sureli || s && EX().running ? "" : '<div class="dnm-bb"><span>'.concat(s && exOn() ? "Süre durdu." : "Hazır olunca başlat, ".concat(DNM.dk(x), " dakika."), '</span><button class="btn sm primary" data-act="dnm-sure">').concat(s && exOn() ? "Devam et" : "Süreyi başlat", "</button></div>");
  if (el.dataset.h !== h) {
    el.dataset.h = h;
    el.innerHTML = h;
  }
}
function dnmHazir(c) {
  const x = DNM.al(c.dnm);
  if (!x || x.bit) return false;
  if (x.sd) {
    if (EX().dnm !== x.id || !EX().running) sdDurum(x.sd);
    ui.fmode = "ex";
    return true;
  }
  if (x.sureli && EX().dnm !== x.id && !exOn()) {
    DB.d.ex = dnmSayac(x);
    x.st = 0;
  }
  ui.fmode = x.sureli ? "ex" : sureNow() ? sureNow().m : "sw";
  return true;
}
const dnmSayac = (x) => exNew(DNM.kok(x), { dk: DNM.dk(x), b: DNM.bol(x), dnm: x.id });
function dnmAc(x) {
  const c = DB.d.cal.find((y) => y.dnm === x.id && !y.bit) || calNew({ ad: DNM.ad(x), s: x.g && x.g.length === 1 ? x.g[0][2] || x.g[0][0] : "", tur: "deneme", ex: x.g ? "" : kindOf(x.set), dnm: x.id, pdf: x.pdf || "", pg: 0, t: x.pdf ? ["pdf", "optik"] : ["optik", "defter"] });
  CAL.oto = !x.sureli;
  go("#/calis/" + c.id);
}
const dnmBolumGec = (j) => {
  if (DNM.op) DNM.op.bolum(j);
  exGec(Math.min(j, EX().b.length - 1));
  sureRepaint();
};
function dnmYerler(x) {
  return DNM.ix[x.pdf] = DNM.ix[x.pdf] || (() => __async(this, null, function* () {
    yield loadJS("js/anahtar.js");
    const r = PK.gecici && PK.gecici.id === x.pdf ? PK.gecici : yield Kasa.al("pdf", x.pdf);
    if (!r || r.u !== pkKim()) throw new Error("yok");
    const ortak = PK.id === x.pdf && PK.doc, doc = ortak || (yield pdfAc(r.blob));
    try {
      return yield ANH.sorular(doc, dnmAnhG(DNM.testler(x)), () => !DNM.al(x.id));
    } finally {
      if (!ortak) yield doc.destroy();
    }
  }))().catch((e) => {
    delete DNM.ix[x.pdf];
    throw e;
  });
}
const dnmYer = (x, i, Y) => {
  const y = DNM.yer(x, i);
  return Y && Y[y.j + "." + (y.no - 1)] || null;
};
function dnmGit(x, i) {
  return __async(this, null, function* () {
    let Y = null;
    try {
      Y = yield dnmYerler(x);
    } catch (e) {
    }
    const k = dnmYer(x, i, Y), p = k ? k.p - 1 : x.pg[i];
    if (p == null) {
      toast("Bu sorunun PDF'teki yerini bulamadım.");
      return;
    }
    if (!calEl("pdf")) calTool("pdf", true);
    if (PENS.pdf) PENS.pdf.git(p);
  });
}
function dnmYeni(o) {
  o = o || {};
  if (exOn() && !(o.cal && EX().dnm === o.cal.dnm)) {
    const s = DNM.al(EX().dnm || "");
    toast("Süren bir deneme sayacın var. Önce onu bitir.", { label: "Aç", fn: () => s ? dnmAc(s) : (ui.fmode = "ex", go("#/odak")) });
    return;
  }
  const dil = DB.d.profile.track === "DIL", S = { t: o.ex || (dil ? "YDT" : "TYT"), alan: defaultAyt(), pdf: o.pdf || "", pad: "", dersler: Object.keys(DNM_BRANS) }, dMi = () => S.t === "TYT" || S.t === "AYT" && S.alan === "AYT-SOZ";
  const box = openSheet("Yeni deneme", '<div class="seg small" role="tablist" aria-label="Sınav">'.concat([["TYT", "TYT"], ["AYT", "AYT"], ["YDT", "YDT"], ["ders", "Tek ders"]].map(([k, l]) => '<button class="seg-b" data-t="'.concat(k, '" role="tab">').concat(l, "</button>")).join(""), '</div>\n    <div id="dy-ayt"><label class="lbl" for="dy-alan">Alan</label><select id="dy-alan">').concat(["AYT-SAY", "AYT-EA", "AYT-SOZ"].map((k) => '<option value="'.concat(k, '"').concat(S.alan === k ? " selected" : "", ">").concat(SET_NAME[k], "</option>")).join(""), '</select></div>\n    <div id="dy-br"><label class="lbl" for="dy-ders">Ders</label><select id="dy-ders">').concat(S.dersler.map((s) => "<option".concat(s === (dil ? "İngilizce" : "Matematik") ? " selected" : "", ">").concat(s, "</option>")).join(""), '</select><div class="two"><div><label class="lbl" for="dy-n">Soru sayısı</label><input class="input" id="dy-n" type="number" inputmode="numeric" min="3" max="120"></div><div><label class="lbl" for="dy-dk">Süre (dakika)</label><input class="input" id="dy-dk" type="number" inputmode="numeric" min="1" max="300"></div></div></div>\n    <label class="lbl" for="dy-ad">Adı <span class="f-opt">isteğe bağlı</span></label><input class="input" id="dy-ad" maxlength="60" placeholder="Örnek: 3D TYT-2" autocomplete="off" value="').concat(esc(o.ad || ""), '">\n    <p class="lbl" id="dy-pl">Deneme PDF\'i <span class="f-opt">kâğıttan çözüyorsan boş bırak</span></p><div class="row dy-p"><label class="btn">').concat(I.up || "", '<span>PDF seç</span><input type="file" id="dy-f" accept="application/pdf,.pdf" class="sr"></label><span class="hint" id="dy-pa"></span></div><div class="chips" id="dy-es"></div>\n    <label class="switch-row"><input type="checkbox" id="dy-su" checked><span><strong>Süre tut</strong><span class="hint" id="dy-sh"></span></span></label>\n    <label class="switch-row" id="dy-dw"><input type="checkbox" id="dy-din"><span><strong>Din Kültürü\'nden muafım</strong><span class="hint">Onun yerine testin sonundaki ek Felsefe sorularını işaretlersin.</span></span></label>\n    <p class="err" id="dy-e" role="alert"></p><div class="row"><button class="btn primary" id="dy-go">Başla</button></div>'));
  const v = (k) => $("#dy-" + k, box), pad = () => {
    v("pa").textContent = S.pad;
    $$("#dy-es [data-p]", box).forEach((b) => b.classList.toggle("on", b.dataset.p === S.pdf));
  };
  const boya = (yeni) => {
    $$("[data-t]", box).forEach((b) => {
      const on = b.dataset.t === S.t;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on);
    });
    v("ayt").hidden = S.t !== "AYT";
    v("br").hidden = S.t !== "ders";
    v("dw").hidden = !dMi();
    if (S.t === "ders" && yeni) {
      const [n, dk] = DNM_BRANS[v("ders").value];
      v("n").value = n;
      v("dk").value = dk;
    }
    v("sh").textContent = "".concat(S.t === "ders" ? v("dk").value || 0 : EX_PLAN[S.t].dk, " dakikadan geriye sayar, hangi teste ne kadar harcadığını gösterir.");
  };
  box.addEventListener("click", (e) => {
    const t = e.target.closest("[data-t]"), p = e.target.closest("[data-p]");
    if (t) {
      S.t = t.dataset.t;
      boya(true);
    }
    if (p) {
      const ac = S.pdf !== p.dataset.p;
      S.pdf = ac ? p.dataset.p : "";
      S.pad = ac ? p.textContent : "";
      pad();
    }
  });
  v("alan").addEventListener("change", () => {
    S.alan = v("alan").value;
    boya();
  });
  v("ders").addEventListener("change", () => boya(true));
  v("dk").addEventListener("input", () => boya());
  v("f").addEventListener("change", (e) => __async(this, null, function* () {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const acik = () => document.contains(box);
    v("go").disabled = v("f").disabled = true;
    v("es").hidden = true;
    v("pa").textContent = "PDF kontrol ediliyor…";
    try {
      const r = yield pkKoy(f, acik);
      if (!r || !acik()) return;
      S.pdf = r.id;
      S.pad = r.ad;
      if (!v("ad").value) v("ad").value = r.ad.slice(0, 60);
    } finally {
      if (acik()) {
        v("go").disabled = v("f").disabled = false;
        v("es").hidden = false;
        pad();
      }
    }
  }));
  Kasa.hepsi("pdf").then((l) => {
    l = l.filter((r) => r.u === pkKim()).sort((a, b) => b.at - a.at).slice(0, 4);
    if (!document.contains(box) || !l.length) return;
    v("es").innerHTML = l.map((r) => '<button class="fchip" data-p="'.concat(esc(r.id), '">').concat(esc(r.ad.slice(0, 32)), "</button>")).join("");
    const s = l.find((r) => r.id === S.pdf);
    if (s) S.pad = s.ad;
    pad();
  }).catch(() => {
  });
  v("go").addEventListener("click", () => {
    const y = { ad: v("ad").value.trim(), pdf: S.pdf, sureli: v("su").checked ? 1 : 0 };
    if (S.t === "ders") {
      const n = Math.round(Number(v("n").value)), dk = Math.round(Number(v("dk").value)), s = v("ders").value;
      if (!(n >= 3 && n <= 120)) {
        v("e").textContent = "Soru sayısı 3 ile 120 arasında olmalı.";
        return;
      }
      if (y.sureli && !(dk >= 1 && dk <= 300)) {
        v("e").textContent = "Süreyi dakika olarak yaz.";
        return;
      }
      y.set = "";
      y.g = [[s, n, s]];
      y.dk = dk || 0;
    } else y.set = S.t === "AYT" ? S.alan : S.t;
    if (dMi() && v("din").checked) y.din = 1;
    const x = DNM.yeni(y);
    closeSheet();
    if (x.sureli) DB.d.ex = dnmSayac(x);
    if (o.cal) {
      const c = o.cal;
      Object.assign(c, { dnm: x.id, tur: "deneme", ex: x.g ? "" : kindOf(x.set), pdf: x.pdf || c.pdf || "", pg: 0, t: x.pdf ? ["pdf", "optik"] : Array.from(new Set(["optik"].concat(c.t))) });
      if (!c.ad) c.ad = DNM.ad(x);
      DB.save(true);
      if (CAL.id === c.id && $("#cal")) {
        $$("#cal-stage .cal-p").forEach((p) => {
          const k = CAL_T[p.dataset.p];
          if (/optik|pdf/.test(p.dataset.p)) {
            if (k.kapat) k.kapat();
            p.remove();
          }
        });
        dnmHazir(c);
        calLayout();
        return;
      }
      go("#/calis/" + c.id);
      return;
    }
    dnmAc(x);
  });
  boya(true);
  pad();
}
function dnmBitirSor(x) {
  const c = DB.d.cal.find((y) => y.dnm === x.id && !y.bit), t = c && calTask(c);
  let o = 0;
  const R = DNM.testler(x).map((g) => {
    let n = 0, b = 0;
    for (let q = 0; q < g.n; q++, o++) {
      if (x.c[o] !== ".") n++;
      if (x.by[o]) b++;
    }
    return [g.ad, n, g.n - n, b];
  }), bos = R.reduce((a, r) => a + r[2], 0), don = R.reduce((a, r) => a + r[3], 0);
  const box = openSheet(x.sd ? "Kâğıdını teslim et" : "Denemeyi bitir", "<p>".concat(bos ? "<strong>".concat(bos, " soru boş</strong>").concat(don ? ", ".concat(don, " soruya sonra bakacaktın") : "", ".") : "Bütün soruları işaretledin.").concat(DNM.sayac(x) ? " ".concat(dkYaz(Math.max(1, Math.floor(exLeft() / 60))), " süren var.") : "", '</p>\n    <table class="dnm-t"><thead><tr><th>Test</th><th>İşaretli</th><th>Boş</th></tr></thead><tbody>').concat(R.map((r) => '<tr><th scope="row">'.concat(esc(r[0]), "</th><td>").concat(r[1], "</td><td>").concat(r[2], "</td></tr>")).join(""), "</tbody></table>\n    ").concat(t && !t.done ? '<label class="cal-tm"><input type="checkbox" id="db-t" checked><span>Görev tamamlandı: '.concat(esc(t.label || sentence(t.text)), "</span></label>") : "", '\n    <div class="row"><button class="btn primary" id="db-go">').concat(x.sd ? "Teslim et" : "Bitir ve değerlendir", '</button><button class="btn" data-act="sheet-close">Devam et</button></div>').concat(x.sd ? '<p class="hint">Süre bitene kadar dönüp değiştirebilirsin.</p>' : ""));
  $("#db-go", box).addEventListener("click", () => {
    x = DNM.al(x.id) || x;
    const tm = $("#db-t", box) && $("#db-t", box).checked;
    closeSheet();
    if (EX().dnm === x.id && exOn()) exEnd(1);
    else {
      const m = swCommit();
      dnmBitti(x, { sn: 0, b: [], el: 1 });
      if (m) toast(m + " dakika kaydedildi.");
    }
    if (tm && c && c.tid) taskDone(...c.tid.split("|").concat(true));
  });
}
function dnmBitti(x, o) {
  x.bit = Date.now();
  x.sure = Math.round(o.sn || 0);
  x.bs = o.b || [];
  if (o.uzak && !x.sd) x.uz = 1;
  delete x.st;
  delete x.gt;
  const c = DB.d.cal.find((y) => y.dnm === x.id && !y.bit), m = DB.d.ex;
  if (c) c.bit = Date.now();
  if (m && m.dnm === x.id) DB.d.ex = null;
  if (x.sd) {
    sdBitti(x, o);
    return;
  }
  if (x.k) DNM.kaydet(x);
  DB.save(true);
  if (o.el || CAL.id && c && CAL.id === c.id || route.page === "deneme" && route.arg === x.id) {
    go("#/deneme/" + x.id);
    if (!o.el) toast("Süre doldu, işaretlerin kaydedildi.");
    return;
  }
  if (route.page === "bugun") render();
  openSheet("Süre doldu", '<div class="m-head">'.concat(mascotSVG("happy", 56), "<p><strong>").concat(esc(DNM.ad(x)), '</strong> bitti, işaretlerin kaydedildi.</p></div><div class="row"><a class="btn primary" href="#/deneme/').concat(x.id, '">Değerlendir</a><button class="btn" data-act="sheet-close">Sonra</button></div>').concat(o.uzak ? '<p class="hint">Süre, uygulama kapalıyken doldu. <button class="link sm" data-act="dnm-geri" data-id="'.concat(x.id, '">Denemeyi bitirmemiştim, süresiz devam edeyim</button></p>') : ""));
}
const dnmDers = (ad, s) => '<th scope="row"><span class="dnm-dr"><span class="dot" style="--c:'.concat(subjColor(s || ad.replace(/-2$/, "")), '"></span><span>').concat(esc(ad), "</span></span></th>");
const dnmTh = (u, k) => '<th><span class="dnm-uz">'.concat(u, '</span><span class="dnm-ks" aria-hidden="true">').concat(k, "</span></th>");
const dnmAnhG = (G) => G.map((g) => ({ ad: g.ad, n: g.no(g.n - 1), alt: g.alt.map((a, i) => [a[0], a[1] + (i === g.alt.length - 1 ? g.no(g.n - 1) - g.n : 0)]) }));
function dnmAnahtar(K) {
  const el = window.matchMedia && matchMedia("(pointer: coarse)").matches, box = openSheet("Cevap anahtarı", '<p>Anahtarı nereden alayım? Okuduktan sonra birlikte kontrol ederiz.</p><div class="opts">\n    '.concat(K.pdf ? '<button class="opt" data-a="pdf"><span><strong>Deneme PDF\'inden oku</strong><span>Anahtarın olduğu sayfayı kendim bulurum</span></span></button>' : "", "\n    ").concat(el ? '<label class="opt"><input type="file" accept="image/*" capture="environment" class="sr" data-ak><span><strong>Fotoğraf çek</strong><span>Anahtarın tam üstünden, aydınlıkta</span></span></label>' : "", '\n    <label class="opt"><input type="file" accept="image/*,application/pdf" class="sr" data-ak><span><strong>Fotoğraf ya da PDF seç</strong><span>').concat(el ? "Galeriden ya da dosyalardan" : "Ekran görüntüsünü Ctrl+V ile de yapıştırabilirsin", "</span></span></label>\n    ").concat(aktBtn("[data-ak]", "opt"), '\n    <button class="opt" data-a="yaz"><span><strong>Yazı olarak yapıştır</strong><span>"1-A 2-C…" ya da yalnız harfler: ACBDE…</span></span></button>\n    <button class="opt" data-a="elle"><span><strong>Elle gir</strong><span>Harflere sırayla dokunursun</span></span></button></div><p class="hint">').concat(K.not || "Okuma bu cihazda yapılır, anahtarın hiçbir yere gönderilmez.", "</p>"));
  DNM.K = K;
  box.addEventListener("change", (e) => {
    if (e.target.matches("[data-ak]") && e.target.files[0]) dnmAnhOku(K, e.target.files[0]);
  });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (!b) return;
    const a = b.dataset.a;
    if (a === "pdf") dnmAnhOku(K, "pdf");
    if (a === "elle") dnmAnhBak(K, []);
    if (a === "yaz") dnmAnhYaz(K);
  });
  return box;
}
document.addEventListener("paste", (e) => {
  if (!sheetEl || !$("[data-ak]", sheetEl) || !DNM.K) return;
  const f = [...(e.clipboardData || {}).files || []].find((x) => /^image\/|pdf$/.test(x.type)), t = !f && (e.clipboardData || window.clipboardData).getData("text");
  if (f) {
    e.preventDefault();
    dnmAnhOku(DNM.K, f);
  } else if (t && t.trim().length > 5) {
    e.preventDefault();
    dnmAnhYaz(DNM.K, t);
  }
});
function dnmAnhYaz(K, t) {
  const box = openSheet("Anahtarı yapıştır", '<label class="lbl" for="ay-t">Cevap anahtarı</label><textarea class="input" id="ay-t" rows="8" spellcheck="false" autocapitalize="characters" placeholder="TÜRKÇE&#10;1-A 2-C 3-B…" autofocus>'.concat(esc(t || ""), '</textarea><p class="err" id="ay-e" role="alert"></p><div class="row"><button class="btn primary" id="ay-go">Oku</button></div>'));
  $("#ay-go", box).addEventListener("click", (e) => __async(this, null, function* () {
    const s = $("#ay-t", box).value, b = e.target, top = K.G.reduce((a, g) => a + g.n, 0), h = s.replace(/[\s,;.|-]+/g, "").toLocaleUpperCase("tr");
    if (/^[A-E*XİI]+$/.test(h) && !/\d/.test(s) && h.length >= 3) {
      dnmAnhBak(K, [{ a: h.replace(/[^A-E]/g, "*").slice(0, top).padEnd(top, "."), g: Array(top).fill(1), hazir: 1 }]);
      return;
    }
    b.disabled = true;
    try {
      yield Promise.all([loadJS("js/belge.js"), loadJS("js/anahtar.js")]);
      const R = ANH.metin(s, dnmAnhG(K.G), K.set, { hepsi: K.hepsi, c: K.c });
      if (R.length) dnmAnhBak(K, R);
      else {
        b.disabled = false;
        $("#ay-e", box).textContent = 'Soru numaralarıyla harfleri eşleyemedim. "1-A 2-C" biçiminde ya da yalnız harfleri sırayla yaz.';
      }
    } catch (x) {
      b.disabled = false;
      $("#ay-e", box).textContent = "Okuyucu yüklenemedi. İnternetini kontrol edip tekrar dene.";
    }
  }));
}
function dnmAnhOku(K, src) {
  return __async(this, null, function* () {
    const no = ++DNM.no, box = openSheet("Anahtar okunuyor", '<div class="bg-is" role="status">'.concat(mascotSVG("think", 84), '<p id="ak-m"><strong>Anahtara bakıyorum…</strong></p></div><div class="row"><button class="btn" data-act="sheet-close">Vazgeç</button></div>')), iptal = () => no !== DNM.no || !document.contains(box), durum = (t) => {
      const e = $("#ak-m", box);
      if (e) e.innerHTML = "<strong>".concat(esc(t), "</strong>");
    };
    yield new Promise((r) => setTimeout(r, 60));
    let R = null;
    try {
      yield Promise.all([loadJS("js/belge.js"), loadJS("js/anahtar.js")]);
      const g = dnmAnhG(K.G), o = { iptal, durum, hepsi: K.hepsi, c: K.c };
      BG.ilerle = (m) => {
        if (m.status === "recognizing text") durum("Harfleri okuyorum… %".concat(Math.round((m.progress || 0) * 100)));
      };
      if (src === "pdf") {
        const r = PK.gecici && PK.gecici.id === K.pdf ? PK.gecici : yield Kasa.al("pdf", K.pdf);
        if (!r) throw new Error("kasa");
        R = yield ANH.pdf(r.blob, g, K.set, o);
      } else if (src.getContext) {
        DNM.cv = src;
        R = yield ANH.tuval(src, g, K.set, o);
      } else if (/pdf$/i.test(src.type) || /\.pdf$/i.test(src.name || "")) {
        DNM.cv = null;
        R = yield ANH.pdf(src, g, K.set, o);
      } else {
        DNM.cv = yield bgResim(src);
        R = yield ANH.tuval(DNM.cv, g, K.set, o);
      }
    } catch (e) {
      if (iptal()) return;
      const m = String(e && e.name + " " + e.message);
      bgKapatVarsa();
      openSheet("Okuyamadım", "<p>".concat(/kasa/.test(m) ? "Bu PDF bu cihazda yok. Anahtarın fotoğrafını çekebilir ya da elle girebilirsin." : /eski/.test(m) ? "Tarayıcın bunu okumak için eski kalmış. Anahtarı elle girebilirsin." : /resim/.test(m) ? "Bu fotoğraf açılamadı. Başka bir fotoğraf dene." : "Okuyucu yüklenemedi ya da dosya açılamadı. İnternetini kontrol edip tekrar dene.", '</p><div class="row"><button class="btn primary" data-act="dnm-anh">Tekrar dene</button></div>'));
      return;
    }
    if (iptal()) return;
    bgKapatVarsa();
    if (R && R.length) {
      if (R.ham) R.cv = R.ham;
      dnmAnhBak(K, R);
      return;
    }
    const cv = src !== "pdf" && DNM.cv;
    const b2 = openSheet("Anahtarı bulamadım", "<p>".concat(cv ? "Yalnız cevap anahtarının olduğu yeri çevrele, orayı büyütüp okuyayım." : "Bu PDF'te soru numaralarıyla harfleri yan yana göremedim. Anahtar ayrı bir dosyada ya da kitapçığın arkasında olabilir.", "</p>").concat(cv ? '<div class="bg-sec" id="ak-sec"><img alt="Yüklediğin fotoğraf" draggable="false"><i hidden></i></div>' : "", '<div class="row">').concat(cv ? '<button class="btn primary" id="ak-kes" disabled>Burayı oku</button>' : "", '<button class="btn').concat(cv ? "" : " primary", '" data-act="dnm-anh">').concat(cv ? "Başka fotoğraf" : "Başka yoldan göster", '</button><button class="btn" id="ak-elle">Elle gir</button></div>'));
    $("#ak-elle", b2).addEventListener("click", () => dnmAnhBak(K, []));
    if (cv) dnmKirp($("#ak-sec", b2), cv, $("#ak-kes", b2), (c) => dnmAnhOku(K, c));
  });
}
const bgKapatVarsa = () => {
  if (typeof bgKapat === "function") bgKapat();
};
function dnmKirp(al, cv, dug, ok) {
  const im = $("img", al), k = $("i", al);
  im.src = bgOlcek(cv, cv.width, cv.height, Math.min(1400, Math.max(cv.width, cv.height))).toDataURL("image/jpeg", 0.8);
  let b = null, q = null;
  const yer = (e) => {
    const r = im.getBoundingClientRect();
    return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)];
  };
  al.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    b = yer(e);
    try {
      al.setPointerCapture(e.pointerId);
    } catch (x) {
    }
  });
  al.addEventListener("pointermove", (e) => {
    if (!b) return;
    const p = yer(e);
    q = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.abs(b[0] - p[0]), Math.abs(b[1] - p[1])];
    k.hidden = false;
    k.style.cssText = "left:".concat(q[0] * 100, "%;top:").concat(q[1] * 100, "%;width:").concat(q[2] * 100, "%;height:").concat(q[3] * 100, "%");
    dug.disabled = !(q[2] > 0.05 && q[3] > 0.02);
  });
  ["pointerup", "pointercancel"].forEach((t) => al.addEventListener(t, () => {
    b = null;
  }));
  dug.addEventListener("click", () => {
    if (!q) return;
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(q[2] * cv.width));
    c.height = Math.max(1, Math.round(q[3] * cv.height));
    c.getContext("2d").drawImage(cv, q[0] * cv.width, q[1] * cv.height, c.width, c.height, 0, 0, c.width, c.height);
    ok(c);
  });
}
function dnmAnhBak(K, R) {
  const G = K.G, bas = [];
  let top = 0;
  G.forEach((g) => {
    bas.push(top);
    top += g.n;
  });
  const A = dnmAnhG(G), kay = [];
  let o = 0;
  A.forEach((a) => {
    kay.push(o);
    o += a.n;
  });
  const cev = (r) => {
    const k = [], g = [], ku = {}, kt = {};
    G.forEach((t, j) => {
      for (let q = 0; q < t.n; q++) {
        const i = bas[j] + q, s2 = r.hazir ? i : kay[j] + t.no(q) - 1;
        k[i] = r.a[s2] || ".";
        g[i] = r.g[s2] || 0;
        if (r.ku && r.ku[s2]) ku[i] = r.ku[s2];
        if (r.kt && r.kt[s2]) kt[i] = r.kt[s2];
      }
    });
    let or = 0, es = 0;
    for (let i = 0; i < top; i++) if (K.c && K.c[i] !== "." && k[i] !== ".") {
      or++;
      if (K.c[i] === k[i]) es++;
    }
    return { k, g, ku, kt, ad: r.ad, tut: or > 4 ? es / or : 0 };
  };
  const L = R.map(cev), elle = !L.length;
  if (elle) L.push({ k: K.k ? K.k.split("") : Array(top).fill("."), g: Array(top).fill(1), ku: {}, kt: {} });
  let s = 0;
  L.forEach((x, i) => {
    if (x.tut > L[s].tut + 0.12) s = i;
  });
  let X = L[s], sel = -1, yaz = elle && !K.k;
  const az = (i) => X.k[i] === "." || X.g[i] < 0.35;
  const box = openSheet(elle ? K.k ? "Anahtarı düzelt" : "Anahtarı gir" : "Anahtarı kontrol et", "".concat(L.length > 1 ? '<label class="lbl" for="ak-s">'.concat(K.hepsi ? "Hangi test?" : "Hangi kitapçık?", '</label><select id="ak-s">').concat(L.map((x, i) => '<option value="'.concat(i, '"').concat(i === s ? " selected" : "", ">").concat(esc(x.ad || "ABCDEFGH"[i] + " kitapçığı")).concat(x.tut ? ", cevaplarının %".concat(Math.round(x.tut * 100), "'i tutuyor") : "", "</option>")).join(""), "</select>") : "", '<p id="ak-d"></p><div class="ak-r" id="ak-r" hidden><canvas></canvas></div><div class="ak-l" id="ak-l" tabindex="-1"></div>\n    <div class="ak-b"><div class="ak-h" role="group" aria-label="Doğru cevap">').concat("ABCDE".split("").map((h) => '<button data-h="'.concat(h, '">').concat(h, "</button>")).join(""), '<button data-h="*" class="dar">İptal</button><button data-h="." class="dar">Boş</button></div><div class="row"><button class="btn primary" id="ak-go">').concat(K.dug || "Değerlendir", '</button><button class="btn" data-act="dnm-anh">Baştan</button></div><p class="err" id="ak-e" role="alert"></p></div>'));
  DNM.K = K;
  const liste = $("#ak-l", box), hucre = (i) => {
    let j = 0;
    while (j + 1 < G.length && bas[j + 1] <= i) j++;
    const no = G[j].no(i - bas[j]), h = X.k[i];
    return '<button class="ak-c'.concat(h === "." && elle ? " yok" : az(i) ? " az" : "").concat(i === sel ? " on" : "", '" data-i="').concat(i, '" aria-label="').concat(esc(G[j].ad), " ").concat(no, ". soru, ").concat(h === "." ? "okunamadı" : h === "*" ? "iptal" : h, '"><span>').concat(no, "</span><b>").concat(h === "." ? "?" : h === "*" ? "İpt" : h, "</b></button>");
  };
  const durum = () => {
    const n = X.k.filter((h) => h !== ".").length, b = X.k.filter((h, i) => h !== "." && az(i)).length;
    $("#ak-d", box).innerHTML = elle && K.k ? "Düzelteceğin soruya dokun, sonra doğru harfi seç." : elle && n < top ? "<strong>".concat(n, "/").concat(top, "</strong> girildi. Klavyeden A, B, C, D, E tuşlarıyla da yazabilirsin.") : "<strong>".concat(n, "/").concat(top, "</strong> cevap ").concat(elle ? "girildi" : "okundu", ". ").concat(b ? "Emin olmadığım ".concat(b, " harfi işaretledim, bir bak.") : n === top ? "Yine de birkaçını karşılaştır." : "Eksikleri tamamla ya da boş bırak; boş kalanlar değerlendirilmez.");
  };
  const ciz = () => {
    liste.innerHTML = G.map((g, j) => "".concat(G.length > 1 ? '<p class="op-d">'.concat(esc(g.ad), "</p>") : "", '<div class="ak-g">').concat(Array.from({ length: g.n }, (_, q) => hucre(bas[j] + q)).join(""), "</div>")).join("");
    durum();
  };
  const sec = (i, kay2) => {
    const e = sel;
    sel = i;
    [e, i].forEach((z) => {
      const b2 = $('.ak-c[data-i="'.concat(z, '"]'), liste);
      if (b2) b2.outerHTML = hucre(z);
    });
    const b = $('.ak-c[data-i="'.concat(i, '"]'), liste);
    if (b && kay2) b.scrollIntoView({ block: "nearest" });
    const w = $("#ak-r", box), c = $("canvas", w), k = X.ku[i];
    w.hidden = !(k && R.cv && i >= 0);
    if (!w.hidden) {
      const h = k[3] - k[1], x = Math.max(0, k[0] - h * 2.2), y = Math.max(0, k[1] - h * 0.8), gw = Math.min(R.cv.width - x, k[2] - k[0] + h * 4.4), gh = Math.min(R.cv.height - y, h * 2.6);
      c.height = 108;
      c.width = Math.min(640, Math.round(108 * gw / gh));
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(R.cv, x, y, gw, gh, 0, 0, c.width, c.height);
    }
    if (!box.contains(document.activeElement)) liste.focus({ preventScroll: true });
  };
  const koy = (h) => {
    $("#ak-e", box).textContent = sel < 0 ? "Önce bir soruya dokun." : "";
    if (sel < 0) return;
    X.k[sel] = h;
    X.g[sel] = 1;
    durum();
    let n = -1;
    for (let q = sel + 1; q < top; q++) if (yaz || az(q)) {
      n = q;
      break;
    }
    if (n < 0 && !yaz) {
      for (let q = 0; q < sel; q++) if (az(q)) {
        n = q;
        break;
      }
    }
    sec(n >= 0 ? n : sel, true);
  };
  box.addEventListener("click", (e) => {
    const c = e.target.closest(".ak-c"), h = e.target.closest("[data-h]");
    if (c) sec(Number(c.dataset.i));
    if (h) koy(h.dataset.h);
  });
  box.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(select|input)$/i.test(e.target.tagName)) return;
    const k = e.key.toLocaleUpperCase("tr");
    if (/^[A-E]$/.test(k)) {
      e.preventDefault();
      koy(k);
    } else if (e.key === "ArrowRight" && sel < top - 1) {
      e.preventDefault();
      sec(sel + 1, true);
    } else if (e.key === "ArrowLeft" && sel > 0) {
      e.preventDefault();
      sec(sel - 1, true);
    }
  });
  if ($("#ak-s", box)) $("#ak-s", box).addEventListener("change", (e) => {
    X = L[Number(e.target.value)];
    sel = -1;
    ciz();
    sec(-1);
  });
  $("#ak-go", box).addEventListener("click", () => {
    const n = X.k.filter((h) => h !== ".").length;
    if (n < Math.min(3, top)) {
      $("#ak-e", box).textContent = "Önce birkaç cevap gir.";
      return;
    }
    closeSheet();
    K.bitti(X.k.join(""), X.kt);
  });
  ciz();
  const ilk = X.k.findIndex((h, i) => az(i));
  if (yaz) sec(Math.max(0, ilk));
  else if (ilk >= 0) sec(ilk, true);
  if (elle) liste.focus({ preventScroll: true });
}
function dnmAnahtarAc(x) {
  dnmAnahtar({ ad: DNM.ad(x), G: DNM.testler(x), set: x.set, c: x.c, k: x.k, pdf: x.pdf, bitti: (k, kt) => {
    x.k = k;
    const n = Object.keys(kt || {}).length, kur = {};
    Object.keys(kt || {}).forEach((i) => {
      const y = DNM.yer(x, Number(i)), b = y && KNU.bul(kt[i], { s: y.s, x: x.g ? "" : kindOf(x.set) });
      if (b && b.k) kur[i] = b.s + "|" + b.k;
    });
    const ok = Object.keys(kur).length;
    x.kt = Object.assign({}, x.kt, kur);
    x.ktam = n >= x.c.length * 0.8 && ok >= n * 0.7 ? 1 : 0;
    DNM.kaydet(x);
    if (route.page === "deneme" && route.arg === x.id) render();
    else go("#/deneme/" + x.id);
    setTimeout(() => {
      const h = DNM.hesap(x);
      toast("".concat(fmtNet(h.net), " net. Kaydedildi."));
    }, 60);
  } });
}
const dnmSatir = (x) => {
  const n = x.c.length - x.c.split(".").length + 1, H = x.k ? DNM.hesap(x) : null;
  const e = x.bit ? "a" : "button";
  return "<li><".concat(e, ' class="ex-row" ').concat(x.bit ? 'href="#/deneme/'.concat(x.id, '"') : 'data-act="dnm-ac" data-id="'.concat(x.id, '"'), "><span><strong>").concat(esc(DNM.ad(x)), '</strong><span class="hint">').concat(esc(x.ad ? DNM.tur(x) + " · " : "")).concat(trDate(dayKey(new Date(x.bit || x.at)))).concat(x.bit ? "" : " · ".concat(n, "/").concat(x.c.length, " işaretli"), '</span></span><span class="ex-tot">').concat(!x.bit ? "Sürüyor" : H ? fmtNet(H.net) + " net" : x.sd ? "Sonuç bekleniyor" : "Anahtar bekliyor", "</span></").concat(e, "></li>");
};
function denemeView() {
  if (route.arg) return dnmSonuc(DNM.al(route.arg));
  const l = DNM.l(), s = l.filter((x) => !x.bit), b = l.filter((x) => x.bit && !x.k && !x.sd), sd = l.filter((x) => x.bit && !x.k && x.sd), t = l.filter((x) => x.bit && x.k), blok = (ad, L) => L.length ? '<section class="block"><div class="block-head"><h2>'.concat(ad, '</h2></div><ul class="plist">').concat(L.map(dnmSatir).join(""), "</ul></section>") : "";
  return '<header class="page-head"><h1>Deneme çöz</h1></header><p class="sub">Denemeni PDF\'ten ya da kâğıttan çöz, cevaplarını dijital optiğe işaretle. Anahtarı gösterince netlerin, yanlışların ve analizin çıkar.</p><div class="row"><button class="btn primary" data-act="dnm-yeni">Yeni deneme</button><a class="btn" href="#/ilerleme/deneme">Bütün netlerin</a></div>\n    '.concat(l.length ? blok("Süren", s) + blok("Anahtar bekleyen", b) + blok("Sonucu beklenen sınıf denemeleri", sd) + blok("Değerlendirilen", t) : emptyBlock("Daha optikle deneme çözmedin", "Kurs denemen, internetten indirdiğin PDF ya da evdeki kitapçık olabilir. Sayaç başlar, sen soruyu çözüp harfe dokunursun.", ""));
}
VIEWS.deneme = denemeView;
const DNM_DURUM = { d: "Doğru", y: "Yanlış", b: "Boş", i: "İptal", e: "Anahtarda yok" };
function dnmSonuc(x) {
  const geri = '<a class="back" href="#/deneme">'.concat(I.back, "Denemeler</a>");
  if (!x) return "".concat(geri).concat(emptyBlock("Bu deneme bulunamadı", "Silinmiş ya da başka bir cihazda çözülmüş olabilir.", '<a class="btn primary" href="#/deneme">Denemeler</a>'));
  const bas = "".concat(geri, '<header class="page-head"><h1>').concat(esc(DNM.ad(x)), '</h1></header><p class="sub">').concat(esc(DNM.tur(x)), " · ").concat(trDate(dayKey(new Date(x.bit || x.at)))).concat(x.sure ? " · " + dkYaz(Math.max(1, Math.round(x.sure / 60))) : "", "</p>"), alt = '<div class="row links">'.concat(x.k && !x.sd ? '<button class="link" data-act="dnm-duz">Anahtarı düzelt</button>' : "").concat(x.sd && !x.k ? "" : '<button class="link danger" data-act="dnm-sil">Denemeyi sil</button>', "</div>");
  if (x.sd && !x.k) return "".concat(bas, '<section class="block"><p>').concat(x.bit ? "Hocan sonuçları açınca netin ve analizin burada çıkar." : "Bu sınıf denemesi sürüyor.", '</p><div class="row"><a class="btn primary" href="#/sdeneme/').concat(x.sd, '">Sınıf denemesinin sayfası</a></div></section>').concat(x.bit ? dnmIsaret(x) : "");
  if (!x.bit) return "".concat(bas, '<section class="block"><p>Bu deneme sürüyor, ').concat(x.c.length - x.c.split(".").length + 1, "/").concat(x.c.length, ' soru işaretli.</p><div class="row"><button class="btn primary" data-act="dnm-ac" data-id="').concat(x.id, '">Devam et</button><button class="btn" data-act="dnm-bitir" data-id="').concat(x.id, '">Bitir</button></div></section>').concat(alt);
  if (!x.k) return "".concat(bas, '<section class="block"><h2>Sıra cevap anahtarında</h2><p>').concat(x.pdf ? "Anahtar denemenin PDF'inde varsa kendim bulurum. Fotoğrafını da çekebilirsin." : "Anahtarın fotoğrafını çek ya da yazısını yapıştır; netlerin hemen çıkar.", '</p><div class="row"><button class="btn primary" data-act="dnm-anh">Anahtarı göster</button><button class="btn" data-act="dnm-geri" data-id="').concat(x.id, '">İşaretlemeye dön</button></div>').concat(x.uz ? '<p class="hint">Süre, uygulama kapalıyken doldu. Bitirmediysen dön; bu denemenin süresi kayıtlarından silinir.</p>' : "", "</section>").concat(dnmIsaret(x)).concat(alt);
  const H = DNM.hesap(x), on = !x.g && examsOf(x.set).filter((e) => e.id !== x.ex && e.on <= dayKey(new Date(x.bit)))[0], f = on ? H.net - on.total : 0, yb = H.s.map((v, i) => v === "y" || v === "b" ? i : -1).filter((i) => i >= 0), sr = H.sn > 60, C = dnmCikar(x, H);
  return "".concat(bas, '<section class="block"><div class="ex-big"><p><strong>').concat(fmtNet(H.net), '</strong> net<span class="hint"> / ').concat(x.c.length, "</span></p>").concat(on ? '<span class="delta '.concat(f >= 0 ? "up" : "down", '">').concat(f >= 0 ? "+" : "").concat(fmtNet(f), "</span>") : "", '<span class="hint">').concat(H.d, " doğru, ").concat(H.y, " yanlış, ").concat(H.b, " boş").concat(H.i ? ", ".concat(H.i, " iptal") : "").concat(H.e ? ", ".concat(H.e, " soru anahtarda yok") : "", '</span></div>\n    <div class="ex-tbl-w"><table class="dnm-t"><thead><tr><th>Ders</th>').concat(dnmTh("Doğru", "D")).concat(dnmTh("Yanlış", "Y")).concat(dnmTh("Boş", "B"), "<th>Net</th>").concat(sr ? "<th>Süre</th>" : "", "</tr></thead><tbody>").concat(H.ders.map((a) => "<tr>".concat(dnmDers(a.ad), "<td>").concat(a.d, "</td><td>").concat(a.y, "</td><td>").concat(a.b, "</td><td><strong>").concat(fmtNet(a.net), "</strong></td>").concat(sr ? "<td>".concat(a.sn ? Math.max(1, Math.round(a.sn / 60)) + " dk" : "", "</td>") : "", "</tr>")).join(""), "</tbody></table></div>").concat(x.sd ? '<div class="row"><a class="btn" href="#/sdeneme/'.concat(x.sd, '">Sınıftaki yerin</a></div>') : "", "</section>\n  ").concat(C.length ? '<section class="block"><h2>Bu denemeden çıkanlar</h2><ul class="dnm-c">'.concat(C.map((c) => '<li class="'.concat(c[0], '">').concat(c[1], "</li>")).join(""), "</ul></section>") : "", "\n  ").concat(yb.length ? '<section class="block dnm-yb"><h2>'.concat(H.y ? "".concat(H.y, " yanlış") : "").concat(H.y && H.b ? ", " : "").concat(H.b ? "".concat(H.b, " boş") : "", '</h2><p>Asıl kazanç burada: her birine tek tek bak, konusunu seç, deftere ekle. Defter tekrar gününü kendisi ayarlar.</p><div class="row"><button class="btn primary" data-act="dnm-gez">Sırayla bak</button><button class="btn" data-act="dnm-hep">').concat(H.y ? "Yanlışların hepsini" : "Hepsini", " deftere ekle</button></div></section>") : "", '\n  <section class="block"><h2>Soru soru</h2><p class="dq-a">').concat(["d", "y", "b"].map((v) => '<span class="dq-l v'.concat(v, '">').concat(DNM_DURUM[v], "</span>")).join("")).concat(H.s.some((v) => v === "y" || v === "b") ? "<span>Küçük harf: doğru cevap</span>" : "", "</p>").concat(H.test.map((t, j) => '<div class="dnm-g"><p class="ktp-uh"><strong>'.concat(esc(t.ad), "</strong><span>").concat(fmtNet(t.net), ' net</span></p><div class="dq-g">').concat(H.s.slice(t.o, t.o + t.n).map((v, q) => {
    const i = t.o + q, c = x.c[i], k = x.k[i], y = DNM.testler(x)[j].no(q);
    return '<button class="dq v'.concat(v, '" data-act="dnm-soru" data-i="').concat(i, '" aria-label="').concat(y, ". soru, ").concat(DNM_DURUM[v]).concat(v === "y" ? ", işaretin ".concat(c, ", doğru cevap ").concat(k) : v === "b" ? ", doğru cevap ".concat(k) : "", '"><span>').concat(y, "</span><b>").concat(v === "y" ? "".concat(c, "<i>").concat(k, "</i>") : v === "d" ? c : v === "b" ? "–<i>".concat(k, "</i>") : v === "i" ? "İpt" : c === "." ? "–" : c, "</b></button>");
  }).join(""), "</div></div>")).join(""), "</section>").concat(alt);
}
function dnmIsaret(x) {
  let o = 0;
  return '<section class="block"><h2>İşaretlerin</h2><div class="ex-tbl-w"><table class="dnm-t"><thead><tr><th>Test</th><th>İşaretli</th><th>Boş</th></tr></thead><tbody>'.concat(DNM.testler(x).map((g) => {
    const n = x.c.slice(o, o += g.n).replace(/\./g, "").length;
    return '<tr><th scope="row">'.concat(esc(g.ad), "</th><td>").concat(n, "</td><td>").concat(g.n - n, "</td></tr>");
  }).join(""), "</tbody></table></div></section>");
}
function dnmCikar(x, H) {
  const C = [], ad = (i) => {
    const y = DNM.yer(x, i);
    return "".concat(esc(y.ad), " ").concat(y.no);
  }, dg = Object.keys(x.dg || {}).map(Number), dk = dg.filter((i) => x.k[i] !== "." && x.k[i] !== "*");
  if (H.y >= 4) C.push(["kot", "".concat(H.y, " yanlışın <strong>").concat(fmtNet(H.y / 4), " net</strong> götürdü.").concat(H.y > H.b * 2 && H.y >= 10 ? " Emin olmadıklarının bir kısmını boş bırakmak netini artırabilir." : "")]);
  if (dk.length >= 2) {
    const bz = dk.filter((i) => x.dg[i] === x.k[i] && x.c[i] !== x.k[i]).length, dz = dk.filter((i) => x.dg[i] !== x.k[i] && x.c[i] === x.k[i]).length;
    if (bz || dz) C.push([bz > dz ? "kot" : bz < dz ? "iyi" : "", "".concat(dk.length, " soruda cevabını değiştirdin: ").concat([dz ? "".concat(dz, " tanesi doğruya döndü") : "", bz ? "".concat(bz, " tanesinde ilk işaretin doğruydu") : ""].filter(Boolean).join(", "), ".").concat(bz > dz + 1 ? " İlk kararına biraz daha güven." : "")]);
  }
  const by = Object.keys(x.by || {}).map(Number).filter((i) => /[dyb]/.test(H.s[i]));
  if (by.length >= 3) C.push(["", "Sonra bak dediğin ".concat(by.length, " sorudan ").concat(by.filter((i) => H.s[i] === "d").length, " tanesini doğru yaptın, ").concat(by.filter((i) => H.s[i] === "b").length, " tanesi boş kaldı.")]);
  const P = DNM.bol(x);
  (x.bs || []).forEach(([n, m]) => {
    const p = P.find((y) => y[0] === n);
    if (p && p[2] && m >= p[2] * 1.2 && m - p[2] >= 6) C.push(["kot", "<strong>".concat(esc(n), "</strong> ").concat(m, " dakika sürdü; önerilen ").concat(p[2], " dakika.")]);
  });
  const sl = Object.keys(x.sn || {}).map(Number).filter((i) => x.sn[i] >= 5), cev = x.c.replace(/\./g, "").length;
  if (sl.length >= Math.max(8, cev * 0.6)) {
    const uz = sl.slice().sort((a, b) => x.sn[b] - x.sn[a]).slice(0, 3);
    C.push(["", "En uzun süren sorular: ".concat(uz.map((i) => "".concat(ad(i), " (").concat(ynSn(x.sn[i]), ", ").concat(DNM_DURUM[H.s[i]].toLocaleLowerCase("tr"), ")")).join(", "), ".")]);
    const ys = sl.filter((i) => H.s[i] === "y").reduce((a, i) => a + x.sn[i], 0), t = sl.reduce((a, i) => a + x.sn[i], 0);
    if (ys > 600 && ys > t * 0.25) C.push(["kot", "Yanlış yaptığın sorulara ".concat(Math.round(ys / 60), " dakika harcadın.")]);
  }
  const kuy = H.test.map((t) => {
    let n = 0;
    while (n < t.n && H.s[t.o + t.n - 1 - n] === "b") n++;
    return [t.ad, n < t.n && n >= Math.max(5, t.n * 0.15) ? n : 0];
  }), ky = kuy.filter((k) => k[1]);
  if (ky.length) C.push(["kot", "".concat(ky.map((k) => "".concat(esc(k[0]), " testinin son ").concat(k[1])).join(", "), " sorusu boş. Süre yetmediyse önce bildiklerini çözüp zorlara sonra dön.")]);
  H.test.forEach((t, j) => {
    if (t.n < 30 || kuy[j][1]) return;
    const y = Math.floor(t.n / 2), oran = (a2, b2) => {
      const l = H.s.slice(t.o + a2, t.o + b2).filter((v) => /[dyb]/.test(v));
      return l.length ? l.filter((v) => v === "d").length / l.length : 0;
    }, a = oran(0, y), b = oran(y, t.n);
    if (a - b >= 0.3 && t.d >= 6) C.push(["kot", "".concat(esc(t.ad), " testinde ilk yarıda %").concat(Math.round(a * 100), ", ikinci yarıda %").concat(Math.round(b * 100), " doğru yaptın. Sona doğru düşüyorsun; süre ya da yorgunluk olabilir.")]);
  });
  if (!x.g) {
    const g = examsOf(x.set).filter((e) => e.id !== x.ex && e.on <= dayKey(new Date(x.bit))).slice(0, 3);
    if (g.length >= 2) {
      const F = H.ders.map((a) => {
        const l = g.map((e) => e.nets[a.ad]).filter(Boolean);
        return l.length >= 2 ? [a.ad, a.net - l.reduce((s, y) => s + y.n, 0) / l.length] : null;
      }).filter(Boolean).sort((a, b) => b[1] - a[1]), u = F[0], k = F[F.length - 1];
      if (u && u[1] >= 1.5) C.push(["iyi", "<strong>".concat(esc(u[0]), "</strong> son ").concat(g.length, " denemenin ortalamasından ").concat(fmtNet(Math.round(u[1] * 10) / 10), " net yukarıda.")]);
      if (k && k[1] <= -1.5) C.push(["kot", "<strong>".concat(esc(k[0]), "</strong> son ").concat(g.length, " denemenin ortalamasından ").concat(fmtNet(Math.round(-k[1] * 10) / 10), " net aşağıda.")]);
    }
  }
  const K = {};
  H.s.forEach((v, i) => {
    if (x.kt[i] && (v === "y" || v === "b")) K[x.kt[i]] = (K[x.kt[i]] || 0) + 1;
  });
  const kl = Object.keys(K).filter((k) => K[k] >= 2).sort((a, b) => K[b] - K[a]).slice(0, 3);
  if (kl.length) C.push(["kot", "En çok kaybettiğin konular: ".concat(kl.map((k) => '<a class="link" href="#/ilerleme/analiz">'.concat(esc(k.split("|")[1]), "</a> (").concat(K[k], ")")).join(", "), ".")]);
  return C.slice(0, 7);
}
function dnmResim(x, i) {
  return __async(this, null, function* () {
    if (!x.pdf) return null;
    const Y = yield dnmYerler(x), k = dnmYer(x, i, Y);
    if (!k) return null;
    const r = PK.gecici && PK.gecici.id === x.pdf ? PK.gecici : yield Kasa.al("pdf", x.pdf);
    if (!r) return null;
    if (!DNM.doc || DNM.doc.id !== x.pdf) {
      if (DNM.doc) DNM.doc.d.destroy();
      DNM.doc = { id: x.pdf, d: yield pdfAc(r.blob) };
    }
    const p = yield DNM.doc.d.getPage(k.p), v = p.getViewport({ scale: 1 }), w = (k.k[2] - k.k[0]) * v.width, h = (k.k[3] - k.k[1]) * v.height, z = Math.min(3, 1e3 / w), c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * z));
    c.height = Math.max(1, Math.round(h * z));
    const g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    yield p.render({ canvasContext: g, viewport: p.getViewport({ scale: z, offsetX: -k.k[0] * v.width * z, offsetY: -k.k[1] * v.height * z }) }).promise;
    const d = g.getImageData(0, 0, c.width, c.height).data, dolu = (y) => {
      for (let q = 0; q < c.width; q += 2) {
        const o2 = (y * c.width + q) * 4;
        if (d[o2] + d[o2 + 1] + d[o2 + 2] < 600) return true;
      }
      return false;
    };
    let a = 0, b = c.height - 1;
    while (a < b && !dolu(a)) a++;
    while (b > a && !dolu(b)) b--;
    if (b - a < 20) return null;
    const o = document.createElement("canvas"), pay = 14;
    a = Math.max(0, a - pay);
    b = Math.min(c.height, b + pay);
    o.width = c.width;
    o.height = b - a;
    o.getContext("2d").drawImage(c, 0, a, c.width, b - a, 0, 0, c.width, b - a);
    return o;
  });
}
const dnmBlob = (c) => new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
const dnmDefAd = (x, i) => {
  const y = DNM.yer(x, i);
  return "".concat(DNM.ad(x), ", ").concat(y.ad, " ").concat(y.no, ". soru").slice(0, 120);
};
function dnmKonular(x, i) {
  const y = DNM.yer(x, i), ex = x.g ? ["TYT", "AYT", "YDT"] : [kindOf(x.set)], d = y.s === "Matematik" ? ["Matematik", "Geometri"] : [y.s], o = {};
  ex.forEach((e) => d.forEach((s) => ((MUF[e] || {})[s] || []).forEach((k) => {
    (o[s] = o[s] || /* @__PURE__ */ new Set()).add(k);
  })));
  return o;
}
function dnmDeftere(x, i, cv) {
  return __async(this, null, function* () {
    try {
      yield ntLoad();
    } catch (e) {
    }
    const ad = dnmDefAd(x, i);
    if ((NT.list || []).some((n2) => n2.kind === "wrong" && n2.title === ad)) return 0;
    const y = DNM.yer(x, i), kt = (x.kt[i] || "").split("|"), n = newNote("wrong", { title: ad, subject: kt[0] || y.s, topic: kt[1] || "", body: "".concat(x.c[i] === "." ? "Boş bıraktım" : "İşaretim " + x.c[i], ", doğru cevap ").concat(x.k[i], ".") });
    if (Cloud.uid && x.pdf) {
      try {
        const c = cv || (yield dnmResim(x, i));
        if (c) {
          const b = yield dnmBlob(c), path = Cloud.uid + "/" + n.id + "-" + Date.now().toString(36) + ".jpg", { error } = yield Cloud.sb.storage.from("notes").upload(path, b, { contentType: "image/jpeg", upsert: true });
          if (!error) {
            n.image_path = path;
            NT.urls[path] = { url: URL.createObjectURL(b), exp: Date.now() + 35e5 };
          }
        }
      } catch (e) {
      }
    }
    ntSave(n, true);
    return 1;
  });
}
function dnmSoru(x, i, L) {
  const H = DNM.hesap(x), v = H.s[i], y = DNM.yer(x, i), K = dnmKonular(x, i), sec = x.kt[i] || "", n = L ? L.indexOf(i) : -1, sn = x.sn[i], def = (NT.list || []).some((q) => q.kind === "wrong" && q.title === dnmDefAd(x, i));
  const box = openSheet("".concat(y.ad, ", ").concat(y.no, ". soru"), "".concat(L ? '<div class="dnm-n"><button class="icon-btn sm" id="ds-o" aria-label="Önceki soru"'.concat(n ? "" : " disabled", ">").concat(I.back, "</button><span>").concat(n + 1, "/").concat(L.length, '</span><button class="icon-btn sm" id="ds-i" aria-label="Sonraki soru"').concat(n < L.length - 1 ? "" : " disabled", ">").concat(I.next, "</button></div>") : "", '<div class="dnm-r" id="ds-r" hidden></div>\n    <ul class="dnm-s"><li class="v').concat(v, '"><span>Cevabın</span><strong>').concat(x.c[i] === "." ? "Boş" : x.c[i], '</strong></li><li class="vd"><span>Doğrusu</span><strong>').concat(x.k[i] === "*" ? "İptal" : x.k[i] === "." ? "Yok" : x.k[i], "</strong></li>").concat(sn >= 5 ? "<li><span>Süre</span><strong>".concat(ynSn(sn), "</strong></li>") : "").concat(x.dg[i] ? "<li><span>İlk işaretin</span><strong>".concat(x.dg[i], "</strong></li>") : "", "</ul>\n    ").concat(x.id === "gecici" ? "" : '<label class="lbl" for="ds-k">Konusu</label><select id="ds-k"><option value="">Seç</option>'.concat(Object.keys(K).map((s) => {
    const o = Array.from(K[s]).map((k) => '<option value="'.concat(esc(s + "|" + k), '"').concat(sec === s + "|" + k ? " selected" : "", ">").concat(esc(k), "</option>")).join("");
    return Object.keys(K).length > 1 ? '<optgroup label="'.concat(esc(s), '">').concat(o, "</optgroup>") : o;
  }).join(""), "</select>"), '\n    <div class="row">').concat(v === "y" || v === "b" ? '<button class="btn'.concat(def ? "" : " primary", '" id="ds-d"').concat(def ? " disabled" : "", ">").concat(def ? "Defterinde var" : "Deftere ekle", "</button>") : "", '<button class="btn" id="ds-s" hidden>').concat(esc(mAd("e")), ' sor</button></div>\n    <div class="row links">').concat(x.pdf ? '<button class="link sm" id="ds-p">PDF\'te aç</button>' : "").concat(x.sd ? "" : '<button class="link sm" id="ds-a">Anahtar yanlış</button>', '</div><div class="ak-h" id="ds-h" hidden role="group" aria-label="Doğru cevap">').concat("ABCDE".split("").map((h) => '<button data-h="'.concat(h, '">').concat(h, "</button>")).join(""), '<button data-h="*" class="dar">İptal</button></div>'));
  let cv = null;
  const git = (j) => dnmSoru(x, L[j], L);
  if (x.pdf) dnmResim(x, i).then((c) => {
    if (!c || !document.contains(box)) return;
    cv = c;
    c.setAttribute("role", "img");
    c.setAttribute("aria-label", "Sorunun PDF'teki görüntüsü");
    const r = $("#ds-r", box);
    r.appendChild(c);
    r.hidden = false;
    $("#ds-s", box).hidden = false;
  }).catch(() => {
  });
  if ($("#ds-k", box)) $("#ds-k", box).addEventListener("change", (e) => {
    if (e.target.value) x.kt[i] = e.target.value;
    else delete x.kt[i];
    const q = (NT.list || []).find((z) => z.kind === "wrong" && z.title === dnmDefAd(x, i)), f = q && NT.full && NT.full[q.id];
    if (f) {
      const [s, k] = (x.kt[i] || y.s + "|").split("|");
      ntSave(Object.assign(f, { subject: s, topic: k }), true);
    }
    DB.save();
  });
  box.addEventListener("click", (e) => __async(this, null, function* () {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.id === "ds-i") git(n + 1);
    if (b.id === "ds-o") git(n - 1);
    if (b.id === "ds-a") $("#ds-h", box).hidden = !$("#ds-h", box).hidden;
    if (b.dataset.h) {
      x.k = x.k.slice(0, i) + b.dataset.h + x.k.slice(i + 1);
      DNM.kaydet(x);
      closeSheet();
      render();
      toast("Anahtar düzeltildi, netin güncellendi.");
    }
    if (b.id === "ds-p") {
      let Y = null;
      try {
        Y = yield dnmYerler(x);
      } catch (z) {
      }
      const k = dnmYer(x, i, Y), p = k ? k.p - 1 : x.pg[i];
      closeSheet();
      const c = calNew({ ad: DNM.ad(x), s: y.s, pdf: x.pdf, pg: p || 0, t: ["pdf", "kebelek"] });
      go("#/calis/" + c.id);
    }
    if (b.id === "ds-d") {
      b.disabled = true;
      b.textContent = "Ekleniyor…";
      yield dnmDeftere(x, i, cv);
      if (!document.contains(box)) return;
      b.textContent = "Deftere eklendi";
      b.classList.remove("primary");
      if (L && n < L.length - 1) setTimeout(() => {
        if (document.contains(box)) git(n + 1);
      }, 450);
    }
    if (b.id === "ds-s" && cv) {
      const f = new File([yield dnmBlob(cv)], "soru.jpg", { type: "image/jpeg" }), m = "Bu sorunun doğru cevabı ".concat(x.k[i], ". ").concat(x.c[i] === "." ? "Ben boş bıraktım." : "Ben ".concat(x.c[i], " işaretledim, nerede hata yapmış olabilirim?"), " Adım adım anlatır mısın?");
      closeSheet();
      go("#/asistan/sor");
      for (let q = 0; q < 40 && !$("#ch-t"); q++) yield new Promise((r) => setTimeout(r, 50));
      yield chSetImage(f);
      const t = $("#ch-t");
      if (t) {
        t.value = m;
        t.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
  }));
}
function dnmHepsi(x) {
  return __async(this, null, function* () {
    const H = DNM.hesap(x), l = H.s.map((v, i) => v === (H.y ? "y" : "b") ? i : -1).filter((i) => i >= 0).slice(0, 60), box = openSheet("Deftere ekleniyor", '<div class="bg-is" role="status"><p id="dh-m"></p><div class="bg-c"><i id="dh-c"></i></div></div><div class="row"><button class="btn" data-act="sheet-close">Durdur</button></div>');
    let n = 0, k = 0;
    for (const i of l) {
      if (!document.contains(box)) break;
      $("#dh-m", box).innerHTML = "<strong>".concat(k + 1, "/").concat(l.length, "</strong> ").concat(esc(DNM.yer(x, i).ad), " ").concat(DNM.yer(x, i).no, ". soru");
      $("#dh-c", box).style.width = k / l.length * 100 + "%";
      n += yield dnmDeftere(x, i);
      k++;
      yield new Promise((r) => setTimeout(r, 0));
    }
    if (document.contains(box)) closeSheet();
    toast(n ? "".concat(n, " soru defterine eklendi.") : "Bu sorular zaten defterinde.", { label: "Deftere git", fn: () => go("#/yanlis") });
  });
}
function dnmKitap(k, u, i, n) {
  const G = [{ ad: u[1], n, alt: [[u[1], n]], no: (q) => q + 1 }], S = { c: ".".repeat(n), by: {}, sn: 0, son: Date.now() }, say = () => {
    const t = Date.now();
    if (!document.hidden) S.sn += Math.min(20, (t - S.son) / 1e3);
    S.son = t;
  };
  const box = openSheet("".concat(u[1], ", ").concat(i + 1, ". test"), '<p class="hint">Cevaplarını işaretle; bitince anahtarı göster, sonucu ben yazayım. <span id="dk-t"></span></p><div class="dnm-op kutu" id="dk-o"></div>'), h = setInterval(() => {
    if (!document.contains(box)) {
      clearInterval(h);
      return;
    }
    say();
    const e = $("#dk-t", box);
    if (e) e.textContent = pmFmt(S.sn);
  }, 1e3);
  optKur($("#dk-o", box), G, { c: () => S.c, bay: (q) => !!S.by[q], yaz: (q, a) => {
    if (S.c[q] === a) a = ".";
    S.c = S.c.slice(0, q) + a + S.c.slice(q + 1);
    return a;
  }, bayrak: (q) => {
    if (S.by[q]) delete S.by[q];
    else S.by[q] = 1;
  }, alt: '<button class="btn sm primary" data-dk>Anahtarı göster</button>' });
  box.addEventListener("click", (e) => {
    if (!e.target.closest("[data-dk]")) return;
    if (!S.c.replace(/\./g, "")) {
      toast("Önce cevaplarını işaretle.");
      return;
    }
    say();
    const dk = sureNow() || S.sn < 60 ? 0 : Math.min(240, Math.round(S.sn / 60)), K = KTP.konu(k, u);
    dnmAnahtar({ ad: k.ad, G: [{ ad: K.s || u[1], n, alt: [[K.s || u[1], n]], no: (q) => q + 1 }], set: "", c: S.c, hepsi: 1, bitti: (a) => __async(this, null, function* () {
      let d = 0, y = 0, b = 0;
      const nl = [];
      for (let q = 0; q < n; q++) {
        if (a[q] === "." || a[q] === "*") continue;
        if (S.c[q] === ".") b++;
        else if (S.c[q] === a[q]) d++;
        else {
          y++;
          nl.push(q + 1);
        }
      }
      KTP.yaz(k, u, i, [d, y, b, dk, nl]);
      if (dk) logWork(dk, { s: K.s, k: K.k, t: "s", n: d + y });
      DB.save(true);
      render();
      const m = nl.length ? yield ktpYanlis(k, u, i, nl) : 0;
      toast("".concat(d, " doğru, ").concat(y, " yanlış, ").concat(fmtNet(netOf(d, y)), " net.").concat(m ? " ".concat(m, " yanlış defterinde.") : ""));
    }) });
  });
}
Object.assign(ACT, {
  "dnm-yeni": () => {
    const c = route.page === "calis" ? calCur() : null;
    dnmYeni(c ? { cal: c, ex: c.ex, ad: c.tid ? "" : c.ad, pdf: c.pdf } : null);
  },
  "dnm-ac": (el) => {
    const x = DNM.al(el.dataset.id);
    if (x) dnmAc(x);
  },
  "dnm-sure": () => {
    const c = calCur(), x = c && DNM.al(c.dnm);
    if (!x) return;
    if (EX().dnm !== x.id) {
      if (exOn()) {
        toast("Süren başka bir deneme sayacın var. Önce onu bitir.");
        return;
      }
      DB.d.ex = dnmSayac(x);
      x.st = 0;
    }
    ui.fmode = "ex";
    if (!EX().running) exGo();
    sureRepaint();
    dnmBas();
  },
  "dnm-bitir": (el) => {
    const c = calCur(), x = DNM.al(el.dataset.id || c && c.dnm);
    if (x && !x.bit) dnmBitirSor(x);
  },
  "dnm-anh": () => {
    const x = route.page === "deneme" && DNM.al(route.arg);
    if (DNM.K && sheetEl) dnmAnahtar(DNM.K);
    else if (x) dnmAnahtarAc(x);
  },
  "dnm-geri": (el) => {
    const x = DNM.al(el.dataset.id);
    if (!x) return;
    if (x.uz) {
      ACT["kyd-dn"](el);
      x.bs = [];
      x.sure = 0;
      delete x.uz;
    }
    delete x.bit;
    x.sureli = 0;
    DB.save(true);
    dnmAc(x);
  },
  // süresiz sürer; uygulama kapalıyken dolan sürenin kaydı silinir
  "dnm-duz": () => {
    const x = DNM.al(route.arg);
    if (!x) return;
    dnmAnahtarAc(x);
    const K = DNM.K;
    dnmAnhBak(K, []);
  },
  "dnm-soru": (el) => {
    const x = DNM.al(route.arg);
    if (x) dnmSoru(x, Number(el.dataset.i));
  },
  "dnm-gez": () => {
    const x = DNM.al(route.arg), H = x && DNM.hesap(x);
    if (!H) return;
    const L = H.s.map((v, i) => v === "y" ? i : -1).concat(H.s.map((v, i) => v === "b" ? i : -1)).filter((i) => i >= 0);
    dnmSoru(x, L[0], L);
  },
  "dnm-hep": () => {
    const x = DNM.al(route.arg);
    if (x) dnmHepsi(x);
  },
  "dnm-sil": () => {
    const x = DNM.al(route.arg), l = DNM.l(), i = l.indexOf(x);
    if (!x) return;
    const e = (DB.d.exams || []).find((y) => y.id === x.ex);
    l.splice(i, 1);
    if (EX().dnm === x.id) DB.d.ex = null;
    if (e) DB.d.exams = DB.d.exams.filter((y) => y !== e);
    DB.save(true);
    if (e && Cloud.uid) Cloud.sb.from("exams").delete().eq("id", e.id).then(() => {
    }, () => {
    });
    go("#/deneme");
    toast("Deneme silindi", { label: "Geri al", fn: () => {
      DNM.l().splice(i, 0, x);
      if (e) {
        DB.d.exams.push(e);
        exPush(e);
      }
      DB.save(true);
      go("#/deneme/" + x.id);
    } });
  }
});
