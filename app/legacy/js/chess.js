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
const CPIECE = {
  p: '<path d="M20 7a5.3 5.3 0 0 1 3.7 9.1c.4 4.4 4 7.300 4.500 12.900H11.800c.5-5.600 4.100-8.500 4.500-12.900A5.300 5.300 0 0 1 20 7Z"/><path d="M10 29h20a1.500 1.500 0 0 1 1.500 1.500V34h-23v-3.500A1.500 1.500 0 0 1 10 29Z"/>',
  r: '<path d="M10.500 7.500h4.600v3h2.600v-3h4.600v3h2.600v-3h4.600v7.200l-3 2.800V27H13.500V17.500l-3-2.800Z"/><path d="M11.500 27h17l1.300 3.500h1.700V34h-23v-3.500h1.700Z"/><path class="ci" d="M13.500 17.500h13"/>',
  n: '<path d="M12.800 29c.3-5.500 5-7 6-11.200-2 1-3.600 3.300-6 4.200-1.600.6-3.900.300-4.600-1.700-.600-1.800 1-3.200 2-4.700 1-1.600 1.600-3.200 2.600-4.500 1-1.400 1.800-1.800 2-4.600l3.100 2.100c7.200-.200 12.100 5.400 12.100 13.400 0 2.900-.600 4.900-1 7Z"/><path d="M11 29h19a1.500 1.500 0 0 1 1.500 1.500V34h-23v-3.500c0-1 1.600-1.500 2.500-1.500Z"/><circle class="cd" cx="16.800" cy="13.800" r="1.200"/><path class="ci" d="M22.500 10.500c3.600 2 5 5.500 5 9.500"/>',
  b: '<path d="M20 4.500a2.500 2.500 0 0 1 1.700 4.300c4 2.700 6.300 6.500 6.300 10.200 0 3-1.600 5.300-3.500 6.500h-9C13.600 24.300 12 22 12 19c0-3.700 2.300-7.500 6.300-10.200A2.500 2.500 0 0 1 20 4.500Z"/><path d="M14.500 25.500h11l1.700 5h4.300V34h-23v-3.500h4.300Z"/><path class="ci" d="M20 13v7.500M16.500 16.700h7"/>',
  q: '<path d="M11.500 26 7.300 12.300l6.200 6 2.200-9.800 4.300 8.800 4.300-8.800 2.200 9.800 6.200-6L28.500 26Z"/><circle cx="7.300" cy="11" r="2.100"/><circle cx="15.600" cy="7.300" r="2.100"/><circle cx="24.400" cy="7.300" r="2.100"/><circle cx="32.700" cy="11" r="2.100"/><path d="M11.500 26h17l1.300 4.500h1.700V34h-23v-3.500h1.700Z"/>',
  k: '<path d="M18.300 3.500h3.400v2.600h2.600v3.200h-2.600v3h-3.400v-3h-2.600V6.100h2.600Z"/><path d="M20 14.500c2.400-3.800 11.500-3.700 11.500 2.500 0 3.800-3 6.300-4 9h-15c-1-2.700-4-5.200-4-9 0-6.200 9.100-6.300 11.500-2.500Z"/><path d="M12.500 26h15l1.500 4.500h2.500V34h-23v-3.500H11Z"/><path class="ci" d="M20 14.500V26"/>'
};
const cpSVG = (t, c) => '<svg class="cp '.concat(c, '" viewBox="0 0 40 40" aria-hidden="true">').concat(CPIECE[t], "</svg>");
const CNAME = { k: "Şah", q: "Vezir", r: "Kale", b: "Fil", n: "At", p: "Piyon" };
const FILES = "abcdefgh";
const trSan = (s) => String(s || "").replace(/[KQRBN]/g, (c) => ({ K: "Ş", Q: "V", R: "K", B: "F", N: "A" })[c]);
const sqColor = (sq) => (FILES.indexOf(sq[0]) + Number(sq[1])) % 2 === 0 ? "light" : "dark";
const ACILIS = [
  ["e4 e5 Nf3 Nc6 Bc4", "İtalyan Açılışı"],
  ["e4 e5 Nf3 Nc6 Bc4 Bc5", "İtalyan Açılışı, Giuoco Piano"],
  ["e4 e5 Nf3 Nc6 Bc4 Nf6", "İki At Savunması"],
  ["e4 e5 Nf3 Nc6 Bb5", "İspanyol Açılışı"],
  ["e4 e5 Nf3 Nc6 d4", "İskoç Açılışı"],
  ["e4 e5 Nf3 Nf6", "Petrov Savunması"],
  ["e4 e5 Nf3 d6", "Philidor Savunması"],
  ["e4 e5 f4", "Şah Gambiti"],
  ["e4 e5 Nc3", "Viyana Açılışı"],
  ["e4 e5 Bc4", "Fil Açılışı"],
  ["e4 e5 Qh5", "Çoban matı denemesi"],
  ["e4 e5", "Açık Oyun"],
  ["e4 c5", "Sicilya Savunması"],
  ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "Sicilya, Najdorf"],
  ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", "Sicilya, Ejder"],
  ["e4 e6", "Fransız Savunması"],
  ["e4 c6", "Caro-Kann Savunması"],
  ["e4 d5", "İskandinav Savunması"],
  ["e4 d6", "Pirc Savunması"],
  ["e4 g6", "Modern Savunma"],
  ["e4 Nf6", "Alehin Savunması"],
  ["d4 d5 c4", "Vezir Gambiti"],
  ["d4 d5 c4 e6", "Reddedilen Vezir Gambiti"],
  ["d4 d5 c4 c6", "Slav Savunması"],
  ["d4 d5 c4 dxc4", "Kabul Edilen Vezir Gambiti"],
  ["d4 d5 Bf4", "Londra Sistemi"],
  ["d4 d5 Nf3 Nf6 Bf4", "Londra Sistemi"],
  ["d4 Nf6 Bf4", "Londra Sistemi"],
  ["d4 Nf6 c4 g6 Nc3 Bg7", "Şah Hint Savunması"],
  ["d4 Nf6 c4 g6 Nc3 d5", "Grünfeld Savunması"],
  ["d4 Nf6 c4 e6 Nc3 Bb4", "Nimzo-Hint Savunması"],
  ["d4 Nf6 c4 e6 Nf3 b6", "Vezir Hint Savunması"],
  ["d4 Nf6 c4 c5", "Benoni Savunması"],
  ["d4 Nf6", "Hint Savunması"],
  ["d4 f5", "Hollanda Savunması"],
  ["d4 d5", "Kapalı Oyun"],
  ["c4", "İngiliz Açılışı"],
  ["Nf3 d5 g3", "Şah Hint Atağı"],
  ["Nf3", "Réti Açılışı"],
  ["f4", "Bird Açılışı"],
  ["b3", "Larsen Açılışı"]
].map((a) => [a[0].split(" "), a[1]]);
function openingOf(h) {
  let b = null;
  ACILIS.forEach((a) => {
    if (a[0].length <= h.length && (!b || a[0].length > b[0].length) && a[0].every((m, i) => m === h[i])) b = a;
  });
  return b ? b[1] : "";
}
const chessData = () => {
  const c = DB.d.chess || (DB.d.chess = {});
  c.done = c.done || {};
  c.puz = c.puz || {};
  c.vs = c.vs || { level: "orta", color: "w" };
  c.stats = c.stats || { w: 0, l: 0, d: 0 };
  return c;
};
I.knight = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 20h11M8 20c0-4 2-5 3.5-7.5L9 12l-2 1.5L5.5 11 9 6.5C10 5 11.5 4 13.5 4c3 0 5 2.5 5 6v10"/><circle cx="12.5" cy="7.5" r=".6" fill="currentColor"/></svg>';
let CHL = null;
function chessLib() {
  if (CHL) return Promise.resolve(CHL);
  return loadScript("vendor/chess.min.js", "ChessJS").then(() => CHL = window.ChessJS.Chess);
}
const CAI = { w: null, n: 0, wait: {} };
function aiAsk(q, ms) {
  if (!CAI.w) {
    CAI.w = new Worker((window.__DO_LEGACY ? "legacy/" : "") + "js/chess-ai.js");
    CAI.w.onmessage = (e) => {
      const f = CAI.wait[e.data.id];
      if (f) {
        delete CAI.wait[e.data.id];
        f(e.data);
      }
    };
    CAI.w.onerror = () => {
      Object.keys(CAI.wait).forEach((k) => {
        CAI.wait[k]({ error: true });
        delete CAI.wait[k];
      });
      CAI.w = null;
    };
  }
  const id = ++CAI.n;
  return new Promise((res) => {
    CAI.wait[id] = res;
    CAI.w.postMessage(Object.assign({ id }, q));
    setTimeout(() => {
      if (CAI.wait[id]) {
        delete CAI.wait[id];
        res({ error: true });
      }
    }, ms || 15e3);
  });
}
function boardHTML(o) {
  const rows = o.orient === "b" ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const cols = o.orient === "b" ? FILES.split("").reverse() : FILES.split("");
  const has = (l, s) => !!l && l.indexOf(s) >= 0;
  let h = "";
  rows.forEach((r, ri) => cols.forEach((f, ci) => {
    const sq = f + r, p = o.pieces[sq];
    const cls = ["cs", sqColor(sq)];
    if (o.sel === sq) cls.push("sel");
    if (has(o.last, sq)) cls.push("last");
    if (o.check === sq) cls.push("chk");
    if (has(o.hint, sq)) cls.push("hint");
    if (o.good === sq) cls.push("good");
    if (o.bad === sq) cls.push("bad");
    if (has(o.targets, sq)) cls.push(p || has(o.caps, sq) ? "tcap" : "tgt");
    if (p && o.mine === p.color) cls.push("mine");
    const label = sq + (p ? ", " + (p.color === "w" ? "beyaz " : "siyah ") + CNAME[p.type].toLowerCase() : "") + (has(o.stars, sq) ? ", yıldız" : "");
    h += '<button class="'.concat(cls.join(" "), '" data-sq="').concat(sq, '" aria-label="').concat(label, '"').concat(o.quiet ? ' tabindex="-1"' : "", ">") + (ci === 0 ? '<i class="cr">'.concat(r, "</i>") : "") + (ri === 7 ? '<i class="cf">'.concat(f, "</i>") : "") + (p ? cpSVG(p.type, p.color) : "") + (has(o.stars, sq) ? '<span class="cstar" aria-hidden="true">★</span>' : "") + "</button>";
  }));
  return '<div class="cb'.concat(o.quiet ? " quiet" : "", '" role="grid" aria-label="Satranç tahtası">').concat(h, "</div>");
}
function piecesOf(g) {
  const out = {};
  g.board().forEach((row, i) => row.forEach((p, j) => {
    if (p) out[FILES[j] + (8 - i)] = { type: p.type, color: p.color };
  }));
  return out;
}
function kingSq(g, color) {
  const ps = piecesOf(g);
  return Object.keys(ps).find((s) => ps[s].type === "k" && ps[s].color === color);
}
function gameBoard(g, extra) {
  if (CS.view != null && extra.gez) {
    const n = new CHL();
    g.history().slice(0, CS.view).forEach((m) => n.move(m));
    g = n;
    extra = { orient: extra.orient };
  }
  const h = g.history({ verbose: true }), lm = h[h.length - 1];
  return boardHTML(Object.assign({ pieces: piecesOf(g), last: lm ? [lm.from, lm.to] : null, check: g.in_check() ? kingSq(g, g.turn()) : null }, extra));
}
function overText(g) {
  if (g.in_checkmate()) return { kind: "mate", reason: "mat", winner: g.turn() === "w" ? "b" : "w" };
  if (g.in_stalemate()) return { kind: "draw", reason: "pat" };
  if (g.in_threefold_repetition()) return { kind: "draw", reason: "üç kez tekrar" };
  if (g.insufficient_material()) return { kind: "draw", reason: "yetersiz taş" };
  if (g.in_draw()) return { kind: "draw", reason: "50 hamle kuralı" };
  return null;
}
function moveListHTML(g) {
  const h = g.history();
  if (!h.length) return "";
  const at = CS.view == null ? h.length : CS.view, b = (i) => '<button class="mv-b'.concat(at === i + 1 ? " on" : "", '" data-act="c-ply" data-p="').concat(i + 1, '">').concat(esc(trSan(h[i])), "</button>"), ad = openingOf(h);
  let s = "";
  for (let i = 0; i < h.length; i += 2) s += '<li><span class="mn">'.concat(i / 2 + 1, ".</span>").concat(b(i)).concat(h[i + 1] ? b(i + 1) : "", "</li>");
  const g1 = (p, l, ic, off) => '<button class="icon-btn sm" data-act="c-ply" data-p="'.concat(p, '" aria-label="').concat(l, '"').concat(off ? " disabled" : "", ">").concat(ic, "</button>");
  return '<div class="c-gez">'.concat(g1(0, "Oyunun başı", "⏮", at === 0)).concat(g1(at - 1, "Bir hamle geri", "◀", at === 0)).concat(g1(at + 1, "Bir hamle ileri", "▶", at === h.length)).concat(g1(h.length, "Son hamle", "⏭", at === h.length), '<span class="hint">').concat(CS.view != null ? "".concat(at, "/").concat(h.length, ". konum") : ad ? "Açılış: " + esc(ad) : "", '</span></div>\n    <ol class="mlist" aria-label="Hamleler">').concat(s, "</ol>");
}
function materialHTML(g, me) {
  const start = { p: 8, n: 2, b: 2, r: 2, q: 1 }, val = { p: 1, n: 3, b: 3, r: 5, q: 9 }, cnt = { w: {}, b: {} };
  Object.values(piecesOf(g)).forEach((p) => {
    cnt[p.color][p.type] = (cnt[p.color][p.type] || 0) + 1;
  });
  const lost = (c) => Object.keys(start).map((t) => cpSVG(t, c).repeat(Math.max(0, start[t] - (cnt[c][t] || 0)))).join("");
  const score = (c) => Object.keys(val).reduce((a, t) => a + (cnt[c][t] || 0) * val[t], 0);
  const d = score(me) - score(me === "w" ? "b" : "w");
  return '<p class="cmat"><span title="Aldığın taşlar">'.concat(lost(me === "w" ? "b" : "w") || "–", "</span>").concat(d ? '<strong class="'.concat(d > 0 ? "up" : "down", '">').concat(d > 0 ? "+" : "").concat(d, "</strong>") : "", "</p>");
}
const LESSONS = [
  { id: "tahta", title: "Tahta ve kareler", type: "coord", text: "Tahtada 8 sütun (a'dan h'ye) ve 8 sıra (1'den 8'e) var. Her karenin bir adı olur: önce sütun, sonra sıra. Mesela e4. Sorduğum kareye dokun." },
  { id: "kale", title: "Kale", type: "stars", piece: "r", start: "a1", stars: ["a5", "e5", "e8", "h8", "h2"], text: "Kale düz gider: ileri, geri, sağa, sola, istediği kadar kare. Bütün yıldızları topla." },
  { id: "fil", title: "Fil", type: "stars", piece: "b", start: "c1", stars: ["e3", "g5", "d8", "a5", "c7"], text: "Fil çapraz gider ve hep aynı renk karede kalır. Yıldızları topla." },
  { id: "vezir", title: "Vezir", type: "stars", piece: "q", start: "d1", stars: ["d6", "h2", "a3", "f8", "b8"], text: "Vezir en güçlü taştır: kale gibi düz, fil gibi çapraz gider." },
  { id: "sah", title: "Şah", type: "stars", piece: "k", start: "e1", stars: ["e2", "f3", "f4", "e5", "d5"], text: "Şah her yöne ama yalnızca bir kare gider. Oyunun en önemli taşıdır." },
  { id: "at", title: "At", type: "stars", piece: "n", start: "b1", stars: ["c3", "d5", "f6", "h7", "f8"], text: 'At "L" çizer: iki kare bir yöne, bir kare yana. Taşların üstünden atlayabilen tek taştır.' },
  { id: "piyon", title: "Piyon", type: "stars", piece: "p", start: "e2", stars: ["e4", "e5", "e6", "d8"], enemies: ["d7"], text: "Piyon bir kare ileri gider; ilk hamlesinde iki kare de gidebilir. Çapraz önündeki taşı alır. Son sıraya varınca vezir olur." },
  { id: "sahcek", title: "Şah çekmek", type: "task", fen: "4k3/8/8/8/8/8/8/R3K3 w - - 0 1", goal: "check", text: 'Rakibin şahını tehdit etmeye "şah çekmek" denir. Kalenle şah çek.' },
  { id: "rok", title: "Rok", type: "task", fen: "r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1", goal: "castle", text: "Rok, şahı güvene alan özel hamledir: şah kaleye doğru iki kare gider, kale de şahın öbür yanına geçer. Şahına dokun ve iki kare sağa ya da sola götür." },
  { id: "gecerken", title: "Geçerken alma", type: "task", fen: "rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3", goal: "ep", text: "Rakip piyon iki kare ilerleyip senin piyonunun yanına gelirse, onu bir kare ilerlemiş gibi alabilirsin. Yalnızca hemen o hamlede! e5 piyonuyla d6'ya geçerek d5 piyonunu al." },
  { id: "terfi", title: "Terfi", type: "task", fen: "8/1P5k/8/8/8/8/6K1/8 w - - 0 1", goal: "promo", text: "Son sıraya varan piyon vezir, kale, fil ya da at olur. Piyonunu ilerlet ve vezir yap." },
  { id: "mat", title: "Mat", type: "task", fen: "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", goal: "mate", text: "Şah tehdit altındaysa ve kurtulamıyorsa bu mattır; oyun biter. Kalenle mat et." },
  { id: "pat", title: "Pat", type: "task", fen: "7k/8/6K1/8/8/8/8/5Q2 w - - 0 1", goal: "mate", text: "Sıradaki oyuncunun hiç hamlesi yoksa ama şahı tehdit altında değilse buna pat denir ve oyun berabere biter. Dikkat: pat yapmadan mat et!" }
];
const PUZZLES = [
  ["Arka sıra matı", "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"],
  ["Vezirle mat", "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1"],
  ["Kale ve şah", "7k/8/6K1/8/8/8/8/R7 w - - 0 1"],
  ["Koridor matı", "6k1/5ppp/8/8/8/8/8/4Q1K1 w - - 0 1"],
  ["Aptal matı", "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2"],
  ["Çoban matı", "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4"],
  ["İki kale", "6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1"],
  ["Kenarda vezir", "k7/8/1K6/8/8/8/8/7Q w - - 0 1"],
  ["Siyah da mat eder", "3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1"],
  ["Boğulmuş mat", "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1"],
  ["Arap matı", "7k/7p/5N2/8/8/8/8/6RK w - - 0 1"],
  ["Damiano matı", "5rk1/6p1/6P1/7Q/8/8/8/6K1 w - - 0 1"],
  ["Terfiyle mat", "7k/4P1pp/8/8/8/8/8/4R1K1 w - - 0 1"],
  ["Atlı çoban matı", "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4"]
];
function starMoves(type, sq, enemies) {
  const f = FILES.indexOf(sq[0]), r = Number(sq[1]), out = [], on = (x, y) => x >= 0 && x < 8 && y >= 1 && y <= 8, at = (x, y) => FILES[x] + y;
  const slide = (dirs) => dirs.forEach(([dx, dy]) => {
    let x = f + dx, y = r + dy;
    while (on(x, y)) {
      out.push(at(x, y));
      if (enemies.indexOf(at(x, y)) >= 0) break;
      x += dx;
      y += dy;
    }
  });
  const step = (dirs) => dirs.forEach(([dx, dy]) => {
    if (on(f + dx, r + dy)) out.push(at(f + dx, r + dy));
  });
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]], X = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  if (type === "r") slide(D);
  else if (type === "b") slide(X);
  else if (type === "q") slide(D.concat(X));
  else if (type === "k") step(D.concat(X));
  else if (type === "n") step([[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]);
  else if (type === "p") {
    const free = (x, y) => on(x, y) && enemies.indexOf(at(x, y)) < 0;
    if (free(f, r + 1)) {
      out.push(at(f, r + 1));
      if (r === 2 && free(f, r + 2)) out.push(at(f, r + 2));
    }
    [-1, 1].forEach((dx) => {
      if (on(f + dx, r + 1) && enemies.indexOf(at(f + dx, r + 1)) >= 0) out.push(at(f + dx, r + 1));
    });
  }
  return out;
}
function starBest(L) {
  const n = L.stars.length, full = (1 << n) - 1, seen = /* @__PURE__ */ new Set(), q = [[L.start, L.piece, 0, (L.enemies || []).join(","), 0]];
  seen.add(q[0].slice(0, 4).join("|"));
  while (q.length) {
    const [sq, t, m, en, d] = q.shift();
    if (m === full) return d;
    const ens = en ? en.split(",") : [];
    starMoves(t, sq, ens).forEach((to) => {
      let m2 = m;
      const i = L.stars.indexOf(to);
      if (i >= 0) m2 |= 1 << i;
      const t2 = t === "p" && to[1] === "8" ? "q" : t, en2 = ens.filter((e) => e !== to).join(",");
      const k = [to, t2, m2, en2].join("|");
      if (!seen.has(k)) {
        seen.add(k);
        q.push([to, t2, m2, en2, d + 1]);
      }
    });
  }
  return 99;
}
const CS = { L: null, st: null, g: null, sel: null, targets: [], msg: "", ok: false, hint: null, view: null, anim: null, rev: null };
function cSound(k) {
  if (DB.d.profile.sound === false) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const t = audioCtx.currentTime;
    ({ move: [[320, 0, 0.05]], cap: [[250, 0, 0.05], [170, 0.05, 0.07]], check: [[660, 0, 0.07], [880, 0.08, 0.09]], end: [[520, 0, 0.12], [660, 0.13, 0.12], [780, 0.26, 0.22]] }[k] || []).forEach(([f, d, l]) => {
      const o = audioCtx.createOscillator(), a = audioCtx.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      o.connect(a);
      a.connect(audioCtx.destination);
      a.gain.setValueAtTime(0.16, t + d);
      a.gain.exponentialRampToValueAtTime(1e-3, t + d + l);
      o.start(t + d);
      o.stop(t + d + l + 0.02);
    });
  } catch (e) {
  }
}
function cPlayed(g, m) {
  CS.view = null;
  if (!CS.drag) CS.anim = [m.from, m.to];
  cSound(g.game_over() ? "end" : g.in_check() ? "check" : m.captured ? "cap" : "move");
}
function lessonStart(i) {
  const L = LESSONS[i];
  CS.L = L;
  CS.sel = null;
  CS.targets = [];
  CS.msg = "";
  CS.ok = false;
  CS.hint = null;
  CS.bad = null;
  CS.view = null;
  if (L.type === "stars") {
    CS.st = { sq: L.start, type: L.piece, left: L.stars.slice(), enemies: (L.enemies || []).slice(), moves: 0, best: starBest(L) };
    CS.targets = starMoves(L.piece, L.start, CS.st.enemies);
  }
  if (L.type === "coord") {
    CS.st = { round: 0, ask: randSq(), right: 0 };
  }
  if (L.type === "task") {
    CS.g = new CHL(L.fen);
    CS.side = CS.g.turn();
  }
}
const askSq = (eski) => {
  let s = randSq();
  while (s === eski) s = randSq();
  return s;
};
const randSq = () => FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8));
function lessonPieces() {
  const p = {};
  p[CS.st.sq] = { type: CS.st.type, color: "w" };
  CS.st.enemies.forEach((e) => {
    p[e] = { type: "p", color: "b" };
  });
  return p;
}
function lessonMain() {
  const L = CS.L, i = LESSONS.indexOf(L), next = LESSONS[i + 1], done = chessData().done[L.id];
  let board, status = "";
  if (L.type === "coord") {
    board = boardHTML({ pieces: {}, orient: "w", good: CS.st.good, bad: CS.bad });
    status = CS.ok ? CS.st.right >= 4 ? '<p class="c-ok">Aferin, '.concat(CS.st.right, "/6 doğru!</p>") : '<p class="c-bad">'.concat(CS.st.right, "/6 doğru. Harf sütunu, sayı sırayı gösterir; bir kez daha dene.</p>") : '<p class="c-ask">Şu kareye dokun: <strong>'.concat(CS.st.ask, '</strong> <span class="hint">(').concat(CS.st.round + 1, "/6)</span></p>");
  } else if (L.type === "stars") {
    board = boardHTML({ pieces: lessonPieces(), orient: "w", stars: CS.st.left, targets: CS.ok ? [] : CS.targets, caps: CS.st.enemies });
    const stars = CS.ok ? CS.st.moves <= CS.st.best ? 3 : CS.st.moves <= CS.st.best + 2 ? 2 : 1 : 0;
    status = CS.ok ? '<p class="c-ok">'.concat("★".repeat(stars)).concat("☆".repeat(3 - stars), " ").concat(CS.st.moves, " hamlede bitirdin").concat(CS.st.moves > CS.st.best ? " (en azı ".concat(CS.st.best, ")") : "; en az hamleyle!", "</p>") : '<p class="c-ask">Kalan yıldız: <strong>'.concat(CS.st.left.length, "</strong> · hamle: ").concat(CS.st.moves, "</p>");
  } else {
    board = gameBoard(CS.g, { orient: CS.side, sel: CS.sel, targets: CS.targets, hint: CS.hint, mine: CS.ok ? "" : CS.side });
    status = CS.ok ? '<p class="c-ok">'.concat(esc(CS.msg), "</p>") : CS.msg ? '<p class="c-bad">'.concat(esc(CS.msg), "</p>") : '<p class="c-ask">Sıra '.concat(CS.g.turn() === "w" ? "beyazda" : "siyahta", ".</p>");
  }
  return '<p class="c-text">'.concat(esc(L.text), "</p>").concat(board, '<div class="c-status" aria-live="polite">').concat(status, '</div>\n    <div class="row">').concat(CS.ok ? (next ? '<a class="btn primary" href="#/satranc/ders/'.concat(i + 1, '">Sonraki: ').concat(esc(next.title), "</a>") : '<a class="btn primary" href="#/satranc/bulmaca/0">Bulmacalara geç</a>') + '<button class="btn" data-act="c-retry">Tekrar</button>' : '<button class="btn" data-act="c-retry">Baştan</button>'.concat(L.type === "task" ? '<button class="btn" data-act="c-hint">İpucu</button>' : ""), "</div>\n    ").concat(done ? '<p class="hint">Bu dersi daha önce bitirdin.</p>' : "");
}
function lessonTap(sq) {
  const L = CS.L;
  if (CS.ok) return;
  if (L.type === "coord") {
    const st = CS.st;
    CS.bad = null;
    st.good = null;
    if (sq === st.ask) {
      st.right++;
      st.good = sq;
    } else {
      CS.bad = sq;
      toast("Bu ".concat(sq, ". ").concat(st.ask, " ").concat(st.ask[0], " sütununda, ").concat(st.ask[1], ". sırada."));
    }
    st.round++;
    if (st.round >= 6) {
      CS.ok = true;
      if (st.right >= 4) {
        chessData().done[L.id] = 3;
        DB.save();
      }
    } else st.ask = askSq(st.ask);
    return chessPaint();
  }
  if (L.type === "stars") {
    const st = CS.st;
    if (CS.targets.indexOf(sq) < 0) return;
    st.sq = sq;
    st.moves++;
    st.left = st.left.filter((s) => s !== sq);
    st.enemies = st.enemies.filter((e) => e !== sq);
    if (st.type === "p" && sq[1] === "8") {
      st.type = "q";
      toast("Terfi! Piyonun vezir oldu.");
    }
    CS.targets = starMoves(st.type, st.sq, st.enemies);
    if (!st.left.length) {
      CS.ok = true;
      const s = st.moves <= st.best ? 3 : st.moves <= st.best + 2 ? 2 : 1;
      const d = chessData().done;
      d[L.id] = Math.max(d[L.id] || 0, s);
      DB.save();
    }
    return chessPaint();
  }
  boardTap(sq, CS.side, (m) => lessonMove(m));
}
function lessonMove(mv) {
  const L = CS.L, g = CS.g, m = g.move(mv);
  if (!m) return;
  cPlayed(g, m);
  CS.sel = null;
  CS.targets = [];
  CS.hint = null;
  const flags = m.flags || "";
  const ok = { check: m.san.indexOf("+") >= 0 || m.san.indexOf("#") >= 0, castle: /[kq]/.test(flags), ep: flags.indexOf("e") >= 0, promo: flags.indexOf("p") >= 0, mate: g.in_checkmate() }[L.goal];
  if (ok) {
    CS.ok = true;
    CS.msg = { check: "Şah! Rakibin şahı tehdit altında.", castle: "Rok yaptın; şahın artık güvende.", ep: "Geçerken aldın! Bu kural yalnızca rakip piyon iki kare ilerlediği hamlede geçerli.", promo: "Terfi! Piyonun " + CNAME[m.promotion || "q"].toLowerCase() + " oldu.", mate: "Mat! Şahın kaçacak yeri yok." }[L.goal];
    chessData().done[L.id] = 3;
    DB.save();
  } else {
    CS.msg = g.in_stalemate() ? "Bu pat oldu: rakibin hiç hamlesi yok ama şahı tehdit altında değil; oyun berabere biter. Mat yapan hamleyi bul." : L.goal === "promo" ? "Henüz son sıraya varmadın; devam et." : "Bu da geçerli bir hamle ama görevi yapmadı. Tekrar dene.";
    if (L.goal !== "promo") {
      g.undo();
      CS.anim = null;
    } else if (g.turn() === "b") {
      const r = g.moves();
      if (r.length) g.move(r[Math.floor(Math.random() * r.length)]);
    }
  }
  chessPaint();
}
function boardTap(sq, side, done) {
  const g = CS.g, p = g.get(sq);
  if (CS.view != null) {
    CS.view = null;
    CS.sel = null;
    CS.targets = [];
    return chessPaint();
  }
  if (CS.sel && p && p.type === "r" && p.color === side) {
    const k = g.get(CS.sel), to = k && k.type === "k" && g.moves({ square: CS.sel, verbose: true }).find((m) => m.flags.indexOf(sq[0] === "h" ? "k" : "q") >= 0);
    if (to && sq[1] === CS.sel[1]) return done({ from: CS.sel, to: to.to, promotion: "q" });
  }
  if (CS.sel && CS.targets.indexOf(sq) >= 0) {
    const from = CS.sel, piece = g.get(from);
    if (piece && piece.type === "p" && (sq[1] === "8" || sq[1] === "1")) {
      promoSheet(side, (t) => done({ from, to: sq, promotion: t }));
      return;
    }
    done({ from, to: sq, promotion: "q" });
    return;
  }
  if (p && p.color === side && g.turn() === side) {
    CS.sel = sq;
    CS.targets = g.moves({ square: sq, verbose: true }).map((m) => m.to);
  } else {
    CS.sel = null;
    CS.targets = [];
  }
  chessPaint();
}
function promoSheet(side, cb) {
  const box = openSheet("Piyon ne olsun?", '<div class="promo">'.concat(["q", "r", "b", "n"].map((t) => '<button class="btn" data-t="'.concat(t, '">').concat(cpSVG(t, side)).concat(CNAME[t], "</button>")).join(""), "</div>"));
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]");
    if (b) {
      closeSheet();
      cb(b.dataset.t);
    }
  });
}
function puzzleStart(i) {
  CS.P = i;
  CS.g = new CHL(PUZZLES[i][1]);
  CS.sel = null;
  CS.targets = [];
  CS.ok = false;
  CS.msg = "";
  CS.hint = null;
  CS.view = null;
}
function puzzleMain() {
  const i = CS.P, g = CS.g, side = new CHL(PUZZLES[i][1]).turn();
  return '<p class="c-text">'.concat(side === "w" ? "Beyaz" : "Siyah", " oynar ve <strong>1 hamlede mat</strong> eder.</p>\n    ").concat(gameBoard(g, { orient: side, sel: CS.sel, targets: CS.targets, hint: CS.hint, mine: CS.ok ? "" : side }), '\n    <div class="c-status" aria-live="polite">').concat(CS.ok ? '<p class="c-ok">Mat! '.concat(esc(CS.msg), "</p>") : CS.msg ? '<p class="c-bad">'.concat(esc(CS.msg), "</p>") : "", '</div>\n    <div class="row">').concat(CS.ok ? i + 1 < PUZZLES.length ? '<a class="btn primary" href="#/satranc/bulmaca/'.concat(i + 1, '">Sonraki bulmaca</a>') : '<a class="btn primary" href="#/satranc">Hepsini bitirdin!</a>' : '<button class="btn" data-act="c-hint">İpucu</button>', '<a class="btn" href="#/satranc">Bulmacalar</a></div>');
}
function puzzleMove(mv) {
  const g = CS.g, m = g.move(mv);
  if (!m) return;
  CS.sel = null;
  CS.targets = [];
  CS.hint = null;
  cPlayed(g, m);
  if (g.in_checkmate()) {
    CS.ok = true;
    CS.msg = trSan(m.san) + " doğru.";
    chessData().puz[CS.P] = true;
    DB.save();
  } else {
    CS.msg = trSan(m.san) + (g.in_stalemate() ? " pat yapar, berabere biter." : " mat değil. Tekrar dene.");
    g.undo();
    CS.anim = null;
  }
  chessPaint();
}
function taskHint() {
  const g = CS.g, L = CS.L;
  const goal = (m2) => {
    g.move(m2);
    const ok = CS.mode === "ders" && L && L.type === "task" ? { check: g.in_check(), castle: /[kq]/.test(m2.flags), ep: m2.flags.indexOf("e") >= 0, promo: m2.flags.indexOf("p") >= 0, mate: g.in_checkmate() }[L.goal] : g.in_checkmate();
    g.undo();
    return ok;
  };
  const m = g.moves({ verbose: true }).find(goal);
  if (m) {
    const iki = CS.hint && CS.hint[0] === m.from;
    CS.hint = iki ? [m.from, m.to] : [m.from];
    CS.msg = iki ? "".concat(CNAME[m.piece], " ").concat(m.to, " karesine.") : ek(CNAME[m.piece], "le", 0) + " oyna.";
    chessPaint();
  }
}
const VS_KEY = "dersozetim.chess.vs";
function vsLoad() {
  try {
    return JSON.parse(localStorage.getItem(VS_KEY)) || null;
  } catch (e) {
    return null;
  }
}
function vsSave() {
  try {
    localStorage.setItem(VS_KEY, JSON.stringify({ moves: CS.g.history(), level: CS.vs.level, color: CS.vs.color, over: CS.vs.over }));
  } catch (e) {
  }
}
const VS_LVL = { kolay: "Kolay", orta: "Orta", zor: "Zor", usta: "Usta" };
function vsStart(fresh) {
  const c = chessData(), s = !fresh && vsLoad();
  CS.vs = { level: s ? s.level : c.vs.level, color: s ? s.color : c.vs.color, over: s ? s.over : null, warn: null, think: false };
  if (CS.vs.color === "r") CS.vs.color = Math.random() < 0.5 ? "w" : "b";
  CS.g = new CHL();
  if (s) s.moves.forEach((m) => CS.g.move(m));
  CS.sel = null;
  CS.targets = [];
  CS.hint = null;
  CS.msg = "";
  CS.view = null;
  CS.rev = null;
  vsSave();
  if (!CS.vs.over && CS.g.turn() !== CS.vs.color) setTimeout(vsAi, 300);
}
const warnText = (w) => {
  const s = esc(trSan(w.san));
  return w.mated ? "".concat(s, " hamlesinden sonra mat olabilirsin.") : w.mate ? "".concat(s, " hamlesi elindeki mat fırsatını kaçırıyor.") : "".concat(s, " hamlesi ").concat(w.loss >= 700 ? "vezirini" : w.loss >= 400 ? "bir kale kadar taş" : "bir taş", " kaybettirebilir.");
};
function vsMain() {
  const g = CS.g, v = CS.vs, my = g.turn() === v.color;
  const lvl = VS_LVL[v.level];
  let st = "";
  if (v.over) {
    st = '<p class="'.concat(v.over.win === true ? "c-ok" : v.over.win === false ? "c-bad" : "c-ask", '">').concat(esc(v.over.text), "</p>");
  } else if (v.warn) {
    st = '<div class="c-warn"><p><strong>Dikkat:</strong> '.concat(warnText(v.warn), " Daha iyisi ").concat(esc(trSan(v.warn.best)), ' olabilirdi.</p><div class="row"><button class="btn sm primary" data-act="cv-undo">Geri al</button><button class="btn sm" data-act="cv-go">Devam et</button></div></div>');
  } else if (v.think) st = '<p class="c-ask"><span class="spinner" aria-hidden="true"></span> '.concat(mAd(), " düşünüyor…</p>");
  else st = '<p class="c-ask">'.concat(g.in_check() ? "<strong>Şah!</strong> " : "").concat(my ? "Sıra sende." : "").concat(CS.msg ? " " + esc(CS.msg) : "", "</p>");
  return '<div class="c-players"><span>'.concat(mascotSVG(v.think ? "think" : "happy", 34), "<strong>").concat(mAd(), '</strong><span class="hint">').concat(lvl, "</span></span>").concat(materialHTML(g, v.color), "</div>\n    ").concat(gameBoard(g, { orient: v.color, sel: CS.sel, targets: CS.targets, hint: CS.hint, gez: true, mine: v.over || v.think || v.warn || !my ? "" : v.color }), '\n    <div class="c-status" aria-live="polite">').concat(st, '</div>\n    <div class="row">').concat(v.over ? '<button class="btn primary" data-act="cv-new">Yeni oyun</button>'.concat(g.history().length > 7 ? '<button class="btn" data-act="c-incele">Oyunu incele</button>' : "") : '<button class="btn" data-act="cv-hint"'.concat(!my || v.think ? " disabled" : "", '>İpucu</button><button class="btn" data-act="cv-undo"').concat(v.think || !vsCanUndo() ? " disabled" : "", '>Geri al</button><button class="btn" data-act="cv-new">Yeni oyun</button>'), "</div>\n    ").concat(reviewHTML(g)).concat(moveListHTML(g));
}
const vsCanUndo = () => CS.g.history().length > (CS.vs.color === "w" ? 0 : 1);
function vsOver() {
  const o = overText(CS.g);
  if (!o) return false;
  const st = chessData().stats, v = CS.vs;
  if (o.kind === "mate") {
    const win = o.winner === v.color;
    v.over = { win, text: win ? "Mat! ".concat(mAd("i"), " yendin. Tebrikler!") : "Mat. ".concat(mAd(), " kazandı; hamlelere bakıp nerede kaçırdığını bul, sonra tekrar dene.") };
    st[win ? "w" : "l"]++;
  } else {
    v.over = { win: null, text: "Berabere (" + o.reason + ")." };
    st.d++;
  }
  DB.save();
  vsSave();
  return true;
}
function vsMove(mv) {
  return __async(this, null, function* () {
    const g = CS.g, v = CS.vs, before = g.history(), m = g.move(mv);
    if (!m) return;
    CS.sel = null;
    CS.targets = [];
    CS.hint = null;
    CS.msg = "";
    cPlayed(g, m);
    vsSave();
    if (vsOver()) return chessPaint();
    v.think = true;
    chessPaint();
    if (v.level === "kolay" || v.level === "orta") {
      const r = yield aiAsk({ type: "review", moves: before, played: m.san });
      if (CS.vs !== v) return;
      if (!r.error && r.loss >= 180 && r.best && r.best !== m.san) {
        v.think = false;
        v.warn = { san: m.san, loss: r.loss, best: r.best, mate: r.mate, mated: r.mated };
        return chessPaint();
      }
    }
    vsAi();
  });
}
function vsAi() {
  return __async(this, null, function* () {
    const v = CS.vs, g = CS.g;
    if (!v || v.over) return;
    v.think = true;
    v.warn = null;
    chessPaint();
    const t0 = Date.now(), r = yield aiAsk({ type: "best", moves: g.history(), level: v.level });
    if (CS.vs !== v) return;
    if (Date.now() - t0 < 450) yield new Promise((res) => setTimeout(res, 450 - (Date.now() - t0)));
    if (CS.vs !== v || CS.g !== g) return;
    v.think = false;
    let m = r.san ? g.move(r.san) : null;
    if (!m) {
      const l = g.moves();
      m = l.length ? g.move(l[Math.floor(Math.random() * l.length)]) : null;
    }
    if (m) cPlayed(g, m);
    vsSave();
    vsOver();
    chessPaint();
  });
}
function vsSetup() {
  const c = chessData().vs;
  const box = openSheet("".concat(mAd("e"), " karşı oyna"), '\n    <h3 class="f-h">Seviye</h3><div class="chips">'.concat(Object.entries(VS_LVL).map(([k, n]) => '<label class="fchip"><input type="radio" name="cv-l" value="'.concat(k, '"').concat(c.level === k ? " checked" : "", "><span>").concat(n, "</span></label>")).join(""), '</div>\n    <p class="hint">Kolay ve orta seviyede taş kaybettiren hamlede seni uyarırım. Zor ve ustada uyarı yok.</p>\n    <h3 class="f-h">Rengin</h3><div class="chips">').concat([["w", "Beyaz"], ["b", "Siyah"], ["r", "Rastgele"]].map(([k, n]) => '<label class="fchip"><input type="radio" name="cv-c" value="'.concat(k, '"').concat(c.color === k ? " checked" : "", "><span>").concat(n, "</span></label>")).join(""), '</div>\n    <div class="row"><button class="btn primary" id="cv-go">Başla</button></div>'));
  $("#cv-go", box).addEventListener("click", () => {
    c.level = $('input[name="cv-l"]:checked', box).value;
    c.color = $('input[name="cv-c"]:checked', box).value;
    DB.save();
    try {
      localStorage.removeItem(VS_KEY);
    } catch (e) {
    }
    closeSheet();
    CS.vs = null;
    go("#/satranc/maskot");
  });
}
const OL = { id: null, row: null, names: {}, ch: null, opp: false, list: null, err: "", rematch: null };
const olMe = () => OL.row && (OL.row.white === Cloud.uid ? "w" : OL.row.black === Cloud.uid ? "b" : null);
function olOpen(id) {
  return __async(this, null, function* () {
    if (OL.id === id && OL.row) return;
    olLeave();
    OL.id = id;
    OL.err = "";
    OL.row = null;
    OL.rematch = null;
    OL.names = {};
    OL.arm = 0;
    CS.view = null;
    CS.rev = null;
    CS.sel = null;
    CS.targets = [];
    try {
      yield chessLib();
      const { data, error } = yield Cloud.sb.from("chess_games").select("*").eq("id", id).maybeSingle();
      if (OL.id !== id) return;
      if (error || !data) throw error || new Error("Bu oyun bulunamadı.");
      olApply(data, true);
      olNames();
      const ch = OL.ch = Cloud.sb.channel("chess:" + id, { config: { private: true, presence: { key: Cloud.uid }, broadcast: { self: false } } }).on("postgres_changes", { event: "UPDATE", schema: "public", table: "chess_games", filter: "id=eq." + id }, (p) => olTake(p.new)).on("presence", { event: "sync" }, () => {
        const st = OL.ch ? OL.ch.presenceState() : {};
        OL.opp = Object.keys(st).some((k) => k !== Cloud.uid);
        chessPaint();
      }).on("broadcast", { event: "rematch" }, ({ payload }) => {
        OL.rematch = payload;
        chessPaint();
      }).subscribe((s) => {
        if (s === "SUBSCRIBED" && OL.ch === ch) {
          ch.track({ at: Date.now() });
          olSync();
        }
      });
    } catch (e) {
      if (OL.id !== id) return;
      OL.err = e && /bulunamadı/.test(e.message) ? e.message : "Oyun açılamadı. İnternet bağlantını kontrol et.";
    }
    if (route.page === "satranc") chessPaint();
  });
}
function olLeave() {
  if (OL.ch) {
    try {
      Cloud.sb.removeChannel(OL.ch);
    } catch (e) {
    }
  }
  OL.ch = null;
  OL.opp = false;
}
function olTake(row) {
  const o = OL.row;
  if (!row || row.id !== OL.id || !Array.isArray(row.moves)) return;
  if (o && Date.parse(row.updated_at) < Date.parse(o.updated_at)) return;
  const same = o && row.moves.length === o.moves.length && row.status === o.status && row.draw_offer === o.draw_offer;
  olApply(row);
  if (same) return;
  if (o && o.status === "waiting" && row.status === "active") {
    olNames();
    toast("Arkadaşın geldi, oyun başladı!");
    cSound("check");
  }
  chessPaint();
}
function olSync() {
  return __async(this, null, function* () {
    const id = OL.id;
    if (!id || !OL.row || OL.syncing || OL.sending || document.hidden) return;
    OL.syncing = true;
    try {
      const { data } = yield Cloud.sb.from("chess_games").select("*").eq("id", id).maybeSingle();
      if (data && OL.id === id && !OL.sending) olTake(data);
    } catch (e) {
    }
    OL.syncing = false;
  });
}
function olApply(row, fresh) {
  const g = fresh || !CS.og || CS.ogId !== row.id ? new CHL() : CS.og;
  const have = g.history().length;
  OL.err = "";
  if (row.moves.length < have || fresh) {
    const n = new CHL();
    for (const s of row.moves) {
      if (!n.move(s)) {
        OL.err = "Oyun kaydında geçersiz bir hamle var.";
        break;
      }
    }
    CS.og = n;
  } else {
    for (let i = have; i < row.moves.length; i++) {
      const m = g.move(row.moves[i]);
      if (!m) {
        OL.err = "Rakibin hamlesi kurallara uymuyor.";
        break;
      }
      if (i === row.moves.length - 1) cPlayed(g, m);
    }
    CS.og = g;
  }
  CS.ogId = row.id;
  OL.row = row;
}
function olNames() {
  return __async(this, null, function* () {
    try {
      const r = yield Cloud.rpc("chess_names", { p_id: OL.id });
      if (r && r[0]) OL.names = r[0];
      chessPaint();
    } catch (e) {
    }
  });
}
const olArmed = () => Date.now() - (OL.arm || 0) < 5e3;
function olMain() {
  if (OL.err && !OL.row) return '<p class="err">'.concat(esc(OL.err), '</p><div class="row"><button class="btn primary" data-act="co-retry">Tekrar dene</button><a class="btn" href="#/satranc">Satranç</a></div>');
  if (!OL.row || !CS.og) return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Oyun yükleniyor…</span></div>';
  const r = OL.row, g = CS.og, me = olMe();
  if (r.status === "waiting") {
    const link = SHARE_URL + "#/satranc/katil/" + r.code;
    return '<div class="c-wait"><p>Arkadaşına bu kodu ver:</p><p class="c-code">'.concat(esc(r.code), "</p><p class=\"hint\">Ders Özetim'de Satranç &gt; Koda katıl'a yazsın ya da bağlantıyı açsın. Sen ").concat(me === "w" ? "beyaz" : "siyah", ' oynayacaksın.</p>\n      <div class="row"><button class="btn primary" data-act="co-share" data-link="').concat(esc(link), '">Bağlantıyı paylaş</button><button class="btn" data-act="co-cancel">Vazgeç</button></div>\n      <div class="progress"><span class="spinner" aria-hidden="true"></span><span>Arkadaşın bekleniyor…</span></div></div>');
  }
  const opp = me === "w" ? OL.names.black_name : OL.names.white_name, my = me && g.turn() === me && r.status === "active";
  const over = r.status !== "active";
  let st = "";
  if (over) {
    const win = r.result === "1/2-1/2" ? null : r.result === "1-0" === (me === "w");
    st = '<p class="'.concat(win === true ? "c-ok" : win === false ? "c-bad" : "c-ask", '">').concat(r.result === "1/2-1/2" ? "Berabere" + (r.reason ? " (" + esc(r.reason) + ")" : "") : win ? "Kazandın" + (r.reason === "teslim" ? "; rakibin teslim oldu" : "") + "!" : "Kaybettin" + (r.reason === "teslim" ? " (teslim oldun)" : "") + ".", "</p>");
  } else st = '<p class="c-ask">'.concat(g.in_check() ? "<strong>Şah!</strong> " : "").concat(my ? "Sıra sende." : esc(firstName(opp || "Rakibin")) + " düşünüyor…", "</p>");
  const offer = r.draw_offer && !over ? r.draw_offer === Cloud.uid ? '<p class="hint">Beraberlik teklifin gönderildi.</p>' : '<div class="c-warn"><p>'.concat(esc(firstName(opp || "Rakibin")), ' beraberlik teklif ediyor.</p><div class="row"><button class="btn sm primary" data-act="co-draw">Kabul et</button><button class="btn sm" data-act="co-nodraw">Reddet</button></div></div>') : "";
  const rem = OL.rematch && over ? '<div class="c-warn"><p>'.concat(esc(firstName(opp || "Rakibin")), ' rövanş istiyor.</p><div class="row"><button class="btn sm primary" data-act="co-rejoin">Kabul et</button></div></div>') : "";
  return '<div class="c-players"><span>'.concat(avatarFor(opp || "?"), "<strong>").concat(esc(opp || "Rakip"), '</strong><span class="hint">').concat(me === "w" ? "siyah" : "beyaz").concat(OL.opp ? " · burada" : "", "</span></span>").concat(materialHTML(g, me || "w"), "</div>\n    ").concat(gameBoard(g, { orient: me || "w", sel: CS.sel, targets: CS.targets, gez: true, mine: my ? me : "" }), '\n    <div class="c-status" aria-live="polite">').concat(st).concat(offer).concat(rem).concat(OL.err ? '<p class="err">'.concat(esc(OL.err), "</p>") : "", '</div>\n    <div class="row">').concat(over ? '<button class="btn primary" data-act="co-rematch">Rövanş</button><a class="btn" href="#/satranc">Satranç</a>' : '<button class="btn" data-act="co-draw"'.concat(r.draw_offer === Cloud.uid ? " disabled" : "", '>Beraberlik teklif et</button><button class="btn danger" data-act="co-resign">').concat(olArmed() ? "Emin misin? Tekrar bas" : "Teslim ol", "</button>")).concat(over && g.history().length > 7 ? '<button class="btn" data-act="c-incele">Oyunu incele</button>' : "", "</div>\n    ").concat(reviewHTML(g)).concat(moveListHTML(g));
}
function olMove(mv) {
  return __async(this, null, function* () {
    const g = CS.og, r = OL.row;
    if (OL.sending) return;
    const m = g.move(mv);
    if (!m) return;
    OL.sending = true;
    CS.sel = null;
    CS.targets = [];
    cPlayed(g, m);
    chessPaint();
    const o = overText(g), ply = g.history().length;
    const res = o ? o.kind === "mate" ? o.winner === "w" ? "1-0" : "0-1" : "1/2-1/2" : null;
    try {
      const row = olOne(yield Cloud.rpc("chess_move", { p_id: r.id, p_ply: ply, p_san: m.san, p_fen: g.fen(), p_status: o ? o.kind : null, p_result: res, p_reason: o ? o.reason : null }));
      if (row) olTake(row);
      if (!OL.opp) Cloud.sb.functions.invoke("push", { body: { mode: "chess", game: r.id } }).catch(() => {
      });
    } catch (e) {
      toast(/fetch|network|load failed/i.test(e.message || "") ? "Hamle gönderilemedi. Bağlantını kontrol edip tekrar oyna." : e.message || "Hamle gönderilemedi.");
      let data = null;
      try {
        data = (yield Cloud.sb.from("chess_games").select("*").eq("id", r.id).maybeSingle()).data;
      } catch (x) {
      }
      if (OL.id === r.id) {
        CS.anim = null;
        if (data) olApply(data, true);
        else if (g.history().length === ply) g.undo();
      }
    }
    OL.sending = false;
    chessPaint();
  });
}
const olOne = (r) => Array.isArray(r) ? r[0] : r;
function olList() {
  return __async(this, null, function* () {
    if (!Cloud.uid) return;
    try {
      OL.list = (yield Cloud.rpc("chess_list")) || [];
      OL.listAt = Date.now();
    } catch (e) {
      OL.list = OL.list || [];
    }
    if (route.page === "satranc" && !route.arg) chessPaint();
  });
}
function olJoin(code) {
  return __async(this, null, function* () {
    yield chessLib();
    const row = yield Cloud.rpc("chess_join", { p_code: code });
    const g = Array.isArray(row) ? row[0] : row;
    location.replace("#/satranc/oyun/" + g.id);
  });
}
function olNewSheet() {
  const box = openSheet("Arkadaşınla oyna", '<p class="hint">Bir oyun aç, kodu arkadaşına ver. Ya da arkadaşının kodunu yaz.</p>\n    <h3 class="f-h">Rengin</h3><div class="chips">'.concat([["w", "Beyaz"], ["b", "Siyah"], ["r", "Rastgele"]].map(([k, n]) => '<label class="fchip"><input type="radio" name="co-c" value="'.concat(k, '"').concat(k === "r" ? " checked" : "", "><span>").concat(n, "</span></label>")).join(""), '</div>\n    <div class="row"><button class="btn primary" id="co-new">Oyun aç</button></div>\n    <h3 class="f-h">Koda katıl</h3><div class="row"><input id="co-code" class="input" maxlength="6" autocapitalize="characters" placeholder="Örn. K7PM2Q" style="max-width:180px"><button class="btn" id="co-join">Katıl</button></div>\n    <p class="err" id="co-e" role="alert"></p>'));
  const err = $("#co-e", box);
  $("#co-new", box).addEventListener("click", (e) => __async(this, null, function* () {
    e.currentTarget.disabled = true;
    try {
      const row = yield Cloud.rpc("chess_new", { p_color: $('input[name="co-c"]:checked', box).value });
      const g = Array.isArray(row) ? row[0] : row;
      closeSheet();
      go("#/satranc/oyun/" + g.id);
    } catch (x) {
      err.textContent = x.message || "Oyun açılamadı.";
      e.currentTarget.disabled = false;
    }
  }));
  $("#co-join", box).addEventListener("click", () => __async(this, null, function* () {
    const c = $("#co-code", box).value.trim().toUpperCase();
    if (c.length < 6) {
      err.textContent = "Kod 6 haneli.";
      return;
    }
    try {
      closeSheet();
      yield olJoin(c);
    } catch (x) {
      toast(x.message || "Katılamadın.");
    }
  }));
}
const cGame = () => route.arg.startsWith("oyun") ? CS.og : CS.g;
function reviewHTML(g) {
  const R = CS.rev;
  if (!R) return "";
  if (R.busy) return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Hamlelerin inceleniyor…</span></div>';
  if (R.err) return '<p class="err">İnceleme yapılamadı. Biraz sonra tekrar dene.</p>';
  const L = R.list, iyi = L.filter((m) => m.loss < 60).length, hata = L.filter((m) => m.loss >= 180), top = hata.slice().sort((a, b) => b.loss - a.loss).slice(0, 4).sort((a, b) => a.ply - b.ply);
  return '<section class="block c-rev"><div class="block-head"><h2>Hamlelerin</h2><span class="hint">'.concat(L.length, " hamle</span></div>\n    <p>").concat(iyi, " hamlen çok iyi, ").concat(hata.length ? hata.length + " hamlen hatalı." : "büyük hatan yok. Harika oynadın!", "</p>\n    ").concat(top.length ? '<ul class="menu">'.concat(top.map((m) => '<li><button data-act="c-ply" data-p="'.concat(m.ply - 1, '"><span><strong>').concat(Math.ceil(m.ply / 2), ". hamle: ").concat(esc(trSan(m.san)), "</strong> · daha iyisi ").concat(esc(trSan(m.best)), '</span><span class="mv">').concat(m.mated ? "mata götürdü" : m.mate ? "mat kaçtı" : m.loss >= 700 ? "vezir kadar kayıp" : m.loss >= 400 ? "kale kadar kayıp" : "taş kaybı", "</span></button></li>")).join(""), '</ul><p class="hint">Dokununca tahta o hamleden önceki konuma gider.</p>') : "", "</section>");
}
function chessHub() {
  if (OL.listUid !== Cloud.uid) {
    OL.list = null;
    OL.listAt = 0;
    OL.listUid = Cloud.uid;
  }
  const c = chessData(), nd = LESSONS.filter((L) => c.done[L.id]).length, np = Object.keys(c.puz).length, st = c.stats;
  const nextL = LESSONS.findIndex((L) => !c.done[L.id]), nextP = PUZZLES.findIndex((p, i) => !c.puz[i]);
  if (Cloud.uid && !OL.busyList && (OL.list == null || Date.now() - (OL.listAt || 0) > 3e3)) {
    OL.busyList = true;
    OL.listAt = Date.now();
    olList().then(() => {
      OL.busyList = false;
    });
  }
  const games = (OL.list || []).filter((x) => x.status === "waiting" || x.status === "active").concat((OL.list || []).filter((x) => x.status !== "waiting" && x.status !== "active").slice(0, 5));
  const gRow = (x) => {
    const me = x.white === Cloud.uid ? "w" : "b", opp = me === "w" ? x.black_name : x.white_name, myTurn = x.status === "active" && x.moves % 2 === 0 === (me === "w");
    const s = x.status === "waiting" ? "Arkadaşın bekleniyor · kod " + x.code : x.status === "active" ? (myTurn ? "<strong>Sıra sende</strong>" : "Sıra rakipte") + " · " + (Math.floor(x.moves / 2) + 1) + ". hamle" : x.result === "1/2-1/2" ? "Berabere" : x.result === "1-0" === (me === "w") ? "Kazandın" : "Kaybettin";
    return '<li><a class="room-row" href="#/satranc/oyun/'.concat(x.id, '"><span class="cl-b"><strong>').concat(esc(opp || "Bekleniyor"), "</strong><span>").concat(s, "</span></span>").concat(I.next, "</a></li>");
  };
  return '<section class="c-hero"><span class="c-hero-k" aria-hidden="true">♞&#xFE0E;</span>\n    <h1>Satranç</h1><p>Oynayarak öğren, '.concat(mAd("e"), ' karşı kendini dene, arkadaşlarınla online oyna.</p>\n    <div class="row"><button class="btn primary" data-act="co-open">Arkadaşınla oyna</button><button class="btn" data-act="cv-setup">').concat(mAd("e"), " karşı</button>").concat(nextL >= 0 ? '<a class="btn" href="#/satranc/ders/'.concat(nextL, '">Öğrenmeye başla</a>') : "", '</div></section>\n  <section class="block"><div class="block-head"><h2>Oyna</h2><span class="hint">').concat(mAd("e"), " karşı: ").concat(st.w, " galibiyet, ").concat(st.d, " beraberlik, ").concat(st.l, ' yenilgi</span></div>\n    <div class="c-cards">\n      <button class="c-card" data-act="cv-setup">').concat(mascotSVG("happy", 44), "<span><strong>").concat(mAd("e"), " karşı</strong><span>Kolay, orta ya da zor. İpucu ve uyarılarla öğrenerek oyna.</span></span></button>\n      ").concat(vsLoad() && !vsLoad().over ? '<a class="c-card" href="#/satranc/maskot"><span class="c-ic">'.concat(I.knight, "</span><span><strong>Oyuna devam et</strong><span>").concat(vsLoad().moves.length, " hamle oynandı.</span></span></a>") : "", '\n      <button class="c-card" data-act="co-open"><span class="c-ic">').concat(I.rooms, "</span><span><strong>Arkadaşınla</strong><span>Kodla ya da bağlantıyla online oyna.</span></span></button>\n    </div>\n    ").concat(games.length ? '<ul class="rooms">'.concat(games.map(gRow).join(""), "</ul>") : "", '\n  </section>\n  <section class="block"><div class="block-head"><h2>Öğren</h2><span class="hint">').concat(nd, "/").concat(LESSONS.length, ' ders</span></div>\n    <ol class="c-lessons">').concat(LESSONS.map((L, i) => '<li><a href="#/satranc/ders/'.concat(i, '" class="').concat(c.done[L.id] ? "done" : i === nextL ? "next" : "", '"><span class="cl-n">').concat(c.done[L.id] ? "★".repeat(c.done[L.id]) : i + 1, "</span>").concat(esc(L.title), "</a></li>")).join(""), '</ol>\n  </section>\n  <section class="block"><div class="block-head"><h2>Bulmacalar: 1 hamlede mat</h2><span class="hint">').concat(np, "/").concat(PUZZLES.length, '</span></div>\n    <div class="c-puz">').concat(PUZZLES.map((p, i) => '<a href="#/satranc/bulmaca/'.concat(i, '" class="').concat(c.puz[i] ? "done" : i === nextP ? "next" : "", '" aria-label="').concat(esc(p[0])).concat(c.puz[i] ? ", çözüldü" : "", '">').concat(c.puz[i] ? "✓" : i + 1, "</a>")).join(""), "</div>\n  </section>");
}
function chessMain() {
  const [kind, arg] = route.arg.split("/");
  if (kind === "ders") return lessonMain();
  if (kind === "bulmaca") return puzzleMain();
  if (kind === "maskot") return vsMain();
  if (kind === "oyun") return olMain();
  return "";
}
function chessView() {
  const [kind, arg] = (route.arg || "").split("/");
  if (!CHL) {
    chessLib().then(() => {
      if (route.page === "satranc") render();
    }, () => {
      toast("Satranç yüklenemedi. İnternet bağlantını kontrol et.");
    });
    return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Satranç yükleniyor…</span></div>';
  }
  if (!kind) return chessHub();
  if (kind === "murek") {
    setTimeout(() => location.replace("#/satranc/maskot"), 0);
    return "";
  }
  if (kind === "katil") {
    if (!Cloud.uid) return needLogin("Arkadaşınla oynamak için hesabına giriş yap. ".concat(mAd("e"), " karşı hesapsız da oynayabilirsin."));
    if (OL.joining !== arg) {
      OL.joining = arg;
      olJoin(arg).catch((e) => {
        toast(e.message || "Oyuna katılamadın.");
        location.replace("#/satranc");
      }).then(() => {
        OL.joining = null;
      });
    }
    return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Oyuna katılıyorsun…</span></div>';
  }
  if ((kind === "oyun" || kind === "katil") && !Cloud.uid) return needLogin("Arkadaşınla oynamak için hesabına giriş yap. ".concat(mAd("e"), " karşı hesapsız da oynayabilirsin."));
  let title = "Satranç";
  if (kind === "ders") {
    const i = Math.max(0, Math.min(LESSONS.length - 1, Number(arg) || 0));
    if (CS.L !== LESSONS[i] || CS.mode !== "ders") lessonStart(i);
    CS.mode = "ders";
    title = LESSONS[i].title;
  }
  if (kind === "bulmaca") {
    const i = Math.max(0, Math.min(PUZZLES.length - 1, Number(arg) || 0));
    if (CS.P !== i || CS.mode !== "bulmaca") puzzleStart(i);
    CS.mode = "bulmaca";
    title = "Bulmaca " + (i + 1) + ": " + PUZZLES[i][0];
  }
  if (kind === "maskot") {
    if (!CS.vs || CS.mode !== "maskot") vsStart(false);
    CS.mode = "maskot";
    title = "".concat(mAd("e"), " karşı");
  }
  if (kind === "oyun") {
    if (OL.id !== arg) olOpen(arg);
    CS.mode = "oyun";
    title = "Arkadaşınla";
  }
  return '<header class="page-head slim"><a class="back" href="#/satranc">'.concat(I.back, 'Satranç</a></header><h1 class="page-title">').concat(esc(title), '</h1><div id="chess-main" class="chess">').concat(chessMain(), "</div>");
}
function chessPaint() {
  const el = document.getElementById("chess-main");
  if (el && route.page === "satranc") {
    el.innerHTML = chessMain();
    cSlide();
  } else if (route.page === "satranc") render();
}
function cSlide() {
  if (!CS.anim) return;
  const [a, b, t] = CS.anim, gec = Date.now() - (t || (CS.anim[2] = Date.now()));
  if (gec > 180) {
    CS.anim = null;
    return;
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const A = $('.cb [data-sq="' + a + '"]'), B = $('.cb [data-sq="' + b + '"]'), p = B && B.querySelector(".cp");
  if (!A || !p || !p.animate) return;
  const r = A.getBoundingClientRect(), s = B.getBoundingClientRect();
  B.style.zIndex = 3;
  const an = p.animate([{ transform: "translate(".concat(r.left - s.left, "px,").concat(r.top - s.top, "px)") }, { transform: "none" }], { duration: 180, easing: "cubic-bezier(.2,.7,.3,1)" });
  try {
    an.currentTime = gec;
  } catch (e) {
  }
}
VIEWS.satranc = chessView;
window.addEventListener("hashchange", () => {
  if (!/^#\/satranc\/oyun\//.test(location.hash)) {
    if (OL.id) OL.listAt = 0;
    olLeave();
    OL.id = null;
    OL.row = null;
  }
  if (!/^#\/satranc\/maskot/.test(location.hash) && CS.mode === "maskot") CS.mode = null;
});
const CD = { on: false, sq: "", x: 0, y: 0, el: null, skip: false, id: 0, r: 0 };
function chessTap(sq) {
  const kind = route.arg.split("/")[0];
  if (kind === "ders") lessonTap(sq);
  else if (kind === "bulmaca") {
    if (!CS.ok) boardTap(sq, CS.g.turn(), puzzleMove);
  } else if (kind === "maskot") {
    if (CS.view != null || !CS.vs.over && !CS.vs.think && !CS.vs.warn) boardTap(sq, CS.vs.color, vsMove);
  } else if (kind === "oyun" && OL.row && CS.og) {
    const me = olMe();
    CS.g = CS.og;
    if (CS.view != null || me && OL.row.status === "active" && !OL.sending) boardTap(sq, me, olMove);
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".cb [data-sq]");
  if (!b || route.page !== "satranc" || CD.skip) return;
  chessTap(b.dataset.sq);
});
document.addEventListener("pointerdown", (e) => {
  const b = route.page === "satranc" && e.target.closest && e.target.closest(".cb .mine");
  if (!b || e.button > 0) return;
  CD.on = true;
  CD.sq = b.dataset.sq;
  CD.x = e.clientX;
  CD.y = e.clientY;
  CD.id = e.pointerId;
  CD.skip = false;
});
document.addEventListener("pointermove", (e) => {
  if (!CD.on || e.pointerId !== CD.id) return;
  if (!CD.el) {
    if (Math.hypot(e.clientX - CD.x, e.clientY - CD.y) < 6) return;
    if (CS.sel !== CD.sq) chessTap(CD.sq);
    const src = CS.sel === CD.sq && $('.cb [data-sq="' + CD.sq + '"] .cp');
    if (!src) {
      CD.on = false;
      return;
    }
    CD.r = src.getBoundingClientRect().width * 1.15;
    CD.el = src.cloneNode(true);
    CD.el.classList.add("cp-drag");
    CD.el.style.width = CD.el.style.height = CD.r + "px";
    document.body.appendChild(CD.el);
    src.style.opacity = 0.25;
  }
  CD.el.style.transform = "translate(".concat(e.clientX - CD.r / 2, "px,").concat(e.clientY - CD.r / 2, "px)");
});
const cDrop = (e) => {
  if (!CD.on || e.pointerId !== CD.id) return;
  CD.on = false;
  if (!CD.el) return;
  CD.el.remove();
  CD.el = null;
  CD.skip = true;
  setTimeout(() => {
    CD.skip = false;
  }, 80);
  const t = e.type === "pointerup" && document.elementFromPoint(e.clientX, e.clientY), b = t && t.closest(".cb [data-sq]");
  if (b && CS.targets.indexOf(b.dataset.sq) >= 0) {
    CS.drag = true;
    chessTap(b.dataset.sq);
    CS.drag = false;
  } else chessPaint();
};
document.addEventListener("pointerup", cDrop);
document.addEventListener("pointercancel", cDrop);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) olSync();
});
window.addEventListener("online", () => olSync());
setInterval(() => {
  if (OL.id && OL.row && route.page === "satranc" && (OL.row.status === "waiting" || OL.row.status === "active" && CS.og && CS.og.turn() !== olMe())) olSync();
}, 12e3);
Object.assign(ACT, {
  "c-retry": () => {
    if (route.arg.startsWith("ders")) lessonStart(LESSONS.indexOf(CS.L));
    else puzzleStart(CS.P);
    chessPaint();
  },
  "c-hint": () => taskHint(),
  "c-ply": (el) => {
    const g = cGame(), n = g.history().length, p = Math.max(0, Math.min(n, Number(el.dataset.p) || 0));
    CS.view = p === n ? null : p;
    CS.sel = null;
    CS.targets = [];
    CS.anim = null;
    chessPaint();
    if (el.closest(".c-rev")) {
      const b = $(".cb");
      if (b) b.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  },
  "c-incele": () => __async(this, null, function* () {
    const g = cGame(), me = route.arg.startsWith("oyun") ? olMe() : CS.vs.color;
    if (CS.rev && CS.rev.busy) return;
    const R = CS.rev = { busy: true };
    chessPaint();
    const r = yield aiAsk({ type: "analiz", moves: g.history(), color: me }, 9e4);
    if (CS.rev !== R) return;
    CS.rev = r.error || !r.list ? { err: true } : { list: r.list };
    chessPaint();
  }),
  "cv-setup": () => vsSetup(),
  "cv-new": () => {
    vsSetup();
  },
  "cv-go": () => {
    CS.vs.warn = null;
    vsAi();
  },
  "cv-undo": () => {
    const v = CS.vs, g = CS.g;
    if (!v || v.think) return;
    if (v.warn) {
      g.undo();
      v.warn = null;
    } else {
      if (!vsCanUndo()) return;
      g.undo();
      if (g.turn() !== v.color) g.undo();
    }
    CS.sel = null;
    CS.targets = [];
    CS.hint = null;
    CS.view = null;
    CS.anim = null;
    CS.msg = "";
    vsSave();
    chessPaint();
    if (g.turn() !== v.color) vsAi();
  },
  "cv-hint": () => __async(this, null, function* () {
    const v = CS.vs, g = CS.g;
    if (!v || v.think || v.over) return;
    CS.view = null;
    v.think = true;
    chessPaint();
    const r = yield aiAsk({ type: "best", moves: g.history(), level: "zor" });
    if (CS.vs !== v || CS.g !== g) return;
    v.think = false;
    const m = r && r.san && g.moves({ verbose: true }).find((y) => y.san === r.san);
    if (m) {
      CS.hint = [m.from, m.to];
      CS.msg = "İpucu: ".concat(ek(CNAME[m.piece].toLowerCase(), "le", 0), " ").concat(m.to, " karesine.");
    } else CS.msg = "Şu an ipucu bulamadım.";
    chessPaint();
  }),
  "co-open": () => {
    if (!Cloud.uid) {
      toast("Arkadaşınla oynamak için giriş yap.");
      return;
    }
    olNewSheet();
  },
  "co-share": (el) => __async(this, null, function* () {
    const link = el.dataset.link, text = "Ders Özetim'de satranç oynayalım! Kod: " + OL.row.code + "\n" + link;
    if (navigator.share) {
      try {
        yield navigator.share({ text });
      } catch (e) {
      }
    } else {
      try {
        yield navigator.clipboard.writeText(text);
        toast("Bağlantı kopyalandı");
      } catch (e) {
        toast("Kod: " + OL.row.code);
      }
    }
  }),
  "co-retry": () => {
    const id = OL.id;
    OL.id = null;
    OL.err = "";
    olOpen(id);
    chessPaint();
  },
  "co-cancel": () => __async(this, null, function* () {
    try {
      yield Cloud.rpc("chess_action", { p_id: OL.id, p_action: "cancel" });
    } catch (e) {
    }
    OL.list = null;
    go("#/satranc");
  }),
  "co-resign": () => __async(this, null, function* () {
    if (!olArmed()) {
      OL.arm = Date.now();
      chessPaint();
      setTimeout(chessPaint, 5100);
      return;
    }
    OL.arm = 0;
    try {
      olTake(olOne(yield Cloud.rpc("chess_action", { p_id: OL.id, p_action: "resign" })));
    } catch (e) {
      toast(e.message);
    }
    chessPaint();
  }),
  "co-draw": () => __async(this, null, function* () {
    try {
      const r = yield Cloud.rpc("chess_action", { p_id: OL.id, p_action: "draw" });
      olTake(olOne(r));
    } catch (e) {
      toast(e.message);
    }
    chessPaint();
  }),
  "co-nodraw": () => __async(this, null, function* () {
    try {
      const r = yield Cloud.rpc("chess_action", { p_id: OL.id, p_action: "nodraw" });
      olTake(olOne(r));
    } catch (e) {
      toast(e.message);
    }
    chessPaint();
  }),
  "co-rematch": () => __async(this, null, function* () {
    if (OL.rematch) return ACT["co-rejoin"]();
    try {
      const me = olMe(), g = olOne(yield Cloud.rpc("chess_new", { p_color: me === "w" ? "b" : "w" }));
      if (OL.ch) yield Promise.race([OL.ch.send({ type: "broadcast", event: "rematch", payload: { code: g.code, id: g.id } }), new Promise((r) => setTimeout(r, 900))]);
      go("#/satranc/oyun/" + g.id);
    } catch (e) {
      toast(e.message || "Rövanş açılamadı.");
    }
  }),
  "co-rejoin": () => __async(this, null, function* () {
    const c = OL.rematch && OL.rematch.code;
    if (!c) return;
    try {
      yield olJoin(c);
    } catch (e) {
      toast(e.message);
    }
  })
});
