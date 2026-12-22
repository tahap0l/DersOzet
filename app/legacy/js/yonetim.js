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
const YN = { v: {}, gun: 30, q: "", f: "hepsi", kis: null, kisN: 0, kisErr: "", kisAt: 0, kisNo: 0, okul: "", oda: "", sik: "", sor: "", fq: "", bq: "", hf: "" };
const YN_B = [["", "Özet"], ["kisiler", "Kişiler"], ["dershaneler", "Dershaneler"], ["odalar", "Odalar"], ["sikayetler", "Şikâyetler"], ["forum", "Forum"], ["duyurular", "Duyurular"], ["ozellikler", "Özellikler"], ["sorular", "Sorular"], ["ai", "Yapay zekâ"], ["kayitlar", "Hata kayıtları"], ["gecmis", "Geçmiş"]];
const YN_F = [["hepsi", "Hepsi"], ["ogrenci", "Öğrenciler"], ["hoca", "Hocalar"], ["aktif", "Bugün aktif"], ["yeni", "Yeni gelenler"], ["pasif", "30 gündür yok"], ["engelli", "Engelliler"], ["yonetici", "Yöneticiler"]];
const YN_IS = {
  user_edit: "Profil düzenlendi",
  user_ban: "Kişi engellendi",
  user_unban: "Engel kaldırıldı",
  user_signout: "Oturumları kapatıldı",
  user_delete: "Hesap silindi",
  user_ai: "Yapay zekâ hakkı yenilendi",
  user_msg: "Mesaj gönderildi",
  admin_add: "Yönetici yapıldı",
  admin_drop: "Yöneticiliği alındı",
  inst_rename: "Dershanenin adı değişti",
  inst_owner: "Kurucu değişti",
  inst_delete: "Dershane silindi",
  class_add: "Sınıf eklendi",
  class_rename: "Sınıfın adı değişti",
  class_delete: "Sınıf silindi",
  member_role: "Üyenin rolü değişti",
  member_remove: "Üye çıkarıldı",
  room_rename: "Odanın adı değişti",
  room_close: "Oda kapatıldı",
  room_open: "Oda yeniden açıldı",
  room_delete: "Oda silindi",
  room_clear: "Odanın mesajları silindi",
  message_delete: "Mesaj silindi",
  post_delete: "Gönderi silindi",
  reply_delete: "Cevap silindi",
  report_close: "Şikâyet kapatıldı",
  report_open: "Şikâyet yeniden açıldı",
  notice_save: "Duyuru kaydedildi",
  notice_delete: "Duyuru silindi",
  flag_set: "Özellik değişti",
  ayar: "Ayar değişti",
  q_hide: "Soru gizlendi",
  q_show: "Soru yeniden açıldı",
  q_close: "Soru bildirimi kapatıldı",
  quiz_save: "Soru kaydedildi",
  log_clear: "Hata kayıtları silindi"
};
const YN_TUR = { bilgi: "Bilgi", yeni: "Yenilik", uyari: "Uyarı", bakim: "Bakım" }, YN_HEDEF = { herkes: "Herkes", ogrenci: "Öğrenciler", hoca: "Hocalar" }, YN_ROL = { owner: "Kurucu", teacher: "Hoca", student: "Öğrenci" };
const ynS = (v) => Number(v || 0).toLocaleString("tr"), ynBos = (t) => '<p class="hint">'.concat(t, "</p>"), ynTarih = (s) => adDate(s);
function ynAl(ad, fn) {
  const o = YN.v[ad] = YN.v[ad] || {};
  if (o.busy || o.d !== void 0 && !o.bayat || o.d === void 0 && Retry.wait("yn:" + ad)) return o;
  o.busy = true;
  fn().then((d) => {
    o.d = d;
    o.err = "";
    o.bayat = o.son = false;
    Retry.ok("yn:" + ad);
  }, (e) => {
    o.err = hataYaz(e);
    o.bayat = false;
    if (o.d === void 0) Retry.fail("yn:" + ad, /^admin$/, () => ynAl(ad, fn));
  }).then(() => {
    o.busy = false;
    if (route.page === "admin" && !sheetEl) ynCiz();
  });
  return o;
}
function ynCiz() {
  const a = document.activeElement, id = a && a.matches(".adm input") ? a.id : "", v = id && a.value, k = id ? a.selectionStart : 0;
  render();
  const i = id && $("#" + id);
  if (i) {
    i.value = v;
    i.focus();
    try {
      i.setSelectionRange(k, k);
    } catch (x) {
    }
  }
}
const ynListe = (ne, q) => ynAl("l:" + ne + ":" + (q || ""), () => Cloud.rpc("admin_list", { p_ne: ne, p_off: 0, p_q: q || "" }));
const ynBek = (o) => o.err ? '<p class="err">'.concat(esc(o.err), "</p>") : bekle();
const ynDaha = (o, ne, boy, q) => o.d && o.d.length >= boy && !o.son ? '<div class="row"><button class="btn" data-act="yn-daha" data-ne="'.concat(ne, '" data-b="').concat(boy, '" data-q="').concat(esc(q || ""), '">Daha fazla</button></div>') : "";
function ynYap(a, id, d, msg) {
  return __async(this, null, function* () {
    const r = yield Cloud.rpc("admin_do", { p_action: a, p_id: String(id == null ? "" : id), p_data: d || {} });
    Object.values(YN.v).forEach((o) => {
      o.bayat = true;
    });
    YN.kisAt = 0;
    toast(msg || "Yapıldı.");
    return r;
  });
}
function ynSor(o) {
  const box = openSheet(o.b, '<form id="yn-f" novalidate>'.concat(o.h).concat(o.yaz ? '<label class="f-h" for="yn-y">Onaylamak için <b>'.concat(esc(o.yaz), '</b> yaz</label><input id="yn-y" class="input" autocomplete="off" autocapitalize="off" spellcheck="false">') : "", '<p class="err" id="yn-e" role="alert"></p><div class="row"><button class="btn ').concat(o.tehlike ? "danger" : "primary", '" id="yn-go">').concat(o.d, "</button></div></form>"), o.o);
  $("#yn-f", box).addEventListener("submit", (e) => __async(this, null, function* () {
    e.preventDefault();
    const er = $("#yn-e", box), b = $("#yn-go", box);
    if (b.disabled) return;
    er.textContent = "";
    if (o.yaz && $("#yn-y", box).value.trim().toLocaleLowerCase("tr") !== o.yaz.trim().toLocaleLowerCase("tr")) {
      er.textContent = "Devam etmek için kutuya “".concat(o.yaz, "” yaz.");
      $("#yn-y", box).focus();
      return;
    }
    b.disabled = true;
    try {
      if ((yield o.yap(box)) === false) {
        b.disabled = false;
        return;
      }
      closeSheet();
      if (o.git) go(o.git);
      else render();
    } catch (x) {
      er.textContent = ynHata(x);
      b.disabled = false;
    }
  }));
  return box;
}
function ynDosyaSil(l) {
  return __async(this, null, function* () {
    for (const b of ["notes", "forum"]) {
      const ad = l.filter((x) => x.b === b).map((x) => x.name);
      for (let i = 0; i < ad.length; i += 100) {
        const { error } = yield Cloud.sb.storage.from(b).remove(ad.slice(i, i + 100));
        if (error) throw error;
      }
    }
  });
}
function ynKlasorSil(uid) {
  return __async(this, null, function* () {
    for (const b of SOS.v >= 21 ? ["notes", "forum"] : ["notes"]) for (let i = 0; i < 20; i++) {
      const { data } = yield Cloud.sb.storage.from(b).list(uid, { limit: 1e3 });
      if (!data || !data.length) break;
      yield ynDosyaSil(data.map((f) => ({ b, name: uid + "/" + f.name })));
      if (data.length < 1e3) break;
    }
  });
}
const ynHata = (e) => {
  const m = String(e && e.message || "");
  return /check constraint|violates|invalid input/i.test(m) ? "Alanlardan biri geçerli değil: çok kısa, çok uzun ya da eksik." : hataYaz(e);
};
const ynV = (box, id) => {
  const e = $("#" + id, box);
  return e ? e.value.trim() : "";
};
const ynSec = (id, l, v) => '<select id="'.concat(id, '">').concat(l.map(([k, t]) => '<option value="'.concat(esc(k), '"').concat(String(k) === String(v == null ? "" : v) ? " selected" : "", ">").concat(esc(t), "</option>")).join(""), "</select>");
const ynMenu = (l) => '<ul class="menu">'.concat(l.filter(Boolean).map((x) => x.h ? '<li><a href="'.concat(esc(x.h), '"><span>').concat(x.t, "</span></a></li>") : "<li><button".concat(x.x ? ' class="danger"' : "", ' data-act="yn-is" data-k="').concat(x.k, '"').concat(x.id ? ' data-id="'.concat(esc(x.id), '"') : "").concat(x.n ? ' data-n="'.concat(esc(x.n), '"') : "").concat(x.c ? ' data-c="'.concat(esc(x.c), '"') : "", "><span>").concat(x.t, "</span></button></li>")).join(""), "</ul>");
const ynDug = (k, t, id, o) => '<button class="btn sm'.concat(o && o.x ? " danger" : "").concat(o && o.p ? " primary" : "", '" data-act="yn-is" data-k="').concat(k, '" data-id="').concat(esc(id), '"').concat(o && o.n ? ' data-n="'.concat(esc(o.n), '"') : "").concat(o && o.c ? ' data-c="'.concat(esc(o.c), '"') : "", ">").concat(t, "</button>");
const YN_DB = 500 * 1048576, YN_DS = 1024 * 1048576;
const ynMb = (b) => b >= 1048576 * 1e3 ? (b / 1073741824).toLocaleString("tr", { maximumFractionDigits: 1 }) + " GB" : b && b < 1048576 ? "1 MB'tan az" : Math.round(b / 1048576).toLocaleString("tr") + " MB";
function ynDepo() {
  const o = ynListe("depo"), d = o.d && o.d[0];
  if (!d) return o.err ? '<section class="block"><p class="err">'.concat(esc(o.err), "</p></section>") : "";
  const sat = (ad, v, m) => '<div class="hf"><p class="hf-u"><strong>'.concat(ad, "</strong><span>").concat(ynMb(v), " / ").concat(ynMb(m), '</span></p><div class="hf-b" role="img" aria-label="').concat(ad, ": yüzde ").concat(Math.round(v / m * 100), '"><i').concat(v / m > 0.8 ? ' class="dolu"' : "", ' style="width:').concat(Math.min(100, Math.max(v ? 1 : 0, v / m * 100)).toFixed(1), '%"></i></div></div>');
  return '<section class="block"><div class="block-head"><h2>Sunucudaki yer</h2><span class="hint">ücretsiz plan</span></div>'.concat(sat("Veritabanı", d.db, YN_DB)).concat(sat("Fotoğraflar", d.dosya, YN_DS)).concat(d.sn ? '<p class="hint">Hesabı ya da gönderisi silinen '.concat(ynS(d.sn), " fotoğraf hâlâ yer kaplıyor (").concat(ynMb(d.sz), ').</p><div class="row"><button class="btn sm" data-act="yn-is" data-k="temizle" data-id="">Temizle</button></div>') : '<p class="hint">'.concat(ynS(d.n), " fotoğraf saklanıyor.</p>"), "</section>");
}
function ynOzet() {
  const s = ynAl("stats" + YN.gun, () => Cloud.rpc("admin_stats", { p_days: YN.gun })), o = ynAl("ov", () => Cloud.rpc("admin_overview")), S = s.d, c = o.d && o.d.counts;
  if (!S || !c) return ynBek(s.err ? s : o);
  const kap = Object.keys(SOS.kapali).length, dep = (ynListe("depo").d || [])[0], is = [[c.reports, "açık şikâyet", "sikayetler"], [S.soruhata, "soru için hata bildirimi", "sorular"], [S.hata7, "hata kaydı, son 7 gün", "kayitlar"], [kap, "kapalı özellik", "ozellikler"]].filter((x) => x[0]);
  if (dep && (dep.db > YN_DB * 0.8 || dep.dosya > YN_DS * 0.8)) is.unshift(["Sunucuda", "yer azalıyor", ""]);
  const G = S.gun, ara = Math.max(1, Math.round(G.length / 5)), gr = (k, birim, ad, boy) => {
    const t = G.reduce((a, g) => a + g[k], 0);
    return '<section class="block"><div class="block-head"><h2>'.concat(ad, '</h2><span class="hint">').concat(G.length, " günde ").concat(ynS(t), "</span></div>").concat(t ? grSutun(G.map((g, i) => ({ ad: fmtDay(fromKey(g.d)), alt: (G.length - 1 - i) % ara === 0 ? fmtDay(fromKey(g.d)).replace(/^(\S+ \S{3}).*/, "$1") : "", v: g[k], on: i === G.length - 1, tip: "".concat(ynS(g[k]), " ").concat(birim, "|").concat(fmtDay(fromKey(g.d))) })), { ad, boy: boy || 120, bas: ["Gün", ad] }) : ynBos("Bu aralıkta kayıt yok."), "</section>");
  };
  const H = S.hafta || [], hg = (k, birim, ad, dk) => '<section class="block"><div class="block-head"><h2>'.concat(ad, '</h2><span class="hint">hafta hafta</span></div>').concat(H.some((h) => h[k]) ? grSutun(H.map((h, i) => ({ ad: weekRange(h.w), alt: i === H.length - 1 || (H.length - 1 - i) % 3 === 0 ? fmtDay(fromKey(h.w)).replace(/^(\S+ \S{3}).*/, "$1") : "", v: h[k] || 0, on: i === H.length - 1, tip: "".concat(dk ? fmtMin(h[k] || 0) : ynS(h[k]) + " " + birim, "|").concat(weekRange(h.w)) })), { ad, dk, boy: 120, bas: ["Hafta", ad] }) : ynBos("Henüz haftalık özet yok."), "</section>");
  const dag = (m, ad, isim) => {
    const l = Object.entries(m || {}).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
    return l.length ? '<section class="block"><div class="block-head"><h2>'.concat(ad, "</h2></div>").concat(grCubuk(l.map(([k, v]) => ({ ad: isim(k), v, yaz: ynS(v) }))), "</section>") : "";
  };
  return "".concat(is.length ? '<section class="block"><div class="block-head"><h2>İlgilenmen gerekenler</h2></div><ul class="plist">'.concat(is.map(([n, t, h]) => "<li><div><strong>".concat(typeof n === "number" ? ynS(n) : n, " ").concat(t, "</strong>").concat(h ? "" : '<span class="hint">Aşağıdaki "Sunucudaki yer" bölümüne bak.</span>', "</div>").concat(h ? '<a class="btn sm" href="#/admin/'.concat(h, '">Aç</a>') : "", "</li>")).join(""), "</ul></section>") : '<section class="block"><p class="yn-iyi">'.concat(I.check, "<span>Bekleyen şikâyet, soru bildirimi ya da hata yok.</span></p></section>"), '\n  <div class="gr-ks">').concat([
    ["Kullanıcı", ynS(c.users), "son 7 günde ".concat(ynS(c.users7), " yeni")],
    ["Bugün aktif", ynS(S.aktif1), "son 24 saat"],
    ["Bu hafta aktif", ynS(S.aktif7), "son 7 gün"],
    ["Bu ay aktif", ynS(S.aktif30), "son 30 gün"],
    ["Dershane", ynS(c.institutions), "".concat(ynS(c.classes), " sınıf")],
    ["Açık oda", ynS(c.rooms), "".concat(ynS(c.rooms_live), " tanesi şu an dolu")],
    ["Arkadaşlık", ynS(S.arkadaslik), "".concat(ynS(S.eslesme), " eşleşme")],
    ["Gönderi", ynS(S.gonderi), "".concat(ynS(S.sinav), " mini sınav")],
    ["Program", ynS(c.programs), "hocaların gönderdiği"],
    ["Düello", ynS(S.duello), "bugüne kadar"],
    ["Satranç", ynS(S.satranc), "çevrimiçi oyun"],
    ["Mesaj", ynS(c.messages1), "odalarda, bugün"]
  ].map((x) => grKutu(x[0], x[1], null, x[2])).join(""), '</div>\n  <div class="row yn-ar"><div class="seg small" role="group" aria-label="Grafik aralığı">').concat([14, 30, 90].map((g) => '<button class="seg-b'.concat(YN.gun === g ? " on" : "", '" data-act="yn-gun" data-g="').concat(g, '" aria-pressed="').concat(YN.gun === g, '">').concat(g, " gün</button>")).join(""), '</div></div>\n  <div class="yn-gr">').concat(gr("uye", "yeni üye", "Yeni üyeler")).concat(gr("mesaj", "mesaj", "Oda mesajları")).concat(gr("ai", "yapay zekâ hakkı", "Yapay zekâ kullanımı")).concat(hg("n", "öğrenci", "Çalışan öğrenci")).concat(hg("dk", "", "Toplam çalışma", true)).concat(hg("soru", "soru", "Çözülen soru")).concat(dag(S.sinif, "Sınıflar", (k) => k === "hoca" ? "Hoca" : k === "seçilmedi" ? "Seçmemiş" : gradeName(k))).concat(dag(S.alan, "Alanlar", (k) => (TRACKS[String(k).toUpperCase()] || {}).name || k)).concat(ynDepo(), "</div>");
}
const ynEtiket = (u) => "".concat(u.admin ? ' <span class="tag">Yönetici</span>' : "").concat(whoTag(u) ? ' <span class="tag'.concat(u.kind === "teacher" ? " t" : "", '">').concat(esc(whoTag(u)), "</span>") : "").concat(u.banned || u.banned_until ? ' <span class="tag-x">engelli</span>' : "");
function ynKisiAl(devam) {
  return __async(this, null, function* () {
    const no = ++YN.kisNo, off = devam && YN.kis ? YN.kis.length : 0;
    YN.kisAt = Date.now();
    try {
      const r = yield Cloud.rpc("admin_users", { p_q: YN.q, p_f: YN.f, p_off: off });
      if (no !== YN.kisNo) return;
      YN.kisN = r.n;
      YN.kis = off ? YN.kis.concat(r.list.filter((x) => !YN.kis.some((y) => y.id === x.id))) : r.list;
      YN.kisErr = "";
    } catch (e) {
      if (no !== YN.kisNo) return;
      YN.kisErr = hataYaz(e);
    }
    const el = $("#yn-kl");
    if (el) el.innerHTML = ynKisiIc();
  });
}
function ynKisiIc() {
  const l = YN.kis;
  if (YN.kisErr) return '<p class="err">'.concat(esc(YN.kisErr), '</p><button class="btn sm" data-act="yn-yeni">Tekrar dene</button>');
  if (!l) return bekle();
  return '<p class="hint" role="status">'.concat(ynS(YN.kisN), " kişi</p>").concat(l.length ? '<ul class="fp-l">'.concat(l.map((u) => '<li><a class="fp" href="#/admin/kisi/'.concat(u.id, '">').concat(avatarFor(u.name || u.email), '<span class="fp-b"><strong>').concat(esc(u.name || "(adı yok)")).concat(ynEtiket(u), '</strong><span class="hint">').concat(esc(u.email || ""), '</span><span class="hint">').concat([(u.school_names || []).join(", "), "katıldı " + ynTarih(u.created_at), u.son ? "son kullanım " + zaman(u.son) : "hiç kullanmadı"].filter(Boolean).map(esc).join(", "), "</span></span>").concat(I.next, "</a></li>")).join(""), "</ul>").concat(l.length < YN.kisN ? '<div class="row"><button class="btn" data-act="yn-kdaha">Daha fazla</button></div>' : "") : ynBos("Bu aramaya uyan kişi yok."));
}
function ynKisiler() {
  if (!YN.kisAt || Date.now() - YN.kisAt > 6e4) ynKisiAl();
  return '<input class="input" id="yn-q" type="search" placeholder="Ad, e-posta ya da kimlik ara" aria-label="Kişi ara" value="'.concat(esc(YN.q), '" autocomplete="off"><div class="chips yn-ch" role="group" aria-label="Süz">').concat(YN_F.map(([k, t]) => '<button class="fchip'.concat(YN.f === k ? " on" : "", '" data-act="yn-f" data-f="').concat(k, '" aria-pressed="').concat(YN.f === k, '">').concat(t, "</button>")).join(""), '</div><section class="block" id="yn-kl">').concat(ynKisiIc(), "</section>");
}
function ynKisi(id) {
  const o = ynAl("k:" + id, () => Cloud.rpc("admin_user", { p_id: id })), u = o.d, geri = '<a class="back" href="#/admin/kisiler">'.concat(I.back, "Kişiler</a>");
  if (u === void 0) return geri + ynBek(o);
  if (!u) return geri + emptyBlock("Kişi bulunamadı", "Hesap silinmiş olabilir.", "");
  const p = u.profil || {}, ben = u.id === Cloud.uid, ad = p.name || u.email || "Bu kişi", s = u.sayi, V = u.veri || {}, sat = (t, v) => v ? "<li><span>".concat(t, "</span><b>").concat(v, "</b></li>") : "", H = u.hafta, bilgi = { kind: p.kind, branch: p.branch, grade: p.grade, admin: u.admin, banned_until: u.banned_until };
  return "".concat(geri, '<section class="block"><div class="yn-u">').concat(avKisi({ name: p.name, look: p.look }, "lg"), "<div><h2>").concat(esc(ad)).concat(ben ? " (sen)" : "", '</h2><p class="hint">').concat(esc(u.email || ""), '</p><p class="yn-t">').concat(ynEtiket(bilgi), '</p></div></div>\n    <ul class="yn-bil">').concat(sat("Katıldı", ynTarih(u.created_at))).concat(sat("Son giriş", u.last ? ynTarih(u.last) : "")).concat(sat("Son kullanım", V.son ? zaman(V.son) : "henüz yok")).concat(sat("Giriş yöntemi", esc((u.providers || []).map((x) => x === "email" ? "E-posta" : x === "google" ? "Google" : x).join(", ")))).concat(u.onayli ? "" : sat("E-posta", "onaylanmamış")).concat(sat("Alan", p.kind === "teacher" ? "" : esc((TRACKS[String(p.track || "").toUpperCase()] || {}).name || ""))).concat(sat("Hedef", esc(p.goal || ""))).concat(sat("Kayıtlı veri", V.kb != null ? ynS(V.kb) + " KB" : "")).concat(u.banned_until ? sat("Engel", new Date(u.banned_until) - Date.now() > 3650 * 864e5 ? "süresiz" : ynTarih(u.banned_until) + " tarihine kadar") : "", '</ul></section>\n  <section class="block"><div class="block-head"><h2>İşlemler</h2></div>').concat(ynMenu([
    { k: "duzenle", id, t: "Profilini düzenle" },
    ben ? null : { k: "mesaj", id, n: ad, t: "Mesaj gönder" },
    { k: "ai", id, n: ad, t: "Bugünkü yapay zekâ hakkını yenile" },
    { k: "cikar", id, n: ad, t: "Bütün cihazlarda oturumunu kapat" },
    ben ? null : u.admin ? { k: "yonal", id, n: ad, t: "Yöneticiliğini al" } : { k: "yonver", id, n: ad, t: "Yönetici yap" },
    ben || u.admin ? null : u.banned_until ? { k: "engelal", id, n: ad, t: "Engelini kaldır" } : { k: "engelle", id, n: ad, t: "Engelle", x: 1 },
    ben || u.admin ? null : { k: "hesapsil", id, n: ad, t: "Hesabını ve bütün verilerini sil", x: 1 }
  ]), "</section>\n  ").concat(H.length ? '<section class="block"><div class="block-head"><h2>Haftalık çalışma</h2><span class="hint">son '.concat(H.length, " hafta</span></div>").concat(grSutun(H.map((h, i) => ({ ad: weekRange(h.w), alt: fmtDay(fromKey(h.w)).replace(/^(\S+ \S{3}).*/, "$1"), v: h.dk, on: i === H.length - 1, tip: "".concat(fmtMin(h.dk), ", ").concat(h.gorev, " görev, ").concat(h.soru, " soru|").concat(weekRange(h.w)) })), { ad: "Haftalık çalışma", dk: true, boy: 110, bas: ["Hafta", "Çalışma"] }), "</section>") : "", '\n  <div class="gr-ks">').concat([["Arkadaş", s.arkadas], ["Deneme", s.deneme], ["Not", s.not], ["Oda mesajı", s.mesaj], ["Gönderi", s.gonderi], ["Açık odası", s.oda], ["Bildirim açık cihaz", s.bildirim], ["Yapay zekâ, 7 gün", s.ai7]].map((x) => grKutu(x[0], ynS(x[1]))).join(""), "</div>\n  ").concat(u.okul.length ? '<section class="block"><div class="block-head"><h2>Dershaneleri</h2></div><ul class="plist">'.concat(u.okul.map((x) => "<li><div><strong>".concat(esc(x.name), '</strong><span class="hint">').concat(esc([YN_ROL[x.role], x.cls].filter(Boolean).join(", ")), '</span></div><a class="btn sm" href="#/admin/dershane/').concat(x.inst, '">Aç</a></li>')).join(""), "</ul></section>") : "", "\n  ").concat(u.sikayet.length ? '<section class="block"><div class="block-head"><h2>Hakkındaki şikâyetler</h2></div><ul class="plist">'.concat(u.sikayet.map((r) => "<li><div><strong>".concat(esc(r.reason || "Sebep yazılmamış"), '</strong><span class="hint">').concat(esc(r.kim || "Biri"), ", ").concat(ynTarih(r.at), ", ").concat(r.status === "open" ? "açık" : "kapandı", "</span></div></li>")).join(""), "</ul></section>") : "", "\n  ").concat(u.gecmis.length ? '<section class="block"><div class="block-head"><h2>Yönetici işlemleri</h2></div><ul class="plist">'.concat(u.gecmis.map((l) => "<li><div><strong>".concat(YN_IS[l.action] || esc(l.action), '</strong><span class="hint">').concat(ynTarih(l.at), "</span></div></li>")).join(""), "</ul></section>") : "", '\n  <p class="hint">Notları, görevleri ve yapay zekâ sohbetleri burada gösterilmez.</p>');
}
function ynDershaneler() {
  const o = ynAl("ov", () => Cloud.rpc("admin_overview"));
  if (!o.d) return ynBek(o);
  const L = o.d.institutions, q = YN.okul.toLocaleLowerCase("tr"), l = L.filter((i) => !q || (i.name + " " + (i.owner || "")).toLocaleLowerCase("tr").includes(q));
  return "".concat(L.length > 5 ? '<input class="input" id="yn-dq" type="search" placeholder="Dershane ya da kurucu ara" aria-label="Dershane ara" value="'.concat(esc(YN.okul), '" autocomplete="off">') : "", '<section class="block"><p class="hint" role="status">').concat(ynS(l.length), " dershane</p>").concat(l.length ? '<ul class="fp-l">'.concat(l.map((i) => '<li><a class="fp" href="#/admin/dershane/'.concat(i.id, '"><span class="gk-i" aria-hidden="true">').concat(I.school, '</span><span class="fp-b"><strong>').concat(esc(i.name), '</strong><span class="hint">').concat(i.classes, " sınıf, ").concat(i.students, " öğrenci, ").concat(i.teachers, ' hoca</span><span class="hint">').concat(esc(i.owner || "Kurucusu yok"), ", ").concat(ynTarih(i.created_at), "</span></span>").concat(I.next, "</a></li>")).join(""), "</ul>") : ynBos("Dershane yok."), "</section>");
}
function ynDershane(id) {
  const o = ynAl("d:" + id, () => Cloud.rpc("admin_inst", { p_id: id })), D = o.d, geri = '<a class="back" href="#/admin/dershaneler">'.concat(I.back, "Dershaneler</a>");
  if (D === void 0) return geri + ynBek(o);
  if (!D) return geri + emptyBlock("Dershane bulunamadı", "Silinmiş olabilir.", "");
  const kur = D.members.find((m) => m.role === "owner"), hoca = D.members.filter((m) => m.role !== "student"), ogr = (c) => D.members.filter((m) => m.role === "student" && m.cls === c), kisi = (m) => '<li><button class="ar-b yn-m" data-act="yn-is" data-k="uye" data-id="'.concat(id, '" data-c="').concat(m.id, '"><strong>').concat(esc(m.name || "(adı yok)"), '</strong><span class="hint">').concat(esc([YN_ROL[m.role], m.email].filter(Boolean).join(", ")), "</span></button>").concat(I.dots, "</li>");
  return "".concat(geri, '<section class="block"><h2>').concat(esc(D.name), '</h2><ul class="yn-bil"><li><span>Kurucu</span><b>').concat(esc(kur && kur.name || "yok"), "</b></li><li><span>Açıldı</span><b>").concat(ynTarih(D.created_at), "</b></li>").concat(D.teacher_code ? '<li><span>Hoca kodu</span><b class="yn-kod">'.concat(esc(D.teacher_code), "</b></li>") : "", "<li><span>Gönderilen program</span><b>").concat(ynS(D.programs), "</b></li><li><span>Forum gönderisi</span><b>").concat(ynS(D.posts), '</b></li></ul>\n    <div class="row">').concat(ynDug("dad", "Adını değiştir", id, { n: D.name })).concat(ynDug("sekle", "Sınıf ekle", id)).concat(ynDug("dsil", "Dershaneyi sil", id, { x: 1, n: D.name }), '</div></section>\n  <section class="block"><div class="block-head"><h2>Hocalar</h2><span class="hint">').concat(hoca.length, '</span></div><ul class="yn-l">').concat(hoca.map(kisi).join(""), "</ul></section>\n  ").concat(D.classes.map((c) => {
    const l = ogr(c.id);
    return '<section class="block"><div class="block-head"><h2>'.concat(esc(c.name), '</h2><span class="hint">').concat(l.length, " öğrenci").concat(c.code ? ', kod <b class="yn-kod">'.concat(esc(c.code), "</b>") : "", "</span></div>").concat(l.length ? '<ul class="yn-l">'.concat(l.map(kisi).join(""), "</ul>") : ynBos("Bu sınıfta öğrenci yok."), '<div class="row">').concat(ynDug("sad", "Adını değiştir", c.id, { n: c.name })).concat(ynDug("ssil", "Sınıfı sil", c.id, { x: 1, n: c.name }), "</div></section>");
  }).join(""), "\n  ").concat(ogr(null).length ? '<section class="block"><div class="block-head"><h2>Sınıfsız öğrenciler</h2></div><ul class="yn-l">'.concat(ogr(null).map(kisi).join(""), "</ul></section>") : "");
}
const ynSek = (alan, l) => '<div class="seg small" role="group">'.concat(l.map(([k, t]) => '<button class="seg-b'.concat(YN[alan] === k ? " on" : "", '" data-act="yn-sek" data-a="').concat(alan, '" data-v="').concat(k, '" aria-pressed="').concat(YN[alan] === k, '">').concat(t, "</button>")).join(""), "</div>");
function ynOdalar() {
  const kap = YN.oda === "k", o = kap ? ynListe("oda_kapali") : ynAl("ov", () => Cloud.rpc("admin_overview")), l = o.d && (kap ? o.d : o.d.rooms);
  return "".concat(ynSek("oda", [["", "Açık"], ["k", "Kapanan"]]), '<section class="block">').concat(!l ? ynBek(o) : l.length ? '<ul class="plist">'.concat(l.map((r) => "<li><div><strong>".concat(esc(r.name), '</strong><span class="hint">').concat(esc([r.kind === "class" ? r.school || "Sınıf odası" : "Arkadaş odası" + (r.code ? ", kod " + r.code : ""), r.owner ? ek(firstName(r.owner), "in") : ""].filter(Boolean).join(", ")), '</span><span class="hint">').concat([r.members != null ? r.members + " üye" : "", r.messages + " mesaj", zaman(r.last_active)].filter(Boolean).join(", "), '</span></div><button class="btn sm" data-act="yn-is" data-k="oda" data-id="').concat(r.id, '" data-n="').concat(esc(r.name), '" data-c="').concat(kap ? "k" : "", '">İşlemler</button></li>')).join(""), "</ul>").concat(kap ? ynDaha(o, "oda_kapali", 40) : "") : ynBos(kap ? "Kapanan oda yok." : "Şu an açık oda yok."), "</section>");
}
const YN_NER = { oda: "Oda", forum: "Forum", eslesme: "Çalışma eşleşmesi", arkadas: "Arkadaşlar" };
function ynSikayetler() {
  const es = YN.sik === "e", ne = es ? "sikayet_eski" : "sikayet", o = ynListe(ne), l = o.d;
  return "".concat(ynSek("sik", [["", "Açık"], ["e", "Kapanan"]])).concat(!l ? ynBek(o) : l.length ? l.map((r) => '<article class="report"><p class="hint">'.concat(ynTarih(r.created_at), ", ").concat(YN_NER[r.nereden] || "").concat(r.room ? ": " + esc(r.room) : "", "</p><p><strong>").concat(esc(r.reporter || "Biri"), "</strong>, <strong>").concat(esc(r.reported || "silinmiş bir hesap"), "</strong> hakkında: ").concat(esc(r.reason || "sebep yazılmamış"), "</p>").concat(r.message ? '<p class="m-body quote">'.concat(esc(r.message), "</p>") : "").concat(es && r.closed_note ? '<p class="hint">Kapatma notu: '.concat(esc(r.closed_note), "</p>") : "", '\n    <div class="row">').concat(r.reported_id ? '<a class="btn sm" href="#/admin/kisi/'.concat(r.reported_id, '">Kişiyi aç</a>') : "").concat(r.post_id ? '<a class="btn sm" href="#/gonderi/'.concat(r.post_id, '">Gönderiyi aç</a>') : "").concat(es ? ynDug("sacik", "Yeniden aç", r.id) : "".concat(r.message_id && r.message ? ynDug("msil", "Mesajı sil", r.message_id, { x: 1 }) : "").concat(r.reply_id && r.message ? ynDug("csil", "Cevabı sil", r.reply_id, { x: 1 }) : r.post_id ? ynDug("gsil", "Gönderiyi sil", r.post_id, { x: 1 }) : "").concat(r.reported_id ? ynDug("engelle", "Engelle", r.reported_id, { x: 1, n: r.reported }) : "").concat(ynDug("skapat", "Şikâyeti kapat", r.id, { p: 1 })), "</div></article>")).join("") + ynDaha(o, ne, es ? 40 : 60) : '<section class="block">'.concat(ynBos(es ? "Kapanan şikâyet yok." : "Açık şikâyet yok."), "</section>"));
}
const YN_GT = { soru: "Soru", konu: "Konu", duyuru: "Duyuru" };
function ynForum() {
  const o = ynListe("gonderi", YN.fq), l = o.d;
  return '<input class="input" id="yn-fq" type="search" placeholder="Gönderilerde ara" aria-label="Gönderilerde ara" value="'.concat(esc(YN.fq), '" autocomplete="off"><section class="block">').concat(!l ? ynBek(o) : l.length ? '<ul class="plist">'.concat(l.map((p) => "<li><div><strong>".concat(esc(p.title), "</strong>").concat(p.body ? '<span class="fp-t">'.concat(esc(p.body), "</span>") : "", '<span class="hint">').concat(esc([YN_GT[p.kind], p.kim || "silinmiş hesap", p.okul, zaman(p.at), p.n ? p.n + " cevap" : "", p.photo ? "fotoğraflı" : "", p.gizli ? "yalnız hocalar görür" : ""].filter(Boolean).join(", ")), '</span></div><span class="ad-acts"><a class="link sm" href="#/gonderi/').concat(p.id, '">Aç</a><button class="link danger sm" data-act="yn-is" data-k="gsil" data-id="').concat(p.id, '">Sil</button></span></li>')).join(""), "</ul>").concat(ynDaha(o, "gonderi", 40, YN.fq)) : ynBos(YN.fq ? "Bu aramaya uyan gönderi yok." : "Sınıf forumlarında henüz gönderi yok."), "</section>");
}
const ynDurum = (n) => new Date(n.starts_at) > Date.now() ? ["bek", "Başlayacak: " + ynTarih(n.starts_at)] : n.ends_at && new Date(n.ends_at) < Date.now() ? ["bek", "Bitti"] : ["ok", "Yayında"];
function ynDuyurular() {
  const o = ynListe("duyuru"), l = o.d;
  return '<div class="row snf-ust"><button class="btn primary" data-act="yn-is" data-k="duyuru" data-id="">Yeni duyuru</button></div><section class="block">'.concat(!l ? ynBek(o) : l.length ? '<ul class="plist">'.concat(l.map((n) => {
    const d = ynDurum(n);
    return '<li><div><span class="fp-e"><span class="tag '.concat(d[0], '">').concat(d[1], '</span><span class="tag">').concat(n.user_id ? esc(n.kime || "Kişiye özel") : YN_HEDEF[n.hedef] || "", '</span><span class="tag">').concat(YN_TUR[n.tur] || "", "</span></span><strong>").concat(esc(n.title), "</strong>").concat(n.body ? '<span class="fp-t">'.concat(esc(n.body), "</span>") : "", '<span class="hint">').concat(ynTarih(n.created_at)).concat(n.ends_at ? ", bitiş " + ynTarih(n.ends_at) : "", '</span></div><span class="ad-acts">').concat(n.user_id ? "" : '<button class="link sm" data-act="yn-is" data-k="duyuru" data-id="'.concat(n.id, '">Düzenle</button>'), '<button class="link danger sm" data-act="yn-is" data-k="dysil" data-id="').concat(n.id, '">Sil</button></span></li>');
  }).join(""), "</ul>").concat(ynDaha(o, "duyuru", 40)) : ynBos("Henüz duyuru yok. Yazdığın duyuru uygulamayı açan herkesin Bugün sayfasında görünür."), "</section>");
}
function ynOzellikler() {
  const o = ynListe("ozellik"), a = ynListe("ayar"), l = o.d;
  if (!l || !a.d) return ynBek(l ? a : o);
  const lim = (a.d.find((x) => x.key === "ai_limit") || { deger: 60 }).deger;
  return '<section class="block"><p class="hint">Bir bölümü kapatınca herkeste o sayfanın yerine yazdığın not çıkar; kimsenin verisi silinmez. İstediğin an geri açarsın.</p><ul class="plist">'.concat(Object.keys(SOS_PARCA).map((k) => {
    const f = l.find((x) => x.key === k), ac = !f || f.acik;
    return "<li><div><strong>".concat(SOS_PARCA[k], '</strong><span class="hint">').concat(ac ? "Açık" : "Kapalı".concat(f.note ? ": " + esc(f.note) : ""), "</span></div>").concat(ac ? ynDug("ozkapa", "Kapat", k, { n: SOS_PARCA[k] }) : ynDug("ozac", "Geri aç", k, { p: 1 }), "</li>");
  }).join(""), '</ul></section>\n  <section class="block"><div class="block-head"><h2>Günlük yapay zekâ hakkı</h2></div><p>Bir kişi günde <b>').concat(lim, '</b> hak kullanabilir. Kısa soru 1, uzun ve fotoğraflı sorular daha fazla hak harcar.</p><div class="row">').concat(ynDug("ailim", "Değiştir", String(lim)), "</div></section>");
}
const ynKaynak = { banka: "Soru bankası", gunun: "Günün sorusu", duello: "Düello", sinav: "Mini sınav" };
function ynSoruTam(qid) {
  const q = TS.ok && tsQ(qid);
  return q ? '<details class="ts-w"><summary>Soruyu cevabıyla gör</summary><p class="hint">'.concat(esc([q.subject, q.topic].filter(Boolean).join(", ")), "</p>").concat(qzChoices(q.choices, { answer: q.answer, n: q.n })).concat(q.expl ? '<p class="qz-expl"><strong>Çözüm:</strong> '.concat(esc(q.expl), "</p>") : "", "</details>") : "";
}
function ynSorular() {
  const ust = ynSek("sor", [["", "Bildirilenler"], ["g", "Gizlenenler"], ["b", "Soru bankası"]]);
  if (YN.sor === "b") {
    const o2 = ynListe("banka", YN.bq), l2 = o2.d;
    return "".concat(ust, '<div class="row snf-ust"><button class="btn primary" data-act="yn-is" data-k="soru" data-id="">Soru ekle</button></div><input class="input" id="yn-bq" type="search" placeholder="Soru, ders ya da konu ara" aria-label="Soru ara" value="').concat(esc(YN.bq), '" autocomplete="off"><section class="block"><p class="hint">Günün sorusu ve düellolar bu bankadan gelir. Soru çöz bölümünün soruları uygulamanın içindedir.</p>').concat(!l2 ? ynBek(o2) : l2.length ? '<ul class="plist">'.concat(l2.map((q) => '<li><div><span class="fp-e">'.concat(q.active ? "" : '<span class="tag bek">Gizli</span>').concat(q.daily_on ? '<span class="tag">'.concat(fmtDay(fromKey(q.daily_on)), " günün sorusu</span>") : "", '</span><strong class="fp-t">').concat(esc(q.q), '</strong><span class="hint">').concat(esc([q.exam, q.subject, q.topic].filter(Boolean).join(", ")), ", doğru cevap ").concat(QZ_L[q.answer], '</span></div><button class="btn sm" data-act="yn-is" data-k="soru" data-id="').concat(q.id, '">Düzenle</button></li>')).join(""), "</ul>").concat(ynDaha(o2, "banka", 40, YN.bq)) : ynBos(YN.bq ? "Bu aramaya uyan soru yok." : "Bankada henüz soru yok."), "</section>");
  }
  if (!TS.ok && !Retry.wait("sorular")) tsLoad().then(() => {
    Retry.ok("sorular");
    if (route.page === "admin" && !sheetEl) render();
  }, () => Retry.fail("sorular", /^admin$/, () => render()));
  const giz = YN.sor === "g", o = ynListe(giz ? "gizli" : "soru"), l = o.d;
  return "".concat(ust).concat(!l ? ynBek(o) : l.length ? l.map((r) => giz ? '<article class="report"><p class="yn-sq">'.concat(esc((TS.ok && tsQ(r.qid) || {}).q || "Soru " + r.qid), '</p><p class="hint">').concat(ynTarih(r.created_at)).concat(r.reason ? ", " + esc(r.reason) : "", "</p>").concat(ynSoruTam(r.qid), '<div class="row">').concat(ynDug("qac", "Yeniden göster", r.qid, { p: 1 }), "</div></article>") : '<article class="report"><p class="hint">'.concat(ynKaynak[r.src] || "", ", ").concat(r.n, " bildirim, ").concat(zaman(r.son), '</p><p class="yn-sq">').concat(esc(r.q || "Soru " + r.qid), '</p><ul class="yn-n">').concat(r.neden.map((n) => "<li><b>".concat(esc(n.r || "Bildirim"), "</b>").concat(n.n ? ": " + esc(n.n) : "", ' <span class="hint">').concat(esc(n.kim || ""), "</span></li>")).join(""), "</ul>").concat(ynSoruTam(r.qid), '<div class="row">').concat(r.gizli ? "" : ynDug("qgiz", "Soruyu gizle", r.qid, { x: 1 })).concat(ynDug("qkap", "Soruda hata yok, kapat", r.qid), "</div></article>")).join("") + (giz ? "" : ynDaha(o, "soru", 40)) : '<section class="block">'.concat(ynBos(giz ? "Gizlenen soru yok." : "Bekleyen soru bildirimi yok. Öğrenciler soruların altındaki “Hata bildir” ile gönderir."), "</section>"));
}
function ynAi() {
  const o = ynListe("ai"), l = o.d;
  return '<section class="block"><div class="block-head"><h2>En çok kullananlar</h2><span class="hint">son 7 gün</span></div>'.concat(!l ? ynBek(o) : l.length ? '<ul class="plist">'.concat(l.map((a) => "<li><div><strong>".concat(esc(a.name || "Adı yok"), '</strong><span class="hint">bugün ').concat(ynS(a.bugun), ", son 7 günde ").concat(ynS(a.hafta), ' hak</span></div><a class="btn sm" href="#/admin/kisi/').concat(a.id, '">Aç</a></li>')).join(""), "</ul>").concat(ynDaha(o, "ai", 40)) : ynBos("Son 7 günde kullanan olmadı."), '</section><p class="hint">Günlük hakkı ve açık kapalı durumunu <a href="#/admin/ozellikler">Özellikler</a> bölümünden değiştirirsin.</p>');
}
const YN_HK = { stuck: "Uygulama açılamadı", slow: "Yavaş açıldı", error: "Hata", err: "Hata", boot: "Açılış" };
const ynCihaz = (ua) => {
  const u = String(ua || ""), c = /iPad/.test(u) ? "iPad" : /iPhone/.test(u) ? "iPhone" : /Android/.test(u) ? "Android" + ((u.match(/Android (\d+)/) || [])[1] ? " " + u.match(/Android (\d+)/)[1] : "") : /Windows/.test(u) ? "Windows" : /Mac OS X/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "Bilinmeyen cihaz", t = /Instagram/.test(u) ? "Instagram" : /SamsungBrowser/.test(u) ? "Samsung İnternet" : /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Firefox|FxiOS/.test(u) ? "Firefox" : /CriOS|Chrome\//.test(u) ? "Chrome" + ((u.match(/(?:CriOS|Chrome)\/(\d+)/) || [])[1] ? " " + u.match(/(?:CriOS|Chrome)\/(\d+)/)[1] : "") : /Safari/.test(u) ? "Safari" : "";
  return [c, t].filter(Boolean).join(", ");
};
function ynKayitlar() {
  const o = ynListe("kayit"), l = o.d;
  if (!l) return ynBek(o);
  const ilk = (r) => {
    const e = r.data && r.data.errs && r.data.errs[0];
    return e ? String(typeof e === "string" ? e : e.m || e.msg || JSON.stringify(e)) : "";
  }, G = [], M = {};
  l.forEach((r) => {
    const k = r.kind + "|" + (ilk(r).slice(0, 90) || r.id);
    if (!M[k]) G.push(M[k] = { k: r.kind, t: ilk(r), l: [] });
    M[k].l.push(r);
  });
  return '<section class="block"><p class="hint">Aynı hatalar birlikte gösterilir. Ad ya da içerik kaydedilmez; yalnız cihaz türü ve hatanın yeri görünür.</p>'.concat(G.length ? '<ul class="yn-hk">'.concat(G.map((g) => {
    const r = g.l[0];
    return "<li><details><summary><strong>".concat(YN_HK[g.k] || esc(g.k)).concat(g.l.length > 1 ? ' <span class="tag">'.concat(g.l.length, " kez</span>") : "", "</strong>").concat(g.t ? '<span class="fp-t">'.concat(esc(g.t), "</span>") : "", '<span class="hint">').concat(esc([ynCihaz(r.ua), r.ver ? "sürüm " + r.ver : "", zaman(r.at)].filter(Boolean).join(", ")), "</span></summary>").concat(g.l.slice(0, 5).map((x) => '<pre class="yn-pre">'.concat(esc(ynTarih(x.at) + "  " + ynCihaz(x.ua) + "\n" + JSON.stringify(x.data, null, 1).slice(0, 1500)), "</pre>")).join(""), "</details></li>");
  }).join(""), "</ul>").concat(ynDaha(o, "kayit", 60), '<div class="row">').concat(ynDug("kaysil", "30 günden eskileri sil", "30")).concat(ynDug("kaysil", "Hepsini sil", "0", { x: 1 }), "</div>") : ynBos("Hata kaydı yok."), "</section>");
}
function ynGecmis() {
  const o = ynListe("gecmis"), l = o.d, ay = (x) => {
    const d = x.detail || {};
    return x.kime || d.email || d.title || d.name || (x.action === "flag_set" ? (SOS_PARCA[x.target] || x.target) + (d.acik ? " açıldı" : " kapatıldı") : x.action === "ayar" ? "yeni değer " + d.deger : "");
  };
  return '<section class="block"><p class="hint">Bütün yöneticilerin yaptığı işlemler burada kalır.</p>'.concat(!l ? ynBek(o) : l.length ? '<ul class="plist">'.concat(l.map((x) => "<li><div><strong>".concat(YN_IS[x.action] || esc(x.action), "</strong>").concat(ay(x) ? "<span>".concat(esc(ay(x)), "</span>") : "", '<span class="hint">').concat(esc(x.admin || "Yönetici"), ", ").concat(ynTarih(x.at), "</span></div></li>")).join(""), "</ul>").concat(ynDaha(o, "gecmis", 60)) : ynBos("Henüz işlem yok."), "</section>");
}
const YN_G = { kisiler: ynKisiler, dershaneler: ynDershaneler, odalar: ynOdalar, sikayetler: ynSikayetler, forum: ynForum, duyurular: ynDuyurular, ozellikler: ynOzellikler, sorular: ynSorular, ai: ynAi, kayitlar: ynKayitlar, gecmis: ynGecmis };
function ynView() {
  const [b, id] = (route.arg || "").split("/"), ust = b === "kisi" ? "kisiler" : b === "dershane" ? "dershaneler" : YN_G[b] ? b : "", c = (YN.v.ov && YN.v.ov.d || {}).counts || {};
  return '<header class="page-head"><h1>Yönetici paneli</h1><button class="icon-btn" data-act="yn-yeni" aria-label="Yenile">'.concat(I.refresh, '</button></header><div class="adm"><nav class="adm-n" aria-label="Panel bölümleri">').concat(YN_B.map(([k, t]) => '<a href="#/admin'.concat(k ? "/" + k : "", '"').concat(ust === k ? ' class="on" aria-current="page"' : "", ">").concat(t).concat(k === "sikayetler" && c.reports ? '<b class="nav-n in">'.concat(c.reports, "</b>") : "", "</a>")).join(""), '</nav>\n    <div class="adm-g">').concat(b === "kisi" && id ? ynKisi(id) : b === "dershane" && id ? ynDershane(id) : ust ? YN_G[ust]() : ynOzet(), "</div></div>");
}
ynView.after = () => {
  const n = $(".adm-n"), a = n && $("a.on", n);
  if (a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2;
};
const ynBul = (ne, id) => Object.keys(YN.v).filter((k) => k.startsWith("l:" + ne + ":")).reduce((r, k) => r || (YN.v[k].d || []).find((x) => String(x.id) === String(id)), null);
const ynYerel = (s) => {
  if (!s) return "";
  const d = new Date(s);
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
};
const ynAd = (b, id, ad, a, boy) => ynSor({ b, d: "Kaydet", h: '<label class="f-h" for="yn-ad">Yeni ad</label><input id="yn-ad" class="input" maxlength="'.concat(boy || 60, '" value="').concat(esc(ad || ""), '" autocomplete="off" autofocus>'), yap: (x) => __async(this, null, function* () {
  const v = ynV(x, "yn-ad");
  if (v.length < 1) throw new Error("Bir ad yaz.");
  yield ynYap(a, id, { name: v }, "Kaydedildi.");
}) });
const YN_A = {
  duzenle: (id) => {
    const p = (YN.v["k:" + id].d || {}).profil || {};
    const box = ynSor({
      b: "Profili düzenle",
      d: "Kaydet",
      h: '<label class="f-h" for="yp-n">Ad</label><input id="yp-n" class="input" maxlength="40" value="'.concat(esc(p.name || ""), '" autocomplete="off"><label class="f-h" for="yp-k">Kim?</label>').concat(ynSec("yp-k", [["student", "Öğrenci"], ["teacher", "Hoca"]], p.kind), '\n      <div data-y="teacher"><label class="f-h" for="yp-b">Branş</label>').concat(ynSec("yp-b", [["", "Seçilmedi"]].concat(BRANCHES.map((b) => [b, b]), p.branch && !BRANCHES.includes(p.branch) ? [[p.branch, p.branch]] : []), p.branch), '</div>\n      <div data-y="student"><label class="f-h" for="yp-g">Sınıf</label>').concat(ynSec("yp-g", [["", "Seçilmedi"]].concat(GRADES), p.grade), '<label class="f-h" for="yp-t">Alan</label>').concat(ynSec("yp-t", Object.keys(TRACKS).map((k) => [k.toLowerCase(), TRACKS[k].name]), String(p.track || "").toLowerCase()), '<label class="f-h" for="yp-h">Hedef</label><input id="yp-h" class="input" maxlength="80" value="').concat(esc(p.goal || ""), '" autocomplete="off"></div>'),
      yap: (x) => __async(this, null, function* () {
        if (ynV(x, "yp-n").length < 2) throw new Error("Ad en az iki harf olmalı.");
        yield ynYap("user_edit", id, { name: ynV(x, "yp-n"), kind: ynV(x, "yp-k"), branch: ynV(x, "yp-b"), grade: ynV(x, "yp-g"), track: ynV(x, "yp-t"), goal: ynV(x, "yp-h") }, "Profil kaydedildi.");
      })
    });
    const ay = () => $$("[data-y]", box).forEach((e) => {
      e.hidden = e.dataset.y !== $("#yp-k", box).value;
    });
    $("#yp-k", box).addEventListener("change", ay);
    ay();
  },
  mesaj: (id, n) => ynSor({ b: ek(n, "e") + " mesaj", d: "Gönder", h: '<p class="hint">Yalnız bu kişinin Bugün sayfasında görünür. Uygulaması açıksa hemen haber gider.</p><label class="f-h" for="ym-t">Başlık</label><input id="ym-t" class="input" maxlength="80" autocomplete="off" autofocus><label class="f-h" for="ym-b">Mesaj</label><textarea id="ym-b" rows="4" maxlength="600"></textarea>', yap: (x) => __async(this, null, function* () {
    if (ynV(x, "ym-t").length < 2) throw new Error("Kısa bir başlık yaz.");
    yield ynYap("user_msg", id, { title: ynV(x, "ym-t"), body: ynV(x, "ym-b") }, "Mesajın gönderildi.");
  }) }),
  ai: (id, n) => ynYap("user_ai", id, {}, "".concat(ek(n, "in"), " bugünkü hakkı yenilendi.")).then(render),
  cikar: (id, n) => ynSor({ b: "Oturumlarını kapat", d: "Oturumları kapat", h: "<p>".concat(esc(n), " bütün cihazlarında en geç bir saat içinde çıkmış olur ve yeniden giriş yapması gerekir. Verileri durur.</p>"), yap: () => ynYap("user_signout", id, {}, "Oturumları kapatıldı.") }),
  engelle: (id, n) => ynSor({ b: ek(n || "Bu kişi", "i") + " engelle", d: "Engelle", tehlike: 1, h: '<p>Süre bitene kadar giriş yapamaz, yazamaz ve odalara giremez. Verileri silinmez.</p><div class="opts">'.concat([[1, "1 gün"], [7, "7 gün"], [30, "30 gün"], [0, "Süresiz"]].map(([g, t], i) => '<label class="opt"><input type="radio" name="yn-g" value="'.concat(g, '"').concat(i === 1 ? " checked" : "", "><span><strong>").concat(t, "</strong></span></label>")).join(""), "</div>"), yap: (x) => ynYap("user_ban", id, { gun: Number(x.querySelector('input[name="yn-g"]:checked').value) }, "Engellendi.") }),
  engelal: (id, n) => ynYap("user_unban", id, {}, "".concat(ek(n, "in"), " engeli kalktı.")).then(render),
  yonver: (id, n) => ynSor({ b: "Yönetici yap", d: "Yönetici yap", yaz: "yönetici", h: "<p><b>".concat(esc(n), "</b> bu paneldeki her şeyi yapabilir: hesap silebilir, dershane kapatabilir, başkalarını yönetici yapabilir. Yalnız çok güvendiğin birine ver.</p>"), yap: () => ynYap("admin_add", id, {}, "Yönetici yapıldı.") }),
  yonal: (id, n) => ynSor({ b: "Yöneticiliğini al", d: "Yöneticiliği al", tehlike: 1, h: "<p>".concat(esc(n), " artık bu paneli açamaz. Hesabı ve verileri durur.</p>"), yap: () => ynYap("admin_drop", id, {}, "Yöneticiliği alındı.") }),
  hesapsil: (id, n) => ynSor({ b: "Hesabı sil", d: "Kalıcı olarak sil", tehlike: 1, yaz: "sil", git: "#/admin/kisiler", h: "<p><b>".concat(esc(n), "</b> adlı kişinin hesabı; notları, programı, denemeleri, mesajları ve arkadaşlıklarıyla birlikte silinir. <b>Geri alınamaz.</b> Yalnız yazmasını durdurmak istiyorsan engelle.</p>"), yap: () => __async(this, null, function* () {
    yield ynYap("user_delete", id, {}, "Hesap silindi.");
    yield ynKlasorSil(id).catch(() => {
    });
  }) }),
  temizle: () => __async(this, null, function* () {
    const d = (yield Cloud.rpc("admin_list", { p_ne: "depo", p_off: 0, p_q: "" }))[0];
    yield ynDosyaSil(d.s);
    YN.v["l:depo:"].bayat = true;
    toast(ynS(d.s.length) + " fotoğraf silindi.");
    render();
  }),
  dad: (id, n) => ynAd("Dershanenin adı", id, n, "inst_rename", 80),
  sad: (id, n) => ynAd("Sınıfın adı", id, n, "class_rename", 40),
  sekle: (id) => ynAd("Sınıf ekle", id, "", "class_add", 40),
  odaad: (id, n) => ynAd("Odanın adı", id, n, "room_rename", 60),
  dsil: (id, n) => ynSor({ b: "Dershaneyi sil", d: "Kalıcı olarak sil", tehlike: 1, yaz: "sil", git: "#/admin/dershaneler", h: "<p><b>".concat(esc(n), "</b>; sınıfları, gönderilen programları, forumu, sınavları ve odalarıyla birlikte silinir. Öğrencilerin kendi hesapları durur. <b>Geri alınamaz.</b></p>"), yap: () => ynYap("inst_delete", id, {}, "Dershane silindi.") }),
  ssil: (id, n) => ynSor({ b: "Sınıfı sil", d: "Sınıfı sil", tehlike: 1, yaz: "sil", h: "<p><b>".concat(esc(n), "</b>; programları, forumu ve sınavlarıyla birlikte silinir. <b>Geri alınamaz.</b></p>"), yap: () => ynYap("class_delete", id, {}, "Sınıf silindi.") }),
  uye: (id, n, uid) => {
    const D = YN.v["d:" + id].d, m = D.members.find((x) => x.id === uid);
    if (!m) return;
    const kur = m.role === "owner", b = m.name || "Üye";
    const box = openSheet(b, '<p class="hint">'.concat(esc([YN_ROL[m.role], (D.classes.find((c) => c.id === m.cls) || {}).name, m.email].filter(Boolean).join(", ")), '</p><ul class="menu"><li><a href="#/admin/kisi/').concat(uid, '"><span>Kişinin sayfasını aç</span></a></li>').concat(kur ? "" : '<li><button data-k="rol"><span>Rolünü ya da sınıfını değiştir</span></button></li><li><button data-k="kur"><span>Dershanenin kurucusu yap</span></button></li><li><button class="danger" data-k="cik"><span>Dershaneden çıkar</span></button></li>', "</ul>").concat(kur ? '<p class="hint">Kurucuyu çıkarmak ya da rolünü değiştirmek için önce kuruculuğu başka bir hocaya ver.</p>' : ""));
    box.addEventListener("click", (e) => {
      const k = (e.target.closest("[data-k]") || { dataset: {} }).dataset.k;
      if (e.target.closest("a")) return closeSheet();
      if (!k) return;
      if (k === "rol") ynSor({ b: ek(b, "in") + " rolü", d: "Kaydet", h: '<label class="f-h" for="yr-r">Rol ve sınıf</label>'.concat(ynSec("yr-r", [["teacher", "Hoca"]].concat(D.classes.map((c) => [c.id, "Öğrenci, " + c.name])), m.role === "student" ? m.cls : "teacher")), yap: (x) => {
        const v = ynV(x, "yr-r");
        return ynYap("member_role", id, v === "teacher" ? { user: uid, role: "teacher" } : { user: uid, role: "student", cls: v }, "Rolü değişti.");
      } });
      if (k === "kur") ynSor({ b: "Kurucuyu değiştir", d: "Kurucu yap", h: "<p><b>".concat(esc(b), "</b> dershanenin kurucusu olur; eski kurucu hoca olarak kalır.</p>"), yap: () => ynYap("inst_owner", id, { user: uid }, "Kurucu değişti.") });
      if (k === "cik") ynSor({ b: "Dershaneden çıkar", d: "Çıkar", tehlike: 1, h: "<p>".concat(esc(b), " dershaneden çıkar; hesabı ve kendi verileri durur. Koduyla yeniden katılabilir.</p>"), yap: () => ynYap("member_remove", id, { user: uid }, "Dershaneden çıkarıldı.") });
    });
  },
  oda: (id, n, kap) => openSheet(n || "Oda", ynMenu([{ k: "odames", id, n, t: "Mesajları gör" }, { k: "odaad", id, n, t: "Adını değiştir" }, kap ? { k: "odaac", id, n, t: "Yeniden aç" } : { k: "odakap", id, n, t: "Herkes için kapat" }, { k: "odatem", id, n, t: "Mesajlarını ve tahtasını temizle", x: 1 }, { k: "odasil", id, n, t: "Odayı sil", x: 1 }])),
  odames: (id, n) => __async(this, null, function* () {
    const box = openSheet(n || "Mesajlar", '<div id="am">'.concat(bekle(), "</div>"));
    let l;
    try {
      l = yield Cloud.rpc("admin_room_messages", { p_room: id });
    } catch (e) {
      $("#am", box).innerHTML = '<p class="err">'.concat(esc(hataYaz(e)), "</p>");
      return;
    }
    const ciz = () => {
      $("#am", box).innerHTML = l.length ? '<ul class="plist">'.concat(l.map((m) => "<li><div><strong>".concat(esc(m.name || "Biri"), '</strong><span class="hint">').concat(ynTarih(m.created_at), "</span><span>").concat(esc(m.body), '</span></div><button class="link danger sm" data-mid="').concat(m.id, '">Sil</button></li>')).join(""), "</ul>") : ynBos("Mesaj yok.");
    };
    ciz();
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-mid]");
      if (b) isYap(b, () => __async(this, null, function* () {
        yield ynYap("message_delete", b.dataset.mid, {}, "Mesaj silindi.");
        l = l.filter((m) => String(m.id) !== b.dataset.mid);
        ciz();
      }));
    });
  }),
  odakap: (id, n) => ynSor({ b: "Odayı kapat", d: "Kapat", tehlike: 1, h: "<p><b>".concat(esc(n), "</b> içindekiler hemen çıkar. Odayı sonra yeniden açabilirsin.</p>"), yap: () => ynYap("room_close", id, {}, "Oda kapatıldı.") }),
  odaac: (id) => ynYap("room_open", id, {}, "Oda yeniden açıldı.").then(() => {
    closeSheet();
    render();
  }),
  odatem: (id, n) => ynSor({ b: "Mesajları temizle", d: "Temizle", tehlike: 1, h: "<p><b>".concat(esc(n), "</b> odasındaki bütün mesajlar ve tahta çizimleri silinir. Geri alınamaz.</p>"), yap: () => ynYap("room_clear", id, {}, "Mesajlar silindi.") }),
  odasil: (id, n) => ynSor({ b: "Odayı sil", d: "Kalıcı olarak sil", tehlike: 1, h: "<p><b>".concat(esc(n), "</b> mesajlarıyla birlikte silinir. Geri alınamaz.</p>"), yap: () => ynYap("room_delete", id, {}, "Oda silindi.") }),
  msil: (id) => ynSor({ b: "Mesajı sil", d: "Sil", tehlike: 1, h: "<p>Mesaj odadaki herkesten silinir.</p>", yap: () => ynYap("message_delete", id, {}, "Mesaj silindi.") }),
  csil: (id) => ynSor({ b: "Cevabı sil", d: "Sil", tehlike: 1, h: "<p>Cevap forumdan silinir.</p>", yap: () => ynYap("reply_delete", id, {}, "Cevap silindi.") }),
  gsil: (id) => ynSor({ b: "Gönderiyi sil", d: "Sil", tehlike: 1, h: "<p>Gönderi, cevaplarıyla birlikte silinir. Geri alınamaz.</p>", yap: () => ynYap("post_delete", id, {}, "Gönderi silindi.") }),
  skapat: (id) => ynSor({ b: "Şikâyeti kapat", d: "Kapat", h: '<label class="f-h" for="yk-n">Not <span class="hint">(istersen; yalnız yöneticiler görür)</span></label><input id="yk-n" class="input" maxlength="300" placeholder="Örn. Uyarıldı" autocomplete="off">', yap: (x) => ynYap("report_close", id, { note: ynV(x, "yk-n") }, "Şikâyet kapatıldı.") }),
  sacik: (id) => ynYap("report_open", id, {}, "Şikâyet yeniden açıldı.").then(render),
  duyuru: (id) => {
    const n = id ? ynBul("duyuru", id) || {} : {};
    const box = ynSor({
      b: id ? "Duyuruyu düzenle" : "Yeni duyuru",
      d: id ? "Kaydet" : "Yayınla",
      h: '<label class="f-h" for="yd-t">Başlık</label><input id="yd-t" class="input" maxlength="80" value="'.concat(esc(n.title || ""), '" autocomplete="off" autofocus><label class="f-h" for="yd-b">Yazı</label><textarea id="yd-b" rows="4" maxlength="600">').concat(esc(n.body || ""), '</textarea>\n      <div class="yn-iki"><div><label class="f-h" for="yd-h">Kime?</label>').concat(ynSec("yd-h", Object.entries(YN_HEDEF), n.hedef || "herkes"), '</div><div><label class="f-h" for="yd-u">Tür</label>').concat(ynSec("yd-u", Object.entries(YN_TUR), n.tur || "bilgi"), '</div><div><label class="f-h" for="yd-s">Başlangıç</label><input id="yd-s" class="input" type="datetime-local" value="').concat(id ? ynYerel(n.starts_at) : "", '"></div><div><label class="f-h" for="yd-e">Bitiş</label><input id="yd-e" class="input" type="datetime-local" value="').concat(ynYerel(n.ends_at), '"></div></div>\n      <label class="f-h" for="yd-l">Bağlantı <span class="hint">(istersen)</span></label><input id="yd-l" class="input" maxlength="200" placeholder="https://… ya da #/kebelek" value="').concat(esc(n.link || ""), '" autocomplete="off" autocapitalize="off"><p class="hint">Başlangıç boşsa hemen, bitiş boşsa sen silene kadar görünür. Bakım duyurusunu kimse kapatamaz.</p><p class="f-h">Böyle görünecek</p><div id="yd-o"></div>'),
      yap: (x) => __async(this, null, function* () {
        const l = ynV(x, "yd-l"), s = ynV(x, "yd-s"), e = ynV(x, "yd-e");
        if (ynV(x, "yd-t").length < 2) throw new Error("Kısa bir başlık yaz.");
        if (l && !/^(https:\/\/|#\/)/.test(l)) throw new Error("Bağlantı https:// ya da #/ ile başlamalı.");
        if (e && new Date(e) <= (s ? new Date(s) : Date.now())) throw new Error("Bitiş, başlangıçtan sonra olmalı.");
        yield ynYap("notice_save", id, Object.assign({ title: ynV(x, "yd-t"), body: ynV(x, "yd-b"), link: l, hedef: ynV(x, "yd-h"), tur: ynV(x, "yd-u"), ends_at: e ? new Date(e).toISOString() : null }, s ? { starts_at: new Date(s).toISOString() } : {}), id ? "Duyuru kaydedildi." : "Duyurun yayında.");
        sosAyar();
      })
    });
    const on = () => {
      const u = ynV(box, "yd-u");
      $("#yd-o", box).innerHTML = '<aside class="dy dy-'.concat(u, '"><span class="dy-i" aria-hidden="true">').concat(u === "yeni" ? I.spark : u === "bilgi" ? I.chat : I.shield, '</span><span class="dy-b"><strong>').concat(esc(ynV(box, "yd-t") || "Başlık"), "</strong>").concat(ynV(box, "yd-b") ? "<span>".concat(esc(ynV(box, "yd-b")), "</span>") : "").concat(ynV(box, "yd-l") ? '<span class="link sm">Aç</span>' : "", "</span></aside>");
    };
    box.addEventListener("input", on);
    box.addEventListener("change", on);
    on();
  },
  dysil: (id) => ynSor({ b: "Duyuruyu sil", d: "Sil", tehlike: 1, h: "<p>Duyuru herkesin ekranından kalkar.</p>", yap: () => __async(this, null, function* () {
    yield ynYap("notice_delete", id, {}, "Duyuru silindi.");
    sosAyar();
  }) }),
  ozkapa: (k, n) => ynSor({ b: n + ": kapat", d: "Bölümü kapat", tehlike: 1, h: '<p>Bu bölüm herkeste kapanır. Kimsenin verisi silinmez.</p><label class="f-h" for="yo-n">Kullanıcıların göreceği not</label><input id="yo-n" class="input" maxlength="200" placeholder="Örn. Bakım var, akşam açılacak." autocomplete="off" autofocus>', yap: (x) => __async(this, null, function* () {
    yield ynYap("flag_set", k, { acik: false, note: ynV(x, "yo-n") }, "Bölüm kapatıldı.");
    yield sosAyar();
  }) }),
  ozac: (k) => ynYap("flag_set", k, { acik: true, note: "" }, "Bölüm yeniden açık.").then(() => sosAyar()).then(render),
  ailim: (v) => ynSor({ b: "Günlük yapay zekâ hakkı", d: "Kaydet", h: '<p class="hint">Yapay zekâ ücretsiz bir ortak kotayla çalışır. Hakkı çok artırırsan kota erken dolabilir.</p><label class="f-h" for="yl-n">Kişi başına günlük hak</label><input id="yl-n" class="input" type="number" inputmode="numeric" min="0" max="1000" value="'.concat(esc(v), '">'), yap: (x) => __async(this, null, function* () {
    const n = Math.round(Number(ynV(x, "yl-n")));
    if (!(n >= 0 && n <= 1e3) || ynV(x, "yl-n") === "") throw new Error("0 ile 1000 arasında bir sayı yaz.");
    yield ynYap("ayar", "ai_limit", { deger: n }, "Günlük hak değişti.");
  }) }),
  qgiz: (id) => ynSor({ b: "Soruyu gizle", d: "Gizle", h: '<p>Soru hiçbir testte çıkmaz. İstediğin an yeniden gösterebilirsin.</p><label class="f-h" for="yq-n">Sebep <span class="hint">(istersen)</span></label><input id="yq-n" class="input" maxlength="200" placeholder="Örn. Cevap anahtarı yanlış" autocomplete="off">', yap: (x) => __async(this, null, function* () {
    yield ynYap("q_hide", id, { neden: ynV(x, "yq-n") }, "Soru gizlendi.");
    sosAyar();
  }) }),
  qac: (id) => ynYap("q_show", id, {}, "Soru yeniden gösteriliyor.").then(() => sosAyar()).then(render),
  qkap: (id) => ynYap("q_close", id, {}, "Bildirim kapatıldı.").then(render),
  soru: (id) => {
    const q = id ? ynBul("banka", id) || {} : {}, dersler = [...new Set(SUBJ_ORDER.concat(q.subject || []))];
    const box = ynSor({
      b: id ? "Soruyu düzenle" : "Soru ekle",
      d: "Kaydet",
      h: '<div class="yn-iki"><div><label class="f-h" for="ys-x">Sınav</label>'.concat(ynSec("ys-x", [["TYT", "TYT"], ["AYT", "AYT"], ["YDT", "YDT"]], q.exam || "TYT"), '</div><div><label class="f-h" for="ys-d">Ders</label>').concat(ynSec("ys-d", [["", "Ders seç"]].concat(dersler.map((d) => [d, d])), q.subject), '</div></div><label class="f-h" for="ys-k">Konu</label><input id="ys-k" class="input" maxlength="79" value="').concat(esc(q.topic || ""), '" autocomplete="off"><label class="f-h" for="ys-q">Soru</label><textarea id="ys-q" rows="4" maxlength="1200">').concat(esc(q.q || ""), '</textarea>\n      <p class="f-h">Seçenekler <span class="hint">(doğru olanı işaretle, beşi de dolu olmalı)</span></p>').concat([0, 1, 2, 3, 4].map((i) => '<div class="sk-s"><input type="radio" name="ys-c" value="'.concat(i, '" aria-label="Doğru cevap ').concat(QZ_L[i], '"').concat((q.answer || 0) === i ? " checked" : "", '><b aria-hidden="true">').concat(QZ_L[i], '</b><input class="input" id="ys-').concat(i, '" maxlength="200" aria-label="').concat(QZ_L[i], ' seçeneği" value="').concat(esc((q.choices || [])[i] || ""), '" autocomplete="off"></div>')).join(""), '\n      <label class="f-h" for="ys-e">Çözüm</label><textarea id="ys-e" rows="3" maxlength="1199">').concat(esc(q.expl || ""), '</textarea><label class="f-h" for="ys-g">Günün sorusu olacağı gün <span class="hint">(boşsa sıradan seçilir)</span></label><input id="ys-g" class="input" type="date" value="').concat(esc(q.daily_on || ""), '">').concat(id ? '<div class="row"><button type="button" class="btn sm" id="ys-giz">'.concat(q.active ? "Soruyu gizle" : "Yeniden göster", "</button></div>") : ""),
      yap: (x) => __async(this, null, function* () {
        const c = [0, 1, 2, 3, 4].map((i) => ynV(x, "ys-" + i));
        if (!ynV(x, "ys-d")) throw new Error("Ders seç.");
        if (ynV(x, "ys-q").length < 5) throw new Error("Soruyu yaz.");
        if (c.some((s) => !s)) throw new Error("Beş seçeneği de doldur.");
        if (new Set(c).size !== 5) throw new Error("İki seçenek aynı olamaz.");
        yield ynYap("quiz_save", id, { exam: ynV(x, "ys-x"), subject: ynV(x, "ys-d"), topic: ynV(x, "ys-k"), q: ynV(x, "ys-q"), choices: c, answer: Number(x.querySelector('input[name="ys-c"]:checked').value), expl: ynV(x, "ys-e"), daily_on: ynV(x, "ys-g") || null }, "Soru kaydedildi.");
      })
    });
    const g = $("#ys-giz", box);
    if (g) g.addEventListener("click", () => isYap(g, () => __async(this, null, function* () {
      yield ynYap(q.active ? "q_hide" : "q_show", "s:" + id, {}, q.active ? "Soru gizlendi." : "Soru yeniden gösteriliyor.");
      closeSheet();
      render();
    })));
  },
  kaysil: (g) => ynSor({ b: "Hata kayıtlarını sil", d: "Sil", tehlike: 1, h: "<p>".concat(g === "0" ? "Bütün hata kayıtları silinir." : "".concat(g, " günden eski hata kayıtları silinir."), " Kullanıcıların verilerine dokunmaz.</p>"), yap: () => ynYap("log_clear", "", { gun: Number(g) }, "Kayıtlar silindi.") })
};
Object.assign(ACT, {
  "yn-yeni": () => {
    Object.keys(YN.v).forEach((k) => {
      YN.v[k].bayat = true;
    });
    YN.kisAt = 0;
    YN.kisErr = "";
    render();
  },
  "yn-gun": (el) => {
    YN.gun = Number(el.dataset.g);
    render();
  },
  "yn-sek": (el) => {
    YN[el.dataset.a] = el.dataset.v;
    render();
  },
  "yn-f": (el) => {
    YN.f = el.dataset.f;
    YN.kis = null;
    YN.kisAt = 0;
    render();
  },
  "yn-kdaha": (el) => {
    el.disabled = true;
    ynKisiAl(true);
  },
  "yn-daha": (el) => isYap(el, () => __async(this, null, function* () {
    const d = el.dataset, o = YN.v["l:" + d.ne + ":" + d.q], r = yield Cloud.rpc("admin_list", { p_ne: d.ne, p_off: o.d.length, p_q: d.q }), k = (x) => String(x.id || x.qid);
    o.d = o.d.concat(r.filter((x) => !o.d.some((y) => k(y) === k(x))));
    o.son = r.length < Number(d.b);
    render();
  })),
  "yn-is": (el) => {
    const d = el.dataset, f = YN_A[d.k];
    if (!f) return;
    const r = f(d.id, d.n, d.c);
    if (r && r.then) isYap(el, () => r);
  }
});
let ynT = 0;
document.addEventListener("input", (e) => {
  const id = e.target.id, A = { "yn-q": "q", "yn-dq": "okul", "yn-fq": "fq", "yn-bq": "bq" }[id];
  if (!A || route.page !== "admin") return;
  const v = e.target.value;
  clearTimeout(ynT);
  ynT = setTimeout(() => {
    if (YN[A] === v.trim() || route.page !== "admin") return;
    YN[A] = v.trim();
    if (A === "q") ynKisiAl();
    else ynCiz();
  }, 350);
});
