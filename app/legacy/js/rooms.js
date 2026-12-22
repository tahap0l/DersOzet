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
const SAAT = { fark: 0 };
const sunAt = () => Date.now() - SAAT.fark;
function saatAyar(iso, t0, t1) {
  const f = (t0 + t1) / 2 - new Date(iso).getTime();
  if (isFinite(f)) SAAT.fark = Math.abs(f) > 2500 ? Math.round(f) : 0;
}
function ortakDk() {
  let k = 0, t0 = 0, o = null, art = 0;
  return (son, bilgi) => {
    if (son === k) {
      if (bilgi) o = bilgi;
      return 0;
    }
    let dk = 0;
    if (k) {
      const s = art + Math.max(0, Math.min(sunAt(), k) - t0) / 6e4;
      dk = Math.round(s);
      if (dk < 1 || sureNow()) {
        art = sureNow() ? 0 : s;
        dk = 0;
      } else {
        art = s - dk;
        logWork(dk, o);
        DB.save(true);
      }
    }
    k = son || 0;
    t0 = sunAt();
    if (bilgi) o = bilgi;
    return dk;
  };
}
const RL = { list: null, busy: false, err: "" };
function roomsLoad(force) {
  return __async(this, null, function* () {
    if (RL.busy || !force && (RL.list || Retry.wait("odalar"))) return;
    RL.busy = true;
    RL.err = "";
    try {
      const { data, error } = yield Cloud.sb.from("rooms").select("id, name, kind, institution_id, class_id, code, created_by, last_active").eq("closed", false).order("last_active", { ascending: false }).limit(60);
      if (error) throw error;
      RL.list = data || [];
      Retry.ok("odalar");
    } catch (e) {
      RL.err = "Odalar alınamadı. İnternet bağlantını kontrol et.";
      Retry.fail("odalar", /^odalar$/, () => roomsLoad());
    }
    RL.busy = false;
    if (route.page === "odalar") render();
  });
}
function ago(ts) {
  const m = Math.round((Date.now() - new Date(ts).getTime()) / 6e4);
  return m < 3 ? "şu an aktif" : m < 60 ? m + " dk önce" : m < 1440 ? Math.round(m / 60) + " saat önce" : Math.round(m / 1440) + " gün önce";
}
function roomsView() {
  if (!Cloud.uid) return '<header class="page-head"><h1>Birlikte çalış</h1></header>' + needLogin("Arkadaşlarınla aynı odada, ortak sayaçla çalışmak için hesabına giriş yap.");
  if (!RL.list) {
    roomsLoad();
  }
  const list = RL.list || [];
  const sch = list.filter((r) => r.kind === "class"), priv = list.filter((r) => r.kind === "private");
  const instName = (id) => {
    const m = Cloud.member(id);
    return m && m.inst ? m.inst.name : "Dershane";
  };
  const className = (inst, cid) => {
    const m = Cloud.member(inst);
    if (!cid) return "Bütün dershane";
    const d = SC.data[inst];
    const c = d && d.classes.find((x) => x.id === cid);
    return c ? c.name : m && m.cls && m.cls.id === cid ? m.cls.name : "Sınıf";
  };
  const row = (r) => '<li><a class="room-row'.concat(Date.now() - new Date(r.last_active).getTime() < 18e4 ? " live" : "", '" href="#/oda/').concat(r.id, '">\n      <span class="rr-dot" aria-hidden="true"></span>\n      <span class="cl-b"><strong>').concat(esc(r.name), "</strong><span>").concat(r.kind === "class" ? esc(instName(r.institution_id)) + " · " + esc(className(r.institution_id, r.class_id)) : "Kodla girilen oda" + (r.code ? " · " + esc(r.code) : ""), " · ").concat(ago(r.last_active), "</span></span>").concat(I.next, "</a></li>");
  return '<header class="page-head"><h1>Birlikte çalış</h1><button class="icon-btn" data-act="rooms-reload" aria-label="Yenile">'.concat(I.refresh, '</button></header>\n  <p class="sub">Arkadaşlarınla aynı odada ortak odak sayacıyla çalış. Kamera ve mikrofon sen açana kadar kapalı kalır.</p>\n  ').concat(sosVar() && !sosVar("oda") ? '<p class="err">'.concat(esc(SOS.kapali.oda || "Odalar şu an bakımda, kısa bir süre sonra yeniden dene."), "</p>") : '<div class="row"><button class="btn primary" data-act="room-new">Oda aç</button><button class="btn" data-act="room-code">Kodla katıl</button><a class="btn" href="#/odak">Tek başına</a></div>', "\n  ").concat(sosVar("eslesme") && !isTeacher() ? '<a class="c-promo" href="#/esles"><span class="c-ic es-i" aria-hidden="true">'.concat(SI_ARK, "</span><span><strong>Çalışma arkadaşı bul</strong><span>Şu an çalışmak isteyen biriyle eşleş, ortak sayaçla birlikte çalışın.</span></span>").concat(I.next, "</a>") : "", '\n  <a class="c-promo" href="#/satranc"><span class="c-ic">♞&#xFE0E;</span><span><strong>Satranç</strong><span>Arkadaşınla online oyna, ').concat(mAd("e"), " karşı oynayarak öğren.</span></span>").concat(I.next, "</a>\n  ").concat(RL.err ? '<p class="err">'.concat(esc(RL.err), "</p>") : "", "\n  ").concat(!RL.list && !RL.err ? '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Odalar yükleniyor…</span></div>' : "", "\n  ").concat(RL.list ? '\n  <section class="block"><div class="block-head"><h2>Dershane odaları</h2></div>\n    '.concat(sch.length ? '<ul class="rooms">'.concat(sch.map(row).join(""), "</ul>") : '<p class="hint">'.concat(Cloud.school.length ? "Şu an açık dershane odası yok. İlk odayı sen aç." : "Bir dershaneye katılınca sınıfının odalarını burada görürsün.", "</p>").concat(Cloud.school.length ? "" : '<div class="row"><a class="link" href="#/dershane">Dershaneye katıl</a></div>'), '\n  </section>\n  <section class="block"><div class="block-head"><h2>Arkadaş odaların</h2></div>\n    ').concat(priv.length ? '<ul class="rooms">'.concat(priv.map(row).join(""), "</ul>") : '<p class="hint">Bir oda açıp kodunu arkadaşlarına gönder ya da onların kodunu yaz.</p>', "\n  </section>") : "", '\n  <p class="hint safety">Odada adresini, telefonunu ya da okulunu paylaşma. Rahatsız olursan kişiyi şikâyet et ya da odadan çık.</p>');
}
const rtSay = (v, a, b, y) => {
  v = v == null || v === "" ? NaN : Number(v);
  return isFinite(v) ? Math.max(a, Math.min(b, v)) : y;
};
const rtTemiz = (t) => t && /^(focus|brk)$/.test(t.mode) ? { mode: t.mode, len: rtSay(t.len, 1, 600, 25), brk: rtSay(t.brk, 1, 600, 5), running: !!t.running, endsAt: rtSay(t.endsAt, 0, 9e15, 0), left: t.left == null ? null : rtSay(t.left, 0, 36e3, 0), by: String(t.by || "").slice(0, 40) } : {};
const Room = {
  id: null,
  room: null,
  ch: null,
  peers: {},
  local: null,
  mic: false,
  cam: false,
  front: true,
  present: {},
  msgs: [],
  tab: "grid",
  tick: null,
  wake: null,
  unread: 0,
  ice: null,
  muted: /* @__PURE__ */ new Set(),
  counted: 0,
  mod: false,
  dk: ortakDk(),
  sid: "",
  gir: 0,
  el: 0,
  ilk: false,
  gid: {},
  yaz: {},
  kop: false,
  enter(id) {
    return __async(this, null, function* () {
      if (this.id === id) return;
      if (this.id) yield this.leave(true);
      this.id = id;
      this.room = null;
      this.msgs = [];
      this.present = {};
      this.peers = {};
      this.unread = 0;
      this.tab = "grid";
      this.counted = 0;
      this.sid = newId().slice(0, 8);
      this.gir = Date.now();
      this.el = 0;
      this.ilk = false;
      this.gid = {};
      this.yaz = {};
      this.kop = false;
      this.dk = ortakDk();
      const sb = Cloud.sb;
      try {
        const t0 = Date.now();
        yield Cloud.rpc("enter_room", { p_room: id });
        const t1 = Date.now();
        const [r, m] = yield this.getir(id);
        if (r.error) throw r.error;
        if (this.id !== id) return;
        this.room = r.data;
        r.data.timer = rtTemiz(r.data.timer);
        this.msgs = (m.data || []).reverse();
        if (r.data.last_active) saatAyar(r.data.last_active, t0, t1);
        this.mod = this.room.created_by === Cloud.uid || this.room.kind === "class" && Cloud.isStaff(this.room.institution_id);
        if (this.room.kind === "class" && !SC.data[this.room.institution_id]) scLoad(this.room.institution_id);
      } catch (e) {
        this.id = null;
        toast(e.message && /erişim/.test(e.message) ? "Bu odaya erişimin yok." : "Odaya girilemedi.");
        go("#/odalar");
        return;
      }
      this.ice = (window.DO_CONFIG || {}).iceServers || [];
      sb.functions.invoke("turn").then((r) => {
        if (r && r.data && Array.isArray(r.data.iceServers) && r.data.iceServers.length) this.ice = this.ice.concat(r.data.iceServers);
      }).catch(() => {
      });
      try {
        yield sb.realtime.setAuth();
      } catch (e) {
      }
      const ch = this.ch = sb.channel("room:" + id, { config: { private: true, presence: { key: Cloud.uid }, broadcast: { self: false } } });
      ch.on("presence", { event: "sync" }, () => this.onSync()).on("broadcast", { event: "sig" }, ({ payload }) => this.onSignal(payload)).on("broadcast", { event: "timer" }, ({ payload }) => {
        if (!this.room) return;
        this.room.timer = rtTemiz(payload);
        this.paintTimer();
      }).on("broadcast", { event: "kick" }, ({ payload }) => {
        if (payload && payload.uid === Cloud.uid) this.kontrol();
      }).on("broadcast", { event: "closed" }, () => this.tazele()).on("broadcast", { event: "oda" }, () => this.tazele()).on("broadcast", { event: "ct" }, ({ payload }) => thGeldi(payload)).on("broadcast", { event: "dn" }, ({ payload }) => doGeldi(payload)).on("broadcast", { event: "tepki" }, ({ payload }) => {
        if (payload && RM_TEPKI[payload.i]) this.tepki(payload.u, payload.i);
      }).on("broadcast", { event: "yazi" }, ({ payload }) => this.yaziyor(payload && payload.u)).on("broadcast", { event: "elindir" }, ({ payload }) => {
        if (payload && payload.uid === Cloud.uid && this.el) {
          this.el = 0;
          this.track();
          this.paintTile(Cloud.uid);
          this.paintCtl();
        }
      }).on("broadcast", { event: "davet" }, ({ payload }) => this.davet(payload)).on("broadcast", { event: "sinav" }, ({ payload }) => this.davet(Object.assign({}, payload, { k: "sinav" }))).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: "room_id=eq." + id }, (p) => this.onMessage(p.new)).on("postgres_changes", { event: "DELETE", schema: "public", table: "messages", filter: "room_id=eq." + id }, (p) => {
        this.msgs = this.msgs.filter((x) => x.id !== p.old.id);
        this.paintChat();
      }).subscribe((st) => {
        if (this.ch !== ch) return;
        if (st === "SUBSCRIBED") {
          this.track();
          if (this.kop) {
            this.kop = false;
            this.tazele();
            thYukle(true);
          }
          setTimeout(() => {
            if (this.ch === ch) {
              DO.sor = Date.now();
              doGonder({ o: "ne" });
            }
          }, 1200);
        }
        if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") this.kop = true;
        this.durum();
      });
      this.tick = setInterval(() => this.paintTimer(), 500);
      this.lockScreen();
      if (route.page === "oda" && route.arg === id) render();
    });
  },
  leave(silent) {
    return __async(this, null, function* () {
      const ch = this.ch;
      this.ch = null;
      this.dk(0);
      clearInterval(this.tick);
      this.tick = null;
      Object.values(this.gid).forEach(clearTimeout);
      this.gid = {};
      thSifirla();
      Object.keys(this.peers).forEach((u) => this.dropPeer(u));
      if (this.local) {
        this.local.getTracks().forEach((t) => t.stop());
        this.local = null;
      }
      this.mic = false;
      this.cam = false;
      Object.values(this.levels).forEach((L) => {
        try {
          L.src.disconnect();
        } catch (e) {
        }
      });
      this.levels = {};
      clearInterval(this.levelT);
      this.levelT = null;
      if (ch) {
        try {
          yield ch.untrack();
        } catch (e) {
        }
        try {
          yield Cloud.sb.removeChannel(ch);
        } catch (e) {
        }
      }
      if (this.wake) {
        try {
          this.wake.release();
        } catch (e) {
        }
        this.wake = null;
      }
      this.id = null;
      this.room = null;
      doSifirla();
      this.syncAudio();
      roomMiniPaint();
      if (!silent) RL.list = null;
    });
  },
  getir(id) {
    const sb = Cloud.sb;
    return Promise.all([sb.from("rooms").select("*").eq("id", id).maybeSingle(), sb.from("messages").select("id, user_id, body, created_at, p:profiles(name)").eq("room_id", id).order("created_at", { ascending: false }).limit(60)]);
  },
  /* bağlantı kopup gelince ya da oda değişince sunucudaki son hâli alır */
  tazele() {
    return __async(this, null, function* () {
      const id = this.id;
      if (!id || !this.room) return;
      let r, m;
      try {
        [r, m] = yield this.getir(id);
      } catch (e) {
        return;
      }
      if (this.id !== id || !this.room || r.error) return;
      if (!r.data || r.data.closed) {
        this.leave();
        toast("Oda kapatıldı.");
        if (route.page === "oda") go("#/odalar");
        return;
      }
      this.room = r.data;
      r.data.timer = rtTemiz(r.data.timer);
      if (!m.error) this.msgs = (m.data || []).reverse().concat(this.msgs.filter((x) => x.not)).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      const h = $(".rt-b h1");
      if (h) h.textContent = r.data.name;
      this.paintTimer();
      this.paintChat();
      roomMiniPaint();
    });
  },
  /* "çıkarıldın" haberi odadaki herkesten gelebilir; sunucuya sorup doğrulanır */
  kontrol() {
    return __async(this, null, function* () {
      const id = this.id;
      try {
        yield Cloud.rpc("enter_room", { p_room: id });
      } catch (e) {
        if (this.id === id && /eriş/.test(e.message || "")) {
          this.leave();
          toast("Odadan çıkarıldın.");
          if (route.page === "oda") go("#/odalar");
        }
      }
    });
  },
  durum() {
    const s = $("#rm-status");
    if (s) s.textContent = this.kop ? " Bağlantı koptu, yeniden deneniyor…" : "";
  },
  /* sohbete düşen küçük notlar (katıldı, ayrıldı, davet); yalnız bu cihazda görünür */
  not(t, h, d) {
    this.msgs.push({ id: "n" + newId().slice(0, 8), not: t, h, d, created_at: (/* @__PURE__ */ new Date()).toISOString() });
    if (this.msgs.length > 200) this.msgs.shift();
    this.paintChat();
  },
  /* oda kurucusu ya da dershanenin hocası mı */
  modMu(u) {
    const r = this.room;
    if (!r) return false;
    if (r.created_by === u) return true;
    if (r.kind !== "class") return false;
    const D = SC.data[r.institution_id];
    return D ? D.members.some((m) => m.user_id === u && m.role !== "student") : (this.present[u] || {}).kind === "teacher";
  },
  davet(p) {
    if (!p || !this.id) return;
    const ad = firstName(p.name) || "Biri", K = { satranc: ["satranç oynamak istiyor", "#/satranc/katil/"], duello: ["bilgi düellosuna çağırıyor", "#/yaris/katil/"], sinav: ["mini sınav açtı" + (p.title ? ": " + String(p.title).slice(0, 80) : ""), "#/sinav/"] }[p.k], ref = String(p.k === "sinav" ? p.id : p.ref);
    if (!K || !(p.k === "sinav" ? /^[0-9a-f-]{36}$/ : /^[A-Z0-9]{4,10}$/).test(ref)) return;
    const t = "".concat(ad, " ").concat(K[0], "."), h = K[1] + ref;
    this.not(t, h, p.k === "sinav" ? "Gir" : "Katıl");
    toast(t, { label: p.k === "sinav" ? "Gir" : "Katıl", fn: () => go(h) });
    beep();
  },
  tepki(u, i) {
    const k = $("#rm-tp"), info = u === Cloud.uid ? this.me() : this.present[u];
    if (!k || !info || k.childElementCount > 12) return;
    const el = document.createElement("span");
    el.className = "rm-t";
    el.style.left = 6 + Math.random() * 60 + "%";
    el.innerHTML = "<b>".concat(RM_TEPKI[i], "</b><span>").concat(esc(u === Cloud.uid ? "Sen" : firstName(info.name)), "</span>");
    k.appendChild(el);
    setTimeout(() => el.remove(), 2900);
  },
  yaziyor(u) {
    if (!u || !this.present[u]) return;
    clearTimeout(this.yaz[u]);
    this.yaz[u] = setTimeout(() => {
      delete this.yaz[u];
      this.yazCiz();
    }, 3600);
    this.yazCiz();
  },
  yazCiz() {
    const e = $("#rc-yaz"), l = Object.keys(this.yaz).map((u) => firstName((this.present[u] || {}).name)).filter(Boolean);
    if (e) e.textContent = l.length ? (l.length > 2 ? l.length + " kişi" : l.join(" ve ")) + " yazıyor…" : "";
  },
  /* --- sesler sayfadan bağımsız çalar: odadan başka sayfaya geçince konuşma kesilmez --- */
  syncAudio() {
    const box = document.getElementById("room-audio");
    if (!box) return;
    const want = this.id ? Object.keys(this.peers) : [];
    $$("audio", box).forEach((a) => {
      if (!want.includes(a.dataset.u)) {
        a.srcObject = null;
        a.remove();
      }
    });
    want.forEach((u) => {
      const P = this.peers[u], tracks = P.stream.getAudioTracks();
      let a = box.querySelector('audio[data-u="' + u + '"]');
      if (!tracks.length) {
        if (a) {
          a.srcObject = null;
          a.remove();
        }
        return;
      }
      if (!a) {
        a = document.createElement("audio");
        a.dataset.u = u;
        a.autoplay = true;
        a.setAttribute("playsinline", "");
        box.appendChild(a);
      }
      const tid = tracks.map((t) => t.id).join(",");
      if (a.dataset.tid !== tid) {
        a.srcObject = new MediaStream(tracks);
        a.dataset.tid = tid;
      }
      a.muted = this.muted.has(u);
      if (a.paused) a.play().catch(() => {
      });
    });
  },
  me() {
    const t = this.room && this.room.timer || {};
    return { uid: Cloud.uid, name: DB.d.profile.name || "Ben", grade: DB.d.profile.grade || "", kind: DB.d.profile.kind || "", branch: DB.d.profile.branch || "", mic: this.mic, cam: this.cam, st: t.running ? t.mode : "idle", doing: roomDoing(), music: roomMusic(), at: Date.now(), gir: this.gir, sid: this.sid, el: this.el, look: gorBen(), dk: DB.d.profile.rankHidden ? 0 : Math.round((DB.d.stats.days[dayKey()] || {}).focus || 0) };
  },
  imza: (m) => JSON.stringify([m.name, m.doing, m.music, m.mic, m.cam, m.st, m.el, m.dk, gorImza(m.look)]),
  track() {
    if (this.ch) {
      const m = this.me();
      this.lastSig = this.imza(m);
      this.ch.track(m).catch(() => {
      });
    }
  },
  retrack() {
    if (!this.ch) return;
    const m = this.me();
    if (this.imza(m) !== this.lastSig) {
      this.track();
      this.paintTile(Cloud.uid);
    }
  },
  /* --- konuşanı bulma: ses seviyesi eşiği aşınca kutunun çevresi yeşil yanar --- */
  levels: {},
  watchLevel(uid, stream) {
    const L = this.levels[uid];
    const tr = stream && stream.getAudioTracks().find((t) => t.readyState === "live");
    if (!tr) {
      if (L) {
        try {
          L.src.disconnect();
        } catch (e) {
        }
        delete this.levels[uid];
      }
      return;
    }
    if (L && L.track === tr) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {
      });
      if (L) {
        try {
          L.src.disconnect();
        } catch (e) {
        }
      }
      const src = audioCtx.createMediaStreamSource(new MediaStream([tr])), an = audioCtx.createAnalyser();
      an.fftSize = 512;
      an.smoothingTimeConstant = 0.4;
      src.connect(an);
      this.levels[uid] = { src, an, track: tr, buf: new Float32Array(an.fftSize), until: 0 };
    } catch (e) {
    }
    if (!this.levelT) this.levelT = setInterval(() => this.checkLevels(), 120);
  },
  checkLevels() {
    const g = $("#rg");
    if (!g || !this.id) {
      clearInterval(this.levelT);
      this.levelT = null;
      return;
    }
    const now = Date.now();
    Object.entries(this.levels).forEach(([uid, L]) => {
      L.an.getFloatTimeDomainData(L.buf);
      let sum = 0;
      for (let i = 0; i < L.buf.length; i++) sum += L.buf[i] * L.buf[i];
      const rms = Math.sqrt(sum / L.buf.length);
      const self = uid === Cloud.uid, live = self ? this.mic : this.present[uid] && this.present[uid].mic && !this.muted.has(uid);
      if (live && rms > 0.025) L.until = now + 350;
      const el = g.querySelector('.tile[data-u="' + uid + '"]');
      if (el) el.classList.toggle("speaking", L.until > now);
    });
  },
  onSync() {
    const st = this.ch ? this.ch.presenceState() : {};
    const now = {};
    Object.keys(st).forEach((k) => {
      const a = st[k];
      if (a && a.length) now[k] = a.reduce((x, y) => (Number(y.gir) || 0) >= (Number(x.gir) || 0) ? y : x);
    });
    Object.keys(this.peers).forEach((u) => {
      if (!now[u] || now[u].sid && this.peers[u].sid && now[u].sid !== this.peers[u].sid) this.dropPeer(u);
    });
    const once = this.present;
    this.present = now;
    if (this.ilk) {
      Object.keys(now).forEach((u) => {
        if (u === Cloud.uid) return;
        const ad = now[u].name || "Biri";
        if (!once[u]) {
          if (this.gid[u]) {
            clearTimeout(this.gid[u]);
            delete this.gid[u];
          } else this.not(ad + " katıldı");
        }
        if (now[u].el && !(once[u] && once[u].el)) this.not(ad + " el kaldırdı ✋");
      });
      Object.keys(once).forEach((u) => {
        if (u !== Cloud.uid && !now[u] && !this.gid[u]) this.gid[u] = setTimeout(() => {
          delete this.gid[u];
          this.not((once[u].name || "Biri") + " ayrıldı");
        }, 9e3);
      });
    }
    this.ilk = true;
    TH.l = TH.l.filter((s) => !s.canli || now[s.u]);
    if (this.local) this.others().slice(0, this.cap()).forEach((u) => this.peer(u));
    this.paintGrid();
    this.syncAudio();
    roomMiniPaint();
  },
  others() {
    return Object.keys(this.present).filter((u) => u !== Cloud.uid).sort();
  },
  cap() {
    return (window.DO_CONFIG || {}).maxVideoPeers || 8;
  },
  /* --- WebRTC: her kişiyle ayrı bağlantı, "kibar/kaba" çakışma çözümüyle --- */
  peer(uid) {
    let P = this.peers[uid];
    if (P) return P;
    const pc = new RTCPeerConnection({ iceServers: this.ice });
    P = this.peers[uid] = { pc, polite: Cloud.uid < uid, making: false, ignore: false, stream: new MediaStream(), pid: newId().slice(0, 8), rpid: "", sid: (this.present[uid] || {}).sid || "" };
    pc.onicecandidate = (e) => {
      if (e.candidate) this.send(uid, { cand: e.candidate.toJSON(), pid: P.pid });
    };
    pc.onnegotiationneeded = () => __async(this, null, function* () {
      try {
        P.making = true;
        yield pc.setLocalDescription();
        this.send(uid, { desc: { type: pc.localDescription.type, sdp: pc.localDescription.sdp }, pid: P.pid });
      } catch (e) {
      } finally {
        P.making = false;
      }
    });
    pc.ontrack = (e) => {
      const tr = e.track;
      P.stream.getTracks().filter((x) => x.kind === tr.kind).forEach((x) => P.stream.removeTrack(x));
      P.stream.addTrack(tr);
      tr.onunmute = () => this.paintTile(uid);
      tr.onmute = () => this.paintTile(uid);
      tr.onended = () => {
        P.stream.removeTrack(tr);
        this.paintTile(uid);
      };
      this.paintTile(uid, true);
      this.syncAudio();
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "failed") {
        try {
          pc.restartIce();
        } catch (e) {
        }
      }
      this.paintTile(uid);
    };
    if (this.local) this.local.getTracks().forEach((t) => pc.addTrack(t, this.local));
    return P;
  },
  dropPeer(uid) {
    const P = this.peers[uid];
    if (!P) return;
    try {
      P.pc.close();
    } catch (e) {
    }
    delete this.peers[uid];
    this.syncAudio();
  },
  send(to, data) {
    if (this.ch) this.ch.send({ type: "broadcast", event: "sig", payload: Object.assign({ from: Cloud.uid, to }, data) });
  },
  onSignal(s) {
    return __async(this, null, function* () {
      if (!s || s.to !== Cloud.uid || !s.from || s.from === Cloud.uid) return;
      let P = this.peer(s.from);
      if (s.pid && P.rpid && s.pid !== P.rpid) {
        if (!s.desc) return;
        this.dropPeer(s.from);
        P = this.peer(s.from);
        if (s.desc.type !== "offer") return;
      }
      if (s.pid && s.desc) P.rpid = s.pid;
      const pc = P.pc;
      try {
        if (s.desc) {
          const collision = s.desc.type === "offer" && (P.making || pc.signalingState !== "stable");
          P.ignore = !P.polite && collision;
          if (P.ignore) return;
          yield pc.setRemoteDescription(s.desc);
          if (s.desc.type === "offer") {
            yield pc.setLocalDescription();
            this.send(s.from, { desc: { type: pc.localDescription.type, sdp: pc.localDescription.sdp }, pid: P.pid });
          }
        } else if (s.cand) {
          try {
            yield pc.addIceCandidate(s.cand);
          } catch (e) {
            if (!P.ignore) throw e;
          }
        }
      } catch (e) {
        console.warn("rtc", e);
      }
    });
  },
  setMedia(kind, on) {
    return __async(this, null, function* () {
      if (on) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          toast("Bu tarayıcı kamera ve mikrofonu desteklemiyor.");
          return;
        }
        if (this.others().length >= this.cap() && kind === "cam") {
          toast("Odada " + this.cap() + " kişiden fazla var; görüntü yerine ses ve sohbet kullan.");
          return;
        }
        try {
          const s = yield navigator.mediaDevices.getUserMedia(kind === "mic" ? { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } } : { video: { facingMode: this.front ? "user" : "environment", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 20, max: 24 } } });
          const track = s.getTracks()[0];
          if (!this.local) this.local = new MediaStream();
          this.local.getTracks().filter((t) => t.kind === track.kind).forEach((t) => {
            t.stop();
            this.local.removeTrack(t);
          });
          this.local.addTrack(track);
          this.others().slice(0, this.cap()).forEach((u) => {
            const P = this.peer(u);
            const snd = P.pc.getSenders().find((x) => x.track && x.track.kind === track.kind) || P.pc.getSenders().find((x) => !x.track && x.__kind === track.kind);
            if (snd) snd.replaceTrack(track);
            else {
              const x = P.pc.addTrack(track, this.local);
              x.__kind = track.kind;
            }
          });
        } catch (e) {
          const what = kind === "mic" ? "Mikrofon" : "Kamera", n = e && e.name;
          toast(n === "NotAllowedError" || n === "SecurityError" ? what + " izni verilmedi. Adres çubuğundaki kilit simgesine dokunup " + what.toLocaleLowerCase("tr") + " iznini aç, sonra tekrar dene." : n === "NotFoundError" || n === "OverconstrainedError" ? "Bu cihazda " + what.toLocaleLowerCase("tr") + " bulunamadı." : n === "NotReadableError" || n === "AbortError" ? what + " başka bir uygulamada açık olabilir. O uygulamayı kapatıp tekrar dene." : what + " açılamadı.");
          return;
        }
      } else if (this.local) {
        const k = kind === "mic" ? "audio" : "video";
        this.local.getTracks().filter((t) => t.kind === k).forEach((t) => {
          t.stop();
          this.local.removeTrack(t);
        });
        Object.values(this.peers).forEach((P) => P.pc.getSenders().forEach((x) => {
          if (x.track && x.track.kind === k) {
            x.__kind = k;
            x.replaceTrack(null);
          }
        }));
      }
      this[kind] = on;
      this.track();
      this.paintGrid();
      this.paintCtl();
    });
  },
  /* --- ortak sayaç --- */
  timerLeft() {
    const t = this.room.timer || {};
    if (!t.mode) return DB.d.focus.focus * 60;
    return t.running ? Math.max(0, (t.endsAt - sunAt()) / 1e3) : t.left != null ? t.left : t.len * 60;
  },
  setTimer(t) {
    t.by = DB.d.profile.name || "";
    this.room.timer = t;
    if (this.ch) this.ch.send({ type: "broadcast", event: "timer", payload: t });
    Cloud.rpc("set_room_timer", { p_room: this.id, p_timer: t }).catch(() => {
    });
    this.track();
    this.paintTimer();
  },
  timerGo() {
    const t = Object.assign({ mode: "focus", len: DB.d.focus.focus, brk: DB.d.focus.brk }, this.room.timer || {});
    if (t.running) {
      t.left = Math.round(this.timerLeft());
      t.running = false;
      t.endsAt = 0;
    } else {
      const left = t.left != null ? t.left : t.len * 60;
      t.running = true;
      t.endsAt = sunAt() + left * 1e3;
      t.left = null;
    }
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) {
    }
    this.setTimer(t);
  },
  timerSet(len, brk) {
    this.setTimer({ mode: "focus", len, brk, running: false, endsAt: 0, left: len * 60 });
  },
  timerReset() {
    const t = this.room.timer || {};
    this.setTimer({ mode: t.mode || "focus", len: t.len || DB.d.focus.focus, brk: t.brk || DB.d.focus.brk, running: false, endsAt: 0, left: (t.mode === "brk" ? t.brk || 5 : t.len || 25) * 60 });
  },
  timerEnd() {
    const t = this.room.timer, n = sunAt();
    if (!t || !t.running || t.endsAt > n || this.counted === t.endsAt) return;
    this.counted = t.endsAt;
    const odak = t.mode === "focus", yazildi = this.dk(0), gec = n - t.endsAt > 9e4, mola = t.endsAt + (t.brk || 5) * 6e4;
    const next = odak && mola > n ? { mode: "brk", len: t.len, brk: t.brk, running: true, endsAt: mola, left: null } : { mode: "focus", len: t.len, brk: t.brk, running: false, endsAt: 0, left: t.len * 60 };
    if (yazildi) toast("Ortak tur bitti: ".concat(fmtMin(yazildi), " serine eklendi.").concat(next.mode === "brk" ? " Mola!" : ""));
    else if (!gec) toast(odak ? "Ortak tur bitti. Mola!" : "Mola bitti. Hazırsan devam.");
    if (!gec) beep();
    const leader = Object.keys(this.present).sort()[0] === Cloud.uid;
    if (leader) this.setTimer(next);
    else {
      this.room.timer = next;
      this.track();
    }
  },
  /* --- sohbet --- */
  onMessage(m) {
    if (!m || this.msgs.some((x) => x.id === m.id)) return;
    if (this.yaz[m.user_id]) {
      clearTimeout(this.yaz[m.user_id]);
      delete this.yaz[m.user_id];
      this.yazCiz();
    }
    const who = this.present[m.user_id];
    m.p = { name: who ? who.name : (this.msgs.find((x) => x.user_id === m.user_id) || { p: { name: "" } }).p.name || "Biri" };
    this.msgs.push(m);
    if (this.msgs.length > 200) this.msgs.shift();
    if (this.tab !== "chat" && m.user_id !== Cloud.uid && (!this.wide() || this.buyuk())) this.unread++;
    this.paintChat();
    this.paintCtl();
  },
  sendMsg(body) {
    return __async(this, null, function* () {
      body = body.trim().slice(0, 500);
      if (!body) return;
      const { data, error } = yield Cloud.sb.from("messages").insert({ room_id: this.id, user_id: Cloud.uid, body }).select("id, user_id, body, created_at").single();
      if (error) {
        toast(/hızlı/.test(error.message) ? error.message : "Mesaj gönderilemedi.");
        return false;
      }
      this.onMessage(data);
      return true;
    });
  },
  wide() {
    return matchMedia("(min-width: 900px)").matches;
  },
  lockScreen() {
    return __async(this, null, function* () {
      try {
        if ("wakeLock" in navigator && !this.wake) {
          this.wake = yield navigator.wakeLock.request("screen");
          this.wake.addEventListener("release", () => {
            this.wake = null;
          });
        }
      } catch (e) {
      }
    });
  },
  /* --- çizim --- */
  paintGrid() {
    const g = $("#rg");
    if (!g) return;
    const ids = [Cloud.uid].concat(this.others());
    $$(".tile", g).forEach((el2) => {
      if (!ids.includes(el2.dataset.u)) el2.remove();
    });
    ids.forEach((u) => this.paintTile(u));
    g.dataset.n = Math.min(ids.length, 9);
    const c = $("#rm-count"), el = ids.filter((u) => u === Cloud.uid ? this.el : this.present[u].el).length;
    if (c) c.textContent = ids.length + " kişi" + (el ? ", ".concat(el, " ✋") : "");
  },
  paintTile(u, fresh) {
    const g = $("#rg");
    if (!g) return;
    const self = u === Cloud.uid, info = self ? this.me() : this.present[u];
    if (!info) return;
    let el = g.querySelector('.tile[data-u="' + u + '"]');
    if (!el) {
      el = document.createElement("div");
      el.className = "tile";
      el.dataset.u = u;
      el.innerHTML = "<video playsinline autoplay".concat(self ? " muted" : "", '></video><span class="t-av" aria-hidden="true"></span><span class="t-info"></span><span class="t-name"></span><span class="t-st"></span>').concat(self ? "" : '<button class="t-menu icon-btn ghost sm" data-act="rm-who" data-u="'.concat(u, '" aria-label="Seçenekler">').concat(I.dots, "</button>"));
      if (self) g.prepend(el);
      else g.appendChild(el);
    }
    const v = el.querySelector("video");
    const stream = self ? this.local : this.peers[u] && this.peers[u].stream;
    const hasVideo = !!stream && stream.getVideoTracks().some((t) => t.readyState === "live" && !t.muted) && (self ? this.cam : info.cam);
    if (stream && v.srcObject !== stream) {
      v.srcObject = stream;
    }
    if (stream && (fresh || v.paused)) v.play().catch(() => {
    });
    v.muted = true;
    el.classList.toggle("has-video", hasVideo);
    el.classList.toggle("self", self);
    el.classList.toggle("mirror", self && this.front);
    const ruh = info.el || info.st === "focus" ? "happy" : "ok", im = gorImza(info.look) + ruh + (info.name || "");
    if (el.dataset.im !== im) {
      el.dataset.im = im;
      el.querySelector(".t-av").innerHTML = avKisi(info, "xl", ruh);
    }
    el.classList.toggle("el-kalk", !!info.el);
    el.querySelector(".t-name").innerHTML = esc(info.name || "") + '<span class="t-ek">'.concat(whoTag(info) ? " · " + esc(whoTag(info)) : "").concat(self ? " (sen)" : "", "</span>");
    const mu = info.music, dg = info.doing;
    el.querySelector(".t-info").innerHTML = (info.el ? '<span class="ti el">✋</span>' : "") + (Number(info.dk) > 0 ? '<span class="ti">'.concat(I.timer, "<span>bugün ").concat(fmtMin(Math.round(info.dk)), "</span></span>") : "") + (dg ? '<span class="ti doing">'.concat(I.book, "<span>").concat(esc(dg), "</span></span>") : "") + (mu && mu.t ? '<span class="ti music '.concat(mu.k === "yt" ? "yt" : "sp", '">').concat(mu.k === "yt" ? I.play : I.music, "<span>").concat(esc(mu.t), "</span></span>") : "");
    this.watchLevel(u, stream);
    const P = this.peers[u], conn = !self && P && (info.mic || info.cam) && P.pc.connectionState !== "connected" ? " · bağlanıyor" : "";
    el.querySelector(".t-st").innerHTML = (info.mic ? I.mic : I.micOff) + (this.muted.has(u) ? "<span>sessizde</span>" : "") + (conn ? "<span>".concat(conn.slice(3), "</span>") : "");
  },
  paintTimer() {
    if (!this.room) return;
    this.timerEnd();
    const t = this.room.timer || {}, left = this.timerLeft();
    this.dk(t.running && t.mode === "focus" ? t.endsAt : 0, { s: sureFor().s, k: sureFor().k, t: "r" });
    const el = $("#rt-time");
    if (el) el.textContent = pmFmt(left);
    const md = $("#rt-mode");
    if (md) md.textContent = !t.mode ? "Ortak sayaç hazır" : (t.mode === "focus" ? "Odak" : "Mola") + (t.running ? "" : ", duraklatıldı") + (t.by ? " · " + t.by : "");
    const b = $("#rt-go");
    if (b) b.textContent = t.running ? "Duraklat" : "Başlat";
    const w = $("#rt");
    if (w) {
      w.classList.toggle("run", !!t.running);
      w.classList.toggle("brk", t.mode === "brk");
    }
    const total = ((t.mode === "brk" ? t.brk : t.len) || DB.d.focus.focus) * 60;
    const bar = $("#rt-bar");
    if (bar) bar.style.width = Math.max(0, Math.min(100, 100 - left / total * 100)) + "%";
  },
  paintChat() {
    const box = $("#rc-log");
    if (!box) return;
    const son = this.msgs[this.msgs.length - 1], near = !box.childElementCount || !box.clientHeight || box.scrollHeight - box.scrollTop - box.clientHeight < 90 || !!(son && son.user_id === Cloud.uid && son.id !== this.sonId);
    this.sonId = son && son.id;
    box.innerHTML = this.msgs.length ? this.msgs.map((m) => {
      if (m.not) return '<p class="m-not">'.concat(esc(m.not)).concat(m.h ? ' <a class="link sm" href="'.concat(esc(m.h), '">').concat(esc(m.d || "Aç"), "</a>") : "", "</p>");
      const mine = m.user_id === Cloud.uid;
      const t = new Date(m.created_at);
      return '<div class="msg'.concat(mine ? " mine" : "", '"><p class="m-who">').concat(esc(mine ? "Sen" : m.p && m.p.name || "Biri"), "<span>").concat(pad(t.getHours()), ":").concat(pad(t.getMinutes()), "</span>").concat(mine && !this.mod ? "" : '<button class="m-opt" data-act="rm-msg" data-id="'.concat(m.id, '" aria-label="Mesaj seçenekleri">').concat(I.dots, "</button>"), '</p><p class="m-body">').concat(esc(m.body), "</p></div>");
    }).join("") : '<p class="hint center">Henüz mesaj yok. Selam ver ya da bir soru sor.</p>';
    if (near) box.scrollTop = box.scrollHeight;
  },
  paintCtl() {
    const dg = (id, on, ic, ad, son) => {
      const b = $(id);
      if (!b) return;
      b.classList.toggle("on", on);
      b.innerHTML = "".concat(ic, "<span>").concat(ad, "</span>").concat(son || "");
      b.setAttribute("aria-pressed", on);
    };
    dg("#rc-mic", this.mic, this.mic ? I.mic : I.micOff, '<span class="rm-uz">Mikrofon</span><span class="rm-ks">Ses</span>');
    dg("#rc-cam", this.cam, this.cam ? I.cam : I.camOff, "Kamera");
    dg("#rc-chat", this.tab === "chat", I.chat, "Sohbet", this.unread ? '<b class="badge-n">'.concat(this.unread, "</b>") : "");
    dg("#rc-tahta", this.tab === "tahta", I.pen, "Tahta", TH.yeni && this.tab !== "tahta" ? '<b class="badge-n nokta" aria-label="yeni çizim"></b>' : "");
    const dn = $("#rc-deney");
    if (dn) {
      dn.hidden = !DO.id && this.tab !== "deney";
      dg("#rc-deney", this.tab === "deney", I.flask, "Deney", DO.yeni && this.tab !== "deney" ? '<b class="badge-n nokta" aria-label="yeni deney"></b>' : "");
    }
    dg("#rc-el", !!this.el, '<b class="rc-e" aria-hidden="true">✋</b>', "Tepki");
    const r = $("#room");
    if (r) {
      r.dataset.tab = this.tab;
      r.classList.toggle("gen", this.buyuk());
    }
    if (this.tab === "tahta") thKur();
    else thBirak();
    if (this.tab === "deney") doKur();
    else doBirak();
    roomMiniPaint();
  },
  /* tahta ya da deney büyütüldü mü: üst şerit, kişiler ve (bilgisayarda) sohbet gizlenir */
  buyuk() {
    return !!this.genis && (this.tab === "tahta" || this.tab === "deney");
  },
  sekme(t) {
    this.tab = this.tab === t ? "grid" : t;
    if (this.tab === "chat") this.unread = 0;
    this.paintCtl();
    this.paintChat();
    const b = $("#rc-log");
    if (b && this.tab === "chat") b.scrollTop = b.scrollHeight;
  }
};
const I_DAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
const rmGenB = () => '<button class="icon-btn rm-gen" data-act="rm-genis" aria-pressed="'.concat(!!Room.genis, '" aria-label="Büyüt" title="').concat(Room.genis ? "Küçült" : "Büyüt", '">').concat(Room.genis ? I_DAR : I_TAM, "</button>");
const RM_TEPKI = ["👏", "🔥", "💪", "❤️", "😂", "🎉"];
function roomView() {
  const id = route.arg;
  if (Room.id !== id) {
    Room.enter(id);
    return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Odaya giriliyor…</span></div>';
  }
  if (!Room.room) return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Odaya giriliyor…</span></div>';
  const r = Room.room;
  return '<div id="room" class="room" data-tab="'.concat(Room.tab, '">\n    <header class="room-top">\n      <button class="icon-btn" data-act="rm-away" aria-label="Geri dön (odada kalırsın)" title="Geri dön; odadan çıkmazsın, sesler devam eder">').concat(I.back, '</button>\n      <div class="rt-b"><h1>').concat(esc(r.name), '</h1><p class="hint"><span id="rm-count">1 kişi</span> · <button class="code-chip doing" data-act="rm-doing">').concat(esc(roomDoing() || "Ne çalışıyorsun?"), "</button>").concat(r.code ? '<span class="rt-kod"> · kod </span><button class="code-chip" data-act="rm-share">'.concat(esc(r.code), "</button>") : "", '<span id="rm-status" role="status"></span></p></div>\n      <button class="btn sm rm-bir" data-act="rm-bir">').concat(I.spark, '<span>Birlikte yap</span></button>\n      <button class="icon-btn" data-act="rm-menu" aria-label="Oda seçenekleri">').concat(I.dots, '</button>\n    </header>\n    <section class="rt" id="rt">\n      <div class="rt-l"><p class="rt-time" id="rt-time" role="timer">--:--</p><p class="rt-mode" id="rt-mode"></p></div>\n      <div class="rt-c"><button class="btn primary" data-act="rt-go" id="rt-go">Başlat</button><button class="btn sm" data-act="rt-set">Süre</button></div>\n      <div class="rt-track" aria-hidden="true"><span id="rt-bar"></span></div>\n    </section>\n    <div class="room-main">\n      <div class="room-grid" id="rg" data-n="1"></div>\n      <section class="room-tahta" id="rm-tahta" data-pen="tahta" aria-label="Ortak çizim tahtası"></section>\n      <section class="room-tahta room-deney" id="rm-deney" aria-label="Ortak deney"></section>\n      <aside class="room-chat" aria-label="Sohbet">\n        <div class="rc-log" id="rc-log" aria-live="polite"></div><p class="rc-yaz" id="rc-yaz" aria-live="off"></p>\n        <form class="rc-form" id="rc-form"><input id="rc-in" class="input" maxlength="500" placeholder="Mesaj yaz" autocomplete="off" enterkeyhint="send"><button class="btn primary" aria-label="Gönder">').concat(I.send, '</button></form>\n      </aside>\n    </div>\n    <div class="rm-tp" id="rm-tp" aria-hidden="true"></div>\n    <nav class="room-ctl" aria-label="Oda kontrolleri">\n      <div class="rm-tps" id="rm-tps" hidden role="group" aria-label="Tepki gönder">').concat(RM_TEPKI.map((t, i) => '<button data-act="rm-tepki" data-i="'.concat(i, '" aria-label="').concat(t, ' gönder">').concat(t, "</button>")).join(""), '<button class="btn sm" data-act="rm-elkal"></button></div>\n      <button class="rc-b" id="rc-mic" data-act="rc-mic" aria-pressed="false"></button>\n      <button class="rc-b" id="rc-cam" data-act="rc-cam" aria-pressed="false"></button>\n      <button class="rc-b chat-t" id="rc-chat" data-act="rc-chat"></button>\n      <button class="rc-b" id="rc-tahta" data-act="rc-tahta"></button>\n      <button class="rc-b" id="rc-deney" data-act="rc-deney" hidden></button>\n      <button class="rc-b" id="rc-el" data-act="rc-el" aria-haspopup="true"></button>\n      <button class="rc-b leave" data-act="rm-leave">').concat(I.leave, "<span>Çık</span></button>\n    </nav>\n  </div>");
}
roomView.after = () => {
  Room.paintGrid();
  Room.paintTimer();
  Room.paintChat();
  Room.paintCtl();
  Room.durum();
};
function roomNewSheet(instPre) {
  const sch = Cloud.school;
  const box = openSheet("Oda aç", '\n    <label class="f-h" for="rn-n">Odanın adı</label>\n    <input id="rn-n" class="input" maxlength="60" placeholder="Örn. Akşam matematik" autocomplete="off" autofocus>\n    <p class="f-h">Kimler girebilsin?</p>\n    <div class="opts">\n      '.concat(sch.map((m) => '<label class="opt"><input type="radio" name="rn-k" value="'.concat(m.institution_id, '"').concat(instPre === m.institution_id || !instPre && sch[0] === m ? " checked" : "", "><span><strong>").concat(esc(m.inst ? m.inst.name : "Dershane"), "</strong><span>").concat(m.role === "student" ? m.cls ? esc(m.cls.name) + " sınıfındakiler" : "Dershanedekiler" : "Seçtiğin sınıf ya da bütün dershane", "</span></span></label>")).join(""), '\n      <label class="opt"><input type="radio" name="rn-k" value=""').concat(!sch.length ? " checked" : "", '><span><strong>Kodu bilen arkadaşlarım</strong><span>Oda açılınca 6 haneli bir kod verilir; sadece kodu paylaştıkların girer.</span></span></label>\n    </div>\n    <div id="rn-cls"></div>\n    <p class="err" id="rn-e" role="alert"></p>\n    <div class="row"><button class="btn primary" id="rn-go">Odayı aç</button></div>'));
  const paintCls = () => __async(this, null, function* () {
    const k = (box.querySelector('input[name="rn-k"]:checked') || {}).value, el = $("#rn-cls", box);
    if (!k || !Cloud.isStaff(k)) {
      el.innerHTML = "";
      return;
    }
    if (!SC.data[k]) yield scLoad(k);
    const D = SC.data[k];
    if (!D) return;
    el.innerHTML = '<label class="f-h" for="rn-c">Sınıf</label><select id="rn-c"><option value="">Bütün dershane</option>'.concat(D.classes.map((c) => '<option value="'.concat(c.id, '">').concat(esc(c.name), "</option>")).join(""), "</select>");
  });
  box.addEventListener("change", (e) => {
    if (e.target.name === "rn-k") paintCls();
  });
  paintCls();
  $("#rn-go", box).addEventListener("click", () => __async(this, null, function* () {
    const n = $("#rn-n", box).value.trim(), k = (box.querySelector('input[name="rn-k"]:checked') || {}).value || null;
    if (!n) {
      $("#rn-e", box).textContent = "Odaya bir ad ver.";
      return;
    }
    const c = $("#rn-c", box);
    $("#rn-go", box).disabled = true;
    try {
      const r = yield Cloud.rpc("create_room", { p_name: n, p_inst: k, p_class: c && c.value ? c.value : null });
      RL.list = null;
      closeSheet();
      go("#/oda/" + r.id);
      if (r.code) setTimeout(() => toast("Oda kodu: " + r.code + ". Arkadaşlarına gönder."), 600);
    } catch (e) {
      $("#rn-go", box).disabled = false;
      $("#rn-e", box).textContent = e.message;
    }
  }));
}
function reportSheet(uid, msgId) {
  const who = (Room.present[uid] || {}).name || ((Room.msgs.find((m) => m.user_id === uid) || {}).p || {}).name || "Bu kişi";
  const box = openSheet("Şikâyet et", "<p>".concat(esc(who), ' hakkında ne oldu?</p>\n    <div class="opts">').concat(["Hakaret ya da zorbalık", "Uygunsuz görüntü ya da içerik", "Kişisel bilgi istedi", "Sürekli rahatsız ediyor", "Başka bir şey"].map((t, i) => '<label class="opt"><input type="radio" name="rp" value="'.concat(t, '"').concat(i === 0 ? " checked" : "", "><span><strong>").concat(t, "</strong></span></label>")).join(""), '</div>\n    <textarea id="rp-t" rows="2" maxlength="250" placeholder="İstersen kısaca anlat"></textarea>\n    <div class="row"><button class="btn primary" id="rp-go">Gönder</button></div>\n    <p class="hint">Şikâyetin ').concat(Room.room && Room.room.kind === "class" ? "dershanendeki hocalara" : "kayda", " iletilir. Tehlikedeysen ya da biri seni tehdit ediyorsa bir yetişkine ve gerekirse 112'ye haber ver.</p>"));
  $("#rp-go", box).addEventListener("click", () => __async(this, null, function* () {
    const reason = ((box.querySelector('input[name="rp"]:checked') || {}).value || "") + ($("#rp-t", box).value.trim() ? ": " + $("#rp-t", box).value.trim() : "");
    const { error } = yield Cloud.sb.from("reports").insert({ room_id: Room.id, reporter: Cloud.uid, reported: uid, message_id: msgId || null, reason: reason.slice(0, 300) });
    closeSheet();
    toast(error ? "Şikâyet gönderilemedi." : "Şikâyetin alındı. İstersen kişiyi sessize alabilir ya da odadan çıkabilirsin.");
  }));
}
Object.assign(ACT, {
  "rooms-reload": () => {
    RL.list = null;
    roomsLoad(true);
    render();
  },
  "room-new": (el) => roomNewSheet(el.dataset.inst),
  "room-code": () => {
    const box = openSheet("Kodla katıl", '<p class="hint">Arkadaşının gönderdiği 6 haneli oda kodunu yaz.</p>\n      <input id="rj-c" class="input code-in" maxlength="6" placeholder="Örn. FJ8AQQ" autocomplete="off" autocapitalize="characters" autofocus>\n      <p class="err" id="rj-e" role="alert"></p><div class="row"><button class="btn primary" id="rj-go">Katıl</button></div>');
    const run = () => __async(this, null, function* () {
      const code = $("#rj-c", box).value.trim();
      if (code.length < 6) return;
      try {
        const id = yield Cloud.rpc("join_room", { p_code: code });
        closeSheet();
        go("#/oda/" + id);
      } catch (e) {
        $("#rj-e", box).textContent = e.message;
      }
    });
    $("#rj-go", box).addEventListener("click", run);
    $("#rj-c", box).addEventListener("keydown", (e) => {
      if (e.key === "Enter") run();
    });
  },
  "rm-leave": () => {
    Room.leave();
    go("#/odalar");
  },
  "rm-away": () => {
    const h = ui.prevHash;
    go(h && !/#\/oda\//.test(h) && h !== "#/" ? h : "#/odalar");
  },
  "rmini-mic": () => ACT["rc-mic"] && ACT["rc-mic"](),
  "rc-mic": () => Room.setMedia("mic", !Room.mic),
  "rc-cam": () => Room.setMedia("cam", !Room.cam),
  "rc-chat": () => {
    Room.sekme("chat");
    if (Room.tab === "chat" && matchMedia("(hover: hover)").matches) {
      const i = $("#rc-in");
      if (i) i.focus({ preventScroll: true });
    }
  },
  "rc-tahta": () => Room.sekme("tahta"),
  "rm-genis": (el) => {
    const k = el.closest(".room-tahta");
    Room.genis = !Room.genis;
    Room.unread = 0;
    Room.paintCtl();
    $$(".rm-gen").forEach((b2) => {
      b2.outerHTML = rmGenB();
    });
    const b = k && $(".rm-gen", k);
    if (b) b.focus({ preventScroll: true });
  },
  "rc-el": () => {
    const p = $("#rm-tps");
    p.hidden = !p.hidden;
    const b = $('[data-act="rm-elkal"]', p);
    b.textContent = Room.el ? "Elimi indir" : "✋ El kaldır";
    if (!p.hidden) setTimeout(() => document.addEventListener("click", (e) => {
      if (!e.target.closest("#rm-tps, #rc-el")) p.hidden = true;
    }, { once: true }), 0);
  },
  "rm-tepki": (el) => {
    const i = Number(el.dataset.i);
    if (Date.now() - (Room.tepAt || 0) < 400) return;
    Room.tepAt = Date.now();
    Room.tepki(Cloud.uid, i);
    if (Room.ch) Room.ch.send({ type: "broadcast", event: "tepki", payload: { u: Cloud.uid, i } });
  },
  "rm-elkal": () => {
    Room.el = Room.el ? 0 : Date.now();
    Room.track();
    Room.paintGrid();
    Room.paintCtl();
    $("#rm-tps").hidden = true;
  },
  "rm-bir": () => {
    const v21 = sosVar(), box = openSheet("Birlikte yap", '<div class="opts">\n      <button class="opt" data-k="tahta"><span><strong>Ortak tahta</strong><span>Aynı anda çizin, soruyu birlikte çözün</span></span></button>\n      <button class="opt" data-k="deney"><span><strong>Ortak deney</strong><span>Aynı deneyi aynı anda kullanın, tahminlerinizi karşılaştırın</span></span></button>\n      '.concat(sosVar("sinav") ? '<button class="opt" data-k="sinav"><span><strong>Mini sınav</strong><span>Soruları seç, herkes aynı anda çözsün</span></span></button>' : "", '\n      <button class="opt" data-k="duello"><span><strong>Bilgi düellosu</strong><span>İlk katılanla 5 karışık soru</span></span></button>\n      <button class="opt" data-k="satranc"><span><strong>Satranç</strong><span>İlk katılanla oynarsın</span></span></button>\n      ').concat(v21 && sosVar("arkadas") ? '<button class="opt" data-k="cagir"><span><strong>Arkadaş çağır</strong><span>Listenden birine davet gönder</span></span></button>' : "", '</div><p class="hint">Oyuna ya da sınava geçince odadan çıkmazsın, sesler devam eder.</p>'));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]"), k = b && b.dataset.k;
      if (!k) return;
      if (k === "tahta" || k === "deney") {
        closeSheet();
        if (Room.tab !== k) Room.sekme(k);
        return;
      }
      if (k === "sinav") {
        closeSheet();
        go("#/sinav/yeni/o/" + Room.id);
        return;
      }
      if (k === "cagir") return roomCagir();
      isYap(b, () => __async(this, null, function* () {
        let o, h;
        if (k === "satranc") {
          const r = yield Cloud.rpc("chess_new", { p_color: "r" });
          o = Array.isArray(r) ? r[0] : r;
          h = "#/satranc/oyun/" + o.id;
        } else {
          o = qzRow(yield Cloud.rpc("duel_new", { p_cat: "karisik" }));
          QZ.list = null;
          h = "#/yaris/duello/" + o.id;
        }
        if (Room.ch) Room.ch.send({ type: "broadcast", event: "davet", payload: { k, ref: o.code, name: DB.d.profile.name || "" } });
        closeSheet();
        toast("Odadakilere davet gitti.");
        go(h);
      }));
    });
  },
  "rt-go": () => Room.timerGo(),
  "rt-set": () => {
    const t = Room.room.timer || {}, box = openSheet("Ortak sayaç", '<p class="hint">Değişiklik odadaki herkesin sayacını değiştirir.</p>\n      <div class="opts">'.concat([[25, 5], [50, 10], [40, 10], [90, 15]].map(([a, b]) => '<button class="opt" data-a="'.concat(a, '" data-b="').concat(b, '"><span><strong>').concat(a, " dk odak, ").concat(b, " dk mola</strong></span></button>")).join(""), '</div>\n      <p class="f-h">Kendin ayarla</p><form class="rs-f" id="rs-f"><label>Odak <input class="input" id="rs-a" type="number" inputmode="numeric" min="5" max="180" value="').concat(t.len || 25, '"></label><label>Mola <input class="input" id="rs-b" type="number" inputmode="numeric" min="1" max="60" value="').concat(t.brk || 5, '"></label><button class="btn primary">Kur</button></form>\n      <div class="row"><button class="btn" id="rs-reset">Sayacı sıfırla</button></div>'));
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-a]");
      if (b) {
        Room.timerSet(Number(b.dataset.a), Number(b.dataset.b));
        closeSheet();
      }
    });
    $("#rs-f", box).addEventListener("submit", (e) => {
      e.preventDefault();
      const s = (id, a, b) => Math.max(a, Math.min(b, Math.round(Number($(id, box).value)) || a));
      Room.timerSet(s("#rs-a", 5, 180), s("#rs-b", 1, 60));
      closeSheet();
    });
    $("#rs-reset", box).addEventListener("click", () => {
      Room.timerReset();
      closeSheet();
    });
  },
  "rm-share": () => {
    const r = Room.room;
    if (r) qzShare(r.code ? "Ders Özetim'de birlikte çalışalım. Oda kodu: ".concat(r.code, "\n").concat(qzLink("#/katil/" + r.code)) : "“".concat(r.name, "” odasında çalışıyoruz, gel: ").concat(qzLink("#/oda/" + r.id)));
  },
  "rm-menu": () => {
    const r = Room.room;
    if (!r) return;
    const box = openSheet(r.name, '<ul class="menu">\n      <li><button data-k="share"><span>Oda bağlantısını paylaş</span>'.concat(r.code ? '<span class="mv">'.concat(esc(r.code), "</span>") : "", "</button></li>\n      ").concat(sosVar("arkadas") ? '<li><button data-k="cagir"><span>Arkadaş çağır</span></button></li>' : "", "\n      ").concat(Room.mod ? '<li><button data-k="ad"><span>Odanın adını değiştir</span></button></li>' : "", "\n      ").concat(Room.cam ? '<li><button data-k="flip"><span>Kamerayı çevir</span></button></li>' : "", "\n      ").concat(Room.mod ? '<li><button data-k="close" class="danger"><span>Odayı herkes için kapat</span></button></li>' : "", '\n      <li><button data-k="leave"><span>Odadan çık</span></button></li></ul>\n      <p class="hint">Ses ve görüntü kaydedilmez. Sohbet mesajları oda açık kaldıkça odadakilere görünür.</p>'));
    box.addEventListener("click", (e) => __async(this, null, function* () {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      const k = b.dataset.k;
      closeSheet();
      if (k === "share") ACT["rm-share"]();
      if (k === "cagir") roomCagir();
      if (k === "ad") roomAd();
      if (k === "flip") {
        Room.front = !Room.front;
        yield Room.setMedia("cam", true);
      }
      if (k === "leave") ACT["rm-leave"]();
      if (k === "close") {
        const { error } = yield Cloud.sb.from("rooms").update({ closed: true }).eq("id", Room.id);
        if (error) {
          toast("Kapatılamadı.");
          return;
        }
        if (Room.ch) Room.ch.send({ type: "broadcast", event: "closed", payload: {} });
        Room.leave();
        go("#/odalar");
        toast("Oda kapatıldı");
      }
    }));
  },
  "rm-who": (el) => {
    const u = el.dataset.u, p = Room.present[u] || {};
    const box = openSheet(p.name || "Kişi", "".concat(whoTag(p) ? '<p class="hint">'.concat(esc(whoTag(p)), "</p>") : "", '<ul class="menu">\n      <li><button data-k="mute"><span>').concat(Room.muted.has(u) ? "Sesini aç" : "Sessize al", '</span><span class="mv">Sadece senin için</span></button></li>\n      ').concat(sosVar("arkadas") && p.kind === "teacher" === isTeacher() && !frBul(u) ? '<li><button data-k="ekle"><span>Arkadaş ekle</span></button></li>' : "", "\n      ").concat(Room.mod && p.el ? '<li><button data-k="el"><span>Elini indir</span></button></li>' : "", '\n      <li><button data-k="report"><span>Şikâyet et</span></button></li>\n      ').concat(Room.mod ? '<li><button data-k="kick" class="danger"><span>Odadan çıkar</span><span class="mv">Bir daha giremez</span></button></li>' : "", "</ul>"));
    box.addEventListener("click", (e) => __async(this, null, function* () {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      const k = b.dataset.k;
      closeSheet();
      if (k === "mute") {
        Room.muted.has(u) ? Room.muted.delete(u) : Room.muted.add(u);
        Room.paintTile(u);
        Room.syncAudio();
      }
      if (k === "ekle") arEkle(null, u);
      if (k === "el" && Room.ch) Room.ch.send({ type: "broadcast", event: "elindir", payload: { uid: u } });
      if (k === "report") reportSheet(u);
      if (k === "kick") {
        try {
          yield Cloud.rpc("kick_from_room", { p_room: Room.id, p_user: u });
          if (Room.ch) Room.ch.send({ type: "broadcast", event: "kick", payload: { uid: u } });
          Room.dropPeer(u);
          toast((p.name || "Kişi") + " odadan çıkarıldı");
        } catch (err) {
          toast(err.message);
        }
      }
    }));
  },
  "rm-msg": (el) => {
    const id = Number(el.dataset.id), m = Room.msgs.find((x) => x.id === id);
    if (!m) return;
    const mine = m.user_id === Cloud.uid;
    const box = openSheet("Mesaj", '<p class="m-body quote">'.concat(esc(m.body), '</p><ul class="menu">\n      ').concat(!mine ? '<li><button data-k="report"><span>Şikâyet et</span></button></li>' : "", "\n      ").concat(mine || Room.mod ? '<li><button data-k="del" class="danger"><span>Mesajı sil</span></button></li>' : "", "\n      ").concat(!mine && Room.mod ? '<li><button data-k="kick" class="danger"><span>Yazanı odadan çıkar</span></button></li>' : "", "</ul>"));
    box.addEventListener("click", (e) => __async(this, null, function* () {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      const k = b.dataset.k;
      closeSheet();
      if (k === "report") reportSheet(m.user_id, m.id);
      if (k === "del") {
        const { error } = yield Cloud.sb.from("messages").delete().eq("id", id);
        if (!error) {
          Room.msgs = Room.msgs.filter((x) => x.id !== id);
          Room.paintChat();
        }
      }
      if (k === "kick") {
        try {
          yield Cloud.rpc("kick_from_room", { p_room: Room.id, p_user: m.user_id });
          if (Room.ch) Room.ch.send({ type: "broadcast", event: "kick", payload: { uid: m.user_id } });
          toast("Kişi odadan çıkarıldı");
        } catch (err) {
          toast(err.message);
        }
      }
    }));
  }
});
document.addEventListener("submit", (e) => __async(this, null, function* () {
  if (e.target.id !== "rc-form") return;
  e.preventDefault();
  const i = $("#rc-in");
  const v = i.value;
  if (!v.trim()) return;
  i.value = "";
  const ok = yield Room.sendMsg(v);
  if (ok === false) i.value = v;
}));
document.addEventListener("input", (e) => {
  if (e.target.id !== "rc-in" || !Room.ch || !e.target.value || Date.now() - (Room.yazAt || 0) < 2500) return;
  Room.yazAt = Date.now();
  Room.ch.send({ type: "broadcast", event: "yazi", payload: { u: Cloud.uid } });
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && Room.id) Room.lockScreen();
});
window.addEventListener("pagehide", () => {
  if (Room.id) Room.leave(true);
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted && route.page === "oda" && !Room.id) render();
});
function roomCagir() {
  return __async(this, null, function* () {
    const box = openSheet("Arkadaş çağır", bekle("Arkadaşların yükleniyor…"));
    if (!SOS.fr) yield frYukle(true);
    if (!box.isConnected) return;
    const L = SOS.fr ? SOS.fr.list.filter((f) => !Room.present[f.id]) : [], g = document.createElement("div");
    g.innerHTML = L.length ? '<ul class="ar-l">'.concat(L.map((f) => {
      const d = durumYazi(f.durum);
      return '<li class="ar">'.concat(avKisi(f, "sm"), '<span class="ar-b"><strong>').concat(esc(f.name), "</strong>").concat(d ? '<span class="ar-d '.concat(d.s, '">').concat(esc(d.t), "</span>") : "", '</span><button class="btn sm primary" data-u="').concat(f.id, '">Çağır</button></li>');
    }).join(""), "</ul>") : '<p class="hint">'.concat(SOS.fr ? "Çağıracak arkadaşın yok. Oda bağlantısını paylaşabilirsin." : "Arkadaş listesi alınamadı.", '</p><div class="row"><button class="btn" data-act="rm-share">Bağlantıyı paylaş</button></div>');
    const p = box.querySelector(".progress");
    if (p) p.replaceWith(g);
    g.addEventListener("click", (e) => {
      const b = e.target.closest("[data-u]");
      if (b) isYap(b, () => __async(this, null, function* () {
        yield Cloud.rpc("ping_send", { p_to: b.dataset.u, p_kind: "oda", p_ref: Room.id });
        b.textContent = "Gitti";
        setTimeout(() => {
          b.disabled = true;
        }, 0);
      }));
    });
  });
}
function roomAd() {
  const box = openSheet("Odanın adı", '<form class="m-form" id="ra-f"><input id="ra-n" class="input" maxlength="60" value="'.concat(esc(Room.room.name), '" autocomplete="off" autofocus aria-label="Odanın adı"><button class="btn primary">Kaydet</button></form>'));
  $("#ra-f", box).addEventListener("submit", (e) => {
    e.preventDefault();
    const n = $("#ra-n", box).value.trim();
    if (!n) return;
    isYap($(".btn", e.target), () => __async(this, null, function* () {
      const { error } = yield Cloud.sb.from("rooms").update({ name: n }).eq("id", Room.id);
      if (error) throw new Error("Ad değiştirilemedi.");
      if (Room.ch) Room.ch.send({ type: "broadcast", event: "oda", payload: {} });
      closeSheet();
      RL.list = null;
      Room.tazele();
    }));
  });
}
VIEWS.odalar = roomsView;
VIEWS.oda = roomView;
function roomDoing() {
  const p = DB.d.profile;
  if (p.roomDoing && p.roomDoingDay === dayKey()) return p.roomDoing.slice(0, 80);
  const w = DB.week(thisWeek()), t = w && w.tasks.find((x) => x.day === todayIdx() && !x.done);
  return t ? ((t.subject ? t.subject + ": " : "") + (t.topic || t.label || t.text)).slice(0, 80) : "";
}
function roomMusic() {
  if (DB.d.profile.shareMusic === false) return null;
  if (typeof Player !== "undefined" && Player.cur) return { k: Player.cur.kind, t: String(Player.cur.title || "").slice(0, 80) };
  if (typeof SP !== "undefined" && SP.on && SP.now && SP.now.is_playing && SP.now.item) {
    const it = SP.now.item, who = it.artists ? it.artists.map((a) => a.name).join(", ") : "";
    return { k: "sp", t: (it.name + (who ? " · " + who : "")).slice(0, 80) };
  }
  return null;
}
function roomDoingSheet() {
  const w = DB.week(thisWeek()), ts = w ? w.tasks.filter((x) => x.day === todayIdx()) : [], p = DB.d.profile;
  const cur = roomDoing();
  const box = openSheet("Şu an ne çalışıyorsun?", '<p class="hint">Odadakiler adının üstünde görür.</p>\n    '.concat(ts.length ? '<ul class="menu">'.concat(ts.map((t, i) => {
    const v = ((t.subject ? t.subject + ": " : "") + (t.topic || t.label || t.text)).slice(0, 80);
    return '<li><button data-v="'.concat(esc(v), '"><span>').concat(esc(v), "</span>").concat(v === cur ? '<span class="mv">seçili</span>' : t.done ? '<span class="mv">bitti</span>' : "", "</button></li>");
  }).join(""), "</ul>") : "", '\n    <label class="f-h" for="rd-x">Kendin yaz</label>\n    <form class="m-form" id="rd-f"><input id="rd-x" class="input" maxlength="80" placeholder="Örn. TYT deneme, paragraf" value="').concat(esc(p.roomDoing && p.roomDoingDay === dayKey() ? p.roomDoing : ""), '" autocomplete="off"><button class="btn primary">Kaydet</button></form>\n    <label class="opt"><input type="checkbox" id="rd-m"').concat(p.shareMusic === false ? "" : " checked", "><span><strong>Dinlediğimi göster</strong><span>Spotify'da ya da burada çalan şarkı veya video adı odada görünür.</span></span></label>"));
  const set = (v) => {
    p.roomDoing = v;
    p.roomDoingDay = dayKey();
    DB.save();
    closeSheet();
    Room.retrack();
    const c = $(".code-chip.doing");
    if (c) c.textContent = roomDoing() || "Ne çalışıyorsun?";
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-v]");
    if (b) set(b.dataset.v);
  });
  $("#rd-f", box).addEventListener("submit", (e) => {
    e.preventDefault();
    set($("#rd-x", box).value.trim());
  });
  $("#rd-m", box).addEventListener("change", (e) => {
    p.shareMusic = e.target.checked;
    DB.save();
    Room.retrack();
  });
}
ACT["rm-doing"] = () => roomDoingSheet();
setInterval(() => {
  if (Room.id && Room.ch) Room.retrack();
}, 4e3);
function roomMiniHTML() {
  if (!Room.id || !Room.room) return esMini();
  if (route.page === "oda") return "";
  const n = 1 + Room.others().length;
  return '<div class="rmini" id="rmini" role="status">\n    <span class="rmini-dot" aria-hidden="true"></span>\n    <a class="rmini-b" href="#/oda/'.concat(Room.id, '"><strong>').concat(esc(Room.room.name), '</strong><span id="rmini-n">').concat(n, ' kişi · odadasın</span></a>\n    <button class="icon-btn sm').concat(Room.mic ? " on" : "", '" data-act="rmini-mic" aria-pressed="').concat(Room.mic, '" aria-label="').concat(Room.mic ? "Mikrofonu kapat" : "Mikrofonu aç", '">').concat(Room.mic ? I.mic : I.micOff, '</button>\n    <a class="btn sm" href="#/oda/').concat(Room.id, '">Dön</a>\n    <button class="btn sm danger" data-act="rm-leave" aria-label="Odadan çık">Çık</button>\n  </div>');
}
function roomMiniPaint() {
  const old = document.getElementById("rmini");
  const html = roomMiniHTML();
  if (!html) {
    if (old) old.remove();
    return;
  }
  const app = document.getElementById("app");
  if (!app) return;
  if (old) old.outerHTML = html;
  else app.insertAdjacentHTML("afterbegin", html);
}
window.addEventListener("hashchange", (e) => {
  if (/#\/oda\//.test(location.hash) && e.oldURL && !/#\/oda\//.test(e.oldURL)) {
    const i = e.oldURL.indexOf("#");
    ui.prevHash = i >= 0 ? e.oldURL.slice(i) : "";
  }
});
