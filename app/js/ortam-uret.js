/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * ortam-uret.js: ortam seslerini cihazda hesaplar (yağmur, dalga, ateş, kuş, kafe…). Ses dosyası indirilmez, internetsiz çalışır.
 *  - İşçi (Worker) olarak çalışır; açılamazsa aynı dosya sayfaya yüklenir ve OrtamUret.uret() doğrudan çağrılır.
 *  - Her ses bir döngüdür. Gürültü ve olaylar dairesel hesaplanır (sondan taşan başa eklenir); döngünün ek yeri duyulmaz.
 *  - uret(ad) → { sr, k: [Float32Array sol, sağ] } ya da tek kanal.
 */
'use strict';
var OrtamUret = (function(){
  var PI2 = Math.PI * 2;
  function rast(s){ return function(){ s = (s * 48271) % 2147483647; return s / 2147483647; }; }
  function dizi(n){ return new Float32Array(n); }
  function beyaz(n, r){ var y = dizi(n), i; for (i = 0; i < n; i++) y[i] = r() * 2 - 1; return y; }
  /* ikinci derece süzgeç; önce son bir saniye işlenir ki başlangıçla bitiş birbirini tutsun */
  function suz(x, tip, f, q, sr){
    var n = x.length, y = dizi(n), w = PI2 * Math.min(f, sr * .46) / sr, c = Math.cos(w), a = Math.sin(w) / (2 * (q || .707)), b0, b1, b2, a0 = 1 + a, x1 = 0, x2 = 0, y1 = 0, y2 = 0, i, v;
    if (tip === 'al'){ b0 = b2 = (1 - c) / 2; b1 = 1 - c; } else if (tip === 'yu'){ b0 = b2 = (1 + c) / 2; b1 = -1 - c; } else { b0 = a; b1 = 0; b2 = -a; }
    b0 /= a0; b1 /= a0; b2 /= a0; var a1 = -2 * c / a0, a2 = (1 - a) / a0;
    for (i = n - Math.min(n, sr); i < n; i++){ v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; }
    for (i = 0; i < n; i++){ v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
    return y;
  }
  function pembe(n, r){ // Kellet süzgeci
    var x = beyaz(n, r), y = dizi(n), b = [0, 0, 0, 0, 0, 0, 0], g, i, w;
    for (g = 0; g < 2; g++) for (i = g ? 0 : Math.max(0, n - 60000); i < n; i++){ w = x[i]; b[0] = .99886 * b[0] + w * .0555179; b[1] = .99332 * b[1] + w * .0750759; b[2] = .969 * b[2] + w * .153852; b[3] = .8665 * b[3] + w * .3104856; b[4] = .55 * b[4] + w * .5329522; b[5] = -.7616 * b[5] - w * .016898; if (g) y[i] = (b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + w * .5362) * .11; b[6] = w * .115926; }
    return y;
  }
  function kahve(n, r){ var x = beyaz(n, r), y = dizi(n), v = 0, g, i; for (g = 0; g < 2; g++) for (i = g ? 0 : Math.max(0, n - 40000); i < n; i++){ v = v * .9985 + x[i] * .05; if (g) y[i] = v; } return suz(y, 'yu', 28, .7, 32000); }
  /* döngü boyunca tam sayıda dönen yavaş dalgalanma: [[kaç tur, genlik, faz]] */
  function tablo(n, f){ var T = dizi(Math.ceil(n / 64) + 2), i; for (i = 0; i < T.length; i++) T[i] = f(i * 64); return function(i){ var p = i / 64, j = p | 0; return T[j] + (T[j + 1] - T[j]) * (p - j); }; }
  function salin(n, l){ var f = tablo(n, function(i){ var s = 0, k; for (k = 0; k < l.length; k++) s += l[k][1] * Math.sin(PI2 * (l[k][0] * i / n + l[k][2])); return s; }); return function(i){ return f(i % n); }; }
  function ekle(k, bas, u, pan, f){ var n = k[0].length, L = Math.cos(pan * Math.PI / 2), R = Math.sin(pan * Math.PI / 2), i, j, v; bas = Math.round(bas); for (i = 0; i < u; i++){ v = f(i); j = (bas + i) % n; if (j < 0) j += n; k[0][j] += v * L; if (k[1]) k[1][j] += v * R; } }
  /* sönen titreşimler: P = [[genlik, hertz, sönüm sn, faz]], gir: yumuşak başlangıç (örnek). Her örnekte sin/exp hesaplanmaz. */
  function titre(k, sr, bas, u, pan, P, gir, dal){
    u = Math.round(u); var y = dizi(u), i; P.forEach(function(p){ var w = PI2 * p[1] / sr, q = Math.exp(-1 / (p[2] * sr)), c = 2 * q * Math.cos(w), d = q * q, z = p[3] || 0, b = p[0] * Math.sin(z - w) / q, a = p[0] * Math.sin(z - 2 * w) / d, v; for (var i = 0; i < u; i++){ v = c * b - d * a; a = b; b = v; y[i] += v; } });
    var so = Math.min(u, Math.round(sr * .02)); ekle(k, bas, u, pan, function(i){ return y[i] * (i < gir ? i / gir : 1) * (u - i < so ? (u - i) / so : 1) * (dal ? dal(i) : 1); });
  }
  /* kısa, sönen damla/çıtırtı/tıkırtı */
  function damla(k, sr, r, adet, f0, f1, t0, t1, g, us){
    for (var i = 0; i < adet; i++) { var f = f0 * Math.pow(f1 / f0, r()), t = t0 + (t1 - t0) * r(); titre(k, sr, r() * k[0].length, t * 7 * sr, .15 + r() * .7, [[g * Math.pow(r(), us || 3), f, t, r() * 6]], 6); }
  }
  function patla(k, sr, r, bas, g, t, pan, ses){ t *= sr; ekle(k, bas, Math.round(t * 7), pan, function(j){ return g * ses[(j * 1 + Math.round(bas)) % ses.length] * Math.exp(-j / t) * Math.min(1, j / 4); }); }
  /* düz ses: f(t) hertz */
  function otus(k, sr, bas, sure, g, pan, f, tin){
    var n = Math.round(sure * sr), p = 0, y = dizi(n), i, z; for (i = 0; i < n; i++){ p += f(i / n) / sr; z = Math.pow(Math.sin(Math.PI * i / n), tin || .7); y[i] = g * z * (Math.sin(PI2 * p) + .14 * Math.sin(PI2 * 2 * p) + .05 * Math.sin(PI2 * 3 * p)); }
    ekle(k, bas, n, pan, function(j){ return y[j]; }); [[.071, .2], [.127, .12], [.203, .07]].forEach(function(e, m){ ekle(k, bas + e[0] * sr, n, m % 2 ? pan : 1 - pan, function(j){ return y[j] * e[1]; }); });
  }
  /* küçük oda yankısı */
  function yanki(k, sr, g){ return k.map(function(x, c){ var n = x.length, y = dizi(n), D = [.019, .031, .047, .067, .097, .139, .191].map(function(d){ return Math.round((d + c * .0043) * sr); }), i, j, v, q, G = D.map(function(d, j){ return g * Math.pow(.74, j); }); for (i = 0; i < n; i++){ v = x[i]; for (j = 0; j < 7; j++){ q = i - D[j]; v += x[q < 0 ? q + n : q] * G[j]; } y[i] = v; } return y; }); }
  function ayarla(k, rms, tepe){ var s = 0, m = 0, n = k[0].length * k.length, g; k.forEach(function(x){ for (var i = 0; i < x.length; i++){ s += x[i] * x[i]; var a = x[i] < 0 ? -x[i] : x[i]; if (a > m) m = a; } }); g = Math.min(rms / Math.sqrt(s / n || 1), tepe * 1.6 / (m || 1)); k.forEach(function(x){ for (var i = 0; i < x.length; i++){ var v = x[i] * g; var b = v < 0 ? -v : v, c = tepe * .7; x[i] = b <= c ? v : (v < 0 ? -1 : 1) * (c + (tepe - c) * Math.tanh((b - c) / (tepe - c))); } }); return k; } // tepeler yumuşak kırpılır
  function iki(f){ return [f(0), f(1)]; }

  var S = {
    yagmur: function(){
      var sr = 32000, n = sr * 20, r = rast(11), m = salin(n, [[2, .07, 0], [5, .05, .3], [11, .03, .7]]), k = iki(function(){ var a = suz(pembe(n, r), 'yu', 720, .6, sr), b = suz(beyaz(n, r), 'yu', 3200, .7, sr), y = dizi(n); for (var i = 0; i < n; i++) y[i] = (a[i] * .72 + b[i] * .085) * (1 + m(i)); return y; });
      damla(k, sr, r, 3400, 1500, 7200, .0010, .0040, .4); damla(k, sr, r, 130, 480, 1500, .008, .02, .3); return [sr, ayarla(k, .062, .6)];
    },
    gok: function(){
      var sr = 22050, n = sr * 64, r = rast(5), k = iki(function(){ var x = suz(kahve(n, r), 'al', 190, .6, sr), y = dizi(n), i; for (i = 0; i < n; i++) y[i] = x[i] * .035; return y; }), a = suz(kahve(n, r), 'al', 240, .7, sr), b = suz(pembe(n, r), 'al', 950, .6, sr);
      [[3.5, 1, .3], [21, .55, .75], [36, .8, .55], [51.5, .42, .2]].forEach(function(e){
        var u = sr * 11, T = [], i; for (i = 0; i < 9; i++) T.push([Math.pow(r(), 1.6) * 4.6 * sr, .35 + r() * .65, (.35 + r() * 1.3) * sr]);
        var zf = tablo(u, function(j){ var z = 0, q; for (q = 0; q < T.length; q++) if (j > T[q][0]){ var d = j - T[q][0]; z += T[q][1] * Math.min(1, d / (sr * .05)) * Math.exp(-d / T[q][2]); } return z * Math.max(0, Math.min(1, (u - j) / sr)); }), kf = tablo(u, function(j){ return 1.5 * Math.exp(-j / (sr * 1.1)); }), s = Math.round(e[0] * sr);
        ekle(k, s, u, e[2], function(j){ var q = (s + j) % n; return e[1] * zf(j) * (a[q] * 2.6 + b[q] * kf(j)); });
      });
      return [sr, ayarla(k, .06, .7)];
    },
    dalga: function(){
      var sr = 24000, n = sr * 50, r = rast(23), W = [[0, 9.5, 1], [10.4, 8.6, .72], [19.6, 10.4, .92], [30.8, 8.2, .6], [39.4, 10.2, .85]], e = dizi(n), h = dizi(n);
      W.forEach(function(w){ var u = Math.round((w[1] + 3.5) * sr), t = w[1] * .42 * sr; for (var i = 0; i < u; i++){ var j = (Math.round(w[0] * sr) + i) % n, z = i < t ? Math.pow(i / t, 1.9) : Math.exp(-(i - t) / (sr * 1.9)), f = i < t * .5 ? 0 : Math.pow(Math.min(1, (i - t * .5) / (t * .62)), 2.2) * (i < t * 1.12 ? 1 : Math.exp(-(i - t * 1.12) / (sr * 2.3))); e[j] += w[2] * z * Math.min(1, (u - i) / (sr * .8)); h[j] += w[2] * f * Math.min(1, (u - i) / (sr * .8)); } });
      var k = iki(function(){ var a = suz(pembe(n, r), 'al', 620, .6, sr), b = suz(suz(beyaz(n, r), 'yu', 1100, .6, sr), 'al', 6500, .6, sr), c = suz(kahve(n, r), 'al', 160, .7, sr), y = dizi(n); for (var i = 0; i < n; i++) y[i] = a[i] * (.12 + e[i] * 1.5) + b[i] * (.008 + h[i] * .17) + c[i] * (.1 + e[i] * .3); return y; });
      return [sr, ayarla(k, .066, .7)];
    },
    ruzgar: function(){
      var sr = 24000, n = sr * 40, r = rast(41), F = salin(n, [[3, .5, .1], [7, .32, .6], [13, .16, .2]]), A = salin(n, [[2, .3, .4], [5, .22, .9], [11, .1, .3]]);
      return [sr, ayarla(iki(function(c){ var x = pembe(n, r), l = suz(x, 'al', 260, .7, sr), y = dizi(n), b = 0, d = 0, g, i, ff = tablo(n, function(i){ return 2 * Math.sin(Math.PI * Math.min(.2, 430 * Math.pow(2, F(i + c * 900) * 1.15) / sr)); }), aa = tablo(n, function(i){ return Math.max(.12, .62 + A(i)); }); for (g = 0; g < 2; g++) for (i = g ? 0 : n - sr; i < n; i++){ var f = ff(i), q = .4, hp = x[i] - d - q * b; b += f * hp; d += f * b; if (g) y[i] = (b * .85 + l[i] * .7) * aa(i); } return y; }), .058, .7)];
    },
    ates: function(){
      var sr = 32000, n = sr * 30, r = rast(77), m = salin(n, [[9, .16, 0], [23, .12, .4], [41, .1, .8], [67, .07, .1]]), b = suz(beyaz(n, r), 'yu', 1300, .7, sr), g = suz(beyaz(n, r), 'ba', 620, 1.1, sr), i;
      var k = iki(function(){ var a = suz(kahve(n, r), 'al', 170, .6, sr), h = suz(pembe(n, r), 'yu', 900, .7, sr), y = dizi(n); for (var i = 0; i < n; i++) y[i] = (a[i] * .32 + h[i] * .05) * (1 + m(i)); return y; });
      for (i = 0; i < 330; i++) patla(k, sr, r, r() * n, .06 + .8 * Math.pow(r(), 5), .0006 + r() * .0028, .2 + r() * .6, b);
      for (i = 0; i < 46; i++) patla(k, sr, r, r() * n, .3 + 1.5 * Math.pow(r(), 3), .005 + r() * .014, .25 + r() * .5, g);
      return [sr, ayarla(k, .05, .7)];
    },
    kus: function(){
      var sr = 24000, n = sr * 48, r = rast(19), k = iki(function(){ var a = suz(suz(pembe(n, r), 'yu', 300, .7, sr), 'al', 2600, .6, sr), m = salin(n, [[4, .3, r()], [9, .2, r()]]), y = dizi(n); for (var i = 0; i < n; i++) y[i] = a[i] * .035 * (1 + m(i)); return y; }), t, i, q;
      function kez(ara, f){ t = r() * ara; while (t < 47){ f(t * sr); t += ara * (.55 + r() * .9); } }
      kez(4.6, function(b){ var a = .1 + r() * .16, p = .1 + r() * .3, m = 3 + Math.floor(r() * 4), f = 4300 + r() * 900; for (i = 0; i < m; i++) otus(k, sr, b + i * .118 * sr, .062, a, p, function(x){ return f * (1.16 - .42 * x); }, .6); });
      kez(6.2, function(b){ var a = .08 + r() * .12, p = .6 + r() * .3, m = 3 + Math.floor(r() * 3), f = 3900 + r() * 500; for (i = 0; i < m; i++){ otus(k, sr, b + i * .3 * sr, .11, a, p, function(){ return f * 1.22; }, .4); otus(k, sr, b + (i * .3 + .135) * sr, .13, a * .85, p, function(){ return f * .94; }, .4); } });
      kez(8.4, function(b){ var a = .09 + r() * .12, p = .3 + r() * .4, m = 3 + Math.floor(r() * 3), z = 0; for (i = 0; i < m; i++){ (function(){ var f = 1750 + r() * 950, g = (r() - .5) * .34, d = .15 + r() * .2, v = 18 + r() * 14; otus(k, sr, b + z * sr, d, a, p, function(x){ return f * (1 + g * x) * (1 + .012 * Math.sin(PI2 * v * x * d)); }, .5); z += d + .04 + r() * .09; })(); } });
      [9.5, 31].forEach(function(b){ for (q = 0; q < 3; q++){ otus(k, sr, (b + q * 1.25) * sr, .2, .05, .82, function(){ return 668; }, .5); otus(k, sr, (b + q * 1.25 + .36) * sr, .3, .045, .82, function(){ return 530; }, .5); } });
      return [sr, ayarla(k, .03, .5)];
    },
    gece: function(){
      var sr = 24000, n = sr * 24, r = rast(31), k = iki(function(){ var a = suz(pembe(n, r), 'al', 700, .6, sr), y = dizi(n), m = salin(n, [[3, .25, r()], [7, .15, r()]]); for (var i = 0; i < n; i++) y[i] = a[i] * .05 * (1 + m(i)); return y; }), i;
      function cir(f, ara, adet, g, pan, kay){ var w = PI2 * f / sr, u = Math.round(.017 * sr), T = Math.round(24 / ara); for (var c = 0; c < T; c++) for (var j = 0; j < adet; j++) (function(b, a){ ekle(k, b, u, pan, function(q){ return a * Math.sin(Math.PI * q / u) * Math.sin(w * q); }); })((c * 24 / T + kay + j * .031 + (r() - .5) * .012) * sr, g * (.75 + r() * .25)); }
      cir(4320, .62, 4, .16, .22, 0); cir(4710, .81, 3, .1, .8, .2); cir(3980, 1.25, 5, .055, .5, .5);
      var sz = tablo(n, function(i){ return Math.max(0, Math.sin(PI2 * 4 * i / n)); }); ekle(k, 0, n, .7, function(i){ return .009 * sz(i) * (1 + Math.sin(PI2 * 42 * i / sr)) * Math.sin(PI2 * 5200 * i / sr); });
      for (i = 0; i < 2; i++){ otus(k, sr, (11 + i * .62) * sr, .34, .05, .35, function(x){ return 392 - 26 * x; }, .5); } otus(k, sr, 12.5 * sr, .7, .06, .35, function(x){ return 398 - 40 * x; }, .5);
      return [sr, ayarla(k, .03, .5)];
    },
    kafe: function(){
      var h = 12000, sr = 24000, m = h * 40, r = rast(97), A = [dizi(m), dizi(m)], V = [[730, 1090, 2440], [530, 1840, 2480], [390, 1990, 2550], [570, 840, 2410], [440, 1020, 2240], [300, 870, 2240], [660, 1720, 2410], [350, 1600, 2300]], v, i;
      for (v = 0; v < 9; v++) (function(){
        var y = dizi(m), f0 = v % 2 ? 175 + r() * 60 : 98 + r() * 36, k = f0 > 150 ? 1.16 : 1, t = Math.round(r() * h * 2), ph = 0, lp = 0, s = [0, 0, 0, 0, 0, 0], son = m - h * .3;
        while (t < son){ var hece = 4 + Math.floor(r() * 11), c; for (c = 0; c < hece && t < son; c++){ var u = Math.round((.12 + r() * .13) * h), F = V[Math.floor(r() * 8)], R = [], q, g = .55 + r() * .45, f = f0 * (1.14 - .26 * c / hece) * (.94 + r() * .12), sus = r() < .5 ? Math.round((.02 + r() * .035) * h) : 0, z; for (q = 0; q < 3; q++){ var b = Math.exp(-Math.PI * [80, 110, 160][q] / h); R.push([2 * b * Math.cos(PI2 * F[q] * k / h), -b * b, (1 - b) * [1, 1.5, 1.1][q]]); }
            for (i = 0; i < u && t < m; i++, t++){ ph += f * (1 - .05 * i / u) / h; if (ph >= 1) ph -= 1; lp += .6 * ((1 - 2 * ph) - lp); z = 0; var x = i < sus ? 0 : lp; for (q = 0; q < 3; q++){ var o = x * R[q][2] + R[q][0] * s[q * 2] + R[q][1] * s[q * 2 + 1]; s[q * 2 + 1] = s[q * 2]; s[q * 2] = o; z += o; } y[t] = g * (z * Math.min(1, i / 220, (u - i) / 460) + (i < sus ? (r() - .5) * .2 * Math.min(1, i / 60, (sus - i) / 60) : 0)); } }
          t += Math.round((.25 + r() * r() * 2.6) * h); }
        // her ses üç ayrı yerden, zamanı kaydırılmış olarak gelir
        [[0, 1], [m * .31, .6], [m * .67, .42]].forEach(function(e, j){ var p = r(), L = Math.cos(p * Math.PI / 2) * e[1], Q = Math.sin(p * Math.PI / 2) * e[1], d = Math.round(e[0]); for (i = 0; i < m; i++){ var w = y[(i + d) % m]; A[0][i] += w * L; A[1][i] += w * Q; } });
      })();
      A = yanki(A.map(function(x){ return suz(suz(x, 'yu', 210, .7, h), 'al', 3000, .6, h); }), h, .3);
      var n = m * 2, k = A.map(function(x){ var y = dizi(n), i; for (i = 0; i < m; i++){ y[i * 2] = x[i]; y[i * 2 + 1] = (x[i] + x[(i + 1) % m]) / 2; } return y; }), o = suz(pembe(n, r), 'al', 1400, .6, sr); ayarla(k, .05, .8);
      for (i = 0; i < n; i++){ k[0][i] += o[i] * .02; k[1][i] += o[(i + 5000) % n] * .02; }
      for (i = 0; i < 17; i++) (function(){ var b = r() * n, p = .15 + r() * .7, kac = r() < .3 ? 4 : 1 + Math.floor(r() * 2), g = .035 + r() * .06, f = 1900 + r() * 1100; for (var j = 0; j < kac; j++) titre(k, sr, b + j * (.09 + r() * .07) * sr, .45 * sr, p, [1, 1.58, 2.41, 3.3].map(function(o, q){ return [g / (1 + q), f * o * (1 + j * .013), .075 - q * .014]; }), 8); })();
      var bu = suz(beyaz(n, r), 'ba', 4200, .8, sr); ekle(k, 24 * sr, 4 * sr, .8, function(i){ return .035 * bu[i] * Math.min(1, i / (sr * .4), (4 * sr - i) / (sr * .7)); });
      return [sr, ayarla(k, .05, .6)];
    },
    tren: function(){
      var sr = 24000, n = sr * 32, r = rast(61), m = salin(n, [[16, .1, 0], [27, .07, .5]]), b = suz(beyaz(n, r), 'al', 420, .8, sr), c = suz(beyaz(n, r), 'ba', 1900, 1.2, sr), k = iki(function(){ var a = suz(kahve(n, r), 'al', 210, .6, sr), h = suz(suz(pembe(n, r), 'yu', 200, .7, sr), 'al', 1500, .6, sr), y = dizi(n); for (var i = 0; i < n; i++) y[i] = (a[i] * .34 + h[i] * .2) * (1 + m(i)); return y; }), T = 20, i;
      for (i = 0; i < T; i++) [[0, 1], [.15, .72], [.7, .8], [.85, .58]].forEach(function(e){ var s = Math.round((i * 32 / T + e[0] + .02 + (r() - .5) * .012) * sr), g = e[1] * (.8 + r() * .3), w = PI2 * 82 / sr; ekle(k, s, Math.round(sr * .3), .42 + r() * .16, function(j){ return g * (.17 * Math.sin(w * j) * Math.exp(-j / (sr * .05)) + 1.05 * b[(s + j) % n] * Math.exp(-j / (sr * .03)) + .28 * c[(s + j) % n] * Math.exp(-j / (sr * .012))) * Math.min(1, j / 30); }); });
      return [sr, ayarla(k, .062, .7)];
    },
    saat: function(){
      var sr = 24000, n = sr * 4, k = [dizi(n)], i; for (i = 0; i < 4; i++) (function(t){ var f = t ? .86 : 1; titre(k, sr, i * sr + 1200, .18 * sr, 0, [[.5, 2350 * f, .007], [.26, 3700 * f, .004], [.3, 1180 * f, .012], [.26, 410 * f, .022]], 5); titre(k, sr, i * sr + 1200 + .034 * sr, .03 * sr, 0, [[.1, 3000 * f, .003]], 5); })(i % 2);
      return [sr, ayarla(k, .02, .4)];
    },
    ugultu: function(){ var sr = 24000, n = sr * 20, r = rast(3); return [sr, ayarla(iki(function(){ return suz(kahve(n, r), 'al', 520, .5, sr); }), .08, .7)]; },
    beyaz: function(){ var sr = 32000, n = sr * 12, r = rast(29); return [sr, ayarla(iki(function(){ var a = suz(beyaz(n, r), 'al', 7200, .5, sr), b = pembe(n, r), y = dizi(n); for (var i = 0; i < n; i++) y[i] = a[i] * .14 + b[i] * .5; return y; }), .05, .6)]; },
    /* yavaş, yumuşak tuşlar: kendi bestesi; akorlar sabit, üstteki notalar tohumlu rastgele */
    tus: function(){
      var sr = 22050, sn = 4.5, A = [[53, 57, 60, 64, 67], [52, 55, 59, 62, 67], [50, 53, 57, 60, 64], [48, 55, 59, 62, 64], [45, 52, 55, 60, 64], [50, 57, 60, 65, 69], [55, 59, 62, 65, 69], [48, 52, 55, 59, 62], [53, 57, 60, 64, 69], [55, 59, 62, 64, 71], [52, 55, 59, 62, 67], [45, 52, 57, 60, 64], [50, 53, 57, 60, 65], [55, 60, 62, 65, 69], [48, 55, 60, 64, 67], [48, 52, 55, 60, 62]], n = Math.round(sr * sn * 16), k = [dizi(n), dizi(n)], r = rast(2026), P = [72, 74, 76, 79, 81, 84], dal = tablo(sr * 10, function(i){ return 1 + .07 * Math.sin(PI2 * 4.6 * i / sr); });
      function nota(t, m, g, pan, uz){ var f = 440 * Math.pow(2, (m - 69) / 12); titre(k, sr, (t + .01) * sr, uz * 4.2 * sr, pan, [[g, f, uz], [g * .3, f * 2, uz * .34, .4], [g * .09, f * 3, uz * .18], [g * .035, f * 7, .05]], sr * .012, dal); }
      A.forEach(function(a, i){ a.forEach(function(m, j){ nota(i * sn + j * (.045 + r() * .05), m, j ? .13 : .19, .3 + j * .1, j ? 1.5 : 2.1); }); if (i % 2) nota(i * sn + sn / 2, a[0] + 12, .07, .4, 1.2); var c = 1 + Math.floor(r() * 3), t = .9 + r() * .6; while (c-- && t < 4.1){ var h = P.filter(function(p){ return a.some(function(q){ return (p - q) % 12 === 0; }); }), l = h.length ? h : P; nota(i * sn + t, l[Math.floor(r() * l.length)], .085 + r() * .035, .55 + r() * .25, 1.1); t += [.56, 1.12, 1.69][Math.floor(r() * 3)]; } });
      return [sr, ayarla(yanki(k.map(function(x){ return suz(x, 'al', 2600, .6, sr); }), sr, .2), .06, .6)];
    }
  };
  return { adlar: Object.keys(S), uret: function(ad){ var x = S[ad] && S[ad](); return x ? { sr: x[0], k: x[1] } : null; } };
})();
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = function(e){ var x = null; try { x = OrtamUret.uret(e.data); } catch(h){} self.postMessage({ ad: e.data, sr: x && x.sr, k: x && x.k }, x ? x.k.map(function(a){ return a.buffer; }) : []); };
