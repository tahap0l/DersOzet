/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const HD = { l: null, T: null, m: {}, err: "", n: 30, arg: "", f: { q: "", lv: "l", pt: null, ku: "", sh: "", so: "yuksek" } };
const HD_PT = ["SAY", "EA", "SOZ", "DIL", "TYT"], HD_SET = { SAY: "AYT-SAY", EA: "AYT-EA", SOZ: "AYT-SOZ", DIL: "YDT" }, HD_TYT = ["tur", "sos", "mat", "fen"];
const HD_KU = [["", "Bütün kurumlar"], ["0", "Devlet"], ["1", "Vakıf"], ["b", "Vakıf, burslu"], ["i", "Vakıf, indirimli"], ["2", "KKTC"], ["3", "Yurt dışı"]];
const HD_SO = [["yuksek", "Taban puanı yüksek olan"], ["dusuk", "Taban puanı düşük olan"], ["yakin", "Puanıma en yakın"]];
const hdL = () => Array.isArray(DB.d.hedef) ? DB.d.hedef : DB.d.hedef = [];
const hdG = () => hdL()[0] || null;
const hdKeys = (t) => Object.keys(PN_K[t]).filter((k) => k !== "b");
const hdSira = (t, m) => m ? pnRankFmt(pnRank(t, m)) : "–";
const hdNetY = (n) => (Math.round(n * 4) / 4).toLocaleString("tr", { maximumFractionDigits: 2 });
function hdNet(t) {
  const n = {}, al = (set, keys2) => {
    const l = examsOf(set).slice(0, 3).map(pnTestNet);
    keys2.forEach((k) => {
      const v = l.map((x) => x[k]).filter((x) => x != null);
      if (v.length) n[k] = v.reduce((a2, b2) => a2 + b2, 0) / v.length;
    });
    return l.length;
  };
  const a = al("TYT", HD_TYT), b = t === "TYT" ? 0 : al(HD_SET[t], PN_AREA[t]), keys = hdKeys(t);
  let kaynak = keys.some((k) => n[k] != null) ? "deneme" : "";
  if (!kaynak && keys.some((k) => Number((DB.d.calc || {}).nets && DB.d.calc.nets[k]))) {
    keys.forEach((k) => {
      n[k] = pnNet(k);
    });
    kaynak = "elle";
  }
  return { n, kaynak, say: [a, b], tam: keys.every((k) => n[k] != null) };
}
const hdObp = () => Math.max(50, Math.min(100, Number(pnState().obp) || 0)) * 0.6;
function hdPlan(t, nets, hedef, kap) {
  const K = PN_K[t], keys = hdKeys(t), mx = (k) => PN_TESTS[k][1], n = (k) => Math.max(0, nets[k] || 0), taban = K.b + hdObp(), yuv = (v) => Math.ceil(v * 4 - 1e-6) / 4;
  if (keys.some((k) => nets[k] == null)) {
    const s2 = Math.max(0, (hedef - taban) / keys.reduce((a, k) => a + K[k] * mx(k), 0));
    return { taban, puan: null, fark: null, s: s2, sigmaz: s2 > 1, l: keys.map((k) => ({ k, n: nets[k] == null ? null : n(k), h: Math.min(mx(k), Math.max(n(k), yuv(s2 * mx(k)))), max: mx(k), ac: true })) };
  }
  const puan = taban + keys.reduce((a, k) => a + K[k] * n(k), 0), fark = hedef - puan, ac = keys.filter((k) => !(kap || []).includes(k));
  const yer = ac.reduce((a, k) => a + K[k] * (mx(k) - n(k)), 0), s = fark <= 0 ? 0 : yer ? fark / yer : 9;
  return { taban, puan, fark, s, sigmaz: s > 1, l: keys.map((k) => ({ k, n: n(k), h: s && ac.includes(k) ? Math.min(mx(k), yuv(n(k) + Math.min(1, s) * (mx(k) - n(k)))) : n(k), max: mx(k), ac: ac.includes(k) })) };
}
function hdTahmin(t) {
  const N = hdNet(t);
  return N.tam && (N.n.tur >= 0.5 || N.n.mat >= 0.5) && (t === "TYT" || PN_AREA[t].some((k) => N.n[k] >= 0.5)) ? hdPlan(t, N.n, 0).puan : null;
}
function hdGidis(t) {
  const alan = t === "TYT" ? null : HD_SET[t], A = examsOf("TYT"), B = alan ? examsOf(alan) : [], gun = [...new Set(A.concat(B).map((e) => e.on))].sort();
  return gun.map((on) => {
    const a = A.find((e) => e.on <= on), b = alan ? B.find((e) => e.on <= on) : null;
    if (!a || alan && !b) return null;
    const P = hdPlan(t, Object.assign(pnTestNet(a), b ? pnTestNet(b) : {}), 0);
    return P.puan == null ? null : { on, v: P.puan };
  }).filter(Boolean).slice(-10);
}
function hdGerek(set) {
  const g = hdG();
  if (!g || !g.m || set !== "TYT" && set !== HD_SET[g.t]) return 0;
  const N = hdNet(g.t);
  if (!N.tam) return 0;
  const P = hdPlan(g.t, N.n, g.m, g.kap), keys = set === "TYT" ? HD_TYT : PN_AREA[g.t];
  return P.sigmaz || P.fark <= 0 ? 0 : P.l.filter((x) => keys.includes(x.k)).reduce((a, x) => a + x.h, 0);
}
function hdSoz() {
  const g = hdG();
  if (!g) return "";
  const ad = "".concat(g.u, " ").concat(g.b);
  if (!g.m) return "Hedefin ".concat(ad, ". ").concat(ek(PN_YEAR, "de"), " yerleşen olmadığı için taban puanı yok.");
  const N = hdNet(g.t), P = hdPlan(g.t, N.n, g.m, g.kap), b = "Hedefin ".concat(ad, ". ").concat(PN_YEAR, " taban puanı ").concat(Math.round(g.m));
  return P.puan == null ? b + "." : P.fark <= 0 ? "".concat(b, "; şu anki tahminin ").concat(Math.round(P.puan), ", yani hedefin içindesin.") : "".concat(b, "; şu anki tahminin ").concat(Math.round(P.puan), ".").concat(P.sigmaz ? "" : " Aradaki fark toplam ".concat(hdNetY(P.l.reduce((a, x) => a + x.h - x.n, 0)), " net."));
}
const hdEk = (e) => e ? '<span class="hd-ek">'.concat(e.split(", ").map((x) => '<span class="tag">'.concat(esc(x), "</span>")).join(""), "</span>") : "";
function hdBos() {
  const g = DB.d.profile.goal || {};
  return '<section class="block hd-k hd-bos">'.concat(mascotSVG("think", 72), "<div><h2>Hedefini seç</h2><p>Bölümünü seç; ").concat(PN_YEAR, ' taban puanını, yaklaşık sırasını ve her testten kaç net gerektiğini göstereyim.</p>\n    <div class="row"><a class="btn primary" href="#/hedef').concat(g.dept ? "/" + encodeURIComponent((g.dept + " " + (g.school || "")).trim()) : "", '">').concat(g.dept ? esc(g.dept) + " bölümlerini göster" : "Bölüm seç", "</a></div></div></section>");
}
function hdTest(x) {
  const f = x.n == null ? null : x.h - x.n, y = (v) => Math.max(0, Math.min(100, v / x.max * 100));
  return '<li class="hd-t'.concat(x.ac ? "" : " kapali", '" data-tip="').concat(esc((x.n == null ? "" : "Şu an " + hdNetY(x.n) + ", ") + "gereken " + hdNetY(x.h) + "|" + PN_TESTS[x.k][0] + ", " + x.max + " soru"), '" tabindex="0">\n    <span class="hd-ta">').concat(PN_SHORT[x.k], '</span><span class="hd-tb" aria-hidden="true"><i style="width:').concat(x.n == null ? 0 : y(x.n), '%"></i>').concat(x.h > (x.n || 0) ? '<b style="left:'.concat(y(x.h), '%"></b>') : "", '</span>\n    <span class="hd-tn">').concat(x.n == null ? "" : hdNetY(x.n)).concat(x.h > (x.n || 0) ? '<span aria-hidden="true">'.concat(x.n == null ? "" : " → ", "</span><strong>").concat(hdNetY(x.h), "</strong>") : "", '</span><span class="hd-tf">').concat(f > 0 ? "+" + hdNetY(f) : f === 0 ? "✓" : "", "</span></li>");
}
function hdKart(g) {
  const N = hdNet(g.t), P = hdPlan(g.t, N.n, g.m || 0, g.kap), var1 = P.puan != null, tamam = var1 && P.fark <= 0, hf = Math.max(1, Math.round(daysLeft() / 7)), top = P.l.reduce((a, x) => a + (x.n == null ? 0 : x.h - x.n), 0);
  const yol = var1 && g.m ? Math.max(0, Math.min(100, Math.round((P.puan - P.taban) / (g.m - P.taban) * 100))) : 0, G = g.m ? hdGidis(g.t) : [], grup = (ad, keys) => {
    const l = P.l.filter((x) => keys.includes(x.k));
    return l.length ? '<h3 class="f-h">'.concat(ad, ' <span class="f-opt">toplam ').concat(l.every((x) => x.n != null) ? hdNetY(l.reduce((a, x) => a + x.n, 0)) + " → " : "").concat(hdNetY(l.reduce((a, x) => a + x.h, 0)), ' net</span></h3><ul class="hd-tl">').concat(l.map(hdTest).join(""), "</ul>") : "";
  };
  const eksik = !N.kaynak ? "Henüz denemen yok; her testte aynı başarıyla hesapladım. Deneme ekleyince sana göre değişir." : !N.tam ? "".concat(!N.say[0] ? "TYT" : SET_NAME[HD_SET[g.t]], " denemen yok; gereken netleri her testte aynı başarıyla hesapladım.") : "";
  return '<section class="block hd-k"><div class="block-head"><h2>Hedefin</h2><a class="link sm" href="#/hedef">Bölüm ara</a></div>\n    <p class="hd-ad"><strong>'.concat(esc(g.b), "</strong><span>").concat(esc(g.u), ", ").concat(esc(g.s), "</span></p>").concat(hdEk(g.e), "\n    ").concat(!g.m ? '<p class="hint">Bu programa '.concat(ek(g.yil, "de"), " yerleşen olmadığı için taban puanı yok; net hesabı yapılamıyor. Benzer bir bölümü hedef seçebilirsin.</p>") : '\n    <div class="gr-ks hd-ks">'.concat(grKutu(g.yil + " taban puanı", pnFmt(g.m), null, "≈ " + hdSira(g.t, g.m) + ". sıra")).concat(grKutu("Senin tahminin", var1 ? pnFmt(P.puan) : "–", null, var1 ? "≈ " + hdSira(g.t, P.puan) + ". sıra" : "deneme bekliyor")).concat(var1 ? grKutu(tamam ? "Fazlan" : "Aradaki fark", pnFmt(Math.abs(P.fark)), null, tamam ? "puan öndesin" : "puan") : "").concat(grKutu("Sınava", hf + " hafta", null, daysLeft() + " gün"), "</div>\n    ").concat(var1 ? '<div class="hd-yol" role="img" aria-label="Hedef puana giden yolun yüzde '.concat(yol, ' kadarı tamam"><i style="width:').concat(yol, '%"></i></div><p class="hint">Netlerinle kazanman gereken puanın <strong>%').concat(yol, "</strong> kadarı tamam.</p>") : "", "\n    ").concat(tamam ? '<p class="pn-goal ok"><strong>Şu anki netlerin bu bölüme yetiyor.</strong> Puanlar her yıl oynar; güvende kalmak için birkaç net üstünü hedefle.</p>' : P.sigmaz ? '<p class="pn-goal">Seçtiğin testlerin hepsi tam olsa bile bu puana yetmiyor. Aşağıdan başka testleri de aç.</p>' : '\n    <h3 class="gr-ad">Gereken netler</h3>'.concat(eksik ? '<p class="hint">'.concat(eksik, "</p>") : ""), "\n    ").concat(tamam ? "" : grup("TYT", HD_TYT) + (g.t === "TYT" ? "" : grup(g.t === "DIL" ? "YDT" : "AYT", PN_AREA[g.t])), "\n    ").concat(var1 && !tamam ? '<p class="hd-soz">'.concat(P.sigmaz ? "" : "Toplam <strong>+".concat(hdNetY(top), " net</strong>, yani haftada yaklaşık <strong>").concat((Math.round(top / hf * 10) / 10).toLocaleString("tr"), " net</strong> artış yeterli."), '</p>\n      <h3 class="f-h">Neti hangi testlerden artırmak istersin?</h3><div class="chips hd-kap" role="group" aria-label="Artırılacak testler">').concat(P.l.map((x) => '<button class="fchip'.concat(x.ac ? " on" : "", '" data-act="hd-kap" data-k="').concat(x.k, '" aria-pressed="').concat(x.ac, '">').concat(HD_TYT.includes(x.k) && g.t !== "TYT" ? "TYT " : "").concat(PN_SHORT[x.k], "</button>")).join(""), "</div>") : "", "\n    ").concat(N.tam ? "" : '<div class="row"><button class="btn primary" data-act="ex-new">Deneme ekle</button></div>', "\n    ").concat(G.length > 1 ? '<h3 class="gr-ad">Tahmini puanın nasıl gidiyor?</h3>'.concat(grCizgi(G.map((x) => ({ ad: trDate(x.on), v: x.v, tip: pnFmt(x.v) + " puan|" + trDate(x.on) })), { ad: "Denemelere göre tahmini puan", ref: { v: g.m, ad: "Hedef " + Math.round(g.m) }, bas: ["Tarih", "Tahmini puan"], yaz: (v) => String(Math.round(v)) })) : "", '\n    <p class="hint">').concat(N.kaynak === "elle" ? "Netler aşağıda elle yazdıklarından" : N.kaynak ? "Netler son denemelerinin ortalamasından (her sınavdan en çok 3)" : "Taban puanı ÖSYM'nin yerleştirme sonuçlarından", "; diploma notun ").concat(String(pnState().obp).replace(".", ","), " sayıldı, aşağıdan değiştirebilirsin. Taban puanlar her yıl değişir, sıra daha az oynar.</p>"), '\n    <div class="row">').concat(g.lv === "l" ? '<a class="btn sm" target="_blank" rel="noopener" href="https://yokatlas.yok.gov.tr/detay/'.concat(g.k, "\">YÖK Atlas'ta aç</a>") : "", '<button class="btn sm" data-act="hd-sil" data-k="').concat(g.k, '">Hedeften çıkar</button></div></section>');
}
function hedefTab() {
  const l = hdL(), g = l[0];
  return "".concat(g ? hdKart(g) : hdBos(), "\n  ").concat(g ? '<section class="block"><div class="block-head"><h2>Öbür hedeflerin</h2></div>'.concat(l.length > 1 ? '<ul class="hd-l">'.concat(l.slice(1).map(hdSatir).join(""), "</ul>") : '<p class="hint">Yedek hedefler ekle; hepsini puanınla yan yana görürsün.</p>', '<div class="row"><a class="btn" href="#/hedef">Bölüm ekle</a></div></section>') : "", "\n  ").concat(puanTab());
}
const HD_KISA = { odtu: "orta dogu teknik", itu: "istanbul teknik", ytu: "yildiz teknik", ktu: "karadeniz teknik", gtu: "gebze teknik", deu: "dokuz eylul", omu: "ondokuz mayis", boun: "bogazici", iyte: "izmir yuksek teknoloji", msgsu: "mimar sinan", gsu: "galatasaray", sbu: "saglik bilimleri universitesi", ahbv: "haci bayram", aybu: "yildirim beyazit", btu: "bursa teknik", estu: "eskisehir teknik", esogu: "osmangazi", ktun: "konya teknik", iuc: "cerrahpasa", comu: "onsekiz mart", ksu: "sutcu imam", adu: "adnan menderes", aku: "kocatepe", pau: "pamukkale", sdu: "suleyman demirel", rteu: "recep tayyip", neu: "erbakan", nku: "namik kemal", asbu: "ankara sosyal bilimler", pdr: "rehberlik psikolojik", ybs: "yonetim bilisim", mis: "yonetim bilisim", fizyoterapi: "fizyoterapi", diyetisyen: "beslenme diyetetik", ebelik: "ebelik", disci: "dis hekim", doktor: "tip", doktorluk: "tip", avukat: "hukuk", avukatlik: "hukuk", yazilimci: "yazilim" };
function hdLoad() {
  if (HD.l || HD.busy || Retry.wait("bolumler")) return;
  HD.busy = true;
  fetch("data/bolumler.json").then((r) => {
    if (!r.ok) throw new Error("bolumler " + r.status);
    return r.json();
  }).then((j) => {
    const l = [], ac = (g, lv) => g.forEach((u) => u.slice(1).forEach((f) => f.slice(1).forEach((p) => {
      const x = { k: p[0], u: u[0], f: f[0], b: p[1], e: p[2], t: HD_PT[p[3]], n: p[4], m: p[5] / 100, y: p[6], lv };
      l.push(x);
      HD.m[x.k] = x;
    })));
    ac(j.l, "l");
    ac(j.o, "o");
    const nr = (s) => " " + slugify(s).replace(/-/g, " ");
    HD.N = { u: j.u.map((x) => nr(x[0] + " " + x[1])), b: j.a.map(nr), e: j.e.map(nr), f: j.f.map(nr) };
    HD.sh = [...new Set(j.u.map((x) => x[1]))].sort((a, b) => a.localeCompare(b, "tr"));
    HD.T = j;
    HD.l = l;
    HD.err = "";
    Retry.ok("bolumler");
  }).catch(() => {
    HD.err = "Bölüm listesi yüklenemedi. İnternetini kontrol edip tekrar dene.";
    Retry.fail("bolumler", /^hedef$/, () => hdLoad());
  }).then(() => {
    HD.busy = false;
    if (route.page === "hedef") render();
  });
}
const hdAc = (x) => x.b && typeof x.b === "string" ? x : { k: x.k, u: HD.T.u[x.u][0], s: HD.T.u[x.u][1], f: HD.T.f[x.f], b: HD.T.a[x.b], e: HD.T.e[x.e], t: x.t, n: x.n, m: x.m, y: x.y == null ? x.n : x.y, lv: x.lv, yil: HD.T.yil };
function hdBul() {
  const F = HD.f, w = slugify(F.q).split("-").filter(Boolean).flatMap((x) => (typeof HD_KISA[x] === "string" ? HD_KISA[x] : x).split(" ")).slice(0, 8), N = HD.N, T = HD.T, pt = F.lv === "o" ? "" : F.pt || "";
  const uy = w.map((x) => {
    const v = " " + x, h = (l2) => l2.map((s2) => s2.includes(v));
    return { u: h(N.u), b: h(N.b), e: h(N.e), f: h(N.f) };
  });
  const ku = (x) => {
    const tur = T.u[x.u][2], e = T.e[x.e];
    return !F.ku ? true : F.ku === "b" ? tur === 1 && /Burslu/.test(e) : F.ku === "i" ? tur === 1 && /İndirimli/.test(e) : String(tur) === F.ku;
  };
  const l = HD.l.filter((x) => x.lv === F.lv && (!pt || x.t === pt) && ku(x) && (!F.sh || T.u[x.u][1] === F.sh) && uy.every((o) => o.b[x.b] || o.u[x.u] || o.e[x.e] || o.f[x.f]));
  const ad = (x) => w.length && uy.some((o) => o.b[x.b]) ? 0 : 1, th = {}, tah = (t) => t in th ? th[t] : th[t] = hdTahmin(t);
  const s = F.so === "yakin" ? (a, b) => {
    const f = (x) => {
      const p = tah(x.t);
      return p == null || !x.m ? 1e4 - x.m : Math.abs(x.m - p);
    };
    return f(a) - f(b);
  } : F.so === "dusuk" ? (a, b) => (a.m || 1e4) - (b.m || 1e4) : (a, b) => b.m - a.m;
  return l.sort((a, b) => ad(a) - ad(b) || s(a, b) || a.k - b.k);
}
function hdDurum(g) {
  const p = g.m ? hdTahmin(g.t) : null;
  if (p == null) return "";
  const f = p - g.m;
  return f >= 5 ? '<span class="delta sm up">puanın yetiyor</span>' : f > -5 ? '<span class="delta sm">sınırda</span>' : '<span class="delta sm">'.concat(Math.round(-f), " puan eksik</span>");
}
function hdSatir(x) {
  const g = hdAc(x), sec = hdL().some((y) => y.k === g.k);
  return '<li><button class="hd-r" data-act="hd-ac" data-k="'.concat(g.k, '"><span class="hd-b"><strong>').concat(esc(g.b), "</strong><span>").concat(esc(g.u), ", ").concat(esc(g.s), "</span>").concat(hdEk(g.e), '</span>\n    <span class="hd-p"><b>').concat(g.m ? pnFmt(g.m) : "Taban yok", "</b><span>").concat(g.m ? "≈ " + hdSira(g.t, g.m) + ". sıra" : "yerleşen olmadı", "</span>").concat(sec ? '<span class="delta sm up">hedefinde</span>' : hdDurum(g), "</span></button></li>");
}
function hdListe() {
  if (HD.err) return '<p class="err">'.concat(esc(HD.err), '</p><div class="row"><button class="btn" data-act="hd-tekrar">Tekrar dene</button></div>');
  if (!HD.l) return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Bölümler yükleniyor…</span></div>';
  const l = hdBul(), F = HD.f, yakin = F.so === "yakin" && hdTahmin(F.lv === "o" ? "TYT" : F.pt || DB.d.calc && DB.d.calc.area || "SAY") == null;
  return '<p class="hint hd-say">'.concat(l.length ? l.length.toLocaleString("tr") + " program" : "").concat(yakin ? ". Puanına yakın olanları sıralayabilmem için deneme ekle ya da netlerini yaz." : "", "</p>\n  ").concat(l.length ? '<ul class="hd-l">'.concat(l.slice(0, HD.n).map(hdSatir).join(""), "</ul>").concat(l.length > HD.n ? '<div class="row"><button class="btn" data-act="hd-cok">Daha fazla göster</button></div>' : "") : emptyBlock("Uygun bölüm bulunamadı", "Yazımı kontrol et ya da süzgeçlerden birini kaldır.", '<button class="btn" data-act="hd-temiz">Süzgeçleri temizle</button>'));
}
function hedefView() {
  const F = HD.f;
  if (F.pt == null) F.pt = { SAY: "SAY", EA: "EA", SOZ: "SOZ", DIL: "DIL" }[DB.d.profile.track] || "";
  if (HD.arg !== (route.arg || "")) {
    HD.arg = route.arg || "";
    if (HD.arg) {
      F.q = HD.arg;
      HD.n = 30;
    }
  }
  hdLoad();
  const sec = (id, ad, l, v) => '<select id="'.concat(id, '" data-hd="').concat(id.slice(3), '" aria-label="').concat(ad, '">').concat(l.map(([k, n]) => '<option value="'.concat(esc(k), '"').concat(String(v) === k ? " selected" : "", ">").concat(esc(n), "</option>")).join(""), "</select>");
  return '<a class="back" href="#/ilerleme/hedef">'.concat(I.back, 'Hedef</a><header class="page-head"><h1>Bölüm seç</h1></header>\n  <div class="hd-ara">').concat(I.search || I.target, '<input id="hd-q" class="input" type="search" placeholder="Üniversite, bölüm ya da şehir" value="').concat(esc(F.q), '" autocomplete="off" enterkeyhint="search" aria-label="Üniversite, bölüm ya da şehir ara"></div>\n  <div class="seg small" role="group" aria-label="Program düzeyi">').concat([["l", "Lisans (4 yıl ve üstü)"], ["o", "Ön lisans (2 yıl)"]].map(([k, n]) => '<button class="seg-b'.concat(F.lv === k ? " on" : "", '" data-act="hd-lv" data-k="').concat(k, '" aria-pressed="').concat(F.lv === k, '">').concat(n, "</button>")).join(""), '</div>\n  <div class="hd-f">').concat(F.lv === "l" ? sec("hd-pt", "Puan türü", [["", "Bütün puan türleri"], ...["SAY", "EA", "SOZ", "DIL"].map((k) => [k, PN_NAME[k]])], F.pt) : "").concat(sec("hd-ku", "Kurum", HD_KU, F.ku)).concat(sec("hd-sh", "Şehir", [["", "Bütün şehirler"], ...(HD.sh || (F.sh ? [F.sh] : [])).map((s) => [s, s])], F.sh)).concat(sec("hd-so", "Sıralama", HD_SO, F.so), '</div>\n  <div id="hd-l">').concat(hdListe(), '</div>\n  <p class="hint">Kaynak: ÖSYM, ').concat(PN_YEAR, "-YKS yerleştirme sonuçları (genel kontenjanın en küçük puanı). Sıralar aynı yılın puan dağılımından hesaplanan yaklaşık değerlerdir. Tercih yapmadan önce ÖSYM kılavuzuna bak.</p>");
}
VIEWS.hedef = hedefView;
const hdYaz = () => {
  const el = $("#hd-l");
  if (el) el.innerHTML = hdListe();
};
let hdT = 0;
document.addEventListener("input", (e) => {
  if (e.target.id !== "hd-q") return;
  HD.f.q = e.target.value;
  HD.n = 30;
  clearTimeout(hdT);
  hdT = setTimeout(hdYaz, 140);
});
document.addEventListener("change", (e) => {
  const k = e.target.dataset && e.target.dataset.hd;
  if (!k) return;
  HD.f[k] = e.target.value;
  HD.n = 30;
  hdYaz();
});
const hdSatirBul = (k) => HD.m[k] ? hdAc(HD.m[k]) : hdL().find((x) => String(x.k) === String(k));
function hdSheet(k) {
  const g = hdSatirBul(k);
  if (!g) return;
  const i = hdL().findIndex((x) => x.k === g.k), p = g.m ? hdTahmin(g.t) : null, f = p == null ? 0 : p - g.m;
  openSheet(g.b, '<p class="hd-ad"><span>'.concat(esc(g.u), ", ").concat(esc(g.s), "</span><span>").concat(esc(g.f), "</span></p>").concat(hdEk(g.e), '\n    <div class="gr-ks hd-ks">').concat(grKutu(g.yil + " taban puanı", g.m ? pnFmt(g.m) : "Yok", null, PN_NAME[g.t])).concat(grKutu("Yaklaşık sıra", g.m ? hdSira(g.t, g.m) : "–", null, "taban puana göre")).concat(grKutu("Kontenjan", String(g.n), null, g.y < g.n ? "".concat(g.y, " kişi yerleşti") : "tamamı doldu")).concat(grKutu("Senin tahminin", p == null ? "–" : pnFmt(p), null, p == null ? "deneme bekliyor" : f >= 0 ? pnFmt(f) + " puan öndesin" : pnFmt(-f) + " puan eksik"), '</div>\n    <div class="row">').concat(i === 0 ? '<span class="delta up">Asıl hedefin bu</span>' : '<button class="btn primary" data-act="hd-sec" data-k="'.concat(g.k, '">').concat(hdG() ? "Asıl hedefim yap" : "Hedefim yap", "</button>")).concat(i < 0 && hdG() ? '<button class="btn" data-act="hd-ekle" data-k="'.concat(g.k, '">Yedek hedefe ekle</button>') : "").concat(i >= 0 ? '<button class="btn" data-act="hd-sil" data-k="'.concat(g.k, '">Hedeften çıkar</button>') : "").concat(g.lv === "l" ? '<a class="btn" target="_blank" rel="noopener" href="https://yokatlas.yok.gov.tr/detay/'.concat(g.k, "\">YÖK Atlas'ta aç</a>") : "", "</div>"));
}
function hdProfil() {
  const g = hdG();
  DB.d.profile.goal = g ? { school: g.u.slice(0, 60), dept: g.b.slice(0, 60) } : { school: "", dept: "" };
}
function hdKoy(k, asil) {
  const g = hdSatirBul(k);
  if (!g) return;
  const l = hdL().filter((x) => x.k !== g.k);
  if (asil) l.unshift(g);
  else l.push(g);
  DB.d.hedef = l.slice(0, 8);
  if (hdG() === g) {
    hdProfil();
    if (g.t !== "TYT") pnState().area = g.t;
  }
  DB.save();
  closeSheet();
}
Object.assign(ACT, {
  "hd-ac": (el) => hdSheet(el.dataset.k),
  "hd-sec": (el) => {
    hdKoy(el.dataset.k, true);
    go("#/ilerleme/hedef");
    if (route.page === "ilerleme") render();
    window.scrollTo(0, 0);
    toast("Hedefin kaydedildi. Bol şans!");
  },
  "hd-ekle": (el) => {
    hdKoy(el.dataset.k, false);
    if (route.page === "hedef") hdYaz();
    else render();
    toast("Yedek hedeflerine eklendi.");
  },
  "hd-sil": (el) => {
    const l = hdL(), i = l.findIndex((x) => String(x.k) === el.dataset.k);
    if (i < 0) return;
    const g = l[i], eski = DB.d.profile.goal;
    DB.d.hedef = l.filter((_, j) => j !== i);
    if (!i) hdProfil();
    DB.save();
    closeSheet();
    if (route.page === "hedef") hdYaz();
    else render();
    toast("".concat(g.b, " hedeflerinden çıkarıldı."), { label: "Geri al", fn: () => {
      const y = hdL().slice();
      y.splice(i, 0, g);
      DB.d.hedef = y;
      if (!i) DB.d.profile.goal = eski;
      DB.save();
      if (route.page === "hedef") hdYaz();
      else render();
    } });
  },
  "hd-kap": (el) => {
    const g = hdG(), k = el.dataset.k;
    if (!g) return;
    const a = g.kap || [], y = a.includes(k) ? a.filter((x) => x !== k) : a.concat(k);
    if (y.length >= hdKeys(g.t).length) {
      toast("En az bir test açık kalmalı.");
      return;
    }
    g.kap = y;
    DB.save();
    const top = window.scrollY;
    render();
    window.scrollTo(0, top);
  },
  "hd-lv": (el) => {
    HD.f.lv = el.dataset.k;
    HD.n = 30;
    render();
  },
  "hd-cok": () => {
    HD.n += 40;
    hdYaz();
  },
  "hd-temiz": () => {
    Object.assign(HD.f, { q: "", pt: "", ku: "", sh: "" });
    render();
  },
  "hd-tekrar": () => {
    HD.err = "";
    Retry.ok("bolumler");
    hdLoad();
    render();
  }
});
