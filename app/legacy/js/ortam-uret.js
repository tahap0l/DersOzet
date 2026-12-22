/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
var OrtamUret = function() {
  var PI2 = Math.PI * 2;
  function rast(s) {
    return function() {
      s = s * 48271 % 2147483647;
      return s / 2147483647;
    };
  }
  function dizi(n) {
    return new Float32Array(n);
  }
  function beyaz(n, r) {
    var y = dizi(n), i;
    for (i = 0; i < n; i++) y[i] = r() * 2 - 1;
    return y;
  }
  function suz(x, tip, f, q, sr) {
    var n = x.length, y = dizi(n), w = PI2 * Math.min(f, sr * 0.46) / sr, c = Math.cos(w), a = Math.sin(w) / (2 * (q || 0.707)), b0, b1, b2, a0 = 1 + a, x1 = 0, x2 = 0, y1 = 0, y2 = 0, i, v;
    if (tip === "al") {
      b0 = b2 = (1 - c) / 2;
      b1 = 1 - c;
    } else if (tip === "yu") {
      b0 = b2 = (1 + c) / 2;
      b1 = -1 - c;
    } else {
      b0 = a;
      b1 = 0;
      b2 = -a;
    }
    b0 /= a0;
    b1 /= a0;
    b2 /= a0;
    var a1 = -2 * c / a0, a2 = (1 - a) / a0;
    for (i = n - Math.min(n, sr); i < n; i++) {
      v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x[i];
      y2 = y1;
      y1 = v;
    }
    for (i = 0; i < n; i++) {
      v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x[i];
      y2 = y1;
      y1 = v;
      y[i] = v;
    }
    return y;
  }
  function pembe(n, r) {
    var x = beyaz(n, r), y = dizi(n), b = [0, 0, 0, 0, 0, 0, 0], g, i, w;
    for (g = 0; g < 2; g++) for (i = g ? 0 : Math.max(0, n - 6e4); i < n; i++) {
      w = x[i];
      b[0] = 0.99886 * b[0] + w * 0.0555179;
      b[1] = 0.99332 * b[1] + w * 0.0750759;
      b[2] = 0.969 * b[2] + w * 0.153852;
      b[3] = 0.8665 * b[3] + w * 0.3104856;
      b[4] = 0.55 * b[4] + w * 0.5329522;
      b[5] = -0.7616 * b[5] - w * 0.016898;
      if (g) y[i] = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + w * 0.5362) * 0.11;
      b[6] = w * 0.115926;
    }
    return y;
  }
  function kahve(n, r) {
    var x = beyaz(n, r), y = dizi(n), v = 0, g, i;
    for (g = 0; g < 2; g++) for (i = g ? 0 : Math.max(0, n - 4e4); i < n; i++) {
      v = v * 0.9985 + x[i] * 0.05;
      if (g) y[i] = v;
    }
    return suz(y, "yu", 28, 0.7, 32e3);
  }
  function tablo(n, f) {
    var T = dizi(Math.ceil(n / 64) + 2), i;
    for (i = 0; i < T.length; i++) T[i] = f(i * 64);
    return function(i2) {
      var p = i2 / 64, j = p | 0;
      return T[j] + (T[j + 1] - T[j]) * (p - j);
    };
  }
  function salin(n, l) {
    var f = tablo(n, function(i) {
      var s = 0, k;
      for (k = 0; k < l.length; k++) s += l[k][1] * Math.sin(PI2 * (l[k][0] * i / n + l[k][2]));
      return s;
    });
    return function(i) {
      return f(i % n);
    };
  }
  function ekle(k, bas, u, pan, f) {
    var n = k[0].length, L = Math.cos(pan * Math.PI / 2), R = Math.sin(pan * Math.PI / 2), i, j, v;
    bas = Math.round(bas);
    for (i = 0; i < u; i++) {
      v = f(i);
      j = (bas + i) % n;
      if (j < 0) j += n;
      k[0][j] += v * L;
      if (k[1]) k[1][j] += v * R;
    }
  }
  function titre(k, sr, bas, u, pan, P, gir, dal) {
    u = Math.round(u);
    var y = dizi(u), i;
    P.forEach(function(p) {
      var w = PI2 * p[1] / sr, q = Math.exp(-1 / (p[2] * sr)), c = 2 * q * Math.cos(w), d = q * q, z = p[3] || 0, b = p[0] * Math.sin(z - w) / q, a = p[0] * Math.sin(z - 2 * w) / d, v;
      for (var i2 = 0; i2 < u; i2++) {
        v = c * b - d * a;
        a = b;
        b = v;
        y[i2] += v;
      }
    });
    var so = Math.min(u, Math.round(sr * 0.02));
    ekle(k, bas, u, pan, function(i2) {
      return y[i2] * (i2 < gir ? i2 / gir : 1) * (u - i2 < so ? (u - i2) / so : 1) * (dal ? dal(i2) : 1);
    });
  }
  function damla(k, sr, r, adet, f0, f1, t0, t1, g, us) {
    for (var i = 0; i < adet; i++) {
      var f = f0 * Math.pow(f1 / f0, r()), t = t0 + (t1 - t0) * r();
      titre(k, sr, r() * k[0].length, t * 7 * sr, 0.15 + r() * 0.7, [[g * Math.pow(r(), us || 3), f, t, r() * 6]], 6);
    }
  }
  function patla(k, sr, r, bas, g, t, pan, ses) {
    t *= sr;
    ekle(k, bas, Math.round(t * 7), pan, function(j) {
      return g * ses[(j * 1 + Math.round(bas)) % ses.length] * Math.exp(-j / t) * Math.min(1, j / 4);
    });
  }
  function otus(k, sr, bas, sure, g, pan, f, tin) {
    var n = Math.round(sure * sr), p = 0, y = dizi(n), i, z;
    for (i = 0; i < n; i++) {
      p += f(i / n) / sr;
      z = Math.pow(Math.sin(Math.PI * i / n), tin || 0.7);
      y[i] = g * z * (Math.sin(PI2 * p) + 0.14 * Math.sin(PI2 * 2 * p) + 0.05 * Math.sin(PI2 * 3 * p));
    }
    ekle(k, bas, n, pan, function(j) {
      return y[j];
    });
    [[0.071, 0.2], [0.127, 0.12], [0.203, 0.07]].forEach(function(e, m) {
      ekle(k, bas + e[0] * sr, n, m % 2 ? pan : 1 - pan, function(j) {
        return y[j] * e[1];
      });
    });
  }
  function yanki(k, sr, g) {
    return k.map(function(x, c) {
      var n = x.length, y = dizi(n), D = [0.019, 0.031, 0.047, 0.067, 0.097, 0.139, 0.191].map(function(d) {
        return Math.round((d + c * 43e-4) * sr);
      }), i, j, v, q, G = D.map(function(d, j2) {
        return g * Math.pow(0.74, j2);
      });
      for (i = 0; i < n; i++) {
        v = x[i];
        for (j = 0; j < 7; j++) {
          q = i - D[j];
          v += x[q < 0 ? q + n : q] * G[j];
        }
        y[i] = v;
      }
      return y;
    });
  }
  function ayarla(k, rms, tepe) {
    var s = 0, m = 0, n = k[0].length * k.length, g;
    k.forEach(function(x) {
      for (var i = 0; i < x.length; i++) {
        s += x[i] * x[i];
        var a = x[i] < 0 ? -x[i] : x[i];
        if (a > m) m = a;
      }
    });
    g = Math.min(rms / Math.sqrt(s / n || 1), tepe * 1.6 / (m || 1));
    k.forEach(function(x) {
      for (var i = 0; i < x.length; i++) {
        var v = x[i] * g;
        var b = v < 0 ? -v : v, c = tepe * 0.7;
        x[i] = b <= c ? v : (v < 0 ? -1 : 1) * (c + (tepe - c) * Math.tanh((b - c) / (tepe - c)));
      }
    });
    return k;
  }
  function iki(f) {
    return [f(0), f(1)];
  }
  var S = {
    yagmur: function() {
      var sr = 32e3, n = sr * 20, r = rast(11), m = salin(n, [[2, 0.07, 0], [5, 0.05, 0.3], [11, 0.03, 0.7]]), k = iki(function() {
        var a = suz(pembe(n, r), "yu", 720, 0.6, sr), b = suz(beyaz(n, r), "yu", 3200, 0.7, sr), y = dizi(n);
        for (var i = 0; i < n; i++) y[i] = (a[i] * 0.72 + b[i] * 0.085) * (1 + m(i));
        return y;
      });
      damla(k, sr, r, 3400, 1500, 7200, 1e-3, 4e-3, 0.4);
      damla(k, sr, r, 130, 480, 1500, 8e-3, 0.02, 0.3);
      return [sr, ayarla(k, 0.062, 0.6)];
    },
    gok: function() {
      var sr = 22050, n = sr * 64, r = rast(5), k = iki(function() {
        var x = suz(kahve(n, r), "al", 190, 0.6, sr), y = dizi(n), i;
        for (i = 0; i < n; i++) y[i] = x[i] * 0.035;
        return y;
      }), a = suz(kahve(n, r), "al", 240, 0.7, sr), b = suz(pembe(n, r), "al", 950, 0.6, sr);
      [[3.5, 1, 0.3], [21, 0.55, 0.75], [36, 0.8, 0.55], [51.5, 0.42, 0.2]].forEach(function(e) {
        var u = sr * 11, T = [], i;
        for (i = 0; i < 9; i++) T.push([Math.pow(r(), 1.6) * 4.6 * sr, 0.35 + r() * 0.65, (0.35 + r() * 1.3) * sr]);
        var zf = tablo(u, function(j) {
          var z = 0, q;
          for (q = 0; q < T.length; q++) if (j > T[q][0]) {
            var d = j - T[q][0];
            z += T[q][1] * Math.min(1, d / (sr * 0.05)) * Math.exp(-d / T[q][2]);
          }
          return z * Math.max(0, Math.min(1, (u - j) / sr));
        }), kf = tablo(u, function(j) {
          return 1.5 * Math.exp(-j / (sr * 1.1));
        }), s = Math.round(e[0] * sr);
        ekle(k, s, u, e[2], function(j) {
          var q = (s + j) % n;
          return e[1] * zf(j) * (a[q] * 2.6 + b[q] * kf(j));
        });
      });
      return [sr, ayarla(k, 0.06, 0.7)];
    },
    dalga: function() {
      var sr = 24e3, n = sr * 50, r = rast(23), W = [[0, 9.5, 1], [10.4, 8.6, 0.72], [19.6, 10.4, 0.92], [30.8, 8.2, 0.6], [39.4, 10.2, 0.85]], e = dizi(n), h = dizi(n);
      W.forEach(function(w) {
        var u = Math.round((w[1] + 3.5) * sr), t = w[1] * 0.42 * sr;
        for (var i = 0; i < u; i++) {
          var j = (Math.round(w[0] * sr) + i) % n, z = i < t ? Math.pow(i / t, 1.9) : Math.exp(-(i - t) / (sr * 1.9)), f = i < t * 0.5 ? 0 : Math.pow(Math.min(1, (i - t * 0.5) / (t * 0.62)), 2.2) * (i < t * 1.12 ? 1 : Math.exp(-(i - t * 1.12) / (sr * 2.3)));
          e[j] += w[2] * z * Math.min(1, (u - i) / (sr * 0.8));
          h[j] += w[2] * f * Math.min(1, (u - i) / (sr * 0.8));
        }
      });
      var k = iki(function() {
        var a = suz(pembe(n, r), "al", 620, 0.6, sr), b = suz(suz(beyaz(n, r), "yu", 1100, 0.6, sr), "al", 6500, 0.6, sr), c = suz(kahve(n, r), "al", 160, 0.7, sr), y = dizi(n);
        for (var i = 0; i < n; i++) y[i] = a[i] * (0.12 + e[i] * 1.5) + b[i] * (8e-3 + h[i] * 0.17) + c[i] * (0.1 + e[i] * 0.3);
        return y;
      });
      return [sr, ayarla(k, 0.066, 0.7)];
    },
    ruzgar: function() {
      var sr = 24e3, n = sr * 40, r = rast(41), F = salin(n, [[3, 0.5, 0.1], [7, 0.32, 0.6], [13, 0.16, 0.2]]), A = salin(n, [[2, 0.3, 0.4], [5, 0.22, 0.9], [11, 0.1, 0.3]]);
      return [sr, ayarla(iki(function(c) {
        var x = pembe(n, r), l = suz(x, "al", 260, 0.7, sr), y = dizi(n), b = 0, d = 0, g, i, ff = tablo(n, function(i2) {
          return 2 * Math.sin(Math.PI * Math.min(0.2, 430 * Math.pow(2, F(i2 + c * 900) * 1.15) / sr));
        }), aa = tablo(n, function(i2) {
          return Math.max(0.12, 0.62 + A(i2));
        });
        for (g = 0; g < 2; g++) for (i = g ? 0 : n - sr; i < n; i++) {
          var f = ff(i), q = 0.4, hp = x[i] - d - q * b;
          b += f * hp;
          d += f * b;
          if (g) y[i] = (b * 0.85 + l[i] * 0.7) * aa(i);
        }
        return y;
      }), 0.058, 0.7)];
    },
    ates: function() {
      var sr = 32e3, n = sr * 30, r = rast(77), m = salin(n, [[9, 0.16, 0], [23, 0.12, 0.4], [41, 0.1, 0.8], [67, 0.07, 0.1]]), b = suz(beyaz(n, r), "yu", 1300, 0.7, sr), g = suz(beyaz(n, r), "ba", 620, 1.1, sr), i;
      var k = iki(function() {
        var a = suz(kahve(n, r), "al", 170, 0.6, sr), h = suz(pembe(n, r), "yu", 900, 0.7, sr), y = dizi(n);
        for (var i2 = 0; i2 < n; i2++) y[i2] = (a[i2] * 0.32 + h[i2] * 0.05) * (1 + m(i2));
        return y;
      });
      for (i = 0; i < 330; i++) patla(k, sr, r, r() * n, 0.06 + 0.8 * Math.pow(r(), 5), 6e-4 + r() * 28e-4, 0.2 + r() * 0.6, b);
      for (i = 0; i < 46; i++) patla(k, sr, r, r() * n, 0.3 + 1.5 * Math.pow(r(), 3), 5e-3 + r() * 0.014, 0.25 + r() * 0.5, g);
      return [sr, ayarla(k, 0.05, 0.7)];
    },
    kus: function() {
      var sr = 24e3, n = sr * 48, r = rast(19), k = iki(function() {
        var a = suz(suz(pembe(n, r), "yu", 300, 0.7, sr), "al", 2600, 0.6, sr), m = salin(n, [[4, 0.3, r()], [9, 0.2, r()]]), y = dizi(n);
        for (var i2 = 0; i2 < n; i2++) y[i2] = a[i2] * 0.035 * (1 + m(i2));
        return y;
      }), t, i, q;
      function kez(ara, f) {
        t = r() * ara;
        while (t < 47) {
          f(t * sr);
          t += ara * (0.55 + r() * 0.9);
        }
      }
      kez(4.6, function(b) {
        var a = 0.1 + r() * 0.16, p = 0.1 + r() * 0.3, m = 3 + Math.floor(r() * 4), f = 4300 + r() * 900;
        for (i = 0; i < m; i++) otus(k, sr, b + i * 0.118 * sr, 0.062, a, p, function(x) {
          return f * (1.16 - 0.42 * x);
        }, 0.6);
      });
      kez(6.2, function(b) {
        var a = 0.08 + r() * 0.12, p = 0.6 + r() * 0.3, m = 3 + Math.floor(r() * 3), f = 3900 + r() * 500;
        for (i = 0; i < m; i++) {
          otus(k, sr, b + i * 0.3 * sr, 0.11, a, p, function() {
            return f * 1.22;
          }, 0.4);
          otus(k, sr, b + (i * 0.3 + 0.135) * sr, 0.13, a * 0.85, p, function() {
            return f * 0.94;
          }, 0.4);
        }
      });
      kez(8.4, function(b) {
        var a = 0.09 + r() * 0.12, p = 0.3 + r() * 0.4, m = 3 + Math.floor(r() * 3), z = 0;
        for (i = 0; i < m; i++) {
          (function() {
            var f = 1750 + r() * 950, g = (r() - 0.5) * 0.34, d = 0.15 + r() * 0.2, v = 18 + r() * 14;
            otus(k, sr, b + z * sr, d, a, p, function(x) {
              return f * (1 + g * x) * (1 + 0.012 * Math.sin(PI2 * v * x * d));
            }, 0.5);
            z += d + 0.04 + r() * 0.09;
          })();
        }
      });
      [9.5, 31].forEach(function(b) {
        for (q = 0; q < 3; q++) {
          otus(k, sr, (b + q * 1.25) * sr, 0.2, 0.05, 0.82, function() {
            return 668;
          }, 0.5);
          otus(k, sr, (b + q * 1.25 + 0.36) * sr, 0.3, 0.045, 0.82, function() {
            return 530;
          }, 0.5);
        }
      });
      return [sr, ayarla(k, 0.03, 0.5)];
    },
    gece: function() {
      var sr = 24e3, n = sr * 24, r = rast(31), k = iki(function() {
        var a = suz(pembe(n, r), "al", 700, 0.6, sr), y = dizi(n), m = salin(n, [[3, 0.25, r()], [7, 0.15, r()]]);
        for (var i2 = 0; i2 < n; i2++) y[i2] = a[i2] * 0.05 * (1 + m(i2));
        return y;
      }), i;
      function cir(f, ara, adet, g, pan, kay) {
        var w = PI2 * f / sr, u = Math.round(0.017 * sr), T = Math.round(24 / ara);
        for (var c = 0; c < T; c++) for (var j = 0; j < adet; j++) (function(b, a) {
          ekle(k, b, u, pan, function(q) {
            return a * Math.sin(Math.PI * q / u) * Math.sin(w * q);
          });
        })((c * 24 / T + kay + j * 0.031 + (r() - 0.5) * 0.012) * sr, g * (0.75 + r() * 0.25));
      }
      cir(4320, 0.62, 4, 0.16, 0.22, 0);
      cir(4710, 0.81, 3, 0.1, 0.8, 0.2);
      cir(3980, 1.25, 5, 0.055, 0.5, 0.5);
      var sz = tablo(n, function(i2) {
        return Math.max(0, Math.sin(PI2 * 4 * i2 / n));
      });
      ekle(k, 0, n, 0.7, function(i2) {
        return 9e-3 * sz(i2) * (1 + Math.sin(PI2 * 42 * i2 / sr)) * Math.sin(PI2 * 5200 * i2 / sr);
      });
      for (i = 0; i < 2; i++) {
        otus(k, sr, (11 + i * 0.62) * sr, 0.34, 0.05, 0.35, function(x) {
          return 392 - 26 * x;
        }, 0.5);
      }
      otus(k, sr, 12.5 * sr, 0.7, 0.06, 0.35, function(x) {
        return 398 - 40 * x;
      }, 0.5);
      return [sr, ayarla(k, 0.03, 0.5)];
    },
    kafe: function() {
      var h = 12e3, sr = 24e3, m = h * 40, r = rast(97), A = [dizi(m), dizi(m)], V = [[730, 1090, 2440], [530, 1840, 2480], [390, 1990, 2550], [570, 840, 2410], [440, 1020, 2240], [300, 870, 2240], [660, 1720, 2410], [350, 1600, 2300]], v, i;
      for (v = 0; v < 9; v++) (function() {
        var y = dizi(m), f0 = v % 2 ? 175 + r() * 60 : 98 + r() * 36, k2 = f0 > 150 ? 1.16 : 1, t = Math.round(r() * h * 2), ph = 0, lp = 0, s = [0, 0, 0, 0, 0, 0], son = m - h * 0.3;
        while (t < son) {
          var hece = 4 + Math.floor(r() * 11), c;
          for (c = 0; c < hece && t < son; c++) {
            var u = Math.round((0.12 + r() * 0.13) * h), F = V[Math.floor(r() * 8)], R = [], q, g = 0.55 + r() * 0.45, f = f0 * (1.14 - 0.26 * c / hece) * (0.94 + r() * 0.12), sus = r() < 0.5 ? Math.round((0.02 + r() * 0.035) * h) : 0, z;
            for (q = 0; q < 3; q++) {
              var b = Math.exp(-Math.PI * [80, 110, 160][q] / h);
              R.push([2 * b * Math.cos(PI2 * F[q] * k2 / h), -b * b, (1 - b) * [1, 1.5, 1.1][q]]);
            }
            for (i = 0; i < u && t < m; i++, t++) {
              ph += f * (1 - 0.05 * i / u) / h;
              if (ph >= 1) ph -= 1;
              lp += 0.6 * (1 - 2 * ph - lp);
              z = 0;
              var x = i < sus ? 0 : lp;
              for (q = 0; q < 3; q++) {
                var o2 = x * R[q][2] + R[q][0] * s[q * 2] + R[q][1] * s[q * 2 + 1];
                s[q * 2 + 1] = s[q * 2];
                s[q * 2] = o2;
                z += o2;
              }
              y[t] = g * (z * Math.min(1, i / 220, (u - i) / 460) + (i < sus ? (r() - 0.5) * 0.2 * Math.min(1, i / 60, (sus - i) / 60) : 0));
            }
          }
          t += Math.round((0.25 + r() * r() * 2.6) * h);
        }
        [[0, 1], [m * 0.31, 0.6], [m * 0.67, 0.42]].forEach(function(e, j) {
          var p = r(), L = Math.cos(p * Math.PI / 2) * e[1], Q = Math.sin(p * Math.PI / 2) * e[1], d = Math.round(e[0]);
          for (i = 0; i < m; i++) {
            var w = y[(i + d) % m];
            A[0][i] += w * L;
            A[1][i] += w * Q;
          }
        });
      })();
      A = yanki(A.map(function(x) {
        return suz(suz(x, "yu", 210, 0.7, h), "al", 3e3, 0.6, h);
      }), h, 0.3);
      var n = m * 2, k = A.map(function(x) {
        var y = dizi(n), i2;
        for (i2 = 0; i2 < m; i2++) {
          y[i2 * 2] = x[i2];
          y[i2 * 2 + 1] = (x[i2] + x[(i2 + 1) % m]) / 2;
        }
        return y;
      }), o = suz(pembe(n, r), "al", 1400, 0.6, sr);
      ayarla(k, 0.05, 0.8);
      for (i = 0; i < n; i++) {
        k[0][i] += o[i] * 0.02;
        k[1][i] += o[(i + 5e3) % n] * 0.02;
      }
      for (i = 0; i < 17; i++) (function() {
        var b = r() * n, p = 0.15 + r() * 0.7, kac = r() < 0.3 ? 4 : 1 + Math.floor(r() * 2), g = 0.035 + r() * 0.06, f = 1900 + r() * 1100;
        for (var j = 0; j < kac; j++) titre(k, sr, b + j * (0.09 + r() * 0.07) * sr, 0.45 * sr, p, [1, 1.58, 2.41, 3.3].map(function(o2, q) {
          return [g / (1 + q), f * o2 * (1 + j * 0.013), 0.075 - q * 0.014];
        }), 8);
      })();
      var bu = suz(beyaz(n, r), "ba", 4200, 0.8, sr);
      ekle(k, 24 * sr, 4 * sr, 0.8, function(i2) {
        return 0.035 * bu[i2] * Math.min(1, i2 / (sr * 0.4), (4 * sr - i2) / (sr * 0.7));
      });
      return [sr, ayarla(k, 0.05, 0.6)];
    },
    tren: function() {
      var sr = 24e3, n = sr * 32, r = rast(61), m = salin(n, [[16, 0.1, 0], [27, 0.07, 0.5]]), b = suz(beyaz(n, r), "al", 420, 0.8, sr), c = suz(beyaz(n, r), "ba", 1900, 1.2, sr), k = iki(function() {
        var a = suz(kahve(n, r), "al", 210, 0.6, sr), h = suz(suz(pembe(n, r), "yu", 200, 0.7, sr), "al", 1500, 0.6, sr), y = dizi(n);
        for (var i2 = 0; i2 < n; i2++) y[i2] = (a[i2] * 0.34 + h[i2] * 0.2) * (1 + m(i2));
        return y;
      }), T = 20, i;
      for (i = 0; i < T; i++) [[0, 1], [0.15, 0.72], [0.7, 0.8], [0.85, 0.58]].forEach(function(e) {
        var s = Math.round((i * 32 / T + e[0] + 0.02 + (r() - 0.5) * 0.012) * sr), g = e[1] * (0.8 + r() * 0.3), w = PI2 * 82 / sr;
        ekle(k, s, Math.round(sr * 0.3), 0.42 + r() * 0.16, function(j) {
          return g * (0.17 * Math.sin(w * j) * Math.exp(-j / (sr * 0.05)) + 1.05 * b[(s + j) % n] * Math.exp(-j / (sr * 0.03)) + 0.28 * c[(s + j) % n] * Math.exp(-j / (sr * 0.012))) * Math.min(1, j / 30);
        });
      });
      return [sr, ayarla(k, 0.062, 0.7)];
    },
    saat: function() {
      var sr = 24e3, n = sr * 4, k = [dizi(n)], i;
      for (i = 0; i < 4; i++) (function(t) {
        var f = t ? 0.86 : 1;
        titre(k, sr, i * sr + 1200, 0.18 * sr, 0, [[0.5, 2350 * f, 7e-3], [0.26, 3700 * f, 4e-3], [0.3, 1180 * f, 0.012], [0.26, 410 * f, 0.022]], 5);
        titre(k, sr, i * sr + 1200 + 0.034 * sr, 0.03 * sr, 0, [[0.1, 3e3 * f, 3e-3]], 5);
      })(i % 2);
      return [sr, ayarla(k, 0.02, 0.4)];
    },
    ugultu: function() {
      var sr = 24e3, n = sr * 20, r = rast(3);
      return [sr, ayarla(iki(function() {
        return suz(kahve(n, r), "al", 520, 0.5, sr);
      }), 0.08, 0.7)];
    },
    beyaz: function() {
      var sr = 32e3, n = sr * 12, r = rast(29);
      return [sr, ayarla(iki(function() {
        var a = suz(beyaz(n, r), "al", 7200, 0.5, sr), b = pembe(n, r), y = dizi(n);
        for (var i = 0; i < n; i++) y[i] = a[i] * 0.14 + b[i] * 0.5;
        return y;
      }), 0.05, 0.6)];
    },
    /* yavaş, yumuşak tuşlar: kendi bestesi; akorlar sabit, üstteki notalar tohumlu rastgele */
    tus: function() {
      var sr = 22050, sn = 4.5, A = [[53, 57, 60, 64, 67], [52, 55, 59, 62, 67], [50, 53, 57, 60, 64], [48, 55, 59, 62, 64], [45, 52, 55, 60, 64], [50, 57, 60, 65, 69], [55, 59, 62, 65, 69], [48, 52, 55, 59, 62], [53, 57, 60, 64, 69], [55, 59, 62, 64, 71], [52, 55, 59, 62, 67], [45, 52, 57, 60, 64], [50, 53, 57, 60, 65], [55, 60, 62, 65, 69], [48, 55, 60, 64, 67], [48, 52, 55, 60, 62]], n = Math.round(sr * sn * 16), k = [dizi(n), dizi(n)], r = rast(2026), P = [72, 74, 76, 79, 81, 84], dal = tablo(sr * 10, function(i) {
        return 1 + 0.07 * Math.sin(PI2 * 4.6 * i / sr);
      });
      function nota(t, m, g, pan, uz) {
        var f = 440 * Math.pow(2, (m - 69) / 12);
        titre(k, sr, (t + 0.01) * sr, uz * 4.2 * sr, pan, [[g, f, uz], [g * 0.3, f * 2, uz * 0.34, 0.4], [g * 0.09, f * 3, uz * 0.18], [g * 0.035, f * 7, 0.05]], sr * 0.012, dal);
      }
      A.forEach(function(a, i) {
        a.forEach(function(m, j) {
          nota(i * sn + j * (0.045 + r() * 0.05), m, j ? 0.13 : 0.19, 0.3 + j * 0.1, j ? 1.5 : 2.1);
        });
        if (i % 2) nota(i * sn + sn / 2, a[0] + 12, 0.07, 0.4, 1.2);
        var c = 1 + Math.floor(r() * 3), t = 0.9 + r() * 0.6;
        while (c-- && t < 4.1) {
          var h = P.filter(function(p) {
            return a.some(function(q) {
              return (p - q) % 12 === 0;
            });
          }), l = h.length ? h : P;
          nota(i * sn + t, l[Math.floor(r() * l.length)], 0.085 + r() * 0.035, 0.55 + r() * 0.25, 1.1);
          t += [0.56, 1.12, 1.69][Math.floor(r() * 3)];
        }
      });
      return [sr, ayarla(yanki(k.map(function(x) {
        return suz(x, "al", 2600, 0.6, sr);
      }), sr, 0.2), 0.06, 0.6)];
    }
  };
  return { adlar: Object.keys(S), uret: function(ad) {
    var x = S[ad] && S[ad]();
    return x ? { sr: x[0], k: x[1] } : null;
  } };
}();
if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) self.onmessage = function(e) {
  var x = null;
  try {
    x = OrtamUret.uret(e.data);
  } catch (h) {
  }
  self.postMessage({ ad: e.data, sr: x && x.sr, k: x && x.k }, x ? x.k.map(function(a) {
    return a.buffer;
  }) : []);
};
