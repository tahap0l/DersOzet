/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const gsSatir = (o) => '<a class="gs-r'.concat(o.s ? " " + o.s : "", '" href="').concat(o.h, '"><span class="gs-i" aria-hidden="true">').concat(o.ic, '</span><span class="gs-b"><strong>').concat(o.ad, "</strong><span>").concat(o.alt, "</span>").concat(o.ek || "", "</span>").concat(o.go ? '<span class="gs-g">'.concat(o.go, "</span>") : I.next, "</a>");
function soruKart() {
  const T = DB.d.test, d = T && T.d && T.d.day === dayKey() ? T.d : null, m = d ? d.r.length : 0, ok = d ? d.r.filter(Boolean).length : 0, bitti = !!d && m >= d.ids.length, y = typeof qzGun === "function" ? qzGun() : null;
  const bes = gsSatir({
    h: "#/test/gun",
    s: bitti ? "bitti" : "acik",
    ic: bitti ? I.check : I.quiz,
    ad: "Sana özel 5 soru",
    alt: bitti ? "".concat(ok, " doğru").concat(m - ok ? ", ".concat(m - ok, " yanlış ya da boş") : "", ". Yarın yenisi gelir.") : m ? "".concat(m, " soru çözdün, ").concat(d.ids.length - m, " kaldı.") : "Programına ve yanlışlarına göre seçilir, 5 dakika sürer.",
    ek: '<span class="ts-bar" aria-hidden="true">'.concat([0, 1, 2, 3, 4].map((i) => '<i class="'.concat(d && d.r[i] != null ? d.r[i] ? "ok" : "bad" : "", '"></i>')).join(""), "</span>"),
    go: bitti ? "" : m ? "Devam et" : "Başla"
  });
  return '<section class="block gs"><div class="block-head"><h2>Günün soruları</h2>'.concat(bitti && y && y.bitti ? '<span class="hint">ikisi de tamam</span>' : "", "</div>").concat(bes).concat(y ? gsSatir(y) : "").concat(y && y.du ? '<button class="link sm" data-act="du-open">Arkadaşını düelloya çağır</button>' : "", "</section>");
}
function gelHafta() {
  const v = haftaVeri(thisWeek()), f = v.dk - v.odk, bug = dayKey(), bos = !v.dk && !v.oncVar;
  return '<section class="block ge"><div class="block-head"><h2>Bu hafta</h2><a class="link sm" href="#/hafta/'.concat(v.wk, '">Ayrıntı</a></div>\n    <p class="ge-b"><strong>').concat(fmtMin(v.dk), "</strong><span>").concat(!v.oncVar ? "çalışma" : f ? '<span class="delta '.concat(f > 0 ? "up" : "down", '">').concat(f > 0 ? "+" : "-").concat(fmtMin(Math.abs(f)), "</span>geçen haftanın aynı gününe göre") : "geçen haftanın aynı günüyle eşit", "</span></p>\n    ").concat(grSutun(v.g.map((x, i) => ({ ad: x.ad, alt: DAYS_S[i], v: x.dk, on: x.k === bug, tip: "".concat(x.ileri ? "Henüz gelmedi" : fmtMin(x.dk), "|").concat(x.ad, ", ").concat(fmtDay(fromKey(x.k))) })), { ad: "Bu hafta gün gün çalışma", dk: true, soluk: true, boy: 104, tablo: false, ref: { v: v.hedef, ad: "hedef " + fmtMin(v.hedef) } }), "\n    ").concat(bos ? '<p class="hint">Odak sayacıyla ya da kronometreyle çalıştıkça sütunlar dolar.</p>' : '<ul class="ge-s"><li><strong>'.concat(v.soru, "</strong>soru</li><li><strong>").concat(v.bitti.length).concat(v.ts.length ? "/" + v.ts.length : "", "</strong>görev</li><li><strong>").concat(v.aktif, "/").concat(v.say, "</strong>çalıştığın gün</li></ul>"), "</section>");
}
function gelHedef() {
  const g = hdG(), ex = myExams().length;
  if (!g && !ex) return '<section class="block ge"><div class="block-head"><h2>Hedefin ve netlerin</h2></div><p>Bölümünü seç, denemeni ekle; hedefe ne kadar kaldığını her gün burada gör.</p><div class="row"><a class="btn sm primary" href="#/hedef">Hedef seç</a><button class="btn sm" data-act="ex-new">Deneme ekle</button></div></section>';
  if (!g) return '<a class="card-link ge-l" href="#/hedef">'.concat(I.target, "<span><strong>Hedef bölümünü seç</strong><span>Netlerinle arasındaki farkı gösterelim.</span></span>").concat(I.next, "</a>");
  const N = hdNet(g.t), P = hdPlan(g.t, N.n, g.m || 0, g.kap), var1 = P.puan != null && !!g.m, yol = var1 ? Math.max(0, Math.min(100, Math.round((P.puan - P.taban) / (g.m - P.taban) * 100))) : 0;
  return '<section class="block ge"><div class="block-head"><h2>Hedefin</h2><a class="link sm" href="#/ilerleme/hedef">Ayrıntı</a></div><p class="ge-a"><strong>'.concat(esc(g.b), "</strong><span>").concat(esc(g.u), "</span></p>\n    ").concat(var1 ? '<div class="hd-yol" role="img" aria-label="Hedef puana giden yolun yüzde '.concat(yol, ' kadarı tamam"><i style="width:').concat(yol, '%"></i></div><p class="ge-p"><span>Tahminin <strong>').concat(Math.round(P.puan), "</strong></span><span>").concat(P.fark <= 0 ? "hedefin içindesin" : "kalan <strong>".concat(Math.ceil(P.fark), " puan</strong>"), "</span><span>Taban <strong>").concat(Math.round(g.m), "</strong></span></p>") : g.m ? '<p class="hint">Taban puanı '.concat(Math.round(g.m), ". ").concat(ex ? "Tahmin için hem TYT hem alan denemesi gerekiyor." : "Deneme ekleyince sana ne kadar kaldığını burada görürsün.", '</p><div class="row"><button class="btn sm primary" data-act="ex-new">Deneme ekle</button></div>') : '<p class="hint">Bu programın taban puanı yok.</p>', "</section>");
}
function gelDeneme() {
  const l = Object.keys(EXAM_DEF).map((s) => ({ s, l: examsOf(s) })).filter((x) => x.l.length).sort((a, b) => b.l[0].on.localeCompare(a.l[0].on)).slice(0, 2);
  if (!l.length) return "";
  return '<section class="block ge"><div class="block-head"><h2>Deneme netlerin</h2><a class="link sm" href="#/ilerleme/deneme">Ayrıntı</a></div>'.concat(l.map(({ s, l: l2 }) => {
    const a = l2[0], b = l2[1], f = b ? a.total - b.total : 0;
    return '<div class="ge-d"><p class="ge-b"><strong>'.concat(fmtNet(a.total), "</strong><span>").concat(b ? '<span class="delta '.concat(f >= 0 ? "up" : "down", '">').concat(f >= 0 ? "+" : "").concat(fmtNet(f), "</span>") : "").concat(SET_NAME[s], " neti, ").concat(trDate(a.on), "</span></p>").concat(b ? lineChart(l2.slice(0, 6), s, true) : '<p class="hint">İkinci denemeden sonra gidişatın burada çizilir.</p>', "</div>");
  }).join(""), "</section>");
}
function gelTakvim() {
  const n = 26, bas = addDays(mondayOf(/* @__PURE__ */ new Date()), -7 * (n - 1)), st = streakInfo();
  let h = "", gun = 0;
  for (let i = 0; i < n * 7; i++) {
    const d = addDays(bas, i);
    h += ytKare(d, "sure");
    if ((DB.d.stats.days[dayKey(d)] || {}).focus) gun++;
  }
  return '<section class="block ge ge-w"><div class="block-head"><h2>Son '.concat(n, ' hafta</h2><a class="link sm" href="#/ilerleme/analiz">Bütün yıl</a></div><div class="yt ge-t" style="--n:').concat(n, '" role="img" aria-label="Son ').concat(n, " haftada ").concat(gun, ' gün çalıştın">').concat(h, '</div>\n    <p class="hint">').concat(gun ? "".concat(gun, " gün çalıştın.").concat(st.cur > 1 ? " Serin ".concat(st.cur, " gün.") : "").concat(st.best > st.cur && st.best > 1 ? " En uzun serin ".concat(st.best, " gün.") : "") : "Çalıştığın her gün bir kare dolar.", "</p></section>");
}
const gelisim = () => kmpKart() + ktpKart() + gelHafta() + gelHedef() + gelDeneme();
