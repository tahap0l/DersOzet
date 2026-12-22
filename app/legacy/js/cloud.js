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
const Cloud = {
  sb: null,
  user: null,
  profile: null,
  started: false,
  booting: true,
  school: [],
  // [{ institution_id, role, class_id, inst: {id,name}, cls: {id,name} | null }]
  pushT: null,
  pushing: false,
  pushAgain: false,
  pending: false,
  progT: {},
  lastProfile: "",
  get enabled() {
    return !!this.sb;
  },
  get uid() {
    return this.user ? this.user.id : null;
  },
  token() {
    return __async(this, null, function* () {
      try {
        const r = yield this.sb.auth.getSession();
        return r.data.session ? r.data.session.access_token : null;
      } catch (e) {
        return null;
      }
    });
  },
  isStaff(inst) {
    return this.school.some((m) => m.institution_id === inst && (m.role === "owner" || m.role === "teacher"));
  },
  anyStaff() {
    return this.school.some((m) => m.role === "owner" || m.role === "teacher");
  },
  member(inst) {
    return this.school.find((m) => m.institution_id === inst) || null;
  },
  init() {
    const C = window.DO_CONFIG || {};
    if (ENV !== "web" || !window.supabase || !C.supabaseUrl) return;
    this.sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey, {
      // iPhone/iPad'de arka plana atılan uygulamada tarayıcı kilidi (navigator.locks) takılı kalıp her isteği
      // saniyelerce bekletebiliyor; tek sekmelik bu uygulama için bellek içi kilit yeterli
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "implicit",
        storageKey: "dersozetim.auth",
        lock: window.supabase.processLock || void 0
      }
    });
  },
  /* son bilinen dershane ve yönetici bilgisi: açılışta sunucuyu beklemeden gösterilir */
  cacheKey() {
    return "dersozetim.cache." + this.uid;
  },
  saveCache() {
    try {
      localStorage.setItem(this.cacheKey(), JSON.stringify({ school: this.school, isAdmin: this.isAdmin, profile: this.profile }));
    } catch (e) {
    }
  },
  loadCache() {
    try {
      const c = JSON.parse(localStorage.getItem(this.cacheKey()) || "null");
      if (c) {
        this.school = c.school || [];
        this.isAdmin = !!c.isAdmin;
        this.profile = c.profile || null;
      }
    } catch (e) {
    }
  },
  start() {
    return __async(this, null, function* () {
      if (!this.sb) {
        this.booting = false;
        return;
      }
      let stored = null;
      try {
        stored = JSON.parse(localStorage.getItem("dersozetim.auth") || "null");
      } catch (e) {
      }
      const su = stored && (stored.user || stored.currentSession && stored.currentSession.user);
      const fast = !!(su && su.id && DB.d.owner === su.id && DB.d.onboarded);
      if (fast) {
        this.user = su;
        this.loadCache();
        this.booting = false;
        render();
      }
      let session = null;
      const late = new Promise((ok) => setTimeout(() => ok("late"), 8e3));
      try {
        const r = yield Promise.race([this.sb.auth.getSession(), late]);
        if (r === "late") {
          session = su ? { user: su } : null;
          if (window.__diag) __diag.send("late", { step: "session" });
        } else session = r.data.session;
      } catch (e) {
        if (fast) session = { user: su };
      }
      if (window.__diag) __diag.mark("sess");
      this.user = session ? session.user : null;
      if (fast && !this.user) {
        this.school = [];
        render();
      }
      this.sb.auth.onAuthStateChange((ev, s) => {
        const was = this.uid;
        this.user = s ? s.user : null;
        if (ev === "SIGNED_OUT") {
          this.school = [];
          this.profile = null;
          sosCikis();
          render();
          return;
        }
        if (ev === "PASSWORD_RECOVERY") {
          this.recovery = true;
          setTimeout(() => {
            if (DB.d.onboarded) pwSheet();
          }, 400);
        }
        if (this.uid && this.uid !== was && !this.inLogin) setTimeout(() => this.afterLogin().then(() => {
          if (location.hash.includes("access_token")) history.replaceState(null, "", location.pathname + "#/bugun");
          parseRoute();
          render();
        }), 0);
      });
      if (this.user) {
        const t = setTimeout(() => {
          if (this.booting) {
            this.booting = false;
            render();
            if (window.__diag) __diag.send("late", { step: "sync" });
          }
        }, 1e4);
        yield this.afterLogin();
        clearTimeout(t);
      }
      if (window.__diag) __diag.mark("cloud");
      this.booting = false;
      window.addEventListener("online", () => {
        if (this.pending) this.schedulePush(10);
      });
    });
  },
  /* ---------- giriş ---------- */
  sendCode(email) {
    return __async(this, null, function* () {
      const { error } = yield this.sb.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
    });
  },
  verifyCode(email, token) {
    return __async(this, null, function* () {
      const { data, error } = yield this.sb.auth.verifyOtp({ email, token, type: "email" });
      if (error) throw error;
      return data;
    });
  },
  signUp(email, password) {
    return __async(this, null, function* () {
      const { data, error } = yield this.sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
      if (data && data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw new Error("already registered");
      return data;
    });
  },
  signIn(email, password) {
    return __async(this, null, function* () {
      const { data, error } = yield this.sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return data;
    });
  },
  resendConfirm(email) {
    return __async(this, null, function* () {
      const { error } = yield this.sb.auth.resend({ type: "signup", email, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw error;
    });
  },
  resetPassword(email) {
    return __async(this, null, function* () {
      const { error } = yield this.sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
      if (error) throw error;
    });
  },
  setPassword(password) {
    return __async(this, null, function* () {
      const { error } = yield this.sb.auth.updateUser({ password });
      if (error) throw error;
    });
  },
  hasPassword() {
    const u = this.user;
    if (!u) return false;
    const prov = u.app_metadata && u.app_metadata.providers || [u.app_metadata && u.app_metadata.provider];
    return !!DB.d.profile.pwSet || prov.includes("email");
  },
  checkPassword(password) {
    return __async(this, null, function* () {
      this.inLogin = true;
      try {
        const { error } = yield this.sb.auth.signInWithPassword({ email: this.user.email, password });
        if (error) throw error;
      } finally {
        this.inLogin = false;
      }
    });
  },
  needsPassword() {
    const u = this.user;
    if (!u || DB.d.profile.pwSet) return false;
    const prov = u.app_metadata && u.app_metadata.providers || [];
    return !prov.includes("email");
  },
  google() {
    return __async(this, null, function* () {
      const { error } = yield this.sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: "select_account" } } });
      if (error) throw error;
    });
  },
  signOut() {
    return __async(this, null, function* () {
      clearTimeout(this.pushT);
      yield this.push();
      try {
        yield this.sb.auth.signOut();
      } catch (e) {
      }
      this.user = null;
      this.school = [];
      this.profile = null;
      this.isAdmin = false;
      if (DB.d.guest) return;
      if (this.stateCh) {
        try {
          this.sb.removeChannel(this.stateCh);
        } catch (e) {
        }
        this.stateCh = null;
      }
      const keep = { ai: DB.d.ai, theme: DB.d.profile.theme };
      DB.d = DB.normalize(DB.blank());
      DB.d.ai = keep.ai;
      DB.d.profile.theme = keep.theme;
      DB.persist();
    });
  },
  deleteAccount() {
    return __async(this, null, function* () {
      try {
        for (const k of SOS.v >= 21 ? ["notes", "forum"] : ["notes"]) for (let i = 0; i < 20; i++) {
          const { data } = yield this.sb.storage.from(k).list(this.uid, { limit: 1e3 });
          if (!data || !data.length) break;
          yield this.sb.storage.from(k).remove(data.map((f) => this.uid + "/" + f.name));
          if (data.length < 1e3) break;
        }
      } catch (e) {
      }
      try {
        if (typeof pushDisable === "function") yield pushDisable();
      } catch (e) {
      }
      const { error } = yield this.sb.rpc("delete_my_account");
      if (error) throw error;
      try {
        yield this.sb.auth.signOut();
      } catch (e) {
      }
      localStorage.removeItem(DB.KEY);
      this.user = null;
      DB.load();
    });
  },
  applyRemote(data) {
    const keep = { ai: DB.d.ai, owner: DB.d.owner }, eski = DB.d;
    DB.d = Object.assign(DB.normalize(data), keep);
    sdKoru(eski);
    DB.persist();
  },
  /* Aynı hesap başka bir cihazda değişince (görev, sayaç, kronometre) burası anında haber alır. */
  listenState() {
    if (this.stateCh || !this.uid) return;
    this.stateCh = this.sb.channel("state-" + this.uid).on("postgres_changes", { event: "*", schema: "public", table: "user_state", filter: "user_id=eq." + this.uid }, (p) => {
      const d = p.new && p.new.data;
      if (d && d.mtime) {
        if (d.mtime > (DB.d.mtime || 0)) {
          this.applyRemote(d);
          this.onRemote();
        }
      } else this.refresh().then((ch) => {
        if (ch) this.onRemote();
      });
    }).subscribe();
  },
  onRemote() {
    if (typeof pmLoop === "function") pmLoop();
    if (typeof swLoop === "function") swLoop();
    if (!document.querySelector(".sheet-wrap") && route.page !== "oda" && route.page !== "not") render();
  },
  afterLogin() {
    return __async(this, null, function* () {
      const soft = (p, n) => p.catch((e) => {
        console.warn(n, e);
        return void 0;
      });
      const [, prof, admin, school] = yield Promise.all([
        soft(this.pullState(), "state"),
        soft(this.fetchProfile(), "profile"),
        this.rpc("is_app_admin").then((v) => !!v, () => void 0),
        soft(this.fetchSchool(), "school")
      ]);
      if (prof !== void 0) this.applyProfile(prof);
      if (admin !== void 0) this.isAdmin = admin;
      if (school !== void 0) this.applySchool(school);
      this.listenState();
      try {
        yield this.pullPrograms();
      } catch (e) {
        console.warn("programs", e);
      }
      this.saveCache();
      if (typeof ntLoad === "function") ntLoad(true);
      sosBasla();
    });
  },
  /* ---------- kişisel verinin eşitlenmesi ---------- */
  outgoing() {
    const d = Object.assign({}, DB.d);
    delete d.ai;
    delete d.owner;
    delete d.guest;
    return d;
  },
  /* Hesapsız kullanım başlarken cihazda başka hesabın verisi varsa kenara konur; o hesap girince geri gelir. */
  parkKey: DB.KEY + ".hesap",
  park() {
    if (DB.d.owner && DB.d.onboarded) {
      try {
        localStorage.setItem(this.parkKey, JSON.stringify(DB.d));
      } catch (e) {
      }
    }
  },
  unpark(me) {
    let d = null;
    try {
      d = JSON.parse(localStorage.getItem(this.parkKey) || "null");
    } catch (e) {
    }
    if (!d || d.owner !== me) return null;
    try {
      localStorage.removeItem(this.parkKey);
    } catch (e) {
    }
    return DB.normalize(d);
  },
  pullState() {
    return __async(this, null, function* () {
      const me = this.uid;
      if (!me) return;
      const { data, error } = yield this.sb.from("user_state").select("data, updated_at").eq("user_id", me).maybeSingle();
      if (error) throw error;
      const keep = { ai: DB.d.ai }, remote = data && data.data;
      const guest = DB.d.guest ? DB.d : null, local = guest ? this.unpark(me) || DB.normalize(DB.blank()) : DB.d;
      let push = false;
      if (local.owner && local.owner !== me) DB.d = DB.normalize(remote || DB.blank());
      else if (remote && (remote.mtime || 0) > (local.mtime || 0)) DB.d = DB.normalize(remote);
      else {
        DB.d = local;
        push = !!local.onboarded;
      }
      if (guest) {
        if (DB.d.onboarded) mergeGuest(DB.d, guest);
        else DB.d = guest;
        delete DB.d.guest;
        DB.d.mtime = Date.now();
        push = true;
      }
      Object.assign(DB.d, keep);
      DB.d.owner = me;
      if (DB.d !== local && local.owner === me) sdKoru(local);
      DB.persist();
      if (guest && typeof ntAdopt === "function") ntAdopt(me);
      if (guest && typeof pkAdopt === "function") pkAdopt(me);
      if (push) yield this.push();
    });
  },
  schedulePush(ms) {
    if (!this.uid) return;
    this.pending = true;
    clearTimeout(this.pushT);
    this.pushT = setTimeout(() => this.push(), ms == null ? 1500 : ms);
  },
  push() {
    return __async(this, null, function* () {
      if (!this.uid) return;
      if (DB.d.owner !== this.uid) {
        this.pending = true;
        if (this.pulling) return;
        this.pulling = true;
        try {
          yield this.pullState();
          this.pending = false;
          this.onRemote();
        } catch (e) {
        }
        this.pulling = false;
        return;
      }
      if (this.pushing) {
        this.pushAgain = true;
        return;
      }
      this.pushing = true;
      clearTimeout(this.pushT);
      this.pushT = null;
      try {
        const { error } = yield this.sb.from("user_state").upsert({ user_id: this.uid, data: this.outgoing() });
        if (error) throw error;
        this.pending = false;
        yield this.pushProfile();
        if (typeof pushWeekly === "function") pushWeekly();
      } catch (e) {
        this.pending = true;
      } finally {
        this.pushing = false;
        if (this.pushAgain) {
          this.pushAgain = false;
          this.schedulePush();
        }
      }
    });
  },
  flushPush() {
    return __async(this, null, function* () {
      if (this.pending || this.pushT) yield this.push();
    });
  },
  refresh() {
    return __async(this, null, function* () {
      if (!this.uid || this.pending || this.pushing) return false;
      try {
        const { data } = yield this.sb.from("user_state").select("data").eq("user_id", this.uid).maybeSingle();
        let changed = false;
        if (data && (data.data.mtime || 0) > (DB.d.mtime || 0)) {
          this.applyRemote(data.data);
          changed = true;
        }
        if (yield this.pullPrograms()) changed = true;
        if (!this.isAdmin) {
          try {
            if (yield this.rpc("is_app_admin")) {
              this.isAdmin = true;
              changed = true;
            }
          } catch (e) {
          }
        }
        return changed;
      } catch (e) {
        return false;
      }
    });
  },
  /* ---------- profil (sınıf arkadaşları ve hocalar adını görür) ---------- */
  profileRow() {
    const p = DB.d.profile, g = p.goal || {}, t = p.kind === "teacher";
    return Object.assign(SOS.v >= 21 ? { look: gorBen() } : {}, { name: (p.name || "").slice(0, 40), kind: t ? "teacher" : "student", branch: t ? String(p.branch || "").slice(0, 30) : "", grade: !t && GRADES.some((r) => r[0] === p.grade) ? p.grade : "", track: String(p.track || "SAY").toLowerCase(), goal: [g.school, g.dept].filter(Boolean).join(", ").slice(0, 80), palette: p.palette || "lavanta", rank_hidden: !!p.rankHidden });
  },
  /* değişti mi diye bakılan özet; sunucu look alanının sırasını değiştirdiği için metin olarak karşılaştırılmaz */
  profImza: (r) => JSON.stringify([r.name, r.kind || "student", r.branch || "", r.grade || "", r.track, r.goal, r.palette, !!r.rank_hidden, SOS.v >= 21 ? gorImza(r.look) : ""]),
  fetchProfile() {
    return __async(this, null, function* () {
      const { data, error } = yield this.sb.from("profiles").select("*").eq("id", this.uid).maybeSingle();
      if (error) throw error;
      return data || null;
    });
  },
  loadProfile() {
    return __async(this, null, function* () {
      this.applyProfile(yield this.fetchProfile());
    });
  },
  applyProfile(data) {
    this.profile = data || null;
    if (data) {
      this.lastProfile = this.profImza(data);
      if (DB.d.profile.rankHidden == null && data.rank_hidden) DB.d.profile.rankHidden = true;
      if (!DB.d.profile.kind && DB.d.onboarded && data.kind) {
        DB.d.profile.kind = data.kind;
        if (data.kind === "teacher") DB.d.profile.grade = "";
      }
      if (!DB.d.profile.branch && data.branch) DB.d.profile.branch = data.branch;
      if (data.name && (!DB.d.profile.name || !fullNameOk(DB.d.profile.name) && fullNameOk(data.name))) DB.d.profile.name = data.name;
      if (!DB.d.profile.grade && data.grade) DB.d.profile.grade = data.grade;
    }
  },
  pushProfile() {
    return __async(this, null, function* () {
      if (!this.uid || !DB.d.onboarded) return;
      const row = this.profileRow(), js = this.profImza(row);
      if (js === this.lastProfile) return;
      const { error } = yield this.sb.from("profiles").update(row).eq("id", this.uid);
      if (!error) {
        this.lastProfile = js;
        this.profile = Object.assign(this.profile || {}, row);
      }
    });
  },
  googleName() {
    const m = this.user && this.user.user_metadata || {};
    return (m.full_name || m.name || "").split(" ")[0] || "";
  },
  /* ---------- dershane ---------- */
  fetchSchool() {
    return __async(this, null, function* () {
      const { data, error } = yield this.sb.from("memberships").select("institution_id, role, class_id, joined_at, inst:institutions(id, name), cls:classes(id, name)").eq("user_id", this.uid).order("joined_at");
      if (error) throw error;
      return data || [];
    });
  },
  loadSchool() {
    return __async(this, null, function* () {
      return this.applySchool(yield this.fetchSchool());
    });
  },
  applySchool(data) {
    this.school = data || [];
    if (this.anyStaff() && DB.d.profile.kind !== "teacher") {
      DB.d.profile.kind = "teacher";
      DB.d.profile.grade = "";
      DB.save();
    } else if (!this.anyStaff() && DB.d.profile.kind === "teacher" && this.profile && this.profile.kind === "student" && this.school.some((m) => m.role === "student")) {
      DB.d.profile.kind = "student";
      DB.save();
      if (typeof ui !== "undefined") ui.nudged = false;
    }
    return this.school;
  },
  rpc(fn, args) {
    return __async(this, null, function* () {
      const { data, error } = yield this.sb.rpc(fn, args || {});
      if (error) throw error;
      return data;
    });
  },
  joinCode(code) {
    return __async(this, null, function* () {
      const r = yield this.rpc("join_with_code", { p_code: code });
      try {
        yield this.loadProfile();
      } catch (e) {
      }
      yield this.loadSchool();
      yield this.pullPrograms();
      this.saveCache();
      return r;
    });
  },
  /* ---------- hocanın yüklediği programlar (öğrenci tarafı) ---------- */
  pullPrograms() {
    return __async(this, null, function* () {
      const studentOf = new Set(this.school.filter((m) => m.role === "student").map((m) => m.institution_id));
      const since = wkKey(addDays(fromKey(thisWeek()), -21));
      let progs = [];
      if (studentOf.size) {
        const { data, error } = yield this.sb.from("programs").select("id, institution_id, week_start, title, tasks, updated_at").in("institution_id", Array.from(studentOf)).gte("week_start", since).order("created_at");
        if (error) throw error;
        progs = data || [];
      }
      const remote = {};
      if (progs.length) {
        const { data } = yield this.sb.from("program_progress").select("program_id, done").eq("user_id", this.uid).in("program_id", progs.map((p) => p.id));
        (data || []).forEach((r) => {
          remote[r.program_id] = r.done || {};
        });
      }
      const sig = JSON.stringify(progs.map((p) => [p.id, p.updated_at])) + JSON.stringify(remote);
      const ids = new Set(progs.map((p) => p.id));
      let changed = false;
      Object.keys(DB.d.weeks).forEach((wk) => {
        if (wk < since) return;
        const w = DB.d.weeks[wk], before = w.tasks.length;
        w.tasks = w.tasks.filter((t) => t.src !== "dershane" || ids.has(t.pid));
        if (w.tasks.length !== before) changed = true;
      });
      progs.forEach((p) => {
        const wk = wkKey(mondayOf(fromKey(p.week_start))), w = DB.ensureWeek(wk);
        const inst = (this.member(p.institution_id) || {}).inst || {};
        const old = {};
        w.tasks.filter((t) => t.pid === p.id).forEach((t) => {
          old[t.pi] = t;
        });
        const done = remote[p.id] || {};
        const fresh = (p.tasks || []).map((t, i) => {
          const o = old[i];
          const isDone = o ? !!o.done : !!done[i], gun = Math.max(0, Math.min(6, Number(t.day) || 0)), tas = o && o.mv != null && o.mv === gun, yerel = {};
          if (o) ["dk", "vid", "vt", "vc", "vl", "vm", "tk", "brk"].forEach((k) => {
            if (o[k] != null) yerel[k] = o[k];
          });
          if (tas) yerel.mv = o.mv;
          return Object.assign({
            id: "d" + p.id.slice(0, 8) + "-" + i,
            pid: p.id,
            pi: i,
            src: "dershane",
            school: inst.name || "",
            day: tas ? o.day : gun,
            text: String(t.text || ""),
            label: String(t.label || t.text || ""),
            type: t.type || guessTask(String(t.text || "")).type,
            subject: t.subject || "",
            topic: t.topic || "",
            done: isDone,
            doneOn: o ? o.doneOn : typeof done[i] === "string" ? done[i] : void 0
          }, yerel, (() => {
            const y = KNU.duzelt({ text: String(t.text || ""), subject: t.subject || "", topic: t.topic || "" });
            return y ? { subject: y.s, topic: y.k } : null;
          })());
        });
        const before = JSON.stringify(w.tasks.filter((t) => t.pid === p.id));
        w.tasks = w.tasks.filter((t) => t.pid !== p.id).concat(fresh);
        if (p.title && !w.label) w.label = p.title;
        if (before !== JSON.stringify(fresh)) changed = true;
      });
      if (changed) {
        DB.persist();
      }
      this.progSig = sig;
      return changed;
    });
  },
  queueProgress(pid) {
    clearTimeout(this.progT[pid]);
    this.progT[pid] = setTimeout(() => this.pushProgress(pid), 900);
  },
  pushProgress(pid) {
    return __async(this, null, function* () {
      const done = {};
      Object.values(DB.d.weeks).forEach((w) => w.tasks.forEach((t) => {
        if (t.pid === pid && t.done) done[t.pi] = t.doneOn || dayKey();
      }));
      try {
        yield this.sb.from("program_progress").upsert({ program_id: pid, user_id: this.uid, done });
      } catch (e) {
      }
    });
  }
};
Cloud.init();
const isGuest = () => Cloud.enabled && !Cloud.uid && !!DB.d.guest;
function mergeGuest(d, g) {
  Object.keys(g.weeks || {}).forEach((wk) => {
    const a = d.weeks[wk], b = g.weeks[wk];
    if (!b || !(b.tasks || []).length) return;
    if (!a || !a.tasks.length) {
      d.weeks[wk] = b;
      return;
    }
    b.tasks.forEach((t) => {
      if (!a.tasks.some((x) => x.id === t.id || x.day === t.day && normName(x.text) === normName(t.text))) a.tasks.push(t);
    });
  });
  ["userSums", "topicsDone", "labSeen"].forEach((k) => {
    d[k] = Object.assign({}, g[k], d[k]);
  });
  (g.exams || []).forEach((x) => {
    if (!d.exams.some((y) => y.id === x.id)) d.exams.push(x);
  });
  const gd = (g.stats || {}).days || {};
  Object.keys(gd).forEach((k) => {
    const a = d.stats.days[k] = d.stats.days[k] || {};
    Object.keys(gd[k]).forEach((f) => {
      if (typeof gd[k][f] === "number") a[f] = (a[f] || 0) + gd[k][f];
    });
  });
  (g.log || []).forEach((l) => {
    if (!(d.log = d.log || []).some((y) => y[0] === l[0] && y[3] === l[3])) d.log.push(l);
  });
  if (d.log) d.log.sort((a, b) => a[0] - b[0]);
  (g.cal || []).forEach((c) => {
    if (!(d.cal = d.cal || []).some((y) => y.id === c.id)) d.cal.push(c);
  });
  (g.exT || []).forEach((c) => (d.exT = d.exT || []).push(c));
  (g.dnm || []).forEach((c) => {
    if (!(d.dnm = d.dnm || []).some((y) => y.id === c.id)) d.dnm.push(c);
  });
  (g.anl || []).forEach((c) => {
    if (!(d.anl = d.anl || []).some((y) => y.id === c.id)) d.anl.push(c);
  });
  Object.keys(g.qt || {}).forEach((k) => {
    const a = (d.qt = d.qt || {})[k] = d.qt[k] || [0, 0];
    a[0] += g.qt[k][0];
    a[1] += g.qt[k][1];
  });
  Object.keys(g.konf || {}).forEach((k) => {
    const a = (d.konf = d.konf || {})[k];
    if (!a || a[1] < g.konf[k][1]) d.konf[k] = g.konf[k];
  });
  Object.keys(g.hr || {}).forEach((k) => {
    const a = (d.hr = d.hr || {})[k] = d.hr[k] || [0, 0];
    a[0] += g.hr[k][0];
    a[1] += g.hr[k][1];
  });
  d.kc = Object.assign({}, g.kc, d.kc);
  (g.hedef || []).forEach((h) => {
    if (!(d.hedef = d.hedef || []).some((y) => y.k === h.k)) d.hedef.push(h);
  });
  (g.temalar || []).forEach((t) => {
    if (!(d.temalar = d.temalar || []).some((y) => y.id === t.id) && d.temalar.length < 20) d.temalar.push(t);
  });
  (g.kamp || []).forEach((k) => {
    const a = (d.kamp = d.kamp || []).find((y) => y.id === k.id);
    if (a) a.iz = Object.assign({}, k.iz, a.iz);
    else if (d.kamp.length < 12) d.kamp.push(k);
  });
  d.kno = Object.assign({}, g.kno, d.kno);
  (g.ktp || []).forEach((k) => {
    const a = (d.ktp = d.ktp || []).find((y) => y.id === k.id || k.bar && y.bar === k.bar);
    if (!a) {
      if (d.ktp.length < 40) d.ktp.push(k);
    } else {
      a.p = Math.max(a.p || 0, k.p || 0);
      if (a.id === k.id) a.t = Object.assign({}, k.t, a.t);
    }
  });
  if (g.oda) {
    const a = g.oda, b = d.oda || {};
    d.oda = Object.assign({}, a, b, { a: Object.assign({}, a.a, b.a), s: Object.assign({}, a.s, b.s) });
  }
  if (g.evr) {
    const e = Object.assign({}, g.evr, d.evr);
    e.l = Math.max(+(g.evr.l || 0), +((d.evr || {}).l || 0)) || void 0;
    ["renk", "ad"].forEach((k) => {
      if (g.evr[k] || (d.evr || {})[k]) e[k] = Object.assign({}, g.evr[k], (d.evr || {})[k]);
    });
    d.evr = e;
  }
  if (g.dny && typeof g.dny === "object") {
    if (typeof dnAyikla === "function") g.dny = dnAyikla(g.dny);
    const a = d.dny = typeof dnAyikla === "function" ? dnAyikla(d.dny) : d.dny || {}, T = a.t = a.t || {};
    Object.keys(g.dny.t || {}).forEach((k) => {
      T[k] = Object.assign({}, g.dny.t[k], T[k]);
    });
    a.s = Object.assign({}, g.dny.s, a.s);
    a.k = a.k || [];
    (g.dny.k || []).forEach((r) => {
      if (!a.k.some((y) => y.i === r.i) && a.k.length < 40) a.k.push(r);
    });
  }
  Object.keys(g.yn || {}).forEach((k) => {
    const a = (d.yn = d.yn || {})[k] = d.yn[k] || [0, 0, 0, 0, 0];
    g.yn[k].forEach((n, i) => {
      a[i] += n;
    });
  });
  if (d.test && g.test && typeof tsMerge === "function") tsMerge(d.test, g.test);
  Object.keys(g).forEach((k) => {
    if (!(k in d) && k !== "guest") d[k] = g[k];
  });
}
