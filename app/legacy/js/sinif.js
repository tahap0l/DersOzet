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
const SF = { l: {}, p: null, pid: "", perr: "", url: {}, g: {}, sik: {}, mg: null, mgAt: 0, soru: null };
const FOTO_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.500A2.500 2.500 0 0 1 6.500 6h1.300l1.400-2h5.600l1.400 2h1.300A2.500 2.500 0 0 1 20 8.500v8A2.500 2.500 0 0 1 17.500 19h-11A2.500 2.500 0 0 1 4 16.500Z"/><circle cx="12" cy="12.500" r="3.400"/></svg>';
const sfDers = (v) => '<option value="">Ders seç</option>'.concat(SUBJ_ORDER.map((d) => "<option".concat(d === v ? " selected" : "", ">").concat(esc(d), "</option>")).join(""));
function snfSekme(inst, cid, tab, staff) {
  if (!sosVar()) return "";
  const k = SOS.kutu || {}, s = [["", staff ? "Sınıf" : "Sınıfım", 0], ["forum", "Forum", 0], ["soru", staff ? "Sorular" : "Hocaya sor", staff ? k.soru || 0 : kutuCevap().length], ["sinav", "Sınavlar", (staff ? 0 : (k.sinav || []).length) + sdSayi(cid)]].filter((x) => !(x[0] === "forum" || x[0] === "soru") || sosVar("forum")).filter((x) => x[0] !== "sinav" || sosVar("sinav") || sdVar());
  return '<nav class="seg scroll snf" aria-label="Sınıf bölümleri">'.concat(s.map(([k2, ad, n]) => '<a class="seg-b'.concat(tab === k2 ? " on" : "", '" href="#/dershane/').concat(inst, "/").concat(cid).concat(k2 ? "/" + k2 : "", '"').concat(tab === k2 ? ' aria-current="page"' : "", ">").concat(ad).concat(n ? ' <b class="nav-n in">'.concat(n, "</b>") : "", "</a>")).join(""), "</nav>");
}
const snfIc = (m, D, cid, tab) => tab === "forum" || tab === "soru" ? sfListe(m, D, cid, tab) : tab === "sinav" ? snListe(m, cid) : "";
function ogrSinif(m, D, cid, tab) {
  const inst = m.institution_id, c = D.classes.find((x) => x.id === cid), bas = '<header class="page-head slim"><a class="back" href="#/dershane/'.concat(inst, '">').concat(I.back).concat(esc(m.inst.name), '</a><button class="icon-btn" data-act="sf-yenile" aria-label="Yenile">').concat(I.refresh, "</button></header>");
  if (!c || m.class_id !== cid) return bas + '<p class="hint">Bu sınıfta değilsin.</p>';
  const ust = "".concat(bas, '<h1 class="page-title">').concat(esc(c.name), "</h1>").concat(snfSekme(inst, cid, tab || "", false));
  if (tab) return ust + snfIc(m, D, cid, tab);
  const ark = D.members.filter((x) => x.class_id === cid && x.role === "student"), hoca = D.members.filter((x) => x.role !== "student"), k = (x) => Object.assign({ name: "Öğrenci" }, x.p);
  return "".concat(ust).concat(hedefBlok(cid, false), "\n  ").concat(sosVar("forum") ? '<div class="qk2"><a href="#/dershane/'.concat(inst, "/").concat(cid, '/soru">').concat(I.chat, '<span><strong>Hocana sor</strong><span>Takıldığın soruyu fotoğrafıyla gönder</span></span></a><a href="#/dershane/').concat(inst, "/").concat(cid, '/forum">').concat(I.rooms, "<span><strong>Sınıf forumu</strong><span>Duyurular ve sınıfın konuları</span></span></a></div>") : "", '\n  <section class="block"><div class="block-head"><h2>Hocalar</h2></div><ul class="people">').concat(hoca.map((x) => "<li>".concat(avKisi(k(x), "sm"), '<span class="pp-b"><strong>').concat(esc(k(x).name), '</strong><span class="hint">').concat(esc(k(x).branch || ROLE_NAME[x.role]), "</span></span></li>")).join(""), '</ul></section>\n  <section class="block"><div class="block-head"><h2>Sınıf arkadaşların</h2><span class="hint">').concat(ark.length, ' kişi</span></div><ul class="people">').concat(ark.map((x) => "<li>".concat(avKisi(k(x), "sm"), '<span class="pp-b"><strong>').concat(esc(k(x).name)).concat(x.user_id === Cloud.uid ? " (sen)" : "", '</strong><span class="hint">').concat(esc(k(x).goal || ""), "</span></span></li>")).join(""), '</ul>\n    <div class="row"><button class="btn" data-act="room-new" data-inst="').concat(inst, '">Sınıf odası aç</button>').concat(sosVar("arkadas") ? '<a class="btn" href="#/arkadaslar">Arkadaş ekle</a>' : "", "</div></section>");
}
function sfYukle(inst, cid, tur, devam, zorla) {
  return __async(this, null, function* () {
    const key = inst + "|" + (cid || "") + "|" + tur, o = SF.l[key] = SF.l[key] || { l: null };
    if (o.busy || !devam && !zorla && o.l && Date.now() - o.at < 45e3 || !zorla && !devam && Retry.wait("forum:" + key)) return;
    o.busy = true;
    try {
      const son = devam && o.l && o.l.length ? o.l[o.l.length - 1].son : null, r = (yield Cloud.rpc("post_list", { p_inst: inst, p_class: cid || null, p_tur: tur, p_once: son })) || [];
      o.l = son ? o.l.concat(r.filter((x) => !o.l.some((y) => y.id === x.id))) : r;
      o.dahasi = r.length >= 30;
      o.at = Date.now();
      o.err = "";
      Retry.ok("forum:" + key);
      if (tur === "forum" && !devam) {
        dS().gor = (/* @__PURE__ */ new Date()).toISOString();
        DB.save();
        if (SOS.kutu) SOS.kutu.forum = 0;
      }
    } catch (e) {
      o.err = hataYaz(e);
      if (!o.l) Retry.fail("forum:" + key, /^(dershane|sorular)$/, () => sfYukle(inst, cid, tur));
    }
    o.busy = false;
    if (/^(dershane|sorular)$/.test(route.page) && !sheetEl) render();
  });
}
const sfEtiket = (p) => [p.sabit ? '<span class="tag">Sabit</span>' : "", p.kind === "duyuru" ? '<span class="tag dy-t">Duyuru</span>' : "", p.gizli ? '<span class="tag">Yalnız hocalar</span>' : "", p.cozuldu ? '<span class="tag ok">Çözüldü</span>' : p.kind === "soru" ? p.cevapli ? '<span class="tag ok">Hoca cevapladı</span>' : p.n ? "" : '<span class="tag bek">Bekliyor</span>' : ""].join("");
const sfSatir = (p, sinif) => {
  const yeni = p.benim && (dS().gr[p.id] || 0) < p.n;
  return '<li><a class="fp'.concat(yeni ? " yeni" : "", '" href="#/gonderi/').concat(p.id, '">').concat(avKisi(p.kim, "sm"), '<span class="fp-b"><span class="fp-e">').concat(sfEtiket(p), "</span><strong>").concat(esc(p.title), "</strong>").concat(p.body ? '<span class="fp-t">'.concat(esc(p.body.slice(0, 160)), "</span>") : "", '<span class="hint">').concat([esc(p.benim ? "Sen" : p.kim && p.kim.name || "Biri"), sinif ? esc(p.sinif || "Bütün dershane") : "", p.subject ? esc(p.subject) : "", zaman(p.son), p.n ? p.n + " cevap" : "", p.photo ? "fotoğraflı" : ""].filter(Boolean).join(", "), "</span></span></a></li>");
};
function sfListe(m, D, cid, tur) {
  if (!sosVar("forum")) return sosYok("forum");
  const inst = m.institution_id, staff = m.role !== "student", o = SF.l[inst + "|" + cid + "|" + tur] || {};
  sfYukle(inst, cid, tur);
  const bekleyen = staff && tur === "soru" && !SF.hepsi, L = (o.l || []).filter((p) => !bekleyen || !p.cozuldu && !p.cevapli), soru = tur === "soru", yaz = 'data-inst="'.concat(inst, '" data-c="').concat(cid, '"');
  return '<div class="row snf-ust">'.concat(soru ? staff ? "" : '<button class="btn primary" data-act="sf-yeni" data-k="soru" '.concat(yaz, ">Soru sor</button>") : staff ? '<button class="btn primary" data-act="sf-yeni" data-k="duyuru" '.concat(yaz, '>Duyuru yaz</button><button class="btn" data-act="sf-yeni" data-k="konu" ').concat(yaz, ">Konu aç</button>") : '<button class="btn primary" data-act="sf-yeni" data-k="konu" '.concat(yaz, ">Konu aç</button>"), "\n    ").concat(soru && staff ? '<div class="seg small"><button class="seg-b'.concat(SF.hepsi ? "" : " on", '" data-act="sf-suz" data-v="" aria-pressed="').concat(!SF.hepsi, '">Bekleyen</button><button class="seg-b').concat(SF.hepsi ? " on" : "", '" data-act="sf-suz" data-v="1" aria-pressed="').concat(!!SF.hepsi, '">Hepsi</button></div>') : "", "</div>\n  ").concat(o.err ? '<p class="err">'.concat(esc(o.err), "</p>") : "").concat(!o.l && !o.err ? bekle() : "", "\n  ").concat(o.l ? L.length ? '<ul class="fp-l">'.concat(L.map((p) => sfSatir(p)).join(""), "</ul>").concat(o.dahasi ? '<div class="row"><button class="btn" data-act="sf-daha" data-t="'.concat(tur, '" ').concat(yaz, ">Daha eskiler</button></div>") : "") : bekleyen ? emptyBlock("Bekleyen soru yok", "Öğrencilerin sorduğu sorular burada görünür; cevaplayınca listeden düşer.", "") : soru ? emptyBlock("Henüz soru sormadın", "Çözemediğin soruyu yaz, istersen fotoğrafını ekle. Hocan cevaplayınca haber veririz.", "") : emptyBlock("Forum boş", staff ? "İlk duyuruyu yaz: sınav günü, ödev, ders saati…" : "İlk konuyu sen aç: takıldığın yer, çalışma grubu, iyi bir kaynak…", "") : "");
}
function sorularView() {
  const bas = '<header class="page-head"><h1>Bekleyen sorular</h1></header>';
  if (!Cloud.uid) return bas + needLogin("Soruları görmek için giriş yap.");
  if (!sosVar("forum")) return bas + sosYok("forum");
  const st = Cloud.school.filter((m) => m.role !== "student");
  if (!st.length) return bas + emptyBlock("Bu sayfa hocalar içindir", "Hocana soru sormak için sınıf sayfanı aç.", '<a class="btn" href="#/dershane">Dershanem</a>');
  return bas + st.map((m) => {
    const i = m.institution_id, o = SF.l[i + "||soru"] || {};
    sfYukle(i, "", "soru");
    const L = (o.l || []).filter((p) => !p.cozuldu && !p.cevapli);
    return '<section class="block"><div class="block-head"><h2>'.concat(esc(m.inst.name), '</h2><span class="hint">').concat(L.length || "", "</span></div>").concat(o.err ? '<p class="err">'.concat(esc(o.err), "</p>") : !o.l ? bekle() : L.length ? '<ul class="fp-l">'.concat(L.map((p) => sfSatir(p, true)).join(""), "</ul>") : '<p class="hint">Bekleyen soru yok.</p>', "</section>");
  }).join("");
}
function fotoGonder(file) {
  return __async(this, null, function* () {
    if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) throw new Error("Fotoğraf dosyası seç.");
    let b;
    try {
      b = yield compressImage(file);
    } catch (e) {
      throw new Error("Fotoğraf okunamadı. Başka bir fotoğraf dene.");
    }
    const yol = Cloud.uid + "/" + newId() + ".jpg", { error } = yield Cloud.sb.storage.from("forum").upload(yol, b, { contentType: "image/jpeg" });
    if (error) throw new Error("Fotoğraf yüklenemedi. İnternetini kontrol edip tekrar dene.");
    return yol;
  });
}
const sfFotoSil = (l) => {
  const ad = l.filter((x) => x && x.startsWith(Cloud.uid + "/"));
  if (ad.length) Cloud.sb.storage.from("forum").remove(ad).catch(() => {
  });
};
const fotoAlan = (id) => '<div class="ft" id="'.concat(id, '"><label class="btn sm">').concat(FOTO_IC, '<span>Fotoğraf ekle</span><input type="file" accept="image/*" hidden></label><img alt="" hidden><button type="button" class="icon-btn ghost sm" hidden aria-label="Fotoğrafı kaldır">').concat(I.close, "</button>").concat(aktBtn("#" + id + " input", "sm"), "</div>");
function fotoBagla(el) {
  const i = $("input", el), g = $("img", el), x = $("button", el);
  let f = null, u = "";
  const ciz = () => {
    if (u) URL.revokeObjectURL(u);
    u = f ? URL.createObjectURL(f) : "";
    g.hidden = x.hidden = !f;
    if (f) g.src = u;
    $("label span", el).textContent = f ? "Değiştir" : "Fotoğraf ekle";
  };
  i.addEventListener("change", () => {
    if (i.files[0]) f = i.files[0];
    i.value = "";
    ciz();
  });
  x.addEventListener("click", () => {
    f = null;
    ciz();
  });
  return { get dosya() {
    return f;
  }, temizle() {
    f = null;
    ciz();
  } };
}
function sfYaz(o) {
  const D = SC.data[o.inst], m = Cloud.member(o.inst), staff = m && m.role !== "student", soru = o.kind === "soru", hocalar = D ? D.members.filter((x) => x.role !== "student" && x.p) : [];
  const box = openSheet({ soru: "Hocana sor", konu: "Konu aç", duyuru: "Duyuru yaz" }[o.kind], '<form id="sf-f"><label class="f-h" for="sf-t">'.concat(soru ? "Sorun ne hakkında?" : "Başlık", '</label><input id="sf-t" class="input" maxlength="120" value="').concat(esc(o.title || ""), '" placeholder="').concat({ soru: "Örn. Türevde zincir kuralı", konu: "Örn. Akşam birlikte deneme çözelim", duyuru: "Örn. Cumartesi deneme sınavı var" }[o.kind], '" autocomplete="off" autofocus>\n    ').concat(o.kind === "duyuru" ? "" : '<label class="f-h" for="sf-d">Ders</label><select id="sf-d">'.concat(sfDers(o.subject), "</select>"), '\n    <label class="f-h" for="sf-b">').concat(soru ? "Takıldığın yer" : "Yazın", '</label><textarea id="sf-b" rows="4" maxlength="2000" placeholder="').concat(soru ? "Neyi denedin, nerede takıldın? Kısaca yaz." : "", '">').concat(esc(o.body || ""), "</textarea>").concat(fotoAlan("sf-foto"), "\n    ").concat(soru && hocalar.length > 1 ? '<label class="f-h" for="sf-h">Kime?</label><select id="sf-h"><option value="">Bütün hocalara</option>'.concat(hocalar.map((x) => '<option value="'.concat(x.user_id, '">').concat(esc(x.p.name)).concat(x.p.branch ? ", " + esc(x.p.branch) : "", "</option>")).join(""), "</select>") : "", "\n    ").concat(soru ? '<label class="switch-row"><input type="checkbox" id="sf-g"><span><strong>Yalnızca hocalar görsün</strong><span class="hint">Kapalıysa sınıf arkadaşların da görür ve yardım edebilir.</span></span></label>' : "", "\n    ").concat(o.kind === "duyuru" && staff ? '<label class="switch-row"><input type="checkbox" id="sf-hep"><span><strong>Bütün dershaneye gönder</strong><span class="hint">Kapalıysa yalnız bu sınıf görür.</span></span></label>' : "", '\n    <p class="err" id="sf-e" role="alert"></p><div class="row"><button class="btn primary" id="sf-go">Gönder</button></div></form>'));
  const foto = fotoBagla($("#sf-foto", box)), v = (s) => {
    const e = $(s, box);
    return e ? e.value.trim() : "";
  }, on = (s) => {
    const e = $(s, box);
    return !!(e && e.checked);
  };
  $("#sf-f", box).addEventListener("submit", (e) => __async(this, null, function* () {
    e.preventDefault();
    const er = $("#sf-e", box), go2 = $("#sf-go", box);
    if (go2.disabled) return;
    if (v("#sf-t").length < 3) {
      er.textContent = "Kısa bir başlık yaz.";
      $("#sf-t", box).focus();
      return;
    }
    go2.disabled = true;
    go2.textContent = "Gönderiliyor…";
    er.textContent = "";
    try {
      const yol = foto.dosya ? yield fotoGonder(foto.dosya) : null;
      const id = yield Cloud.rpc("post_add", { p_inst: o.inst, p_class: on("#sf-hep") ? null : o.cls, p_kind: o.kind, p_title: v("#sf-t"), p_body: v("#sf-b"), p_subject: v("#sf-d"), p_gizli: on("#sf-g"), p_photo: yol, p_hoca: v("#sf-h") || null });
      closeSheet();
      toast({ soru: "Sorun gitti. Hocan cevaplayınca haber veririz.", konu: "Konun yayında.", duyuru: "Duyurun gönderildi." }[o.kind]);
      Object.values(SF.l).forEach((x) => {
        x.at = 0;
      });
      if (o.bitti) o.bitti(id);
      else render();
    } catch (x) {
      er.textContent = hataYaz(x);
      go2.disabled = false;
      go2.textContent = "Gönder";
    }
  }));
}
function sfTaze() {
  Object.values(SF.l).forEach((x) => {
    x.at = 0;
  });
  const [i, c, t] = String(route.arg || "").split("/");
  if (sheetEl) return;
  if (route.page === "sorular") Cloud.school.filter((m) => m.role !== "student").forEach((m) => sfYukle(m.institution_id, "", "soru", false, true));
  else if (route.page === "dershane" && (t === "forum" || t === "soru")) sfYukle(i, c, t, false, true);
}
function gnYukle(id, sessiz) {
  return __async(this, null, function* () {
    if (SF.pbusy === id) {
      SF.ptek = id;
      return;
    }
    SF.pbusy = id;
    SF.pat = Date.now();
    try {
      const p = yield Cloud.rpc("post_get", { p_id: id });
      if (SF.pid !== id) return;
      const y = JSON.stringify(p), ayni = SF.p && y === SF.pjs;
      SF.p = p;
      SF.pjs = y;
      SF.perr = "";
      if (ayni && sessiz) return;
      if (p.benim) {
        dS().gr[id] = p.n;
        const l = Object.keys(dS().gr);
        if (l.length > 80) l.slice(0, l.length - 80).forEach((k) => delete dS().gr[k]);
        DB.save();
      }
    } catch (e) {
      if (sessiz) return;
      if (SF.pid === id) SF.perr = hataYaz(e);
    } finally {
      SF.pbusy = "";
      if (SF.ptek === id) {
        SF.ptek = "";
        setTimeout(() => {
          if (SF.pid === id) gnYukle(id, true);
        }, 0);
      }
    }
    if (route.page === "gonderi" && route.arg === id) {
      if ($("#gn-in") && ($("#gn-in").value || document.activeElement === $("#gn-in"))) gnCevapCiz();
      else render();
    }
  });
}
const gnFoto = (yol, ad) => yol ? '<button class="gn-f" data-act="gn-foto" data-y="'.concat(esc(yol), '" aria-label="Fotoğrafı büyüt"><img data-foto="').concat(esc(yol), '" alt="').concat(esc(ad || "Eklenen fotoğraf"), '"></button>') : "";
function fotoCiz() {
  return __async(this, null, function* () {
    for (const i of $$("img[data-foto]")) {
      const y = i.dataset.foto;
      if (i.src) continue;
      let u = SF.url[y];
      if (!u || u[1] < Date.now()) {
        try {
          const { data } = yield Cloud.sb.storage.from("forum").createSignedUrl(y, 3600);
          u = data ? [data.signedUrl, Date.now() + 50 * 6e4] : null;
        } catch (e) {
          u = null;
        }
        if (u) SF.url[y] = u;
      }
      if (u) i.src = u[0];
      else i.closest(".gn-f").outerHTML = '<p class="hint">Fotoğraf açılamadı.</p>';
    }
  });
}
const metin = (s) => esc(s).replace(/https:\/\/[^\s<]+/g, (u) => '<a href="'.concat(u, '" target="_blank" rel="noopener nofollow">').concat(u.length > 46 ? u.slice(0, 44) + "…" : u, "</a>"));
const gnCevaplar = (p) => p.cevaplar.length ? '<ul class="gn-c">'.concat(p.cevaplar.map((r) => '<li class="'.concat(r.dogru ? "dogru" : "").concat(r.hoca ? " hoca" : "", '">').concat(avKisi(r.kim, "sm"), '<div><p class="gn-u"><strong>').concat(esc(r.benim ? "Sen" : r.kim && r.kim.name || "Biri"), "</strong>").concat(r.hoca ? '<span class="tag">Hoca</span>' : "").concat(r.dogru ? '<span class="tag ok">'.concat(I.check || "", "Doğru cevap</span>") : "", '<span class="hint">').concat(zaman(r.at), '</span><button class="icon-btn ghost sm" data-act="gn-cmen" data-id="').concat(r.id, '" aria-label="Cevap seçenekleri">').concat(I.dots, "</button></p>").concat(r.body ? '<p class="gn-t">'.concat(metin(r.body), "</p>") : "").concat(gnFoto(r.photo), "</div></li>")).join(""), "</ul>") : '<p class="hint">Henüz cevap yok.'.concat(p.kind === "soru" ? " İlk cevabı sen yazabilirsin." : "", "</p>");
function gnCevapCiz() {
  const el = $("#gn-cev");
  if (el && SF.p) {
    el.innerHTML = gnCevaplar(SF.p);
    fotoCiz();
  }
}
function gonderiView() {
  const id = route.arg;
  if (!Cloud.uid) return needLogin("Bu gönderiyi görmek için giriş yap.");
  if (!sosVar("forum")) return sosYok("forum");
  if (SF.pid !== id) {
    SF.pid = id;
    SF.p = null;
    SF.perr = "";
  }
  const p = SF.p;
  if (!p && !SF.perr) gnYukle(id);
  const geri = p ? "#/dershane/".concat(p.inst).concat(p.cls ? "/".concat(p.cls, "/").concat(p.kind === "soru" ? "soru" : "forum") : "") : "#/dershane", bas = '<header class="page-head slim"><a class="back" href="'.concat(geri, '">').concat(I.back).concat(p && p.sinif ? esc(p.sinif) : "Dershanem", "</a>").concat(p ? '<button class="icon-btn" data-act="gn-men" aria-label="Gönderi seçenekleri">'.concat(I.dots, "</button>") : "", "</header>");
  if (!p) return bas + (SF.perr ? emptyBlock("Gönderi açılamadı", esc(SF.perr), '<a class="btn" href="#/dershane">Dershaneme dön</a>') : bekle());
  return "".concat(bas, '<article class="block gn"><p class="gn-u">').concat(avKisi(p.kim, "sm"), "<span><strong>").concat(esc(p.benim ? "Sen" : p.kim && p.kim.name || "Biri"), '</strong><span class="hint">').concat([zaman(p.at), p.subject, p.hoca ? ek(p.hoca, "e") : ""].filter(Boolean).map(esc).join(", "), '</span></span></p><p class="fp-e">').concat(sfEtiket(p), "</p><h1>").concat(esc(p.title), "</h1>").concat(p.body ? '<p class="gn-t">'.concat(metin(p.body), "</p>") : "").concat(gnFoto(p.photo), "\n    ").concat(p.benim && p.kind === "soru" ? '<div class="row"><button class="btn sm" data-act="gn-isaret" data-a="cozuldu" data-v="'.concat(p.cozuldu ? "" : 1, '">').concat(p.cozuldu ? "Çözülmedi yap" : "Anladım, çözüldü", '</button><button class="btn sm" data-act="gn-ai">').concat(I.spark).concat(mAd("e"), " de sor</button></div>") : "", '</article>\n  <section class="block"><div class="block-head"><h2>Cevaplar</h2><span class="hint">').concat(p.n || "", '</span></div><div id="gn-cev">').concat(gnCevaplar(p), '</div>\n    <form id="gn-form" class="gn-yaz"><textarea id="gn-in" rows="2" maxlength="2000" placeholder="Cevabını yaz" aria-label="Cevabın"></textarea><div class="row">').concat(fotoAlan("gn-foto"), '<button class="btn primary" id="gn-go">Gönder</button></div></form></section>');
}
setInterval(() => {
  if (route.page === "gonderi" && !document.hidden && SF.p && SF.pid === route.arg && !sheetEl && Date.now() - SF.pat > 2e4) gnYukle(SF.pid, true);
}, 5e3);
let gnDosya = null;
gonderiView.after = () => {
  fotoCiz();
  const f = $("#gn-foto");
  gnDosya = f ? fotoBagla(f) : null;
};
document.addEventListener("submit", (e) => {
  if (e.target.id !== "gn-form") return;
  e.preventDefault();
  const i = $("#gn-in"), t = i.value.trim(), f = gnDosya && gnDosya.dosya, id = SF.pid;
  if (!t && !f) return i.focus();
  isYap($("#gn-go"), () => __async(this, null, function* () {
    const yol = f ? yield fotoGonder(f) : null;
    yield Cloud.rpc("reply_add", { p_post: id, p_body: t, p_photo: yol });
    i.value = "";
    i.blur();
    if (gnDosya) gnDosya.temizle();
    Object.values(SF.l).forEach((x) => {
      x.at = 0;
    });
    yield gnYukle(id);
    sosKutu(true);
  }));
});
const HF = { dk: ["Çalışma süresi", (v) => fmtMin(v), "saat"], soru: ["Çözülen soru", (v) => v.toLocaleString("tr") + " soru", "soru"], gorev: ["Biten görev", (v) => v.toLocaleString("tr") + " görev", "görev"] };
const hfSatir = (g) => {
  const h = HF[g.kind];
  if (!h) return "";
  const y = Math.min(100, Math.round(g.total / g.target * 100));
  return '<div class="hf"><p class="hf-u"><strong>'.concat(h[0], "</strong><span>").concat(h[1](g.total), " / ").concat(h[1](g.target), '</span></p><div class="hf-b" role="img" aria-label="').concat(h[0], ": hedefin yüzde ").concat(y, ' kadarı tamam"><i style="width:').concat(y, '%"').concat(y >= 100 ? ' class="tam"' : "", '></i></div><p class="hint">').concat(y >= 100 ? "Hedef tamam, tebrikler! " : "").concat(g.n, "/").concat(g.of, " öğrenci katıldı").concat(g.ben ? ", senin payın ".concat(h[1](g.ben)) : "", "</p></div>");
};
function hfYukle(cid, zorla) {
  return __async(this, null, function* () {
    const o = SF.g[cid] = SF.g[cid] || {};
    if (o.busy || !zorla && (o.l && Date.now() - o.at < 6e4 || Retry.wait("hedef:" + cid))) return;
    o.busy = true;
    try {
      o.l = (yield Cloud.rpc("goal_list", { p_class: cid, p_week: thisWeek() })) || [];
      o.at = Date.now();
      Retry.ok("hedef:" + cid);
    } catch (e) {
      Retry.fail("hedef:" + cid, /^dershane$/, () => hfYukle(cid));
    }
    o.busy = false;
    if (route.page === "dershane" && !sheetEl) render();
  });
}
function hedefBlok(cid, staff) {
  if (!sosVar()) return "";
  hfYukle(cid);
  const l = (SF.g[cid] || {}).l;
  if (!l || !l.length && !staff) return "";
  return '<section class="block"><div class="block-head"><h2>Haftanın sınıf hedefi</h2>'.concat(staff ? '<button class="link" data-act="hf-duz" data-c="'.concat(cid, '">').concat(l.length ? "Düzenle" : "Hedef koy", "</button>") : '<span class="hint">'.concat(weekRange(thisWeek()), "</span>"), "</div>").concat(l.length ? l.map(hfSatir).join("") : '<p class="hint">Sınıfça ulaşılacak bir hedef koy: toplam çalışma saati, soru ya da görev. Öğrencilerin çalışması kendiliğinden toplanır.</p>', "</section>");
}
function hfSheet(cid) {
  const l = (SF.g[cid] || {}).l || [], D = SC.cur, n = D ? D.members.filter((x) => x.class_id === cid && x.role === "student").length : 0, v = (k) => {
    const g = l.find((x) => x.kind === k);
    return g ? k === "dk" ? Math.round(g.target / 60) : g.target : "";
  };
  const box = openSheet("Haftanın sınıf hedefi", '<p class="hint">Sınıfın bu hafta toplamda ulaşacağı sayıları yaz. Boş bıraktığın hedef gösterilmez.'.concat(n ? " Sınıfta ".concat(n, " öğrenci var.") : "", "</p>").concat([["dk", "Toplam çalışma saati", n * 12], ["soru", "Toplam soru", n * 300], ["gorev", "Toplam biten görev", n * 20]].map(([k, t, o]) => '<label class="f-h" for="hf-'.concat(k, '">').concat(t, '</label><input id="hf-').concat(k, '" class="input" type="number" inputmode="numeric" min="0" max="').concat(k === "dk" ? 16e4 : 9999999, '" value="').concat(v(k), '" placeholder="').concat(o ? "Örn. " + o : "", '">')).join(""), '<div class="row"><button class="btn primary" id="hf-go">Kaydet</button></div>'));
  $("#hf-go", box).addEventListener("click", (e) => isYap(e.currentTarget, () => __async(this, null, function* () {
    let r = null;
    for (const k of ["dk", "soru", "gorev"]) {
      const y = Math.max(0, Math.round(Number($("#hf-" + k, box).value) || 0)), es = l.find((x) => x.kind === k), h = k === "dk" ? y * 60 : y;
      if (h !== (es ? es.target : 0)) r = yield Cloud.rpc("goal_set", { p_class: cid, p_week: thisWeek(), p_kind: k, p_target: h });
    }
    if (r) Object.assign(SF.g[cid], { l: r, at: Date.now() });
    closeSheet();
    toast("Sınıf hedefi kaydedildi.");
    render();
  })));
}
function sinifHedefKart() {
  if (!Cloud.uid || isTeacher() || !sosVar() || !Cloud.school.some((m) => m.role === "student" && m.class_id)) return "";
  if (Date.now() - SF.mgAt > 5 * 6e4 && !Retry.wait("hedefim")) {
    SF.mgAt = Date.now();
    const y = JSON.stringify(SF.mg);
    Cloud.rpc("my_goals", { p_week: thisWeek() }).then((r) => {
      SF.mg = r || [];
      Retry.ok("hedefim");
      if (JSON.stringify(SF.mg) !== y) sosCiz(/^bugun$/);
    }, () => Retry.fail("hedefim", /^bugun$/, () => {
      SF.mgAt = 0;
      sinifHedefKart();
    }));
  }
  return (SF.mg || []).map((c) => '<section class="block ge"><div class="block-head"><h2>'.concat(esc(ek(c.name, "in")), ' hedefi</h2><a class="link sm" href="#/dershane/').concat(c.inst, "/").concat(c.cls, '">Sınıfım</a></div>').concat(c.goals.map(hfSatir).join(""), "</section>")).join("");
}
function sikayetBlok(inst) {
  if (!sosVar()) return "";
  const o = SF.sik[inst] = SF.sik[inst] || { at: 0 };
  if (Date.now() - o.at > 6e4) {
    o.at = Date.now();
    Cloud.rpc("inst_reports", { p_inst: inst }).then((r) => {
      const y = JSON.stringify(o.l);
      o.l = r || [];
      if (JSON.stringify(o.l) !== y) sosCiz(/^dershane$/);
    }, () => {
    });
  }
  return o.l && o.l.length ? '<section class="block"><div class="block-head"><h2>Şikâyetler</h2><span class="nav-n in">'.concat(o.l.length, "</span></div>").concat(o.l.map((r) => '<article class="report"><p class="hint">'.concat(zaman(r.at), ", ").concat(r.post ? "forum" : esc(r.room || "oda"), "</p><p><strong>").concat(esc(r.reporter || "Biri"), "</strong>, <strong>").concat(esc(r.reported || "biri"), "</strong> hakkında: ").concat(esc(r.reason || ""), "</p>").concat(r.text ? '<p class="m-body quote">'.concat(esc(r.text), "</p>") : "", '<div class="row">').concat(r.post ? '<a class="btn sm" href="#/gonderi/'.concat(r.post, '">Gönderiyi aç</a>') : "", '<button class="btn sm" data-act="sk-kapat" data-id="').concat(r.id, '" data-inst="').concat(inst, '">İlgilenildi, kapat</button></div></article>')).join(""), "</section>") : "";
}
VIEWS.gonderi = gonderiView;
VIEWS.sorular = sorularView;
Object.assign(ACT, {
  "sf-yenile": () => {
    Object.values(SF.l).forEach((x) => {
      x.at = 0;
    });
    Object.values(SF.g).forEach((x) => {
      x.at = 0;
    });
    SNL.at = 0;
    const [i] = route.arg.split("/");
    scLoad(i, true);
    sosKutu(true);
  },
  "sf-yeni": (el) => {
    if (!SC.data[el.dataset.inst]) scLoad(el.dataset.inst);
    sfYaz({ inst: el.dataset.inst, cls: el.dataset.c, kind: el.dataset.k });
  },
  "sf-suz": (el) => {
    SF.hepsi = !!el.dataset.v;
    render();
  },
  "sf-daha": (el) => {
    el.disabled = true;
    sfYukle(el.dataset.inst, el.dataset.c, el.dataset.t, true);
  },
  "gn-foto": (el) => {
    const i = $("img", el);
    if (i && i.src) openSheet("Fotoğraf", '<img class="gn-b" src="'.concat(esc(i.src), '" alt="">'));
  },
  "gn-isaret": (el) => isYap(el, () => __async(this, null, function* () {
    yield Cloud.rpc("post_mark", { p_post: SF.pid, p_alan: el.dataset.a, p_deger: !!el.dataset.v, p_reply: null });
    Object.values(SF.l).forEach((x) => {
      x.at = 0;
    });
    yield gnYukle(SF.pid);
  })),
  "gn-ai": () => {
    const p = SF.p;
    ui.askDraft = "".concat(p.subject ? p.subject + ": " : "").concat(p.title).concat(p.body ? "\n" + p.body : "");
    go("#/asistan/sor");
  },
  "gn-men": () => {
    const p = SF.p;
    if (!p) return;
    const box = openSheet("Gönderi", '<ul class="menu">'.concat(p.yonet ? '<li><button data-k="sabit"><span>'.concat(p.sabit ? "Sabitlemeyi kaldır" : "En üste sabitle", "</span></button></li>") : "").concat(p.yonet && p.kind === "soru" ? '<li><button data-k="cozuldu"><span>'.concat(p.cozuldu ? "Çözülmedi yap" : "Çözüldü yap", "</span></button></li>") : "").concat(p.benim ? "" : '<li><button data-k="sikayet"><span>Şikâyet et</span></button></li>').concat(p.benim || p.yonet ? '<li><button class="danger" data-k="sil"><span>Gönderiyi sil</span></button></li>' : "", "</ul>"));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"), k = b && b.dataset.k;
      if (!k) return;
      if (k === "sikayet") return sikayetSheet({ uid: p.kim.id, ad: p.kim.name, post: p.id });
      if (k === "sil" && b.dataset.armed !== "1") {
        b.dataset.armed = "1";
        b.firstElementChild.textContent = "Cevaplarıyla birlikte silinir. Tekrar dokun";
        return;
      }
      isYap(b, () => __async(this, null, function* () {
        if (k === "sil") {
          yield Cloud.rpc("post_delete", { p_post: p.id, p_reply: null });
          sfFotoSil([p.photo].concat(p.cevaplar.map((c) => c.photo)));
        } else yield Cloud.rpc("post_mark", { p_post: p.id, p_alan: k, p_deger: !p[k], p_reply: null });
        closeSheet();
        Object.values(SF.l).forEach((x) => {
          x.at = 0;
        });
        if (k === "sil") {
          toast("Gönderi silindi.");
          go(p.cls ? "#/dershane/".concat(p.inst, "/").concat(p.cls, "/").concat(p.kind === "soru" ? "soru" : "forum") : "#/dershane/" + p.inst);
        } else yield gnYukle(p.id);
      }));
    });
  },
  "gn-cmen": (el) => {
    const p = SF.p, r = p && p.cevaplar.find((x) => String(x.id) === el.dataset.id);
    if (!r) return;
    const box = openSheet("Cevap", '<ul class="menu">'.concat((p.benim || p.yonet) && p.kind !== "duyuru" ? '<li><button data-k="dogru"><span>'.concat(r.dogru ? "Doğru cevap işaretini kaldır" : "Doğru cevap bu", "</span></button></li>") : "").concat(r.benim ? "" : '<li><button data-k="sikayet"><span>Şikâyet et</span></button></li>').concat(r.benim || p.yonet ? '<li><button class="danger" data-k="sil"><span>Cevabı sil</span></button></li>' : "", "</ul>"));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"), k = b && b.dataset.k;
      if (!k) return;
      if (k === "sikayet") return sikayetSheet({ uid: r.kim.id, ad: r.kim.name, post: p.id, reply: r.id });
      isYap(b, () => __async(this, null, function* () {
        if (k === "sil") {
          yield Cloud.rpc("post_delete", { p_post: p.id, p_reply: r.id });
          sfFotoSil([r.photo]);
        } else yield Cloud.rpc("post_mark", { p_post: p.id, p_alan: "dogru", p_deger: !r.dogru, p_reply: r.id });
        closeSheet();
        yield gnYukle(p.id);
      }));
    });
  },
  "hf-duz": (el) => hfSheet(el.dataset.c),
  "sk-kapat": (el) => isYap(el, () => __async(this, null, function* () {
    yield Cloud.rpc("inst_report_close", { p_id: Number(el.dataset.id), p_note: "" });
    const o = SF.sik[el.dataset.inst];
    o.l = o.l.filter((r) => String(r.id) !== el.dataset.id);
    toast("Şikâyet kapatıldı.");
    render();
  }))
});
