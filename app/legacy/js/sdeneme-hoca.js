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
const SDH = { F: null, can: null, canAt: 0, R: null, rAt: 0, rErr: "", bitAt: 0, H: null, hk: "", cls: "", alan: "", sir: "net", ters: false, zor: false, wl: null, okul: false };
const SDH_TUR = [["TYT", "TYT"], ["AYT", "AYT"], ["YDT", "YDT"], ["ders", "Tek ders"], ["karma", "Karma"]], SDH_AYT = [["AYT", "Herkes kendi alanı"]].concat(SD_ALAN);
const sdhVar = (q) => /[A-E]/.test(q.key || "");
const sdhG = (q) => q.yapi.map((t) => ({ ad: t[0], n: sdBoy(t), alt: t[1], no: (i) => i + 1 }));
function sdhOkul(cid) {
  const S = Cloud.school.filter((m) => m.role !== "student");
  for (const m of S) {
    const D = SC.data[m.institution_id];
    if (D && D.classes.some((c) => c.id === cid)) return { m, D };
  }
  if (SDH.okul === cid) return false;
  if (!SDH.okulB) {
    SDH.okulB = true;
    Promise.all(S.map((m) => scLoad(m.institution_id, !!SC.data[m.institution_id]))).catch(() => {
    }).then(() => {
      SDH.okulB = false;
      SDH.okul = cid;
      if (route.page === "sdeneme") render();
    });
  }
  return null;
}
const sdhSatir = (F) => F.t === "ders" ? [[F.ders, F.n]] : F.g;
const sdhTuru = (F) => F.t === "AYT" ? F.alan : F.t === "ders" || F.t === "karma" ? "OZEL" : F.t;
const sdhOner = (F) => EX_PLAN[F.t] ? EX_PLAN[F.t].dk : Math.max(5, Math.round(sdhSatir(F).reduce((a, [s, n]) => a + (Number(n) || 0) * (DNM_BRANS[s] ? DNM_BRANS[s][1] / DNM_BRANS[s][0] : 1.5), 0) / 5) * 5);
const sdhOnAd = (F) => F.t === "ders" ? "".concat(F.ders, " denemesi") : F.t === "karma" ? "Karma deneme" : "".concat(F.t, " denemesi");
function sdhYeni(cid) {
  const O = sdhOkul(cid), F = SDH.F && SDH.F.cid === cid ? SDH.F : SDH.F = { cid, t: "TYT", alan: "AYT", ders: "Matematik", n: 40, g: [["Matematik", 20], ["Fizik", 10]], dk: "", ad: "", cls: [cid], saat: false, plan: "", link: "", not: "", sira: false }, bas = '<a class="back" href="'.concat(O ? "#/dershane/".concat(O.m.institution_id, "/").concat(cid, "/sinav") : "#/dershane", '">').concat(I.back, 'Sınavlar</a><header class="page-head"><h1>Sınıf denemesi aç</h1></header>');
  if (O === null) return bas + bekle();
  if (!O) return bas + emptyBlock("Sınıf bulunamadı", "Sınıf denemesini yalnız o dershanenin hocaları açabilir.", '<a class="btn" href="#/dershane">Dershanem</a>');
  const ders = Object.keys(DNM_BRANS), sec = (v, i) => '<select data-sdf="'.concat(i, '" aria-label="Ders">').concat(ders.map((d) => "<option".concat(d === v ? " selected" : "", ">").concat(esc(d), "</option>")).join(""), "</select>"), say = (c) => O.D.members.filter((x) => x.class_id === c && x.role === "student").length;
  return "".concat(bas, '<section class="block sd-f"><p class="f-h" id="sf-t">Hangi deneme?</p><div class="seg scroll" role="group" aria-labelledby="sf-t">').concat(SDH_TUR.map(([k, l]) => '<button class="seg-b'.concat(F.t === k ? " on" : "", '" data-act="sdf-t" data-k="').concat(k, '" aria-pressed="').concat(F.t === k, '">').concat(l, "</button>")).join(""), "</div>\n    ").concat(F.t === "AYT" ? '<p class="f-h" id="sf-a">Alan</p><div class="chips" role="group" aria-labelledby="sf-a">'.concat(SDH_AYT.map(([k, l]) => '<button class="fchip'.concat(F.alan === k ? " on" : "", '" data-act="sdf-a" data-k="').concat(k, '" aria-pressed="').concat(F.alan === k, '">').concat(l, "</button>")).join(""), "</div>").concat(F.alan === "AYT" ? '<p class="hint">Kitapçığın dört testi de cevap anahtarına girer; her öğrenci girerken alanını seçer ve kendi testlerini çözer.</p>' : "") : "", "\n    ").concat(F.t === "ders" ? '<div class="two"><div><label class="lbl" for="sf-d">Ders</label>'.concat(sec(F.ders, "ders").replace("<select", '<select id="sf-d"'), '</div><div><label class="lbl" for="sf-n">Soru sayısı</label><input class="input" id="sf-n" type="number" inputmode="numeric" min="3" max="120" data-sdf="n" value="').concat(esc(F.n), '"></div></div>') : "", "\n    ").concat(F.t === "karma" ? '<p class="f-h">Testler, kitapçıktaki sırayla</p><ul class="sd-kr">'.concat(F.g.map(([s, n], i) => "<li>".concat(sec(s, "g" + i), '<input class="input" type="number" inputmode="numeric" min="3" max="120" data-sdf="m').concat(i, '" value="').concat(esc(n), '" aria-label="').concat(esc(s), ' soru sayısı"><button class="icon-btn ghost" data-act="sdf-sil" data-i="').concat(i, '" aria-label="').concat(esc(s), ' testini çıkar"').concat(F.g.length < 2 ? " disabled" : "", ">").concat(I.close, "</button></li>")).join(""), "</ul>").concat(F.g.length < 9 ? '<button class="btn sm" data-act="sdf-ek">Test ekle</button>' : "") : "", '\n    <div class="two"><div><label class="lbl" for="sf-ad">Adı</label><input class="input" id="sf-ad" maxlength="80" autocomplete="off" data-sdf="ad" placeholder="').concat(esc(sdhOnAd(F)), '" value="').concat(esc(F.ad), '"></div><div><label class="lbl" for="sf-dk">Süre (dakika)</label><input class="input" id="sf-dk" type="number" inputmode="numeric" min="5" max="360" data-sdf="dk" placeholder="').concat(sdhOner(F), '" value="').concat(esc(F.dk), '"></div></div></section>\n  <section class="block sd-f"><p class="f-h" id="sf-c">Hangi sınıflar girecek?</p><div class="chips" role="group" aria-labelledby="sf-c">').concat(O.D.classes.map((c) => '<button class="fchip'.concat(F.cls.includes(c.id) ? " on" : "", '" data-act="sdf-c" data-k="').concat(c.id, '" aria-pressed="').concat(F.cls.includes(c.id), '">').concat(esc(c.name), ' <span class="hint">').concat(say(c.id), "</span></button>")).join(""), '</div>\n    <p class="f-h" id="sf-z">Ne zaman başlasın?</p><div class="seg small" role="group" aria-labelledby="sf-z">').concat([[0, "Ben başlatınca"], [1, "Saatinde"]].map(([k, l]) => '<button class="seg-b'.concat(F.saat === !!k ? " on" : "", '" data-act="sdf-z" data-k="').concat(k, '" aria-pressed="').concat(F.saat === !!k, '">').concat(l, "</button>")).join(""), "</div>").concat(F.saat ? '<label class="lbl" for="sf-p">Başlangıç</label><input class="input sd-dt" id="sf-p" type="datetime-local" data-sdf="plan" value="'.concat(esc(F.plan), '" min="').concat(sdhYerel(/* @__PURE__ */ new Date()), '"><p class="hint">O saatte kendiliğinden başlar, senin çevrimiçi olman gerekmez.</p>') : "", '</section>\n  <section class="block sd-f"><label class="lbl" for="sf-l">Kitapçık bağlantısı <span class="f-opt">kâğıt dağıtacaksan boş bırak</span></label><input class="input" id="sf-l" type="url" inputmode="url" maxlength="500" autocomplete="off" data-sdf="link" placeholder="https://…" value="').concat(esc(F.link), '"><p class="hint">Drive\'a ya da sitene koyduğun PDF\'in bağlantısı. Öğrencilere deneme başlayınca açılır.</p>\n    <label class="lbl" for="sf-o">Öğrencilere not <span class="f-opt">isteğe bağlı</span></label><input class="input" id="sf-o" maxlength="300" autocomplete="off" data-sdf="not" placeholder="Örnek: A kitapçığını çözün" value="').concat(esc(F.not), '">\n    <label class="switch-row"><input type="checkbox" data-sdf="sira"').concat(F.sira ? " checked" : "", '><span><strong>Sıralama adlarla görünsün</strong><span class="hint">Kapalıyken her öğrenci yalnız kendi sırasını, ortalamayı ve adsız dağılımı görür.</span></span></label></section>\n  <p class="err" id="sf-e" role="alert"></p><div class="row"><button class="btn primary" data-act="sdf-ac">Denemeyi aç</button></div><p class="hint">Sınıfa haber gider. Cevap anahtarını şimdi, deneme sürerken ya da bitince ekleyebilirsin.</p>');
}
const sdhYerel = (d) => {
  const p = (n) => String(n).padStart(2, "0");
  return "".concat(d.getFullYear(), "-").concat(p(d.getMonth() + 1), "-").concat(p(d.getDate()), "T").concat(p(d.getHours()), ":").concat(p(d.getMinutes()));
};
const sdhAdlar = (g) => {
  const k = {};
  return g.map(([s, n]) => {
    k[s] = (k[s] || 0) + 1;
    return [k[s] > 1 ? "".concat(s, " ").concat(k[s]) : s, Math.round(Number(n)), s];
  });
};
function sdhAc(el) {
  return __async(this, null, function* () {
    const F = SDH.F, hata = (t) => {
      const e = $("#sf-e");
      if (e) {
        e.textContent = t;
        e.scrollIntoView({ block: "nearest" });
      }
    }, tur = sdhTuru(F), g = tur === "OZEL" ? sdhAdlar(sdhSatir(F)) : null, dk = F.dk === "" ? sdhOner(F) : Math.round(Number(F.dk));
    if (g && g.some((x) => !(x[1] >= 3 && x[1] <= 120))) return hata("Her testin soru sayısı 3 ile 120 arasında olmalı.");
    if (g && g.reduce((a, x) => a + x[1], 0) > 240) return hata("Bir denemede en çok 240 soru olabilir.");
    if (!(dk >= 5 && dk <= 360)) return hata("Süre 5 ile 360 dakika arasında olmalı.");
    if (!F.cls.length) return hata("En az bir sınıf seç.");
    let plan = "";
    if (F.saat) {
      const d = new Date(F.plan);
      if (!F.plan || isNaN(d)) return hata("Başlangıç saatini seç.");
      if (d.getTime() < sunAt() + 3e4) return hata("Başlangıç saati geçmişte kalmış.");
      plan = d.toISOString();
    }
    const link = F.link.trim();
    if (link && !/^https?:\/\/[^\s<>"]+$/.test(link)) return hata("Kitapçık bağlantısı https:// ile başlamalı.");
    hata("");
    const id = yield Cloud.rpc("ce_new", { p_classes: F.cls, p: { tur, title: (F.ad.trim() || sdhOnAd(F)).slice(0, 80), yapi: sdYapi(tur, g), secs: dk * 60, plan, link, note: F.not.trim(), sira: F.sira } });
    SDH.F = null;
    SDL.at = 0;
    location.replace("#/sdeneme/" + id);
  });
}
function sdhKapat() {
  sdhEkranKapat();
  Object.assign(SDH, { can: null, canAt: 0, R: null, rAt: 0, rErr: "", bitAt: 0, H: null, hk: "", cls: "", alan: "", sir: "net", ters: false, zor: false });
}
function sdhCanAl(zorla) {
  return __async(this, null, function* () {
    if (SDH.busy || !zorla && Date.now() - SDH.canAt < 9e3) return;
    SDH.busy = true;
    SDH.canAt = Date.now();
    const id = SD.id;
    try {
      const r = yield Cloud.rpc("ce_canli", { p_id: id });
      if (SD.id !== id || !SD.q) return;
      SDH.can = r;
      if (r.durum !== SD.q.durum) sdYukle();
      else {
        if (r.kalan != null) SD.end = Date.now() + r.kalan * 1e3;
        sdCiz();
        sdhEkranBoya();
      }
    } catch (e) {
    } finally {
      SDH.busy = false;
    }
  });
}
function sdhRapAl() {
  return __async(this, null, function* () {
    if (SDH.rB) return;
    SDH.rB = true;
    SDH.rAt = Date.now();
    const id = SD.id;
    try {
      const r = yield Cloud.rpc("ce_rapor", { p_id: id });
      if (SD.id !== id) return;
      SDH.R = r;
      SDH.rErr = "";
    } catch (e) {
      if (SD.id === id) SDH.rErr = hataYaz(e);
    } finally {
      SDH.rB = false;
    }
    if (SD.id === id) sdCiz();
  });
}
function sdhGeldi(q, eski) {
  if (q.durum === "bitti") {
    if (eski && eski.durum === "acik") SDH.bitAt = Date.now();
    SDH.say = 0;
    sdhRapAl();
  } else sdhCanAl(true);
  sdhEkranBoya();
}
function sdhTik(q) {
  if (q.durum === "hazir") {
    if (Date.now() - SDH.canAt > 2e4) sdhCanAl();
  } else if (q.durum === "acik") sdhCanAl();
  else if (!q.yayin && SDH.R && !sheetEl) {
    const b = Date.now() - (new Date(q.bitis).getTime() || 0), g = Date.now() - SDH.rAt;
    if (g > 6e4 && b < 13e5 || SDH.bitAt && SDH.say < 4 && g > [2500, 4e3, 8e3, 15e3][SDH.say]) {
      SDH.say++;
      sdhRapAl();
    }
  }
  sdhEkranBoya();
}
const sdhIslem = (a, n) => Cloud.rpc("ce_do", Object.assign({ p_id: SD.id, p_action: a }, n ? { p_n: n } : {})).then(() => {
  SDL.at = 0;
  return sdYukle(true);
});
function sdhIc(q, bas) {
  if (q.durum === "hazir") return bas + sdhHazir(q);
  if (q.durum === "acik") return bas + sdhAcik(q);
  return bas + sdhRapor(q, String(route.arg || "").split("/")[1] || "");
}
const sdhUst = (q) => '<h1 class="page-title">'.concat(esc(q.title), '</h1><p class="sub">').concat(esc([sdBilgi(q), q.siniflar.map((c) => c.name).join(", ")].concat(q.durum === "bitti" && q.basla ? trDate(dayKey(new Date(q.basla))) : []).join(" · ")), "</p>");
const sdhSinif = (q, id) => q.siniflar.length > 1 ? (q.siniflar.find((c) => c.id === id) || { name: "" }).name : "";
function sdhAnahtarSatir(q) {
  const n = (q.key || "").replace(/[^A-E*]/g, "").length;
  return '<li class="'.concat(n ? "ok" : "", '"><span><strong>Cevap anahtarı</strong><span class="hint">').concat(n ? "".concat(n, "/").concat(q.n, " cevap girildi. Sonuçları açana kadar öğrencilere gönderilmez.") : "Daha eklenmedi. Fotoğrafını çekebilir, PDF'ini seçebilir ya da yapıştırabilirsin.", '</span></span><button class="btn sm').concat(n ? "" : " primary", '" data-act="sdh-anh">').concat(n ? "Düzelt" : "Ekle", "</button></li>");
}
const sdhAdL = (l) => '<ul class="sd-adl">'.concat(l.map((x) => '<li class="'.concat(x.v ? "ok" : "", '">').concat(avKisi(x, "xs"), "<span>").concat(esc(x.name || "Öğrenci"), "</span></li>")).join(""), "</ul>");
function sdhHazir(q) {
  const L = SDH.can ? SDH.can.yok.map((x) => Object.assign({ v: !!SD.kat[x.id] }, x)).sort((a, b) => (b.v ? 1 : 0) - (a.v ? 1 : 0) || String(a.name).localeCompare(String(b.name), "tr")) : null, h = L ? L.filter((x) => x.v).length : 0;
  return "".concat(sdhUst(q), '<section class="block sn-l sd-l">').concat(q.plan ? '<p class="hint">'.concat(esc(sdGun(q.plan)), '</p><p class="sd-ge" id="sd-geri" role="timer">').concat(sdKalan(Math.max(0, (new Date(q.plan).getTime() - sunAt()) / 1e3)), "</p><p>Saati gelince herkeste aynı anda kendiliğinden başlar.</p>") : '<p><strong>Herkes hazır olunca başlat.</strong></p><p class="hint">Bu sayfayı açan öğrencilerin formu, sen başlatınca kendiliğinden açılır.</p>', '\n    <div class="row"><button class="btn primary" data-act="sdh-bas">').concat(q.plan ? "Beklemeden başlat" : "Başlat", '</button><a class="btn" href="#/sdeneme/').concat(q.id, '/ekran">Sınıf ekranı</a></div></section>\n  <section class="block"><h2>Hazırlık</h2><ul class="sd-hl">').concat(sdhAnahtarSatir(q), '<li class="ok"><span><strong>Kitapçık</strong><span class="hint">').concat(q.link ? "Bağlantı, deneme başlayınca öğrencilere açılır." : "Kâğıttan çözülecek.").concat(q.note ? " Notun: ".concat(esc(q.note)) : "", '</span></span><button class="btn sm" data-act="sdh-duz">Değiştir</button></li></ul></section>\n  <section class="block"><div class="block-head"><h2>Öğrenciler</h2><span class="hint" role="status">').concat(L ? "".concat(h, "/").concat(L.length, " hazır") : "", "</span></div>").concat(!L ? bekle() : L.length ? sdhAdL(L) : '<p class="hint">Bu sınıflarda henüz öğrenci yok. Sınıf kodunu paylaş.</p>', "</section>");
}
function sdhAcik(q) {
  const C = SDH.can, L = C ? C.list.slice() : [], G = q.yapi.map((t) => [t[0], sdBoy(t)]), bit = L.filter((x) => x.bit).length, n = sunAt(), dk = (t) => Math.floor((n - new Date(t).getTime()) / 6e4), top = (x) => x.i.reduce((a, b) => a + b, 0), al = (x) => G.map((g, j) => j).filter((j) => !SET_NAME[x.alan] || q.tur !== "AYT" || sdhAlanTest(x.alan).includes(G[j][0]));
  L.sort((a, b) => (a.bit ? 1 : 0) - (b.bit ? 1 : 0) || top(b) - top(a));
  return "".concat(sdhUst(q), '<section class="block sn-l sd-l"><p class="sd-ge" data-sds role="timer">').concat(pmFmt(Math.max(0, (SD.end - Date.now()) / 1e3)), '</p><p role="status">').concat(C ? "".concat(L.length - bit, " öğrenci çözüyor").concat(bit ? ", ".concat(bit, " öğrenci teslim etti") : "").concat(C.yok.length ? ", ".concat(C.yok.length, " öğrenci girmedi") : "", ".") : "&nbsp;", '</p>\n    <div class="row"><a class="btn" href="#/sdeneme/').concat(q.id, '/ekran">Sınıf ekranı</a><button class="btn" data-act="sdh-uzat">5 dakika ekle</button><button class="btn danger" data-act="sdh-bit">Herkes için bitir</button></div>').concat(L.length && bit === L.length && !C.yok.length ? '<p class="hint">Herkes teslim etti, beklemeden bitirebilirsin.</p>' : "", '</section>\n  <section class="block"><ul class="sd-hl">').concat(sdhAnahtarSatir(q), '</ul></section>\n  <section class="block"><div class="block-head"><h2>Kim nerede</h2><span class="hint">işaretlenen soru</span></div>').concat(!C ? bekle() : L.length ? '<ul class="sd-cl">'.concat(L.map((x) => {
    const s = x.bit ? 0 : dk(x.kay), a = al(x), t = a.reduce((y, j) => y + G[j][1], 0);
    return '<li class="'.concat(x.bit ? "bit" : "", '">').concat(avKisi(x, "sm"), '<span class="sd-ck"><strong>').concat(esc(x.name || "Öğrenci"), '</strong><span class="hint">').concat(esc([sdhSinif(q, x.cls), q.tur === "AYT" && SET_NAME[x.alan] ? SET_NAME[x.alan].replace("AYT ", "") : "", x.bit ? "teslim etti" : s >= 3 ? "".concat(s, " dakikadır bağlantısı yok") : "çözüyor"].filter(Boolean).join(" · ")), '</span></span><span class="sd-cb" aria-hidden="true">').concat(a.map((j) => '<span style="flex:'.concat(G[j][1], '" title="').concat(esc(G[j][0]), " ").concat(x.i[j], "/").concat(G[j][1], '"><i style="width:').concat(Math.min(100, x.i[j] / G[j][1] * 100), '%"></i></span>')).join(""), "</span><b>").concat(top(x), "<small>/").concat(Math.min(t, sdSoru(q)), "</small></b></li>");
  }).join(""), "</ul>").concat(q.yapi.length > 1 && q.tur !== "AYT" ? '<p class="hint">Çubuklar sırayla: '.concat(esc(G.map((g) => g[0]).join(", ")), ".</p>") : "") : '<p class="hint">Giren olunca burada görünür.</p>', "</section>\n  ").concat(C && C.yok.length ? '<section class="block"><div class="block-head"><h2>Henüz girmeyenler</h2><span class="hint">'.concat(C.yok.length, "</span></div>").concat(sdhAdL(C.yok), "</section>") : "");
}
const sdhAlanTest = (set) => (SDH.at1 = SDH.at1 || {})[set] || (SDH.at1[set] = DNM.testler({ set }).map((t) => t.ad));
function sdhHesap(q, R) {
  const K = q.key || "", hk = [q.key, SDH.cls, SDH.alan, SDH.rAt, JSON.stringify(q.konu || {}).length].join("|");
  if (SDH.H && SDH.hk === hk) return SDH.H;
  const T = [], D = [];
  let o = 0;
  q.yapi.forEach(([ad, alt], j) => {
    const t = { ad, o, n: 0 };
    alt.forEach(([s, n], i) => {
      const ek = q.tur !== "OZEL" && i > 0 && alt[i - 1][0] === "Din Kültürü", e = q.tur === "OZEL" ? ad : ek ? "Din Kültürü" : s;
      let d = D.find((y) => y.ad === e && y.j === j);
      if (!d) D.push(d = { ad: e, s: (ek ? "Felsefe" : s).replace(/-2$/, ""), j, n: 0, b: [] });
      d.b.push([o + t.n, n]);
      if (!ek) d.n += n;
      t.n += n;
    });
    o += t.n;
    T.push(t);
  });
  const N = o, yer = sdhYerler(q), dersi = [];
  D.forEach((d, j) => d.b.forEach(([a, n]) => {
    for (let i = 0; i < n; i++) dersi[a + i] = j;
  }));
  const testi = [];
  T.forEach((t, j) => {
    for (let i = 0; i < t.n; i++) testi[t.o + i] = j;
  });
  const say = (S, a, n, z) => {
    for (let i = a; i < a + n; i++) if (z[S[i]] != null) z[S[i]]++;
    return z;
  }, bos = () => ({ d: 0, y: 0, b: 0 }), net = (z) => Math.round((z.d - z.y / 4) * 100) / 100;
  const hep = R.list.map((r) => {
    const S = Array.from({ length: N }, (_, i) => {
      const a = r.ans[i] || "-", k = K[i] || ".";
      return a === "-" ? "-" : k === "*" ? "i" : k === "." ? "e" : a === "." ? "b" : a === k ? "d" : "y";
    });
    return Object.assign({}, r, { S, dolu: /[A-E]/.test(r.ans), net: Number(r.net) || 0, D: D.map((d) => {
      const z = d.b.reduce((y, [a, n]) => say(S, a, n, y), bos());
      z.var = d.b.some(([a, n]) => r.ans.slice(a, a + n).replace(/-/g, ""));
      z.net = net(z);
      return z;
    }), T: T.map((t) => {
      const z = say(S, t.o, t.n, bos());
      z.var = !!r.ans.slice(t.o, t.o + t.n).replace(/-/g, "");
      z.net = net(z);
      z.sn = (r.sn || []).slice(t.o, t.o + t.n).reduce((a, b) => a + (+b || 0), 0);
      return z;
    }) });
  });
  const L = hep.filter((x) => x.dolu && (!SDH.cls || x.cls === SDH.cls) && (!SDH.alan || x.alan === SDH.alan)).sort((a, b) => b.net - a.net || a.y - b.y || String(a.name).localeCompare(String(b.name), "tr")), nets = L.map((x) => x.net);
  L.forEach((x) => {
    x.sira = sdSira(L.filter((z) => z.alan === x.alan).map((z) => z.net), x.net);
    x.of = L.filter((z) => z.alan === x.alan).length;
  });
  const Q = Array.from({ length: N }, (_, i) => {
    const j = testi[i], P = L.filter((x) => x.S[i] !== "-"), z = { i, s: yer[i], k: K[i] || ".", t: P.length, d: 0, y: 0, b: 0, c: { A: [], B: [], C: [], D: [], E: [], ".": [] }, sn: 0, j, no: i - T[j].o + 1, ds: D[dersi[i]] };
    let sn = 0, sk = 0;
    P.forEach((x) => {
      if (z[x.S[i]] != null) z[x.S[i]]++;
      (z.c[x.ans[i]] || []).push(x);
      const s = x.sn && +x.sn[i];
      if (s >= 3) {
        sn += s;
        sk++;
      }
    });
    z.sn = sk >= 2 ? sn / sk : 0;
    z.o = z.t && /[A-E]/.test(z.k) ? z.d / z.t : null;
    if (P.length >= 6 && /[A-E]/.test(z.k)) {
      const s = P.slice().sort((a, b) => b.T[j].net - a.T[j].net), g = Math.max(3, Math.round(P.length * 0.27)), ust = s.slice(0, g), alt = s.slice(-g);
      if (P.length >= 10 && z.d + z.y >= P.length / 2) z.ay = (ust.filter((x) => x.S[i] === "d").length - alt.filter((x) => x.S[i] === "d").length) / g;
      const say2 = (h) => ust.filter((x) => x.ans[i] === h).length / g, e = "ABCDE".split("").filter((h) => h !== z.k).sort((a, b) => say2(b) - say2(a))[0];
      if (say2(e) >= 0.6 && say2(z.k) <= 0.2 && z.c[e].length > z.c[z.k].length) z.sup = e;
    }
    return z;
  });
  const M = {};
  Object.keys(q.konu || {}).forEach((i) => {
    const k = sdKonu(q.konu[i]), z = Q[Number(i)];
    if (!k || !z || z.o == null) return;
    const m = M[k] = M[k] || { k, s: k.split("|")[0], ad: k.split("|")[1], n: 0, d: 0, t: 0, q: [], zy: [] };
    m.n++;
    m.d += z.d;
    m.t += z.t;
    m.q.push(z);
  });
  Object.values(M).forEach((m) => {
    m.o = m.t ? m.d / m.t : 0;
    m.zy = L.filter((x) => {
      const v = m.q.filter((z) => x.S[z.i] !== "-");
      return v.length && v.filter((z) => x.S[z.i] === "d").length / v.length < 0.5;
    });
  });
  const ort = (f) => {
    const l = L.filter(f.v).map(f.n);
    return l.length ? sdOrt(l) : null;
  };
  D.forEach((d, i) => {
    d.ort = ort({ v: (x) => x.D[i].var, n: (x) => x.D[i].net });
    d.kac = L.filter((x) => x.D[i].var).length;
  });
  T.forEach((t, i) => {
    t.ort = ort({ v: (x) => x.T[i].var, n: (x) => x.T[i].net });
    t.sn = ort({ v: (x) => x.T[i].var && x.T[i].sn > 60, n: (x) => x.T[i].sn });
  });
  SDH.hk = hk;
  return SDH.H = { T, D, Q, L, hep, N, nets, M: Object.values(M).sort((a, b) => a.o - b.o), bosK: hep.filter((x) => !x.dolu), alanlar: [...new Set(hep.map((x) => x.alan))], ort: sdOrt(nets), orta: nets.length ? nets.length % 2 ? nets[(nets.length - 1) / 2] : (nets[nets.length / 2 - 1] + nets[nets.length / 2]) / 2 : 0 };
}
const sdhQAd = (H, z) => "".concat(H.T[z.j].ad, " ").concat(z.no), sdhYz = (v) => "%" + Math.round(v * 100), sdhN1 = (v) => fmtNet(Math.round(v * 10) / 10);
const sdhAdlari = (l) => l.slice(0, 6).map((x) => esc(x.name || "Öğrenci")).join(", ") + (l.length > 6 ? " ve ".concat(l.length - 6, " kişi daha") : "");
function sdhOne(q, H, R) {
  const C = [], L = H.L, sup = H.Q.filter((z) => z.sup), dg = (z) => '<button class="link" data-act="sdh-q" data-i="'.concat(z.i, '">').concat(esc(sdhQAd(H, z)), "</button>");
  sup.slice(0, 4).forEach((z) => C.push(["kot", "".concat(dg(z), " sorusunun anahtarı yanlış olabilir: testte en başarılı olanların çoğu <strong>").concat(z.sup, "</strong> demiş, anahtarda ").concat(z.k, " var.")]));
  const zay = H.D.filter((d) => d.ort != null && d.kac >= 2).map((d) => [d, d.ort / d.n]).sort((a, b) => a[1] - b[1]);
  if (zay.length > 2 && zay[0][1] < 0.5) C.push(["kot", "En zayıf ders <strong>".concat(esc(zay[0][0].ad), "</strong>: ").concat(zay[0][0].n, " soruda ortalama ").concat(sdhN1(zay[0][0].ort), " net. En güçlüsü ").concat(esc(zay[zay.length - 1][0].ad), ", ").concat(zay[zay.length - 1][0].n, " soruda ").concat(sdhN1(zay[zay.length - 1][0].ort), " net.")]);
  if (H.M.length > 2 && H.M[0].o < 0.5) C.push(["kot", "En çok kaybedilen konu <strong>".concat(esc(H.M[0].ad), "</strong> (").concat(esc(H.M[0].s), "): doğru oranı ").concat(sdhYz(H.M[0].o), ".")]);
  const zor = H.Q.filter((z) => z.o != null && z.t >= 3 && !z.sup).sort((a, b) => a.o - b.o).slice(0, 5);
  if (zor.length === 5 && zor[0].o < 0.5) C.push(["", "En çok kaçırılan sorular: ".concat(zor.map((z) => "".concat(dg(z), " (").concat(sdhYz(z.o), ")")).join(", "), ".")]);
  H.T.forEach((t, j) => {
    if (t.n < 15) return;
    const P = L.filter((x) => x.T[j].var), k = P.map((x) => {
      let s = 0, i = t.o + t.n - 1;
      while (i >= t.o && (x.S[i] === "-" || x.S[i] === "b")) {
        if (x.S[i] === "b") s++;
        i--;
      }
      return i < t.o ? 0 : s;
    }), m = k.filter((s) => s >= Math.max(5, t.n * 0.15));
    if (P.length >= 4 && m.length / P.length >= 0.3) C.push(["kot", "".concat(esc(t.ad), " testinin sonunu boş bırakan çok: ").concat(P.length, " kişiden ").concat(m.length, ", ortalama son ").concat(Math.round(sdOrt(m)), " soru. Süre yetmemiş olabilir.")]);
  });
  const rst = L.filter((x) => x.y > x.d && x.y >= 10);
  if (rst.length) C.push(["", "Yanlışı doğrusundan çok olan ".concat(rst.length, " öğrenci var: ").concat(sdhAdlari(rst), ". Emin olmadıklarını boş bırakmayı konuşabilirsin.")]);
  const fr = L.filter((x) => x.once != null).map((x) => [x, x.net - Number(x.once)]).sort((a, b) => b[1] - a[1]);
  if (fr.length >= 2) {
    const [u, f] = fr[0], [a, g] = fr[fr.length - 1];
    if (f >= 3) C.push(["iyi", "Önceki sınıf denemesine göre en çok yükselen <strong>".concat(esc(u.name), "</strong> (+").concat(sdhN1(f), ").")]);
    if (g <= -3) C.push(["kot", "En çok düşen <strong>".concat(esc(a.name), "</strong> (").concat(sdhN1(g), ").")]);
  }
  const gec = H.hep.filter((x) => x.gec > 60);
  if (gec.length) C.push(["", "Süre bittikten sonra gelen kâğıt var: ".concat(gec.slice(0, 5).map((x) => "".concat(esc(x.name), " (").concat(Math.round(x.gec / 60), " dk)")).join(", "), ". İnternetleri kesilmiş olabilir.")]);
  if (R.yok.length || H.bosK.length) C.push(["", "Girmeyenler: ".concat(sdhAdlari(R.yok.concat(H.bosK)), ".")]);
  return C;
}
const SDH_SEK = [["", "Özet"], ["ogrenci", "Öğrenciler"], ["soru", "Sorular"], ["konu", "Konular"]];
function sdhRapor(q, tab) {
  const v = sdhVar(q), R = SDH.R, ust = sdhUst(q), ac = q.yayin ? "" : v ? '<section class="block sd-ac"><div><strong>Sonuçlar şu an yalnız sende.</strong><span class="hint">Rapora bak, anahtarı kontrol et. Açınca her öğrenci netini, doğru cevapları ve sınıftaki yerini görür.</span></div><button class="btn primary" data-act="sdh-yay">Sonuçları aç</button></section>' : '<section class="block sd-ac"><div><strong>Sıra cevap anahtarında.</strong><span class="hint">Fotoğrafını çek, PDF\'ini seç ya da yapıştır; netler ve rapor hemen çıkar.</span></div><button class="btn primary" data-act="sdh-anh">Anahtarı ekle</button></section>';
  if (!R) return ust + (SDH.rErr ? '<p class="err">'.concat(esc(SDH.rErr), '</p><button class="btn" data-act="sdh-yen">Tekrar dene</button>') : ac + bekle("Kâğıtlar geliyor…"));
  if (!R.list.length) return ust + emptyBlock("Kimse girmedi", "Bu denemede işaretlenmiş kâğıt yok.", "");
  if (!v) return "".concat(ust).concat(ac, '<section class="block"><div class="block-head"><h2>Kâğıtlar</h2><span class="hint">').concat(R.list.length, ' kâğıt</span></div><ul class="sd-cl">').concat(R.list.map((x) => "<li>".concat(avKisi(x, "sm"), '<span class="sd-ck"><strong>').concat(esc(x.name || "Öğrenci"), '</strong><span class="hint">').concat(esc(sdhSinif(q, x.cls)), "</span></span><b>").concat(x.ans.replace(/[^A-E]/g, "").length, "<small> işaretli</small></b></li>")).join(""), "</ul>").concat(R.yok.length ? '<p class="hint">Girmeyenler: '.concat(sdhAdlari(R.yok), "</p>") : "", "</section>");
  const H = sdhHesap(q, R), cip = (l, s, a, hep) => l.length > 1 ? '<div class="chips" role="group" aria-label="'.concat(hep, '"><button class="fchip').concat(s ? "" : " on", '" data-act="').concat(a, '" data-k="" aria-pressed="').concat(!s, '">').concat(hep, "</button>").concat(l.map(([k, ad]) => '<button class="fchip'.concat(s === k ? " on" : "", '" data-act="').concat(a, '" data-k="').concat(esc(k), '" aria-pressed="').concat(s === k, '">').concat(esc(ad), "</button>")).join(""), "</div>") : "";
  return "".concat(ust).concat(ac, '<nav class="seg scroll snf" aria-label="Rapor bölümleri">').concat(SDH_SEK.map(([k, l]) => '<a class="seg-b'.concat(tab === k ? " on" : "", '" href="#/sdeneme/').concat(q.id).concat(k ? "/" + k : "", '"').concat(tab === k ? ' aria-current="page"' : "", ">").concat(l, "</a>")).join(""), "</nav>\n  ").concat(cip(q.siniflar.map((c) => [c.id, c.name]), SDH.cls, "sdh-cls", "Bütün sınıflar")).concat(cip(H.alanlar.map((a) => [a, (SET_NAME[a] || a).replace("AYT ", "")]), SDH.alan, "sdh-alan", "Bütün alanlar")).concat(H.L.length ? ({ ogrenci: sdhOgrenciler, soru: sdhSorular, konu: sdhKonular }[tab] || sdhOzet)(q, H, R) : '<p class="hint">Bu seçimde değerlendirilecek kâğıt yok.</p>');
}
function sdhOzet(q, H, R) {
  const L = H.L, on = L.filter((x) => x.once != null), kar = q.tur === "AYT" && !SDH.alan && H.alanlar.length > 1, C = sdhOne(q, H, R), F = on.length >= 2 ? sdOrt(on.map((x) => x.net - Number(x.once))) : null, top = L.length + (SDH.cls || SDH.alan ? 0 : R.yok.length + H.bosK.length);
  return '<div class="gr-ks">'.concat(grKutu("Katılım", "".concat(L.length).concat(top > L.length ? "/" + top : ""), null, top > L.length ? "".concat(top - L.length, " kişi girmedi") : "herkes girdi")).concat(grKutu("Ortalama net", sdhN1(H.ort), F != null ? { iyi: F >= 0, t: sdArt(F) } : null, F != null ? "öncekine göre" : "")).concat(grKutu("Ortanca", sdhN1(H.orta), null, "yarısı bunun üstünde")).concat(grKutu("En yüksek", sdhN1(H.nets[0]), null, L[0].name || ""), "</div>\n  ").concat(C.length ? '<section class="block"><h2>Öne çıkanlar</h2><ul class="dnm-c">'.concat(C.map((c) => '<li class="'.concat(c[0], '">').concat(c[1], "</li>")).join(""), "</ul></section>") : "", "\n  ").concat(L.length >= 3 ? '<section class="block"><h2>Netlerin dağılımı</h2>'.concat(kar ? '<p class="hint">Alanların testleri farklı; karşılaştırmak için yukarıdan alan seç.</p>' : "").concat(sdDagilim(H.nets), "</section>") : "", '\n  <section class="block"><h2>Ders ders</h2><div class="ex-tbl-w"><table class="dnm-t"><thead><tr><th>Ders</th><th>Soru</th><th>Ortalama net</th><th>Başarı</th></tr></thead><tbody>').concat(H.D.filter((d) => d.ort != null).map((d) => "<tr>".concat(dnmDers(d.ad, d.s), "<td>").concat(d.n, "</td><td><strong>").concat(sdhN1(d.ort), '</strong></td><td><span class="sd-br" aria-hidden="true"><i style="width:').concat(clamp(d.ort / d.n * 100, 0, 100), '%"></i></span>').concat(sdhYz(Math.max(0, d.ort / d.n)), "</td></tr>")).join(""), "</tbody></table></div>").concat(H.T.some((t) => t.sn) ? '<p class="hint">Testlere ayrılan ortalama süre: '.concat(esc(H.T.filter((t) => t.sn).map((t) => "".concat(t.ad, " ").concat(Math.round(t.sn / 60), " dk")).join(", ")), ".</p>") : "", "</section>\n  ").concat(q.siniflar.length > 1 && !SDH.cls ? '<section class="block"><h2>Sınıf sınıf</h2><div class="ex-tbl-w"><table class="dnm-t"><thead><tr><th>Sınıf</th><th>Giren</th><th>Ortalama</th><th>En yüksek</th></tr></thead><tbody>'.concat(q.siniflar.map((c) => [c, L.filter((x) => x.cls === c.id).map((x) => x.net)]).filter((y) => y[1].length).sort((a, b) => sdOrt(b[1]) - sdOrt(a[1])).map(([c, l]) => '<tr><th scope="row">'.concat(esc(c.name), "</th><td>").concat(l.length, "</td><td><strong>").concat(sdhN1(sdOrt(l)), "</strong></td><td>").concat(sdhN1(Math.max(...l)), "</td></tr>")).join(""), "</tbody></table></div></section>") : "", '\n  <section class="block"><h2>Dışarı al</h2><div class="row"><button class="btn" data-act="sdh-pdf">Sınıf raporu (PDF)</button><button class="btn" data-act="sdh-karne">Öğrenci karneleri (PDF)</button><button class="btn" data-act="sdh-csv">Excel tablosu</button></div><p class="hint">Karnede öğrencinin netleri, sınıfla farkı, yanlışları ve doğru cevapları vardır; her öğrenci ayrı sayfada.</p></section>');
}
function sdhOgrenciler(q, H) {
  const K = { sira: (x) => x.sira, ad: (x) => String(x.name || ""), net: (x) => x.net, d: (x) => x.d, y: (x) => x.y, b: (x) => x.b, f: (x) => x.once == null ? -999 : x.net - Number(x.once) };
  H.T.forEach((t, j) => {
    K["t" + j] = (x) => x.T[j].var ? x.T[j].net : -999;
  });
  const f = K[SDH.sir] || K.net, m = SDH.ters ? -1 : 1, metin = SDH.sir === "ad", L = H.L.slice().sort((a, b) => m * (metin ? f(a).localeCompare(f(b), "tr") : f(b) - f(a))), fv = L.some((x) => x.once != null);
  const th = (k, ad, tam) => '<th scope="col"'.concat(SDH.sir === k ? ' aria-sort="'.concat((SDH.ters ? !metin : metin) ? "ascending" : "descending", '"') : "", '><button class="sd-th').concat(SDH.sir === k ? " on" : "", '" data-act="sdh-sir" data-k="').concat(k, '"').concat(tam ? ' title="'.concat(esc(tam), '"') : "", ">").concat(esc(ad), "</button></th>"), kisa = (a) => ({ "Sosyal Bilimler": "Sosyal", "Fen Bilimleri": "Fen", "Edebiyat ve Sosyal 1": "Edb-Sos 1" })[a] || a;
  return '<section class="block"><p class="hint">Karnesi için öğrencinin adına, sıralamak için başlığa dokun.'.concat(H.alanlar.length > 1 ? " Sıra, öğrencinin kendi alanı içindedir." : "", '</p><div class="ex-tbl-w sd-tw"><table class="dnm-t sd-tb"><thead><tr>').concat(th("ad", "Öğrenci")).concat(th("net", "Net")).concat(H.T.length > 1 ? H.T.map((t, j) => th("t" + j, kisa(t.ad), t.ad)).join("") : "").concat(th("d", "D", "Doğru")).concat(th("y", "Y", "Yanlış")).concat(th("b", "B", "Boş")).concat(fv ? th("f", "Değişim", "Önceki sınıf denemesine göre") : "", "</tr></thead><tbody>").concat(L.map((x) => '<tr><th scope="row"><button class="link" data-act="sdh-o" data-u="'.concat(x.id, '"><span class="sd-no">').concat(x.sira, "</span>").concat(esc(x.name || "Öğrenci"), "</button>").concat(q.siniflar.length > 1 || H.alanlar.length > 1 ? '<span class="hint">'.concat(esc([sdhSinif(q, x.cls), H.alanlar.length > 1 ? (SET_NAME[x.alan] || "").replace("AYT ", "") : ""].filter(Boolean).join(", ")), "</span>") : "", "</th><td><strong>").concat(fmtNet(x.net), "</strong></td>").concat(H.T.length > 1 ? H.T.map((t, j) => "<td>".concat(x.T[j].var ? fmtNet(x.T[j].net) : "", "</td>")).join("") : "", "<td>").concat(x.d, "</td><td>").concat(x.y, "</td><td>").concat(x.b, "</td>").concat(fv ? "<td>".concat(x.once != null ? sdFark(x.net - Number(x.once)) : "", "</td>") : "", "</tr>")).join(""), "</tbody></table></div></section>");
}
const sdhKare = (H, z) => '<button class="dq sd-q'.concat(z.sup ? " sup" : "", '" style="--z:').concat(z.o == null ? 0 : Math.round((1 - z.o) * 62), '%" data-act="sdh-q" data-i="').concat(z.i, '" aria-label="').concat(esc(sdhQAd(H, z)), ", ").concat(z.o == null ? "değerlendirilmedi" : "yüzde " + Math.round(z.o * 100) + " doğru").concat(z.sup ? ", anahtarı şüpheli" : "", '"><span>').concat(z.no, "</span><b>").concat(z.o == null ? z.k === "*" ? "İpt" : "–" : sdhYz(z.o), "</b></button>");
function sdhSorular(q, H) {
  const Z = H.Q.filter((z) => z.t && z.o != null).sort((a, b) => a.o - b.o);
  return '<section class="block"><div class="block-head"><h2>Soru soru</h2><div class="seg small sd-zs" role="group" aria-label="Sıralama">'.concat([[0, "Kitapçık"], [1, "En zor"]].map(([k, l]) => '<button class="seg-b'.concat(SDH.zor === !!k ? " on" : "", '" data-act="sdh-zor" data-k="').concat(k, '" aria-pressed="').concat(SDH.zor === !!k, '">').concat(l, "</button>")).join(""), '</div></div><p class="hint">Sayı, soruyu doğru yapanların oranı; koyulaştıkça zorlanan çok.').concat(H.Q.some((z) => z.sup) ? " Kesik çerçeveli soruların anahtarını kontrol et." : "", " Seçeneklerin dağılımı ve kimlerin kaçırdığı için dokun.</p>\n    ").concat(SDH.zor ? '<ul class="sd-zl">'.concat(Z.slice(0, 30).map((z) => '<li><button data-act="sdh-q" data-i="'.concat(z.i, '"><strong>').concat(esc(sdhQAd(H, z)), '</strong><span class="hint">').concat(esc(sdKonu(q.konu && q.konu[z.i]).split("|")[1] || z.ds.ad), '</span><span class="sd-br" aria-hidden="true"><i style="width:').concat(z.o * 100, '%"></i></span><b>').concat(sdhYz(z.o), "</b></button></li>")).join(""), "</ul>") : H.T.map((t) => {
    const l = H.Q.slice(t.o, t.o + t.n).filter((z) => z.t);
    return l.length ? '<div class="dnm-g"><p class="ktp-uh"><strong>'.concat(esc(t.ad), "</strong><span>ortalama ").concat(sdhN1(t.ort || 0), ' net</span></p><div class="dq-g">').concat(l.map((z) => sdhKare(H, z)).join(""), "</div></div>") : "";
  }).join(""), "</section>");
}
function sdhKonular(q, H) {
  const M = H.M, eks = H.Q.filter((z) => z.t && z.o != null && !sdKonu(q.konu && q.konu[z.i])).sort((a, b) => a.o - b.o), ilk = eks.slice(0, 8);
  return "".concat(M.length ? '<section class="block"><h2>Sınıfın konu haritası</h2><p class="hint">En çok zorlanılan üstte. Düğme, o konudan bankadaki sorularla mini sınav hazırlar.</p><ul class="sd-kl">'.concat(M.map((m) => '<li><span class="sd-kb"><strong>'.concat(esc(m.ad), '</strong><span class="hint">').concat(esc(m.s), ", ").concat(m.n, " soru").concat(m.zy.length ? ". Yarısından azını yapan ".concat(m.zy.length, " kişi") : "", '</span></span><span class="sd-br" aria-hidden="true"><i style="width:').concat(m.o * 100, '%"></i></span><b>').concat(sdhYz(m.o), '</b><button class="btn sm" data-act="sdh-mini" data-k="').concat(esc(m.k), '">Mini sınav</button></li>')).join(""), "</ul></section>") : "", "\n  ").concat(eks.length ? '<section class="block"><h2>'.concat(M.length ? "Konusu seçilmemiş sorular" : "Soruların konusunu seç", "</h2><p>").concat(M.length ? "" : "Konular belli olunca sınıfın hangi konuda zorlandığı, kimin neye çalışması gerektiği çıkar. ", 'Cevap anahtarının PDF\'inde konular yazıyorsa kendiliğinden gelir. Yoksa en çok kaçırılanlardan başla:</p><div class="dq-g">').concat(ilk.map((z) => '<button class="dq sd-q" style="--z:'.concat(Math.round((1 - z.o) * 62), '%" data-act="sdh-q" data-i="').concat(z.i, '" aria-label="').concat(esc(sdhQAd(H, z)), ', konu seç"><span>').concat(esc(H.T[z.j].ad.slice(0, 3)), " ").concat(z.no, "</span><b>").concat(sdhYz(z.o), "</b></button>")).join(""), "</div>").concat(eks.length > ilk.length ? '<p class="hint">Konusu olmayan '.concat(eks.length, " soru var.</p>") : "", "</section>") : "");
}
function sdhSoru(i) {
  const q = SD.q, H = sdhHesap(q, SDH.R), z = H.Q[i];
  if (!z) return;
  const kon = topicsOfSubject(z.s), sec = sdKonu(q.konu && q.konu[i]), mx = Math.max(1, ..."ABCDE.".split("").map((h) => z.c[h].length));
  const box = openSheet(sdhQAd(H, z), "".concat(z.sup ? '<p class="sd-sup"><strong>Anahtar yanlış olabilir.</strong> Bu testte en başarılı olanların çoğu '.concat(z.sup, " demiş.</p>") : "", "<p>").concat(z.o == null ? z.k === "*" ? "Bu soru iptal, değerlendirilmiyor." : "Bu sorunun anahtarı girilmemiş." : "<strong>".concat(sdhYz(z.o), "</strong> doğru: ").concat(z.t, " kişiden ").concat(z.d, " doğru, ").concat(z.y, " yanlış, ").concat(z.b, " boş.")).concat(z.sn ? " Ortalama ".concat(ynSn(z.sn), ".") : "").concat(z.ay != null ? " ".concat(z.ay >= 0.4 ? "Bilenle bilmeyeni iyi ayırıyor." : z.ay < 0.1 ? "Bilenle bilmeyeni ayırmıyor; soru ya da anahtar sorunlu olabilir." : "") : "", '</p>\n    <ul class="sd-sc">').concat("ABCDE.".split("").map((h) => {
    const l = z.c[h];
    return '<li class="'.concat(h === z.k ? "ok" : "", '"><details').concat(l.length ? "" : ' class="yok"', "><summary><b>").concat(h === "." ? "Boş" : h, '</b><span class="sd-br" aria-hidden="true"><i style="width:').concat(l.length / mx * 100, '%"></i></span><span>').concat(l.length, " kişi").concat(h === z.k ? ", doğru" : "", "</span></summary>").concat(l.length ? '<p class="hint">'.concat(l.map((x) => esc(x.name || "Öğrenci")).join(", "), "</p>") : "", "</details></li>");
  }).join(""), "</ul>\n    ").concat(kon.length ? '<label class="lbl" for="sq-k">Konusu</label><select id="sq-k"><option value="">Seç</option>'.concat(kon.map((k) => '<option value="'.concat(esc(z.s + "|" + k), '"').concat(sec === z.s + "|" + k ? " selected" : "", ">").concat(esc(k), "</option>")).join(""), "</select>") : "", '\n    <p class="f-h" id="sq-l">Doğru cevap</p><div class="ak-h" role="group" aria-labelledby="sq-l">').concat("ABCDE".split("").map((h) => '<button data-h="'.concat(h, '" class="').concat(h === z.k ? "on" : "", '" aria-pressed="').concat(h === z.k, '">').concat(h, "</button>")).join(""), '<button data-h="*" class="dar').concat(z.k === "*" ? " on" : "", '" aria-pressed="').concat(z.k === "*", '">İptal</button></div><p class="hint">Değiştirince bütün netler yeniden hesaplanır').concat(q.yayin ? ", öğrencilerdeki sonuç da güncellenir" : "", ".</p>"));
  if ($("#sq-k", box)) $("#sq-k", box).addEventListener("change", (e) => {
    const k = Object.assign({}, q.konu);
    if (e.target.value) k[i] = e.target.value;
    else delete k[i];
    sdhAnhYaz(q.key, k).then(() => toast("Konu kaydedildi."), (x) => toast(hataYaz(x)));
  });
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-h]");
    if (!b || b.dataset.h === z.k) return;
    const h = b.dataset.h;
    isYap(b, () => __async(this, null, function* () {
      yield sdhAnhYaz(q.key.slice(0, i) + h + q.key.slice(i + 1), null);
      closeSheet();
      toast("".concat(sdhQAd(H, z), ": ").concat(h === "*" ? "iptal edildi" : "doğru cevap ".concat(h), ". Netler güncellendi."));
    }));
  });
}
function sdhAnhYaz(k, konu) {
  return __async(this, null, function* () {
    yield Cloud.rpc("ce_key", { p_id: SD.id, p_key: k, p_konu: konu });
    yield sdYukle(true);
  });
}
function sdhAnahtar() {
  const q = SD.q, G = sdhG(q), T = sdhYerler(q);
  dnmAnahtar({ ad: q.title, G, set: q.tur === "OZEL" ? "" : q.tur, c: "", k: sdhVar(q) ? q.key : "", dug: "Kaydet", not: "Okuma bu cihazda yapılır. Anahtar sunucuda saklanır; sonuçları açana kadar öğrencilere gönderilmez.", bitti: (k, kt) => __async(this, null, function* () {
    const kur = Object.assign({}, q.konu);
    Object.keys(kt || {}).forEach((i) => {
      const b = KNU.bul(kt[i], { s: T[i], x: q.tur === "OZEL" ? "" : kindOf(q.tur) });
      if (b && b.k && sdKonu(b.s + "|" + b.k)) kur[i] = b.s + "|" + b.k;
    });
    try {
      yield sdhAnhYaz(k, kur);
      toast("".concat(k.replace(/\./g, "").length, " cevap kaydedildi."));
    } catch (e) {
      toast(hataYaz(e), { label: "Tekrar dene", fn: () => sdhAnhYaz(k, kur).catch((x) => toast(hataYaz(x))) });
    }
  }) });
}
const sdhYerler = (q) => {
  const L = [];
  q.yapi.forEach((t) => t[1].forEach(([s, n]) => {
    for (let i = 0; i < n; i++) L.push(s.replace(/-2$/, ""));
  }));
  return L;
};
function sdhKacan(H, x) {
  return H.Q.filter((z) => (x.S[z.i] === "y" || x.S[z.i] === "b") && z.t >= 3 && z.o >= 0.6).sort((a, b) => b.o - a.o);
}
const sdhKonuL = (H, x) => H.M.map((m) => {
  const v = m.q.filter((z) => x.S[z.i] !== "-"), d = v.filter((z) => x.S[z.i] === "d").length;
  return { ad: m.ad, s: m.s, n: v.length, d, k: v.length - d };
}).filter((m) => m.k).sort((a, b) => b.k - a.k || a.d / a.n - b.d / b.n);
function sdhOgr(id) {
  const q = SD.q, H = sdhHesap(q, SDH.R), x = H.L.find((y) => y.id === id);
  if (!x) return;
  const kac = sdhKacan(H, x).slice(0, 12), kon = sdhKonuL(H, x).slice(0, 5), sn = x.T.map((t, j) => [H.T[j].ad, t.sn]).filter((t) => t[1] > 60);
  const box = openSheet(x.name || "Öğrenci", '<p class="hint">'.concat(esc([sdhSinif(q, x.cls), SET_NAME[x.alan] || "", x.gec > 60 ? "kâğıdı ".concat(Math.round(x.gec / 60), " dakika geç geldi") : ""].filter(Boolean).join(" · ")), '</p><div class="ex-big"><p><strong>').concat(fmtNet(x.net), "</strong> net</p>").concat(x.once != null ? sdFark(x.net - Number(x.once)) : "", '<span class="hint">').concat(x.of, " kişide ").concat(x.sira, ". sırada. ").concat(x.d, " doğru, ").concat(x.y, " yanlış, ").concat(x.b, ' boş</span></div>\n    <div class="ex-tbl-w"><table class="dnm-t"><thead><tr><th>Ders</th>').concat(dnmTh("Doğru", "D")).concat(dnmTh("Yanlış", "Y")).concat(dnmTh("Boş", "B"), "<th>Net</th>").concat(dnmTh("Ortalama", "Ort."), "<th>Fark</th></tr></thead><tbody>").concat(H.D.map((d, i) => x.D[i].var ? '<tr><th scope="row">'.concat(esc(d.ad), "</th><td>").concat(x.D[i].d, "</td><td>").concat(x.D[i].y, "</td><td>").concat(x.D[i].b, "</td><td><strong>").concat(fmtNet(x.D[i].net), "</strong></td><td>").concat(sdhN1(d.ort), "</td><td>").concat(sdFark(x.D[i].net - d.ort), "</td></tr>") : "").join(""), '</tbody></table></div>\n    <div id="so-g"></div>').concat(kac.length ? '<p class="f-h">Sınıfın çoğu yaptı, o kaçırdı</p><p>'.concat(kac.map((z) => "".concat(esc(sdhQAd(H, z)), " (").concat(sdhYz(z.o), ")")).join(", "), "</p>") : "").concat(kon.length ? '<p class="f-h">En çok kaybettiği konular</p><p>'.concat(kon.map((m) => "".concat(esc(m.ad), " (").concat(m.n, " soruda ").concat(m.k, " kayıp)")).join(", "), "</p>") : "").concat(sn.length ? '<p class="f-h">Süreyi nasıl kullandı</p><p>'.concat(sn.map((t) => "".concat(esc(t[0]), " ").concat(Math.round(t[1] / 60), " dk")).join(", "), "</p>") : "", '\n    <div class="row"><button class="btn primary" id="so-p">Karneyi paylaş</button><button class="btn" id="so-d">PDF karne</button></div>'));
  $("#so-d", box).addEventListener("click", () => {
    closeSheet();
    exportPdf([sdhKarne(q, H, x)], sdhDosya(q, x.name) + ".pdf");
  });
  $("#so-p", box).addEventListener("click", () => __async(this, null, function* () {
    const t = sdhMetin(q, H, x);
    try {
      if (navigator.share) {
        yield navigator.share({ text: t });
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    try {
      yield navigator.clipboard.writeText(t);
      toast("Karne kopyalandı, istediğin yere yapıştır.");
    } catch (e) {
      toast("Kopyalanamadı.");
    }
  }));
  Cloud.rpc("ce_gecmis", { p_id: q.id, p_user: x.id }).then((l) => {
    l = (l || []).filter((y) => y.alan === x.alan && y.alan !== "OZEL").reverse();
    const el = $("#so-g", box);
    if (!el || l.length < 2) return;
    el.innerHTML = '<p class="f-h">Sınıf denemelerindeki netleri</p>'.concat(grCizgi(l.map((y) => ({ ad: trDate(dayKey(new Date(y.at))), v: Number(y.net), tip: "".concat(fmtNet(y.net), " net, ").concat(y.kac, " kişide ").concat(y.sira, ".|").concat(y.title) })), { ad: "Netlerin değişimi", yaz: (v) => fmtNet(v), bas: ["Deneme", "Net"], boy: 110 }));
  }, () => {
  });
}
const sdhDosya = (q, ad) => "".concat(q.title).concat(ad ? " - " + ad : "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || "deneme";
function sdhMetin(q, H, x) {
  const kac = sdhKacan(H, x).slice(0, 8), kon = sdhKonuL(H, x).slice(0, 4);
  return ["".concat(x.name || "Öğrenci", ": ").concat(q.title, " (").concat(trDate(dayKey(new Date(q.basla))), ")"), "• Net: ".concat(fmtNet(x.net), " (").concat(x.d, " doğru, ").concat(x.y, " yanlış, ").concat(x.b, " boş)"), "• Sıra: ".concat(x.of, " kişide ").concat(x.sira, ". Ortalama: ").concat(sdhN1(sdOrt(H.L.filter((y) => y.alan === x.alan).map((y) => y.net))), " net"), x.once != null ? "• Önceki sınıf denemesine göre: ".concat(sdArt(x.net - Number(x.once)), " net") : "", "• Dersler: ".concat(H.D.map((d, i) => x.D[i].var ? "".concat(d.ad, " ").concat(fmtNet(x.D[i].net)) : "").filter(Boolean).join(", ")), kac.length ? "• Önce bakılacak sorular: ".concat(kac.map((z) => sdhQAd(H, z)).join(", ")) : "", kon.length ? "• Tekrar edilecek konular: ".concat(kon.map((m) => m.ad).join(", ")) : "", "Ders Özetim"].filter(Boolean).join("\n");
}
const sdhTablo = (bas, l) => '<table class="dnm-t"><thead><tr>'.concat(bas.map((b) => "<th>".concat(esc(b), "</th>")).join(""), "</tr></thead><tbody>").concat(l.map((r) => "<tr>".concat(r.map((c, i) => i ? "<td>".concat(esc(c === "" ? "–" : c), "</td>") : "<th>".concat(esc(c), "</th>")).join(""), "</tr>")).join(""), "</tbody></table>");
const sdhKutular = (l) => '<div class="sd-pk">'.concat(l.map(([a, v]) => "<span><small>".concat(esc(a), "</small><strong>").concat(esc(v), "</strong></span>")).join(""), "</div>");
const sdhBas = (q, sol, ad) => '<header class="d-head"><p class="d-course"><span>'.concat(esc(sol), "</span><span>").concat(esc(trDate(dayKey(new Date(q.basla))) + " " + new Date(q.basla).getFullYear()), '</span></p><h1 class="d-title">').concat(esc(ad), "</h1></header>");
function sdhKarne(q, H, x) {
  const A = H.L.filter((y) => y.alan === x.alan).map((y) => y.net), fr = sdArt, ys = H.T.map((t, j) => {
    if (!x.T[j].var) return null;
    const v = (h) => H.Q.slice(t.o, t.o + t.n).filter((z) => x.S[z.i] === h), l = v("y"), b = v("b");
    return l.length || b.length ? [t.ad, l.map((z) => "".concat(z.no, " ").concat(x.ans[z.i], " (").concat(z.k, ")")).join(", "), b.map((z) => "".concat(z.no, " (").concat(z.k, ")")).join(", ")] : null;
  }).filter(Boolean), kac = sdhKacan(H, x).slice(0, 10), kon = sdhKonuL(H, x).slice(0, 8);
  return '<article class="d sd-kn">'.concat(sdhBas(q, q.title, x.name || "Öğrenci")).concat(sdhKutular([["Net", fmtNet(x.net)], ["Sıra", "".concat(x.sira, " / ").concat(x.of)], ["Ortalama", sdhN1(sdOrt(A))], ["Doğru, yanlış, boş", "".concat(x.d, ", ").concat(x.y, ", ").concat(x.b)]].concat(x.once != null ? [["Öncekine göre", fr(x.net - Number(x.once))]] : [])), "\n    <h2>Dersler</h2>").concat(sdhTablo(["Ders", "Soru", "Doğru", "Yanlış", "Boş", "Net", "Ortalama", "Fark"], H.D.map((d, i) => x.D[i].var ? [d.ad, d.n, x.D[i].d, x.D[i].y, x.D[i].b, fmtNet(x.D[i].net), sdhN1(d.ort), fr(x.D[i].net - d.ort)] : null).filter(Boolean)), "\n    ").concat(kac.length ? "<h2>Önce bunlara bak</h2><p>Sınıfın çoğunun yaptığı, senin kaçırdığın sorular: ".concat(esc(kac.map((z) => sdhQAd(H, z)).join(", ")), ".</p>") : "").concat(kon.length ? '<h2>Tekrar edilecek konular</h2><ul class="d-list">'.concat(kon.map((m) => "<li>".concat(esc(m.ad), " (").concat(esc(m.s), "): ").concat(m.n, " soruda ").concat(m.k, " kayıp</li>")).join(""), "</ul>") : "").concat(ys ? '<h2>Yanlışlar ve boşlar</h2><div class="sd-yb">'.concat(sdhTablo(["Test", "Yanlışlar", "Boşlar"], ys), '</div><p class="hint">Soru numarası ve işaretin; ayraç içindeki doğru cevap.</p>') : "", "</article>");
}
function sdhPdf(q, H, R) {
  const L = H.L, parca = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n)), T = H.T, kisa = (a) => a.replace(" Bilimleri", "").replace(" Bilimler", "").replace("Edebiyat ve Sosyal 1", "Edb-Sos 1"), zor = H.Q.filter((z) => z.o != null && z.t).sort((a, b) => a.o - b.o).slice(0, 20), C = sdhOne(q, H, R).map((c) => c[1].replace(/<button[^>]*>|<\/button>/g, ""));
  exportPdf(['<article class="d">'.concat(sdhBas(q, (SDH.cls ? q.siniflar.filter((c) => c.id === SDH.cls) : q.siniflar).map((c) => c.name).join(", "), q.title)).concat(sdhKutular([["Katılım", "".concat(L.length, " kişi")], ["Ortalama net", sdhN1(H.ort)], ["Ortanca", sdhN1(H.orta)], ["En yüksek", sdhN1(H.nets[0])]])).concat(C.length ? '<h2>Öne çıkanlar</h2><ul class="d-list">'.concat(C.map((c) => "<li>".concat(c, "</li>")).join(""), "</ul>") : "", "\n    <h2>Dersler</h2>").concat(sdhTablo(["Ders", "Soru", "Ortalama net", "Başarı"], H.D.filter((d) => d.ort != null).map((d) => [d.ad, d.n, sdhN1(d.ort), sdhYz(Math.max(0, d.ort / d.n))])), "\n    ").concat(parca(L, 26).map((l, i) => "<h2>Sıralama".concat(i ? " (devam)" : "", "</h2>").concat(sdhTablo(["Öğrenci", "Net"].concat(T.length > 1 ? T.map((t) => kisa(t.ad)) : [], ["D", "Y", "B"]), l.map((x) => ["".concat(x.sira, ". ").concat(x.name || "Öğrenci"), fmtNet(x.net)].concat(T.length > 1 ? x.T.map((t) => t.var ? fmtNet(t.net) : "") : [], [x.d, x.y, x.b]))))).join(""), "\n    <h2>En çok kaçırılan sorular</h2>").concat(sdhTablo(["Soru", "Doğru cevap", "Doğru oranı", "En çok seçilen yanlış"], zor.map((z) => {
    const e = "ABCDE".split("").filter((h) => h !== z.k).sort((a, b) => z.c[b].length - z.c[a].length)[0];
    return [sdhQAd(H, z), z.k, sdhYz(z.o), z.c[e].length ? "".concat(e, " (").concat(z.c[e].length, " kişi)") : ""];
  }))).concat(H.M.length ? "<h2>Konular</h2>".concat(sdhTablo(["Konu", "Ders", "Soru", "Başarı"], H.M.slice(0, 18).map((m) => [m.ad, m.s, m.n, sdhYz(m.o)]))) : "", "</article>")], sdhDosya(q, "sınıf raporu") + ".pdf");
}
function sdhCsv(q, H) {
  const h = (v) => {
    let s = typeof v === "number" ? String(v).replace(".", ",") : String(v == null ? "" : v);
    if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }, alan = H.alanlar.length > 1;
  const A = [["Sıra", "Öğrenci", "Sınıf"].concat(alan ? ["Alan"] : [], ["Net", "Doğru", "Yanlış", "Boş"], ...H.D.map((d) => ["".concat(d.ad, " D"), "".concat(d.ad, " Y"), "".concat(d.ad, " net")]))].concat(H.L.map((x) => [x.sira, x.name || "Öğrenci", (q.siniflar.find((c) => c.id === x.cls) || { name: "" }).name].concat(alan ? [SET_NAME[x.alan] || x.alan] : [], [x.net, x.d, x.y, x.b], ...x.D.map((d) => d.var ? [d.d, d.y, d.net] : ["", "", ""]))));
  const B = [["Soru", "Ders", "Konu", "Anahtar", "Doğru oranı (%)", "Doğru", "Yanlış", "Boş", "A", "B", "C", "D", "E", "Ortalama saniye"]].concat(H.Q.filter((z) => z.t).map((z) => [sdhQAd(H, z), z.ds.ad, sdKonu(q.konu && q.konu[z.i]).split("|")[1] || "", z.k === "*" ? "iptal" : z.k === "." ? "" : z.k, z.o == null ? "" : Math.round(z.o * 100), z.d, z.y, z.b].concat("ABCDE".split("").map((c) => z.c[c].length), [z.sn ? Math.round(z.sn) : ""])));
  return "\uFEFF" + A.concat([[]], B).map((r) => r.map(h).join(";")).join("\r\n");
}
function sdhSonra() {
  const q = SD.q, ac = route.page === "sdeneme" && String(route.arg || "").split("/")[1] === "ekran" && q && q.yonet;
  if (!ac) {
    sdhEkranKapat();
    return;
  }
  if ($("#sd-ek")) {
    sdhEkranBoya();
    return;
  }
  const el = document.createElement("div");
  el.id = "sd-ek";
  el.className = "sd-ek";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", "Sınıf ekranı");
  el.innerHTML = '<div class="sd-eu"><strong></strong><span><button class="btn sm" data-act="sdh-tam">Tam ekran</button><button class="icon-btn" data-act="sdh-ekk" aria-label="Sınıf ekranını kapat">'.concat(I.close, '</button></span></div><div class="sd-eo"><p class="sd-ed"></p><p class="sd-es" role="timer"></p><p class="sd-ea"></p></div><div class="sd-eq" hidden><div></div><p>Telefonunla okut, denemenin sayfası açılsın.</p></div>');
  document.body.appendChild(el);
  document.body.classList.add("sd-ekr");
  $(".icon-btn", el).focus({ preventScroll: true });
  loadJS("js/qr.js").then(() => {
    const k = $(".sd-eq div", el);
    if (k && document.contains(el)) k.innerHTML = QRK.svg(location.href.split("#")[0] + "#/sdeneme/" + q.id, "Denemenin sayfası");
    SDH.qr = 1;
    sdhEkranBoya();
  }, () => {
  });
  if (navigator.wakeLock) navigator.wakeLock.request("screen").then((l) => {
    if ($("#sd-ek")) SDH.wl = l;
    else l.release();
  }, () => {
  });
  sdhEkranBoya();
}
function sdhEkranKapat() {
  const el = $("#sd-ek");
  if (!el) return;
  el.remove();
  document.body.classList.remove("sd-ekr");
  SDH.qr = 0;
  if (SDH.wl) {
    try {
      SDH.wl.release();
    } catch (e) {
    }
    SDH.wl = null;
  }
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {
  });
}
function sdhEkranBoya() {
  const el = $("#sd-ek"), q = SD.q;
  if (!el || !q) return;
  const C = SDH.can, yz2 = (s, t) => {
    const e = $(s, el);
    if (e.textContent !== t) e.textContent = t;
  }, k = (SD.end - Date.now()) / 1e3, pl = q.plan ? (new Date(q.plan).getTime() - sunAt()) / 1e3 : 0, top = C ? C.list.length + C.yok.length : 0, bit = C ? C.list.filter((x) => x.bit).length : 0;
  yz2(".sd-eu strong", "".concat(q.title, " · ").concat(sdBilgi(q)));
  yz2(".sd-ed", q.durum === "hazir" ? q.plan ? "".concat(sdGun(q.plan), ", başlamasına") : "Birazdan başlıyor" : q.durum === "acik" ? k <= 300 ? "Son dakikalar" : "Kalan süre" : "Süre doldu");
  yz2(".sd-es", q.durum === "hazir" ? q.plan ? sdKalan(Math.max(0, pl)) : "Hazır olun" : q.durum === "acik" ? pmFmt(Math.max(0, k)) : "Kalemleri bırakın");
  yz2(".sd-ea", q.durum === "hazir" ? "".concat(sdKac()).concat(top ? "/" + top : "", " kişi hazır") : q.durum === "acik" ? C ? "".concat(C.list.length, " kişi çözüyor").concat(bit ? ", ".concat(bit, " kişi teslim etti") : "") : "" : "İşaretler kendiliğinden gönderildi.");
  el.classList.toggle("az", q.durum === "acik" && k <= 300);
  el.classList.toggle("yazi", q.durum === "bitti" || q.durum === "hazir" && !q.plan);
  $(".sd-eq", el).hidden = !SDH.qr || q.durum === "bitti" || q.durum === "acik" && !(C && C.yok.length);
}
function sdhDuz() {
  const q = SD.q, h = q.durum === "hazir";
  const box = openSheet("Denemeyi düzenle", '<label class="lbl" for="sz-ad">Adı</label><input class="input" id="sz-ad" maxlength="80" autocomplete="off" value="'.concat(esc(q.title), '">').concat(h ? '<label class="lbl" for="sz-dk">Süre (dakika)</label><input class="input" id="sz-dk" type="number" inputmode="numeric" min="5" max="360" value="'.concat(Math.round(q.secs / 60), '"><label class="lbl" for="sz-p">Başlangıç saati <span class="f-opt">boşsa sen başlatırsın</span></label><input class="input sd-dt" id="sz-p" type="datetime-local" value="').concat(q.plan ? sdhYerel(new Date(q.plan)) : "", '">') : "", '\n    <label class="lbl" for="sz-l">Kitapçık bağlantısı</label><input class="input" id="sz-l" type="url" inputmode="url" maxlength="500" autocomplete="off" placeholder="https://…" value="').concat(esc(q.link), '"><label class="lbl" for="sz-n">Öğrencilere not</label><input class="input" id="sz-n" maxlength="300" autocomplete="off" value="').concat(esc(q.note), '">\n    <label class="switch-row"><input type="checkbox" id="sz-s"').concat(q.sira ? " checked" : "", '><span><strong>Sıralama adlarla görünsün</strong><span class="hint">Kapalıyken her öğrenci yalnız kendi sırasını görür.</span></span></label><p class="err" id="sz-e" role="alert"></p><div class="row"><button class="btn primary" id="sz-go">Kaydet</button></div>'));
  $("#sz-go", box).addEventListener("click", (e) => {
    const v = (k) => $("#sz-" + k, box), p = { title: v("ad").value.trim(), link: v("l").value.trim(), note: v("n").value.trim(), sira: v("s").checked }, hata = (t) => {
      v("e").textContent = t;
    };
    if (!p.title) return hata("Denemeye bir ad ver.");
    if (p.link && !/^https?:\/\/[^\s<>"]+$/.test(p.link)) return hata("Kitapçık bağlantısı https:// ile başlamalı.");
    if (h) {
      const dk = Math.round(Number(v("dk").value));
      if (!(dk >= 5 && dk <= 360)) return hata("Süre 5 ile 360 dakika arasında olmalı.");
      p.secs = dk * 60;
      const s = v("p").value, eski = q.plan ? sdhYerel(new Date(q.plan)) : "";
      if (s !== eski) p.plan = s ? new Date(s).toISOString() : "";
    }
    hata("");
    isYap(e.target, () => __async(this, null, function* () {
      try {
        yield Cloud.rpc("ce_edit", { p_id: q.id, p });
      } catch (x) {
        hata(hataYaz(x));
        return;
      }
      SDL.at = 0;
      closeSheet();
      yield sdYukle(true);
      toast("Kaydedildi.");
    }));
  });
}
function sdhMen() {
  const q = SD.q, s = (a, t, c) => '<li><button data-a="'.concat(a, '"').concat(c ? ' class="'.concat(c, '"') : "", "><span>").concat(t, "</span></button></li>"), box = openSheet(q.title, '<ul class="menu">'.concat(s("duz", "Düzenle")).concat(s("anh", sdhVar(q) ? "Cevap anahtarını düzelt" : "Cevap anahtarı ekle")).concat(q.durum === "bitti" && sdhVar(q) && SDH.R && SDH.R.list.length ? s("csv", "Excel tablosunu indir") + s("pdf", "Sınıf raporunu PDF indir") : "").concat(q.yayin ? s("gizle", "Sonuçları öğrencilere kapat") : "").concat(s("sil", "Denemeyi ve kâğıtları sil", "danger"), "</ul>"));
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"), a = b && b.dataset.a;
    if (!b) return;
    if (a === "duz") return sdhDuz();
    if (a === "anh") return sdhAnahtar();
    if (a === "csv" || a === "pdf") {
      closeSheet();
      ACT["sdh-" + a]();
      return;
    }
    if (b.dataset.armed !== "1") {
      b.dataset.armed = "1";
      b.firstElementChild.textContent = a === "sil" ? "Bütün kâğıtlar silinir, geri gelmez. Tekrar dokun" : "Öğrenciler sonucu göremez. Tekrar dokun";
      return;
    }
    isYap(b, () => __async(this, null, function* () {
      if (a === "sil") {
        const g = sdGeri(q);
        yield Cloud.rpc("ce_do", { p_id: q.id, p_action: "sil" });
        closeSheet();
        SDL.at = 0;
        sdKapat();
        go(g);
        toast("Deneme silindi.");
      } else {
        yield sdhIslem("gizle");
        closeSheet();
        toast("Sonuçlar öğrencilere kapatıldı.");
      }
    }));
  });
}
function sdhBaslat() {
  const q = SD.q, n = sdKac(), t = SDH.can ? SDH.can.yok.length : 0, box = openSheet("Deneme başlasın mı?", "<p>".concat(t ? "<strong>".concat(n, "/").concat(t, "</strong> öğrenci sayfada hazır bekliyor.") : "", " Başlatınca <strong>").concat(fmtMin(q.secs / 60), '</strong> hepsinde aynı anda işlemeye başlar. Sonradan giren, kalan süreyle girer.</p><div class="row"><button class="btn primary" id="sb-go">Başlat</button><button class="btn" data-act="sheet-close">Bekle</button></div>'));
  $("#sb-go", box).addEventListener("click", (e) => isYap(e.target, () => __async(this, null, function* () {
    yield sdhIslem("basla");
    closeSheet();
    beep();
  })));
}
const sdhH = () => sdhHesap(SD.q, SDH.R);
Object.assign(ACT, {
  "sdf-t": (el) => {
    SDH.F.t = el.dataset.k;
    SDH.F.dk = "";
    render();
  },
  "sdf-a": (el) => {
    SDH.F.alan = el.dataset.k;
    render();
  },
  "sdf-z": (el) => {
    const F = SDH.F;
    F.saat = el.dataset.k === "1";
    if (F.saat && !F.plan) {
      const d = new Date(sunAt() + 864e5);
      d.setHours(10, 0, 0, 0);
      F.plan = sdhYerel(d);
    }
    render();
  },
  "sdf-c": (el) => {
    const F = SDH.F, k = el.dataset.k;
    F.cls = F.cls.includes(k) ? F.cls.filter((x) => x !== k) : F.cls.concat([k]);
    render();
  },
  "sdf-ek": () => {
    const F = SDH.F, d = Object.keys(DNM_BRANS).find((s) => !F.g.some((g) => g[0] === s)) || "Matematik";
    F.g.push([d, 10]);
    render();
  },
  "sdf-sil": (el) => {
    SDH.F.g.splice(Number(el.dataset.i), 1);
    render();
  },
  "sdf-ac": (el) => isYap(el, () => sdhAc(el)),
  "sdh-men": () => sdhMen(),
  "sdh-duz": () => sdhDuz(),
  "sdh-anh": () => sdhAnahtar(),
  "sdh-bas": () => sdhBaslat(),
  "sdh-uzat": (el) => isYap(el, () => __async(this, null, function* () {
    yield sdhIslem("uzat", 5);
    toast("Herkese 5 dakika eklendi.");
  })),
  "sdh-bit": (el) => {
    if (el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.textContent = "Süre herkeste biter, tekrar dokun";
      return;
    }
    isYap(el, () => sdhIslem("bitir"));
  },
  "sdh-yay": (el) => isYap(el, () => __async(this, null, function* () {
    const s = SDH.R && SDH.R.list.length ? sdhH().Q.filter((z) => z.sup) : [];
    if (s.length && el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.textContent = "Yine de aç";
      toast("".concat(s.length, ' sorunun anahtarı şüpheli görünüyor. Önce "Öne çıkanlar"a bak ya da yine de aç.'));
      return;
    }
    yield sdhIslem("yayinla");
    toast("Sonuçlar açıldı, öğrencilere haber gitti.");
  })),
  "sdh-yen": () => {
    SDH.rErr = "";
    sdCiz();
    sdhRapAl();
  },
  "sdh-cls": (el) => {
    SDH.cls = el.dataset.k;
    sdCiz();
  },
  "sdh-alan": (el) => {
    SDH.alan = el.dataset.k;
    sdCiz();
  },
  "sdh-zor": (el) => {
    SDH.zor = el.dataset.k === "1";
    sdCiz();
  },
  "sdh-sir": (el) => {
    const k = el.dataset.k;
    if (SDH.sir === k) SDH.ters = !SDH.ters;
    else {
      SDH.sir = k;
      SDH.ters = false;
    }
    sdCiz();
    const b = $('.sd-th[data-k="'.concat(k, '"]'));
    if (b) b.focus({ preventScroll: true });
  },
  "sdh-o": (el) => sdhOgr(el.dataset.u),
  "sdh-q": (el) => sdhSoru(Number(el.dataset.i)),
  "sdh-csv": () => saveBlob(new Blob([sdhCsv(SD.q, sdhH())], { type: "text/csv;charset=utf-8" }), sdhDosya(SD.q) + ".csv"),
  "sdh-pdf": () => sdhPdf(SD.q, sdhH(), SDH.R),
  "sdh-karne": () => {
    const H = sdhH();
    exportPdf(H.L.map((x) => sdhKarne(SD.q, H, x)), sdhDosya(SD.q, "karneler") + ".pdf", "".concat(H.L.length, " karne indirildi"));
  },
  "sdh-mini": (el) => {
    const [s, k] = el.dataset.k.split("|"), c = SDH.cls || sdGeri(SD.q).split("/")[3];
    Object.assign(SNY, { kap: "c:" + c, ad: "".concat(k, " tekrar").slice(0, 80), q: [], dk: 0, ders: s, konu: k, n: 5 });
    go("#/sinav/yeni/c/" + c);
  },
  "sdh-ekk": () => location.replace("#/sdeneme/" + SD.id),
  "sdh-tam": () => {
    const el = document.documentElement;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {
    });
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {
    });
  }
});
document.addEventListener("input", (e) => {
  const k = e.target.dataset && e.target.dataset.sdf, F = SDH.F;
  if (!k || !F || e.target.tagName === "SELECT") return;
  const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
  if (/^m\d$/.test(k)) F.g[+k[1]][1] = v;
  else F[k] = v;
  if (k === "n" || k[0] === "m") {
    const d = $("#sf-dk");
    if (d) d.placeholder = sdhOner(F);
  }
});
document.addEventListener("change", (e) => {
  const k = e.target.dataset && e.target.dataset.sdf, F = SDH.F;
  if (!k || !F || e.target.tagName !== "SELECT") return;
  if (k === "ders") {
    F.ders = e.target.value;
    F.n = DNM_BRANS[F.ders][0];
    F.dk = "";
  } else F.g[+k[1]][0] = e.target.value;
  render();
});
window.addEventListener("hashchange", () => {
  if (!/^#\/sdeneme\/[^/]+\/ekran/.test(location.hash)) sdhEkranKapat();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("#sd-ek") && !sheetEl && !document.fullscreenElement) ACT["sdh-ekk"]();
});
