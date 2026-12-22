/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const KYD_T = { o: "Odak turu", k: "Kronometre", s: "Soru çözümü", d: "Deneme", r: "Oda", e: "Elle eklendi" };
const KYD = (() => {
  const UZUN = 240, KEN = 2, GUN = 30, BOS = 180, SON = "do-son";
  const l = () => Array.isArray(DB.d.log) ? DB.d.log : DB.d.log = [], son = (x) => x[0] + x[1];
  const veri = () => {
    const k = DB.d.kyd = DB.d.kyd || {};
    if (!Array.isArray(k.ok)) k.ok = [];
    return k;
  };
  const imza = (x) => x[0] + "." + x[1] + "." + (x[4] || "k"), cift = (a, b) => [imza(a), imza(b)].sort().join("~");
  const bilgi = (x) => (x[4] === "d" ? 8 : 0) + (x[5] ? 4 : 0) + (x[3] ? 2 : 0) + (x[2] ? 1 : 0);
  const sa = (m) => {
    const d = new Date(m * 6e4);
    return pad(d.getHours()) + "." + pad(d.getMinutes());
  };
  function gece(a, b) {
    let n = 0;
    for (let d = new Date(a * 6e4 - 864e5), i = 0; i < 4; i++) {
      d.setHours(2, 0, 0, 0);
      const g0 = d.getTime() / 6e4;
      n += Math.max(0, Math.min(b, g0 + 240) - Math.max(a, g0));
      d.setDate(d.getDate() + 1);
    }
    return n;
  }
  const uzun = (x) => !/[de]/.test(x[4] || "k") && (x[1] > UZUN || x[1] >= 180 && gece(x[0], son(x)) >= 150);
  function olagan() {
    const t0 = Date.now() / 6e4 - 90 * 1440, d = l().filter((x) => x[0] >= t0 && x[1] >= 10 && x[1] <= 180 && x[4] !== "d").map((x) => x[1]).sort((a, b) => a - b);
    return d.length >= 5 ? d[Math.floor(d.length / 2)] : 60;
  }
  function bak() {
    const t0 = Date.now() / 6e4 - GUN * 1440, ok = veri().ok, L = l().filter((x) => son(x) >= t0).sort((a, b) => a[0] - b[0]), out = [];
    L.forEach((x) => {
      if (uzun(x) && !ok.includes(imza(x))) out.push({ t: "uzun", a: x, k: imza(x), dk: Math.min(olagan(), x[1] - 1) });
    });
    L.forEach((a, i) => {
      for (let j = i + 1; j < L.length && L[j][0] < son(a) - KEN; j++) {
        const b = L[j], or = Math.min(son(a), son(b)) - b[0];
        if (or <= KEN || ok.includes(cift(a, b)) || out.some((o) => o.t === "uzun" && (o.a === a || o.a === b))) continue;
        const kal = bilgi(a) > bilgi(b) ? a : bilgi(b) > bilgi(a) ? b : a[1] > b[1] ? b : a;
        out.push({ t: "cift", a, b, or, k: cift(a, b), kal, kis: kal === a ? b : a });
      }
    });
    return out.sort((a, b) => b.a[0] - a.a[0]);
  }
  function parcalar(kis, kal) {
    const p = [];
    if (kal[0] - kis[0] >= 1) p.push([kis[0], kal[0] - kis[0]]);
    if (son(kis) - son(kal) >= 1) p.push([son(kal), son(kis) - son(kal)]);
    const en = p.reduce((a, b) => !a || b[1] > a[1] ? b : a, null);
    return p.map(([a, m]) => [a, m, kis[2], kis[3], kis[4], en && en[0] === a ? kis[5] || 0 : 0]);
  }
  function degis(eski, yeni) {
    const iz = { e: eski.map((x) => x.slice()), y: [], g: {} }, say = (x, f) => logGun(x).forEach(([g, m]) => {
      const o = (DB.d.stats.days[g] || {}).focus || 0;
      bump(g, "focus", f * m);
      iz.g[g] = (iz.g[g] || 0) + DB.d.stats.days[g].focus - o;
    });
    eski.forEach((x) => {
      const i = l().indexOf(x);
      if (i > -1) {
        l().splice(i, 1);
        say(x, -1);
      }
    });
    yeni.forEach((x) => {
      const y = x.slice(0, 6);
      if (dayKey(new Date(y[0] * 6e4)) !== dayKey(new Date((son(y) - 1) * 6e4))) y[6] = 1;
      l().push(y);
      say(y, 1);
      iz.y.push(y.slice());
    });
    l().sort((a, b) => a[0] - b[0]);
    return iz;
  }
  function geri(izler) {
    izler.slice().reverse().forEach((iz) => {
      iz.y.forEach((y) => {
        const i = l().findIndex((x) => imza(x) === imza(y) && x[2] === y[2]);
        if (i > -1) l().splice(i, 1);
      });
      iz.e.forEach((x) => l().push(x.slice()));
      Object.keys(iz.g).forEach((g) => {
        if (iz.g[g]) bump(g, "focus", -iz.g[g]);
      });
    });
    l().sort((a, b) => a[0] - b[0]);
    DB.save(true);
  }
  const duzelt = (o, dk) => o.t === "uzun" ? degis([o.a], dk >= 1 ? [[o.a[0], Math.min(dk, o.a[1]), o.a[2], o.a[3], o.a[4], o.a[5] || 0]] : []) : degis([o.kis], parcalar(o.kis, o.kal));
  function hepsi() {
    const iz = [];
    for (let i = 0, B; i < 80 && (B = bak()).length; i++) iz.push(duzelt(B[0], B[0].dk));
    return iz;
  }
  const dogru = (o) => {
    const k = veri();
    k.ok.push(o.k);
    k.ok = k.ok.slice(-80);
  };
  let el = Date.now(), yz = 0, sor = 0, hazir = 0;
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach((e) => document.addEventListener(e, () => {
    el = Date.now();
    sor = 0;
  }, { passive: true, capture: true }));
  function nabiz() {
    if (document.hidden || !hazir) return;
    const n = Date.now();
    if (n - yz > 3e4) {
      yz = n;
      try {
        localStorage.setItem(SON, String(n));
      } catch (e) {
      }
    }
    if (!sor && !sheetEl && SW().running && n - Math.max(el, SW().startAt) > BOS * 6e4) {
      sor = 1;
      kydSor(Math.max(el, SW().startAt));
    }
  }
  function acilis() {
    const w = SW();
    hazir = 1;
    if (!w.running) return;
    let s = w.gor || 0;
    try {
      s = Math.max(s, Number(localStorage.getItem(SON)) || 0);
    } catch (e) {
    }
    w.gor = 0;
    if (s >= w.startAt) sureSor(Date.now() - s);
    else if (Date.now() - w.startAt > UZUN * 6e4) kydSor(0);
  }
  return { l, son, sa, imza, bak, parcalar, degis, geri, duzelt, hepsi, dogru, nabiz, acilis, gece, uzun, olagan, bul: (k) => l().find((x) => imza(x) === k) };
})();
function kydSor(son) {
  const w = SW();
  if (!w.running || sheetEl) return;
  const top = Math.floor(swMs() / 6e4), bas = w.first || w.startAt, gun = (d) => dayKey(new Date(d)) === dayKey() ? "" : dayKey(new Date(d)) === dayKey(addDays(/* @__PURE__ */ new Date(), -1)) ? "dün " : fmtDay(new Date(d)) + " ";
  const say = son ? Math.max(0, Math.min(top, Math.floor((swMs() - (Date.now() - Math.max(son, w.startAt))) / 6e4))) : 0, saat = (d) => gun(d) + KYD.sa(Math.floor(d / 6e4)), on = son && say >= 1 ? "son" : "elle";
  const box = openSheet("Kronometre açık kalmış olabilir", '<div class="m-head">'.concat(mascotSVG("think", 56), "<p>").concat(esc(cumle(saat(bas))), " başlayan kronometre <strong>").concat(dkYaz(top), "</strong> gösteriyor.").concat(son ? " Uygulamaya en son <strong>".concat(esc(saat(son)), "</strong> dokundun.") : " Bu cihazda başlamadığı için ne zaman bıraktığını bilmiyorum.", '</p></div>\n    <p class="f-h">Ne kadarı sayılsın?</p><div class="kyd-o" role="radiogroup" aria-label="Sayılacak süre">\n      ').concat(son && say >= 1 ? '<label class="st"><input type="radio" name="kyd" value="son"'.concat(on === "son" ? " checked" : "", "><span><strong>").concat(dkYaz(say), "</strong> · son dokunduğum ana kadar</span></label>") : "", '\n      <label class="st"><input type="radio" name="kyd" value="hep"><span><strong>').concat(dkYaz(top), '</strong> · hepsinde çalıştım</span></label>\n      <label class="st"><input type="radio" name="kyd" value="elle"').concat(on === "elle" ? " checked" : "", '><span>Kendim yazayım: <input class="input kyd-n" id="kyd-n" type="number" inputmode="numeric" min="0" max="').concat(top, '" value="').concat(say || Math.min(top, KYD.olagan()), '" aria-label="Dakika"> dk</span></label></div>\n    <div class="row"><button class="btn primary" id="kyd-bit">Kaydet ve bitir</button><button class="btn" id="kyd-dev">Bu süreyle devam et</button></div>'));
  const al = () => {
    const v = ($('[name="kyd"]:checked', box) || {}).value;
    return v === "hep" ? swMs() : v === "son" ? say * 6e4 : Math.max(0, Math.min(top, Number($("#kyd-n", box).value) || 0)) * 6e4;
  };
  $("#kyd-n", box).addEventListener("focus", () => {
    $('[value="elle"]', box).checked = true;
  });
  $("#kyd-bit", box).addEventListener("click", () => {
    const ms = al();
    swKis(ms);
    closeSheet();
    if (ms < 6e4) {
      swClear();
      DB.save(true);
      swLoop();
      toast("Süre kaydedilmeden kapatıldı.");
      if (route.page === "calis") sureRepaint();
      else render();
    } else swSave();
  });
  $("#kyd-dev", box).addEventListener("click", () => {
    const ms = al();
    swKis(ms);
    closeSheet();
    swStart();
    sureRepaint();
  });
}
const cumle = (s) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);
const kydAd = (x) => [x[2], x[3]].filter(Boolean).join(" · ") || KYD_T[x[4]] || "Çalışma", kydSaat = (x) => KYD.sa(x[0]) + "–" + KYD.sa(KYD.son(x));
const kydGun = (k) => k === dayKey() ? "Bugün" : k === dayKey(addDays(/* @__PURE__ */ new Date(), -1)) ? "Dün" : fmtDay(fromKey(k)) + ", " + DAYS[(fromKey(k).getDay() + 6) % 7];
const kydSatir = (x) => '<span class="kyd-s">'.concat(kydSaat(x), '</span><span class="kyd-a"><strong>').concat(esc(kydAd(x)), "</strong><span>").concat(x[2] || x[3] ? KYD_T[x[4]] || "Kronometre" : "Ders seçilmemiş").concat(x[5] ? ", " + x[5] + " soru" : "", "</span></span><b>").concat(dkYaz(x[1]), "</b>");
function kydKart(o, i) {
  if (o.t === "uzun") return '<li class="kyd-k" style="--c:'.concat(subjColor(o.a[2]), '"><p class="kyd-g">').concat(kydGun(dayKey(new Date(o.a[0] * 6e4))), '</p><div class="kyd-r">').concat(kydSatir(o.a), '</div>\n    <p class="hint">').concat(KYD.gece(o.a[0], KYD.son(o.a)) >= 150 ? "Bu kayıt geceyi de sayıyor." : "Aralıksız bu kadar uzun bir kayıt alışılmadık.", ' Sayaç açık kalmış olabilir. Gerçekte kaç dakika çalıştın?</p>\n    <div class="row kyd-b"><input class="input kyd-n" type="number" inputmode="numeric" min="0" max="').concat(o.a[1], '" value="').concat(o.dk, '" data-kd="').concat(i, '" aria-label="Gerçek dakika"><button class="btn sm primary" data-act="kyd-fix" data-i="').concat(i, '">Düzelt</button><button class="btn sm" data-act="kyd-ok" data-i="').concat(i, '">Doğru, kalsın</button></div></li>');
  const p = KYD.parcalar(o.kis, o.kal).reduce((a, x) => a + x[1], 0);
  return '<li class="kyd-k" style="--c:'.concat(subjColor(o.kal[2]), '"><p class="kyd-g">').concat(kydGun(dayKey(new Date(o.b[0] * 6e4))), " · ").concat(dkYaz(o.or), ' iki kez sayılmış</p><div class="kyd-r">').concat(kydSatir(o.a), '</div><div class="kyd-r">').concat(kydSatir(o.b), '</div>\n    <p class="hint">Önerim: ').concat(KYD_T[o.kis[4]] || "Kronometre", " kaydı ").concat(p ? dkYaz(o.kis[1]) + " yerine " + dkYaz(p) + " olsun" : "silinsin", ', öbürü olduğu gibi kalsın.</p>\n    <div class="row kyd-b"><button class="btn sm primary" data-act="kyd-fix" data-i="').concat(i, '">Bir kez say</button><button class="btn sm" data-act="kyd-ok" data-i="').concat(i, '">İkisi de doğru</button></div></li>');
}
function kayitView() {
  const B = KYD.bak(), t0 = addDays(fromKey(dayKey()), -13).getTime() / 6e4, G = {};
  KYD.B = B;
  KYD.l().filter((x) => x[0] >= t0).forEach((x) => {
    const k = dayKey(new Date(x[0] * 6e4));
    (G[k] = G[k] || []).push(x);
  });
  const gl = Object.keys(G).sort().reverse();
  return '<a class="back" href="#/odak">'.concat(I.back, 'Odak</a><header class="page-head"><h1>Çalışma kayıtları</h1><button class="btn sm" data-act="kyd-ekle">').concat(I.plus, "Ekle</button></header>\n  ").concat(B.length ? '<section class="block"><div class="block-head"><h2>Düzeltilecek '.concat(B.length, " kayıt</h2>").concat(B.length > 1 ? '<button class="link sm" data-act="kyd-hep">Önerilerin hepsini uygula</button>' : "", '</div><ul class="kyd-l">').concat(B.slice(0, 12).map(kydKart).join(""), "</ul></section>") : "", "\n  ").concat(gl.length ? '<section class="block"><div class="block-head"><h2>Son iki hafta</h2></div>'.concat(gl.map((k) => '<p class="f-h kyd-gh"><span>'.concat(kydGun(k), "</span><span>").concat(dkYaz(G[k].reduce((a, x) => a + x[1], 0)), '</span></p><ul class="kyd-t">').concat(G[k].sort((a, b) => b[0] - a[0]).map((x) => '<li><button class="kyd-r" data-act="kyd-ac" data-k="'.concat(esc(KYD.imza(x)), '" style="--c:').concat(subjColor(x[2]), '">').concat(kydSatir(x), "</button></li>")).join(""), "</ul>")).join(""), "</section>") : emptyBlock("Henüz kayıt yok", "Odak sayacını, kronometreyi ya da çalışma ekranını kullandıkça süreler burada birikir. Sayacı açmayı unuttuğun çalışmayı da ekleyebilirsin.", '<button class="btn primary" data-act="kyd-ekle">Çalışma ekle</button>'));
}
VIEWS.kayit = kayitView;
const kydSerit = () => {
  const n = KYD.bak().length;
  return n ? '<a class="knu-serit" href="#/kayit"><span>'.concat(n === 1 ? "Bir çalışma kaydında düzeltilecek bir şey olabilir" : n + " çalışma kaydında düzeltilecek bir şey olabilir", "</span><strong>Bak</strong></a>") : "";
};
const kydDers = (sec) => '<option value="">Ders seçmeden</option>'.concat(Array.from(new Set((TRACKS[DB.d.profile.track] ? TRACKS[DB.d.profile.track].subjects : SUBJ_ORDER).concat(sec ? [sec] : []))).map((s) => "<option".concat(s === sec ? " selected" : "", ">").concat(esc(s), "</option>")).join(""));
const kydBitti = (iz, m) => {
  DB.save(true);
  render();
  toast(m, { label: "Geri al", fn: () => {
    KYD.geri(iz);
    render();
  } });
};
function kydSheet(k) {
  const x = KYD.bul(k);
  if (!x) return;
  const box = openSheet("Kaydı düzenle", '<p class="hint">'.concat(kydGun(dayKey(new Date(x[0] * 6e4))), ", ").concat(kydSaat(x), " · ").concat(KYD_T[x[4]] || "Kronometre", '</p>\n    <label class="lbl" for="kyd-dk">Kaç dakika?</label><input class="input" id="kyd-dk" type="number" inputmode="numeric" min="1" max="').concat(x[1], '" value="').concat(x[1], '">\n    <label class="lbl" for="kyd-s">Ders</label><select class="input" id="kyd-s">').concat(kydDers(x[2]), '</select>\n    <div class="row"><button class="btn primary" id="kyd-k">Kaydet</button><button class="btn danger" id="kyd-x">Sil</button></div>'));
  const son = (y, m) => {
    const e = KYD.bul(k);
    closeSheet();
    if (e) kydBitti([KYD.degis([e], y)], m);
  };
  $("#kyd-k", box).addEventListener("click", () => {
    const dk = Math.max(1, Math.min(x[1], Math.round(Number($("#kyd-dk", box).value)) || x[1])), s = $("#kyd-s", box).value;
    son([[x[0], dk, s, s === x[2] ? x[3] : "", x[4], x[5] || 0]], "Kayıt güncellendi");
  });
  $("#kyd-x", box).addEventListener("click", () => son([], "Kayıt silindi"));
}
function kydEkle() {
  const s0 = new Date(Date.now() - 36e5), box = openSheet("Çalışma ekle", '<p class="hint">Sayacı açmayı unuttuğun bir çalışmayı yaz.</p>\n    <div class="chips" id="kyd-g">'.concat([0, 1, 2].map((i) => '<button class="fchip'.concat(i ? "" : " on", '" data-g="').concat(i, '" aria-pressed="').concat(!i, '">').concat(i ? i === 1 ? "Dün" : DAYS[(addDays(/* @__PURE__ */ new Date(), -2).getDay() + 6) % 7] : "Bugün", "</button>")).join(""), '</div>\n    <div class="kyd-iki"><div><label class="lbl" for="kyd-bs">Başlangıç</label><input class="input" id="kyd-bs" type="time" value="').concat(pad(s0.getHours()), ":").concat(pad(s0.getMinutes()), '"></div><div><label class="lbl" for="kyd-dk">Kaç dakika?</label><input class="input" id="kyd-dk" type="number" inputmode="numeric" min="5" max="240" value="50"></div></div>\n    <label class="lbl" for="kyd-s">Ders</label><select class="input" id="kyd-s">').concat(kydDers(""), '</select>\n    <label class="lbl" for="kyd-ko">Konu (istersen)</label><select class="input" id="kyd-ko"><option value="">Konu seçmeden</option></select>\n    <p class="err" id="kyd-er" hidden></p><div class="row"><button class="btn primary" id="kyd-go">Ekle</button></div>'));
  let g = 0;
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]");
    if (b) {
      g = Number(b.dataset.g);
      $$("[data-g]", box).forEach((x) => {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", x === b);
      });
    }
  });
  $("#kyd-s", box).addEventListener("change", (e) => {
    $("#kyd-ko", box).innerHTML = '<option value="">Konu seçmeden</option>' + (e.target.value ? knuSecenek(e.target.value, "") : "");
  });
  $("#kyd-go", box).addEventListener("click", () => {
    const er = (m2) => {
      const e = $("#kyd-er", box);
      e.hidden = false;
      e.textContent = m2;
    }, dk = Math.round(Number($("#kyd-dk", box).value)), [h, m] = ($("#kyd-bs", box).value || "").split(":").map(Number);
    if (!(h >= 0)) return er("Başlangıç saatini yaz.");
    if (!(dk >= 5 && dk <= 240)) return er("5 ile 240 dakika arasında bir süre yaz.");
    const d = addDays(/* @__PURE__ */ new Date(), -g);
    d.setHours(h, m || 0, 0, 0);
    const a = Math.floor(d.getTime() / 6e4);
    if ((a + dk) * 6e4 > Date.now() + 6e4) return er("Bu çalışma daha bitmemiş görünüyor. Başlangıcı ya da süreyi düzelt.");
    const or = KYD.l().reduce((t, x) => t + Math.max(0, Math.min(a + dk, KYD.son(x)) - Math.max(a, x[0])), 0);
    if (or > 2) return er("Bu saatlerde zaten ".concat(dkYaz(or), " kaydın var. Saati değiştir."));
    if (((DB.d.stats.days[dayKey(d)] || {}).focus || 0) + dk > 960) return er("O güne 16 saatten fazla çalışma yazılamaz.");
    closeSheet();
    kydBitti([KYD.degis([], [[a, dk, $("#kyd-s", box).value, $("#kyd-ko", box).value, "e", 0]])], dkYaz(dk) + " çalışma eklendi");
  });
}
Object.assign(ACT, {
  "kyd-ekle": () => kydEkle(),
  "kyd-ac": (el) => kydSheet(el.dataset.k),
  "kyd-fix": (el) => {
    const o = (KYD.B || [])[el.dataset.i];
    if (!o || !KYD.l().includes(o.a)) return render();
    const inp = $('[data-kd="'.concat(el.dataset.i, '"]')), dk = inp ? Math.max(0, Math.min(o.a[1], Math.round(Number(inp.value)) || 0)) : 0;
    if (o.t === "uzun" && dk === o.a[1]) {
      KYD.dogru(o);
      DB.save(true);
      return render();
    }
    kydBitti([KYD.duzelt(o, dk)], o.t === "uzun" && !dk ? "Kayıt silindi" : "Kayıt düzeltildi");
  },
  "kyd-ok": (el) => {
    const o = (KYD.B || [])[el.dataset.i];
    if (o) {
      KYD.dogru(o);
      DB.save(true);
    }
    render();
  },
  "kyd-hep": () => {
    const iz = KYD.hepsi();
    if (iz.length) kydBitti(iz, iz.length + " düzeltme yapıldı");
  },
  "kyd-git": () => go("#/kayit"),
  /* deneme süresi uygulama kapalıyken dolduysa: öğrenci denemeyi yarıda bırakmış olabilir */
  "kyd-dn": () => {
    const x = KYD.l().filter((y) => y[4] === "d").pop();
    closeSheet();
    if (!x) return;
    const t = (DB.d.exT || []).pop(), iz = KYD.degis([x], []);
    DB.save(true);
    if (route.page !== "calis") render();
    toast("Deneme kaydı silindi", { label: "Geri al", fn: () => {
      KYD.geri([iz]);
      if (t) DB.d.exT.push(t);
      DB.save(true);
      render();
    } });
  }
});
