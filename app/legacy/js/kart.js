/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const KT_STEPS = [1, 3, 7, 21];
const KT_NEW = 10;
const KT = { deck: null, q: [], i: 0, show: false, done: 0, ok: 0, start: 0 };
const ktToday = () => Math.round((/* @__PURE__ */ new Date(dayKey() + "T12:00:00")).getTime() / 864e5);
function ktStore() {
  const c = DB.d.cards = DB.d.cards || {};
  c.p = c.p || {};
  c.mine = c.mine || [];
  c.nd = c.nd || {};
  return c;
}
let ktDecksCache = null;
function ktDecks() {
  if (ktDecksCache && ktDecksCache.n === Object.keys(LIB.summaries || {}).length && ktDecksCache.m === ktStore().mine.length) return ktDecksCache.list;
  const F = {}, T = {};
  Object.values(LIB.summaries || {}).forEach((s) => {
    const sm = s.summary || {}, sub = s.subject || "Diğer", name = s.name || sm.title || "";
    (sm.formulas || []).forEach((f, i) => {
      if (!f || !f.formula) return;
      (F[sub] = F[sub] || []).push({ id: "f:".concat(s.slug, ":").concat(i), front: f.name || name, sub: name, back: f.formula, note: f.note || "", mono: true });
    });
    (sm.terms || []).forEach((t, i) => {
      if (!t || !t.term || !t.definition) return;
      (T[sub] = T[sub] || []).push({ id: "t:".concat(s.slug, ":").concat(i), front: t.term, sub: name, back: t.definition });
    });
  });
  const list = [];
  Object.keys(F).sort((a, b) => subjRank(a) - subjRank(b)).forEach((sub) => list.push({ id: "f-" + slugify(sub), name: sub + " formülleri", kind: "Formül", sub, cards: F[sub] }));
  list.push({ id: "tarih", name: "Tarih: olaylar ve yıllar", kind: "Tarih", sub: "Tarih", cards: KD_HIST.map(([e, y, n], i) => ({ id: "h:" + i, front: e, ask: "Hangi yıl?", back: String(y), note: n })) });
  list.push({ id: "ydt", name: "YDT kelimeleri", kind: "Kelime", sub: "İngilizce", cards: KD_WORDS.map(([w, m]) => ({ id: "w:" + w, front: w, back: m, lang: "en" })) });
  Object.keys(T).sort((a, b) => subjRank(a) - subjRank(b)).forEach((sub) => list.push({ id: "t-" + slugify(sub), name: sub + " terimleri", kind: "Terim", sub, cards: T[sub] }));
  list.push({ id: "mine", name: "Kendi kartların", kind: "Senin", sub: "", cards: ktStore().mine.map((c) => ({ id: "m:" + c.id, front: c.front, back: c.back, sub: c.subject || "" })) });
  ktDecksCache = { n: Object.keys(LIB.summaries || {}).length, m: ktStore().mine.length, list };
  return list;
}
const ktDeck = (id) => ktDecks().find((d) => d.id === id);
function ktStats(d) {
  const p = ktStore().p, t = ktToday();
  let due = 0, seen = 0, learned = 0;
  d.cards.forEach((c) => {
    const x = p[c.id];
    if (!x) return;
    seen++;
    if (x[1] <= t) due++;
    if (x[0] >= 3) learned++;
  });
  const nd = ktStore().nd[d.id], usedNew = nd && nd[0] === t ? nd[1] : 0;
  return { due, fresh: Math.min(KT_NEW - usedNew, d.cards.length - seen), seen, learned, total: d.cards.length };
}
function ktDueAll() {
  return ktDecks().reduce((n, d) => n + ktStats(d).due, 0);
}
function ktStart(id) {
  const d = ktDeck(id);
  if (!d) return;
  const p = ktStore().p, t = ktToday(), st = ktStats(d);
  const due = d.cards.filter((c) => p[c.id] && p[c.id][1] <= t);
  const fresh = d.cards.filter((c) => !p[c.id]).slice(0, Math.max(0, st.fresh));
  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  Object.assign(KT, { deck: id, q: shuffle(due).concat(fresh.map((c) => Object.assign({ isNew: true }, c))), i: 0, show: false, done: 0, ok: 0, start: Date.now() });
}
function ktAnswer(ok) {
  const c = KT.q[KT.i];
  if (!c) return;
  const s = ktStore(), t = ktToday(), x = s.p[c.id];
  if (c.isNew && !c.counted) {
    const nd = s.nd[KT.deck];
    s.nd[KT.deck] = [t, (nd && nd[0] === t ? nd[1] : 0) + 1];
    c.counted = true;
  }
  if (ok) {
    const box = c.missed ? 1 : Math.min(KT_STEPS.length, (x ? x[0] : 0) + 1);
    s.p[c.id] = [box, t + KT_STEPS[box - 1]];
    KT.ok += c.missed ? 0 : 1;
  } else {
    s.p[c.id] = [0, t + 1];
    if (!c.missed) {
      c.missed = true;
      KT.q.push(c);
    }
  }
  KT.done++;
  KT.i++;
  KT.show = false;
  bump(dayKey(), "kart", 1);
  DB.save();
  if (KT.i >= KT.q.length && typeof celebrate === "function") celebrate();
  render();
}
function ktCardHTML(c, d) {
  const back = c.mono ? '<p class="kt-back mono">'.concat(esc(c.back), "</p>").concat(c.note ? '<p class="kt-note">'.concat(esc(c.note), "</p>") : "") : '<p class="kt-back">'.concat(esc(c.back), "</p>").concat(c.note ? '<p class="kt-note">'.concat(esc(c.note), "</p>") : "");
  return '<div class="kt-card'.concat(KT.show ? " flip" : "", '" style="--c:').concat(subjColor(d.sub || "Matematik"), '">\n    <p class="kt-kind">').concat(esc(d.kind)).concat(c.sub ? " · " + esc(c.sub) : "").concat(c.isNew && !c.missed ? " · <b>yeni</b>" : c.missed ? " · tekrar" : "", '</p>\n    <p class="kt-front"').concat(c.lang ? ' lang="'.concat(c.lang, '"') : "", ">").concat(esc(c.front), "</p>").concat(c.ask ? '<p class="kt-ask">'.concat(esc(c.ask), "</p>") : d.kind === "Formül" ? '<p class="kt-ask">Formülü hatırla</p>' : d.kind === "Kelime" ? '<p class="kt-ask">Türkçesi?</p>' : "", "\n    ").concat(KT.show ? '<div class="kt-ans">'.concat(back, "</div>") : "", "</div>");
}
function ktStudy(id) {
  const d = ktDeck(id);
  if (!d) return emptyBlock("Deste bulunamadı", "", '<a class="btn" href="#/kartlar">Kartlar</a>');
  if (KT.deck !== id) ktStart(id);
  const head = '<header class="page-head slim"><a class="back" href="#/kartlar">'.concat(I.back, 'Kartlar</a><span class="hint">').concat(Math.min(KT.i + 1, KT.q.length), "/").concat(KT.q.length, '</span></header><h1 class="page-title">').concat(esc(d.name), "</h1>");
  if (!KT.q.length) {
    const st = ktStats(d);
    return head + emptyBlock("Bugünlük bu deste bitti", st.seen < st.total ? "Yarın ".concat(KT_NEW, " yeni kart daha açılır. Tekrar zamanı gelen kartlar da burada olur.") : "Bütün kartları gördün; tekrar zamanı gelince burada olacaklar.", '<a class="btn primary" href="#/kartlar">Başka deste</a>');
  }
  if (KT.i >= KT.q.length) {
    const st = ktStats(d);
    return head + '<section class="qz-res big win">'.concat(mascotSVG("happy", 64), '<div><p class="qz-big">Bitti!</p><p>').concat(KT.q.filter((c2) => !c2.missed).length ? "".concat(KT.ok, " kartı ilk seferde bildin.") : "", " ").concat(st.learned ? "Bu destede ".concat(st.learned, " kart iyice yerleşti.") : "", ' Yarın tekrar zamanı gelenler seni bekleyecek.</p></div></section>\n      <div class="row"><a class="btn primary" href="#/kartlar">Kartlar</a><button class="btn" data-act="kt-again">Yeniden karıştır</button></div>');
  }
  const c = KT.q[KT.i];
  return head + '<div class="kt-prog"><span style="width:'.concat(Math.round(KT.i / KT.q.length * 100), '%"></span></div>\n    ').concat(ktCardHTML(c, d), '\n    <div class="kt-btns">').concat(KT.show ? '<button class="btn kt-no" data-act="kt-no">Bilemedim</button><button class="btn primary kt-yes" data-act="kt-yes">Bildim</button>' : '<button class="btn primary kt-show" data-act="kt-show">Cevabı göster</button>', '</div>\n    <p class="hint kt-tip">').concat(KT.show ? "Dürüst ol: bilemediğin kart yarın yine gelir, bildiğin 1-3-7-21 gün arayla seyrekleşir." : "Önce kafanda cevapla, sonra çevir.", "</p>");
}
function ktMine() {
  const mine = ktStore().mine;
  return '<section class="block"><div class="block-head"><h2>Kendi kartların</h2><button class="btn sm primary" data-act="kt-add">Kart ekle</button></div>\n    '.concat(mine.length ? '<ul class="kt-mine">'.concat(mine.map((c) => "<li><span><strong>".concat(esc(c.front), "</strong><span>").concat(esc(c.back), '</span></span><button class="icon-btn" data-act="kt-del" data-id="').concat(esc(c.id), '" aria-label="Kartı sil">').concat(I.trash || "×", "</button></li>")).join(""), "</ul>") : '<p class="hint">Aklında kalmayan bir formülü, kelimeyi ya da tanımı kart yap; ön yüzüne soruyu, arkasına cevabı yaz.</p>', "</section>");
}
function kartlarView() {
  const arg = route.arg || "";
  if (arg && arg !== "benim") return ktStudy(arg);
  const decks = ktDecks(), due = ktDueAll();
  const row = (d) => {
    const s = ktStats(d), todo = s.due + Math.max(0, s.fresh);
    return '<li><a class="kt-deck" href="#/kartlar/'.concat(d.id, '" style="--c:').concat(subjColor(d.sub || "Matematik"), '"><span class="kt-dot" aria-hidden="true"></span>\n      <span class="cl-b"><strong>').concat(esc(d.name), "</strong><span>").concat(s.total, " kart").concat(s.seen ? " · ".concat(s.learned, " yerleşti") : "", "</span></span>\n      ").concat(todo ? '<span class="kt-todo'.concat(s.due ? " due" : "", '">').concat(s.due ? s.due + " tekrar" : "").concat(s.due && s.fresh > 0 ? " + " : "").concat(s.fresh > 0 ? s.fresh + " yeni" : "", "</span>") : '<span class="hint">tamam</span>').concat(I.next, "</a></li>");
  };
  const fixed = decks.filter((d) => d.kind === "Formül" || d.kind === "Tarih" || d.kind === "Kelime"), terms = decks.filter((d) => d.kind === "Terim"), mine = decks.find((d) => d.id === "mine");
  return "".concat(typeof defterHead === "function" ? defterHead() : '<header class="page-head"><h1>Defter</h1></header>').concat(typeof defterSeg === "function" ? defterSeg("kartlar") : "", '\n    <section class="wrong-hero kt-hero"><div><p class="wh-n">').concat(due, '</p><p class="wh-l">').concat(due ? "kart bugün tekrar bekliyor" : "bugün tekrar bekleyen kart yok", '</p></div><p class="hint">Formüller ve terimler kendi konu özetlerinden geliyor. Her desteden günde ').concat(KT_NEW, ' yeni kart açılır.</p></section>\n    <section class="block"><div class="block-head"><h2>Desteler</h2></div><ul class="kt-decks">').concat(fixed.map(row).join("")).concat(mine.cards.length ? row(mine) : "", "</ul></section>\n    ").concat(terms.length ? '<section class="block"><div class="block-head"><h2>Terimler</h2></div><ul class="kt-decks">'.concat(terms.map(row).join(""), "</ul></section>") : "", "\n    ").concat(ktMine());
}
function ktAddSheet() {
  const box = openSheet("Kart ekle", '<label class="f-h" for="kt-f">Ön yüz (soru)</label><input id="kt-f" class="input" maxlength="160" placeholder="Örn. Ohm yasası">\n    <label class="f-h" for="kt-b">Arka yüz (cevap)</label><textarea id="kt-b" class="input" rows="3" maxlength="400" placeholder="Örn. V = I · R"></textarea>\n    <label class="f-h" for="kt-s">Ders <span class="f-opt">isteğe bağlı</span></label><input id="kt-s" class="input" maxlength="40" placeholder="Örn. Fizik">\n    <p class="err" id="kt-e" role="alert"></p><div class="row"><button class="btn primary" id="kt-go">Ekle</button></div>');
  $("#kt-go", box).addEventListener("click", () => {
    const f = $("#kt-f", box).value.trim(), b = $("#kt-b", box).value.trim();
    if (!f || !b) {
      $("#kt-e", box).textContent = "İki yüzü de doldur.";
      return;
    }
    ktStore().mine.push({ id: newId(), front: f, back: b, subject: $("#kt-s", box).value.trim() });
    ktDecksCache = null;
    DB.save();
    closeSheet();
    render();
    toast("Kart eklendi; yarın değil bugün soracağım.");
  });
}
function ktTodayCard() {
  const n = ktDueAll();
  if (!n) return "";
  return '<a class="qz-today" href="#/kartlar"><span class="qz-ic kt-ic" aria-hidden="true">'.concat(I.cards || '<svg viewBox="0 0 24 24"><rect x="4" y="6" width="13" height="15" rx="2"/><path d="M8 3h10a2 2 0 0 1 2 2v12"/></svg>', '</span><span class="qz-tb"><strong>').concat(n, " ezber kartı tekrar bekliyor</strong><span>Birkaç dakikada bitir; tekrar edilmeyen bilgi unutulur.</span></span>").concat(I.next, "</a>");
}
VIEWS.kartlar = kartlarView;
document.addEventListener("keydown", (e) => {
  if (route.page !== "kartlar" || !route.arg || route.arg === "benim" || sheetEl || /input|textarea|select/i.test(e.target.tagName || "")) return;
  if (e.key === " " || e.key === "Enter") {
    if (!KT.show && KT.q[KT.i]) {
      e.preventDefault();
      KT.show = true;
      render();
    }
  } else if (KT.show && (e.key === "ArrowRight" || e.key === "2")) {
    e.preventDefault();
    ktAnswer(true);
  } else if (KT.show && (e.key === "ArrowLeft" || e.key === "1")) {
    e.preventDefault();
    ktAnswer(false);
  }
});
window.addEventListener("hashchange", () => {
  if (!/^#\/kartlar\/./.test(location.hash)) KT.deck = null;
});
Object.assign(ACT, {
  "kt-show": () => {
    KT.show = true;
    render();
  },
  "kt-yes": () => ktAnswer(true),
  "kt-no": () => ktAnswer(false),
  "kt-again": () => {
    const d = ktDeck(KT.deck);
    if (d) {
      KT.q = KT.q.map((c) => Object.assign({}, c, { missed: false, isNew: false })).sort(() => Math.random() - 0.5);
      Object.assign(KT, { i: 0, show: false, done: 0, ok: 0 });
      render();
    }
  },
  "kt-add": () => ktAddSheet(),
  "kt-del": (el) => {
    const s = ktStore();
    s.mine = s.mine.filter((c) => c.id !== el.dataset.id);
    delete s.p["m:" + el.dataset.id];
    ktDecksCache = null;
    DB.save();
    render();
  }
});
