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
const ANL = { s: null, z: null, rec: null, df: null, no: 0 };
const ANL_BOS = new Set("ve veya ya da de ile bir bu o ki mi ne nedir neden nasil olarak olan olur oldugu olmasi icin gibi kadar daha en cok az her hem ise ama fakat cunku sonra once yani ayni baska diger bazi tum butun gore karsi ayrica ancak bile sadece yalniz yalnizca genellikle denir vardir var yok yoktur eder edilir edilen adi ad sey sekilde tane iste mesela ornegin hani biz ben sen siz onlar bunlar sunlar bunun onun buna ona bunu onu hocam kebelek".split(" "));
const anlSoz = (t) => String(t || "").replace(/²/g, " kare ").replace(/³/g, " küp ").replace(/√/g, " karekök ").replace(/½/g, " yarım ").replace(/π/g, " pi ").replace(/Δ/g, " delta ").replace(/\s*[·×]\s*/g, " çarpı ").replace(/\s*=\s*/g, " eşittir ").replace(/\s*\+\s*/g, " artı ").replace(/\s*−\s*/g, " eksi ").replace(/([a-zA-Z\d)])\s*\/\s*(?=\d|\(|[a-zA-Z](?![a-zA-ZğüşöçıİĞÜŞÖÇ]))/g, "$1 bölü ");
const anlKel = (t) => stemWords(anlSoz(t).replace(/['’](?=[a-zçğıöşü]{1,6}(?![a-zçğıöşü]))/gi, " ")).filter((w) => w.length > 1 || /\d/.test(w)), anlOz = (t) => anlKel(t).filter((w) => !ANL_BOS.has(w));
const ANL_EK = /^[aeiuyrnldtmskgczbp]*$/, ANL_YUM = { p: "b", k: "g", t: "d", b: "p", g: "k", d: "t" };
const anlKutup = (w) => /^(?!namaz|komedi)\w{2,}(?:m[ae]z(?:l[ae]r|di|s[ae]|dir)?|m[iu]yor\w*|m[ae]di(?:l[ae]r|k|m|n|gi\w*)?|m[ae]mis\w*|m[ae]y[ae]n\w*|m[ae]y[ae]c[ae][kg]\w*)$/.test(w) ? "m" : /^\w{2,}s[iu]z(?:[aeiu]|[iu]n|d[iu]r|d[ae]n?|l[ae]r\w*|l[iu][kg]\w*|c[ae])?$/.test(w) ? "s" : "";
const anlEs = (a, b) => a === b || anlKok(a, b) && anlKutup(a) === anlKutup(b);
function anlKok(a, b) {
  if (a === b) return true;
  if (a.length > b.length) {
    const x = a;
    a = b;
    b = x;
  }
  const n = a.length;
  if (n < 3 || /\d/.test(a + b)) return false;
  let c = 0;
  while (c < n && a[c] === b[c]) c++;
  const ra = a.slice(c).replace("yor", ""), rb = b.slice(c).replace("yor", "");
  if (!ANL_EK.test(ra + rb)) return false;
  if (c === n) return rb.length <= (n === 3 ? 3 : 7) && !(/[aeiu]$/.test(a) && /^[kaeiu]/.test(rb));
  if (c >= 5 && ra.length <= 4 && rb.length <= 4) return true;
  return c >= 3 && c === n - 1 && ANL_YUM[a[c]] === b[c];
}
const anlVar = (w, L) => L.some((x) => anlEs(w, x));
function anlAgir(w) {
  if (!ANL.df || ANL.df.b !== TS.ok) {
    const df = { n: 0, b: TS.ok, m: {} }, ekle = (t) => {
      df.n++;
      new Set(anlOz(t).map((x) => x.slice(0, 5))).forEach((x) => {
        df.m[x] = (df.m[x] || 0) + 1;
      });
    };
    Object.values(LIB.summaries || {}).forEach((s) => {
      (s.summary.terms || []).forEach((t) => ekle(t.term + " " + t.definition));
      (s.summary.sections || []).forEach((b) => (b.points || []).forEach(ekle));
    });
    if (TS.ok) TS.list.forEach((q) => {
      if (q.b) ekle(q.expl);
    });
    ANL.df = df;
  }
  return Math.log(1 + (ANL.df.n + 1) / (1 + (ANL.df.m[w.slice(0, 5)] || 0)));
}
const ANL_ZIT = [[/^art(?:ar|irir|iyor|iriyor)$/, /^azal(?:ir|tir|iyor|tiyor)$/], [/^art(?:ar|t|ir|is|ma|an|iyor|acak|mis)/, /^azal/], [/^buyu(?:r|tur|yor|tuyor)$/, /^kucul(?:ur|tur|uyor)$/], [/^yuksel(?:ir|tir|iyor)$/, /^(?:dus(?:er|urur|uyor)|alcal(?:ir|iyor))$/], [/^buyu[rdmtys]/, /^kucul/], [/^buyuk/, /^kucuk/], [/^yuksel/, /^(?:dus(?:er|t|u[ry]|me)|alcal)/], [/^yuksek/, /^(?:dusuk|alcak)/], [/^dogru$/, /^ters/], [/^pozitif/, /^negatif/], [/^hizl/, /^yavas/], [/^al(?:ir|an|inir|arak)$/, /^ver(?:ir|en|ilir|erek)$/], [/^isin/, /^sogu/], [/^seri$/, /^paralel/], [/^skaler/, /^vektor/], [/^kuzey/, /^guney/], [/^dogu(?:da|ya|dan|su)?$/, /^bati/], [/^ileri/, /^geri/], [/^urun/, /^giren/], [/^kolay/, /^zor/], [/^gen(?:is|les)/, /^dar/], [/^ekzotermik/, /^endotermik/], [/^uza[kr]/, /^(?:kisa|yakin)/]];
const anlTers = (w, L) => w.some((x) => anlKutup(x) !== "s" && !L.some((y) => anlEs(x, y)) && L.some((y) => anlKok(x, y) && anlKutup(x) !== anlKutup(y)));
const anlZit = (w, L) => anlTers(w, L) || ANL_ZIT.some(([a, b]) => {
  const x = w.some((t) => a.test(t));
  if (x === w.some((t) => b.test(t))) return false;
  const [p, r] = x ? [a, b] : [b, a];
  return L.some((t) => r.test(t)) && !L.some((t) => p.test(t));
});
const anlKap = (w, L) => {
  let t = 0, v = 0;
  w.forEach((x) => {
    const a = anlAgir(x);
    t += a;
    if (anlVar(x, L)) v += a;
  });
  return t ? v / t : 0;
};
const anlKey = (s, k) => s + "|" + k;
let anlBilC = null;
function anlBilgi(s, k) {
  if (typeof ANL_BILGI === "undefined") return null;
  if (!anlBilC) {
    anlBilC = {};
    let g = null;
    ANL_BILGI.split("\n").forEach((l) => {
      let m;
      if (m = l.match(/^# (.+)$/)) {
        g = { f: [], q: [] };
        m[1].split(" / ").forEach((x) => {
          anlBilC[topicSlug(...x.split("|"))] = g;
        });
      } else if (/^\? /.test(l)) g.q.push(l.slice(2).split(" | "));
      else if (m = l.match(/^([^:]+): (.+)$/)) g.f.push([m[1], m[2]]);
    });
  }
  return anlBilC[topicSlug(s, k)] || null;
}
const anlYukle = () => Promise.all([tsLoad().catch(() => {
}), loadJS("js/anlat-bilgi.js").catch(() => {
})]);
const ANL_AD_GENEL = /^(savas|antlasma|muharebe|genelge|kongre|gorusme|konferans|meydan|baris|sozlesme|yasa|kural|kanun|ilke|teorem|deney|hareket|harekat|sistem|devlet|donem|felsefe|faaliyet|tepkime)\w*$/;
function anlRef(s, k) {
  return __async(this, null, function* () {
    yield anlYukle();
    const t = TS.ok ? tsKonu(s, k) : null, T = t ? t.topic : k, slug = [topicSlug(s, k), topicSlug(s, T)].find((x) => sumFor(x)) || tsOzet({ subject: s, topic: T }), oz = slug && sumFor(slug) ? sumFor(slug).summary : null, bil = TS.ok ? TS.list.filter((q) => q.b && q.subject === s && q.topic === T) : [];
    const R = { s, k, key: t ? anlKey(t.subject, t.topic) : anlKey(s, k), oz, bil, slug: oz ? slug : "", f: [] }, koy = (t2, ad, ip, o) => {
      const w = anlOz(ip), a0 = anlOz(ad), a1 = a0.filter((x) => !ANL_AD_GENEL.test(x)), aw = a1.length ? a1 : a0;
      if (aw.length || w.length > 3) R.f.push(Object.assign({ t: t2, ad, ip, w, aw }, o));
    };
    if (oz) {
      (oz.terms || []).slice(0, 8).forEach((t2) => koy("t", t2.term, t2.definition));
      (oz.formulas || []).slice(0, 5).forEach((f) => koy("f", f.name, f.formula, { nw: anlOz(f.note), not: f.note }));
      (oz.sections || []).forEach((b) => (b.points || []).slice(0, 2).forEach((p) => {
        if (R.f.length < 18) koy("m", "", p, { b: b.title });
      }));
    }
    const B = R.B = anlBilgi(s, k) || t && anlBilgi(t.subject, t.topic) || null;
    if (B && R.f.length < 8) B.f.forEach((x) => koy("c", x[0], x[1]));
    if (R.f.length < 5) anlSec(bil.filter((q) => anlSozlu(q)), 12 - R.f.length).forEach((q) => {
      const z = anlSozlu(q);
      koy("b", z.a, z.i, { q: z.q });
    });
    return R;
  });
}
const anlYerel = (s, k) => {
  const t = TS.ok ? tsKonu(s, k) : null, g = topicSlug(s, k);
  return !!(sumFor(g) || ["TYT", "AYT"].some((e) => (MUF[e][s] || []).some((x) => topicSlug(s, x) === g)) || t && (sumFor(topicSlug(s, t.topic)) || tsOzet({ subject: s, topic: t.topic }) || TS.list.filter((q) => q.b && q.subject === s && q.topic === t.topic && anlSozlu(q)).length >= 4));
};
function anlSec(l, n) {
  l = l.slice();
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l.slice(0, Math.max(0, n));
}
function anlFikir(R, metin) {
  const sik = (t) => anlSoz(t).replace(/[\s()]+/g, "").toLocaleLowerCase("tr"), L = anlKel(metin), duz = sik(metin);
  return R.f.map((f) => {
    const ad = f.aw.length > 0 && f.aw.filter((w) => anlVar(w, L)).length >= Math.ceil(f.aw.length * 0.6), k = anlKap(f.w, L);
    if (f.t === "f") {
      const yaz = f.ip.length > 3 && duz.includes(sik(f.ip)), kn = anlKap(f.nw, L);
      return yaz || ad && kn >= 0.45 ? 1 : ad || kn >= 0.6 ? 0.5 : 0;
    }
    const v = f.aw.length ? (ad ? 0.4 : 0) + 0.6 * Math.min(1, k / 0.45) : k, [t, y] = f.aw.length ? [0.72, 0.4] : [0.5, 0.32];
    return v >= t && !anlTers(f.w, L) ? 1 : v >= y ? 0.5 : 0;
  });
}
const anlPuan = (v) => Math.round(100 * Math.pow(v.reduce((a, b) => a + b, 0) / Math.max(4, v.length), 0.7));
const ANL_TEKIL = { "yer şekil": "yer şekli", "omurgasız grup": "omurgasız grubu", "enerji kaynak": "enerji kaynağı", "Türk devlet ve topluluk": "Türk devleti ya da topluluğu" };
function anlTekil(w) {
  let m = w.match(/^(.+?)l[ae]r(?:dan|den)$/);
  if (m) return m[1];
  m = w.match(/^(.+?)l[ae]r(?:ından|inden)$/);
  return m ? ANL_TEKIL[m[1]] || ek(m[1], "i", 0) + "|" : "";
}
const anlSoruSon = (x) => /l[ae]r$/.test(x) || / kişi$/.test(x) ? "".concat(ek(x, "e", 0), " ne denir?") : /(adamı|üyesi|yardımcısı)$/.test(x) ? "".concat(ek(x + "n", "e", 0), " ne denir?") : "".concat(x, " ").concat(/(filozof|düşünür|şair|şairi|yazarı|sahibi|sanatçı)$/.test(x) ? "kimdir" : /(türü|nedeni|birimi|biçimi|örtüsü|adı|sıfatı|anlamı|ögesi|sonucu|amacı|özelliği|tarih|yönü|sınıfı)$/.test(x) ? "nedir" : "hangisidir", "?");
let anlSayC = null;
function anlSozlu(q) {
  if (q._sz !== void 0) return q._sz;
  if (!anlSayC || anlSayC.n !== TS.list.length) {
    anlSayC = { n: TS.list.length, m: {} };
    TS.list.forEach((x) => {
      anlSayC.m[x.q] = (anlSayC.m[x.q] || 0) + 1;
    });
  }
  const a = q.choices[q.answer], yaz = (t2) => q._sz = t2 ? { id: q.id, q: t2, a, i: q.expl, x: q.choices.filter((c, i) => i !== q.answer) } : null;
  let t = q.q.trim(), m;
  const bas = (x) => x.charAt(0).toLocaleUpperCase("tr") + x.slice(1);
  if (!q.b || q.subject === "İngilizce" || anlSayC.m[q.q] > 1 || t.length > 240 || /----|\n|(?:cümle|sözcük|ifade|yargı)(?:ler|lar)(?:in|ın|den|dan) hangisi|yanlıştır|söylenemez|temsilcilerinden|kaldera gölüdür|(?:biriktirme|aşındırma)sıyla oluş|(?:biriktirme|aşındırma)siyle oluş/i.test(t) || /^[A-Z][a-z]?$|[₀-₉]|^[A-Z][a-z]?[A-Z]/.test(a)) return yaz("");
  t = t.replace(/aşağıdaki kavramlardan hangisiyle/i, "hangi kavramla").replace(/aşağıdakilerden hangisiyle adlandırılır/i, "nasıl adlandırılır").replace(/aşağıdakilerden hangisine örnektir/i, "neye örnektir").replace(/aşağıdakilerden hangisine aittir/i, "kime aittir").replace(/aşağıdakilerden hangisinin döneminde/i, "kimin döneminde").replace(/cümlesinde aşağıdakilerden hangisi vardır/i, "cümlesinde hangi anlam ilişkisi vardır");
  if (m = t.match(/^(.*\S)\s+aşağıdakilerden hangisidir\?$/i)) t = anlSoruSon(m[1]);
  if (m = t.match(/^(.*?)aşağıdaki (.+?l[ae]r(?:ın|in)?[dt][ae]n) hangisi(nin|nde|ne|yle)?(?= )(.*)$/i)) {
    const x = anlTekil(m[2]);
    if (!x) return yaz("");
    const iy = x.endsWith("|"), y = x.replace("|", ""), h = { nin: "in", nde: "de", ne: "e", yle: "le" }[(m[3] || "").toLowerCase()];
    t = bas("".concat(m[1], "hangi ").concat(h ? ek(iy && h !== "le" ? y + "n" : y, h, 0) : y).concat(m[4]));
  } else if (m = t.match(/^aşağıdakilerden hangisi (.+)\?$/i)) {
    const z = m[1].match(/^(.*[ae]n \S*[^şŞ\s]|.*(?:[ıiuü]n|') \S.*[ıiuü])[dt][ıiuü]r$/);
    t = /biridir|örnektir/.test(m[1]) ? "" : z ? anlSoruSon(bas(z[1])) : "".concat(bas(m[1]), ". Bu nedir?");
  }
  return yaz(/aşağıda/i.test(t) ? "" : t);
}
const anlAyri = (a) => a.split(/ ya da | veya |\/|; /), anlKisa = (a) => a.length < 80 && anlAyri(a.replace(/\(.*?\)/g, "")).every((x) => anlOz(x).length <= 4);
const anlBilSoru = (B, key) => B.q.map(([q, a, x], i) => {
  const w = anlOz(a), es = B.q.filter((y, j) => j !== i && !anlAyri(a).includes(y[1]) && anlOz(y[1]).some((t) => anlVar(t, w))).map((y) => anlAyri(y[1])[0]);
  return { id: "k" + i + key, q, a, x: (x ? x.split("/") : []).concat(es) };
});
function anlSorular(R, n) {
  let son = [];
  try {
    son = JSON.parse(localStorage.getItem("dersozetim.sozlu") || "{}")[R.key] || [];
  } catch (e) {
  }
  const kb = R.B, A = R.bil.map(anlSozlu).filter(Boolean).concat(kb ? anlBilSoru(kb, R.key) : []), B = R.oz ? (R.oz.questions || []).filter((q) => q.a && q.q.length < 260).map((q, i) => ({ id: "o" + i + R.key, q: q.q, a: q.a })) : [], C = R.oz ? (R.oz.terms || []).filter((t) => t.definition).map((t, i) => ({ id: "t" + i + R.key, q: '"'.concat(t.term, '" ne demek? Kendi cümlenle açıkla.'), a: t.definition, uz: 1, x: R.oz.terms.filter((u) => u !== t && u.definition).map((u) => u.definition) })) : kb ? kb.f.map((x, i) => ({ id: "c" + i + R.key, q: anlAcik(x[0]), a: x[1], uz: 1, x: kb.f.filter((y) => y !== x).map((y) => y[1]) })) : [];
  const L = [];
  [0, 1].forEach((tur) => {
    const [a, b, c] = [A, B, C].map((l) => anlSec(l, l.length).filter((q) => son.includes(q.id) === !!tur));
    while (L.length < n && a.length + b.length + c.length) {
      const k = [b, a, b, a, c].filter((x) => x.length);
      L.push(k[L.length % k.length].shift());
    }
  });
  return L;
}
function anlSoruldu(key, ids) {
  let o = {};
  try {
    o = JSON.parse(localStorage.getItem("dersozetim.sozlu") || "{}");
  } catch (e) {
  }
  o[key] = ids.concat(o[key] || []).slice(0, 15);
  try {
    localStorage.setItem("dersozetim.sozlu", JSON.stringify(o));
  } catch (e) {
  }
}
const ANL_SAYI = { sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90 }, ANL_SIRA = { birinci: 1, ikinci: 2, ucuncu: 3, dorduncu: 4, besinci: 5, altinci: 6, yedinci: 7, sekizinci: 8, dokuzuncu: 9, onuncu: 10 }, ANL_ROMA = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
function anlRakam(L) {
  const o = [];
  let t = 0, y = 0, v = false;
  const kap = () => {
    if (v) o.push(String(t + y));
    t = 0;
    y = 0;
    v = false;
  };
  L.forEach((w, i) => {
    const m = w.match(/^(\d+)(?:d[iu]r|t[iu]r|d[ae]|t[ae]|y[iu]l\w*)$/);
    if (m) w = m[1];
    if ((/^(?:i{2,3}|iv|vi{1,3}|ix)$/.test(w) || w === "i" && (!i || ANL_BOS.has(L[i - 1]))) && i < L.length - 1) {
      kap();
      o.push(String(ANL_ROMA[w]));
    } else if (w in ANL_SIRA) {
      kap();
      o.push(String(ANL_SIRA[w]));
    } else if (w in ANL_SAYI) {
      y += ANL_SAYI[w];
      v = true;
    } else if (w === "yuz") {
      y = (y || 1) * 100;
      v = true;
    } else if (w === "bin") {
      t = (y || 1) * 1e3;
      y = 0;
      v = true;
    } else {
      kap();
      o.push(w);
    }
  });
  kap();
  return o;
}
const ANL_AD = { descartes: ["dekart"], rousseau: ["ruso", "russo"], comte: ["kont", "komt"], locke: ["lok"], hume: ["hyum", "yum"], nietzsche: ["nice"], marx: ["marks"], camus: ["kamu"], sartre: ["sartr"], moliere: ["molyer"], rutherford: ["radirford", "raderford"], thomson: ["tomson"], bohr: ["bor"], hobbes: ["hobs"], berkeley: ["berkli"], kuhn: ["kun"], freud: ["froyd"], platon: ["eflatun"], aristoteles: ["aristo"], epikuros: ["epikur"], herakleitos: ["heraklit"], balzac: ["balzak"], flaubert: ["flober"], baudelaire: ["bodler"], shakespeare: ["sekspir"], goethe: ["gote"], newton: ["nivtin", "niyutin"], watson: ["vatsin"], russell: ["rasil"], bergson: ["bergson"], husserl: ["huserl"], heidegger: ["haydeger"], einstein: ["aynstayn", "aynstan", "ayinstayn"], lavoisier: ["lavuaziye", "lavoziye", "lavazye", "lavaziye"], proust: ["prust", "prus"], chatelier: ["satolye", "satelye", "satliye", "satolie"], joule: ["jul"], farad: ["farat"], krossing: ["krosing", "crossing", "krosin"] };
const ANL_GENEL = /^(savas\w*|antlasma\w*|muharebe\w*|devlet\w*|kural\w*|kanun\w*|felsefe\w*|destan\w*|bey\w?|sultan\w?|pasa|hz|hazreti|bolge\w*|gol\w?|dag\w?|iklim\w*|akim\w?|kuram\w*|ilke\w*|hormon\w*|hucre\w*|doku\w*|sozlesme\w*|donem\w*|toplam\w*|yontem\w*|olay\w*|yasa(?:si|sina|sinin)?)$/;
function anlYakin(a, b) {
  if (anlEs(a, b)) return true;
  if (Math.min(a.length, b.length) === 2 && !/\d/.test(a + b)) {
    const [x, y] = a.length < b.length ? [a, b] : [b, a];
    return y.startsWith(x) && /^(?:[dt][iu]r|[dt]an|[dt]en|yu|yun|yi|nin|nun|a|e)$/.test(y.slice(2));
  }
  const n = Math.max(a.length, b.length), pay = Math.min(a.length, b.length) >= 9 ? 2 : Math.min(a.length, b.length) >= 5 ? 1 : 0;
  if (!pay || Math.abs(a.length - b.length) > pay || /\d/.test(a + b)) return false;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const y = [i];
    for (let j = 1; j <= b.length; j++) y[j] = Math.min(p[j] + 1, y[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = y;
  }
  return p[b.length] <= pay && n >= 5;
}
const anlDolu = (x) => !ANL_BOS.has(x) || x === "neden";
function anlTut(a, L) {
  const w = anlRakam(stemWords(a.replace(/\(.*?\)/g, " ").replace(/(\S)['’](\S)/g, "$1$2"))).filter(anlDolu);
  if (!w.length) return [0, 0];
  const s = w.reduce((t, x) => t + Math.max(0, ...L.map((y) => x === y ? 1 : anlEs(x, y) ? 0.95 : anlYakin(x, y) ? 0.8 : 0)), 0);
  return [s, s / w.length];
}
function anlNot(q, cevap) {
  const c = String(cevap || "").trim();
  if (!c || /^(bilmiyorum|bilmiyom|pas|geç|hatırlamıyorum|hatırlayamadım|fikrim yok)[ .!]*$/i.test(c)) return 0;
  const roma = (t) => t.replace(/(^|\s)([IVX]{1,4})\.(?=\s)/g, (m, b, r) => b + (ANL_ROMA[r.toLowerCase()] || r)), kes = (t) => t.replace(/([A-ZÇĞİÖŞÜa-zçğıöşü])['’](\S)/g, "$1$2"), dg = (t) => / değil/i.test(q.a) ? t : t.replace(/\S+\s+değil\S*/gi, " "), L = anlRakam(stemWords(roma(dg(c))).concat(/['’]/.test(c) ? stemWords(kes(dg(c))) : [])).filter(anlDolu);
  const bir = (a) => {
    let w = anlRakam(stemWords(roma(a))).filter(anlDolu), z = w.filter((x) => !ANL_GENEL.test(x));
    if (z.length) w = z;
    if (!w.length) return 0;
    const v = w.filter((x) => L.some((y) => anlYakin(x, y)) || (ANL_AD[x] || []).some((y) => L.some((k2) => k2 === y || k2.startsWith(y))) || /\d/.test(x) && L.includes(x)), say = w.filter((x) => /^\d+$/.test(x));
    if (say.length && !say.every((x) => L.includes(x))) return v.length > say.length ? 0.5 : 0;
    return v.length === w.length ? 1 : v.length / w.length >= 0.6 ? 1 : v.length && w.length > 1 && !/\d/.test(a) && v.includes(w[w.length - 1]) && /^\S+ \S+/.test(a) && /[A-ZÇĞİÖŞÜ]\S* [A-ZÇĞİÖŞÜ]/.test(a) ? 1 : v.length ? 0.5 : 0;
  };
  if (q.w && q.w.length) {
    const n = q.w.filter((x) => bir(x) >= 1).length;
    if (n) return n >= q.w.length * 0.6 ? 1 : 0.5;
  }
  if (!q.uz && anlKisa(q.a)) {
    const [s, o] = anlTut(roma(q.a), L);
    if ((q.x || []).some((x) => {
      const [sx, ox] = anlTut(roma(x), L);
      return ox >= 0.75 && (sx > s + 0.03 || o < 0.6 && sx >= s);
    }) || anlZit(anlRakam(stemWords(q.a)).filter(anlDolu), L)) return 0;
    const J = L.join(""), Ja = anlOz(kes(q.a.replace(/\(.*?\)/g, " "))).join("");
    if (Ja.length > 4 && (J.includes(Ja) || (L.length < 2 || L.length !== anlOz(q.a).length) && anlYakin(J, Ja))) return 1;
    const alt = [q.a.replace(/\(.*?\)/g, " "), kes(q.a.replace(/\(.*?\)/g, " "))].concat((q.a.match(/\(([^)]{3,})\)/g) || []).map((x) => x.slice(1, -1))).concat(anlAyri(q.a));
    return Math.max(...alt.map(bir));
  }
  const ilk = q.a.match(/^([^.;:]{3,48})[.;:]\s+\S/), K = anlRakam(anlKel(dg(c))).concat(anlKel(dg(c))), W = anlOz(q.a), k = anlKap(W, K), zt = anlZit(q.uz ? W : anlOz(q.a.split(/[.;,]\s/)[0]), K);
  if ((q.x || []).some((x) => {
    const y = anlKap(anlOz(x), K);
    return y > k + (y >= 0.9 ? 5e-3 : 0.08);
  })) return k >= 0.6 ? 0.5 : 0;
  if (zt) return q.uz && k >= 0.42 ? 0.5 : 0;
  if (!q.uz && ilk && anlKisa(ilk[1]) && bir(ilk[1]) >= 1) return 1;
  return k >= 0.42 ? 1 : k >= 0.2 ? 0.5 : 0;
}
function anlDinle(o) {
  if (!SES_SR) {
    o.bit("", "yok");
    return null;
  }
  sesSus();
  sesBirak();
  anlBirak();
  const D = ANL.rec = { on: true, tam: "", par: "", t: Date.now(), hiz: 0, h: "" }, and = /Android/i.test(navigator.userAgent), metin = () => (D.tam + " " + D.par).replace(/\s+/g, " ").trim();
  const son = () => {
    if (D.son) return;
    D.son = true;
    D.on = false;
    clearInterval(D.iv);
    if (ANL.rec === D) ANL.rec = null;
    if (!D.iptal) o.bit(metin(), D.h);
  };
  const bas = () => {
    if (!D.on) {
      son();
      return;
    }
    const r = D.r = new SES_SR(), t0 = Date.now();
    r.lang = "tr-TR";
    r.interimResults = true;
    r.continuous = !and;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      let s = "";
      for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript + " ";
      D.par = s.replace(/\s+/g, " ").trim();
      D.t = Date.now();
      if (o.ara && D.on) o.ara(metin());
    };
    r.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      D.h = e.error;
      D.on = false;
    };
    r.onend = () => {
      if (D.r !== r) return;
      D.tam = metin();
      D.par = "";
      if (!D.on) {
        son();
        return;
      }
      D.hiz = Date.now() - t0 < 700 ? D.hiz + 1 : 0;
      if (D.hiz > 5) {
        D.h = D.tam ? "" : "no-speech";
        son();
      } else setTimeout(bas, and ? 180 : 40);
    };
    try {
      r.start();
    } catch (e) {
      D.h = "audio-capture";
      D.on = false;
      son();
    }
  };
  D.dur = () => {
    if (!D.on) return;
    D.on = false;
    try {
      D.r.stop();
    } catch (e) {
    }
    setTimeout(son, 900);
  };
  D.birak = () => {
    D.iptal = true;
    D.on = false;
    clearInterval(D.iv);
    try {
      D.r.abort();
    } catch (e) {
    }
    if (ANL.rec === D) ANL.rec = null;
  };
  if (o.sus) D.iv = setInterval(() => {
    if (D.on && metin() && Date.now() - D.t > o.sus) D.dur();
  }, 400);
  bas();
  return D;
}
const anlBirak = () => {
  if (ANL.rec) ANL.rec.birak();
};
const anlMet = (v, n) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n || 320) : "";
function anlAI(sys, soru, tok) {
  return __async(this, null, function* () {
    const t = yield AI.chat([{ role: "system", content: sys }, { role: "user", content: soru }], { json: true, maxTokens: tok || 1400 }), j = parseJSONLoose(t);
    if (!j) throw new Error("bozuk");
    return j;
  });
}
function anlKaynak(R) {
  if (!R.oz) return (R.B ? R.B.f.map((x) => "- ".concat(x[0], ": ").concat(x[1])) : []).concat(R.bil.slice(0, 20).map((q) => "- " + q.expl)).join("\n").slice(0, 3e3);
  const o = R.oz;
  return [o.overview, (o.sections || []).map((b) => "".concat(b.title, ": ").concat((b.points || []).join("; "))).join("\n"), (o.formulas || []).map((f) => "".concat(f.name, ": ").concat(f.formula)).join("\n"), (o.terms || []).map((t) => "".concat(t.term, ": ").concat(t.definition)).join("\n"), "Sık yapılan hatalar: " + (o.mistakes || []).join("; ")].filter(Boolean).join("\n").slice(0, 4500);
}
const anlAcik = (ad) => '"'.concat(ad, '" hakkında ne biliyorsun? Kısaca anlat.');
function anlDegerlendir(S) {
  return __async(this, null, function* () {
    const R = S.R, v = anlFikir(R, S.t), yer = { ai: 0, p: anlPuan(v), dogru: R.f.filter((f, i) => v[i] === 1).map((f) => f.ad || f.ip), yarim: R.f.filter((f, i) => v[i] === 0.5 && f.ad).map((f) => ({ ad: f.ad, ip: f.ip })), eksik: R.f.filter((f, i) => !v[i]).map((f) => ({ ad: f.ad, ip: f.ip })), yanlis: [], ozet: "", soru: null };
    const ek1 = R.f.map((f, i) => [f, v[i]]).filter((x) => x[1] < 1 && x[0].ad).sort((a, b) => b[1] - a[1])[0];
    if (ek1) yer.soru = ek1[0].t === "b" ? { q: ek1[0].q, a: ek1[0].ad } : ek1[0].t === "f" ? { q: "".concat(ek1[0].ad, " nasıl hesaplanır?"), a: "".concat(ek1[0].ip, ". ").concat(ek1[0].not || ""), uz: 1 } : { q: ek1[0].t === "c" ? anlAcik(ek1[0].ad) : '"'.concat(ek1[0].ad, '" ne demek? Bana kısaca açıkla.'), a: ek1[0].ip, uz: 1 };
    if (!AI.ready()) return R.f.length >= 4 ? yer : null;
    try {
      const kay = anlKaynak(R), j = yield anlAI("Sen ".concat(mAd(), ': YKS\'ye hazırlanan bir lise öğrencisinin konu anlatımını dinleyen, dikkatli ve sıcak bir öğretmensin. Öğrenci konuyu sana kendi cümleleriyle anlattı; belki konuşarak anlattı, o yüzden yazım, noktalama ve söyleyiş hatalarını önemseme. Görevin: anlatımın bilgi bakımından doğruluğunu ve kapsamını değerlendirmek. Yalnızca kesin yanlış olan bilgiyi yanlış say; emin değilsen yanlış deme. Lise düzeyinin dışına çıkma. Öğrenciye "sen" diye seslen, sade Türkçe yaz, formülleri düz metinle yaz.\nPuan: 0-100. Doğruluk 50, kapsam 30, açıklık ve örnek 20 puan. Birkaç cümlelik yüzeysel anlatım 40\'ı geçmesin.\nSADECE şu yapıda JSON döndür:\n{"puan":0,"ozet":"iki kısa cümle: anlatımın en iyi yanı ve en önemli eksiği","dogru":["doğru anlattığı bilgi, kısa"],"yanlis":[{"soz":"öğrencinin yanlış sözü","duzelt":"doğrusu, bir cümle"}],"eksik":[{"kavram":"değinmediği önemli kavram","aciklama":"bir cümlelik açıklaması"}],"soru":"eksiğini yoklayan tek ve kısa soru","cevap":"o sorunun kısa cevabı"}\nEn çok 5 doğru, 4 yanlış, 4 eksik yaz. Yanlış yoksa boş dizi bırak.'), "Konu: ".concat(R.k, " (").concat(R.s, ")\n").concat(kay ? "Doğruyu kontrol ederken şu notlardan yararlan (öğrenci bunları görmüyor):\n".concat(kay, "\n") : "", '\nÖğrencinin anlatımı:\n"""').concat(S.t.slice(0, 9e3), '"""'));
      const d = Array.isArray(j.dogru) ? j.dogru.map((x) => anlMet(x)).filter(Boolean).slice(0, 5) : [], y = Array.isArray(j.yanlis) ? j.yanlis.map((x) => ({ soz: anlMet(x && x.soz), duzelt: anlMet(x && x.duzelt) })).filter((x) => x.duzelt).slice(0, 4) : [], e = Array.isArray(j.eksik) ? j.eksik.map((x) => typeof x === "string" ? { ad: anlMet(x, 90), ip: "" } : { ad: anlMet(x && x.kavram, 90), ip: anlMet(x && x.aciklama) }).filter((x) => x.ad).slice(0, 4) : [], p = Math.round(Number(j.puan));
      if (!(p >= 0 && p <= 100) || !d.length && !y.length && !e.length) throw new Error("bozuk");
      return { ai: 1, p, ozet: anlMet(j.ozet, 500), dogru: d, yarim: [], eksik: e, yanlis: y, soru: anlMet(j.soru) && anlMet(j.cevap) ? { q: anlMet(j.soru), a: anlMet(j.cevap), uz: 1 } : yer.soru };
    } catch (e) {
      if (R.f.length < 4) throw e;
      return Object.assign(yer, { hata: /bozuk/.test(String(e && e.message)) ? "Yapay zekâ bu kez düzgün cevap veremedi." : aiErrText(e) });
    }
  });
}
function anlSoruAI(R, n) {
  return __async(this, null, function* () {
    const j = yield anlAI("Sen lise öğretmenisin. YKS'ye hazırlanan öğrenciye sözlü sınavda sorulacak ".concat(n, ' soru hazırla. Sorular şıksız, tek başına anlaşılır, birbirinden farklı ve sesli okununca anlaşılacak kadar kısa olsun; uzun işlem ya da şekil istemesin. Cevabı tek ve kesin olan bilgi, kural, kavram ya da çok kısa hesap sor. Emin olmadığın bilgiyi sorma. Formülleri düz metinle yaz.\nSADECE şu yapıda JSON döndür: {"sorular":[{"soru":"","cevap":"en çok 15 kelime","anahtar":["cevapta mutlaka geçmesi gereken 1-3 sözcük ya da sayı"]}]}'), "Konu: ".concat(R.k, " (").concat(R.s, ")"));
    return (Array.isArray(j.sorular) ? j.sorular : []).map((x, i) => ({ id: "y" + i, q: anlMet(x && x.soru, 260), a: anlMet(x && x.cevap, 260), w: Array.isArray(x && x.anahtar) ? x.anahtar.map((y) => anlMet(String(y), 40)).filter(Boolean).slice(0, 3) : [] })).filter((x) => x.q.length > 8 && x.a).slice(0, n);
  });
}
function anlKaydet(o) {
  DB.d.anl = [Object.assign({ id: newId(), at: Date.now() }, o)].concat(DB.d.anl || []).slice(0, 80);
  if (o.m === "a" && o.p >= 20) bump(dayKey(), "anlat", 1);
  DB.save(true);
}
const anlSon = (s, k, m) => (DB.d.anl || []).find((x) => x.s === s && x.k === k && (!m || x.m === m));
function anlKartla(l) {
  const M = ktStore().mine;
  let n = 0;
  l.forEach((x) => {
    if (!x.on || !x.arka || M.some((c) => c.front === x.on)) return;
    M.push({ id: newId(), front: x.on.slice(0, 200), back: x.arka.slice(0, 400), subject: x.s || "" });
    n++;
  });
  ktDecksCache = null;
  if (n) DB.save(true);
  return n;
}
const anlSatir = (x) => '<li><a class="ex-row" href="#/'.concat(x.m === "s" ? "sozlu" : "anlat", "/").concat(encodeURIComponent(anlKey(x.s, x.k)), '"><span><strong>').concat(esc(x.k), '</strong><span class="hint">').concat(x.m === "s" ? "Sözlü" : "Anlatım", " · ").concat(trDate(dayKey(new Date(x.at))), '</span></span><span class="ex-tot">').concat(x.m === "s" ? "".concat(x.d, "/").concat(x.n) : "".concat(x.p, " puan"), "</span></a></li>");
function anlKonular(s) {
  const L = [], gor = /* @__PURE__ */ new Set(), koy = (k) => {
    const g = topicSlug(s, k);
    if (k && !gor.has(g) && !/genel tekrar|dershane/i.test(k)) {
      gor.add(g);
      L.push(k);
    }
  };
  ["TYT", "AYT", "YDT"].forEach((e) => ((MUF[e] || {})[s] || []).forEach(koy));
  Object.values(libIndex()).filter((t) => t.subject === s).forEach((t) => koy(t.name));
  if (TS.ok) tsTopics().filter((t) => t.subject === s).forEach((t) => koy(t.topic));
  return L;
}
function anlHizli() {
  const o = [], koy = (s, k, n) => {
    if (s && k && s !== "İngilizce" && !/genel tekrar/i.test(k) && !o.some((x) => x[0] === s && x[1] === k)) o.push([s, k, n]);
  };
  todayTopics().slice(0, 4).forEach((t) => koy(t.subject, t.name, "bugün"));
  const T = (DB.d.test || {}).t || {};
  Object.keys(T).filter((k) => k.split("|")[1] && T[k][0] >= 4 && T[k][1] / T[k][0] < 0.6).sort((a, b) => T[a][1] / T[a][0] - T[b][1] / T[b][0]).slice(0, 3).forEach((k) => koy(k.split("|")[0], k.split("|")[1], "zayıf"));
  return o.slice(0, 6);
}
function anlHub() {
  const hz = anlHizli(), subs = (TRACKS[DB.d.profile.track] ? TRACKS[DB.d.profile.track].subjects : SUBJ_ORDER).filter((s) => s !== "İngilizce"), U = ui.anl = ui.anl || { s: hz[0] ? hz[0][0] : "Biyoloji", k: hz[0] ? hz[0][1] : "" };
  if (!subs.includes(U.s)) subs.push(U.s);
  const K = anlKonular(U.s);
  if (!K.includes(U.k)) U.k = K.find((k) => topicSlug(U.s, k) === topicSlug(U.s, U.k)) || K[0] || "";
  const l = DB.d.anl || [], yer = anlYerel(U.s, U.k), a = encodeURIComponent(anlKey(U.s, U.k));
  return '<section class="anl-hub"><div class="anl-k">'.concat(mascotSVG("ok", 92), '<div class="bubble"><p>Bir konuyu bana <strong>kendi cümlelerinle anlat</strong>; neyi doğru bildiğini, neyi atladığını söyleyeyim. İstersen sözlüye kalk, beş soru sorayım.</p></div></div>\n    <div class="block"><div class="two an-2"><div><label class="lbl" for="an-s">Ders</label><select id="an-s">').concat(subs.map((s) => "<option".concat(s === U.s ? " selected" : "", ">").concat(esc(s), "</option>")).join(""), '</select></div><div><label class="lbl" for="an-k">Konu</label><select id="an-k">').concat(K.map((k) => "<option".concat(k === U.k ? " selected" : "", ">").concat(esc(k), "</option>")).join(""), "</select></div></div>\n    ").concat(hz.length ? '<div class="chips anl-hz">'.concat(hz.map(([s, k, n]) => '<button class="fchip'.concat(s === U.s && k === U.k ? " on" : "", '" data-act="an-hz" data-k="').concat(esc(anlKey(s, k)), '">').concat(esc(k), "<small>").concat(n, "</small></button>")).join(""), "</div>") : "", '\n    <div class="row"><a class="btn primary" href="#/anlat/').concat(a, '">Konuyu anlat</a><a class="btn" href="#/sozlu/').concat(a, '">Sözlüye kalk</a></div>\n    <p class="hint">').concat(yer ? AI.ready() ? "Anlatımını yapay zekâ cümle cümle değerlendirir." : "Hesapsız da çalışır: anlatımını konu özetindeki kavramlarla karşılaştırırım. Giriş yaparsan yapay zekâ cümle cümle değerlendirir." : AI.ready() ? "Bu konunun hazır özeti yok; değerlendirmeyi ve soruları yapay zekâ hazırlar." : "Bu konunun hazır özeti yok, yapay zekâ gerekiyor. Giriş yap ya da başka bir konu seç.", "</p></div>\n    ").concat(l.length ? '<section class="block"><div class="block-head"><h2>Son anlattıkların</h2></div><ul class="plist">'.concat(l.slice(0, 8).map(anlSatir).join(""), "</ul></section>") : "", "</section>");
}
function anlHubAfter() {
  if (TS.ok || Retry.wait("sorular")) return;
  tsLoad().then(() => {
    Retry.ok("sorular");
    if (route.page === "asistan" && /^ogretmen/.test(route.arg || "")) render();
  }, () => Retry.fail("sorular", /^asistan$/, anlHubAfter));
}
document.addEventListener("change", (e) => {
  if (e.target.id === "an-s") {
    ui.anl = { s: e.target.value, k: "" };
    render();
    $("#an-s").focus();
  } else if (e.target.id === "an-k") {
    ui.anl.k = e.target.value;
    render();
    $("#an-k").focus();
  }
});
const anlBolKey = (a) => {
  const i = String(a || "").indexOf("|");
  return i > 0 ? [a.slice(0, i), a.slice(i + 1)] : null;
};
const anlTaslak = (v) => {
  try {
    if (v === void 0) return JSON.parse(localStorage.getItem("dersozetim.anlat") || "null");
    if (v) localStorage.setItem("dersozetim.anlat", JSON.stringify(v));
    else localStorage.removeItem("dersozetim.anlat");
  } catch (e) {
  }
  return null;
};
function anlatView() {
  const b = anlBolKey(route.arg);
  if (!b || !b[1]) return '<a class="back" href="#/asistan/ogretmen">'.concat(I.back, "Öğretmen</a>").concat(emptyBlock("Önce bir konu seç", "", '<a class="btn primary" href="#/asistan/ogretmen">Konu seç</a>'));
  if (!ANL.s || ANL.s.key !== route.arg) {
    const t = anlTaslak();
    ANL.s = { key: route.arg, s: b[0], k: b[1], t: t && t.key === route.arg ? t.t : "", R: null, r: null, bas: 0, m: 0 };
  }
  return '<a class="back" href="#/asistan/ogretmen">'.concat(I.back, 'Öğretmen</a><header class="page-head kmp-h"><h1>').concat(esc(b[1]), '</h1></header><p class="sub">').concat(esc(b[0]), " · Sen anlatıyorsun, ").concat(esc(mAd()), ' dinliyor</p><div id="anl"></div>');
}
VIEWS.anlat = anlatView;
anlatView.after = () => {
  const S = ANL.s, b = anlBolKey(route.arg);
  if (!b || !S) return;
  anlCiz();
  if (!S.R) anlRef(S.s, S.k).then((R) => {
    S.R = R;
    if (ANL.s === S && route.page === "anlat") {
      S.sf = anlFikir(R, S.t);
      anlDurum();
    }
  });
};
function anlCiz() {
  const S = ANL.s, el = $("#anl");
  if (!el) return;
  if (S.r) {
    el.innerHTML = anlSonuc(S);
    return;
  }
  el.innerHTML = '<div class="anl-k"><div class="anl-m">'.concat(mascotSVG(S.is ? "think" : "ok", 96), '</div><div class="bubble" id="an-b" role="status"><p>').concat(S.is ? "Anlattıklarını düşünüyorum…" : S.t ? "Kaldığın yerden devam et, dinliyorum." : "Ben ".concat(esc(S.k), " konusunu hiç bilmiyormuşum gibi anlat. Önce ne olduğunu, sonra nelere bağlı olduğunu ya da nerede karşımıza çıktığını söyle."), '</p></div></div>\n    <div class="anl-y"><textarea id="an-t" rows="8" maxlength="12000" aria-label="Anlatımın" placeholder="Yaz ya da mikrofona dokunup konuş. Kitaba bakmadan, bir arkadaşına anlatır gibi."').concat(S.is ? " disabled" : "", ">").concat(esc(S.t), '</textarea><div class="anl-alt">').concat(SES_SR ? '<button class="btn'.concat(ANL.rec ? " on" : "", '" data-act="an-mik">').concat(SES_MIK, "<span>").concat(ANL.rec ? "Dinlemeyi bitir" : "Konuşarak anlat", "</span></button>") : "", '<span class="hint" id="an-say"></span><button class="link sm" data-act="an-ipucu" id="an-ip" hidden>İpucu ver</button></div></div>\n    <p class="err" id="an-e" role="alert"></p><div class="row"><button class="btn primary" data-act="an-bit"').concat(S.is ? " disabled" : "", ">").concat(S.is ? '<span class="spinner" aria-hidden="true"></span>Değerlendiriliyor' : "Değerlendir", '</button><a class="btn" href="#/sozlu/').concat(encodeURIComponent(S.key), '">Sözlüye kalk</a></div>').concat(SES_SR ? '<p class="hint">Sesini yazıya tarayıcın çevirir, ses kaydı tutulmaz. Yazıyı değerlendirmeden önce düzeltebilirsin.</p>' : "");
  anlDurum();
  const t = $("#an-t");
  t.addEventListener("input", () => {
    S.t = t.value;
    S.bas = S.bas || Date.now();
    anlDegisti();
  });
}
function anlDegisti() {
  const S = ANL.s;
  clearTimeout(S.zm);
  S.zm = setTimeout(() => {
    anlTaslak(S.t.trim() ? { key: S.key, t: S.t } : null);
    if (S.R && ANL.s === S) anlTepki();
    anlDurum();
  }, 350);
}
function anlDurum() {
  const S = ANL.s, el = $("#an-say"), n = (S.t.match(/\S+/g) || []).length;
  if (!el) return;
  const v = S.R && S.R.f.length >= 4 ? anlFikir(S.R, S.t) : null, d = v ? v.filter((x) => x === 1).length : 0;
  el.textContent = "".concat(n, " kelime").concat(v && n > 7 ? ", ".concat(v.length, " ana fikirden ").concat(d, " tanesi") : "");
  const ip = $("#an-ip");
  if (ip) ip.hidden = !v || d === v.length || !!S.is;
}
function anlTepki() {
  const S = ANL.s, v = anlFikir(S.R, S.t), y = S.R.f.findIndex((f, i) => v[i] === 1 && (S.sf || [])[i] !== 1 && f.ad);
  S.sf = v;
  if (y < 0) return;
  const b = $("#an-b");
  if (b) b.innerHTML = "<p>".concat(["Tamam", "Anladım", "Güzel", "Hımm, peki"][v.filter((x) => x === 1).length % 4], ", <strong>").concat(esc(S.R.f[y].ad), "</strong> kısmını aldım. Devam et.</p>");
  const m = $(".anl-m");
  if (m) m.innerHTML = mascotSVG("happy", 96);
}
function anlIpucu() {
  const S = ANL.s, v = anlFikir(S.R, S.t), l = S.R.f.map((f2, i) => [f2, v[i], i]).filter((x) => x[1] < 1);
  if (!l.length) return;
  const f = l[(S.ip = (S.ip || 0) + 1) % l.length][0], t = f.t === "b" ? f.q : f.t === "f" ? "".concat(f.ad, " nasıl hesaplanır, ondan bahseder misin?") : f.t === "t" ? 'Peki "'.concat(f.ad, '" ne demek?') : f.t === "c" ? 'Peki "'.concat(f.ad, '" hakkında ne söyleyebilirsin?') : '"'.concat(f.b, '" kısmını da anlatır mısın?');
  const b = $("#an-b");
  if (b) b.innerHTML = "<p>".concat(esc(t), "</p>");
  const m = $(".anl-m");
  if (m) m.innerHTML = mascotSVG("think", 96);
  if (S.m) sesOku(t);
}
function anlMik() {
  const S = ANL.s;
  if (ANL.rec) {
    ANL.rec.dur();
    return;
  }
  sesAc();
  const on = S.t.trim() ? S.t.trim() + " " : "", yaz = (t) => {
    S.t = on + (on ? t : t.charAt(0).toLocaleUpperCase("tr") + t.slice(1));
    S.bas = S.bas || Date.now();
    const a = $("#an-t");
    if (a && ANL.s === S) {
      a.value = S.t;
      a.scrollTop = a.scrollHeight;
    }
    anlDegisti();
  };
  S.m = 1;
  const dug = (v) => {
    const b = $('[data-act="an-mik"]');
    if (b) {
      b.classList.toggle("on", v);
      $("span", b).textContent = v ? "Dinlemeyi bitir" : "Konuşarak anlat";
    }
  };
  anlDinle({ ara: yaz, bit: (t, h) => {
    if (t) yaz(t);
    dug(false);
    if (h && ANL.s === S && route.page === "anlat") $("#an-e").textContent = h === "no-speech" ? "Seni duyamadım. Mikrofona biraz daha yakın konuş." : SES_HATA[h] || "Şu an dinleyemiyorum.";
  } });
  if (ANL.rec) {
    dug(true);
    $("#an-e").textContent = "";
  }
}
function anlBitir() {
  return __async(this, null, function* () {
    const S = ANL.s;
    if (S.is) return;
    if (ANL.rec) {
      ANL.rec.dur();
      for (let i = 0; i < 30 && ANL.rec; i++) yield new Promise((r2) => setTimeout(r2, 50));
    }
    const n = anlKel(S.t).length;
    if (n < 20) {
      $("#an-e").textContent = "Biraz daha anlat; değerlendirebilmem için en az birkaç cümle gerekiyor.";
      return;
    }
    if (!S.R) S.R = yield anlRef(S.s, S.k);
    if (!AI.ready() && S.R.f.length < 4) {
      aiNeed();
      return;
    }
    S.is = 1;
    anlCiz();
    let r = null, h = "";
    try {
      r = yield anlDegerlendir(S);
    } catch (e) {
      h = /bozuk/.test(String(e && e.message)) ? "Yapay zekâ düzgün cevap veremedi. Tekrar dene." : aiErrText(e);
    }
    S.is = 0;
    if (!r) {
      if (ANL.s === S && route.page === "anlat") {
        anlCiz();
        $("#an-e").textContent = h || "Değerlendiremedim. Tekrar dene.";
      }
      return;
    }
    S.r = r;
    r.once = (anlSon(S.s, S.k, "a") || {}).p;
    const dk = S.bas ? (Date.now() - S.bas) / 6e4 : 0;
    if (dk >= 2 && !sureNow()) logWork(Math.min(30, dk), { s: S.s, k: S.k });
    S.bas = 0;
    anlKaydet({ s: S.s, k: S.k, m: "a", p: r.p, ai: r.ai, e: r.eksik.map((x) => x.ad).filter(Boolean).slice(0, 6) });
    anlTaslak(null);
    if (ANL.s === S && route.page === "anlat") {
      anlCiz();
      window.scrollTo(0, 0);
      if (S.m && r.ozet) sesOku(r.ozet);
    }
  });
}
function anlSonuc(S) {
  const r = S.r, f = r.once != null ? r.p - r.once : null, kart = r.eksik.concat(r.yarim).filter((x) => x.ad && x.ip), soz = r.ozet || (r.p >= 80 ? "Konunun ana fikirlerinin çoğuna değindin." : r.p >= 50 ? "İskelet yerinde. Aşağıdaki kavramları da ekleyince anlatımın tamamlanır." : "Başlangıç için iyi. Özete bir göz at, sonra bir kez daha anlat; ikincisi hep daha iyi olur.");
  const li = (l, c, h) => l.length ? '<section class="block anl-b '.concat(c, '"><h2>').concat(h, "</h2><ul>").concat(l.join(""), "</ul></section>") : "";
  return '<div class="anl-k"><div class="anl-m">'.concat(mascotSVG(r.p >= 50 ? "happy" : "think", 96), '</div><div class="bubble"><p class="anl-p"><strong>').concat(r.p, "</strong> puan").concat(f ? '<span class="delta '.concat(f > 0 ? "up" : "down", '">').concat(f > 0 ? "+" : "").concat(f, "</span>") : "", "</p><p>").concat(esc(soz), "</p></div></div>\n    ").concat(r.ai ? "" : '<p class="hint anl-n">'.concat(r.hata ? esc(r.hata) + " " : "", "Bu bir kavram kontrolü: anlattıklarını konu özetindeki bilgilerle karşılaştırdım. Yanlış kurulmuş bir cümleyi yakalayamam.</p>"), "\n    ").concat(li(r.yanlis.map((x) => "<li>".concat(x.soz ? "<q>".concat(esc(x.soz), "</q>") : "", "<span>").concat(esc(x.duzelt), "</span></li>")), "yan", "Düzeltmen gerekenler"), "\n    ").concat(li(r.dogru.slice(0, 10).map((x) => "<li>".concat(esc(x), "</li>")), "dog", "Doğru anlattıkların"), "\n    ").concat(li(r.yarim.slice(0, 6).map((x) => "<li><strong>".concat(esc(x.ad), "</strong><span>").concat(esc(x.ip), "</span></li>")), "yar", "Adı geçti, açıklaması eksik"), "\n    ").concat(li(r.eksik.slice(0, 8).map((x) => "<li>".concat(x.ad ? "<strong>".concat(esc(x.ad), "</strong>") : "", "<span>").concat(esc(x.ip), "</span></li>")), "eks", "Değinmediklerin"), "\n    ").concat(r.soru ? '<section class="block"><h2>'.concat(esc(mAd()), " soruyor</h2><p>").concat(esc(r.soru.q), "</p>").concat(S.c ? '<p class="anl-c"><span class="hint">Cevabın</span>'.concat(esc(S.c), '</p><p class="anl-v v').concat(S.v === 0.5 ? "y" : S.v, '"><strong>').concat({ 1: "Doğru.", 0.5: "Eksik kaldı.", 0: "Olmadı." }[S.v], "</strong> ").concat(esc(r.soru.a), "</p>") : '<div class="anl-cv"><input class="input" id="an-c" maxlength="400" placeholder="Cevabını yaz" aria-label="Cevabın" autocomplete="off">'.concat(SES_SR ? '<button class="icon-btn" data-act="an-cmik" aria-label="Sesle cevapla">'.concat(SES_MIK, "</button>") : "", '<button class="btn" data-act="an-cevap">Cevapla</button></div>'), "</section>") : "", '\n    <div class="row"><button class="btn primary" data-act="an-yeniden">Anlatımı geliştir</button><a class="btn" href="#/sozlu/').concat(encodeURIComponent(S.key), '">Sözlüye kalk</a>').concat(kart.length ? '<button class="btn" data-act="an-kart"'.concat(S.krt ? " disabled" : "", ">").concat(S.krt ? "Kartlara eklendi" : "Eksikleri karta çevir", "</button>") : "").concat(S.R.slug ? '<a class="btn" href="#/konu/'.concat(encodeURIComponent(S.R.slug), '">Özeti oku</a>') : "", '</div>\n    <details class="anl-d"><summary>Anlatımın</summary><p>').concat(esc(S.t), "</p></details>");
}
function sozluView() {
  const b = anlBolKey(route.arg);
  if (!b || !b[1]) return anlatView();
  if (!ANL.z || ANL.z.key !== route.arg) ANL.z = { key: route.arg, s: b[0], k: b[1], hal: "bas", L: [], i: 0, ses: !!SES_SR && ttsOk(), n: 5 };
  return '<a class="back" href="#/asistan/ogretmen">'.concat(I.back, 'Öğretmen</a><header class="page-head kmp-h"><h1>').concat(esc(b[1]), '</h1></header><p class="sub">').concat(esc(b[0]), ' · Sözlü sınav</p><div id="szl"></div>');
}
VIEWS.sozlu = sozluView;
sozluView.after = () => {
  if (ANL.z && anlBolKey(route.arg)) szCiz();
};
const szAcik = (Z) => ANL.z === Z && route.page === "sozlu" && !!$("#szl");
function szCiz() {
  const Z = ANL.z, el = $("#szl");
  if (!el) return;
  const kb = (m, h) => '<div class="anl-k"><div class="anl-m">'.concat(mascotSVG(m, 96), '</div><div class="bubble" role="status">').concat(h, "</div></div>");
  if (Z.hal === "bas") {
    const o = anlSon(Z.s, Z.k, "s");
    el.innerHTML = "".concat(kb("ok", "<p>".concat(o ? "Geçen sefer ".concat(o.n, " sorudan ").concat(o.d, " tanesini bildin. Hazırsan yeniden başlayalım.") : "Kısa kısa sorular soracağım. Bilmediğini söylemekten çekinme; cevabını hemen ardından söylerim.", "</p>")), '<div class="block"><p class="lbl">Kaç soru?</p><div class="seg small">').concat([3, 5, 10].map((n) => '<button class="seg-b'.concat(Z.n === n ? " on" : "", '" data-act="sz-n" data-n="').concat(n, '">').concat(n, "</button>")).join(""), "</div>").concat(SES_SR && ttsOk() ? '<label class="switch-row"><input type="checkbox" id="sz-ses"'.concat(Z.ses ? " checked" : "", '><span><strong>Sesli sınav</strong><span class="hint">Soruyu okurum, sen konuşarak cevaplarsın. Yazarak da cevaplayabilirsin.</span></span></label>') : "", '<p class="err" id="sz-e" role="alert"></p><div class="row"><button class="btn primary" data-act="sz-bas"').concat(Z.is ? " disabled" : "", ">").concat(Z.is ? '<span class="spinner" aria-hidden="true"></span>Sorular hazırlanıyor' : "Başla", "</button></div></div>");
    return;
  }
  if (Z.hal === "son") {
    el.innerHTML = szSonuc(Z);
    return;
  }
  if (Z.hal === "bak") {
    el.innerHTML = kb("think", "<p>Cevaplarına bir kez daha bakıyorum…</p>") + '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Sonuç hazırlanıyor</span></div>';
    return;
  }
  const q = Z.L[Z.i], bit = q.v !== void 0;
  el.innerHTML = '<div class="kt-prog"><span style="width:'.concat(Math.round((Z.i + (bit ? 1 : 0)) / Z.L.length * 100), '%"></span></div><p class="hint">').concat(Z.i + 1, ". soru, toplam ").concat(Z.L.length, "</p>").concat(kb(!bit ? "ok" : q.v === 1 ? "happy" : "think", '<p class="sz-q">'.concat(esc(q.q), "</p>")), "\n    ").concat(!bit ? '<div class="anl-y"><textarea id="sz-t" rows="3" maxlength="1200" aria-label="Cevabın" placeholder="'.concat(Z.ses ? "Konuş ya da yaz" : "Cevabını yaz", '">').concat(esc(q.c || ""), '</textarea><div class="anl-alt">').concat(SES_SR ? '<button class="btn" data-act="sz-mik">'.concat(SES_MIK, "<span>Konuş</span></button>") : "", '<span class="hint" id="sz-d" role="status"></span>').concat(ttsOk() ? '<button class="link sm" data-act="sz-oku">Tekrar oku</button>' : "", '</div></div><p class="err" id="sz-e" role="alert"></p><div class="row"><button class="btn primary" data-act="sz-cevap">Cevabım bu</button><button class="btn" data-act="sz-pas">Bilmiyorum</button></div>') : '<section class="block"><p class="anl-c"><span class="hint">Cevabın</span>'.concat(q.c ? esc(q.c) : "Boş geçtin", '</p><p class="anl-v v').concat(q.v === 0.5 ? "y" : q.v, '"><strong>').concat({ 1: "Doğru.", 0.5: "Yaklaştın.", 0: q.c ? "Olmadı." : "" }[q.v], "</strong> ").concat(esc(q.a), "</p>").concat(q.c ? '<button class="link sm" data-act="sz-don">'.concat(q.v === 1 ? "Aslında bilemedim" : "Doğru bildim, beni yanlış anladın", "</button>") : "", '</section><div class="row"><button class="btn primary" data-act="sz-ileri">').concat(Z.i + 1 < Z.L.length ? "Sıradaki soru" : "Sonucu gör", "</button></div>"));
  const t = $("#sz-t");
  if (t) {
    t.addEventListener("input", () => {
      q.c = t.value;
    });
    t.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        ACT["sz-cevap"]();
      }
    });
  } else {
    const b = $('[data-act="sz-ileri"]');
    if (b) b.focus({ preventScroll: true });
  }
}
function szBasla() {
  return __async(this, null, function* () {
    const Z = ANL.z;
    if (Z.is) return;
    if (Z.ses) sesAc();
    Z.is = 1;
    szCiz();
    const R = Z.R = Z.R || (yield anlRef(Z.s, Z.k));
    let L = anlSorular(R, Z.n), h = "";
    if (L.length < Math.min(3, Z.n)) {
      if (!AI.ready()) {
        Z.is = 0;
        if (szAcik(Z)) szCiz();
        aiNeed();
        return;
      }
      try {
        L = yield anlSoruAI(R, Z.n);
      } catch (e) {
        h = /bozuk/.test(String(e && e.message)) ? "Sorular hazırlanamadı. Tekrar dene." : aiErrText(e);
      }
    }
    Z.is = 0;
    if (!szAcik(Z)) return;
    if (L.length < 3) {
      szCiz();
      $("#sz-e").textContent = h || "Bu konu için yeterli soru bulamadım. Başka bir konu dene.";
      return;
    }
    anlSoruldu(R.key, L.map((q) => q.id));
    Object.assign(Z, { L, i: 0, hal: "sor", t0: Date.now(), say: 0 });
    szSor();
  });
}
function szSor() {
  const Z = ANL.z, q = Z.L[Z.i];
  szCiz();
  if (!Z.ses) {
    const t = $("#sz-t");
    if (t) t.focus({ preventScroll: true });
    return;
  }
  $("#sz-d").textContent = "Soruyu okuyorum";
  sesOku(q.q, () => {
    if (szAcik(Z) && Z.L[Z.i] === q && q.v === void 0 && !document.hidden) szDinle();
  });
}
function szDinle() {
  const Z = ANL.z, q = Z.L[Z.i], d = $("#sz-d"), b = $('[data-act="sz-mik"]');
  if (ANL.rec) {
    ANL.rec.dur();
    return;
  }
  const el = $("#sz-t");
  if (!el) return;
  if (b) {
    b.classList.add("on");
    $("span", b).textContent = "Bitir";
  }
  if (d) d.textContent = "Dinliyorum";
  const on = (q.c || "").trim() ? q.c.trim() + " " : "";
  anlDinle({ sus: 2600, ara: (t) => {
    q.c = on + t;
    const e = $("#sz-t");
    if (e && Z.L[Z.i] === q) e.value = q.c;
  }, bit: (t, h) => {
    if (!szAcik(Z) || Z.L[Z.i] !== q || q.v !== void 0) return;
    const y = $('[data-act="sz-mik"]');
    if (y) {
      y.classList.remove("on");
      $("span", y).textContent = "Konuş";
    }
    const z = $("#sz-d");
    if (z) z.textContent = "";
    if (t) {
      q.c = on + t;
      szNot();
    } else {
      const e = $("#sz-e");
      if (e) e.textContent = h && h !== "no-speech" ? SES_HATA[h] || "Şu an dinleyemiyorum. Yazarak cevapla." : "Seni duyamadım. Mikrofona dokunup tekrar söyle ya da yaz.";
      if (h && h !== "no-speech") Z.ses = false;
    }
  } });
}
function szNot(pas) {
  const Z = ANL.z, q = Z.L[Z.i];
  if (!q || q.v !== void 0) return;
  anlBirak();
  sesSus();
  if (pas) q.c = "";
  q.c = (q.c || "").trim();
  q.v = anlNot(q, q.c);
  szCiz();
  if (!Z.ses) return;
  sesOku(q.v === 1 ? "Doğru." : "".concat(q.c ? q.v ? "Yaklaştın." : "Olmadı." : "Önemli değil.", " ").concat(q.a), () => {
    if (szAcik(Z) && Z.L[Z.i] === q && !document.hidden) setTimeout(() => {
      if (szAcik(Z) && Z.L[Z.i] === q && Z.ses) szIleri();
    }, 900);
  });
}
function szAI(Z) {
  return __async(this, null, function* () {
    const L = Z.L.filter((q) => q.c && !q.el && (q.uz || !anlKisa(q.a) || q.v < 1));
    if (!L.length || !AI.ready()) return;
    const k = new AbortController(), z = setTimeout(() => k.abort(), 25e3);
    try {
      const t = yield AI.chat([{ role: "system", content: 'Sen YKS\'ye hazırlanan bir öğrenciye sözlü sınav yapan, adil bir öğretmensin. Cevaplar konuşmadan yazıya çevrildi; yazım, ek ve söyleyiş hatalarını önemseme. Beklenen cevapla aynı anlama gelen her ifadeyi doğru say. v: 1 doğru, 0.5 eksik, 0 yanlış. not: eksik ya da yanlışsa nedenini "sen" diye seslenerek en çok 12 kelimeyle yaz, doğruysa boş bırak.\nSADECE şu yapıda JSON döndür: {"sonuc":[{"n":1,"v":1,"not":""}]}' }, { role: "user", content: "Konu: ".concat(Z.k, " (").concat(Z.s, ")\n\n") + L.map((q, i) => "".concat(i + 1, ". Soru: ").concat(q.q, "\nBeklenen cevap: ").concat(q.a, "\nÖğrencinin cevabı: ").concat(q.c.slice(0, 700))).join("\n\n") }], { json: true, maxTokens: 900, signal: k.signal }), j = parseJSONLoose(t);
      (j && Array.isArray(j.sonuc) ? j.sonuc : []).forEach((x) => {
        const q = L[Math.round(Number(x && x.n)) - 1], v = Number(x && x.v);
        if (q && (v === 0 || v === 0.5 || v === 1)) {
          q.v = v;
          q.not = v < 1 ? anlMet(x.not, 180) : "";
          Z.ai = 1;
        }
      });
    } catch (e) {
    } finally {
      clearTimeout(z);
    }
  });
}
const szDogru = (Z) => Math.round(Z.L.reduce((a, q) => a + q.v, 0));
function szKaydet(Z) {
  const n = Z.L.length, d = szDogru(Z), b = Z.L.filter((q) => q.c).length;
  if (!b) return;
  const T = ts().t, a = T[Z.R.key] = T[Z.R.key] || [0, 0];
  if (Z.kid) {
    const x = (DB.d.anl || []).find((y) => y.id === Z.kid);
    a[1] = Math.max(0, Math.min(a[0], a[1] + d - Z.d0));
    if (x) {
      x.d = d;
      x.p = Math.round(d / n * 100);
    }
    DB.save(true);
  } else {
    const dk = (Date.now() - Z.t0) / 6e4;
    bump(dayKey(), "test", b);
    a[0] += n;
    a[1] += d;
    if (dk >= 2 && !sureNow()) logWork(Math.min(30, dk), { s: Z.s, k: Z.k, t: "s", n: b });
    Z.kid = newId();
    anlKaydet({ id: Z.kid, s: Z.s, k: Z.k, m: "s", n, d, p: Math.round(d / n * 100) });
  }
  Z.d0 = d;
}
function szIleri() {
  return __async(this, null, function* () {
    const Z = ANL.z;
    anlBirak();
    sesSus();
    if (Z.hal !== "sor") return;
    if (Z.i + 1 < Z.L.length) {
      Z.i++;
      szSor();
      return;
    }
    Z.hal = "bak";
    szCiz();
    yield szAI(Z);
    Z.hal = "son";
    szKaydet(Z);
    if (!szAcik(Z)) return;
    const n = Z.L.length, d = szDogru(Z);
    szCiz();
    window.scrollTo(0, 0);
    if (Z.ses) sesOku("Sözlü bitti. ".concat(n, " sorudan ").concat(d, " tanesini bildin."));
  });
}
function szSonuc(Z) {
  const n = Z.L.length, d = szDogru(Z), y = Z.L.filter((q) => q.v < 1);
  return '<div class="anl-k"><div class="anl-m">'.concat(mascotSVG(d >= n / 2 ? "happy" : "think", 96), '</div><div class="bubble"><p class="anl-p"><strong>').concat(d, "/").concat(n, "</strong> doğru</p><p>").concat(d === n ? "Hepsini bildin. Bu konuyu bir hafta sonra yeniden soralım." : d >= n * 0.6 ? "Konuya hâkimsin. Bilemediklerini karta çevir, yarın yeniden sorulsun." : "Özete bir göz atıp tekrar gelirsen farkı göreceksin.", '</p></div></div>\n    <section class="block"><ol class="sz-l">').concat(Z.L.map((q, i) => '<li class="v'.concat(q.v === 0.5 ? "y" : q.v, '"><strong>').concat(esc(q.q), "</strong><span>").concat(q.c ? esc(q.c) : "Boş geçtin", "</span>").concat(q.v < 1 ? '<span class="sz-a">'.concat(esc(q.a), "</span>").concat(q.not ? "<span>".concat(esc(q.not), "</span>") : "").concat(q.c ? '<button class="link sm" data-act="sz-say" data-i="'.concat(i, '">Doğru say</button>') : "") : "", "</li>")).join(""), '</ol></section>\n    <div class="row"><button class="btn primary" data-act="sz-yeni">Yeni sözlü</button>').concat(y.length ? '<button class="btn" data-act="sz-kart"'.concat(Z.krt ? " disabled" : "", ">").concat(Z.krt ? "Kartlara eklendi" : "Bilemediklerimi karta çevir", "</button>") : "", '<a class="btn" href="#/anlat/').concat(encodeURIComponent(Z.key), '">Konuyu anlat</a></div>');
}
Object.assign(ACT, {
  "an-hz": (el) => {
    const [s, k] = anlBolKey(el.dataset.k);
    ui.anl = { s, k };
    render();
  },
  "an-mik": () => anlMik(),
  "an-ipucu": () => anlIpucu(),
  "an-bit": () => anlBitir(),
  "an-yeniden": () => {
    const S = ANL.s;
    Object.assign(S, { r: null, c: "", v: void 0, krt: 0 });
    sesSus();
    anlCiz();
    const t = $("#an-t");
    t.focus();
    t.setSelectionRange(t.value.length, t.value.length);
  },
  "an-kart": (el) => {
    const S = ANL.s, n = anlKartla(S.r.eksik.concat(S.r.yarim).map((x) => ({ on: x.ad, arka: x.ip, s: S.s })));
    S.krt = 1;
    el.disabled = true;
    el.textContent = "Kartlara eklendi";
    toast(n ? "".concat(n, " kart eklendi.") : "Bu kartlar zaten var.", { label: "Kartlara git", fn: () => go("#/kartlar/mine") });
  },
  "an-cevap": () => {
    const S = ANL.s, c = ($("#an-c") || {}).value || "";
    if (!c.trim()) {
      $("#an-c").focus();
      return;
    }
    anlBirak();
    S.c = c.trim();
    S.v = anlNot(S.r.soru, S.c);
    anlCiz();
    if (S.m) sesOku("".concat(S.v === 1 ? "Doğru." : S.v ? "Eksik kaldı." : "Olmadı.", " ").concat(S.v === 1 ? "" : S.r.soru.a));
  },
  "an-cmik": (el) => {
    if (ANL.rec) {
      ANL.rec.dur();
      return;
    }
    sesAc();
    el.classList.add("on");
    anlDinle({ sus: 2600, ara: (t) => {
      const i = $("#an-c");
      if (i) i.value = t;
    }, bit: (t, h) => {
      el.classList.remove("on");
      const i = $("#an-c");
      if (t && i) {
        i.value = t;
        ACT["an-cevap"]();
      } else if (h) toast(h === "no-speech" ? "Seni duyamadım." : SES_HATA[h] || "Şu an dinleyemiyorum.");
    } });
  },
  "sz-n": (el) => {
    ANL.z.n = Number(el.dataset.n);
    szCiz();
  },
  "sz-bas": () => {
    const c = $("#sz-ses");
    if (c) ANL.z.ses = c.checked;
    szBasla();
  },
  "sz-mik": () => {
    sesSus();
    szDinle();
  },
  "sz-oku": () => {
    const Z = ANL.z;
    anlBirak();
    sesAc();
    sesOku(Z.L[Z.i].q);
  },
  "sz-cevap": () => {
    const Z = ANL.z, q = Z.L[Z.i], t = $("#sz-t");
    if (t) q.c = t.value;
    if (!(q.c || "").trim()) {
      $("#sz-e").textContent = 'Bir şey söyle ya da yaz. Bilmiyorsan "Bilmiyorum"a dokun.';
      return;
    }
    szNot();
  },
  "sz-pas": () => szNot(1),
  "sz-ileri": () => szIleri(),
  "sz-don": () => {
    const q = ANL.z.L[ANL.z.i];
    q.v = q.v === 1 ? 0 : 1;
    q.el = 1;
    sesSus();
    szCiz();
  },
  "sz-say": (el) => {
    const Z = ANL.z, q = Z.L[+el.dataset.i];
    if (!q || Z.hal !== "son") return;
    q.v = 1;
    q.el = 1;
    szKaydet(Z);
    szCiz();
    toast("Doğru saydım. Sonucun güncellendi.");
  },
  "sz-yeni": () => {
    const Z = ANL.z;
    Object.assign(Z, { hal: "bas", L: [], i: 0, krt: 0, kid: "", d0: 0, ai: 0 });
    szCiz();
  },
  "sz-kart": (el) => {
    const Z = ANL.z, n = anlKartla(Z.L.filter((q) => q.v < 1).map((q) => ({ on: q.q, arka: q.a, s: Z.s })));
    Z.krt = 1;
    el.disabled = true;
    el.textContent = "Kartlara eklendi";
    toast(n ? "".concat(n, " kart eklendi.") : "Bu kartlar zaten var.", { label: "Kartlara git", fn: () => go("#/kartlar/mine") });
  }
});
window.addEventListener("hashchange", () => {
  if (ANL.rec) anlBirak();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && ANL.rec) ANL.rec.dur();
});
const anlLinks = (s, k) => !s || isTeacher() || s === "İngilizce" || /genel tekrar|dershane/i.test(k) ? "" : '<a class="btn sm" href="#/anlat/'.concat(encodeURIComponent(anlKey(s, k)), '">').concat(I.chat).concat(esc(mAd("e")), ' anlat</a><a class="btn sm" href="#/sozlu/').concat(encodeURIComponent(anlKey(s, k)), '">Sözlüye kalk</a>');
