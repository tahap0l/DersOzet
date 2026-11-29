/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
importScripts(self.location.pathname.indexOf("/legacy/") >= 0 ? "../../vendor/chess.min.js" : "../vendor/chess.min.js");
var Chess = self.ChessJS.Chess;
var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
var PST = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  ke: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
};
var MATE = 1e5;
var deadline = 0, nodes = 0, stop = false;
function evaluate(g) {
  var b = g.board(), s = 0, mat = 0, i, j, p, idx;
  for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
    p = b[i][j];
    if (p && p.type !== "p" && p.type !== "k") mat += VAL[p.type];
  }
  var endgame = mat <= 1300;
  for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
    p = b[i][j];
    if (!p) continue;
    idx = p.color === "w" ? i * 8 + j : (7 - i) * 8 + j;
    var t = p.type === "k" && endgame ? PST.ke : PST[p.type];
    var v = VAL[p.type] + t[idx];
    s += p.color === "w" ? v : -v;
  }
  return g.turn() === "w" ? s : -s;
}
function order(ms) {
  return ms.map(function(m) {
    var k = 0;
    if (m.captured) k += 10 * VAL[m.captured] - VAL[m.piece] + 1e3;
    if (m.promotion) k += VAL[m.promotion] + 900;
    if (m.san.indexOf("+") >= 0) k += 50;
    return { m, k };
  }).sort(function(a, b) {
    return b.k - a.k;
  }).map(function(x) {
    return x.m;
  });
}
function quiesce(g, alpha, beta, d) {
  nodes++;
  var stand = evaluate(g);
  if (stand >= beta) return beta;
  if (alpha < stand) alpha = stand;
  if (d <= 0) return alpha;
  var ms = order(g.moves({ verbose: true }).filter(function(m) {
    return m.captured || m.promotion;
  }));
  for (var i = 0; i < ms.length; i++) {
    g.move(ms[i]);
    var sc = -quiesce(g, -beta, -alpha, d - 1);
    g.undo();
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}
function search(g, depth, alpha, beta, ply) {
  if ((++nodes & 1023) === 0 && Date.now() > deadline) stop = true;
  if (stop) return 0;
  var ms = g.moves({ verbose: true });
  if (!ms.length) return g.in_check() ? -MATE + ply : 0;
  if (ply > 0 && (g.in_threefold_repetition() || g.insufficient_material())) return 0;
  if (depth <= 0) return quiesce(g, alpha, beta, 4);
  ms = order(ms);
  for (var i = 0; i < ms.length; i++) {
    g.move(ms[i]);
    var sc = -search(g, depth - 1, -beta, -alpha, ply + 1);
    g.undo();
    if (stop) return 0;
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}
function rootScores(g, depth) {
  var ms = order(g.moves({ verbose: true })), out = [], best = -Infinity;
  for (var i = 0; i < ms.length; i++) {
    g.move(ms[i]);
    var sc = -search(g, depth - 1, -MATE - 1, MATE + 1, 1);
    g.undo();
    if (stop) return null;
    if (sc > best) best = sc;
    out.push({ m: ms[i], s: sc });
  }
  return out.sort(function(a, b) {
    return b.s - a.s;
  });
}
function think(g, maxDepth, ms) {
  deadline = Date.now() + ms;
  stop = false;
  nodes = 0;
  var res = null;
  for (var d = 1; d <= maxDepth; d++) {
    var r = rootScores(g, d);
    if (!r) break;
    res = r;
    if (Math.abs(r[0].s) > MATE - 100) break;
  }
  return res;
}
function load(moves) {
  var g = new Chess();
  for (var i = 0; i < moves.length; i++) g.move(moves[i], { sloppy: true });
  return g;
}
var LEVEL = { kolay: { d: 1, ms: 400, noise: 160 }, orta: { d: 2, ms: 900, noise: 30 }, zor: { d: 4, ms: 1800, noise: 0 } };
self.onmessage = function(e) {
  var q = e.data, g = load(q.moves || []);
  if (q.type === "best") {
    var L = LEVEL[q.level] || LEVEL.orta, r = think(g, L.d, L.ms);
    if (!r || !r.length) {
      self.postMessage({ id: q.id, san: null });
      return;
    }
    var pick = r[0];
    if (L.noise) {
      var ok = r.filter(function(x) {
        return x.s >= r[0].s - L.noise;
      });
      if (q.level === "kolay" && Math.random() < 0.25) ok = r.slice(0, Math.min(r.length, 8));
      pick = ok[Math.floor(Math.random() * ok.length)];
    }
    self.postMessage({ id: q.id, san: pick.m.san, score: pick.s });
  } else if (q.type === "review") {
    var r0 = think(g, 2, 900);
    if (!r0 || !r0.length) {
      self.postMessage({ id: q.id, loss: 0 });
      return;
    }
    var mine = r0.filter(function(x) {
      return x.m.san === q.played;
    })[0];
    self.postMessage({ id: q.id, loss: mine ? r0[0].s - mine.s : 0, best: r0[0].m.san, bestScore: r0[0].s, playedScore: mine ? mine.s : null });
  }
};
