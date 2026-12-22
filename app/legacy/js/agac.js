/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const AGC = { id: "", v: null, no: 0 };
const AGC_AD = { o: "Oturdu", z: "Zorlanıyorsun", y: "Sürüyor", s: "Sırada", b: "Ön koşulu eksik" };
function agcVeri() {
  if (AGC.v) return AGC.v;
  const V = AGC.v = {}, kim = (ex2, s2, k) => slugify(ex2 + " " + s2 + " " + k);
  let i = 0, ex = "", s = "";
  Object.keys(MUF).forEach((e) => Object.keys(MUF[e]).forEach((d) => MUF[e][d].forEach((k) => {
    const id = kim(e, d, k);
    V[id] = { id, ex: e, s: d, k, i: i++, on: [], son: [] };
  })));
  AGC_VERI.split("\n").forEach((l) => {
    let m = l.match(/^# (\S+)\|(.+)$/);
    if (m) {
      ex = m[1];
      s = m[2];
      return;
    }
    m = l.match(/^(.+?) ([<+]) (.+?) = (.+)$/);
    if (!m) return;
    const d = V[kim(ex, s, m[1])], j = m[3].indexOf("/"), a = m[3].slice(0, j), b = m[3].slice(j + 1), o = m[2] === "+" ? [ex, "TYT", "AYT"].map((e) => V[kim(e, a, b)]).find(Boolean) : j < 0 ? V[kim(ex, s, m[3])] : V[kim(a, s, b)];
    if (!d || !o) {
      (AGC.bozuk = AGC.bozuk || []).push(l);
      return;
    }
    d.on.push({ id: o.id, ned: m[4], yum: m[2] === "+" });
    if (m[2] === "<") o.son.push(d.id);
  });
  return V;
}
const agcBul = (k, ex) => {
  const [s, ad] = k.split("|"), V = agcVeri();
  return [ex, "TYT", "AYT", "YDT"].filter(Boolean).map((e) => V[slugify(e + " " + s + " " + ad)]).find(Boolean) || null;
};
function agcKarne(n) {
  return ihKonu(n.s + "|" + n.k);
}
const agcOrtak = (n) => n.ex !== "TYT" && !!MUF.TYT[n.s] && MUF.TYT[n.s].includes(n.k);
function agcDurumlar() {
  const V = agcVeri(), D = {}, td = topicsDone();
  Object.values(V).forEach((n) => {
    const t = agcKarne(n), ort = agcOrtak(n);
    D[n.id] = t && t.n >= 4 && t.p < 50 ? "z" : td[n.id] || !ort && t && t.n >= 8 && t.p >= 70 ? "o" : !ort && t && t.n >= 4 ? "y" : "";
  });
  Object.values(V).forEach((n) => {
    if (!D[n.id]) D[n.id] = n.on.every((o) => o.yum || "oy".includes(D[o.id] || "-")) ? "s" : "b";
  });
  return D;
}
const agcDersler = () => mufList(DB.d.profile.track).map((g) => ({ ex: g.exam, s: g.subject, ids: g.topics.map((t) => t.id) }));
const agcKume = (id, yon) => {
  const V = agcVeri(), o = /* @__PURE__ */ new Set(), git = (x) => (yon === "on" ? V[x].on.filter((y) => !y.yum).map((y) => y.id) : V[x].son).forEach((y) => {
    if (!o.has(y)) {
      o.add(y);
      git(y);
    }
  });
  git(id);
  return o;
};
function agcKok(id, D) {
  const V = agcVeri(), td = topicsDone(), ata = [...agcKume(id, "on")], z = ata.filter((x) => D[x] === "z" && ![...agcKume(x, "on")].some((y) => D[y] === "z"));
  if (z.length) return { n: V[z.sort((a, b2) => agcKarne(V[a]).p - agcKarne(V[b2]).p)[0]], z: true };
  if (Object.keys(td).length < 5) return null;
  const b = V[id].on.filter((o) => !o.yum && "sb".includes(D[o.id]))[0];
  return b ? { n: V[b.id], z: false } : null;
}
function agcSira(ids, D) {
  const V = agcVeri(), S = new Set(ids);
  return ids.filter((x) => D[x] === "s" || D[x] === "y").map((x) => ({ n: V[x], a: [...agcKume(x, "son")].filter((y) => D[y] !== "o" && S.has(y)).length })).sort((a, b) => (D[b.n.id] === "y") - (D[a.n.id] === "y") || b.a - a.a || a.n.i - b.n.i);
}
const agcSoz = (n, d) => {
  const t = agcKarne(n), td = topicsDone()[n.id], eks = n.on.filter((o) => !o.yum && !"oy".includes(AGC.D[o.id])).map((o) => agcVeri()[o.id].k);
  return d === "o" ? td && td !== "1" ? "".concat(trDate(td), " günü bitirdin.") : td ? "Bitti olarak işaretledin." : "".concat(t.n, " soruda yüzde ").concat(t.p, " doğrun var; konu oturmuş.") : d === "z" ? "".concat(t.n, " soruda yüzde ").concat(t.p, " doğrun var; tekrar gerekiyor.") : d === "y" ? "".concat(t.n, " soruda yüzde ").concat(t.p, " doğrun var, az kaldı.") : d === "s" ? n.on.some((o) => !o.yum) ? "Ön koşulları tamam, başlayabilirsin." : "Ön koşulu yok, buradan başlayabilirsin." : "Önce ".concat(eks.length > 1 ? eks.slice(0, -1).join(", ") + " ve " + eks[eks.length - 1] : eks[0], ".");
};
const agcSatir = (o, D) => {
  const x = agcVeri()[o.id], t = agcKarne(x), n = agcVeri()[AGC.kart] || x;
  return '<li><button class="agc-s" data-act="agc-sec" data-k="'.concat(x.id, '"><i class="agc-i ').concat(D[x.id], '" aria-hidden="true"></i><span><strong>').concat(x.s !== n.s ? esc(x.s) + ": " : "").concat(esc(x.k)).concat(x.ex !== n.ex ? ' <small class="agc-x">'.concat(x.ex, "</small>") : "", "</strong><span>").concat(esc(o.ned), ".</span></span><em>").concat(D[x.id] === "z" || D[x.id] === "y" ? "%" + t.p : AGC_AD[D[x.id]] === AGC_AD.b ? "Bekliyor" : AGC_AD[D[x.id]], "</em></button></li>");
};
function agcBlok(n) {
  const D = AGC.D = agcDurumlar(), V = agcVeri();
  AGC.kart = n.id;
  const sart = n.on.filter((o) => !o.yum), yum = n.on.filter((o) => o.yum);
  return "".concat(sart.length ? '<h3 class="gr-ad">Önce bilmen gerekenler</h3><ul class="agc-l">'.concat(sart.map((o) => agcSatir(o, D)).join(""), "</ul>") : "").concat(yum.length ? '<h3 class="gr-ad">Yardımı olur</h3><ul class="agc-l">'.concat(yum.map((o) => agcSatir(o, D)).join(""), "</ul>") : "", "\n    ").concat(n.son.length ? '<h3 class="gr-ad">Önünü açtığı konular</h3><div class="chips agc-c">'.concat(n.son.map((x) => '<button class="fchip" data-act="agc-sec" data-k="'.concat(x, '">').concat(esc(V[x].k)).concat(V[x].ex !== n.ex ? " <small>".concat(V[x].ex, "</small>") : "", "</button>")).join(""), "</div>") : "");
}
function agcIsaret(n) {
  if (!agcDersler().some((g) => g.ids.includes(n.id))) return "";
  const td = topicsDone(), kalan = [...agcKume(n.id, "on")].filter((x) => !td[x]).length;
  return '<label class="switch-row agc-b"><input type="checkbox" data-agc="'.concat(n.id, '"').concat(td[n.id] ? " checked" : "", "><span><strong>Bu konuyu bitirdim</strong></span></label>").concat(kalan && !td[n.id] ? '<button class="link sm" data-act="agc-hepsi" data-k="'.concat(n.id, '">Buraya kadarki ').concat(kalan + 1, " konuyu biliyorum</button>") : "");
}
const agcGor = () => {
  try {
    return localStorage.getItem("dersozetim.konugor") === "agac" ? "agac" : "konular";
  } catch (e) {
    return "konular";
  }
};
const agcSekme = (ag, ek) => '<div class="agc-ust"><div class="seg small agc-g" role="group" aria-label="Görünüm"><a class="seg-b'.concat(ag ? "" : " on", '" href="#/ilerleme/konular"').concat(ag ? "" : ' aria-current="true"', '>Liste</a><a class="seg-b').concat(ag ? " on" : "", '" href="#/ilerleme/agac"').concat(ag ? ' aria-current="true"' : "", ">Ağaç</a></div>").concat(ek || "", "</div>");
function agcSecim() {
  const L = agcDersler(), id = (route.arg || "").slice(5), n = agcVeri()[id];
  if (n && AGC.yol !== route.arg) {
    AGC.yol = route.arg;
    AGC.id = id;
    ui.agc = { ex: n.ex, s: n.s };
  }
  let u = ui.agc;
  if (!u) {
    try {
      u = JSON.parse(localStorage.getItem("dersozetim.agac"));
    } catch (e) {
    }
  }
  if (!u || !L.some((g) => g.ex === u.ex && g.s === u.s)) {
    const b = todayTopics().map((t) => agcBul(t.subject + "|" + t.name)).filter((x) => x && L.some((g) => g.ids.includes(x.id)))[0];
    u = b ? { ex: b.ex, s: b.s } : { ex: "TYT", s: "Matematik" };
  }
  return ui.agc = u;
}
function agacTab() {
  const u = agcSecim(), L = agcDersler(), D = AGC.D = agcDurumlar(), sn = [...new Set(L.map((g2) => g2.ex))], g = L.find((x) => x.ex === u.ex && x.s === u.s), V = agcVeri(), say = (x) => x.ids.filter((i) => D[i] === "o").length;
  const sira = agcSira(g.ids, D).slice(0, 3), zor = g.ids.filter((x) => D[x] === "z").map((x) => ({ n: V[x], k: agcKok(x, D) })), bos = !say(g) && !zor.length;
  const kokler = {};
  zor.forEach(({ n, k }) => {
    const h = k ? k.n : n, x = kokler[h.id] = kokler[h.id] || { h, l: [], z: !k || k.z };
    if (h !== n) x.l.push(n);
  });
  return "".concat(agcSekme(true, sn.length > 1 ? '<div class="seg small agc-e" role="group" aria-label="Sınav">'.concat(sn.map((e) => '<button class="seg-b'.concat(e === u.ex ? " on" : "", '" data-act="agc-d" data-ex="').concat(e, '" data-s="').concat(esc(L.some((x) => x.ex === e && x.s === u.s) ? u.s : L.find((x) => x.ex === e).s), '" aria-pressed="').concat(e === u.ex, '">').concat(e, "</button>")).join(""), "</div>") : ""), '\n  <div class="agc-ds" role="group" aria-label="Ders">').concat(L.filter((x) => x.ex === u.ex).map((x) => '<button class="fchip'.concat(x === g ? " on" : "", '" data-act="agc-d" data-ex="').concat(x.ex, '" data-s="').concat(esc(x.s), '" aria-pressed="').concat(x === g, '" style="--c:').concat(subjColor(x.s), '"><span class="dot"></span>').concat(esc(x.s), "<small>").concat(say(x), "/").concat(x.ids.length, "</small></button>")).join(""), "</div>\n  ").concat(zor.length ? '<section class="block agc-z"><h2>Zorlandığın yerin temeli</h2><ul class="agc-l">'.concat(Object.values(kokler).slice(0, 3).map(({ h, l, z }) => {
    const ad = l.slice(0, 2).map((n) => "".concat(n.k, " (%").concat(agcKarne(n).p, ")")).join(" ve ");
    return '<li><button class="agc-s" data-act="agc-sec" data-k="'.concat(h.id, '"><i class="agc-i ').concat(D[h.id], '" aria-hidden="true"></i><span><strong>').concat(esc(h.k)).concat(h.ex !== u.ex ? ' <small class="agc-x">'.concat(h.ex, "</small>") : "", "</strong><span>").concat(!z ? "Henüz çalışmadın; ".concat(esc(ad), " buna dayanıyor.") : l.length ? "%".concat(agcKarne(h).p, " doğru. ").concat(esc(ad), " da buna dayanıyor; önce burayı toparla.") : "%".concat(agcKarne(h).p, " doğru. Ön koşulları tamam; konunun kendisini tekrar et."), "</span></span>").concat(I.next, "</button></li>");
  }).join(""), "</ul></section>") : "", '\n  <section class="agc-sr"><h2>').concat(bos ? "Buradan başla" : "Sıradaki konular", "</h2>").concat(sira.length ? '<div class="agc-sl">'.concat(sira.map((x) => '<button class="agc-k" data-act="agc-sec" data-k="'.concat(x.n.id, '"><strong>').concat(esc(x.n.k), "</strong><span>").concat(D[x.n.id] === "y" ? "%".concat(agcKarne(x.n).p, " doğru, sürüyor") : x.a ? "".concat(x.a, " konunun önünü açıyor") : "Ön koşulları tamam", "</span></button>")).join(""), "</div>") : '<p class="hint">'.concat(say(g) === g.ids.length ? "Bu dersin bütün konuları tamam." : "Önce zorlandığın konuları toparla; ağacın devamı onlara bağlı.", "</p>"), '</section>\n  <div class="agc-w"><div class="agc-sol"><div class="agc" style="--c:').concat(subjColor(u.s), '" aria-label="').concat(esc(u.ex + " " + u.s), ' konu ağacı" role="group"></div>\n    <p class="agc-a" aria-hidden="true">').concat(["o", "y", "s", "z", "b"].map((k) => '<span><i class="agc-i '.concat(k, '"></i>').concat(AGC_AD[k], "</span>")).join(""), '</p><div class="agc-m" hidden></div></div>\n    <aside class="block agc-p" hidden></aside></div>\n  <p class="hint">Yukarıdan aşağıya doğru ilerler; çizgi, üstteki konunun alttaki için gerektiğini gösterir. Konuya dokununca yolu ve nedenleri görünür. Kilit yoktur, istediğin konuya çalışabilirsin.</p>');
}
function agcYer(ids, W, w, cap, bos, yuk) {
  const V = agcVeri(), S = new Set(ids), ust = {}, alt = {}, sv = {};
  ids.forEach((id) => {
    ust[id] = V[id].on.filter((o2) => !o2.yum && S.has(o2.id)).map((o2) => o2.id);
    alt[id] = V[id].son.filter((x2) => S.has(x2));
  });
  const sev = (id) => id in sv ? sv[id] : sv[id] = Math.max(-1, ...ust[id].map(sev)) + 1;
  ids.forEach(sev);
  ids.forEach((id) => {
    if (!ust[id].length && alt[id].length) sv[id] = Math.max(0, Math.min(...alt[id].map((x2) => sv[x2])) - 1);
  });
  const kat = [];
  ids.forEach((id) => (kat[sv[id]] = kat[sv[id]] || []).push(id));
  const sat = [];
  kat.forEach((k, i) => {
    const n = Math.ceil(k.length / cap);
    for (let a = 0, j = 0; j < n; j++) {
      const c = Math.ceil((k.length - a) / (n - j));
      sat.push({ k: i, l: k.slice(a, a + c), ilk: !j });
      a += c;
    }
  });
  const x = {}, ara = w + bos, diz = (l, istek) => {
    const s = l.slice().sort((a, b) => istek[a] - istek[b] || V[a].i - V[b].i), g = [];
    s.forEach((id, i2) => {
      g.push({ t: istek[id] - i2 * ara, n: 1 });
      while (g.length > 1 && g[g.length - 2].t > g[g.length - 1].t) {
        const b = g.pop(), a = g[g.length - 1];
        a.t = (a.t * a.n + b.t * b.n) / (a.n + b.n);
        a.n += b.n;
      }
    });
    let i = 0;
    g.forEach((b) => {
      for (let j = 0; j < b.n; j++, i++) x[s[i]] = Math.min(Math.max(b.t + i * ara, w / 2 + i * ara), W - w / 2 - (s.length - 1 - i) * ara);
    });
  };
  sat.forEach((r) => {
    const e = {};
    r.l.forEach((id, i) => {
      e[id] = W / 2 + (i - (r.l.length - 1) / 2) * ara;
    });
    diz(r.l, e);
  });
  const ort = (l) => l.reduce((a, b) => a + x[b], 0) / l.length;
  for (let t = 0; t < 5; t++) {
    (t % 2 ? sat.slice().reverse() : sat).forEach((r) => {
      const e = {};
      r.l.forEach((id) => {
        const k = t % 2 ? alt[id] : ust[id];
        e[id] = k.length ? ort(k) : x[id];
      });
      diz(r.l, e);
    });
  }
  let y = 12;
  const o = {};
  sat.forEach((r, i) => {
    if (i) y += r.ilk ? 38 : 24;
    const h = Math.max(...r.l.map(yuk));
    r.l.forEach((id) => {
      o[id] = { x: x[id], y: y + (h - yuk(id)) / 2, h: yuk(id), r: i };
    });
    r.y = y;
    r.h = h;
    y += h;
  });
  return { y: o, H: y + 8, ust, sat, w, bos };
}
function agcCizgi(P, a, b) {
  const p = P.y[a], q = P.y[b], r = (v) => Math.round(v * 10) / 10;
  let x = p.x, y = p.y + p.h, d = "M".concat(r(x), " ").concat(r(y));
  const git = (x2, y2) => {
    const k = Math.max(8, (y2 - y) * 0.5);
    d += "C".concat(r(x), " ").concat(r(y + k), " ").concat(r(x2), " ").concat(r(y2 - k), " ").concat(r(x2), " ").concat(r(y2));
    x = x2;
    y = y2;
  };
  for (let i = p.r + 1; i < q.r; i++) {
    const s = P.sat[i], t = x + (q.x - x) * (i - p.r) / (q.r - p.r), m = P.w / 2 + 3, ad = [t].concat(...s.l.map((id) => [P.y[id].x - P.w / 2 - P.bos / 2, P.y[id].x + P.w / 2 + P.bos / 2])).filter((v) => s.l.every((id) => Math.abs(P.y[id].x - v) >= m)).sort((u, v) => Math.abs(u - t) - Math.abs(v - t))[0];
    if (ad === void 0) continue;
    git(ad, s.y);
    d += "V".concat(r(s.y + s.h));
    y = s.y + s.h;
  }
  git(q.x, q.y);
  return d;
}
function agcKur() {
  const el = $(".agc");
  if (!el) return;
  const u = ui.agc, V = agcVeri(), D = AGC.D, g = agcDersler().find((x) => x.ex === u.ex && x.s === u.s);
  if (!g) return;
  const W = el.clientWidth;
  if (!W) return;
  AGC.en = W;
  const hayalet = [...new Set([].concat(...g.ids.map((id) => V[id].on.filter((o) => !o.yum && !g.ids.includes(o.id)).map((o) => o.id))))], ids = hayalet.concat(g.ids).sort((a, b) => V[a].i - V[b].i), dar = W < 440, bos = dar ? 8 : 16, cap = Math.max(2, Math.floor((W + bos) / ((dar ? 102 : 132) + bos))), w = Math.floor(Math.min(dar ? 128 : 160, (W - bos * (cap - 1)) / cap));
  const td = topicsDone(), rozet = (id) => {
    const t = agcKarne(V[id]);
    return D[id] === "o" ? '<em class="ok">'.concat(I.check, "</em>") : D[id] === "z" || D[id] === "y" ? "<em>%".concat(t.p, "</em>") : D[id] === "s" ? '<em class="nk"></em>' : "";
  };
  el.innerHTML = '<svg aria-hidden="true"></svg>' + ids.map((id) => '<button class="agc-n '.concat(D[id]).concat(hayalet.includes(id) ? " gh" : "", '" data-act="agc-sec" data-k="').concat(id, '" style="width:').concat(w, 'px" aria-label="').concat(esc(V[id].k), ", ").concat(AGC_AD[D[id]].toLocaleLowerCase("tr")).concat(V[id].on.some((o) => !o.yum) ? ". Ön koşulu: " + esc(V[id].on.filter((o) => !o.yum).map((o) => V[o.id].k).join(", ")) : "", '"><span lang="tr">').concat(esc(V[id].k), "</span>").concat(hayalet.includes(id) ? "<small>".concat(V[id].ex, "</small>") : "").concat(rozet(id), "</button>")).join("");
  const B = {};
  $$(".agc-n", el).forEach((b) => {
    B[b.dataset.k] = b;
  });
  const Y = {};
  ids.forEach((id) => {
    Y[id] = B[id].offsetHeight;
  });
  const P = AGC.P = agcYer(ids, W, w, cap, bos, (id) => Y[id]);
  ids.forEach((id) => {
    const p = P.y[id];
    B[id].style.left = Math.round(p.x - w / 2) + "px";
    B[id].style.top = Math.round(p.y) + "px";
  });
  el.style.height = Math.round(P.H) + "px";
  el.firstChild.innerHTML = [].concat(...ids.map((id) => P.ust[id].map((a) => '<path data-a="'.concat(a, '" data-b="').concat(id, '" d="').concat(agcCizgi(P, a, id), '"/>')))).join("");
  ids.slice().sort((a, b) => P.y[a].r - P.y[b].r || P.y[a].x - P.y[b].x).forEach((id) => el.appendChild(B[id]));
  const gen = el.closest(".agc-w").clientWidth >= 860;
  $(".agc-w").classList.toggle("gen", gen);
  if (gen && el.clientWidth !== W && !AGC.don) {
    AGC.don = true;
    agcKur();
    AGC.don = false;
    return;
  }
  if (AGC.id && !B[AGC.id]) AGC.id = "";
  agcBoya();
  agcPano();
  return td;
}
function agcBoya() {
  const el = $(".agc");
  if (!el) return;
  const id = AGC.id, on = id ? agcKume(id, "on") : /* @__PURE__ */ new Set(), son = id ? agcKume(id, "son") : /* @__PURE__ */ new Set();
  el.classList.toggle("sec", !!id);
  $$(".agc-n", el).forEach((b) => {
    const k = b.dataset.k;
    b.classList.toggle("on", k === id);
    b.classList.toggle("yol", k === id || on.has(k) || son.has(k));
    if (k === id) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  });
  $$(".agc > svg path").forEach((p) => {
    const { a, b } = p.dataset, u = (b === id || on.has(b)) && on.has(a), t = (a === id || son.has(a)) && son.has(b);
    p.setAttribute("class", u ? "ust" : t ? "alt" : "");
  });
}
const agcKart = (n) => '<h2 class="agc-h">'.concat(esc(n.k), "</h2>").concat(ihGovde(n.s + "|" + n.k, n));
function agcPano() {
  const p = $(".agc-p"), m = $(".agc-m");
  if (!p) return;
  const gen = $(".agc-w").classList.contains("gen"), n = agcVeri()[AGC.id];
  p.hidden = !gen;
  m.hidden = gen || !n;
  if (!gen) {
    if (n) m.innerHTML = "<span><strong>".concat(esc(n.k), "</strong><span>").concat(esc(agcSoz(n, AGC.D[n.id])), '</span></span><button class="btn primary sm" data-act="agc-kart" data-k="').concat(n.id, '">Ayrıntı</button>');
    return;
  }
  p.innerHTML = n ? agcKart(n) : '<h2 class="agc-h">Bir konu seç</h2><p>Seçtiğin konunun ön koşulları, nedenleri ve önünü açtığı konular burada görünür.</p>';
}
function agcSec(id, odak) {
  const acik = !!sheetEl;
  const n = agcVeri()[id], u = ui.agc;
  if (!n) return;
  const el = $(".agc");
  if (!el) {
    ihSheet(n.s + "|" + n.k, n.ex);
    return;
  }
  const L = agcDersler(), kendi = L.some((g) => g.ids.includes(id));
  if (!$$(".agc-n", el).some((b2) => b2.dataset.k === id) && kendi) {
    if (sheetEl) closeSheet();
    ui.agc = { ex: n.ex, s: n.s };
    AGC.id = id;
    agcSakla();
    render();
  } else if (kendi || $$(".agc-n", el).some((b2) => b2.dataset.k === id)) AGC.id = id;
  agcBoya();
  agcPano();
  const b = $$(".agc-n").find((x) => x.dataset.k === id), gen = $(".agc-w").classList.contains("gen");
  if (b && odak !== false) {
    const r = b.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight - (gen ? 20 : 190)) b.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  }
  if (!gen && acik) ihSheet(n.s + "|" + n.k, n.ex);
}
const agcSakla = () => {
  try {
    localStorage.setItem("dersozetim.agac", JSON.stringify(ui.agc));
  } catch (e) {
  }
};
function agcTaze() {
  DB.save();
  const n = agcVeri()[AGC.kart];
  if (route.page === "ilerleme") render();
  const b = sheetEl && $(".sheet-body", sheetEl);
  if (b && n && $(".agc-b", b)) b.innerHTML = ihGovde(n.s + "|" + n.k, n);
}
function agcOner(ekle) {
  if (isTeacher()) return;
  const D = AGC.D = agcDurumlar(), L = agcDersler(), ids = [].concat(...L.map((g2) => g2.ids)), V = agcVeri(), zor = ids.filter((x) => D[x] === "z").map((x) => ({ n: V[x], k: agcKok(x, D) })).filter((x) => x.k).sort((a, b) => agcKarne(a.n).p - agcKarne(b.n).p)[0];
  if (zor) {
    const h = zor.k.n;
    ekle("kok" + h.id, 56, "".concat(zor.n.k, " konusunda zorlanıyorsun (%").concat(agcKarne(zor.n).p, "). ").concat(zor.k.z ? "Temelindeki ".concat(h.k, " de oturmamış (%").concat(agcKarne(h).p, ").") : "Temelindeki ".concat(h.k, " konusunu henüz çalışmamışsın."), " Önce onu toparlayalım mı?"), "Yolunu göster", "kc-git", "#/ilerleme/agac/" + h.id);
    return;
  }
  const td = topicsDone(), bit = Object.keys(td).filter((x) => V[x]);
  if (bit.length < 3) return;
  const w = DB.week(thisWeek()), prog = new Set((w ? w.tasks : []).map((t) => t.topic ? topicSlug(t.subject, t.topic) : "")), son = V[bit.sort((a, b) => td[b] > td[a] ? 1 : -1)[0]], g = L.find((x) => x.ids.includes(son.id)) || L[0], s = agcSira(g.ids, D).find((x) => !prog.has(topicSlug(x.n.s, x.n.k)) && x.a);
  if (s) ekle("sira" + s.n.id, 26, "".concat(s.n.s, " dersinde sıradaki konun ").concat(s.n.k, ": ön koşulları tamam, ").concat(s.a, " konunun önünü açıyor."), "Ağaçta gör", "kc-git", "#/ilerleme/agac/" + s.n.id);
}
Object.assign(ACT, {
  "agc-d": (el) => {
    ui.agc = { ex: el.dataset.ex, s: el.dataset.s };
    AGC.id = "";
    agcSakla();
    const x = $(".agc-ds"), sol = x ? x.scrollLeft : 0, ex = el.dataset.ex, s = el.dataset.s, y = scrollY;
    render();
    const z = $(".agc-ds");
    if (z) {
      z.scrollLeft = sol;
      const b = $$(".fchip", z).find((q) => q.dataset.s === s);
      if (b) {
        const r = b.getBoundingClientRect(), k = z.getBoundingClientRect();
        if (r.left < k.left || r.right > k.right) b.scrollIntoView({ block: "nearest", inline: "center" });
        if (el.classList.contains("fchip")) b.focus({ preventScroll: true });
        else {
          const e = $$(".agc-e .seg-b").find((q) => q.dataset.ex === ex);
          if (e) e.focus({ preventScroll: true });
        }
      }
    }
    scrollTo(0, y);
  },
  "agc-sec": (el) => {
    const b = el.closest(".agc"), k = el.dataset.k;
    if (b && AGC.id === k && !$(".agc-w").classList.contains("gen")) {
      ACT["agc-kart"](el);
      return;
    }
    agcSec(k, !b);
  },
  "agc-kart": (el) => {
    const n = agcVeri()[el.dataset.k];
    ihSheet(n.s + "|" + n.k, n.ex);
  },
  "agc-hepsi": (el) => {
    const id = el.dataset.k, td = topicsDone(), y = [id, ...agcKume(id, "on")].filter((x) => !td[x]);
    y.forEach((x) => {
      td[x] = "1";
    });
    agcTaze();
    toast("".concat(y.length, " konu bitti olarak işaretlendi."), { label: "Geri al", fn: () => {
      y.forEach((x) => {
        if (topicsDone()[x] === "1") delete topicsDone()[x];
      });
      agcTaze();
    } });
  }
});
document.addEventListener("change", (e) => {
  const t = e.target;
  if (!t.matches || !t.matches("input[data-agc]")) return;
  const td = topicsDone(), id = t.dataset.agc;
  if (t.checked) td[id] = dayKey();
  else delete td[id];
  agcTaze();
  const y = $$("input[data-agc]").find((x) => x.dataset.agc === id);
  if (y) y.focus({ preventScroll: true });
});
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest(".agc");
  if (a && !e.target.closest(".agc-n") && AGC.id) {
    AGC.id = "";
    agcBoya();
    agcPano();
  }
});
document.addEventListener("keydown", (e) => {
  const b = e.target.closest && e.target.closest(".agc-n");
  if (!b || !/^Arrow/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey || !AGC.P) return;
  const Y = AGC.P.y, k = b.dataset.k, p = Y[k], yan = /Left|Right/.test(e.key), yon = /Left|Up/.test(e.key) ? -1 : 1;
  const l = Object.keys(Y).filter((x) => x !== k && (yan ? Y[x].r === p.r && (Y[x].x - p.x) * yon > 0 : (Y[x].r - p.r) * yon > 0)).sort((x, y) => yan ? Math.abs(Y[x].x - p.x) - Math.abs(Y[y].x - p.x) : Math.abs(Y[x].r - p.r) - Math.abs(Y[y].r - p.r) || Math.abs(Y[x].x - p.x) - Math.abs(Y[y].x - p.x));
  if (l[0]) {
    e.preventDefault();
    const h = $$(".agc-n").find((x) => x.dataset.k === l[0]);
    if (h) {
      h.focus({ preventScroll: true });
      h.scrollIntoView({ block: "nearest" });
    }
  }
});
let agcRt = 0;
window.addEventListener("resize", () => {
  if (!$(".agc")) return;
  clearTimeout(agcRt);
  agcRt = setTimeout(() => {
    const el = $(".agc");
    if (el && el.clientWidth !== AGC.en) agcKur();
  }, 120);
});
