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
const TH = { oda: "", l: [], hist: { undo: [], redo: [] }, pen: null, at: 0, i: 0, yuk: 0, yeni: false, uc: {}, rf: {}, q: Promise.resolve() };
const TH_SAYFA = 4, TH_ORAN = 0.707;
const thGonder = (d) => {
  if (Room.ch) Room.ch.send({ type: "broadcast", event: "ct", payload: Object.assign({ u: Cloud.uid }, d) });
};
const thPaket = (s) => ({ id: s.id, g: s.g || 0, t: s.t, c: s.c, w: s.w, p: s.p });
function thTemiz(s, u) {
  if (!s || typeof s !== "object" || !/^[0-9a-f-]{36}$/.test(s.id || "") || !Array.isArray(s.p) || s.p.length < 3 || s.p.length > 9e3) return null;
  const p = s.p.slice(0, s.p.length - s.p.length % 3).map(Number);
  if (p.some((x) => !isFinite(x))) return null;
  return { id: s.id, u, g: Math.max(0, Math.min(TH_SAYFA - 1, Math.round(Number(s.g)) || 0)), t: s.t === "mark" ? "mark" : "pen", c: /^#[0-9a-f]{6}$/i.test(s.c || "") ? s.c : "#1F1A2E", w: Math.max(1, Math.min(60, Number(s.w) || 6)), p };
}
function thSifirla() {
  if (TH.pen) TH.pen.stop();
  Object.values(TH.uc).forEach((x) => {
    clearTimeout(x.z);
    x.el.remove();
  });
  Object.assign(TH, { oda: "", l: [], hist: { undo: [], redo: [] }, pen: null, yuk: 0, yeni: false, uc: {}, rf: {} });
}
function thYukle(zorla) {
  return __async(this, null, function* () {
    if (TH.oda !== Room.id) {
      thSifirla();
      TH.oda = Room.id;
    }
    if (!sosVar() || TH.yuk && !zorla || TH.yuk === 1) return;
    const id = Room.id;
    TH.yuk = 1;
    try {
      const r = yield Cloud.rpc("board_get", { p_room: id });
      if (TH.oda !== id) return;
      const v = /* @__PURE__ */ new Set(), l = (r || []).map((x) => {
        const s = thTemiz(Object.assign({}, x.s, { id: x.id }), x.u);
        if (s) v.add(s.id);
        return s;
      }).filter(Boolean);
      TH.l = l.concat(TH.l.filter((s) => !v.has(s.id) && (s.canli || s.u === Cloud.uid && s.bek)));
      TH.yuk = 2;
      thHepsi();
    } catch (e) {
      TH.yuk = 0;
      const d = $("#th-d");
      if (d) d.textContent = "Eski çizimler alınamadı.";
    }
  });
}
const thHepsi = () => {
  if (TH.pen) for (let i = 0; i < TH_SAYFA; i++) TH.pen.ciz(i);
  thBos();
};
const thBos = () => {
  const d = $("#th-d");
  if (d) d.textContent = TH.yuk === 1 ? "Tahta açılıyor…" : !TH.l.length ? "Çizmeye başla, odadakiler anında görür." : sosVar() ? "" : "Yalnız sen odadayken çizilenler görünür.";
};
function thUc(s) {
  const sf = $$("#th-p .page")[s.g], k = s.u;
  if (!sf) return;
  let x = TH.uc[k];
  if (!x) {
    x = TH.uc[k] = { el: document.createElement("span"), z: 0 };
    x.el.className = "th-uc";
    x.el.textContent = firstName((Room.present[k] || {}).name) || "Biri";
  }
  if (x.el.parentElement !== sf) sf.appendChild(x.el);
  const n = s.p.length;
  x.el.style.left = s.p[n - 3] / PAGE_W * 100 + "%";
  x.el.style.top = s.p[n - 2] / (PAGE_W * TH_ORAN) * 100 + "%";
  x.el.style.setProperty("--c", s.c);
  clearTimeout(x.z);
  x.z = setTimeout(() => {
    x.el.remove();
    delete TH.uc[k];
  }, 1600);
}
function thParca(s, j) {
  const c = TH.pen && TH.pen.canvas(s.g);
  if (!c) return;
  if (s.t === "mark") {
    if (!TH.rf[s.g]) TH.rf[s.g] = requestAnimationFrame(() => {
      TH.rf[s.g] = 0;
      if (TH.pen) TH.pen.ciz(s.g);
    });
    return;
  }
  const g = c.getContext("2d"), k = c.width / PAGE_W;
  for (; j < s.p.length; j += 3) j ? drawSeg(g, s, j, k, true) : drawDot(g, s, k);
}
function thGeldi(m) {
  if (!m || !m.u || m.u === Cloud.uid) return;
  if (TH.oda !== Room.id) {
    thSifirla();
    TH.oda = Room.id;
  }
  const bul = (id) => TH.l.find((s) => s.id === id && s.u === m.u);
  if (m.o === "bas") {
    const s = thTemiz(m, m.u);
    if (!s || bul(s.id)) return;
    TH.l = TH.l.filter((x) => !(x.canli && x.u === m.u));
    s.canli = 1;
    TH.l.push(s);
    thParca(s, 0);
    thUc(s);
  } else if (m.o === "sur") {
    const s = bul(m.id);
    if (!s || !s.canli || !Array.isArray(m.p) || m.i !== s.p.length || m.p.length % 3 || s.p.length + m.p.length > 9e3) return;
    const p = m.p.map(Number);
    if (p.some((x) => !isFinite(x))) return;
    const j = s.p.length;
    s.p.push(...p);
    thParca(s, j);
    thUc(s);
  } else if (m.o === "bit") {
    const s = thTemiz(m, m.u);
    if (!s) return;
    const i = TH.l.findIndex((x) => x.id === s.id);
    if (i >= 0) TH.l[i] = s;
    else TH.l.push(s);
    if (TH.pen) TH.pen.ciz(s.g);
  } else if (m.o === "sil") {
    const ids = new Set(Array.isArray(m.ids) ? m.ids : []), sf = /* @__PURE__ */ new Set(), yet = Room.modMu(m.u);
    TH.l = TH.l.filter((s) => !(ids.has(s.id) && (s.u === m.u || yet)) || !sf.add(s.g));
    if (TH.pen) sf.forEach((i) => TH.pen.ciz(i));
  } else if (m.o === "temiz") {
    if (!Room.modMu(m.u)) return;
    TH.l = TH.l.filter((s) => s.canli);
    TH.hist.undo.length = TH.hist.redo.length = 0;
    thHepsi();
    penBarState();
  }
  thBos();
  if (Room.tab !== "tahta" && !TH.yeni && m.o !== "sil") {
    TH.yeni = true;
    Room.paintCtl();
  }
}
function thYay(o, s) {
  if (o === "bas") {
    s.id = newId();
    s.u = Cloud.uid;
    TH.i = s.p.length;
    TH.at = Date.now();
    thGonder(Object.assign({ o }, thPaket(s)));
  }
  if (o === "sur" && Date.now() - TH.at > 110) {
    const i = TH.i;
    TH.at = Date.now();
    TH.i = s.p.length;
    thGonder({ o, id: s.id, i, p: s.p.slice(i) });
  }
  if (o === "bit") thEkle([s]);
  if (o === "ekle") thEkle(s);
  if (o === "vazgec") thGonder({ o: "sil", ids: [s.id] });
  if (o === "sil") {
    const ids = s.map((x) => x.id);
    thGonder({ o, ids });
    thSunucu("board_del", { p_room: Room.id, p_ids: ids });
  }
  thBos();
}
function thEkle(l) {
  l.forEach((s) => {
    thGonder(Object.assign({ o: "bit" }, thPaket(s)));
    s.bek = 1;
    const p = thPaket(s);
    delete p.id;
    thSunucu("board_add", { p_room: Room.id, p_id: s.id, p_s: p }).then((ok) => {
      if (ok) delete s.bek;
    });
  });
}
function thSunucu(f, a) {
  if (!sosVar()) return Promise.resolve(true);
  return TH.q = TH.q.then(() => Cloud.rpc(f, a)).then(() => true, (e) => {
    if (/doldu/.test(e.message || "")) toast(e.message);
    else if (Date.now() - (TH.hata || 0) > 2e4) {
      TH.hata = Date.now();
      toast("Çizim kaydedilemedi; odadakiler görüyor ama sonradan gelen görmeyebilir.");
    }
    return false;
  });
}
function thKur() {
  const el = $("#rm-tahta");
  if (!el) return;
  TH.yeni = false;
  thYukle();
  if (PENS.tahta && el.contains($("#th-p"))) return;
  if (PENS.tahta) PENS.tahta.stop();
  el.innerHTML = "".concat(penBar(), '<div class="th-ust"><p class="hint" id="th-d" role="status"></p><button class="btn sm" data-act="th-kaydet">Defterime kaydet</button>').concat(Room.mod ? '<button class="btn sm" data-act="th-temiz">Temizle</button>' : "").concat(rmGenB(), '</div><div class="pg-sc" tabindex="0" aria-label="Ortak tahta"><div class="pages" id="th-p">').concat(Array.from({ length: TH_SAYFA }, (_, i) => '<div class="page paper-dots" data-pg="'.concat(i, '"><canvas></canvas></div>')).join(""), "</div></div>");
  TH.pen = penStack("tahta", { wrap: $("#th-p"), pane: true, enCok: 4, enGenis: 1500, hist: TH.hist, oran: () => TH_ORAN, strokes: () => TH.l, set: (l) => {
    TH.l = l;
  }, silinir: (s) => !s.canli && (Room.mod || s.u === Cloud.uid), yay: thYay });
  penBarState();
  thBos();
}
function thBirak() {
  if (TH.pen) {
    TH.pen.stop();
    TH.pen = null;
  }
}
Object.assign(ACT, {
  "th-temiz": (el) => {
    if (el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.textContent = "Herkes için silinir, tekrar dokun";
      setTimeout(() => {
        if (el.isConnected) {
          el.dataset.armed = "";
          el.textContent = "Temizle";
        }
      }, 4e3);
      return;
    }
    el.dataset.armed = "";
    el.textContent = "Temizle";
    TH.l = TH.l.filter((s) => s.canli);
    TH.hist.undo.length = TH.hist.redo.length = 0;
    thHepsi();
    penBarState();
    thGonder({ o: "temiz" });
    thSunucu("board_clear", { p_room: Room.id });
  },
  "th-kaydet": (el) => {
    const l = TH.l.filter((s) => !s.canli);
    if (!l.length) return toast("Tahta boş, kaydedilecek bir şey yok.");
    const st = l.map((s) => {
      const y = s.g % 2 * PAGE_W * TH_ORAN;
      return { g: Math.floor(s.g / 2), t: s.t, c: s.c, w: s.w, p: s.p.map((v, i) => i % 3 === 1 ? Math.round((v + y) * 10) / 10 : v) };
    });
    const n = newNote("note", { title: ("Tahta: " + (Room.room ? Room.room.name : "")).slice(0, 120), strokes: st, pages: Math.max(...st.map((s) => s.g)) + 1, paper: "plain" });
    ntSave(n, true);
    el.disabled = true;
    setTimeout(() => {
      el.disabled = false;
    }, 3e3);
    toast("Tahta defterine kaydedildi.", { label: "Aç", fn: () => go("#/not/" + n.id) });
  }
});
