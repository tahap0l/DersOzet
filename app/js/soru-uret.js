/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * soru-uret.js: sayıları her seferinde değişen sorular. Doğru cevabı kod hesaplar, yanlış seçenekler sık
 * yapılan hataların sonucudur. Aynı "tohum" hep aynı soruyu verir; böylece yanlışlar sonradan yeniden sorulabilir.
 * Yalnız "Soru çöz" sayfası açılınca yüklenir (soru.js > tsLoad).
 *
 * Yeni soru: g(kimlik, sınav, ders, konu, r => ({ q, ...say(r, doğru, [yanlışlar]), e: açıklama }))
 */
'use strict';

const SU = (() => {
  const list = [], by = {};
  const g = (id, exam, subject, topic, f) => { list.push(by[id] = { id, exam, subject, topic, f }); };
  const T = 'TYT', Y = 'AYT', M = 'Matematik', G = 'Geometri', F = 'Fizik', K = 'Kimya', B = 'Biyoloji';

  /* ---------- rastgelelik: tohumdan üretilir ---------- */
  function rng(seed){
    let s = seed >>> 0;
    const n = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const r = { n, i: (a, b) => a + Math.floor(n() * (b - a + 1)), p: l => l[Math.floor(n() * l.length)] };
    r.nz = (a, b) => { let x; do x = r.i(a, b); while (!x); return x; };
    r.s = l => { const c = l.slice(); for (let i = c.length - 1; i > 0; i--){ const j = r.i(0, i), t = c[i]; c[i] = c[j]; c[j] = t; } return c; };
    return r;
  }
  const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return h >>> 0; };

  /* ---------- yazım ---------- */
  const nf = (x, d) => { const s = String(+(+x).toFixed(d == null ? 3 : d)); let [t, k] = s.replace('-', '').split('.'); if (t.length > 4) t = t.replace(/\B(?=(\d{3})+$)/g, '.'); return (s.charAt(0) === '-' ? '−' : '') + t + (k ? ',' + k : ''); };
  const us = n => String(n).replace(/[-0-9]/g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]);
  const alt = n => String(n).replace(/[0-9]/g, c => '₀₁₂₃₄₅₆₇₈₉'[+c]);
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const kes = (p, q) => { const d = gcd(p, q) || 1; if (q < 0){ p = -p; q = -q; } p /= d; q /= d; return q === 1 ? nf(p) : (p < 0 ? '−' : '') + Math.abs(p) + '/' + q; };
  const kf = x => { for (let q = 1; q <= 400; q++) if (Math.abs(x * q - Math.round(x * q)) < 1e-7) return kes(Math.round(x * q), q); return nf(x); };
  const kok = n => { let a = 1; for (let k = 2; k * k <= n; k++) while (n % (k * k) === 0){ n /= k * k; a *= k; } return n === 1 ? nf(a) : (a === 1 ? '' : nf(a)) + '√' + n; };
  const tm = (c, v) => c === 1 ? v : c === -1 ? '−' + v : nf(c) + v;
  const ar = x => x < 0 ? ' − ' + nf(-x) : ' + ' + nf(x);
  const pr = x => x < 0 ? '(' + nf(x) + ')' : nf(x);
  const pol = (c, v) => { // [a, b, c] → ax² + bx + c
    v = v || 'x'; let s = ''; const n = c.length - 1;
    c.forEach((k, i) => { if (!k) return; const d = n - i, x = d === 0 ? '' : d === 1 ? v : v + us(d), m = Math.abs(k), y = x ? (m === 1 ? x : nf(m) + x) : nf(m); s += s ? (k < 0 ? ' − ' : ' + ') + y : (k < 0 ? '−' : '') + y; });
    return s || '0';
  };
  /* sayıya gelen ek, okunuşuna göre: ek(3,'in') → 3'ün, ek(6,'de') → 6'da, ek(40,'den') → 40'tan */
  const OK1 = { 0: 'ı', 1: 'i', 2: 'iv', 3: 'üs', 4: 'üs', 5: 'is', 6: 'ıv', 7: 'iv', 8: 'i', 9: 'u' }, OK10 = { 1: 'u', 2: 'iv', 3: 'u', 4: 'ıs', 5: 'iv', 6: 'ıs', 7: 'is', 8: 'i', 9: 'ı' };
  function ek(x, tip){
    const t = nf(x), n = +t.replace(/\D/g, ''), o = n % 10 ? OK1[n % 10] : n % 100 ? OK10[n % 100 / 10] : n % 1000 ? 'ü' : n ? 'i' : 'ı';
    const h = o.charAt(0), v = o.charAt(1) === 'v', s = o.charAt(1) === 's', l = /[ıu]/.test(h) ? 'a' : 'e';
    return t + '\'' + { in: (v ? 'n' : '') + h + 'n', e: (v ? 'y' : '') + l, i: (v ? 'y' : '') + h, de: (s ? 't' : 'd') + l, den: (s ? 't' : 'd') + l + 'n', si: (v ? 's' : '') + h, sini: (v ? 's' : '') + h + 'n' + h, dir: (s ? 't' : 'd') + h + 'r' }[tip];
  }

  /* ---------- seçenekler ---------- */
  /* sayısal: küçükten büyüğe dizilir, doğru cevabın yeri dengeli dağılır.
     o: f biçim, step yakın değer adımı, dec ondalık olabilir, neg eksi olabilir, min/max sınır, ok ek koşul */
  function say(r, a, w, o){
    o = o || {}; const f = o.f || (x => nf(x)), A = f(a), int = Number.isInteger(a) && !o.dec && !o.f;
    const step = o.step || (Number.isInteger(a) ? [1000, 100, 10, 5, 2].find(s => Math.abs(a) >= s * 8 && a % s === 0) || 1 : Math.abs(a) / 5), lo = [], hi = [];
    const add = x => {
      if (!isFinite(x) || Math.abs(x - a) < 1e-9 || (int && !Number.isInteger(+x.toFixed(9))) || (!o.neg && a >= 0 && (x < 0 || (x === 0 && !o.sifir))) || (o.min != null && x < o.min - 1e-9) || (o.max != null && x > o.max + 1e-9) || (o.ok && !o.ok(x))) return;
      const s = f(x), l = x < a ? lo : hi; if (s !== A && !lo.concat(hi).some(y => f(y) === s)) l.push(x);
    };
    w.forEach(add); const nl = lo.length, nh = hi.length;
    for (let k = 1; k <= 40 && (lo.length < 4 || hi.length < 4); k++){ if (lo.length < 4) add(a - k * step); if (hi.length < 4) add(a + k * step); }
    const ks = []; for (let k = Math.max(0, 4 - hi.length); k <= Math.min(4, lo.length); k++) for (let t = 1 + Math.min(k, nl) + Math.min(4 - k, nh); t--;) ks.push(k);
    if (!ks.length) return { c: null };
    const k = r.p(ks), c = lo.slice(0, k).concat(a, hi.slice(0, 4 - k)).sort((x, y) => x - y);
    return { c: c.map(f), k: c.indexOf(a) };
  }
  /* sözel ya da ifadeli: karışık dizilir */
  function soz(r, a, w){
    const u = []; w.forEach(x => { if (x !== a && !u.includes(x)) u.push(x); });
    if (u.length < 4) return { c: null };
    const c = r.s([a].concat(u.slice(0, 4))); return { c, k: c.indexOf(a) };
  }
  const UC = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]], KAT = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25]];
  const dik = r => { const t = r.p(KAT); return r.n() < .5 ? t : [t[1], t[0], t[2]]; };
  const fak = n => n < 2 ? 1 : n * fak(n - 1), kom = (n, k) => fak(n) / fak(k) / fak(n - k);
  const KIZ = ['Ayşe', 'Elif', 'Defne', 'Zeynep', 'Ece', 'Nehir'], ERK = ['Mert', 'Can', 'Emir', 'Kerem', 'Arda', 'Yusuf'];

  /* ═════════ Matematik, TYT ═════════ */
  g('islem', T, M, 'Temel Kavramlar', r => {
    const b = r.i(2, 6), c = r.i(2, 7), d = c + r.i(2, 6), k = r.i(2, 6), m = r.i(2, 5), a = r.i(5, 30), z = b * (c - d), v = a - z + k;
    return { q: `${a} − ${b} · (${c} − ${d}) + ${k * m} : ${m} işleminin sonucu kaçtır?`, ...say(r, v, [a + z + k, (a - b) * (c - d) + k, (a - z + k * m) / m, a - z - k], { neg: 1 }),
      e: `Önce parantez: ${c} − ${d} = ${nf(c - d)}. Sonra çarpma ve bölme: ${b} · (${nf(c - d)}) = ${nf(z)} ve ${k * m} : ${m} = ${k}. ${a} − (${nf(z)}) + ${k} = ${nf(v)}.` };
  });
  g('ardisik', T, M, 'Temel Kavramlar', r => {
    const n = r.p([3, 5, 7]), tek = r.n() < .5, m = 2 * r.i(6, 30) + (tek ? 1 : 0), v = m + n - 1;
    return { q: `Ardışık ${n} ${tek ? 'tek' : 'çift'} sayının toplamı ${n * m} olduğuna göre bu sayıların en büyüğü kaçtır?`, ...say(r, v, [m, m + (n - 1) / 2, m + n + 1, m - n + 1], { step: 2, ok: x => Math.abs(x % 2) === (tek ? 1 : 0) }),
      e: `Ortadaki sayı ${n * m} : ${n} = ${m}. En büyüğü ondan ${(n - 1) / 2} adım sonradır ve her adım 2 artar: ${m} + ${n - 1} = ${v}.` };
  });
  g('basamak', T, M, 'Sayı Basamakları', r => {
    const b = r.i(1, 6), a = r.i(b + 1, 9), v = 10 * a + b;
    return { q: `Rakamları toplamı ${a + b} olan iki basamaklı bir sayının rakamları yer değiştirdiğinde sayı ${9 * (a - b)} azalıyor. Bu sayı kaçtır?`, ...say(r, v, [10 * b + a, v - 9, v + 9], { step: 9, min: 11, max: 99 }),
      e: `Sayı AB olsun: (10A + B) − (10B + A) = 9 · (A − B) = ${9 * (a - b)}, yani A − B = ${a - b}. A + B = ${a + b} olduğundan A = ${a}, B = ${b}.` };
  });
  g('kalan', T, M, 'Bölme ve Bölünebilme', r => {
    const m = r.i(5, 11), x = r.i(2, m - 1), y = r.i(2, m - 1), k = r.i(1, 9), t = x * y + k, v = t % m;
    return { q: `A sayısının ${m} ile bölümünden kalan ${x}, B sayısının ${m} ile bölümünden kalan ${y} olduğuna göre A · B + ${k} sayısının ${m} ile bölümünden kalan kaçtır?`, ...say(r, v, [x * y % m, (x + y + k) % m, (x + y) % m], { sifir: 1, max: m - 1 }),
      e: `Kalanlarla işlem yapılabilir: ${x} · ${y} + ${k} = ${t}. ${ek(t, 'in')} ${m} ile bölümünden kalan ${v}.` };
  });
  g('dokuz', T, M, 'Bölme ve Bölünebilme', r => {
    const x = r.i(1, 9), y = r.i(0, 9), z = r.i(0, 9), s = x + y + z; if (s % 9 === 0) return null; const v = 9 - s % 9;
    return { q: `Dört basamaklı ${x}a${y}${z} sayısı 9 ile tam bölünebildiğine göre a kaçtır?`, ...say(r, v, [s % 9, (v + 3) % 10, Math.abs(v - 3)], { sifir: 1, max: 9 }),
      e: `9 ile bölünebilen sayının rakamları toplamı 9'un katıdır: ${x} + a + ${y} + ${z} = ${s} + a. a = ${v} olunca toplam ${s + v} olur.` };
  });
  g('ebob', T, M, 'EBOB ve EKOK', r => {
    const d = r.i(6, 18), p = r.i(2, 7), q = r.i(2, 7); if (p === q || gcd(p, q) > 1) return null;
    return { q: `${d * p} cm ve ${d * q} cm uzunluğundaki iki çubuk, hiç artmayacak biçimde eşit uzunlukta parçalara ayrılacaktır. Toplam en az kaç parça elde edilir?`, ...say(r, p + q, [d, p * q, p + q - 1, 2 * (p + q)]),
      e: `Parça sayısı en az olsun diye parça boyu en büyük seçilir: EBOB(${d * p}, ${d * q}) = ${d} cm. ${d * p} : ${d} + ${d * q} : ${d} = ${p} + ${q} = ${p + q}.` };
  });
  g('ekok', T, M, 'EBOB ve EKOK', r => {
    const l = [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24], a = r.p(l), b = r.p(l), d = gcd(a, b), v = a * b / d; if (a >= b || v > 180 || v === b || d === 1) return null;
    return { q: `Biri ${a}, diğeri ${b} dakikada bir çalan iki zil aynı anda çalıyor. İki zil bundan en az kaç dakika sonra yeniden aynı anda çalar?`, ...say(r, v, [a * b, a + b, 2 * v, v / 2, d], { ok: x => x % a || x % b || x > v }),
      e: `Aranan süre iki sayının en küçük ortak katıdır: EKOK(${a}, ${b}) = ${v}.` };
  });
  g('rasyonel', T, M, 'Rasyonel Sayılar', r => {
    const b = r.p([2, 3, 4, 5, 6]), d = r.p([2, 3, 4, 5, 6]), a = r.i(1, b - 1), c = r.i(1, d - 1), h = r.i(2, 6), e = r.i(1, h - 1);
    if (b === d || gcd(a, b) > 1 || gcd(c, d) > 1 || gcd(e, h) > 1) return null;
    const p = a * d + c * b, q = b * d, v = p * h / (q * e), top = kes(p, q); if (q * e / gcd(p * h, q * e) > 24) return null;
    return { q: `(${a}/${b} + ${c}/${d}) : (${e}/${h}) işleminin sonucu kaçtır?`, ...say(r, v, [p * e / (q * h), (a + c) * h / ((b + d) * e), q * e / (p * h), a * c * h / (b * d * e)], { f: kf, step: gcd(p * h, q * e) / (q * e) }),
      e: `Parantezin içi ${top}. Bölmede ikinci kesir ters çevrilip çarpılır: ${top} · ${kes(h, e)} = ${kf(v)}.` };
  });
  g('uslu', T, M, 'Üslü Sayılar', r => {
    const p = r.p([2, 3]), a = r.i(3, 9), b = r.i(2, 6), c = r.i(1, 4), v = a + 2 * b - 3 * c; if (v < 2) return null;
    return { q: `${p}${us(a)} · ${p * p}${us(b)} : ${p * p * p}${us(c)} = ${p}ˣ eşitliğinde x kaçtır?`, ...say(r, v, [a + b - c, a + 2 * b + 3 * c, a + 2 * b - c, a + b - 3 * c]),
      e: `${p * p} = ${p}² ve ${p * p * p} = ${p}³ yazılır. Çarpmada üsler toplanır, bölmede çıkarılır: ${a} + 2 · ${b} − 3 · ${c} = ${v}.` };
  });
  g('uslu2', T, M, 'Üslü Sayılar', r => {
    const p = r.p([2, 3, 5]), n = p === 5 ? 2 : r.i(2, 3), k = r.i(3, 12); if (k % p === 0) return null; const t = Math.pow(p, n);
    return { q: `${p}ˣ = ${k} olduğuna göre ${p}ˣ⁺${us(n)} kaçtır?`, ...say(r, k * t, [k + t, k * p * n, k + n, k * p]),
      e: `Üsteki toplama çarpma olarak yazılır: ${p}ˣ⁺${us(n)} = ${p}ˣ · ${p}${us(n)} = ${k} · ${t} = ${k * t}.` };
  });
  g('koklu', T, M, 'Köklü Sayılar', r => {
    const q = r.p([2, 3, 5]), [a, b, c] = r.s([2, 3, 4, 5, 6, 7]), v = a + b - c; if (v < 2) return null;
    return { q: `√${a * a * q} + √${b * b * q} − √${c * c * q} işleminin sonucu kaçtır?`, ...say(r, v, [a + b + c, a - b + c, b + c - a, v + 1], { f: x => (x === 1 ? '' : nf(x)) + '√' + q, step: 1 }),
      e: `Kök içindeki tam kareler dışarı çıkar: ${a}√${q} + ${b}√${q} − ${c}√${q} = ${v}√${q}.` };
  });
  g('eslenik', T, M, 'Köklü Sayılar', r => {
    const [a, b] = r.p([[7, 3], [7, 5], [5, 3], [5, 2], [11, 7], [11, 5], [10, 7], [7, 2], [13, 10], [13, 7], [11, 3]]), d = a - b, k = r.i(1, 3), n = d * k, t = k === 1 ? '' : k;
    const v = k === 1 ? `√${a} + √${b}` : `${k}(√${a} + √${b})`;
    return { q: `${n}/(√${a} − √${b}) ifadesinin eşiti aşağıdakilerden hangisidir?`, ...soz(r, v, [k === 1 ? `√${a} − √${b}` : `${t}(√${a} − √${b})`, `${n}(√${a} + √${b})`, kok(k * k * (a + b)), `(√${a} + √${b})/${d}`]),
      e: `Pay ve payda √${a} + √${b} ile çarpılır; payda ${a} − ${b} = ${d} olur. ${n} : ${d} = ${k} olduğundan sonuç ${v}.` };
  });
  g('ozdeslik', T, M, 'Çarpanlara Ayırma', r => {
    const b = r.i(1, 7), a = r.i(b + 1, 9), fark = r.n() < .5, p = fark ? a - b : a + b, q = a * b, v = a * a + b * b, s = fark ? 1 : -1;
    return { q: `a ${fark ? '−' : '+'} b = ${p} ve a · b = ${q} olduğuna göre a² + b² kaçtır?`, ...say(r, v, [p * p, p * p - s * 2 * q, p * p + s * q, p * p - s * q]),
      e: `(a ${fark ? '−' : '+'} b)² = a² ${fark ? '−' : '+'} 2ab + b² olduğundan a² + b² = ${p}² ${fark ? '+' : '−'} 2 · ${q} = ${v}.` };
  });
  g('ozdeslik2', T, M, 'Çarpanlara Ayırma', r => {
    const k = r.i(3, 11), art = r.n() < .5, v = k * k + (art ? -2 : 2);
    return { q: `x ${art ? '+' : '−'} 1/x = ${k} olduğuna göre x² + 1/x² kaçtır?`, ...say(r, v, [k * k, k * k + (art ? 2 : -2), 2 * k, k * k + (art ? -1 : 1)]),
      e: `İki tarafın karesi alınır: x² ${art ? '+' : '−'} 2 + 1/x² = ${k * k}. Buradan x² + 1/x² = ${v}.` };
  });
  g('oran', T, M, 'Oran ve Orantı', r => {
    const [x, y, z] = r.s([2, 3, 4, 5, 6, 7, 8, 9]), t = r.i(2, 9), i = r.i(0, 2), v = [x, y, z][i] * t, S = (x + y + z) * t;
    return { q: `a/${x} = b/${y} = c/${z} ve a + b + c = ${S} olduğuna göre ${'abc'[i]} kaçtır?`, ...say(r, v, [t, [y, z, x][i] * t, [z, x, y][i] * t, S / 3]),
      e: `Ortak oran k olsun: ${x}k + ${y}k + ${z}k = ${x + y + z}k = ${S}, k = ${t}. ${'abc'[i]} = ${[x, y, z][i]} · ${t} = ${v}.` };
  });
  g('tersoran', T, M, 'Oran ve Orantı', r => {
    const a = r.i(3, 12), b = r.i(3, 15), d = r.i(4, 24); if (a === b || a * d % b) return null; const v = a * d / b; if (v < 2 || v > 40) return null;
    return { q: `Eşit hızda çalışan ${a} işçi bir işi ${d} günde bitiriyor. Aynı işi ${b} işçi kaç günde bitirir?`, ...say(r, v, [b * d / a, d - (b - a), d + (b - a), d]),
      e: `İşçi sayısı ile süre ters orantılıdır, çarpımları değişmez: ${a} · ${d} = ${b} · x, x = ${v}.` };
  });
  g('denklem', T, M, 'Denklem Çözme', r => {
    const c = r.i(1, 4), a = c + r.i(1, 4), b = r.i(1, 6), x = r.nz(-6, 9), d = a * (x - b) - c * x;
    return { q: `${a}(x − ${b}) = ${pol([c, d])} denkleminin çözümü kaçtır?`, ...say(r, x, [-x, (d + b) / (a - c), (d - a * b) / (a - c), (d + a * b) / (a + c)], { neg: 1 }),
      e: `Parantez açılır: ${a}x − ${a * b} = ${pol([c, d])}. Bilinmeyenler bir yana: ${tm(a - c, 'x')} = ${nf(d + a * b)}, x = ${nf(x)}.` };
  });
  g('sistem', T, M, 'Denklem Çözme', r => {
    const x = r.i(1, 9), y = r.i(1, 9), a = r.i(1, 4), b = r.i(2, 5), c = r.i(1, 4), d = r.i(1, 4); if (a * d + b * c === 0 || x === y || a === b) return null; // a = b olsaydı x + y ilk denklemden okunurdu
    return { q: `${tm(a, 'x')} + ${tm(b, 'y')} = ${a * x + b * y} ve ${tm(c, 'x')} − ${tm(d, 'y')} = ${nf(c * x - d * y)} olduğuna göre x + y kaçtır?`, ...say(r, x + y, [x, y, Math.abs(x - y), x * y]),
      e: `İki denklem birlikte çözülünce x = ${x} ve y = ${y} bulunur. Toplam ${x + y}.` };
  });
  g('esitsizlik', T, M, 'Basit Eşitsizlikler', r => {
    const a = r.i(2, 4), b = r.i(1, 7), lo = r.i(-10, 5), hi = lo + r.i(9, 24), x = []; for (let i = -60; i <= 60; i++) if (lo <= a * i - b && a * i - b < hi) x.push(i);
    const v = x.length; if (v < 3) return null;
    return { q: `${nf(lo)} ≤ ${a}x − ${b} < ${nf(hi)} eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?`, ...say(r, v, [v + 1, v - 1, hi - lo, v + 2]),
      e: `Her tarafa ${b} eklenip ${a} ile bölünür: ${kf((lo + b) / a)} ≤ x < ${kf((hi + b) / a)}. Bu aralıkta ${nf(x[0])} ile ${nf(x[v - 1])} dahil ${v} tam sayı vardır.` };
  });
  g('mutlak', T, M, 'Mutlak Değer', r => {
    const a = r.p([1, 2, 3]), x1 = r.i(1, 9), x2 = r.nz(-8, 8), b = a * (x1 + x2) / 2, c = a * (x1 - x2) / 2; if (c <= 0 || b <= 0 || !Number.isInteger(b)) return null; const v = x1 * x2;
    return { q: `|${tm(a, 'x')} − ${b}| = ${c} denklemini sağlayan x değerlerinin çarpımı kaçtır?`, ...say(r, v, [-v, x1 + x2, x1, x2], { neg: 1 }),
      e: `${tm(a, 'x')} − ${b} = ${c} için x = ${nf(x1)}; ${tm(a, 'x')} − ${b} = −${c} için x = ${nf(x2)}. Çarpımları ${nf(v)}.` };
  });
  g('mutlak2', T, M, 'Mutlak Değer', r => {
    const a = r.i(1, 9), b = r.i(3, 12), v = 2 * b - 1, s = r.n() < .5;
    return { q: `|x ${s ? '−' : '+'} ${a}| < ${b} eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?`, ...say(r, v, [2 * b, 2 * b + 1, b, b - 1]),
      e: `−${b} < x ${s ? '−' : '+'} ${a} < ${b} demektir; buradan ${nf(-b + (s ? a : -a))} < x < ${nf(b + (s ? a : -a))}. Uçlar dahil olmadığından ${v} tam sayı vardır.` };
  });
  g('ayak', T, M, 'Sayı Problemleri', r => {
    const v = r.i(5, 24), t = r.i(5, 24), n = v + t, a = 4 * v + 2 * t; if (v === t) return null;
    return { q: `Tavuk ve tavşanlardan oluşan ${n} hayvanlık bir çiftlikte toplam ${a} ayak sayılıyor. Çiftlikte kaç tavşan vardır?`, ...say(r, v, [t, a / 4, v + 2, a - 2 * n]),
      e: `Hepsi tavuk olsaydı 2 · ${n} = ${2 * n} ayak olurdu. Fazladan ${a - 2 * n} ayağı tavşanlar getirir, her biri 2 fazla: ${a - 2 * n} : 2 = ${v}.` };
  });
  g('sinav', T, M, 'Sayı Problemleri', r => {
    const n = r.p([20, 25, 30, 40]), p = r.i(3, 5), q = r.i(1, 2), d = r.i(Math.ceil(n * .55), n - 2), S = p * d - q * (n - d);
    return { q: `${n} soruluk bir sınavda her doğru cevap ${p} puan kazandırıyor, her yanlış cevap ${q} puan götürüyor. Bütün soruları cevaplayan bir öğrenci ${S} puan aldığına göre kaç soruyu doğru cevaplamıştır?`, ...say(r, d, [n - d, d - 2, d + 2, S / p], { max: n }),
      e: `Doğru sayısı x olsun: ${p}x − ${q === 1 ? '' : q + ' · '}(${n} − x) = ${S}. ${p + q}x = ${S + q * n}, x = ${d}.` };
  });
  g('kesirprob', T, M, 'Kesir Problemleri', r => {
    const a = r.i(3, 6), b = r.i(2, 5), t = r.i(3, 12), X = a * b * t, k = (a - 1) * (b - 1) * t;
    return { q: `Bir araç gideceği yolun önce 1/${ek(a, 'sini')}, sonra kalan yolun 1/${ek(b, 'sini')} gidiyor. Geriye ${k} km kaldığına göre yolun tamamı kaç km'dir?`, ...say(r, X, [k / (1 - 1 / a - 1 / b), k * a / (a - 1), k * b / (b - 1), k + a * b]),
      e: `İlk parçadan sonra yolun ${a - 1}/${a} kadarı kalır; bunun da ${b - 1}/${b} kadarı kalır: x · ${a - 1}/${a} · ${b - 1}/${b} = ${k}, x = ${X}.` };
  });
  g('yas', T, M, 'Yaş Problemleri', r => {
    const o = r.i(4, 14), k = r.i(3, 8), n = r.i(2, 20), b = k * o, m = (b + n) / (o + n); if (!Number.isInteger(m) || m < 2 || b < 24 || b > 52 || b - o < 19) return null;
    return { q: `Bir annenin yaşı kızının yaşının ${k} katıdır. ${n} yıl sonra annenin yaşı kızının yaşının ${m} katı olacağına göre anne şimdi kaç yaşındadır?`, ...say(r, b, [b + n, (k - 1) * o, b - n, m * o + n]),
      e: `Kızın yaşı x olsun: ${k}x + ${n} = ${m}(x + ${n}). Buradan x = ${o}, anne ${k} · ${o} = ${b} yaşındadır.` };
  });
  g('indirim', T, M, 'Yüzde, Kâr ve Zarar Problemleri', r => {
    const a = 10 * r.i(1, 5), b = 10 * r.i(1, 5), v = a + b - a * b / 100;
    return { q: `Bir ürüne önce %${a}, sonra indirimli fiyatı üzerinden %${b} indirim yapılıyor. Ürünün fiyatı ilk fiyatına göre yüzde kaç azalmıştır?`, ...say(r, v, [a + b, a + b - 10, Math.max(a, b), a * b / 100], { max: 95 }),
      e: `100 TL'lik ürün önce ${100 - a} TL, sonra ${nf((100 - a) * (100 - b) / 100)} TL olur. Toplam azalma %${nf(v)}. İkinci indirim küçülen fiyattan yapıldığı için yüzdeler toplanmaz.` };
  });
  g('kar', T, M, 'Yüzde, Kâr ve Zarar Problemleri', r => {
    const m = 100 * r.i(2, 20), a = 10 * r.i(3, 8), b = 10 * r.i(1, 3), e = m * (100 + a) / 100, v = e * (100 - b) / 100; if (!Number.isInteger(v)) return null;
    return { q: `Maliyeti ${nf(m)} TL olan bir ürünün etiketine %${a} kârlı fiyat yazılıyor. Ürün, etiket fiyatı üzerinden %${b} indirimle satılırsa satış fiyatı kaç TL olur?`, ...say(r, v, [m * (100 + a - b) / 100, e, e - m * b / 100, m]),
      e: `Etiket fiyatı ${nf(m)} · ${nf((100 + a) / 100)} = ${nf(e)} TL. Bunun %${ek(100 - b, 'si')} ${nf(v)} TL.` };
  });
  g('karisim', T, M, 'Karışım Problemleri', r => {
    const a = 50 * r.i(1, 8), b = 50 * r.i(1, 8), p = 5 * r.i(1, 10), q = 5 * r.i(1, 12), v = (a * p + b * q) / (a + b); if (p === q || a === b || !Number.isInteger(v)) return null;
    return { q: `Kütlece %${p} şeker içeren ${a} g şekerli su ile kütlece %${q} şeker içeren ${b} g şekerli su karıştırılıyor. Karışımın şeker yüzdesi kaçtır?`, ...say(r, v, [(p + q) / 2, p + q, Math.abs(p - q), (a * q + b * p) / (a + b)], { max: 95 }),
      e: `Şeker miktarı ${nf(a * p / 100)} + ${nf(b * q / 100)} = ${nf((a * p + b * q) / 100)} g, toplam kütle ${a + b} g. Oran %${v}.` };
  });
  g('karsilasma', T, M, 'Hareket Problemleri', r => {
    const a = 10 * r.i(5, 11), b = 10 * r.i(5, 11), t = r.i(2, 6), D = (a + b) * t; if (a === b) return null;
    return { q: `Aralarında ${D} km bulunan iki araç, saatte ${a} km ve ${b} km sabit hızla aynı anda birbirine doğru yola çıkıyor. Araçlar kaç saat sonra karşılaşır?`, ...say(r, t, [D / a, D / b, D / Math.abs(a - b), t + 1]),
      e: `Birbirine doğru giden araçların hızları toplanır: ${D} : (${a} + ${b}) = ${t} saat.` };
  });
  g('yetisme', T, M, 'Hareket Problemleri', r => {
    const b = 10 * r.i(4, 9), a = b + 10 * r.i(1, 5), t = r.i(2, 7), D = (a - b) * t;
    return { q: `Saatte ${a} km hızla giden bir araç, kendisinden ${D} km önde ve saatte ${b} km hızla aynı yönde giden başka bir araca kaç saat sonra yetişir?`, ...say(r, t, [D / a, D / b, D / 10, t + 1, t - 1]),
      e: `Aynı yönde gidişte aradaki fark, hızların farkıyla kapanır: ${D} : (${a} − ${b}) = ${t} saat.` };
  });
  g('isci', T, M, 'İşçi ve Havuz Problemleri', r => {
    const [a, b, v] = r.p([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12], [5, 20, 4], [8, 24, 6], [9, 18, 6], [15, 30, 10], [14, 35, 10], [21, 28, 12], [24, 40, 15], [12, 36, 9], [10, 40, 8]]), sw = r.n() < .5;
    return { q: `Bir işi ${r.p(KIZ)} tek başına ${sw ? b : a} günde, ${r.p(ERK)} tek başına ${sw ? a : b} günde bitiriyor. İkisi birlikte aynı işi kaç günde bitirir?`, ...say(r, v, [(a + b) / 2, a + b, b - a, v + 1]),
      e: `Birlikte bir günde işin 1/${a} + 1/${b} = 1/${v} kadarını yaparlar; iş ${v} günde biter.` };
  });
  g('havuz', T, M, 'İşçi ve Havuz Problemleri', r => {
    const [a, b, v] = r.p([[3, 4, 12], [4, 6, 12], [6, 8, 24], [4, 5, 20], [6, 9, 18], [8, 12, 24], [10, 15, 30], [5, 6, 30], [3, 12, 4], [2, 6, 3], [6, 10, 15], [12, 20, 30]]);
    return { q: `Üstteki musluk boş bir havuzu ${a} saatte dolduruyor, dipteki musluk dolu havuzu ${b} saatte boşaltıyor. Havuz boşken iki musluk birlikte açılırsa havuz kaç saatte dolar?`, ...say(r, v, [a * b / (a + b), b - a, a + b, v - 1]),
      e: `Bir saatte havuzun 1/${a} − 1/${b} = 1/${v} kadarı dolar; havuz ${v} saatte dolar.` };
  });
  g('kume', T, M, 'Kümeler', r => {
    const k = r.i(3, 9), a = r.i(5, 14), b = r.i(4, 13), h = r.i(2, 7), N = a + b + k + h; if (a === b) return null;
    return { q: `${N} kişilik bir sınıfta futbol oynayan ${a + k}, basketbol oynayan ${b + k}, bu iki oyunu da oynamayan ${h} öğrenci vardır. Hem futbol hem basketbol oynayan kaç öğrenci vardır?`, ...say(r, k, [a + b + 2 * k - N, Math.abs(a - b), k + h, a]),
      e: `En az birini oynayanlar ${N} − ${h} = ${N - h} kişi. ${a + k} + ${b + k} − ${N - h} = ${k}; ikisini de oynayanlar iki kez sayıldığı için çıkarılır.` };
  });
  g('fonk', T, M, 'Fonksiyonlar', r => {
    const a = r.i(2, 4), b = r.nz(-5, 5), c = r.i(2, 6), d = r.nz(-7, 9), x = r.i(1, 6), k = a * x + b, v = c * x + d;
    return { q: `f(${pol([a, b])}) = ${pol([c, d])} olduğuna göre f(${nf(k)}) kaçtır?`, ...say(r, v, [c * k + d, x, a * v + b, c * x - d], { neg: 1 }),
      e: `${pol([a, b])} = ${nf(k)} için x = ${x}. Bu değer sağ tarafa yazılır: ${c} · ${x}${ar(d)} = ${nf(v)}.` };
  });
  g('bileske', T, M, 'Fonksiyonlar', r => {
    const a = r.i(2, 5), b = r.nz(-6, 6), c = r.nz(-5, 5), k = r.nz(-3, 4), gk = k * k + c, v = a * gk + b, fk = a * k + b;
    return { q: `f(x) = ${pol([a, b])} ve g(x) = ${pol([1, 0, c])} olduğuna göre (f∘g)(${nf(k)}) kaçtır?`, ...say(r, v, [fk * fk + c, fk * gk, fk + gk, gk], { neg: 1 }),
      e: `Önce içteki g hesaplanır: g(${nf(k)}) = ${nf(gk)}. Sonra f(${nf(gk)}) = ${a} · ${pr(gk)}${ar(b)} = ${nf(v)}.` };
  });
  g('ters', T, M, 'Fonksiyonlar', r => {
    const a = r.i(2, 6), b = r.nz(-9, 9), x = r.nz(-5, 8), m = a * x + b;
    return { q: `f(x) = ${pol([a, b])} olduğuna göre f⁻¹(${nf(m)}) kaçtır?`, ...say(r, x, [a * m + b, (m + b) / a, -x, m - b], { neg: 1 }),
      e: `f⁻¹(${nf(m)}) = x ise f(x) = ${nf(m)} demektir: ${pol([a, b])} = ${nf(m)}, x = ${nf(x)}.` };
  });
  g('polkalan', T, M, 'Polinomlar', r => {
    const a = r.nz(-4, 4), b = r.nz(-5, 5), c = r.nz(-8, 8), k = r.nz(-3, 3), P = x => x * x * x + a * x * x + b * x + c, v = P(k);
    return { q: `P(x) = ${pol([1, a, b, c])} polinomunun ${k > 0 ? 'x − ' + k : 'x + ' + -k} ile bölümünden kalan kaçtır?`, ...say(r, v, [P(-k), c, -v, v - c], { neg: 1 }),
      e: `Kalan, böleni sıfır yapan değerin polinomdaki karşılığıdır: P(${nf(k)}) = ${nf(k * k * k)}${ar(a * k * k)}${ar(b * k)}${ar(c)} = ${nf(v)}.` };
  });
  g('kokler', T, M, 'İkinci Dereceden Denklemler', r => {
    const x = r.nz(-7, 7), y = r.nz(-7, 7), S = x + y, P = x * y, v = S * S - 2 * P; if (x === y || !S) return null;
    return { q: `${pol([1, -S, P])} = 0 denkleminin kökleri x₁ ve x₂ olduğuna göre x₁² + x₂² kaçtır?`, ...say(r, v, [S * S, S * S + 2 * P, S * S - P, Math.abs(P)]),
      e: `Kökler toplamı ${nf(S)}, çarpımı ${nf(P)}. x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = ${S * S}${ar(-2 * P)} = ${v}.` };
  });
  g('kokler2', T, M, 'İkinci Dereceden Denklemler', r => {
    const x = r.nz(-6, 6), y = r.nz(-6, 6), S = x + y, P = x * y; if (x === y || !S) return null;
    return { q: `${pol([1, -S, P])} = 0 denkleminin kökleri x₁ ve x₂ olduğuna göre 1/x₁ + 1/x₂ kaçtır?`, ...say(r, S / P, [P / S, -S / P, 1 / S, 1 / P, S], { f: kf, neg: 1, step: 1 / Math.abs(P) }),
      e: `Paydalar eşitlenir: (x₁ + x₂)/(x₁ · x₂). Kökler toplamı ${nf(S)}, çarpımı ${nf(P)}; sonuç ${kes(S, P)}.` };
  });
  g('yanyana', T, M, 'Permütasyon', r => {
    const n = r.i(4, 6), v = 2 * fak(n - 1);
    return { q: `Aralarında ${r.p(KIZ)} ve ${ek2(r.p(ERK))} bulunduğu ${n} kişi yan yana ${n} koltuğa oturacaktır. ${'Bu ikisi yan yana olmak koşuluyla'} kaç farklı oturuş vardır?`, ...say(r, v, [fak(n), fak(n - 1), fak(n) - v, 2 * fak(n - 2)]),
      e: `Yan yana oturacak ikili tek kişi sayılır: ${n - 1}! = ${fak(n - 1)}. İkili kendi içinde 2 biçimde yer değiştirir: 2 · ${fak(n - 1)} = ${v}.` };
  });
  function ek2(ad){ return ad + '\'' + { Mert: 'in', Can: 'ın', Emir: 'in', Kerem: 'in', Arda: 'nın', Yusuf: 'un' }[ad]; }
  g('rakam', T, M, 'Permütasyon', r => {
    const n = r.i(4, 8), cift = r.n() < .5, e = cift ? Math.floor(n / 2) : Math.ceil(n / 2), v = e * (n - 1) * (n - 2), l = []; for (let i = 1; i <= n; i++) l.push(i);
    return { q: `${l.join(', ')} rakamları kullanılarak rakamları farklı, üç basamaklı kaç ${cift ? 'çift' : 'tek'} sayı yazılabilir?`, ...say(r, v, [n * (n - 1) * (n - 2), e * n * n, e * (n - 1) * (n - 1), (n - e) * (n - 1) * (n - 2)]),
      e: `Birler basamağı için ${e} seçenek var. Kalan rakamlardan onlara ${n - 1}, yüzlere ${n - 2} seçenek kalır: ${e} · ${n - 1} · ${n - 2} = ${v}.` };
  });
  g('ekip', T, M, 'Kombinasyon', r => {
    const n = r.i(4, 7), m = r.i(3, 6), a = r.i(2, 3), b = r.i(1, 2), x = kom(n, a), y = kom(m, b), v = x * y;
    return { q: `${n} kız ve ${m} erkek arasından ${a} kız ve ${b} erkekten oluşan bir ekip kaç farklı biçimde seçilebilir?`, ...say(r, v, [x + y, kom(n + m, a + b), v * fak(a), x * m * b]),
      e: `Kızlar C(${n}, ${a}) = ${x}, erkekler C(${m}, ${b}) = ${y} biçimde seçilir. İki seçim birlikte yapıldığı için çarpılır: ${x} · ${y} = ${v}.` };
  });
  g('top', T, M, 'Olasılık', r => {
    const a = r.i(2, 6), b = r.i(2, 6), N = a + b, p = a * (a - 1) + b * (b - 1), q = N * (N - 1); if (a === b) return null;
    return { q: `Bir torbada ${a} kırmızı ve ${b} mavi top vardır. Geri bırakılmadan art arda iki top çekiliyor. İki topun aynı renkte olma olasılığı kaçtır?`, ...say(r, p / q, [1 - p / q, (a * a + b * b) / (N * N), a * (a - 1) / q, b * (b - 1) / q], { f: kf, max: .99, step: gcd(p, q) / q }),
      e: `İkisi de kırmızı: ${a}/${N} · ${a - 1}/${N - 1}. İkisi de mavi: ${b}/${N} · ${b - 1}/${N - 1}. Toplamları ${kes(p, q)}.` };
  });
  g('zar', T, M, 'Olasılık', r => {
    const s = r.i(3, 11), v = 6 - Math.abs(s - 7);
    return { q: `İki zar birlikte atılıyor. Üst yüze gelen sayıların toplamının ${s} olma olasılığı kaçtır?`, ...say(r, v / 36, [1 / 11, 1 / 6, v / 12, (v + 1) / 36, (v - 1) / 36, 1 / 36], { f: kf, max: .9, step: 1 / 36 }),
      e: `36 eşit olasılıklı durum var. Toplamı ${s} yapan ${v} durum bulunur: ${v}/36${gcd(v, 36) > 1 ? ' = ' + kes(v, 36) : ''}.` };
  });
  g('ortalama', T, M, 'Veri ve İstatistik', r => {
    const n = r.i(4, 9), m = r.i(8, 40), k = m + r.nz(-3, 4), v = k * (n + 1) - m * n; if (v < 1) return null;
    return { q: `Aritmetik ortalaması ${m} olan ${n} sayıya bir sayı daha ekleniyor ve ortalama ${k} oluyor. Eklenen sayı kaçtır?`, ...say(r, v, [k, 2 * k - m, k * n - m, Math.abs(k - m) * n]),
      e: `Önceki toplam ${n} · ${m} = ${n * m}, yeni toplam ${n + 1} · ${k} = ${(n + 1) * k}. Aradaki fark eklenen sayıdır: ${v}.` };
  });
  g('medyan', T, M, 'Veri ve İstatistik', r => {
    const l = r.s([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]).slice(0, 7), s = l.slice().sort((a, b) => a - b), v = s[3]; if (l[3] === v) return null;
    return { q: `${l.join(', ')} sayılarından oluşan veri grubunun ortancası (medyan) kaçtır?`, ...say(r, v, [l[3], s[2], s[4], Math.round(l.reduce((a, b) => a + b, 0) / 7)]),
      e: `Sayılar önce sıralanır: ${s.join(', ')}. Ortadaki, yani 4. sayı ${v}.` };
  });

  /* ═════════ Matematik, AYT ═════════ */
  g('parabol', Y, M, 'Parabol', r => {
    const a = r.p([1, 1, 2, -1]), h = r.nz(-4, 5), k = r.i(-12, 12), b = -2 * a * h, c = a * h * h + k;
    return { q: `f(x) = ${pol([a, b, c])} fonksiyonunun alabileceği en ${a > 0 ? 'küçük' : 'büyük'} değer kaçtır?`, ...say(r, k, [c, h, -k, c + a * h * h], { neg: 1, sifir: 1 }),
      e: `Tepe noktasının apsisi −b/(2a) = ${nf(h)}. f(${nf(h)}) = ${nf(k)}; kollar ${a > 0 ? 'yukarı' : 'aşağı'} baktığı için bu en ${a > 0 ? 'küçük' : 'büyük'} değerdir.` };
  });
  g('trig', Y, M, 'Trigonometri', r => {
    let [a, b, c] = r.p(UC); if (r.n() < .5) [a, b] = [b, a]; const w = r.i(0, 2), ad = ['tan x', 'cos x', 'cot x'][w], v = [a + '/' + b, b + '/' + c, b + '/' + a][w];
    return { q: `0° < x < 90° ve sin x = ${a}/${c} olduğuna göre ${ad} kaçtır?`, ...soz(r, v, [b + '/' + a, a + '/' + b, b + '/' + c, c + '/' + a, c + '/' + b]),
      e: `Karşı kenarı ${a}, hipotenüsü ${c} olan dik üçgende komşu kenar ${b} olur. ${['Tanjant karşı / komşu', 'Kosinüs komşu / hipotenüs', 'Kotanjant komşu / karşı'][w]} oranıdır: ${v}.` };
  });
  g('sincos', Y, M, 'Trigonometri', r => {
    const [a, b, c] = r.p(UC), top = r.n() < .5, s = top ? a + b : b - a, v = a * b / (c * c);
    return { q: `sin x ${top ? '+' : '−'} cos x = ${kes(s, c)} olduğuna göre sin x · cos x kaçtır?`, ...say(r, v, [2 * v, s * s / (2 * c * c), (s * s + c * c) / (2 * c * c), s / (2 * c), v / 2], { f: x => kes(Math.round(x * c * c), c * c), step: Math.max(1, Math.round(a * b / 6)) / (c * c) }),
      e: `İki tarafın karesi alınır ve sin²x + cos²x = 1 yazılır: 1 ${top ? '+' : '−'} 2 · sin x · cos x = ${s * s}/${c * c}. Buradan çarpım ${kes(a * b, c * c)}.` };
  });
  g('log', Y, M, 'Logaritma', r => {
    const a = r.p([2, 3, 5]), b = r.p([2, 3, 5, 10]), m = r.i(2, a === 2 ? 6 : a === 3 ? 4 : 3), n = r.i(1, b === 2 ? 5 : 3), v = m - n; if (a === b) return null;
    return { q: `log${alt(a)} ${nf(Math.pow(a, m))} + log${alt(b)} (1/${nf(Math.pow(b, n))}) işleminin sonucu kaçtır?`, ...say(r, v, [m + n, -v, m * n, m], { neg: 1, sifir: 1 }),
      e: `${nf(Math.pow(a, m))} = ${a}${us(m)} olduğundan ilk terim ${m}. 1/${nf(Math.pow(b, n))} = ${b}${us(-n)} olduğundan ikinci terim −${n}. Toplam ${nf(v)}.` };
  });
  g('logdenk', Y, M, 'Logaritma', r => {
    const p = r.p([2, 3, 4, 5]), n = r.i(2, p === 2 ? 5 : 3), b = r.nz(-9, 9), t = Math.pow(p, n), v = t + b;
    return { q: `log${alt(p)} (x${ar(-b)}) = ${n} denkleminin çözümü kaçtır?`, ...say(r, v, [p * n + b, Math.pow(n, p) + b, t - b, t]),
      e: `Logaritmanın tanımından x${ar(-b)} = ${p}${us(n)} = ${t}. Buradan x = ${nf(v)}.` };
  });
  g('logab', Y, M, 'Logaritma', r => {
    const i = r.i(1, 4), j = r.i(1, 3), lin = (x, y) => tm(x, 'a') + ' + ' + tm(y, 'b'); if (i + j < 3) return null; const s = Math.pow(2, i) * Math.pow(3, j), v = lin(i, j);
    return { q: `log 2 = a ve log 3 = b olduğuna göre log ${s} ifadesinin a ve b türünden eşiti aşağıdakilerden hangisidir?`, ...soz(r, v, [lin(j, i), 'a' + (i > 1 ? us(i) : '') + ' · b' + (j > 1 ? us(j) : ''), lin(i + 1, j), lin(i, j + 1), nf(i * j) + 'ab']),
      e: `${s} = 2${i > 1 ? us(i) : ''} · 3${j > 1 ? us(j) : ''}. Çarpımın logaritması toplam olur, üsler katsayı olarak başa geçer: ${v}.` };
  });
  g('aritmetik', Y, M, 'Diziler', r => {
    const a = r.i(-5, 12), d = r.nz(-4, 7), p = r.i(2, 5), q = p + r.i(2, 5), n = q + r.i(2, 8), t = k => a + (k - 1) * d, v = t(n);
    return { q: `Bir aritmetik dizide a${alt(p)} = ${nf(t(p))} ve a${alt(q)} = ${nf(t(q))} olduğuna göre a${alt(n)} kaçtır?`, ...say(r, v, [v + d, v - d, t(p) + n * d, t(q) + (n - p) * d], { neg: 1 }),
      e: `Ortak fark (${nf(t(q))} − ${pr(t(p))}) : (${q} − ${p}) = ${nf(d)}. a${alt(n)} = a${alt(q)} + ${n - q} · ${pr(d)} = ${nf(v)}.` };
  });
  g('arittop', Y, M, 'Diziler', r => {
    const a = r.i(1, 9), d = r.i(2, 6), n = 2 * r.i(4, 10), son = a + (n - 1) * d, v = n * (a + son) / 2;
    return { q: `İlk terimi ${a}, ortak farkı ${d} olan aritmetik dizinin ilk ${n} teriminin toplamı kaçtır?`, ...say(r, v, [n * (2 * a + n * d) / 2, n * (a + son), n * son / 2, v + d]),
      e: `Son terim ${a} + ${n - 1} · ${d} = ${son}. Toplam = ${n} · (${a} + ${son}) : 2 = ${nf(v)}.` };
  });
  g('geometrik', Y, M, 'Diziler', r => {
    const a = r.i(1, 6), q = r.p([2, 2, 3]), p = r.i(3, 4), n = p + 2, t = k => a * Math.pow(q, k - 1), v = t(n);
    return { q: `Terimleri pozitif olan bir geometrik dizide a₁ = ${a} ve a${alt(p)} = ${t(p)} olduğuna göre a${alt(n)} kaçtır?`, ...say(r, v, [t(p) * q, t(p) + 2 * (t(p) - a) / (p - 1), v * q, t(p) * 2 * q]),
      e: `Ortak çarpan r için ${a === 1 ? '' : a + ' · '}r${us(p - 1)} = ${t(p)}, r = ${q}. a${alt(n)} = ${t(p)} · ${q}² = ${nf(v)}.` };
  });
  g('limit', Y, M, 'Limit ve Süreklilik', r => {
    const a = r.nz(-5, 6), b = r.nz(-6, 7), v = a + b; if (b === -a) return null;
    return { q: `x, ${ek(a, 'e')} yaklaşırken (${pol([1, b - a, -a * b])})/(x${ar(-a)}) ifadesinin limiti kaçtır?`, ...say(r, v, [0, b, a - b, 2 * a], { neg: 1, sifir: 1 }),
      e: `x = ${nf(a)} yazılınca 0/0 çıkar. Pay (x${ar(-a)})(x${ar(b)}) olarak çarpanlara ayrılır ve sadeleşir: x${ar(b)} ifadesinde x = ${nf(a)} için ${nf(v)}.` };
  });
  g('turev', Y, M, 'Türev', r => {
    const a = r.i(1, 3), b = r.nz(-5, 5), c = r.nz(-7, 7), d = r.nz(-9, 9), k = r.nz(-2, 3), v = 3 * a * k * k + 2 * b * k + c, f = a * k * k * k + b * k * k + c * k + d;
    return { q: `f(x) = ${pol([a, b, c, d])} olduğuna göre f'(${nf(k)}) kaçtır?`, ...say(r, v, [f, v + d, 3 * a * k * k + 2 * b * k, a * k * k + b * k + c], { neg: 1, sifir: 1 }),
      e: `f'(x) = ${pol([3 * a, 2 * b, c])}. x = ${nf(k)} yazılınca ${nf(3 * a * k * k)}${ar(2 * b * k)}${ar(c)} = ${nf(v)}.` };
  });
  g('zincir', Y, M, 'Türev', r => {
    const a = r.i(2, 4), n = r.i(3, 4), t = r.p([1, 2, -1]), k = r.i(1, 3), b = t - a * k, u = Math.pow(t, n - 1), v = n * a * u; if (!b) return null;
    return { q: `f(x) = (${pol([a, b])})${us(n)} olduğuna göre f'(${k}) kaçtır?`, ...say(r, v, [n * u, a * u, Math.pow(t, n), n * a, -v], { neg: 1 }),
      e: `Zincir kuralı: f'(x) = ${n} · (${pol([a, b])})${us(n - 1)} · ${a}. x = ${k} için parantez ${nf(t)}: ${n} · ${pr(u)} · ${a} = ${nf(v)}. İçin türevi olan ${a} unutulmamalı.` };
  });
  g('yerelmaks', Y, M, 'Türevin Uygulamaları', r => {
    const a = r.i(1, 3), b = r.i(-8, 12), t = 2 * a * a * a, mx = r.n() < .5, v = mx ? b + t : b - t;
    return { q: `f(x) = ${pol([1, 0, -3 * a * a, b])} fonksiyonunun yerel ${mx ? 'maksimum' : 'minimum'} değeri kaçtır?`, ...say(r, v, [mx ? b - t : b + t, b, mx ? -a : a, b + (mx ? a * a * a : -a * a * a)], { neg: 1, sifir: 1 }),
      e: `f'(x) = 3x² − ${3 * a * a} = 0 için x = ${a} ve x = −${a}. Türev x = ${mx ? '−' : ''}${a} noktasında ${mx ? 'artıdan eksiye' : 'eksiden artıya'} geçer; yerel ${mx ? 'maksimum' : 'minimum'} değer f(${mx ? '−' : ''}${a}) = ${nf(v)}.` };
  });
  g('integral', Y, M, 'Belirli İntegral ve Alan', r => {
    const p = r.i(1, 2), q = r.nz(-3, 4), s = r.nz(-5, 6), lo = r.i(-1, 1), hi = lo + r.i(1, 3), I = x => p * x * x * x + q * x * x + s * x, v = I(hi) - I(lo), f = x => 3 * p * x * x + 2 * q * x + s;
    return { q: `f(x) = ${pol([3 * p, 2 * q, s])} fonksiyonunun [${nf(lo)}, ${nf(hi)}] aralığındaki belirli integrali kaçtır?`, ...say(r, v, [I(hi) + I(lo), I(hi), f(hi) - f(lo), -v], { neg: 1, sifir: 1 }),
      e: `Ters türev F(x) = ${pol([p, q, s, 0])}. F(${nf(hi)}) − F(${nf(lo)}) = ${nf(I(hi))} − ${pr(I(lo))} = ${nf(v)}.` };
  });
  g('karmasik', Y, M, 'Karmaşık Sayılar', r => {
    const a = r.i(1, 6), b = r.i(1, 6), c = r.i(1, 6), d = r.i(1, 6), art = r.n() < .5, v = art ? a * c - b * d : a * c + b * d, im = art ? a * d + b * c : b * c - a * d;
    return { q: `i² = −1 olmak üzere (${a} + ${tm(b, 'i')}) · (${c} ${art ? '+' : '−'} ${tm(d, 'i')}) çarpımının gerçel kısmı kaçtır?`, ...say(r, v, [art ? a * c + b * d : a * c - b * d, im, a * c, -v], { neg: 1, sifir: 1 }),
      e: `Gerçel kısmı ${a} · ${c} ile i'li terimlerin çarpımı verir. i² = −1 olduğundan ${a * c} ${art ? '−' : '+'} ${b * d} = ${nf(v)}.` };
  });
  g('binom', Y, M, 'Permütasyon, Kombinasyon, Binom', r => {
    const n = r.i(4, 6), k = r.i(2, n - 1), a = r.p([2, 3, -1, -2]), t = Math.pow(a, n - k), v = kom(n, k) * t;
    return { q: `(x${ar(a)})${us(n)} açılımında x${us(k)} teriminin katsayısı kaçtır?`, ...say(r, v, [kom(n, k), t, -v, kom(n, k) * Math.pow(a, k), v * 2], { neg: 1 }),
      e: `x${us(k)} terimi C(${n}, ${k}) · x${us(k)} · ${pr(a)}${n - k > 1 ? us(n - k) : ''} olur: ${kom(n, k)} · ${pr(t)} = ${nf(v)}.` };
  });

  /* ═════════ Geometri ═════════ */
  g('disaci', T, G, 'Doğruda ve Üçgende Açılar', r => {
    const a = r.i(25, 85), b = r.i(25, 85); if (a === b) return null;
    return { q: `Bir ABC üçgeninde A açısı ${a}°, B açısı ${b}° olduğuna göre C köşesindeki dış açı kaç derecedir?`, ...say(r, a + b, [180 - a - b, 180 - a, 180 - b, 360 - a - b], { step: 5, max: 179 }),
      e: `Bir dış açı, kendisine komşu olmayan iki iç açının toplamına eşittir: ${a} + ${b} = ${a + b}.` };
  });
  g('icaciortay', T, G, 'Doğruda ve Üçgende Açılar', r => {
    const a = 2 * r.i(15, 60), v = 90 + a / 2;
    return { q: `Bir ABC üçgeninde B ve C açılarının iç açıortayları I noktasında kesişiyor. A açısı ${a}° olduğuna göre BIC açısı kaç derecedir?`, ...say(r, v, [180 - a, 90 - a / 2, 90 + a, 180 - a / 2], { step: 5, max: 179 }),
      e: `B ve C açılarının toplamı ${180 - a}°, yarıları toplamı ${(180 - a) / 2}°. BIC açısı 180 − ${(180 - a) / 2} = ${v} derecedir; kısaca 90 + A/2.` };
  });
  g('ikizkenar', T, G, 'Özel Üçgenler', r => {
    const t = 2 * r.i(10, 70), v = (180 - t) / 2; if (t === v || t === 90) return null;
    return { q: `Tepe açısı ${t}° olan ikizkenar üçgenin bir taban açısının dış açısı kaç derecedir?`, ...say(r, 180 - v, [v, 180 - t, 90 + t, t], { step: 5, max: 179 }),
      e: `Taban açıları eşittir: (180 − ${t}) : 2 = ${v}°. Dış açı 180 − ${v} = ${180 - v}°.` };
  });
  g('merdiven', T, G, 'Dik Üçgen ve Pisagor', r => {
    const [a, b, c] = r.p(KAT); // ayak hep kısa kenar: merdiven dik durur, kaymaz
    return r.n() < .5 ? { q: `${c} metrelik bir merdiven, ayağı duvardan ${a} metre uzakta olacak biçimde dik bir duvara yaslanıyor. Merdivenin üst ucu yerden kaç metre yüksektedir?`, ...say(r, b, [c - a, a, b - 1, b + 1], { max: c - 1 }),
      e: `Pisagor bağıntısı: ${a}² + h² = ${c}², h² = ${c * c} − ${a * a} = ${b * b}, h = ${b}.` }
      : { q: `Dik bir duvara yaslanan ${c} metrelik bir merdivenin üst ucu yerden ${b} metre yüksektedir. Merdivenin ayağı duvardan kaç metre uzaktadır?`, ...say(r, a, [c - b, a - 1, a + 1, b], { max: c - 1 }),
        e: `Pisagor bağıntısı: x² + ${b}² = ${c}², x² = ${c * c} − ${b * b} = ${a * a}, x = ${a}.` };
  });
  g('otuzaltmis', T, G, 'Özel Üçgenler', r => {
    const k = r.i(2, 12);
    return { q: `Bir dar açısı 30° olan dik üçgende hipotenüs ${2 * k} cm olduğuna göre 60°'lik açının karşısındaki kenar kaç cm'dir?`, ...soz(r, kok(3 * k * k), [nf(k), kok(2 * k * k), kok(12 * k * k), kok(8 * k * k), nf(2 * k)]),
      e: `30°'lik açının karşısındaki kenar hipotenüsün yarısı, yani ${k} cm. 60°'lik açının karşısındaki kenar bunun √3 katıdır: ${kok(3 * k * k)} cm.` };
  });
  g('icaciteo', T, G, 'Açıortay ve Kenarortay', r => {
    const c = r.i(3, 12), b = r.i(3, 14), t = r.p([.5, 1, 1.5, 2, 1 / 3, 2 / 3]), m = c * t, n = b * t; if (b === c || !Number.isInteger(+m.toFixed(9)) || !Number.isInteger(+n.toFixed(9)) || m + n <= Math.abs(b - c) || m + n >= b + c || m < 2) return null;
    const mm = Math.round(m), nn = Math.round(n);
    return { q: `ABC üçgeninde A açısının iç açıortayı [BC] kenarını D noktasında kesiyor. |AB| = ${c} cm, |AC| = ${b} cm, |BD| = ${mm} cm olduğuna göre |DC| kaç cm'dir?`, ...say(r, nn, [mm, mm * c / b, b - mm, mm + b - c]),
      e: `İç açıortay teoremi: |AB|/|AC| = |BD|/|DC|. ${c}/${b} = ${mm}/|DC|, |DC| = ${nn}.` };
  });
  g('yukseklik', T, G, 'Üçgende Alan', r => {
    const k = r.i(1, 8), v = 2.4 * k;
    return { q: `Dik kenarları ${3 * k} cm ve ${4 * k} cm olan dik üçgende hipotenüse ait yükseklik kaç cm'dir?`, ...say(r, v, [2.5 * k, 3 * k, 2 * k, 1.2 * k, 3.5 * k], { dec: 1, step: k }),
      e: `Hipotenüs ${5 * k} cm. Alan iki yoldan yazılır: ${3 * k} · ${4 * k} = ${5 * k} · h, h = ${nf(v)}.` };
  });
  g('benzer', T, G, 'Üçgende Benzerlik', r => {
    const p = r.i(2, 8), q = r.i(2, 9), t = r.i(1, 4), d = p * t, v = (p + q) * t; if (gcd(p, q) > 1 && p === q) return null;
    return { q: `ABC üçgeninde D noktası [AB], E noktası [AC] üzerinde ve [DE], [BC] kenarına paraleldir. |AD| = ${p} cm, |DB| = ${q} cm, |DE| = ${d} cm olduğuna göre |BC| kaç cm'dir?`, ...say(r, v, [q * t, d + q, d * q / p + d + 1, d + p]),
      e: `ADE ve ABC üçgenleri benzerdir: |AD|/|AB| = |DE|/|BC|. ${p}/${p + q} = ${d}/|BC|, |BC| = ${v}.` };
  });
  g('cokgen', T, G, 'Çokgenler', r => {
    const n = r.p([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]), d = 360 / n;
    return { q: `Bir iç açısının ölçüsü ${180 - d}° olan düzgün çokgen kaç kenarlıdır?`, ...say(r, n, [n - 2, n + 2, n - 1, n + 1, d], { min: 3 }),
      e: `Bir dış açısı 180 − ${180 - d} = ${d}°. Dış açılar toplamı 360° olduğundan kenar sayısı 360 : ${d} = ${n}.` };
  });
  g('kosegen', T, G, 'Çokgenler', r => {
    const n = r.i(5, 14), v = n * (n - 3) / 2;
    return { q: `${n} kenarlı dışbükey bir çokgenin kaç köşegeni vardır?`, ...say(r, v, [n * (n - 3), n * (n - 1) / 2, n * (n - 2) / 2, n - 3]),
      e: `Her köşeden ${n} − 3 = ${n - 3} köşegen çizilir ve her köşegen iki kez sayılır: ${n} · ${n - 3} : 2 = ${v}.` };
  });
  g('eskenar', T, G, 'Eşkenar Dörtgen', r => {
    const [a, b, c] = dik(r);
    return { q: `Köşegen uzunlukları ${2 * a} cm ve ${2 * b} cm olan eşkenar dörtgenin çevresi kaç cm'dir?`, ...say(r, 4 * c, [2 * a * b, 2 * (a + b), 4 * (a + b), c]),
      e: `Köşegenler dik kesişir ve birbirini ortalar. Bir kenar ${a} ve ${b} dik kenarlı üçgenin hipotenüsüdür: ${c} cm. Çevre 4 · ${c} = ${4 * c} cm.` };
  });
  g('yamuk', T, G, 'Yamuk', r => {
    const a = r.i(4, 14), c = a + r.i(2, 12), h = r.i(3, 12), v = (a + c) * h / 2; if (!Number.isInteger(v)) return null;
    return { q: `Taban uzunlukları ${a} cm ve ${c} cm, yüksekliği ${h} cm olan yamuğun alanı kaç cm²'dir?`, ...say(r, v, [(a + c) * h, c * h / 2, a * h, a * c * h / 2]),
      e: `Yamuğun alanı tabanlar toplamı ile yüksekliğin çarpımının yarısıdır: (${a} + ${c}) · ${h} : 2 = ${v}.` };
  });
  g('kiris', T, G, 'Çember ve Daire', r => {
    const [a, b, c] = dik(r);
    return { q: `Yarıçapı ${c} cm olan bir çemberde, merkeze uzaklığı ${a} cm olan kirişin uzunluğu kaç cm'dir?`, ...say(r, 2 * b, [b, 2 * a, c, 2 * c - 2], { max: 2 * c - 1 }),
      e: `Merkezden kirişe inen dikme kirişi ortalar. Yarım kiriş ${c}² − ${a}² = ${b * b} sayısının karekökü, yani ${b} cm. Kirişin tamamı ${2 * b} cm.` };
  });
  g('dilim', T, G, 'Çember ve Daire', r => {
    const R = r.i(3, 12), al = r.p([30, 40, 45, 60, 72, 90, 120, 135, 150]), v = R * R * al / 360, yay = 2 * R * al / 360; if (!Number.isInteger(v)) return null;
    return { q: `Yarıçapı ${R} cm ve merkez açısı ${al}° olan daire diliminin alanı kaç cm²'dir?`, ...say(r, v, [yay, 2 * v, R * R, v / 2], { f: x => (x === 1 ? '' : nf(x)) + 'π', step: 1 }),
      e: `Dilim, dairenin ${al}/360 = ${kes(al, 360)} kadarıdır: π · ${R}² · ${kes(al, 360)} = ${tm(v, 'π')}.` };
  });
  g('uzaklik', T, G, 'Noktanın ve Doğrunun Analitiği', r => {
    const [a, b, c] = dik(r), x = r.i(-6, 6), y = r.i(-6, 6), sx = r.p([1, -1]), sy = r.p([1, -1]);
    return { q: `A(${nf(x)}, ${nf(y)}) ve B(${nf(x + sx * a)}, ${nf(y + sy * b)}) noktaları arasındaki uzaklık kaç birimdir?`, ...say(r, c, [a + b, Math.abs(a - b), Math.max(a, b), c + 1]),
      e: `Apsisler farkı ${a}, ordinatlar farkı ${b}. Uzaklık ${a}² + ${b}² = ${c * c} sayısının karekökü, yani ${c}.` };
  });
  g('egim', T, G, 'Noktanın ve Doğrunun Analitiği', r => {
    const x = r.i(-6, 6), y = r.i(-6, 6), dx = r.nz(-6, 6), dy = r.nz(-9, 9), v = dy / dx; if (Math.abs(v) === 1) return null;
    return { q: `A(${nf(x)}, ${nf(y)}) ve B(${nf(x + dx)}, ${nf(y + dy)}) noktalarından geçen doğrunun eğimi kaçtır?`, ...say(r, v, [-v, 1 / v, -1 / v, dy], { f: kf, neg: 1, step: 1 / Math.abs(dx) }),
      e: `Eğim, ordinatlar farkının apsisler farkına oranıdır: (${nf(y + dy)} − ${pr(y)})/(${nf(x + dx)} − ${pr(x)}) = ${kes(dy, dx)}.` };
  });
  g('noktadogru', Y, G, 'Doğrunun Analitiği', r => {
    const [a, b, c] = r.p([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [6, 8, 10], [8, 6, 10]]), x = r.i(-4, 5), y = r.i(-4, 5), v = r.i(1, 6), sb = r.p([1, -1]), k = r.p([1, -1]) * c * v - a * x - sb * b * y; if (!k) return null;
    return { q: `A(${nf(x)}, ${nf(y)}) noktasının ${a}x ${sb > 0 ? '+' : '−'} ${b}y${ar(k)} = 0 doğrusuna uzaklığı kaç birimdir?`, ...say(r, v, [c * v, v + 1, v + 2, Math.abs(k) / c]),
      e: `Nokta denklemde yerine yazılır: |${nf(a * x)}${ar(sb * b * y)}${ar(k)}| = ${c * v}. √(${a}² + ${b}²) = ${c} ile bölünür: ${v}.` };
  });
  g('cemberan', Y, G, 'Çemberin Analitiği', r => {
    const a = r.nz(-5, 5), b = r.nz(-5, 5), R = r.i(2, 8), c = a * a + b * b - R * R; if (!c) return null;
    return { q: `x² + y²${ar(-2 * a)}x${ar(-2 * b)}y${ar(c)} = 0 çemberinin yarıçapı kaç birimdir?`, ...say(r, R, [R * R, R + 1, R - 1, Math.abs(a) + Math.abs(b)]),
      e: `Kareye tamamlanır: (x${ar(-a)})² + (y${ar(-b)})² = ${a * a} + ${b * b}${ar(-c)} = ${R * R}. Yarıçap ${R}.` };
  });
  g('prizma', T, G, 'Katı Cisimler', r => {
    const a = r.i(2, 7), b = r.i(3, 9), c = r.i(4, 11), s = a * b + b * c + a * c;
    return { q: `Ayrıt uzunlukları ${a} cm, ${b} cm ve ${c} cm olan dikdörtgenler prizmasının yüzey alanı kaç cm²'dir?`, ...say(r, 2 * s, [s, a * b * c, 4 * (a + b + c), 2 * s - 2 * a * b]),
      e: `Karşılıklı yüzler eşittir: 2 · (${a} · ${b} + ${b} · ${c} + ${a} · ${c}) = 2 · ${s} = ${2 * s}.` };
  });
  g('koni', T, G, 'Katı Cisimler', r => {
    const R = r.i(2, 9), h = r.i(3, 15), v = R * R * h / 3; if (!Number.isInteger(v)) return null;
    return { q: `Taban yarıçapı ${R} cm ve yüksekliği ${h} cm olan dik koninin hacmi kaç cm³'tür?`, ...say(r, v, [3 * v, 1.5 * v, R * h, 2 * v], { f: x => nf(x) + 'π', step: 1, ok: Number.isInteger }),
      e: `Koninin hacmi aynı tabanlı silindirin üçte biridir: π · ${R}² · ${h} : 3 = ${nf(v)}π.` };
  });

  /* ---------- müfredatın kalan matematik ve geometri konuları ---------- */
  g('dairegrafik', T, M, 'Grafik Problemleri', r => {
    const N = r.p([36, 40, 45, 60, 72, 90, 120]), a = r.i(Math.ceil(N / 5), Math.floor(N / 2.6)), b = r.i(Math.ceil(N / 6), Math.floor(N / 3)), c = r.i(Math.ceil(N / 8), Math.floor(N / 4)), d = N - a - b - c, k = 360 / N; if (d < N / 12 || new Set([a, b, c, d]).size < 4) return null;
    return { q: `Bir öğrencinin bir haftada çözdüğü ${N} sorunun ${ek(a, 'si')} matematik, ${ek(b, 'si')} Türkçe, ${ek(c, 'si')} fen, kalanı sosyal bilimler sorusudur. Bu dağılım bir daire grafiğiyle gösterildiğinde sosyal bilimlere ait dilimin merkez açısı kaç derece olur?`, ...say(r, k * d, [d, k * a, k * b, k * c, k * (d + 1)]),
      e: `Sosyal bilimler ${N} − (${a} + ${b} + ${c}) = ${d} soru. Daire 360° olduğundan her soruya 360 : ${N} = ${k} derece düşer: ${d} · ${k} = ${k * d} derece.` };
  });
  /* önerme: [yazılışı, p, q, r değerlerinden sonucu]; ifadedeki p' "p değil" demektir */
  const ONR = [["p ∧ q", (p, q) => p && q], ["p ∨ q", (p, q) => p || q], ["p ⇒ q", (p, q) => !p || q], ["q ⇒ p", (p, q) => !q || p], ["p ⇔ q", (p, q) => p === q], ["q ⇔ r", (p, q, r) => q === r], ["p' ∧ q", (p, q) => !p && q], ["p ∨ q'", (p, q) => p || !q], ["p' ⇒ r", (p, q, r) => p || r], ["q' ∧ r'", (p, q, r) => !q && !r], ["r' ∨ p", (p, q, r) => !r || p],
    ["(p ∨ q) ∧ r", (p, q, r) => (p || q) && r], ["(p ∧ q) ⇒ r", (p, q, r) => !(p && q) || r], ["p ∧ (q ∨ r)", (p, q, r) => p && (q || r)], ["p ⇒ (q ∧ r)", (p, q, r) => !p || (q && r)], ["(p ⇔ q) ∨ r", (p, q, r) => p === q || r], ["(q ∨ r) ⇒ p", (p, q, r) => !(q || r) || p]];
  const onerme = (r, sekil) => {
    const d = { p: r.n() < .5, q: r.n() < .5, r: r.n() < .5 }, hedef = r.n() < .5, l = r.s(ONR).map(([t, f]) => [t, !!f(d.p, d.q, d.r)]), a = l.find(x => x[1] === hedef), w = l.filter(x => x[1] !== hedef).slice(0, 4); if (!a || w.length < 4) return null;
    const ad = x => x ? 'doğru' : 'yanlış', koy = a[0].replace(/([pqr])('?)/g, (_, k, u) => d[k] !== !!u ? '1' : '0');
    return { q: `p önermesi ${ad(d.p)}, q önermesi ${ad(d.q)}, r önermesi ${ad(d.r)} olduğuna göre aşağıdaki bileşik önermelerden hangisi ${ad(hedef)}dur?`.replace('yanlışdur', 'yanlıştır'), ...soz(r, sekil(a[0]), w.map(x => sekil(x[0]))),
      e: `Doğru için 1, yanlış için 0 yazılırsa ${sekil(a[0])} ≡ ${sekil(koy)} ≡ ${a[1] ? 1 : 0}. Öbür önermelerin sonucu ${a[1] ? 0 : 1} çıkar.` };
  };
  g('onerme', T, M, 'Mantık', r => onerme(r, t => t));
  g('sembolik', Y, 'Felsefe', 'Sembolik Mantık', r => onerme(r, t => t.replace(/([pqr])'/g, '~$1').replace('⇒', '→').replace('⇔', '↔')));
  g('ucgesit', T, G, 'Açı ve Kenar Bağıntıları', r => {
    const a = r.i(4, 13), b = a + r.i(1, 9), v = 2 * a - 1;
    return { q: `İki kenarının uzunluğu ${a} cm ve ${b} cm olan bir üçgenin üçüncü kenarının uzunluğu, santimetre cinsinden kaç farklı tam sayı değeri alabilir?`, ...say(r, v, [2 * a, 2 * a + 1, a + b - 1, b - a]),
      e: `Üçüncü kenar, öbür ikisinin farkından büyük, toplamından küçüktür: ${b - a} < x < ${a + b}. Bu aralıkta ${a + b - 1} − ${b - a} = ${v} tam sayı vardır.` };
  });
  g('kenarsira', T, G, 'Açı ve Kenar Bağıntıları', r => {
    const A = 5 * r.i(5, 22), B = 5 * r.i(4, 20), C = 180 - A - B; if (C < 15 || A === B || A === C || B === C) return null;
    const l = [['a', A], ['b', B], ['c', C]].sort((x, y) => x[1] - y[1]), y = (i, j, k) => [l[i][0], l[j][0], l[k][0]].join(' < ');
    return { q: `Bir ABC üçgeninde A açısı ${A}°, B açısı ${B}° olduğuna göre kenar uzunluklarının doğru sıralanışı aşağıdakilerden hangisidir? (a, b ve c sırasıyla A, B ve C açılarının karşısındaki kenarlardır.)`, ...soz(r, y(0, 1, 2), r.s([y(2, 1, 0), y(0, 2, 1), y(1, 0, 2), y(1, 2, 0), y(2, 0, 1)])),
      e: `C açısı 180° − ${A}° − ${B}° = ${C}°. Büyük açının karşısında büyük kenar bulunur. Açılar ${l.map(x => x[1] + '°').join(' < ')} olduğundan ${y(0, 1, 2)}.` };
  });
  g('dortgen', T, G, 'Dörtgenler', r => {
    const a = 2 * r.i(3, 12), b = r.i(5, 20); if (a === b) return null;
    return r.n() < .5 ? { q: `Köşegenleri birbirine dik olan bir dörtgenin köşegen uzunlukları ${a} cm ve ${b} cm'dir. Bu dörtgenin alanı kaç cm²'dir?`, ...say(r, a * b / 2, [a * b, a + b, 2 * (a + b), a * b / 4]),
        e: `Köşegenler dik kesişince alan, köşegenlerin çarpımının yarısıdır: ${a} · ${b} : 2 = ${a * b / 2} cm².` }
      : { q: `Köşegen uzunlukları ${a} cm ve ${b} cm olan bir dörtgenin kenarlarının orta noktaları sırayla birleştiriliyor. Oluşan dörtgenin çevresi kaç cm'dir?`, ...say(r, a + b, [2 * (a + b), (a + b) / 2, a * b / 2, a + b / 2]),
        e: `Orta noktaları birleştiren her doğru parçası bir köşegene paraleldir ve onun yarısı kadardır. Çevre 2 · ${a / 2} + 2 · ${nf(b / 2)} = ${a + b} cm.` };
  });
  g('paralelkenar', T, G, 'Paralelkenar', r => {
    if (r.n() < .4){
      const d = 10 * r.i(1, 14), dar = 90 - d / 2, gen = 90 + d / 2, x = r.n() < .5;
      return { q: `Bir paralelkenarın ardışık iki iç açısının ölçüleri arasındaki fark ${d} derecedir. Bu paralelkenarın ${x ? 'geniş' : 'dar'} açısı kaç derecedir?`, ...say(r, x ? gen : dar, [x ? dar : gen, 180 - d, 90 + d, d], { max: 175 }),
        e: `Ardışık iki açının toplamı 180 derecedir. ${x ? `Geniş açı (180 + ${d}) : 2 = ${gen}` : `Dar açı (180 − ${d}) : 2 = ${dar}`} derece.` };
    }
    const a = r.i(6, 20), b = r.i(5, 16), h = r.i(3, 14), v = a * h / b; if (a === b || h >= b || !Number.isInteger(v)) return null;
    return { q: `Kenar uzunlukları ${a} cm ve ${b} cm olan bir paralelkenarda ${a} cm'lik kenara ait yükseklik ${h} cm'dir. Buna göre ${b} cm'lik kenara ait yükseklik kaç cm'dir?`, ...say(r, v, [h, b * h / a, a * h, Math.abs(a - b) + h]),
      e: `Alan hangi kenarla hesaplanırsa hesaplansın aynıdır: ${a} · ${h} = ${b} · x, x = ${a * h} : ${b} = ${v} cm.` };
  });
  g('dikdortgen', T, G, 'Dikdörtgen ve Kare', r => {
    const [a, b, c] = dik(r);
    return r.n() < .5 ? { q: `Çevresi ${2 * (a + b)} cm, köşegeni ${c} cm olan bir dikdörtgenin alanı kaç cm²'dir?`, ...say(r, a * b, [2 * a * b, a * b / 2, c * c, (a + b) * c]),
        e: `Kenarlar a ve b olsun: a + b = ${a + b}, a² + b² = ${c * c}. (a + b)² = a² + b² + 2ab olduğundan 2ab = ${(a + b) * (a + b)} − ${c * c} = ${2 * a * b}. Alan ${a * b} cm².` }
      : { q: `Bir kenarı ${a} cm, köşegeni ${c} cm olan bir dikdörtgenin çevresi kaç cm'dir?`, ...say(r, 2 * (a + b), [a + b, 2 * (a + c), a * b, 2 * c]),
        e: `Pisagor bağıntısından öbür kenar √(${c}² − ${a}²) = ${b} cm. Çevre 2 · (${a} + ${b}) = ${2 * (a + b)} cm.` };
  });
  g('kare', T, G, 'Dikdörtgen ve Kare', r => {
    const a = r.i(3, 18), alan = r.n() < .5;
    return alan ? { q: `Alanı ${a * a} cm² olan bir karenin köşegen uzunluğu kaç cm'dir?`, ...soz(r, kok(2 * a * a), [nf(a), nf(2 * a), kok(3 * a * a), kok(8 * a * a), nf(4 * a)]), e: `Karenin bir kenarı √${a * a} = ${a} cm. Köşegen, kenarın √2 katıdır: ${kok(2 * a * a)} cm.` }
      : { q: `Köşegen uzunluğu ${2 * a} cm olan bir karenin alanı kaç cm²'dir?`, ...say(r, 2 * a * a, [4 * a * a, a * a, 8 * a, 4 * a]), e: `Karenin alanı, köşegeninin karesinin yarısıdır: ${2 * a}² : 2 = ${2 * a * a} cm².` };
  });
  g('parcali', Y, M, 'Fonksiyonlar', r => {
    const k = r.i(1, 4), a = r.i(1, 6), b = r.i(2, 4), c = r.nz(-6, 6), f1 = x => x * x - a, f2 = x => b * x + c, f = x => x < k ? f1(x) : f2(x), m = r.i(k - 4, k + 3), y = f(m), v = f(y); if (Math.abs(v) > 99 || y === m) return null;
    return { q: `Gerçek sayılarda tanımlı f fonksiyonu, x < ${k} için f(x) = x² − ${a} ve x ≥ ${k} için f(x) = ${pol([b, c])} biçimindedir. Buna göre (f∘f)(${nf(m)}) kaçtır?`, ...say(r, v, [y, y < k ? f2(y) : f1(y), m < k ? f(f2(m)) : f(f1(m)), 2 * y], { neg: 1, sifir: 1 }),
      e: `${nf(m)} ${m < k ? '<' : '≥'} ${k} olduğundan f(${nf(m)}) = ${nf(y)}. ${nf(y)} ${y < k ? '<' : '≥'} ${k} olduğundan f(${nf(y)}) = ${nf(v)}.` };
  });
  g('polkalan2', Y, M, 'Polinomlar', r => {
    const a = r.i(1, 4), b = r.i(1, 4), p = r.nz(-5, 5), q = r.nz(-7, 7), m = p * a + q, n = q - p * b; if (Math.abs(p) === Math.abs(q)) return null;
    return { q: `P(x) polinomunun x − ${a} ile bölümünden kalan ${nf(m)}, x + ${b} ile bölümünden kalan ${ek(n, 'dir')}. P(x) polinomunun (x − ${a})(x + ${b}) ile bölümünden kalan aşağıdakilerden hangisidir?`, ...soz(r, pol([p, q]), r.s([pol([p, -q]), pol([-p, q]), pol([q, p]), pol([-p, -q]), pol([p, m]), pol([p, n])])),
      e: `Bölen ikinci dereceden olduğu için kalan K(x) = cx + d biçimindedir. K(${a}) = ${nf(m)} ve K(−${b}) = ${nf(n)} eşitliklerinden c = ${nf(p)}, d = ${nf(q)} bulunur: ${pol([p, q])}.` };
  });
  g('esitsizlik2', Y, M, 'İkinci Dereceden Eşitsizlikler', r => {
    const a = r.nz(-8, 3), b = a + r.i(4, 11), es = r.n() < .5, v = b - a + (es ? 1 : -1); if (!b) return null;
    return { q: `${pol([1, -(a + b), a * b])} ${es ? '≤' : '<'} 0 eşitsizliğini sağlayan kaç farklı x tam sayısı vardır?`, ...say(r, v, [b - a, es ? v - 2 : v + 2, v + 1, Math.abs(a + b)]),
      e: `Çarpanlara ayrılır: (x${ar(-a)})(x${ar(-b)}) ${es ? '≤' : '<'} 0. İfade ${nf(a)} ile ${nf(b)} arasında eksidir; ${es ? 'kökler de çözüme girer' : 'kökler çözüme girmez'}: ${v} tam sayı.` };
  });
  g('ilkel', Y, M, 'İntegral', r => {
    const a = r.nz(-2, 3), b = r.nz(-3, 4), c = r.i(-4, 5), p = r.i(0, 2), q = p + r.i(1, 2), F = x => a * x * x * x + b * x * x + c * x, m = r.i(-5, 9), C = m - F(p), v = F(q) + C; if (!C) return null;
    return { q: `f'(x) = ${pol([3 * a, 2 * b, c])} ve f(${p}) = ${nf(m)} olduğuna göre f(${q}) kaçtır?`, ...say(r, v, [F(q), F(q) + m, 3 * a * q * q + 2 * b * q + c, F(q) - C], { neg: 1, sifir: 1 }),
      e: `Türevin integrali alınır: f(x) = ${pol([a, b, c, 0])} + C. f(${p}) = ${nf(m)} eşitliğinden C = ${nf(C)}. f(${q}) = ${nf(F(q))}${ar(C)} = ${nf(v)}.` };
  });
  g('kosullu', Y, M, 'Olasılık', r => {
    const K = r.i(8, 18), E = r.i(8, 18), k = r.i(2, K - 3), e = r.i(2, E - 3), kiz = r.n() < .5, x = kiz ? k : e, top = k + e;
    return { q: `${K} kız ve ${E} erkek öğrencinin bulunduğu bir sınıfta kızların ${ek(k, 'si')}, erkeklerin ${ek(e, 'si')} gözlüklüdür. Rastgele seçilen bir öğrencinin gözlüklü olduğu bilindiğine göre ${kiz ? 'kız' : 'erkek'} olma olasılığı kaçtır?`, ...say(r, x / top, [x / (kiz ? K : E), x / (K + E), 1 - x / top, top / (K + E)], { f: kf, max: .99, step: 1 / top }),
      e: `Gözlüklü olduğu bilindiği için yalnız ${k} + ${e} = ${top} gözlüklü öğrenciye bakılır. Bunların ${ek(x, 'si')} ${kiz ? 'kız' : 'erkek'}: ${kes(x, top)}.` };
  });
  g('donusum', Y, G, 'Dönüşümler', r => {
    const a = r.nz(-6, 6), b = r.nz(-6, 6), c = r.nz(-5, 5), d = r.nz(-5, 5); if (Math.abs(a) === Math.abs(b)) return null;
    const [ad, x, y, kural] = r.p([['orijin etrafında saat yönünün tersine 90° döndürülüyor', -b, a, '(x, y) → (−y, x)'], ['orijin etrafında saat yönünde 90° döndürülüyor', b, -a, '(x, y) → (y, −x)'], ['x eksenine göre yansıtılıyor', a, -b, '(x, y) → (x, −y)'], ['y eksenine göre yansıtılıyor', -a, b, '(x, y) → (−x, y)'], ['y = x doğrusuna göre yansıtılıyor', b, a, '(x, y) → (y, x)'], ['orijine göre yansıtılıyor', -a, -b, '(x, y) → (−x, −y)']]);
    const N = (x, y) => `(${nf(x)}, ${nf(y)})`, w = [[-b, a], [b, -a], [a, -b], [-a, b], [b, a], [-a, -b]].map(p => N(p[0] + c, p[1] + d));
    return { q: `Analitik düzlemde A${N(a, b)} noktası önce ${ad}, sonra ${Math.abs(c)} birim ${c > 0 ? 'sağa' : 'sola'} ve ${Math.abs(d)} birim ${d > 0 ? 'yukarıya' : 'aşağıya'} öteleniyor. Son durumda noktanın koordinatları aşağıdakilerden hangisidir?`, ...soz(r, N(x + c, y + d), [N(x, y)].concat(r.s(w))),
      e: `Önce ${kural} kuralı uygulanır: ${N(x, y)}. Öteleme apsise ${pr(c)}, ordinata ${pr(d)} ekler: ${N(x + c, y + d)}.` };
  });
  g('disteget', Y, G, 'Çember ve Daire', r => {
    const [f, L, d] = dik(r), k = r.i(1, 8), b = k + f; if (k + b >= d) return null;
    return { q: `Yarıçapları ${b} cm ve ${k} cm olan iki çemberin merkezleri arasındaki uzaklık ${d} cm'dir. Bu çemberlerin ortak dış teğet parçasının uzunluğu kaç cm'dir?`, ...say(r, L, [d, d - f, b + k, L + k]),
      e: `Küçük çemberin merkezinden teğete paralel çizilirse hipotenüsü ${d}, bir dik kenarı ${b} − ${k} = ${f} olan dik üçgen oluşur: √(${d}² − ${f}²) = ${L} cm.` };
  });
  g('cemberkuvvet', Y, G, 'Çember ve Daire', r => {
    const a = r.i(2, 9), b = r.i(a + 2, 40), t = Math.sqrt(a * b); if (!Number.isInteger(t)) return null;
    return { q: `Bir çemberin dışındaki P noktasından çizilen teğet, çembere T noktasında değiyor. P'den geçen bir kesen çemberi önce A, sonra B noktasında kesiyor. |PA| = ${a} cm ve |PT| = ${t} cm olduğuna göre |AB| kaç cm'dir?`, ...say(r, b - a, [b, t - a, t, b + a]),
      e: `Kuvvet bağıntısı: |PT|² = |PA| · |PB|, ${t * t} = ${a} · |PB|, |PB| = ${b} cm. |AB| = ${b} − ${a} = ${b - a} cm.` };
  });
  g('koniyanal', Y, G, 'Katı Cisimler', r => {
    const [R, h, l] = dik(r), tum = r.n() < .5, v = tum ? R * (R + l) : R * l;
    return { q: `Taban yarıçapı ${R} cm ve yüksekliği ${h} cm olan dik koninin ${tum ? 'bütün yüzeyinin' : 'yanal yüzünün'} alanı kaç cm²'dir?`, ...say(r, v, [R * h, tum ? R * l : R * (R + l), tum ? R * (R + h) : 2 * R * l, R * R], { f: x => nf(x) + 'π', ok: Number.isInteger }),
      e: `Ana doğru √(${R}² + ${h}²) = ${l} cm. Yanal alan π · ${R} · ${l} = ${R * l}π cm²${tum ? `. Taban ${R * R}π cm² eklenir: ${v}π cm²` : ''}.` };
  });

  /* ═════════ Fizik ═════════ */
  g('ozkutle', T, F, 'Madde ve Özellikleri', r => {
    const d = r.p([.8, 1.2, 1.5, 2.5, 2.7, 4.5, 7.8]), V = 10 * r.i(2, 12), m = +(d * V).toFixed(3);
    return { q: `Kütlesi ${nf(m)} g, hacmi ${V} cm³ olan bir cismin özkütlesi kaç g/cm³'tür?`, ...say(r, d, [+(V / m).toFixed(2), 10 * d, d / 10, +(d + .5).toFixed(2), +(2 * d).toFixed(2)], { dec: 1, step: d / 5 }),
      e: `Özkütle, kütlenin hacme oranıdır: ${nf(m)} : ${V} = ${nf(d)} g/cm³.` };
  });
  g('karisimd', T, F, 'Madde ve Özellikleri', r => {
    const es = r.n() < .5; let a, b, v; if (es){ a = r.i(1, 5); b = a + 2 * r.i(1, 3); v = (a + b) / 2; } else [a, b, v] = r.p([[2, 6, 3], [3, 6, 4], [4, 12, 6], [1, 1, 1]]); if (a === b) return null;
    const h = es ? 2 * a * b / (a + b) : (a + b) / 2;
    return { q: `Özkütleleri ${a} g/cm³ ve ${b} g/cm³ olan, birbirine karışabilen iki sıvıdan eşit ${es ? 'hacimde' : 'kütlede'} alınarak türdeş bir karışım yapılıyor. Karışımın özkütlesi kaç g/cm³'tür? (Hacimler toplanabilir.)`, ...say(r, v, [h, a + b, b - a, a, b], { dec: 1, step: .5, ok: x => Math.abs(x * 10 - Math.round(x * 10)) < 1e-9 }),
      e: es ? `Eşit hacimde karıştırmada özkütlelerin ortalaması alınır: (${a} + ${b}) : 2 = ${v}.` : `Kütleler m olsun: toplam kütle 2m, toplam hacim m/${a} + m/${b}. Oran 2 · ${a} · ${b} : (${a} + ${b}) = ${v}.` };
  });
  g('hiz', T, F, 'Hareket ve Kuvvet', r => {
    const u = 5 * r.i(1, 6), v = 3.6 * u, t = r.i(4, 25);
    return { q: `Saatte ${nf(v)} km sabit hızla giden bir araç ${t} saniyede kaç metre yol alır?`, ...say(r, u * t, [v * t, u * t * 2, u * 10, u * t / 2]),
      e: `${nf(v)} km/sa hız 3,6 ile bölünerek m/s yapılır: ${u} m/s. Yol = ${u} · ${t} = ${u * t} m.` };
  });
  g('ivme', T, F, 'Hareket ve Kuvvet', r => {
    const m = r.i(2, 10), a = r.i(1, 7), f = r.i(1, 9) * 2, P = m * a + f;
    return { q: `Yatay düzlemde duran ${m} kg kütleli cisme yatay ${P} N kuvvet uygulanıyor. Cisme etki eden sürtünme kuvveti ${f} N olduğuna göre cismin ivmesi kaç m/s²'dir?`, ...say(r, a, [P / m, (P + f) / m, f / m, m * a], { step: 1 }),
      e: `Net kuvvet ${P} − ${f} = ${P - f} N. a = F : m = ${P - f} : ${m} = ${a} m/s².` };
  });
  g('guc', T, F, 'İş, Güç ve Enerji', r => {
    const m = r.i(2, 40), h = r.i(2, 15), t = r.i(2, 12), v = 10 * m * h / t; if (!Number.isInteger(v)) return null;
    return { q: `${m} kg kütleli bir yük, sabit hızla ${h} metre yukarıya ${t} saniyede çıkarılıyor. Yükü kaldırmak için harcanan ortalama güç kaç watttır? (g = 10 m/s²)`, ...say(r, v, [10 * m * h, m * h / t, 10 * m / t, 10 * m * t]),
      e: `Yapılan iş mgh = ${m} · 10 · ${h} = ${nf(10 * m * h)} J. Güç = iş : süre = ${nf(10 * m * h)} : ${t} = ${nf(v)} W.` };
  });
  g('kinetik', T, F, 'İş, Güç ve Enerji', r => {
    const m = r.i(1, 12), v = r.i(2, 12), E = m * v * v / 2; if (!Number.isInteger(E) || m === 2) return null;
    return { q: `${m} kg kütleli bir cisim ${v} m/s hızla hareket ediyor. Cismin kinetik enerjisi kaç jouledür?`, ...say(r, E, [m * v * v, m * v, m * v / 2, m * m * v / 2]),
      e: `E = ½ · m · v² = ½ · ${m} · ${v * v} = ${E} J. Hızın karesi alınmalı.` };
  });
  g('dusme', T, F, 'İş, Güç ve Enerji', r => {
    const t = r.i(1, 6), h = 5 * t * t;
    if (r.n() < .5) return { q: `Sürtünmelerin önemsiz olduğu ortamda yerden düşey yukarı ${10 * t} m/s hızla atılan bir cisim en çok kaç metre yükselir? (g = 10 m/s²)`, ...say(r, h, [2 * h, 10 * t, 5 * t, 10 * t * t / 4], { step: 5 }),
      e: `Kinetik enerjinin tamamı potansiyel enerjiye dönüşür: ½mv² = mgh, h = ${nf(100 * t * t)} : 20 = ${h} m. Kütle önemli değildir.` };
    return { q: `Sürtünmelerin önemsiz olduğu ortamda ${h} m yükseklikten serbest bırakılan bir cisim yere kaç m/s hızla çarpar? (g = 10 m/s²)`, ...say(r, 10 * t, [h, 5 * t, 20 * t, 10 * h], { step: 5 }),
      e: `Potansiyel enerji kinetik enerjiye dönüşür: mgh = ½mv², v² = 2 · 10 · ${h} = ${nf(20 * h)}, v = ${10 * t} m/s. Kütle önemli değildir.` };
  });
  g('isi', T, F, 'Isı ve Sıcaklık', r => {
    const m = 50 * r.i(1, 10), a = 5 * r.i(1, 8), b = a + 5 * r.i(2, 10);
    return { q: `Sıcaklığı ${a} °C olan ${m} g su, sıcaklığı ${b} °C oluncaya kadar ısıtılıyor. Suyun aldığı ısı kaç kaloridir? (Suyun öz ısısı 1 cal/g°C)`, ...say(r, m * (b - a), [m * b, m * a, m * (a + b), m]),
      e: `Q = m · c · Δt = ${m} · 1 · (${b} − ${a}) = ${nf(m * (b - a))} cal. Son sıcaklık değil, sıcaklık farkı kullanılır.` };
  });
  g('isidenge', T, F, 'Isı ve Sıcaklık', r => {
    const a = 50 * r.i(1, 6), b = 50 * r.i(1, 6), x = 10 * r.i(1, 4), y = 10 * r.i(5, 9), v = (a * x + b * y) / (a + b); if (a === b || !Number.isInteger(v)) return null;
    return { q: `${x} °C sıcaklığındaki ${a} g su ile ${y} °C sıcaklığındaki ${b} g su, ısı kaybı olmadan karıştırılıyor. Karışımın son sıcaklığı kaç °C olur?`, ...say(r, v, [(x + y) / 2, y - x, (a * y + b * x) / (a + b), v + 5], { min: x, max: y, step: 5 }),
      e: `Alınan ısı verilen ısıya eşittir: ${a} · (t − ${x}) = ${b} · (${y} − t). Buradan t = ${v} °C.` };
  });
  g('katibasinc', T, F, 'Basınç', r => {
    const A = r.p([50, 100, 200, 250, 400, 500]), k = r.i(1, 9), G0 = A * k / (A >= 200 ? 10 : 1), v = G0 / A * 1e4;
    return { q: `Ağırlığı ${nf(G0)} N olan bir cisim, yatay zemine ${A} cm² yüzeyle oturuyor. Cismin zemine yaptığı basınç kaç pascaldır?`, ...say(r, v, [v / 1e4, v / 100, v / 10, v * 10, G0 * A], { dec: 1 }),
      e: `${A} cm² = ${nf(A / 1e4, 4)} m². P = F : A = ${nf(G0)} : ${nf(A / 1e4, 4)} = ${nf(v)} Pa. Alan metrekareye çevrilmeli.` };
  });
  g('sivibasinc', T, F, 'Basınç', r => {
    const d = r.p([800, 900, 1000, 1200]), h = r.p([.5, 1.5, 2, 2.5, 3, 4, 5]), v = d * h * 10;
    return { q: `Özkütlesi ${nf(d)} kg/m³ olan durgun bir sıvının yüzeyinden ${nf(h)} m derinlikteki sıvı basıncı kaç pascaldır? (g = 10 m/s²)`, ...say(r, v, [d * h, v / 2, 2 * v, d * 10]),
      e: `P = h · d · g = ${nf(h)} · ${nf(d)} · 10 = ${nf(v)} Pa. Kabın biçimi ve sıvının miktarı sonucu değiştirmez.` };
  });
  g('yuzme', T, F, 'Kaldırma Kuvveti', r => {
    const [a, b] = r.p([[.6, 1], [.8, 1], [.6, 1.2], [.9, 1.2], [.3, 1.2], [.2, .8], [.6, .8], [.9, 1], [.7, 1], [.72, .8], [.96, 1.2], [.35, 1.4]]), v = Math.round(a / b * 100);
    return { q: `Özkütlesi ${nf(a)} g/cm³ olan bir cisim, özkütlesi ${nf(b)} g/cm³ olan sıvıda yüzerek dengede kalıyor. Cismin hacminin yüzde kaçı sıvının içindedir?`, ...say(r, v, [100 - v, Math.round(a * 100), Math.round(b * 100) - v, Math.round((b - a) * 100)], { max: 99, step: 5 }),
      e: `Yüzen cisimde ağırlık kaldırma kuvvetine eşittir; batan kısmın oranı özkütlelerin oranıdır: ${nf(a)} : ${nf(b)} = ${nf(v / 100)}, yani %${v}.` };
  });
  g('sudaagirlik', T, F, 'Kaldırma Kuvveti', r => {
    const k = r.i(1, 8), G1 = k + r.i(3, 14), V = 100 * k;
    return { q: `Bir cismin ağırlığı havada ${G1} N, tamamı suya batırıldığında ${G1 - k} N ölçülüyor. Cismin hacmi kaç cm³'tür? (Suyun özkütlesi 1000 kg/m³, g = 10 m/s²)`, ...say(r, V, [100 * (G1 - k), 100 * G1, 10 * k, 1000 * k], { step: 100 }),
      e: `Kaldırma kuvveti ${G1} − ${G1 - k} = ${k} N. V · 1000 · 10 = ${k} olduğundan V = ${nf(k / 1e4, 4)} m³ = ${V} cm³.` };
  });
  g('devre', T, F, 'Elektrik Akımı ve Devreler', r => {
    const [a, b] = r.p([[2, 4], [3, 6], [4, 12], [6, 12], [2, 3], [4, 6], [10, 15], [5, 20], [1, 3]]), ser = r.n() < .5, es = ser ? a + b : a * b / (a + b), ot = ser ? a * b / (a + b) : a + b, I = r.i(1, 6), V = es * I; if (!Number.isInteger(+V.toFixed(9))) return null;
    const U = Math.round(V), x = U / ot;
    return { q: `${a} Ω ve ${b} Ω büyüklüğündeki iki direnç ${ser ? 'seri' : 'paralel'} bağlanıp uçlarına ${U} V gerilim uygulanıyor. Üretecin iç direnci önemsiz olduğuna göre ana koldan geçen akım kaç amperdir?`, ...say(r, I, [x, U / a, U / b, I + 1], { step: 1 }),
      e: `Eşdeğer direnç ${ser ? `${a} + ${b} = ${es}` : `${a} · ${b} : (${a} + ${b}) = ${nf(es)}`} Ω. I = V : R = ${U} : ${nf(es)} = ${I} A.` };
  });
  g('kwh', T, F, 'Elektrik Akımı ve Devreler', r => {
    const P = 100 * r.p([5, 8, 10, 12, 15, 20, 25]), h = r.i(1, 6), d = r.p([5, 10, 20, 30]), v = P * h * d / 1000; if (!Number.isInteger(v)) return null;
    return { q: `Gücü ${nf(P)} W olan bir elektrikli ısıtıcı günde ${h} saat çalıştırılıyor. Isıtıcı ${d} günde kaç kWh enerji harcar?`, ...say(r, v, [P * h / 1000, P * d / 1000, 10 * v, v / 10, 2 * v]),
      e: `Güç ${nf(P / 1000)} kW. Enerji = güç · süre = ${nf(P / 1000)} · ${h} · ${d} = ${v} kWh.` };
  });
  g('coulomb', T, F, 'Elektrostatik', r => {
    const n = r.p([2, 3, 4]), a = r.i(1, 6), v = a / (n * n), f = x => { const s = kf(x); return s === '1' ? 'F' : s.includes('/') ? s.replace(/^1\//, 'F/').replace(/^(\d+)\/(\d+)$/, '$1F/$2') : s + 'F'; };
    return { q: `İki noktasal yük birbirini F büyüklüğünde kuvvetle itiyor. ${a > 1 ? `Yüklerden biri ${a} katına, ` : 'Yükler değişmeden '}aralarındaki uzaklık ${n} katına çıkarılırsa kuvvetin büyüklüğü ne olur?`, ...say(r, v, [a / n, a * n, a * n * n, 1 / (n * n), a], { f, step: 1 / (n * n) }),
      e: `Kuvvet yüklerin çarpımıyla doğru, uzaklığın karesiyle ters orantılıdır: ${a} / ${n}² = ${kf(v)} katına ${v < 1 ? 'iner' : 'çıkar'}.` };
  });
  g('dalga', T, F, 'Dalgalar', r => {
    const f = r.i(2, 10), l = r.i(2, 15), v = f * l; if (v > 60) return null; // dalga leğenindeki hızlar bu aralıktadır
    return r.n() < .5 ? { q: `Frekansı ${f} Hz, dalga boyu ${l} cm olan su dalgalarının yayılma hızı kaç cm/s'dir?`, ...say(r, v, [f + l, l / f, f / l, v / 2, 2 * v]), e: `v = λ · f = ${l} · ${f} = ${v} cm/s.` }
      : { q: `Yayılma hızı ${v} cm/s olan su dalgalarının frekansı ${f} Hz olduğuna göre dalga boyu kaç cm'dir?`, ...say(r, l, [v * f, f, 2 * l, l / 2]), e: `λ = v : f = ${v} : ${f} = ${l} cm.` };
  });
  g('duzayna', T, F, 'Optik', r => {
    const d = r.i(3, 12), x = r.i(1, d - 2), v = 2 * (d - x);
    return { q: `Düzlem aynanın ${d} m önünde duran bir kişi aynaya doğru ${x} m yürüyor. Bu durumda kişi ile görüntüsü arasındaki uzaklık kaç metre olur?`, ...say(r, v, [d - x, 2 * d - x, 2 * d, d + x]),
      e: `Kişi aynaya ${d - x} m uzakta. Görüntü aynanın arkasında aynı uzaklıktadır: 2 · ${d - x} = ${v} m.` };
  });
  g('ivmeyol', Y, F, 'Sabit İvmeli Hareket', r => {
    const u = r.i(0, 12), a = r.i(1, 6), t = r.i(2, 8), v = u * t + a * t * t / 2; if (!Number.isInteger(v)) return null;
    return { q: `${u ? `${u} m/s hızla giden` : 'Duran'} bir araç, sabit ${a} m/s² ivmeyle ${t} saniye hızlanıyor. Araç bu sürede kaç metre yol alır?`, ...say(r, v, [u * t + a * t * t, (u + a * t) * t, u * t, u * t + a * t]),
      e: `x = v₀t + ½at² = ${u * t} + ${nf(a * t * t / 2)} = ${v} m.` };
  });
  g('fren', Y, F, 'Sabit İvmeli Hareket', r => {
    const a = r.i(2, 8), t = r.i(2, 8), u = a * t, v = u * u / (2 * a); if (!Number.isInteger(v)) return null;
    return { q: `${u} m/s hızla giden bir araç, sabit ${a} m/s² büyüklüğünde ivmeyle yavaşlayarak duruyor. Araç, yavaşlamaya başladığı andan duruncaya kadar kaç metre yol alır?`, ...say(r, v, [2 * v, t, u, u * a]),
      e: `Durma süresi ${u} : ${a} = ${t} s, ortalama hız ${nf(u / 2)} m/s. Yol ${nf(u / 2)} · ${t} = ${v} m.` };
  });
  g('yatayatis', Y, F, 'Atışlar', r => {
    const t = r.i(1, 5), h = 5 * t * t, u = 5 * r.i(1, 8), v = u * t;
    return { q: `Hava direncinin önemsiz olduğu ortamda, yerden ${h} m yükseklikten yatay ${u} m/s hızla atılan bir cisim yatayda kaç metre ileride yere düşer? (g = 10 m/s²)`, ...say(r, v, [u * h, 2 * v, u, u + h]),
      e: `Düşme süresi yalnız yüksekliğe bağlıdır: ${h} = 5t², t = ${t} s. Yatay hız değişmez: ${u} · ${t} = ${v} m.` };
  });
  g('kenetlenme', Y, F, 'İtme ve Momentum', r => {
    const m = r.i(1, 8), n = r.i(1, 8), a = r.i(2, 14), b = r.i(1, 10), kar = r.n() < .6, v = (m * a + (kar ? -1 : 1) * n * b) / (m + n); if (v < 1 || !Number.isInteger(v) || (!kar && a <= b)) return null;
    return { q: `Sürtünmesiz yatay düzlemde ${a} m/s hızla giden ${m} kg kütleli cisim, ${kar ? `kendisine doğru ${b} m/s hızla gelen` : `önünde aynı yönde ${b} m/s hızla giden`} ${n} kg kütleli cisme çarpıp kenetleniyor. Ortak hızın büyüklüğü kaç m/s olur?`, ...say(r, v, [(m * a + (kar ? 1 : -1) * n * b) / (m + n), (a + b) / 2, Math.abs(a - b), a]),
      e: `Momentum korunur: ${m} · ${a} ${kar ? '−' : '+'} ${n} · ${b} = (${m} + ${n}) · v, v = ${v} m/s.${kar ? ' Karşı yönlü hız eksi alınır.' : ''}` };
  });
  g('tork', Y, F, 'Tork ve Denge', r => {
    const P = 5 * r.i(2, 20), a = r.i(1, 8), b = r.i(1, 8), v = P * a / b; if (a === b || !Number.isInteger(v)) return null;
    return { q: `Ağırlığı önemsiz yatay bir çubuk bir desteğin üzerinde duruyor. Desteğin ${a} m soluna ${P} N ağırlığında bir yük asılıyor. Çubuğun yatay dengede kalması için desteğin ${b} m sağına kaç N ağırlığında yük asılmalıdır?`, ...say(r, v, [P * b / a, P, P * a, P + a - b]),
      e: `Desteğe göre torklar eşit olmalı: ${P} · ${a} = x · ${b}, x = ${v} N.` };
  });
  g('merkezcil', Y, F, 'Düzgün Çembersel Hareket', r => {
    const m = r.i(1, 8), v = r.i(2, 12), R = r.i(1, 12), f = m * v * v / R; if (!Number.isInteger(f) || R === 1) return null;
    return { q: `${m} kg kütleli bir cisim, ${R} m yarıçaplı çembersel yörüngede ${v} m/s sabit süratle dolanıyor. Cisme etki eden merkezcil kuvvetin büyüklüğü kaç newtondur?`, ...say(r, f, [m * v / R, m * v * v, m * v * R, f / 2]),
      e: `F = m · v² : r = ${m} · ${v * v} : ${R} = ${f} N.` };
  });
  g('trafo', Y, F, 'Transformatörler', r => {
    const k = r.p([2, 3, 4, 5, 10]), n = 50 * r.i(1, 8), yuk = r.n() < .5, a = yuk ? n : n * k, b = yuk ? n * k : n, V = yuk ? 5 * r.i(2, 24) : k * 5 * r.i(2, 24), v = yuk ? V * k : V / k;
    return { q: `Birincil sargısı ${nf(a)}, ikincil sargısı ${nf(b)} sarımlı ideal bir transformatörün birincil uçlarına ${V} V değerinde alternatif gerilim uygulanıyor. İkincil uçlardaki gerilim kaç volttur?`, ...say(r, v, [yuk ? V / k : V * k, V, v * 2, v / 2]),
      e: `Gerilimler sarım sayılarıyla doğru orantılıdır: ${V}/x = ${nf(a)}/${nf(b)}, x = ${v} V.` };
  });
  g('fotoelektrik', Y, F, 'Kuantum ve Fotoelektrik Olay', r => {
    const w = r.i(18, 45) / 10, k = r.i(5, 38) / 10, E = +(w + k).toFixed(1); if (Math.abs(w - k) < .05) return null;
    return { q: `Eşik (bağlanma) enerjisi ${nf(w)} eV olan bir metale, enerjisi ${nf(E)} eV olan fotonlar düşürülüyor. Metalden kopan elektronların en büyük kinetik enerjisi kaç eV'tur?`, ...say(r, k, [w, E, +(E + w).toFixed(1), +(k / 2).toFixed(1), +(k + .5).toFixed(1)], { dec: 1, step: .5 }),
      e: `Fotonun enerjisinin bir kısmı elektronu koparmaya gider, kalanı kinetik enerji olur: ${nf(E)} − ${nf(w)} = ${nf(k)} eV.` };
  });

  /* ---------- AYT fiziğin kalan konuları ---------- */
  g('vektor', Y, F, 'Vektörler', r => {
    const [x, y, v] = dik(r), z = r.i(2, 12), [k, t, d] = r.p([['kuzeye', 'güneye', 'doğuya'], ['doğuya', 'batıya', 'kuzeye'], ['güneye', 'kuzeye', 'batıya'], ['batıya', 'doğuya', 'güneye']]);
    return { q: `Bir cisme ${k} doğru ${x + z} N, ${t} doğru ${z} N ve ${d} doğru ${y} N büyüklüğünde üç kuvvet aynı anda uygulanıyor. Bileşke kuvvetin büyüklüğü kaç newtondur?`, ...say(r, v, [x + y, x + 2 * z + y, x + z + y, Math.abs(x - y)]),
      e: `Zıt yönlü kuvvetler çıkarılır: ${x + z} − ${z} = ${x} N. Kalan ${x} N ile ${y} N birbirine diktir: √(${x}² + ${y}²) = ${v} N.` };
  });
  g('irmak', Y, F, 'Bağıl Hareket', r => {
    const t = 10 * r.i(2, 10), vk = r.i(2, 8), va = r.i(1, 6), d = vk * t, v = va * t; if (va === vk) return null;
    return { q: `Genişliği ${d} m olan bir ırmakta akıntının hızı her yerde ${va} m/s'dir. Suya göre ${vk} m/s hızla giden bir kayık, karşı kıyıya dik yönelerek yola çıkıyor. Kayık karşı kıyıya vardığında akıntı yönünde kaç metre sürüklenmiş olur?`, ...say(r, v, [d, (va + vk) * t, 2 * v, v / 2]),
      e: `Karşıya geçme süresini kayığın kıyıya dik hızı belirler: ${d} : ${vk} = ${t} s. Akıntı bu sürede kayığı ${va} · ${t} = ${v} m sürükler.` };
  });
  g('bagilhiz', Y, F, 'Bağıl Hareket', r => {
    const a = 5 * r.i(4, 24), b = 5 * r.i(4, 24), zit = r.n() < .5, v = zit ? a + b : Math.abs(a - b); if (a === b) return null;
    return { q: `Doğrusal bir yolda K aracı doğuya ${a} km/sa, L aracı ${zit ? 'batıya' : 'doğuya'} ${b} km/sa hızla gidiyor. K aracındaki bir gözlemci L aracının hızını kaç km/sa büyüklüğünde ölçer?`, ...say(r, v, [zit ? Math.abs(a - b) : a + b, a, b, (a + b) / 2]),
      e: `Bağıl hız, gözlenenin hızından gözlemcinin hızı çıkarılarak bulunur. Araçlar ${zit ? 'zıt yönde gittiği için hızlar toplanır' : 'aynı yönde gittiği için hızlar farkı alınır'}: ${v} km/sa.` };
  });
  g('ipgerilme', Y, F, 'Newton\'un Hareket Yasaları', r => {
    const m = r.i(1, 8), n = r.i(1, 8), a = r.i(2, 6), P = (m + n) * a; if (m === n) return null;
    return { q: `Sürtünmesiz yatay düzlemde duran ${m} kg ve ${n} kg kütleli iki cisim, kütlesi önemsiz bir iple birbirine bağlıdır. ${m} kg kütleli cisim yatay ${P} N büyüklüğünde kuvvetle çekildiğinde ipteki gerilme kuvveti kaç newton olur?`, ...say(r, n * a, [m * a, P, P / 2, P - n]),
      e: `Sistemin ivmesi ${P} : (${m} + ${n}) = ${a} m/s². İp yalnız arkadaki ${n} kg'lık cismi çeker: ${n} · ${a} = ${n * a} N.` };
  });
  g('surtunme', Y, F, 'Newton\'un Hareket Yasaları', r => {
    const m = r.i(2, 12), k = r.i(1, 5) / 10, a = r.i(1, 6), fs = Math.round(k * m * 10), P = m * a + fs;
    return { q: `Yatay düzlemde duran ${m} kg kütleli bir cisme yatay ${P} N büyüklüğünde kuvvet uygulanıyor. Cisimle düzlem arasındaki sürtünme katsayısı ${nf(k)} olduğuna göre cismin ivmesi kaç m/s² olur? (g = 10 m/s²)`, ...say(r, a, [P / m, (P + fs) / m, fs / m, a + 1, a + 2]),
      e: `Sürtünme kuvveti ${nf(k)} · ${m} · 10 = ${fs} N. Net kuvvet ${P} − ${fs} = ${P - fs} N, ivme ${P - fs} : ${m} = ${a} m/s².` };
  });
  g('yayenerji', Y, F, 'İş, Enerji ve Korunum', r => {
    const s = r.p([5, 10, 20]), x = 10 * r.i(1, 8), m = r.i(1, 6), k = m * s * s, v = Math.round(x * s) / 100; if (!Number.isInteger(v)) return null;
    return { q: `Yay sabiti ${nf(k)} N/m olan bir yay ${x} cm sıkıştırılıp önüne ${m} kg kütleli bir cisim konuyor ve yay serbest bırakılıyor. Sürtünmeler önemsiz olduğuna göre cisim yaydan ayrıldığında hızı kaç m/s olur?`, ...say(r, v, [v * v, 2 * v, v / 2, s, v + 1]),
      e: `Yaydaki enerji kinetik enerjiye dönüşür: ½ · ${nf(k)} · (${nf(x / 100)})² = ½ · ${m} · v². Buradan v² = ${v * v}, v = ${v} m/s.` };
  });
  g('kutlemerkezi', Y, F, 'Kütle Merkezi', r => {
    const a = r.i(1, 9), b = r.i(1, 9), L = 5 * r.i(4, 30), v = b * L / (a + b); if (a === b || !Number.isInteger(v)) return null;
    return { q: `Kütlesi önemsiz ${L} cm uzunluğundaki bir çubuğun bir ucuna ${a} kg, öbür ucuna ${b} kg kütleli noktasal cisimler yapıştırılıyor. Sistemin kütle merkezi, ${a} kg kütleli cisimden kaç cm uzaktadır?`, ...say(r, v, [L - v, L / 2, L / (a + b), v / 2]),
      e: `Kütle merkezine olan uzaklıklar kütlelerle ters orantılıdır: ${a} · x = ${b} · (${L} − x), x = ${b * L} : ${a + b} = ${v} cm.` };
  });
  g('basitmakine', Y, F, 'Basit Makineler', r => {
    const k = r.i(2, 6), v = 5 * r.i(2, 16), P = k * v;
    if (r.n() < .5){ const h = r.i(1, 5), L = h * k;
      return { q: `Ağırlığı ${P} N olan bir cisim, uzunluğu ${L} m ve yüksekliği ${h} m olan sürtünmesiz eğik düzlemde sabit hızla yukarı çıkarılıyor. Cisme eğik düzleme paralel uygulanan kuvvet kaç newtondur?`, ...say(r, v, [P, P * k, P - v, v / 2]),
        e: `İş ilkesinden F · ${L} = ${P} · ${h}, F = ${v} N. Yoldan kaybedilir, kuvvetten kazanılır.` }; }
    const b = r.i(2, 12), R = b * k;
    return { q: `Silindirinin yarıçapı ${b} cm, kolunun uzunluğu ${R} cm olan bir çıkrıkla ${P} N ağırlığındaki yük dengeleniyor. Sürtünme önemsiz olduğuna göre kola dik uygulanan kuvvet kaç newtondur?`, ...say(r, v, [P, P * k, P - v, v / 2]),
      e: `Torklar eşittir: F · ${R} = ${P} · ${b}, F = ${v} N.` };
  });
  g('levha', Y, F, 'Elektrik Alan ve Potansiyel', r => {
    const d = r.p([1, 2, 4, 5, 10, 20]), V = 2 * r.i(3, 60), v = 100 * V / d; if (!Number.isInteger(v)) return null;
    return { q: `Aralarında ${d} cm uzaklık bulunan paralel iki iletken levha arasına ${V} V gerilim uygulanıyor. Levhalar arasındaki düzgün elektrik alanın büyüklüğü kaç V/m'dir?`, ...say(r, v, [V / d, V * d, v / 10, 2 * v, v / 2]),
      e: `Uzaklık metreye çevrilir: ${d} cm = ${nf(d / 100)} m. E = V : d = ${V} : ${nf(d / 100)} = ${nf(v)} V/m.` };
  });
  g('sigac', Y, F, 'Sığaçlar', r => {
    const [a, b, s] = r.p([[3, 6, 2], [6, 3, 2], [4, 12, 3], [6, 12, 4], [12, 6, 4], [5, 20, 4], [10, 15, 6], [8, 24, 6], [9, 18, 6], [12, 24, 8], [20, 30, 12]]), V = r.i(2, 24), seri = r.n() < .5, C = seri ? s : a + b;
    return { q: `Sığaları ${a} µF ve ${b} µF olan iki sığaç birbirine ${seri ? 'seri' : 'paralel'} bağlanıp uçlarına ${V} V gerilim uygulanıyor. Eşdeğer sığacın yükü kaç mikrokulondur?`, ...say(r, C * V, [(seri ? a + b : s) * V, a * V, b * V, C + V]),
      e: seri ? `Seri bağlamada eşdeğer sığa (${a} · ${b}) : (${a} + ${b}) = ${s} µF. q = C · V = ${s} · ${V} = ${s * V} µC.` : `Paralel bağlamada sığalar toplanır: ${a} + ${b} = ${a + b} µF. q = C · V = ${a + b} · ${V} = ${(a + b) * V} µC.` };
  });
  g('telkuvvet', Y, F, 'Manyetik Alan ve Kuvvet', r => {
    const b = r.i(1, 9), I = r.i(2, 12), L = r.i(2, 9), v = b * I * L / 100;
    return { q: `Büyüklüğü ${nf(b / 10)} T olan düzgün manyetik alana dik duran ${10 * L} cm uzunluğundaki bir telden ${I} A akım geçiyor. Tele etki eden manyetik kuvvetin büyüklüğü kaç newtondur?`, ...say(r, v, [v * 100, v * 10, v / 2, v * 2, b * I / 10], { dec: 1 }),
      e: `F = B · i · L = ${nf(b / 10)} · ${I} · ${nf(L / 10)} = ${nf(v)} N. Uzunluk metreye çevrilir.` };
  });
  g('induksiyon', Y, F, 'İndüksiyon ve Alternatif Akım', r => {
    const N = 50 * r.i(1, 10), a = r.i(1, 14), b = r.i(1, 14), t = r.p([1, 2, 4, 5]), d = Math.abs(a - b), v = N * d / (10 * t); if (a === b || !Number.isInteger(v)) return null;
    return { q: `${N} sarımlı bir bobinden geçen manyetik akı, ${nf(t / 10)} saniyede ${nf(a / 100)} Wb değerinden ${nf(b / 100)} Wb değerine düzgün olarak ${b > a ? 'çıkarılıyor' : 'indiriliyor'}. Bobinde oluşan indüksiyon elektromotor kuvvetinin büyüklüğü kaç volttur?`, ...say(r, v, [N * (a + b) / (10 * t), N * b / (10 * t), 10 * v, v / 2]),
      e: `Akı değişimi ${nf(d / 100)} Wb. ε = N · ΔΦ : Δt = ${N} · ${nf(d / 100)} : ${nf(t / 10)} = ${nf(v)} V.` };
  });
  g('sarkac', Y, F, 'Basit Harmonik Hareket', r => {
    if (r.n() < .6){ const m = r.i(1, 8), s = r.p([1, 2, 3, 4, 5, 6]), v = 6 / s;
      return { q: `Yay sabiti ${nf(m * s * s)} N/m olan bir yayın ucuna bağlanan ${m} kg kütleli cisim, sürtünmesiz yatay düzlemde basit harmonik hareket yapıyor. Hareketin periyodu kaç saniyedir? (π = 3)`, ...say(r, v, [3 / s, 6 * s, s, 12 / s, v + 1], { dec: 1, step: .5 }),
        e: `T = 2π√(m/k) = 2 · 3 · √(${m}/${nf(m * s * s)}) = 6 · ${kes(1, s)} = ${nf(v)} s.` }; }
    const T = r.i(1, 8), n = r.p([2, 3, 4]);
    return { q: `Küçük açılı salınım yapan bir basit sarkacın periyodu ${T} saniyedir. Sarkacın ip uzunluğu ${n * n} katına çıkarılırsa periyodu kaç saniye olur?`, ...say(r, T * n, [T * n * n, T, T + n, 2 * T * n]),
      e: `T = 2π√(L/g) olduğundan periyot, ip uzunluğunun kareköküyle orantılıdır: √${n * n} = ${n} katına çıkar, ${T} · ${n} = ${T * n} s.` };
  });
  g('ciftyarik', Y, F, 'Dalga Mekaniği', r => {
    const l = r.i(4, 7), L = r.p([1, 1.5, 2, 3]), d = r.p([2, 3, 4, 5, 6, 10]), v = Math.round(l * L / d * 1000) / 1000; if (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) return null;
    return { q: `Çift yarıkla yapılan girişim deneyinde dalga boyu ${l * 100} nm olan ışık kullanılıyor. Yarıklar arası uzaklık ${nf(d / 10)} mm, yarık düzleminin ekrana uzaklığı ${nf(L)} m olduğuna göre saçak aralığı kaç mm'dir?`, ...say(r, v, [2 * v, v / 2, 10 * v, v / 10], { dec: 1 }),
      e: `Δx = λ · L : d = ${l * 100} · 10⁻⁹ · ${nf(L)} : (${nf(d / 10)} · 10⁻³) = ${nf(v)} · 10⁻³ m = ${nf(v)} mm.` };
  });
  g('gorelilik', Y, F, 'Özel Görelilik', r => {
    const alti = r.n() < .5, h = alti ? '0,6' : '0,8', p = alti ? 4 : 3;
    if (r.n() < .5){ const L = 10 * r.i(3, 30), v = L * 2 * p / 10;
      return { q: `Durgun boyu ${L} m olan bir uzay gemisi, Dünya'daki gözlemciye göre kendi boyu doğrultusunda ${h}c hızla uzaklaşıyor. Bu gözlemciye göre geminin boyu kaç metredir? (c: ışık hızı)`, ...say(r, v, [L, L * 10 / (2 * p), L * (alti ? 6 : 8) / 10, L * (alti ? 4 : 2) / 10], { ok: Number.isInteger }),
        e: `Hareket doğrultusundaki boy kısalmış ölçülür: L = L₀ · √(1 − ${h}²) = ${L} · ${nf(2 * p / 10)} = ${nf(v)} m.` }; }
    const t = p * r.i(1, 12), v = t * 5 / p;
    return { q: `Dünya'ya göre sabit ${h}c hızla giden bir uzay gemisindeki saate göre yolculuk ${t} yıl sürüyor. Dünya'daki saate göre bu yolculuk kaç yıl sürer? (c: ışık hızı)`, ...say(r, alti ? t * 5 / 4 : t * 5 / 3, [t, alti ? t * 4 / 5 : t * 3 / 5, 2 * t, v + 1, v + 2]),
      e: `Hareketli saat yavaş işler: t = t₀ : √(1 − ${h}²) = ${t} : ${nf(2 * p / 10)} = ${nf(v)} yıl.` };
  });

  /* ═════════ Kimya ═════════ */
  /* gerçek iyonlar: [atom numarası, kütle numarası, yük] */
  const IYON = [[3, 7, 1], [4, 9, 2], [7, 14, -3], [8, 16, -2], [8, 18, -2], [9, 19, -1], [11, 23, 1], [12, 24, 2], [12, 26, 2], [13, 27, 3], [15, 31, -3], [16, 32, -2], [16, 34, -2], [17, 35, -1], [17, 37, -1], [19, 39, 1], [19, 41, 1], [20, 40, 2], [20, 44, 2], [21, 45, 3], [24, 52, 3], [25, 55, 2], [26, 56, 2], [26, 56, 3], [27, 59, 2], [28, 58, 2], [29, 63, 2], [29, 65, 1], [30, 64, 2], [31, 69, 3], [33, 75, -3], [34, 80, -2], [35, 79, -1], [35, 81, -1], [37, 85, 1], [38, 88, 2], [47, 107, 1], [53, 127, -1], [55, 133, 1], [56, 138, 2]];
  g('iyon', T, K, 'Atom ve Periyodik Sistem', r => {
    const [p, A, q] = r.p(IYON), n = A - p, v = p - q, s = us(Math.abs(q) === 1 ? '' : Math.abs(q)) + (q > 0 ? '⁺' : '⁻');
    return { q: `Kütle numarası ${A}, nötron sayısı ${n} olan bir X atomunun X${s} iyonunda kaç elektron vardır?`, ...say(r, v, [p, p + q, n, n - q]),
      e: `Proton sayısı ${A} − ${n} = ${p}. İyon ${Math.abs(q)} elektron ${q > 0 ? 'verdiği' : 'aldığı'} için ${p} ${q > 0 ? '−' : '+'} ${Math.abs(q)} = ${v} elektron vardır.` };
  });
  const KAB = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2]];
  g('periyot', T, K, 'Atom ve Periyodik Sistem', r => {
    const z = r.p([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]), d = []; let k = z; KAB.forEach(([a, n]) => { if (k > 0){ const m = Math.min(k, n); d.push(a + us(m)); k -= m; } });
    const p = +d[d.length - 1][0], v = z - [0, 0, 2, 10, 18][p], ad = (x, y) => `${x}. periyot ${y}A grubu`, w = [ad(p, v === 8 ? 7 : v + 1), ad(p - 1, v), ad(p + 1, v), ad(v > 1 ? v % 7 + 1 : 2, p), ad(p, v === 1 ? 3 : v - 1)];
    return { q: `Atom numarası ${z} olan element periyodik sistemin neresindedir?`, ...soz(r, ad(p, v), r.s(w)),
      e: `Elektron dizilimi ${d.join(' ')}. En dış katman ${p} olduğundan ${p}. periyotta, değerlik elektron sayısı ${v} olduğundan ${v}A grubundadır.` };
  });
  const BIL = [['CO₂', 44, 'O', 2, 1], ['H₂O', 18, 'H', 2, 0], ['CaCO₃', 100, 'O', 3, 0], ['NaOH', 40, 'H', 1, 0], ['CH₄', 16, 'H', 4, 1], ['NH₃', 17, 'H', 3, 1], ['C₆H₁₂O₆', 180, 'C', 6, 0], ['SO₃', 80, 'O', 3, 0], ['Fe₂O₃', 160, 'O', 3, 0], ['SO₂', 64, 'O', 2, 1], ['C₂H₆', 30, 'H', 6, 1], ['H₂SO₄', 98, 'O', 4, 0], ['N₂O₄', 92, 'O', 4, 0]];
  g('mol', T, K, 'Mol Kavramı', r => {
    const [f, m] = r.p(BIL), n = r.p([.1, .2, .25, .5, 1.5, 2, 2.5, 3, 4]), k = +(n * m).toFixed(3);
    return { q: `${nf(k)} gram ${f} kaç moldür? (${f}: ${m} g/mol)`, ...say(r, n, [n * 2, n / 2, n * 10, n / 10, +(m / k).toFixed(2)], { dec: 1, step: n < 1 ? .1 : .5 }),
      e: `Mol sayısı, kütlenin mol kütlesine oranıdır: ${nf(k)} : ${m} = ${nf(n)}.` };
  });
  g('nk', T, K, 'Mol Kavramı', r => {
    const [f, m] = r.p(BIL.filter(x => x[4])), n = r.p([.25, .5, 1.5, 2, 2.5, 3]), v = n * m, V = +(n * 22.4).toFixed(1);
    return { q: `Normal koşullarda (0 °C, 1 atm) ${nf(V)} L hacim kaplayan ${f} gazı kaç gramdır? (${f}: ${m} g/mol, 1 mol gaz 22,4 L)`, ...say(r, v, [m, 2 * v, v / 2, V], { dec: 1, step: m / 4 }),
      e: `Mol sayısı ${nf(V)} : 22,4 = ${nf(n)}. Kütle ${nf(n)} · ${m} = ${nf(v)} g.` };
  });
  g('atommol', T, K, 'Mol Kavramı', r => {
    const [f, , a, k] = r.p(BIL), n = r.p([.2, .5, 1.5, 2, 3, 4, .4]), v = +(n * k).toFixed(3); if (k === 1) return null;
    return { q: `${nf(n)} mol ${f} bileşiğinde kaç mol ${a} atomu bulunur?`, ...say(r, v, [n, k, n / k, +(n + k).toFixed(2)], { dec: 1, step: n, ok: x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-7 }),
      e: `1 mol ${f} içinde ${k} mol ${a} atomu vardır: ${nf(n)} · ${k} = ${nf(v)} mol.` };
  });
  g('yanma', T, K, 'Kimyasal Tepkimeler', r => {
    const [f, x, y, z] = r.p([['CH₄', 1, 4, 0], ['C₂H₆', 2, 6, 0], ['C₃H₈', 3, 8, 0], ['C₄H₁₀', 4, 10, 0], ['C₂H₄', 2, 4, 0], ['C₃H₆', 3, 6, 0], ['C₂H₅OH', 2, 6, 1], ['CH₃OH', 1, 4, 1]]), n = r.i(1, 4), i = r.i(0, 2), o = x + y / 4 - z / 2, v = [o, x, y / 2][i] * n;
    return { q: `${n} mol ${f} oksijenle tam yandığında ${['kaç mol O₂ harcanır', 'kaç mol CO₂ oluşur', 'kaç mol H₂O oluşur'][i]}?`, ...say(r, v, [o * n, x * n, y / 2 * n, y * n, (x + y / 2) * n], { dec: 1, step: .5 * n }),
      e: `Denkleştirilince 1 mol ${f} için ${nf(o)} mol O₂ harcanır, ${x} mol CO₂ ve ${nf(y / 2)} mol H₂O oluşur. ${n} mol için cevap ${nf(v)}.` };
  });
  g('sabitoran', T, K, 'Kimyanın Temel Kanunları', r => {
    const [a, b] = r.p([[3, 8], [7, 4], [3, 2], [2, 3], [7, 3], [1, 8], [4, 1], [5, 2]]), k = r.i(2, 9), f = r.i(1, 6), sol = r.n() < .5, x = a * k + (sol ? f : 0), y = b * k + (sol ? 0 : f), v = (a + b) * k; if ((sol ? f >= a * 2 : f >= b * 4) || x + y === v) return null;
    return { q: `X ve Y elementlerinden oluşan bir bileşiğin kütlece birleşme oranı mX/mY = ${a}/${b} olduğuna göre ${x} g X ile ${y} g Y'nin tepkimesinden en çok kaç gram bileşik oluşur?`, ...say(r, v, [x + y, a * k, b * k, v - f]),
      e: `${a} g X ile ${b} g Y birleşir. ${sol ? `Y'nin tamamı biter: ${b * k} g Y için ${a * k} g X gerekir, ${f} g X artar.` : `X'in tamamı biter: ${a * k} g X için ${b * k} g Y gerekir, ${f} g Y artar.`} Oluşan bileşik ${a * k} + ${b * k} = ${v} g.` };
  });
  g('kutleyuzde', T, K, 'Karışımlar', r => {
    const p = r.p([4, 5, 8, 10, 12, 15, 20, 25, 30, 40]), m = r.p([50, 100, 150, 200, 250, 400, 500]), a = m * p / 100; if (!Number.isInteger(a)) return null;
    return { q: `${a} g şeker ${m - a} g suda tamamen çözülüyor. Oluşan çözelti kütlece yüzde kaç şeker içerir?`, ...say(r, p, [Math.round(a / (m - a) * 100), 100 - p, a, 2 * p], { max: 99 }),
      e: `Çözeltinin kütlesi ${a} + ${m - a} = ${m} g. ${a} : ${m} · 100 = ${p}. Bölen su değil, çözeltinin tamamıdır.` };
  });
  const AD = [['Fe₂O₃', 'Demir(III) oksit', 'Demir(II) oksit', 'Didemir trioksit', 'Demir(VI) oksit', 'Demir(III) hidroksit'], ['CuO', 'Bakır(II) oksit', 'Bakır(I) oksit', 'Bakır monoksit', 'Bakır(II) hidroksit', 'Kobalt(II) oksit'],
    ['N₂O₅', 'Diazot pentaoksit', 'Azot pentaoksit', 'Diazot tetraoksit', 'Diazot trioksit', 'Pentaazot dioksit'], ['PCl₅', 'Fosfor pentaklorür', 'Fosfor triklorür', 'Potasyum pentaklorür', 'Difosfor pentaklorür', 'Fosfor pentaklorat'],
    ['CaCO₃', 'Kalsiyum karbonat', 'Kalsiyum karbür', 'Kalsiyum bikarbonat', 'Kalsiyum oksit', 'Potasyum karbonat'], ['NaNO₃', 'Sodyum nitrat', 'Sodyum nitrit', 'Sodyum nitrür', 'Sodyum sülfat', 'Potasyum nitrat'],
    ['(NH₄)₂SO₄', 'Amonyum sülfat', 'Amonyak sülfat', 'Amonyum sülfür', 'Amonyum sülfit', 'Amonyum nitrat'], ['Mg(OH)₂', 'Magnezyum hidroksit', 'Magnezyum oksit', 'Magnezyum hidrür', 'Mangan(II) hidroksit', 'Magnezyum peroksit'],
    ['K₂Cr₂O₇', 'Potasyum dikromat', 'Potasyum kromat', 'Potasyum permanganat', 'Kalsiyum dikromat', 'Potasyum sülfat'], ['KMnO₄', 'Potasyum permanganat', 'Potasyum manganat', 'Potasyum dikromat', 'Magnezyum permanganat', 'Potasyum peroksit'],
    ['AlPO₄', 'Alüminyum fosfat', 'Alüminyum fosfür', 'Alüminyum fosfit', 'Alüminyum sülfat', 'Alüminyum potasyum oksit'], ['SF₆', 'Kükürt hekzaflorür', 'Kükürt tetraflorür', 'Kükürt heptaflorür', 'Kükürt pentaflorür', 'Selenyum hekzaflorür'],
    ['Pb(NO₃)₂', 'Kurşun(II) nitrat', 'Kurşun(IV) nitrat', 'Kurşun(II) nitrit', 'Kurşun(II) nitrür', 'Kurşun dinitrat'], ['Cu₂S', 'Bakır(I) sülfür', 'Bakır(II) sülfür', 'Bakır(I) sülfat', 'Bakır(II) sülfit', 'Bakır disülfür'],
    ['NaHCO₃', 'Sodyum bikarbonat', 'Sodyum karbonat', 'Sodyum hidroksit', 'Sodyum karbür', 'Sodyum asetat'], ['CCl₄', 'Karbon tetraklorür', 'Karbon triklorür', 'Kalsiyum tetraklorür', 'Tetrakarbon klorür', 'Karbon klorat'], ['Na₂O', 'Sodyum oksit', 'Sodyum peroksit', 'Disodyum monoksit', 'Sodyum hidroksit', 'Sodyum dioksit']];
  g('bilesikadi', T, K, 'Kimyasal Türler Arası Etkileşimler', r => {
    const a = r.p(AD), roma = /\(/.test(a[1]), onek = /^(Diazot|Fosfor|Kükürt|Karbon) ?(p|t|h)/.test(a[1]);
    return { q: `${a[0]} bileşiğinin adı aşağıdakilerden hangisidir?`, ...soz(r, a[1], r.s(a.slice(2))),
      e: roma ? `Metal birden çok değerlik alabildiği için yükü parantez içinde Roma rakamıyla yazılır: ${a[1]}.` : onek ? `İki ametalden oluşan bileşiklerde atom sayıları Latince ön eklerle söylenir (di, tri, tetra, penta, hekza): ${a[1]}.` : `Önce katyonun (artı yüklü iyonun), sonra anyonun (eksi yüklü iyonun) adı söylenir: ${a[1]}.` };
  });
  g('molarite', Y, K, 'Sıvı Çözeltiler ve Çözünürlük', r => {
    const [f, m] = r.p([['NaOH', 40], ['CaCl₂', 111], ['C₆H₁₂O₆', 180], ['KNO₃', 101], ['MgSO₄', 120], ['CaBr₂', 200]]), V = r.p([100, 200, 250, 400, 500]), n = r.p([.1, .2, .25, .5, 1]), v = +(n / (V / 1000)).toFixed(4); if (Math.abs(v * 100 - Math.round(v * 100)) > 1e-6) return null;
    return { q: `${nf(n * m)} g ${f} katısı suda çözülerek ${V} mL çözelti hazırlanıyor. Çözeltinin derişimi kaç mol/L olur? (${f}: ${m} g/mol)`, ...say(r, v, [n, v / 2, v * 2, +(n * V / 1000).toFixed(3), v * 10], { dec: 1 }),
      e: `Mol sayısı ${nf(n * m)} : ${m} = ${nf(n)}. Hacim ${nf(V / 1000)} L. M = ${nf(n)} : ${nf(V / 1000)} = ${nf(v)} mol/L.` };
  });
  g('seyreltme', Y, K, 'Sıvı Çözeltiler ve Çözünürlük', r => {
    const a = r.p([.4, .5, .6, .8, 1, 2, 3]), b = r.p([.1, .2, .25, .3, .5, 1]), V = 50 * r.i(1, 8), W = a * V / b; if (b >= a || Math.abs(W - Math.round(W)) > 1e-6) return null; const v = Math.round(W) - V;
    return { q: `${nf(a)} mol/L derişimli ${V} mL çözeltiye aynı sıcaklıkta kaç mL su eklenirse derişim ${nf(b)} mol/L olur? (Hacimler toplanabilir.)`, ...say(r, v, [Math.round(W), V, v / 2, Math.round(W) + V]),
      e: `Çözünenin mol sayısı değişmez: ${nf(a)} · ${V} = ${nf(b)} · V₂, V₂ = ${nf(W)} mL. Eklenen su ${nf(W)} − ${V} = ${nf(v)} mL.` };
  });
  g('ph', Y, K, 'Asit-Baz Dengesi', r => {
    const n = r.i(1, 4), baz = r.n() < .5, c = '0,' + '0'.repeat(n - 1) + '1', v = baz ? 14 - n : n, f = baz ? r.p(['NaOH', 'KOH']) : r.p(['HCl', 'HNO₃']);
    return { q: `25 °C'de ${c} mol/L derişimli ${f} çözeltisinin pH değeri kaçtır?`, ...say(r, v, [14 - v, n + 7, 7, 7 - n], { max: 14 }),
      e: baz ? `${f} kuvvetli bazdır: [OH⁻] = 10${us(-n)}, pOH = ${n}. pH = 14 − ${n} = ${v}.` : `${f} kuvvetli asittir, tamamen iyonlaşır: [H⁺] = 10${us(-n)}, pH = ${n}.` };
  });
  g('gaz', Y, K, 'Gazlar', r => {
    const [t, T1] = r.p([[27, 300], [-73, 200], [127, 400]]), [u, T2] = r.p([[327, 600], [177, 450], [127, 400], [27, 300], [227, 500]]), V = r.i(2, 30), v = V * T2 / T1, hac = r.n() < .5; if (T1 === T2 || !Number.isInteger(v)) return null;
    return { q: hac ? `Sabit basınçta, ${nf(t)} °C sıcaklıkta ${V} L hacim kaplayan ideal bir gazın sıcaklığı ${nf(u)} °C yapılırsa hacmi kaç litre olur?` : `Sabit hacimli kapalı kapta ${nf(t)} °C sıcaklıktaki ideal gazın basıncı ${V} atm'dir. Sıcaklık ${nf(u)} °C yapılırsa basınç kaç atm olur?`, ...say(r, v, [Math.round(V * u / t), V * T1 / T2, V + 1, V]),
      e: `Sıcaklık kelvine çevrilir: ${T1} K ve ${T2} K. ${hac ? 'Hacim' : 'Basınç'} mutlak sıcaklıkla doğru orantılıdır: ${V} · ${T2} : ${T1} = ${v}.` };
  });
  g('yanmaisi', Y, K, 'Tepkimelerde Enerji', r => {
    const [f, m, H] = r.p([['CH₄', 16, 890], ['C₃H₈', 44, 2220], ['H₂', 2, 286], ['C₂H₆', 30, 1560], ['CH₃OH', 32, 726]]), n = r.p([.25, .5, 2, 3, 4]), v = n * H; if (!Number.isInteger(v)) return null;
    return { q: `1 mol ${f} yandığında ${nf(H)} kJ ısı açığa çıkıyor. Buna göre ${nf(n * m)} g ${f} yandığında kaç kJ ısı açığa çıkar? (${f}: ${m} g/mol)`, ...say(r, v, [H, v * 2, v / 2, H * m / 10, H + n * m]),
      e: `${nf(n * m)} : ${m} = ${nf(n)} mol. Isı ${nf(n)} · ${nf(H)} = ${nf(v)} kJ.` };
  });
  g('yukseltgenme', Y, K, 'Elektrokimya', r => {
    const [f, a, v, e] = r.p([['KMnO₄', 'Mn', 7, '1 + x + 4 · (−2) = 0'], ['K₂Cr₂O₇', 'Cr', 6, '2 · 1 + 2x + 7 · (−2) = 0'], ['H₂SO₄', 'S', 6, '2 · 1 + x + 4 · (−2) = 0'], ['HNO₃', 'N', 5, '1 + x + 3 · (−2) = 0'], ['NH₃', 'N', -3, 'x + 3 · 1 = 0'], ['Na₂S₂O₃', 'S', 2, '2 · 1 + 2x + 3 · (−2) = 0'], ['CaCO₃', 'C', 4, '2 + x + 3 · (−2) = 0'], ['HClO₄', 'Cl', 7, '1 + x + 4 · (−2) = 0'], ['MnO₂', 'Mn', 4, 'x + 2 · (−2) = 0'], ['K₂CrO₄', 'Cr', 6, '2 · 1 + x + 4 · (−2) = 0'], ['HNO₂', 'N', 3, '1 + x + 2 · (−2) = 0'], ['H₂SO₃', 'S', 4, '2 · 1 + x + 3 · (−2) = 0'], ['KClO₃', 'Cl', 5, '1 + x + 3 · (−2) = 0']]), z = x => x > 0 ? '+' + x : x < 0 ? '−' + -x : '0';
    return { q: `${f} bileşiğinde ${a} atomunun yükseltgenme basamağı kaçtır?`, ...say(r, v, [-v, v - 1, v + 1, v - 2, v + 2], { f: z, neg: 1, min: -4, max: 7, step: 1 }),
      e: `Bileşikte yükseltgenme basamaklarının toplamı sıfırdır: ${e}. Buradan x = ${z(v)}.` };
  });

  /* ---------- AYT kimyanın kalan konuları ---------- */
  g('katman', Y, K, 'Modern Atom Teorisi', r => {
    const n = r.i(2, 5), l = r.i(0, Math.min(n - 1, 3)), t = r.i(0, 4), h = 'spdf'.charAt(l);
    if (t === 0) return { q: `Baş kuantum sayısı n = ${n} olan katmanda en çok kaç elektron bulunabilir?`, ...say(r, 2 * n * n, [n * n, 2 * n, 8, 2 * (n + 1) * (n + 1)]), e: `Bir katmanda n² = ${n * n} orbital vardır, her orbital en çok 2 elektron alır: 2 · ${n * n} = ${2 * n * n}.` };
    if (t === 1) return { q: `Baş kuantum sayısı n = ${n} olan katmanda toplam kaç orbital bulunur?`, ...say(r, n * n, [2 * n * n, 2 * n, n, 2 * n + 1]), e: `n. katmandaki orbital sayısı n² ile bulunur: ${n}² = ${n * n}.` };
    return { q: `Baş kuantum sayısı n = ${n}, açısal momentum kuantum sayısı ℓ = ${l} olan alt katmanda en çok kaç elektron bulunabilir?`, ...say(r, 2 * (2 * l + 1), [2 * l + 1, 2 * n * n, 2 * n, n + l], { step: 4 }), e: `ℓ = ${l}, ${n}${h} alt katmanını gösterir. Burada 2ℓ + 1 = ${2 * l + 1} orbital vardır, her biri en çok 2 elektron alır: ${2 * (2 * l + 1)}.` };
  });
  g('hizkat', Y, K, 'Tepkime Hızı', r => {
    const a = r.i(1, 2), b = r.i(1, 2), p = r.i(2, 4), q = r.i(2, 4), u = x => x > 1 ? '²' : '', v = Math.pow(p, a) * Math.pow(q, b);
    return { q: `Bir tepkimenin hız denklemi hız = k · [X]${u(a)} · [Y]${u(b)} biçimindedir. Sıcaklık değiştirilmeden X'in derişimi ${p}, Y'nin derişimi ${q} katına çıkarılırsa tepkimenin hızı kaç katına çıkar?`, ...say(r, v, [p * q, p + q, Math.pow(p, b) * Math.pow(q, a), p * p * q * q]),
      e: `Derişimlerdeki artış, hız denklemindeki üsleriyle birlikte hıza yansır: ${p}${u(a)} · ${q}${u(b)} = ${v} katına çıkar.` };
  });
  g('dengesabiti', Y, K, 'Kimyasal Denge', r => {
    const x = r.i(1, 5), y = r.i(1, 5), z = r.i(2, 12), v = z * z / (x * y); if (!Number.isInteger(v) || v < 2) return null;
    return { q: `Hacmi 1 L olan kapalı bir kapta X(g) + Y(g) ⇌ 2Z(g) tepkimesi dengededir. Dengede ${x} mol X, ${y} mol Y ve ${z} mol Z bulunduğuna göre derişimler türünden denge sabiti (Kc) kaçtır?`, ...say(r, v, [2 * z / (x * y), z / (x * y), z * z / (x + y), z * z, x * y]),
      e: `Kc = [Z]² : ([X] · [Y]) = ${z}² : (${x} · ${y}) = ${z * z} : ${x * y} = ${v}. Z'nin katsayısı 2 olduğu için derişiminin karesi alınır.` };
  });
  g('kcc', Y, K, 'Çözünürlük Dengesi', r => {
    const iki = r.n() < .5, a = r.i(1, iki ? 2 : 3), n = r.i(2, iki ? 4 : 6), bil = (m, e) => { while (m >= 10){ m /= 10; e++; } return `${nf(m)} · 10${us(e)}`; }, s = bil(a, -n), v = iki ? bil(4 * a * a * a, -3 * n) : bil(a * a, -2 * n);
    return { q: `${iki ? 'XY₂' : 'XY'} tuzunun belli bir sıcaklıkta saf sudaki çözünürlüğü ${s} mol/L'dir. Bu sıcaklıkta tuzun çözünürlük çarpımı (Kçç) aşağıdakilerden hangisidir?`, ...soz(r, v, r.s([s, bil(2 * a, -n), bil(a * a, -2 * n), bil(4 * a * a, -2 * n), bil(a * a * a, -3 * n), bil(2 * a * a * a, -3 * n)])),
      e: iki ? `XY₂ çözününce X²⁺ derişimi s, Y⁻ derişimi 2s olur. Kçç = s · (2s)² = 4s³ = 4 · (${s})³ = ${v}.` : `XY çözününce X⁺ ve Y⁻ derişimleri s olur. Kçç = s · s = (${s})² = ${v}.` };
  });

  /* ═════════ Biyoloji ═════════ */
  g('gamet', T, B, 'Kalıtım', r => {
    const L = ['A', 'B', 'D', 'E'], n = r.i(3, 4), t = []; let h = 0; for (let i = 0; i < n; i++){ const x = r.i(0, 3); if (x < 2) h++; t.push(x < 2 ? L[i] + L[i].toLowerCase() : x === 2 ? L[i] + L[i] : L[i].toLowerCase() + L[i].toLowerCase()); } if (h < 1 || h === n) return null;
    const v = Math.pow(2, h);
    return { q: `Genleri bağımsız olan ${t.join('')} genotipli bir birey en çok kaç çeşit gamet oluşturabilir?`, ...say(r, v, [Math.pow(2, n), 2 * h, h, n, 2 * n], { ok: x => x < 40 }),
      e: `Gamet çeşidi 2ⁿ ile bulunur; n, heterozigot (Aa gibi) gen çifti sayısıdır. Burada ${h} heterozigot çift var: 2${us(h)} = ${v}.` };
  });
  g('capraz', T, B, 'Kalıtım', r => {
    const x = r.n() < .5, y = r.n() < .5, bas = r.n() < .5, p = z => z ? (bas ? 3 / 4 : 1 / 4) : 1 / 2, v = p(x) * p(y);
    return { q: `Bağımsız iki karakter için AaBb × ${x ? 'Aa' : 'aa'}${y ? 'Bb' : 'bb'} çaprazlamasında, iki karakter bakımından da ${bas ? 'baskın' : 'çekinik'} fenotipli birey oluşma olasılığı kaçtır?`, ...say(r, v, [1 / 16, 1 / 8, 1 / 4, 9 / 16, 3 / 8, 3 / 4, 1 / 2], { f: kf, max: 1 }),
      e: `Karakterler ayrı ayrı hesaplanıp çarpılır. Aa × ${x ? 'Aa' : 'aa'} için ${kf(p(x))}, Bb × ${y ? 'Bb' : 'bb'} için ${kf(p(y))}: çarpım ${kf(v)}.` };
  });
  g('mitoz', T, B, 'Mitoz ve Eşeysiz Üreme', r => {
    const n = 2 * r.i(4, 24), k = r.i(2, 5), h = Math.pow(2, k), y = (a, b) => `${a} hücre, her birinde ${b} kromozom`;
    return { q: `${n} kromozomlu bir vücut hücresi art arda ${k} mitoz bölünme geçiriyor. Sonuçta kaç hücre oluşur ve her birinde kaç kromozom bulunur?`, ...soz(r, y(h, n), [y(h, n / 2), y(k === 2 ? 6 : 2 * k, n), y(h, 2 * n), y(2 * h, n)]),
      e: `Her mitozda hücre sayısı iki katına çıkar: 2${us(k)} = ${h}. Mitozda kromozom sayısı değişmez, ${n} kalır.` };
  });
  g('mayoz', T, B, 'Mayoz ve Eşeyli Üreme', r => {
    const n = r.i(4, 39), sp = r.n() < .5;
    return { q: sp ? `Sperm hücresinde ${n} kromozom bulunan diploit (2n) bir hayvanın deri hücresinde kaç kromozom bulunur?` : `Karaciğer hücresinde ${2 * n} kromozom bulunan diploit (2n) bir hayvanın yumurta hücresinde kaç kromozom bulunur?`, ...say(r, sp ? 2 * n : n, [n, 2 * n, 4 * n, n / 2]),
      e: sp ? `Sperm mayozla oluşur ve n kromozomludur. Vücut hücreleri 2n kromozomludur: 2 · ${n} = ${2 * n}.` : `Vücut hücresi 2n = ${2 * n} kromozomludur. Yumurta mayozla oluşur, kromozom sayısı yarıya iner: ${n}.` };
  });
  g('piramit', T, B, 'Ekosistem Ekolojisi', r => {
    const E = r.p([1, 2, 3, 5, 8]) * 10000, k = r.i(1, 3), ad = ['birincil', 'ikincil', 'üçüncül'][k - 1], v = E / Math.pow(10, k);
    return { q: `Bir besin zincirinde her basamakta enerjinin yaklaşık %10'u bir üst basamağa aktarılıyor. Üreticilerde ${nf(E)} kcal enerji bulunduğuna göre ${ad} tüketicilere aktarılan enerji yaklaşık kaç kcal'dir?`, ...say(r, v, [E, E / 10, E / 100, E / 1000, E / 10000], { ok: x => [1, 10, 100, 1000, 10000].includes(E / x) }),
      e: `Üreticiden ${ad} tüketiciye ${k} aktarım vardır; her birinde enerji onda bire iner: ${nf(E)} : ${nf(Math.pow(10, k))} = ${nf(v)} kcal.` };
  });
  g('nukleotit', Y, B, 'Nükleik Asitler ve Protein Sentezi', r => {
    const A = 50 * r.i(2, 12), C = 50 * r.i(2, 12), N = 2 * (A + C), bag = r.n() < .5; if (A === C) return null;
    return bag ? { q: `Çift zincirli bir DNA molekülünde ${A} adenin ve ${C} guanin nükleotidi bulunuyor. Bu molekülde kaç hidrojen bağı vardır?`, ...say(r, 2 * A + 3 * C, [3 * A + 2 * C, 2 * (A + C), 3 * (A + C), A + C]), e: `A ile T arasında 2, G ile C arasında 3 hidrojen bağı kurulur: 2 · ${A} + 3 · ${C} = ${nf(2 * A + 3 * C)}.` }
      : { q: `${nf(N)} nükleotitten oluşan çift zincirli bir DNA molekülünde ${A} adenin nükleotidi bulunduğuna göre guanin nükleotidi sayısı kaçtır?`, ...say(r, C, [A, N - A, N - 2 * A, N / 2]), e: `A = T ve G = C olur. ${nf(N)} − 2 · ${A} = ${nf(2 * C)}; bunun yarısı guanindir: ${C}.` };
  });
  g('kodon', Y, B, 'Genetik Şifre ve Biyoteknoloji', r => {
    const n = 10 * r.i(3, 30) + r.i(0, 9);
    return { q: `Başlatma ve durdurma kodonları dahil ${3 * n} nükleotitlik bir mRNA dizisi baştan sona okunuyor. Sentezlenen polipeptit ilk hâliyle kaç amino asitten oluşur?`, ...say(r, n - 1, [n, n - 2, 3 * n, n + 1]),
      e: `${3 * n} : 3 = ${n} kodon vardır. Durdurma kodonu amino asit şifrelemez, başlatma kodonu metiyonini şifreler: ${n} − 1 = ${n - 1}.` };
  });

  function make(id, seed){
    const s = by[id]; if (!s) return null;
    for (let t = 0; t < 400; t++){
      const o = s.f(rng(hash(id) + seed * 7919 + t * 104729));
      if (o && o.c) return { id: 'g:' + id + ':' + seed, exam: s.exam, subject: s.subject, topic: s.topic, q: o.q, choices: o.c, answer: o.k, expl: o.e };
    }
    return null;
  }
  return { list, make, ek, nf, rng, hash };
})();
