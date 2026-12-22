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
var MATE = 1e5, NO = { p: 1, n: 2, b: 3, r: 4, q: 5, k: 6 }, TY = ["", "p", "n", "b", "r", "q", "k"], VN = [0, 100, 320, 330, 500, 900, 0];
var bd = new Int8Array(128), sd = 1, cs = 0, ep = -1, hf = 0, ks = new Int16Array(2), mg = 0, eg = 0, ph = 0, h1 = 0, h2 = 0, pl = 0;
var uM = new Int32Array(1400), uC = new Int8Array(1400), uCs = new Int8Array(1400), uEp = new Int16Array(1400), uHf = new Int16Array(1400), uMg = new Int32Array(1400), uEg = new Int32Array(1400), uPh = new Int8Array(1400), uH1 = new Int32Array(1400), uH2 = new Int32Array(1400);
var DK = [16, -16, 1, -1, 17, 15, -17, -15], DN = [33, 31, 18, 14, -33, -31, -18, -14], PHV = [0, 0, 1, 1, 2, 4, 0];
var Z1 = [], Z2 = [], TM = [], TE = [], CSM = new Uint8Array(128), seed = 20261222;
function rnd32() {
  seed ^= seed << 13;
  seed ^= seed >>> 17;
  seed ^= seed << 5;
  return seed | 0;
}
(function() {
  var p, q, r, f;
  for (p = 0; p < 14; p++) {
    Z1[p] = new Int32Array(128);
    Z2[p] = new Int32Array(128);
    for (q = 0; q < 128; q++) {
      Z1[p][q] = rnd32();
      Z2[p][q] = rnd32();
    }
  }
  var pe = [0, 5, 10, 20, 35, 60, 90, 0];
  for (p = 0; p < 13; p++) {
    TM[p] = new Int32Array(128);
    TE[p] = new Int32Array(128);
  }
  for (p = 1; p <= 6; p++) for (r = 0; r < 8; r++) for (f = 0; f < 8; f++) {
    var t = PST[TY[p]], w = r * 16 + f, b = (7 - r) * 16 + f, i = (7 - r) * 8 + f;
    TM[6 + p][w] = VN[p] + t[i];
    TE[6 + p][w] = VN[p] + (p === 6 ? PST.ke[i] : p === 1 ? pe[r] : t[i]);
    TM[6 - p][b] = -TM[6 + p][w];
    TE[6 - p][b] = -TE[6 + p][w];
  }
  for (q = 0; q < 128; q++) CSM[q] = 15;
  CSM[4] = 12;
  CSM[7] = 14;
  CSM[0] = 13;
  CSM[116] = 3;
  CSM[119] = 11;
  CSM[112] = 7;
})();
function put(sq, p) {
  bd[sq] = p;
  mg += TM[6 + p][sq];
  eg += TE[6 + p][sq];
  ph += PHV[p > 0 ? p : -p];
  h1 ^= Z1[6 + p][sq];
  h2 ^= Z2[6 + p][sq];
  if (p === 6) ks[0] = sq;
  else if (p === -6) ks[1] = sq;
}
function del(sq) {
  var p = bd[sq];
  bd[sq] = 0;
  mg -= TM[6 + p][sq];
  eg -= TE[6 + p][sq];
  ph -= PHV[p > 0 ? p : -p];
  h1 ^= Z1[6 + p][sq];
  h2 ^= Z2[6 + p][sq];
}
function sqOf(s) {
  return (s.charCodeAt(1) - 49) * 16 + s.charCodeAt(0) - 97;
}
function sqStr(s) {
  return "abcdefgh"[s & 7] + ((s >> 4) + 1);
}
function setFen(fen) {
  var a = fen.split(" "), r = 7, f = 0, i, c;
  for (i = 0; i < 128; i++) bd[i] = 0;
  mg = eg = ph = h1 = h2 = pl = 0;
  for (i = 0; i < a[0].length; i++) {
    c = a[0][i];
    if (c === "/") {
      r--;
      f = 0;
    } else if (c >= "1" && c <= "8") f += +c;
    else {
      put(r * 16 + f, (c < "a" ? 1 : -1) * NO[c.toLowerCase()]);
      f++;
    }
  }
  sd = a[1] === "b" ? -1 : 1;
  if (sd < 0) {
    h1 ^= Z1[13][0];
    h2 ^= Z2[13][0];
  }
  cs = 0;
  if (a[2].indexOf("K") >= 0) cs |= 1;
  if (a[2].indexOf("Q") >= 0) cs |= 2;
  if (a[2].indexOf("k") >= 0) cs |= 4;
  if (a[2].indexOf("q") >= 0) cs |= 8;
  h1 ^= Z1[13][1 + cs];
  h2 ^= Z2[13][1 + cs];
  ep = a[3] && a[3] !== "-" ? sqOf(a[3]) : -1;
  if (ep >= 0) {
    h1 ^= Z1[13][32 + ep % 16];
    h2 ^= Z2[13][32 + ep % 16];
  }
  hf = +a[4] || 0;
}
function attacked(sq, by) {
  var i, d, t = sq - 16 * by, p;
  if (!(t - 1 & 136) && bd[t - 1] === by) return true;
  if (!(t + 1 & 136) && bd[t + 1] === by) return true;
  for (i = 0; i < 8; i++) {
    t = sq + DN[i];
    if (!(t & 136) && bd[t] === 2 * by) return true;
  }
  for (i = 0; i < 8; i++) {
    d = DK[i];
    t = sq + d;
    if (t & 136) continue;
    if (bd[t] === 6 * by) return true;
    while (!(t & 136)) {
      p = bd[t];
      if (p) {
        if (p === 5 * by || p === (i < 4 ? 4 : 3) * by) return true;
        break;
      }
      t += d;
    }
  }
  return false;
}
function gen(out, caps) {
  var n = 0, s = sd, f = s > 0 ? 16 : -16, r7 = s > 0 ? 6 : 1, r2 = s > 0 ? 1 : 6, sq, p, t, c, i, a, b;
  for (sq = 0; sq < 128; sq++) {
    if (sq & 136) {
      sq += 7;
      continue;
    }
    p = bd[sq];
    if (!p || p > 0 !== s > 0) continue;
    if (p < 0) p = -p;
    if (p === 1) {
      t = sq + f;
      if (!bd[t]) {
        if (sq >> 4 === r7) {
          a = sq | t << 7;
          out[n++] = a | 5 << 14;
          if (!caps) {
            out[n++] = a | 2 << 14;
            out[n++] = a | 4 << 14;
            out[n++] = a | 3 << 14;
          }
        } else if (!caps) {
          out[n++] = sq | t << 7;
          if (sq >> 4 === r2 && !bd[t + f]) out[n++] = sq | t + f << 7 | 3 << 17;
        }
      }
      for (i = -1; i < 2; i += 2) {
        t = sq + f + i;
        if (t & 136) continue;
        c = bd[t];
        if (c && c > 0 !== s > 0) {
          a = sq | t << 7;
          if (sq >> 4 === r7) {
            out[n++] = a | 5 << 14;
            if (!caps) {
              out[n++] = a | 2 << 14;
              out[n++] = a | 4 << 14;
              out[n++] = a | 3 << 14;
            }
          } else out[n++] = a;
        } else if (t === ep) out[n++] = sq | t << 7 | 1 << 17;
      }
    } else if (p === 2 || p === 6) {
      a = p === 2 ? DN : DK;
      for (i = 0; i < 8; i++) {
        t = sq + a[i];
        if (t & 136) continue;
        c = bd[t];
        if (c ? c > 0 !== s > 0 : !caps) out[n++] = sq | t << 7;
      }
    } else {
      a = p === 3 ? 4 : 0;
      b = p === 4 ? 4 : 8;
      for (i = a; i < b; i++) {
        t = sq + DK[i];
        while (!(t & 136)) {
          c = bd[t];
          if (c) {
            if (c > 0 !== s > 0) out[n++] = sq | t << 7;
            break;
          }
          if (!caps) out[n++] = sq | t << 7;
          t += DK[i];
        }
      }
    }
  }
  if (!caps && (s > 0 ? cs & 3 : cs & 12)) {
    a = s > 0 ? 0 : 112;
    if (!attacked(a + 4, -s)) {
      if (cs & (s > 0 ? 1 : 4) && !bd[a + 5] && !bd[a + 6] && !attacked(a + 5, -s) && !attacked(a + 6, -s)) out[n++] = a + 4 | a + 6 << 7 | 2 << 17;
      if (cs & (s > 0 ? 2 : 8) && !bd[a + 1] && !bd[a + 2] && !bd[a + 3] && !attacked(a + 3, -s) && !attacked(a + 2, -s)) out[n++] = a + 4 | a + 2 << 7 | 2 << 17;
    }
  }
  return n;
}
function make(m) {
  var a = m & 127, b = m >> 7 & 127, pr = m >> 14 & 7, k = m >> 17 & 3, p = bd[a], c = bd[b];
  uM[pl] = m;
  uCs[pl] = cs;
  uEp[pl] = ep;
  uHf[pl] = hf;
  uMg[pl] = mg;
  uEg[pl] = eg;
  uPh[pl] = ph;
  uH1[pl] = h1;
  uH2[pl] = h2;
  if (c) del(b);
  else if (k === 1) {
    c = -sd;
    del(b - 16 * sd);
  }
  uC[pl] = c;
  pl++;
  del(a);
  put(b, pr ? pr * sd : p);
  if (k === 2) {
    if (b > a) {
      del(b + 1);
      put(b - 1, 4 * sd);
    } else {
      del(b - 2);
      put(b + 1, 4 * sd);
    }
  }
  h1 ^= Z1[13][1 + cs];
  h2 ^= Z2[13][1 + cs];
  cs &= CSM[a] & CSM[b];
  h1 ^= Z1[13][1 + cs];
  h2 ^= Z2[13][1 + cs];
  if (ep >= 0) {
    h1 ^= Z1[13][32 + ep % 16];
    h2 ^= Z2[13][32 + ep % 16];
  }
  ep = -1;
  if (k === 3 && (!(b + 1 & 136) && bd[b + 1] === -sd || !(b - 1 & 136) && bd[b - 1] === -sd)) {
    ep = b - 16 * sd;
    h1 ^= Z1[13][32 + ep % 16];
    h2 ^= Z2[13][32 + ep % 16];
  }
  hf = c || p === 1 || p === -1 ? 0 : hf + 1;
  sd = -sd;
  h1 ^= Z1[13][0];
  h2 ^= Z2[13][0];
  if (attacked(ks[sd > 0 ? 1 : 0], sd)) {
    undo();
    return false;
  }
  return true;
}
function undo() {
  pl--;
  sd = -sd;
  var m = uM[pl], a = m & 127, b = m >> 7 & 127, k = m >> 17 & 3, p = m >> 14 & 7 ? sd : bd[b], c = uC[pl];
  bd[b] = 0;
  bd[a] = p;
  if (p === 6) ks[0] = a;
  else if (p === -6) ks[1] = a;
  if (k === 1) bd[b - 16 * sd] = c;
  else if (c) bd[b] = c;
  if (k === 2) {
    if (b > a) {
      bd[b - 1] = 0;
      bd[b + 1] = 4 * sd;
    } else {
      bd[b + 1] = 0;
      bd[b - 2] = 4 * sd;
    }
  }
  cs = uCs[pl];
  ep = uEp[pl];
  hf = uHf[pl];
  mg = uMg[pl];
  eg = uEg[pl];
  ph = uPh[pl];
  h1 = uH1[pl];
  h2 = uH2[pl];
}
function perft(d) {
  var o = [], n = gen(o, false), i, t = 0;
  for (i = 0; i < n; i++) if (make(o[i])) {
    t += d > 1 ? perft(d - 1) : 1;
    undo();
  }
  return t;
}
var wF = new Int8Array(10), bF = new Int8Array(10), wLo = new Int8Array(10), bHi = new Int8Array(10), PAS = [0, 0, 8, 18, 35, 60, 100, 0];
function evaluate() {
  var i, sq, p, f, r, m = mg, e = eg, wb = 0, bb = 0, k = ph > 24 ? 24 : ph;
  for (i = 0; i < 10; i++) {
    wF[i] = bF[i] = 0;
    wLo[i] = 8;
    bHi[i] = -1;
  }
  for (sq = 16; sq < 112; sq++) {
    if (sq & 136) {
      sq += 7;
      continue;
    }
    p = bd[sq];
    f = (sq & 7) + 1;
    r = sq >> 4;
    if (p === 1) {
      wF[f]++;
      if (r < wLo[f]) wLo[f] = r;
    } else if (p === -1) {
      bF[f]++;
      bHi[f] = r;
    }
  }
  for (sq = 0; sq < 128; sq++) {
    if (sq & 136) {
      sq += 7;
      continue;
    }
    p = bd[sq];
    if (!p) continue;
    f = (sq & 7) + 1;
    r = sq >> 4;
    if (p === 1) {
      if (!wF[f - 1] && !wF[f + 1]) {
        m -= 10;
        e -= 14;
      }
      if (wF[f] > 1) {
        m -= 5;
        e -= 9;
      }
      if (bHi[f - 1] <= r && bHi[f] <= r && bHi[f + 1] <= r) {
        m += PAS[r] >> 1;
        e += PAS[r];
      }
    } else if (p === -1) {
      if (!bF[f - 1] && !bF[f + 1]) {
        m += 10;
        e += 14;
      }
      if (bF[f] > 1) {
        m += 5;
        e += 9;
      }
      if (wLo[f - 1] >= r && wLo[f] >= r && wLo[f + 1] >= r) {
        m -= PAS[7 - r] >> 1;
        e -= PAS[7 - r];
      }
    } else if (p === 3) wb++;
    else if (p === -3) bb++;
    else if (p === 4) {
      if (!wF[f]) m += bF[f] ? 10 : 20;
    } else if (p === -4) {
      if (!bF[f]) m -= wF[f] ? 10 : 20;
    } else if (p === 6) {
      if (r < 2) {
        for (i = f - 1; i <= f + 1; i++) if (i > 0 && i < 9 && !wF[i]) m -= 14;
      }
    } else if (p === -6) {
      if (r > 5) {
        for (i = f - 1; i <= f + 1; i++) if (i > 0 && i < 9 && !bF[i]) m += 14;
      }
    }
  }
  if (wb > 1) {
    m += 25;
    e += 40;
  }
  if (bb > 1) {
    m -= 25;
    e -= 40;
  }
  if (ph <= 8 && (e > 350 || e < -350)) {
    var l = ks[e > 0 ? 1 : 0], w = ks[e > 0 ? 0 : 1], g = Math.max(Math.abs((l & 7) * 2 - 7), Math.abs((l >> 4) * 2 - 7)) * 6 + (14 - Math.abs((l & 7) - (w & 7)) - Math.abs((l >> 4) - (w >> 4))) * 4;
    e += e > 0 ? g : -g;
  }
  p = Math.round((m * k + e * (24 - k)) / 24);
  return (sd > 0 ? p : -p) + 8;
}
var deadline = 0, nodes = 0, stop = false, TN = 1 << 17, tK = new Int32Array(TN), tM = new Int32Array(TN), tS = new Int32Array(TN), tD = new Int8Array(TN), tF = new Int8Array(TN);
var kil = new Int32Array(256), his = new Int32Array(13 * 128), LST = [], SCR = [];
for (var li = 0; li < 128; li++) {
  LST[li] = new Int32Array(256);
  SCR[li] = new Int32Array(256);
}
function tick() {
  if ((++nodes & 511) === 0 && Date.now() > deadline) stop = true;
  return stop;
}
function repeated() {
  for (var i = pl - 2, e = pl - hf; i >= 0 && i >= e; i -= 2) if (uH1[i] === h1 && uH2[i] === h2) return true;
  return false;
}
function bare() {
  if (ph > 1) return false;
  for (var s = 16; s < 112; s++) {
    if (s & 136) {
      s += 7;
      continue;
    }
    if (bd[s] === 1 || bd[s] === -1) return false;
  }
  return true;
}
function score(l, sc, n, tt, y) {
  for (var i = 0; i < n; i++) {
    var m = l[i], c = bd[m >> 7 & 127], p = bd[m & 127], k;
    if (m === tt) k = 1e9;
    else if (c || m >> 17 & 1 && (m >> 17 & 3) === 1) k = 1e8 + (c ? VN[c > 0 ? c : -c] : 100) * 16 - VN[p > 0 ? p : -p] / 100;
    else if (m >> 14 & 7) k = 1e8 + VN[m >> 14 & 7];
    else if (m === kil[y * 2] || m === kil[y * 2 + 1]) k = 9e7;
    else k = his[(6 + p) * 128 + (m >> 7 & 127)];
    sc[i] = k;
  }
}
function pick(l, sc, i, n) {
  var b = i, j;
  for (j = i + 1; j < n; j++) if (sc[j] > sc[b]) b = j;
  if (b !== i) {
    j = l[i];
    l[i] = l[b];
    l[b] = j;
    j = sc[i];
    sc[i] = sc[b];
    sc[b] = j;
  }
  return l[i];
}
function quiesce(alpha, beta, y) {
  if (tick()) return 0;
  var st = evaluate();
  if (st >= beta || y > 60) return st;
  if (st > alpha) alpha = st;
  var l = LST[y], sc = SCR[y], n = gen(l, true), i, m, v, c;
  score(l, sc, n, 0, y);
  for (i = 0; i < n; i++) {
    m = pick(l, sc, i, n);
    c = bd[m >> 7 & 127];
    if (st + VN[c > 0 ? c : -c] + (m >> 14 & 7 ? 800 : 0) + 180 < alpha && ph > 6) continue;
    if (!make(m)) continue;
    v = -quiesce(-beta, -alpha, y + 1);
    undo();
    if (stop) return 0;
    if (v > st) st = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return st;
}
function search(depth, alpha, beta, y, nul) {
  if (tick()) return 0;
  if (y > 0 && (hf >= 100 || repeated() || bare())) return 0;
  var chk = attacked(ks[sd > 0 ? 0 : 1], -sd);
  if (chk) depth++;
  if (depth <= 0 || y > 60) return quiesce(alpha, beta, y);
  var ti = h1 & TN - 1, tt = 0, a0 = alpha, v;
  if (tK[ti] === h2) {
    tt = tM[ti];
    if (y > 0 && tD[ti] >= depth) {
      v = tS[ti];
      if (v > MATE - 200) v -= y;
      else if (v < 200 - MATE) v += y;
      if (tF[ti] === 0 || tF[ti] === 1 && v >= beta || tF[ti] === 2 && v <= alpha) return v;
    }
  }
  if (nul && !chk && depth >= 3 && ph > 4 && beta < MATE - 200 && evaluate() >= beta) {
    var oe = ep, o1 = h1, o2 = h2, oh = hf;
    uH1[pl] = h1;
    uH2[pl] = h2;
    uHf[pl] = hf;
    pl++;
    hf = 0;
    if (ep >= 0) {
      h1 ^= Z1[13][32 + ep % 16];
      h2 ^= Z2[13][32 + ep % 16];
      ep = -1;
    }
    sd = -sd;
    h1 ^= Z1[13][0];
    h2 ^= Z2[13][0];
    v = -search(depth - 3, -beta, 1 - beta, y + 1, false);
    pl--;
    sd = -sd;
    ep = oe;
    h1 = o1;
    h2 = o2;
    hf = oh;
    if (stop) return 0;
    if (v >= beta) return beta;
  }
  var l = LST[y], sc = SCR[y], n = gen(l, false), i, m, c, leg = 0, best = -MATE * 2, bm = 0;
  score(l, sc, n, tt, y);
  for (i = 0; i < n; i++) {
    m = pick(l, sc, i, n);
    c = bd[m >> 7 & 127] || m >> 14 & 7;
    if (!make(m)) continue;
    leg++;
    if (leg === 1) v = -search(depth - 1, -beta, -alpha, y + 1, true);
    else {
      v = -search(depth - 1 - (leg > 4 && depth > 2 && !c && !chk ? leg > 12 ? 2 : 1 : 0), -alpha - 1, -alpha, y + 1, true);
      if (v > alpha && !stop) v = -search(depth - 1, -beta, -alpha, y + 1, true);
    }
    undo();
    if (stop) return 0;
    if (v > best) {
      best = v;
      bm = m;
    }
    if (v > alpha) alpha = v;
    if (alpha >= beta) {
      if (!c) {
        if (kil[y * 2] !== m) {
          kil[y * 2 + 1] = kil[y * 2];
          kil[y * 2] = m;
        }
        i = (6 + bd[m & 127]) * 128 + (m >> 7 & 127);
        his[i] = Math.min(8e7, his[i] + depth * depth);
      }
      break;
    }
  }
  if (!leg) return chk ? y - MATE : 0;
  tK[ti] = h2;
  tM[ti] = bm;
  tD[ti] = depth;
  tF[ti] = best >= beta ? 1 : best <= a0 ? 2 : 0;
  tS[ti] = best > MATE - 200 ? best + y : best < 200 - MATE ? best - y : best;
  return best;
}
function rootScores(depth) {
  var l = new Int32Array(256), n = gen(l, false), out = [], i, v;
  for (i = 0; i < n; i++) {
    if (!make(l[i])) continue;
    v = hf >= 100 || repeated() || bare() ? 0 : -search(depth - 1, -MATE * 2, MATE * 2, 1, true);
    undo();
    if (stop) return null;
    out.push({ m: l[i], s: v });
  }
  return out.sort(function(a, b) {
    return b.s - a.s;
  });
}
function begin(ms) {
  deadline = Date.now() + ms;
  stop = false;
  nodes = 0;
  for (var i = 0; i < 256; i++) kil[i] = 0;
  for (i = 0; i < his.length; i++) his[i] >>= 3;
}
function think(maxDepth, ms) {
  begin(1e9);
  var res = rootScores(1), d, r;
  deadline = Date.now() + ms;
  for (d = 2; d <= maxDepth && res.length > 1; d++) {
    r = rootScores(d);
    if (!r) break;
    res = r;
    if (Math.abs(r[0].s) > MATE - 200) break;
  }
  return res;
}
function thinkBest(maxDepth, ms) {
  var res = think(1, 0);
  if (!res.length) return null;
  begin(ms);
  var bm = res[0].m, bs = res[0].s, l = new Int32Array(256), d, i, j, v, a, cur, ok = res.map(function(x) {
    return x.m;
  });
  if (ok.length === 1) return { m: bm, s: bs, d: 1 };
  for (d = 2; d <= maxDepth; d++) {
    a = -MATE * 2;
    cur = 0;
    for (i = 0; i < ok.length; i++) {
      make(ok[i]);
      if (hf >= 100 || repeated() || bare()) v = 0;
      else if (!i) v = -search(d - 1, -MATE * 2, -a, 1, true);
      else {
        v = -search(d - 1, -a - 1, -a, 1, true);
        if (v > a && !stop) v = -search(d - 1, -MATE * 2, -a, 1, true);
      }
      undo();
      if (stop) break;
      if (v > a) {
        a = v;
        cur = ok[i];
        j = i;
      }
    }
    if (cur) {
      bm = cur;
      bs = a;
      ok.splice(j, 1);
      ok.unshift(cur);
    }
    if (stop || Math.abs(bs) > MATE - 200) break;
    if (Date.now() > deadline - ms * 0.45) break;
  }
  return { m: bm, s: bs, d };
}
var BOOK = [
  "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O",
  "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6",
  "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O",
  "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4",
  "e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5",
  "e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bc5",
  "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5",
  "e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5",
  "e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6",
  "e4 e6 d4 d5 Nc3 Nf6 Bg5 Be7 e5 Nfd7",
  "e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6",
  "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6",
  "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6",
  "e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7",
  "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6",
  "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5",
  "d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5",
  "d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5",
  "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5",
  "d4 d5 Nf3 Nf6 Bf4 e6 e3 Bd6 Bg3 O-O",
  "d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7",
  "c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5",
  "Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O"
].map(function(s) {
  return s.split(" ");
});
function bookMove(moves) {
  var c = [];
  BOOK.forEach(function(b) {
    if (b.length <= moves.length) return;
    for (var i = 0; i < moves.length; i++) if (b[i] !== moves[i]) return;
    c.push(b[moves.length]);
  });
  return c.length ? c[Math.floor(Math.random() * c.length)] : null;
}
var START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
function step(g, san) {
  var o = g.move(san, { sloppy: true });
  if (!o) return null;
  var a = sqOf(o.from), b = sqOf(o.to), pr = o.promotion ? NO[o.promotion] : 0, l = [], n = gen(l, false), i;
  for (i = 0; i < n; i++) if ((l[i] & 127) === a && (l[i] >> 7 & 127) === b && (l[i] >> 14 & 7) === pr && make(l[i])) return o;
  return null;
}
function load(moves, fen) {
  var g = fen ? new Chess(fen) : new Chess();
  setFen(fen || START);
  for (var i = 0; i < moves.length; i++) step(g, moves[i]);
  return g;
}
function sanOf(g, m) {
  var o = g.move({ from: sqStr(m & 127), to: sqStr(m >> 7 & 127), promotion: TY[m >> 14 & 7] || "q" });
  if (!o) return null;
  g.undo();
  return o.san;
}
function judge(g, played, ms) {
  var r = think(4, ms);
  if (!r.length) return { loss: 0 };
  var best = r[0], mine = null, i;
  for (i = 0; i < r.length && !mine; i++) if (sanOf(g, r[i].m) === played) mine = r[i];
  var cap = function(v) {
    return Math.max(-1500, Math.min(1500, v));
  };
  return { loss: mine ? cap(best.s) - cap(mine.s) : 0, best: sanOf(g, best.m), bestScore: best.s, playedScore: mine ? mine.s : null, mate: best.s > MATE - 200, mated: !!mine && mine.s < 200 - MATE && best.s > 200 - MATE };
}
var LEVEL = { kolay: { d: 2, ms: 300, noise: 170 }, orta: { d: 3, ms: 600, noise: 45 }, zor: { d: 5, ms: 900 }, usta: { d: 40, ms: 1700 } };
self.onmessage = function(e) {
  var q = e.data, mv = q.moves || [], g, r, i;
  if (q.type === "best") {
    g = load(mv, q.fen);
    var L = LEVEL[q.level] || LEVEL.orta, bk = !q.fen && !q.nobook && mv.length < 12 ? bookMove(mv) : null;
    if (bk && g.move(bk)) {
      g.undo();
      self.postMessage({ id: q.id, san: bk, book: true });
      return;
    }
    if (!L.noise) {
      r = thinkBest(L.d, q.ms || L.ms);
      self.postMessage(r ? { id: q.id, san: sanOf(g, r.m), score: r.s, depth: r.d } : { id: q.id, san: null });
      return;
    }
    r = think(L.d, L.ms);
    if (!r.length) {
      self.postMessage({ id: q.id, san: null });
      return;
    }
    var ok = r.filter(function(x) {
      return x.s >= r[0].s - L.noise;
    });
    if (q.level === "kolay" && Math.random() < 0.25) ok = r.slice(0, Math.min(r.length, 8));
    r = ok[Math.floor(Math.random() * ok.length)];
    self.postMessage({ id: q.id, san: sanOf(g, r.m), score: r.s });
  } else if (q.type === "review") {
    g = load(mv);
    r = judge(g, q.played, 500);
    r.id = q.id;
    self.postMessage(r);
  } else if (q.type === "analiz") {
    var list = [];
    g = load([]);
    for (i = 0; i < mv.length; i++) {
      if (!q.color || i % 2 === 0 === (q.color === "w")) {
        r = judge(g, mv[i], 180);
        list.push({ ply: i + 1, san: mv[i], best: r.best, loss: r.loss, mate: r.mate, mated: r.mated });
      }
      if (!step(g, mv[i])) break;
    }
    self.postMessage({ id: q.id, list });
  }
};
