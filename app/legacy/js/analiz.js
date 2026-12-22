/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const YT_M = { sure: ["Süre", (d) => d.focus || 0, (v) => fmtMin(v)], soru: ["Soru", (d) => d.test || 0, (v) => v + " soru"], gorev: ["Görev", (d) => d.tasks || 0, (v) => v + " görev"] };
const ytEsik = (m) => {
  const h = DB.d.profile.dailyFocus || 120;
  return m === "sure" ? [1, h * 0.34, h * 0.67, h] : m === "soru" ? [1, 10, 25, 50] : [1, 2, 4, 6];
};
function ytKare(d, m) {
  const k = dayKey(d), bug = dayKey();
  if (k > bug) return '<i class="yok"></i>';
  const [, al, yaz] = YT_M[m], v = al(DB.d.stats.days[k] || {});
  return '<i class="s'.concat(ytEsik(m).filter((x) => v >= x).length).concat(k === bug ? " bu" : "", '" data-tip="').concat(v ? yaz(v) : "Kayıt yok", "|").concat(fmtDay(d), ", ").concat(DAYS[(d.getDay() + 6) % 7], '"></i>');
}
function yilTakvim() {
  const m = YT_M[ui.ytm] ? ui.ytm : "sure", [, al, yaz] = YT_M[m], D = DB.d.stats.days, bug = dayKey(), bas = addDays(mondayOf(/* @__PURE__ */ new Date()), -364), hedef = DB.d.profile.dailyFocus || 120;
  let top = 0, gun = 0, h = "", son = -9;
  const ay = {};
  for (let i = 0; i < 53; i++) {
    const pzt = addDays(bas, i * 7), once = addDays(pzt, -7), yeni = i === 0 || pzt.getMonth() !== once.getMonth(), koy = yeni && i - son >= 3 && i < 51;
    if (koy) son = i;
    h += "<b>".concat(koy ? MONTHS[pzt.getMonth()].slice(0, 3) : "", "</b>");
    for (let g = 0; g < 7; g++) {
      const d = addDays(pzt, g), k = dayKey(d), v = k > bug ? 0 : al(D[k] || {});
      if (v) {
        const a = k.slice(0, 7), y = ay[a] = ay[a] || [0, 0];
        y[0]++;
        y[1] += v;
        top += v;
        gun++;
      }
      h += ytKare(d, m);
    }
  }
  const iyi = Object.keys(ay).sort((a, b) => ay[b][1] - ay[a][1])[0], ad = (a) => MONTHS[+a.slice(5) - 1] + " " + a.slice(0, 4), st = streakInfo();
  return '<section class="block yt-b"><div class="block-head"><h2>Çalışma takvimin</h2><span class="hint">son bir yıl</span></div>\n    <p>'.concat(gun ? "<strong>".concat(gun, " gün</strong> ").concat(m === "sure" ? "çalıştın" : m === "soru" ? "soru çözdün" : "görev bitirdin", ", toplam <strong>").concat(yaz(top), "</strong>.").concat(Object.keys(ay).length > 1 ? " En dolu ayın ".concat(ad(iyi), ".") : "").concat(st.best > 1 ? " En uzun serin ".concat(st.best, " gün.") : "") : "Çalıştıkça her gün bir kare dolar; bugünkü kareyle başlayabilirsin.", '</p>\n    <div class="seg small yt-m" role="group" aria-label="Takvimde ne gösterilsin">').concat(Object.keys(YT_M).map((k) => '<button class="seg-b'.concat(k === m ? " on" : "", '" data-act="yt-m" data-k="').concat(k, '" aria-pressed="').concat(k === m, '">').concat(YT_M[k][0], "</button>")).join(""), '</div>\n    <div class="yt-w"><div class="yt" role="img" aria-label="Son bir yılda ').concat(gun, " gün, toplam ").concat(yaz(top), '"><b></b><u>Pzt</u><u></u><u>Çar</u><u></u><u>Cum</u><u></u><u></u>').concat(h, '</div></div>\n    <p class="yt-a" aria-hidden="true"><span>Az</span>').concat([0, 1, 2, 3, 4].map((i) => '<i class="s'.concat(i, '"></i>')).join(""), "<span>Çok</span>").concat(m === "sure" ? '<span class="yt-n">En koyu kare: günlük hedefin ('.concat(fmtMin(hedef), ") tamam</span>") : "", "</p>\n    ").concat(gun ? grTablo(["Ay", "Gün", "Toplam"], Object.keys(ay).sort().reverse().map((a) => [ad(a), String(ay[a][0]), yaz(ay[a][1])])) : "", "</section>");
}
const ihSv = (p) => p < 40 ? 1 : p < 55 ? 2 : p < 70 ? 3 : p < 85 ? 4 : 5;
const ihAyt = () => !isTeacher() && !["9", "10"].includes(String(DB.d.profile.grade)) && DB.d.profile.track !== "TYT";
const ihKonu = (k) => {
  const t = ((DB.d.test || {}).t || {})[k];
  return t && t[0] ? { n: t[0], d: t[1], p: Math.round(t[1] / t[0] * 100) } : null;
};
function isiBlok() {
  const hep = mufList(DB.d.profile.track).filter((x) => x.exam === "TYT" || ihAyt()), sn = [...new Set(hep.map((x) => x.exam))], sec = sn.includes(ui.ihs) ? ui.ihs : sn[0];
  const l = hep.filter((x) => x.exam === sec).map((x) => Object.assign({}, x, { k: x.topics.map((t) => Object.assign({ ad: t.name }, ihKonu(x.subject + "|" + t.name))) })), dolu = l.filter((x) => x.k.some((t) => t.n)), bos = l.filter((x) => !x.k.some((t) => t.n));
  const coz = l.reduce((a, x) => a + x.k.filter((t) => t.n).length, 0), hepsi = l.reduce((a, x) => a + x.k.length, 0), zayif = [].concat(...dolu.map((x) => x.k.filter((t) => t.n >= 4 && t.p < 70).map((t) => Object.assign({ s: x.subject }, t)))).sort((a, b) => a.p - b.p || b.n - a.n).slice(0, 5);
  const kare = (s, t) => '<button class="ih-h '.concat(!t.n ? "yok" : "s" + ihSv(t.p) + (t.n < 4 ? " az" : ""), '" data-act="ih-ac" data-k="').concat(esc(s + "|" + t.ad), '" data-tip="').concat(t.n ? "%".concat(t.p, " doğru, ").concat(t.n, " soru") : "Henüz çözmedin", "|").concat(esc(t.ad), '" aria-label="').concat(esc(t.ad), ": ").concat(t.n ? "yüzde ".concat(t.p, " doğru, ").concat(t.n, " soru") : "henüz çözülmedi", '"><i></i><span>').concat(t.n ? t.p : "", "</span></button>");
  return '<section class="block ih-b"><div class="block-head"><h2>Konu haritan</h2><span class="hint">'.concat(coz, "/").concat(hepsi, " konu</span></div>\n    ").concat(sn.length > 1 ? '<div class="seg small" role="group" aria-label="Sınav">'.concat(sn.map((e) => '<button class="seg-b'.concat(e === sec ? " on" : "", '" data-act="ih-s" data-k="').concat(e, '" aria-pressed="').concat(e === sec, '">').concat(e, "</button>")).join(""), "</div>") : "", "\n    ").concat(!dolu.length ? '<p>Soru çözdükçe her konunun doğru oranı burada renklenir; koyu konular oturmuş, açık konular tekrar bekliyor demektir.</p><div class="row"><a class="btn primary" href="#/test/karisik">Karışık test çöz</a></div>' : '\n    <p>Her kare bir konu, içindeki sayı doğru oranın. Dokununca ayrıntısı açılır.</p>\n    <div class="ih">'.concat(dolu.map((x) => '<div class="ih-r"><span class="ih-d"><span class="dot" style="--c:'.concat(subjColor(x.subject), '"></span>').concat(esc(x.subject), '</span><div class="ih-g">').concat(x.k.map((t) => kare(x.subject, t)).join(""), "</div></div>")).join(""), '</div>\n    <p class="yt-a ih-a" aria-hidden="true"><i class="ih-yok"></i><span>Çözülmedi</span><span class="ih-0">%0</span>').concat([1, 2, 3, 4, 5].map((i) => '<i class="s'.concat(i, '"></i>')).join(""), "<span>%100</span>").concat(dolu.some((x) => x.k.some((t) => t.n && t.n < 4)) ? '<i class="s3 az"></i><span>4 sorudan az</span>' : "", "</p>\n    ").concat(bos.length ? '<p class="hint">Bu derslerde henüz soru çözmedin: '.concat(bos.map((x) => '<a class="link sm" href="#/test/'.concat(encodeURIComponent(x.subject), '">').concat(esc(x.subject), "</a>")).join(", "), "</p>") : "", "\n    ").concat(zayif.length ? '<h3 class="gr-ad">Önce bunlara bak</h3><ul class="ih-z">'.concat(zayif.map((t) => '<li><button class="link" data-act="ih-ac" data-k="'.concat(esc(t.s + "|" + t.ad), '"><strong>').concat(esc(t.ad), "</strong><span>").concat(esc(t.s), ", ").concat(t.n, " soruda %").concat(t.p, ' doğru</span></button><a class="btn sm" href="#/test/').concat(encodeURIComponent(t.s + "|" + t.ad), '">Çöz</a></li>')).join(""), "</ul>") : "", "\n    ").concat(grTablo(["Konu", "Soru", "Doğru"], [].concat(...dolu.map((x) => x.k.filter((t) => t.n).map((t) => ["".concat(x.subject, ": ").concat(t.ad), String(t.n), "%" + t.p]))))), "</section>");
}
function ihSheet(k, ex) {
  const n = agcBul(k, ex);
  openSheet(k.split("|")[1], ihGovde(k, n));
}
function ihGovde(k, n) {
  const [s, ad] = k.split("|"), t = ihKonu(k), q = (DB.d.qt || {})[k], kf = (DB.d.konf || {})[k], yn = ynTopla().k[k], slug = topicSlug(s, ad), oz = sumFor(slug), en = yn && yn.some(Boolean) ? yn.indexOf(Math.max(...yn)) : -1;
  const ag = n ? agcBlok(n) : "";
  return "<p>".concat(chip(s)).concat(n && n.ex !== "TYT" ? ' <span class="hint">'.concat(n.ex, "</span>") : "").concat(n ? ' <span class="agc-so">'.concat(esc(agcSoz(n, AGC.D[n.id])), "</span>") : "", "</p>").concat(ag, '<div class="gr-ks hd-ks">').concat(grKutu("Doğru oranı", t ? "%" + t.p : "–", null, t ? "".concat(t.d, "/").concat(t.n, " soru") : "henüz çözmedin")).concat(grKutu("Soru başına", q && q[0] >= 3 ? ynSn(q[1] / q[0]) : "–", null, q && q[0] >= 3 ? "".concat(q[0], " soru ölçüldü") : "yeterli ölçüm yok")).concat(kf ? grKutu("Sence nasıl?", ["Zor", "Orta", "İyi"][kf[0] - 1] || "–", null, trDate(kf[1])) : "", "</div>\n    ").concat(en >= 0 ? '<p class="hint">Bu konudaki yanlışlarında en çok <strong>'.concat(esc(REASONS[en].toLocaleLowerCase("tr")), "</strong> işaretlemişsin (").concat(yn[en], ").</p>") : "", '\n    <div class="row"><a class="btn primary" href="#/test/').concat(encodeURIComponent(k), '">Soru çöz</a>').concat(oz ? '<a class="btn" href="#/konu/'.concat(encodeURIComponent(slug), '">Konu özeti</a>') : "", '<button class="btn" data-act="ih-calis" data-k="').concat(esc(k), '">Çalışma ekranında aç</button><button class="btn" data-act="kc-ekle" data-k="').concat(esc(JSON.stringify({ text: "".concat(ad, " tekrarı ve 15 soru"), subject: s, topic: ad, type: "tekrar", dk: 45 })), '">Programa ekle</button>').concat(anlLinks(s, ad), "</div>").concat(n ? agcIsaret(n) : "");
}
const YN_ONER = [
  ["Konu özetini oku, sonra o konudan 10 soru çöz.", "Konu eksiği kapanmadan soru sayısını artırmak netini az oynatır."],
  ["İşlemi kafadan değil yazarak yap, sonucu soruya geri koyup sına.", "Denemenin son 5 dakikasını yalnız işlem kontrolüne ayır."],
  ['Soru kökündeki "değildir, en az, kaçı" gibi kelimelerin altını çiz.', "Dikkat en çok yorulunca düşer; 25 dakikada bir kısa mola ver."],
  ["Takıldığın soruyu 1 dakika sonra bırak, turun sonunda dön.", 'Kronometrede "Soru say" açıkken çalış; hangi derste yavaşladığını görürsün.'],
  ["Soruyu kendi cümlenle tekrar et, verilenleri şekle ya da tabloya dök.", "Her gün 10 paragraf sorusu, soru kökünü anlamayı bütün derslerde hızlandırır."]
];
const ynBosKayit = () => [0, 0, 0, 0, 0];
function ynYaz(k, r, n) {
  const Y = DB.d.yn, a = Y[k] = Y[k] || ynBosKayit();
  a[r] = Math.max(0, a[r] + n);
  if (!a.some(Boolean)) delete Y[k];
}
function ynTopla(ders) {
  const o = { r: ynBosKayit(), d: {}, k: {}, n: 0 }, ek1 = (s, k, a) => {
    a.forEach((n, i) => {
      if (!n) return;
      const y = o.d[s] = o.d[s] || ynBosKayit();
      y[i] += n;
      if (k) {
        const z = o.k[s + "|" + k] = o.k[s + "|" + k] || ynBosKayit();
        z[i] += n;
      }
      if (!ders || ders === s) {
        o.r[i] += n;
        o.n += n;
      }
    });
  };
  Object.keys(DB.d.yn || {}).forEach((k) => {
    const p = k.split("|");
    ek1(p[0], p[1], DB.d.yn[k]);
  });
  if (typeof NT !== "undefined") (NT.list || []).forEach((n) => {
    const i = n.kind === "wrong" ? REASONS.indexOf(n.reason) : -1;
    if (i >= 0) {
      const a = ynBosKayit();
      a[i] = 1;
      ek1(n.subject || "Diğer", n.topic, a);
    }
  });
  (DB.d.exams || []).forEach((e) => Object.keys(e.yn || {}).forEach((s) => ek1(s.replace(/-2$/, ""), "", e.yn[s])));
  return o;
}
function ynBlok() {
  if (typeof ntLoad === "function" && typeof NT !== "undefined" && !NT.list) ntLoad();
  const H = ynTopla(), dl = Object.keys(H.d).sort((a, b) => H.d[b].reduce((x, y) => x + y, 0) - H.d[a].reduce((x, y) => x + y, 0)), sec = dl.includes(ui.ynd) ? ui.ynd : "", Y = sec ? ynTopla(sec) : H, e = myExams()[0], kal = e ? ynKalan(e) : 0;
  const kart = kal ? '<div class="row"><button class="btn'.concat(H.n ? "" : " primary", '" data-act="yn-ac" data-id="').concat(e.id, '">Son denemendeki ').concat(kal, " yanlışı işaretle</button></div>") : "";
  if (!H.n) return '<section class="block"><div class="block-head"><h2>Neden yanlış yapıyorsun?</h2></div><p>Yanlış yaptığın sorunun altında, yanlış defterinde ve denemelerinde nedenini bir dokunuşla işaretle. Birkaç işaretten sonra asıl sorunun bilgi mi, işlem mi, süre mi olduğunu burada görürsün.</p>'.concat(kart || '<div class="row"><a class="btn" href="#/test/karisik">Test çöz</a></div>', "</section>");
  const l = REASONS.map((ad, i) => ({ ad, i, v: Y.r[i] })).sort((a, b) => b.v - a.v || a.i - b.i), bir = l[0], pay = Math.round(bir.v / Y.n * 100), az = Y.n < 8;
  const konu = Object.keys(H.k).filter((k) => (!sec || k.split("|")[0] === sec) && H.k[k][bir.i]).sort((a, b) => H.k[b][bir.i] - H.k[a][bir.i]).slice(0, 3);
  return '<section class="block yn-b"><div class="block-head"><h2>Neden yanlış yapıyorsun?</h2><span class="hint">'.concat(Y.n, " yanlış</span></div>\n    ").concat(dl.length > 1 ? '<select class="yn-s" data-yn aria-label="Ders"><option value="">Bütün dersler</option>'.concat(dl.map((d) => "<option".concat(d === sec ? " selected" : "", ">").concat(esc(d), "</option>")).join(""), "</select>") : "", "\n    ").concat(grCubuk(l.map((x) => ({ ad: x.ad, v: x.v, yaz: x.v ? "".concat(x.v, " (%").concat(Math.round(x.v / Y.n * 100), ")") : "0", tip: "".concat(x.v, " yanlış|").concat(x.ad) }))), '\n    <div class="yn-o"><p><strong>').concat(az ? "Şimdilik en çok: ".concat(bir.ad.toLocaleLowerCase("tr"), ".") : "Yanlışlarının %".concat(pay, " kadarı ").concat(bir.ad.toLocaleLowerCase("tr"), "."), "</strong> ").concat(YN_ONER[bir.i][0], '</p><p class="hint">').concat(YN_ONER[bir.i][1]).concat(az ? " Biraz daha işaretleyince sonuç netleşir." : "", "</p>\n    ").concat(konu.length ? '<p class="yn-kl">En çok şu konularda: '.concat(konu.map((k) => '<button class="link sm" data-act="ih-ac" data-k="'.concat(esc(k), '">').concat(esc(k.split("|")[1]), "</button>")).join(", "), "</p>") : "", "</div>").concat(kart, "</section>");
}
const ynSay = (a) => (a || []).reduce((x, y) => x + y, 0);
const ynKalan = (e) => Object.keys(e.nets || {}).reduce((a, s) => a + Math.max(0, (e.nets[s].y || 0) - ynSay((e.yn || {})[s])), 0);
function ynSerit(e) {
  const y = Object.values(e.nets).reduce((a, x) => a + (x.y || 0), 0), k = ynKalan(e);
  if (!y) return "";
  const t = ynBosKayit();
  Object.values(e.yn || {}).forEach((a) => a.forEach((n, i) => {
    t[i] += n;
  }));
  return '<button class="yn-ser" data-act="yn-ac" data-id="'.concat(e.id, '"><span><strong>').concat(k === y ? "".concat(y, " yanlışın nedenini işaretle") : "Yanlışların: " + joinTr(REASONS.map((r, i) => [r, t[i]]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[1] + " " + x[0].toLocaleLowerCase("tr"))), "</strong><span>").concat(k === y ? "Bir dakika sürer, neye çalışacağını gösterir" : k ? "".concat(k, " yanlışın nedeni boş") : "Hepsi işaretli", "</span></span>").concat(I.next, "</button>");
}
function ynSheet(id) {
  const e = (DB.d.exams || []).find((x) => x.id === id);
  if (!e) return;
  const iz = {}, dl = exSat(e).map((x) => x[0]).filter((s) => e.nets[s] && e.nets[s].y > 0);
  const satir = (s) => {
    const a = (e.yn || {})[s] || ynBosKayit(), k = e.nets[s].y - ynSay(a);
    return '<div class="yn-d'.concat(k ? "" : " tam", '" data-s="').concat(esc(s), '"><p><span class="dot" style="--c:').concat(subjColor(s.replace(/-2$/, "")), '"></span><strong>').concat(esc(s), '</strong><span class="hint">').concat(e.nets[s].y, " yanlış, ").concat(k ? k + " tanesi boş" : "hepsi işaretli", "</span>").concat(ynSay(a) ? '<button class="link sm" data-geri>Geri al</button>' : "", '</p><div class="chips">').concat(REASONS.map((r, i) => '<button class="fchip'.concat(a[i] ? " on" : "", '" data-r="').concat(i, '"').concat(k ? "" : ' aria-disabled="true"', ">").concat(esc(r)).concat(a[i] ? "<b>".concat(a[i], "</b>") : "", "</button>")).join(""), "</div></div>");
  };
  const box = openSheet("Yanlışların nedeni", '<p class="hint">'.concat(SET_NAME[e.set], ", ").concat(trDate(e.on), '. Her yanlış için nedenine bir kez dokun; hatırlamadığını boş bırak.</p><div id="yn-l">').concat(dl.map(satir).join(""), '</div><div class="row"><button class="btn primary" data-act="yn-tamam">Tamam</button></div>'));
  $("#yn-l", box).addEventListener("click", (ev) => {
    const d = ev.target.closest(".yn-d"), c = ev.target.closest("[data-r]"), g = ev.target.closest("[data-geri]");
    if (!d || !(c || g)) return;
    const s = d.dataset.s, Y = e.yn = e.yn || {}, a = Y[s] = Y[s] || ynBosKayit();
    if (c) {
      if (ynSay(a) >= e.nets[s].y) {
        toast("".concat(s, " dersinde ").concat(e.nets[s].y, " yanlış var, hepsi işaretli."));
        return;
      }
      a[+c.dataset.r]++;
      (iz[s] = iz[s] || []).push(+c.dataset.r);
    } else {
      const son = (iz[s] || []).pop(), i = son != null && a[son] ? son : a.reduce((m, n, j) => n ? j : m, 0);
      a[i] = Math.max(0, a[i] - 1);
    }
    if (!ynSay(a)) delete Y[s];
    DB.save();
    d.outerHTML = satir(s);
    const y = $('.yn-d[data-s="'.concat(CSS.escape(s), '"] ').concat(c ? '[data-r="'.concat(c.dataset.r, '"]') : "[data-geri], [data-r]"), box);
    if (y) y.focus({ preventScroll: true });
  });
}
function ynSoz() {
  const Y = ynTopla();
  if (Y.n < 5) return "";
  const i = Y.r.indexOf(Math.max(...Y.r));
  return " Yanlışlarının en sık nedeni: ".concat(REASONS[i].toLocaleLowerCase("tr"), " (%").concat(Math.round(Y.r[i] / Y.n * 100), ").");
}
const ynSn = (s) => {
  s = Math.round(s);
  return s < 60 ? s + " sn" : Math.floor(s / 60) + " dk" + (s % 60 ? " " + s % 60 + " sn" : "");
};
function qtBlok() {
  const Q = DB.d.qt || {}, d = {}, kn = [];
  Object.keys(Q).forEach((k) => {
    const [s, t] = k.split("|"), q = Q[k];
    if (!s || !q[0]) return;
    const x = d[s] = d[s] || [0, 0];
    x[0] += q[0];
    x[1] += q[1];
    if (t && q[0] >= 5) kn.push({ s, t, n: q[0], o: q[1] / q[0] });
  });
  const l = Object.keys(d).filter((s) => d[s][0] >= 5).map((s) => ({ s, n: d[s][0], o: d[s][1] / d[s][0] })).sort((a, b) => b.o - a.o), dil = DB.d.profile.track === "DIL", ref = dil ? [EX_PLAN.YDT, 80, "YDT"] : [EX_PLAN.TYT, 120, "TYT"], rs = ref[0].dk * 60 / ref[1], X = (DB.d.exT || []).slice(-1)[0];
  const yavas = kn.map((x) => Object.assign(x, { f: x.o / (d[x.s][1] / d[x.s][0]) })).filter((x) => x.f >= 1.25 && d[x.s][0] > x.n).sort((a, b) => b.f - a.f).slice(0, 4);
  if (!l.length && !X) return '<section class="block"><div class="block-head"><h2>Soru başına süren</h2></div><p>Uygulamada soru çözerken ya da kronometrede "Soru say" açıkken süreni ölçerim. Bir dersten 5 soru yeterli.</p><div class="row"><a class="btn" href="#/odak">Kronometreyi aç</a></div></section>';
  return '<section class="block qt-b"><div class="block-head"><h2>Soru başına süren</h2>'.concat(l.length ? '<span class="hint">'.concat(l.reduce((a, x) => a + x.n, 0).toLocaleString("tr"), " soru</span>") : "", "</div>\n    ").concat(l.length ? grCubuk(l.map((x) => ({ ad: x.s, v: x.o, yaz: ynSn(x.o), c: subjColor(x.s), tip: "".concat(ynSn(x.o), "|").concat(x.s, ", ").concat(x.n, " soru") })), { ref: { v: rs, ad: "".concat(ek(ref[2], "de"), " soru başına düşen süre: ").concat(ynSn(rs)) } }) + (dil || !ihAyt() ? "" : '<p class="hint">AYT\'de soru başına '.concat(ynSn(EX_PLAN.AYT.dk * 60 / 80), " düşer; AYT konularında biraz daha yavaş olman normal.</p>")) : "", "\n    ").concat(yavas.length ? '<h3 class="gr-ad">Seni yavaşlatan konular</h3><ul class="ih-z">'.concat(yavas.map((x) => '<li><button class="link" data-act="ih-ac" data-k="'.concat(esc(x.s + "|" + x.t), '"><strong>').concat(esc(x.t), "</strong><span>").concat(esc(x.s), ", soru başına ").concat(ynSn(x.o), "; dersin ortalamasının ").concat((Math.round(x.f * 10) / 10).toLocaleString("tr"), ' katı</span></button><a class="btn sm" href="#/test/').concat(encodeURIComponent(x.s + "|" + x.t), '">Çöz</a></li>')).join(""), "</ul>") : "", "\n    ").concat(X && X.b && X.b.length ? '<h3 class="gr-ad">Son '.concat(esc(X.ad), ' denemende bölümler</h3><p class="hint">').concat(trDate(X.d), ", toplam ").concat(fmtMin(X.dk), "</p>").concat(grCubuk(X.b.map(([n, m, q]) => {
    const o = (EX_PLAN[X.ad] ? EX_PLAN[X.ad].b() : []).find((y) => y[0] === n);
    return { ad: n, v: m, yaz: m + " dk", tip: "".concat(m, " dk, soru başına ").concat(ynSn(m * 60 / q), "|").concat(n).concat(o ? ", önerilen " + o[2] + " dk" : "") };
  }))) : "", "</section>");
}
const anKal = () => {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
};
Object.assign(ACT, {
  "yt-m": (el) => {
    ui.ytm = el.dataset.k;
    anKal();
  },
  "ih-s": (el) => {
    ui.ihs = el.dataset.k;
    anKal();
  },
  "ih-ac": (el) => ihSheet(el.dataset.k),
  "ih-calis": (el) => {
    const [s, k] = el.dataset.k.split("|"), c = calNew({ t: ["ozet", "defter"], s, k });
    closeSheet();
    CAL.oto = true;
    go("#/calis/" + c.id);
  },
  "yn-ac": (el) => ynSheet(el.dataset.id || el.dataset.k),
  "yn-tamam": () => {
    closeSheet();
    if (/^(ilerleme|bugun)$/.test(route.page)) anKal();
  },
  /* soru çözerken yanlışın altındaki neden düğmeleri. Soru deftere eklendiyse neden notta durur, burada ikinci kez sayılmaz */
  "ts-neden": (el) => {
    const s = TS.s, q = s && tsQ(s.ids[s.i]);
    if (!q) return;
    const r = +el.dataset.r, N = s.nd = s.nd || {}, eski = N[s.i], k = tsKey(q), not = s.nt && s.nt[s.i], yeni = eski === r ? null : r;
    if (not && NT.full && NT.full[not]) ntSave(Object.assign(NT.full[not], { reason: yeni == null ? "" : REASONS[yeni] }), true);
    else {
      if (eski != null) ynYaz(k, eski, -1);
      if (yeni != null) ynYaz(k, yeni, 1);
    }
    if (yeni == null) delete N[s.i];
    else N[s.i] = yeni;
    DB.save();
    tsKeep();
    $$('[data-act="ts-neden"]').forEach((b) => {
      const on = +b.dataset.r === yeni;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
  }
});
document.addEventListener("change", (e) => {
  if (e.target.matches && e.target.matches("[data-yn]")) {
    ui.ynd = e.target.value;
    anKal();
  }
});
