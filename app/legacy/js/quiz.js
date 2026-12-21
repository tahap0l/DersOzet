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
const QZ_SEC = 20;
const QZ_CATS = [["karisik", "Karışık"], ["mat", "Matematik"], ["fen", "Fen"], ["sozel", "Sözel"]];
const QZ_L = ["A", "B", "C", "D", "E"];
const QZ_BOLT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z"/></svg>';
const QZ = { st: null, at: 0, busy: false, err: "", q: null, pick: null, sending: false, board: null, boardAt: 0, list: null, listAt: 0, listBusy: false, tick: null };
const DU = { id: null, row: null, names: {}, ch: null, opp: false, q: null, end: 0, rev: null, res: null, err: "", busy: false, tick: null, joining: null };
const trDay = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
function qzTurn() {
  if (!QZ.day || QZ.day === trDay()) return false;
  clearInterval(QZ.tick);
  Object.assign(QZ, { day: "", st: null, at: 0, q: null, pick: null, board: null, boardAt: 0, err: "" });
  return true;
}
setInterval(() => {
  if (qzTurn() && /^(bugun|yaris)$/.test(route.page) && !sheetEl && !document.hidden) render();
}, 2e4);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && qzTurn() && /^(bugun|yaris)$/.test(route.page) && !sheetEl) render();
});
const qzRow = (r) => Array.isArray(r) ? r[0] : r;
const qzSecs = (ms) => ms == null ? "" : ms < 6e4 ? (Math.round(ms / 100) / 10).toLocaleString("tr") + " sn" : Math.floor(ms / 6e4) + " dk " + Math.round(ms % 6e4 / 1e3) + " sn";
const qzPct = (a, b) => b ? Math.round(a / b * 100) : 0;
const qzCat = (c) => (QZ_CATS.find((x) => x[0] === c) || QZ_CATS[0])[1];
const qzLogin = (what) => needLogin(what + ' için hesabına giriş yap. "Soru çöz" sayfası hesapsız da açık.');
function qzPaint() {
  if (route.page !== "yaris") return;
  const el = document.getElementById("qz-main");
  if (el) el.innerHTML = qzMain();
  else render();
}
function qzShare(text) {
  return __async(this, null, function* () {
    if (navigator.share) {
      try {
        yield navigator.share({ text });
        return;
      } catch (e) {
        return;
      }
    }
    try {
      yield navigator.clipboard.writeText(text);
      toast("Kopyalandı, arkadaşına yapıştır.");
    } catch (e) {
      toast(text);
    }
  });
}
const qzLink = (h) => SHARE_URL + h;
function qzStatus(force) {
  return __async(this, null, function* () {
    qzTurn();
    if (!Cloud.uid || QZ.busy || !force && Retry.wait("quiz")) return;
    if (!force && QZ.st && Date.now() - QZ.at < 5 * 60 * 1e3) return;
    QZ.busy = true;
    const day = trDay();
    try {
      QZ.st = yield Cloud.rpc("dq_status");
      QZ.day = day;
      QZ.at = Date.now();
      QZ.err = "";
      Retry.ok("quiz");
    } catch (e) {
      QZ.err = "Günün sorusu alınamadı. İnternet bağlantını kontrol et.";
      Retry.fail("quiz", /^(bugun|yaris)$/, () => qzStatus());
    }
    QZ.busy = false;
    if (route.page === "bugun" && !sheetEl) render();
    else qzPaint();
  });
}
function qzBoard() {
  return __async(this, null, function* () {
    if (!Cloud.uid) return;
    try {
      QZ.board = (yield Cloud.rpc("dq_board")) || [];
      QZ.boardAt = Date.now();
    } catch (e) {
      QZ.board = QZ.board || [];
    }
    qzPaint();
  });
}
function qzBoardHTML(n) {
  const b = QZ.board;
  if (!b) return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Sıralama yükleniyor…</span></div>';
  const rows = n ? b.slice(0, n) : b;
  if (b.length < 2) return '<p class="hint">Sınıf ve oda arkadaşların, satranç ve düello rakiplerin burada sıralanır. Bir arkadaşını <button class="linkish" data-act="du-open">düelloya çağır</button>, ikiniz de burada görünün.</p>';
  return '<ol class="lb">'.concat(rows.map((r, i) => '<li class="'.concat(r.me ? "me" : "", '"><span class="lb-n">').concat(r.correct ? i + 1 : "–", "</span>").concat(avatarFor(r.name), '<span class="lb-b"><strong>').concat(r.me ? "Sen" : esc(r.name || "Öğrenci"), '</strong><span class="hint">').concat(r.streak ? r.streak + " günlük seri" : "seri yok", '</span></span>\n    <span class="lb-v">').concat(r.answered ? r.correct ? '<strong class="c-ok">Doğru</strong><span class="hint">'.concat(qzSecs(r.ms), "</span>") : '<strong class="c-bad">Yanlış</strong>' : '<span class="hint">Henüz çözmedi</span>', "</span></li>")).join(""), "</ol>");
}
function qzTodayCard() {
  if (!Cloud.enabled || isTeacher()) return "";
  if (!Cloud.uid) return '<a class="qz-today" href="#/yaris"><span class="qz-ic">'.concat(QZ_BOLT, '</span><span class="qz-tb"><strong>Günün sorusu</strong><span>Her gün bir soru, arkadaşlarınla sıralama ve 5 soruluk düellolar. Giriş yapınca açılır.</span></span>').concat(I.next, "</a>");
  qzStatus();
  const s = QZ.st;
  if (!s) return '<div class="qz-today"><span class="qz-ic">'.concat(QZ_BOLT, '</span><span class="qz-tb"><strong>Günün sorusu</strong><span>').concat(QZ.err ? esc(QZ.err) : "Yükleniyor…", "</span></span></div>");
  const who = s.solvers ? "".concat(s.solvers, " kişi çözdü, %").concat(qzPct(s.corrects, s.solvers), " doğru") : "Henüz kimse çözmedi; ilk sen ol";
  if (!s.answered) return '<section class="qz-today open"><span class="qz-ic">'.concat(QZ_BOLT, '</span><span class="qz-tb"><strong>Günün sorusu: ').concat(esc(s.subject)).concat(s.topic ? ", " + esc(s.topic) : "", "</strong><span>").concat(who, ".").concat(s.streak ? " Serin <b>".concat(s.streak, " gün</b>; bugün de doğru yap, uzasın.") : "", '</span></span>\n    <span class="row"><a class="btn primary sm" href="#/yaris/gunun">').concat(s.started ? "Soruya dön" : "Çöz", '</a><button class="btn sm" data-act="du-open">Düello</button></span></section>');
  return '<a class="qz-today '.concat(s.correct ? "win" : "lose", '" href="#/yaris/gunun"><span class="qz-ic">').concat(s.correct ? "✓" : "✗", '</span><span class="qz-tb"><strong>').concat(s.correct ? "Günün sorusunu ".concat(qzSecs(s.ms), " içinde doğru çözdün") : "Günün sorusu bu sefer olmadı", "</strong><span>").concat(s.correct && s.streak > 1 ? s.streak + " günlük seri. " : "").concat(who, ". Sıralamaya bak.</span></span>").concat(I.next, "</a>");
}
function qzStart() {
  return __async(this, null, function* () {
    if (QZ.sending) return;
    if (qzTurn()) {
      qzStatus(true);
      return;
    }
    QZ.sending = true;
    qzPaint();
    try {
      QZ.q = yield Cloud.rpc("dq_start");
      QZ.q.off = Date.now() - new Date(QZ.q.now).getTime();
      QZ.pick = null;
      if (QZ.st) QZ.st.started = true;
    } catch (e) {
      toast(e.message || "Soru açılamadı.");
    }
    QZ.sending = false;
    qzPaint();
    qzTick();
  });
}
function qzTick() {
  clearInterval(QZ.tick);
  QZ.tick = setInterval(() => {
    const el = document.getElementById("qz-clock");
    if (!el || !QZ.q) {
      clearInterval(QZ.tick);
      return;
    }
    el.textContent = qzClock(Date.now() - QZ.q.off - new Date(QZ.q.started_at).getTime());
  }, 500);
}
const qzClock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1e3));
  return Math.floor(s / 60) + ":" + pad(s % 60);
};
function qzSend() {
  return __async(this, null, function* () {
    if (qzTurn()) {
      toast("Gece yarısını geçti, bugünün yeni sorusu geldi.");
      qzStatus(true);
      return;
    }
    if (QZ.pick == null || QZ.sending) return;
    QZ.sending = true;
    qzPaint();
    try {
      const r = yield Cloud.rpc("dq_answer", { p_choice: QZ.pick });
      QZ.st = Object.assign({}, QZ.st, {
        answered: true,
        started: true,
        choice: QZ.pick,
        correct: r.correct,
        ms: r.ms,
        streak: r.streak,
        solvers: r.solvers,
        corrects: r.corrects,
        q: QZ.q.q,
        choices: QZ.q.choices,
        answer: r.answer,
        expl: r.expl,
        subject: QZ.q.subject,
        topic: QZ.q.topic,
        exam: QZ.q.exam
      });
      QZ.at = Date.now();
      QZ.q = null;
      clearInterval(QZ.tick);
      if (r.correct && typeof confettiBurst === "function") confettiBurst();
      qzBoard();
    } catch (e) {
      toast(e.message || "Cevap gönderilemedi.");
      if (/zaten|Önce soruyu/.test(e.message || "")) {
        QZ.q = null;
        qzStatus(true);
      }
    }
    QZ.sending = false;
    qzPaint();
  });
}
function qzChoices(choices, o) {
  return '<div class="qz-ch" role="group" aria-label="Seçenekler">'.concat(choices.map((c, i) => {
    const cls = o.answer != null ? i === o.answer ? " ok" : i === o.mine ? " bad" : " dim" : o.pick === i ? " sel" : "";
    return '<button class="qz-c'.concat(cls, '" data-act="').concat(o.act || "", '" data-i="').concat(i, '"').concat(o.answer != null || o.lock ? " disabled" : "").concat(o.pick === i ? ' aria-pressed="true"' : "", '><span class="qz-l">').concat(QZ_L[i], '</span><span class="qz-t">').concat(esc(c)).concat(o.n && o.n[i] ? "<small>".concat(esc(o.n[i]), "</small>") : "", "</span></button>");
  }).join(""), "</div>");
}
function qzWrongText(q, choices, answer, expl) {
  return (q + "\n" + choices.map((c, i) => QZ_L[i] + ") " + c).join("\n") + "\n\nDoğru cevap: " + QZ_L[answer] + ") " + choices[answer] + (expl ? "\nÇözüm: " + expl : "")).slice(0, 19e3);
}
function qzDaily() {
  qzTurn();
  if (!Cloud.uid) return qzLogin("Günün sorusunu çözmek");
  const s = QZ.st;
  if (!s) {
    qzStatus();
    return QZ.err ? '<p class="err">'.concat(esc(QZ.err), '</p><div class="row"><button class="btn" data-act="qz-reload">Tekrar dene</button></div>') : '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Günün sorusu yükleniyor…</span></div>';
  }
  const meta = '<p class="qz-meta">'.concat(esc(s.exam || "TYT"), " · ").concat(esc(s.subject)).concat(s.topic ? " · " + esc(s.topic) : "", "</p>");
  if (s.answered && s.q) {
    if (!QZ.board || Date.now() - QZ.boardAt > 6e4) {
      QZ.boardAt = Date.now();
      qzBoard();
    }
    const share = "Ders Özetim'de günün sorusunu ".concat(s.correct ? qzSecs(s.ms) + " içinde doğru çözdüm" : "çözdüm").concat(s.correct && s.streak > 1 ? ", serim " + s.streak + " gün" : "", ". Sen de dene: ").concat(qzLink("#/yaris/gunun"));
    return '<section class="qz-card">'.concat(meta, '<p class="qz-text">').concat(esc(s.q), "</p>").concat(qzChoices(s.choices, { answer: s.answer, mine: s.choice }), '\n      <div class="qz-res ').concat(s.correct ? "win" : "lose", '" aria-live="polite">').concat(mascotSVG(s.correct ? "happy" : "ok", 52), '<div><p class="qz-big">').concat(s.correct ? "Doğru!" : s.choice < 0 ? "Boş bıraktın." : "Yanlış.").concat(s.correct ? " <span>" + qzSecs(s.ms) + "</span>" : "", "</p>\n        <p>").concat(s.correct ? s.streak > 1 ? "<b>".concat(s.streak, " günlük seri.</b> Yarın da gel, kırılmasın.") : "Seri başladı. Yarın da doğru yaparsan 2 gün olur." : "Doğru cevap " + QZ_L[s.answer] + ". Yarın yeni bir soru gelecek.", "</p></div></div>\n      ").concat(s.expl ? '<p class="qz-expl"><strong>Çözüm:</strong> '.concat(esc(s.expl), "</p>") : "", '\n      <p class="hint">').concat(s.solvers, " kişi çözdü, %").concat(qzPct(s.corrects, s.solvers), ' doğru yaptı.</p>\n      <div class="row"><button class="btn primary" data-act="qz-share" data-t="').concat(esc(share), '">').concat(I.share, "Paylaş</button>").concat(s.correct ? "" : '<button class="btn" data-act="qz-wrong">Yanlış defterine ekle</button>', '<button class="btn" data-act="du-open">Arkadaşınla düello</button></div></section>\n      <section class="block"><div class="block-head"><h2>Bugünün sıralaması</h2><button class="icon-btn" data-act="qz-board" aria-label="Yenile">').concat(I.refresh, "</button></div>").concat(qzBoardHTML(), "</section>\n      ").concat(qzYesterday(s));
  }
  if (QZ.q) {
    const q = QZ.q;
    return '<section class="qz-card">'.concat(meta, '<p class="qz-clock" aria-label="Geçen süre"><span id="qz-clock">').concat(qzClock(Date.now() - q.off - new Date(q.started_at).getTime()), '</span></p>\n      <p class="qz-text">').concat(esc(q.q), "</p>").concat(qzChoices(q.choices, { pick: QZ.pick, act: "qz-pick", lock: QZ.sending }), '\n      <div class="row"><button class="btn primary" data-act="qz-send"').concat(QZ.pick == null || QZ.sending ? " disabled" : "", ">").concat(QZ.sending ? "Gönderiliyor…" : "Cevabı gönder", '</button></div>\n      <p class="hint">Tek hakkın var. Emin değilsen kâğıtta çöz, sonra seç.</p></section>');
  }
  if (s.started) {
    if (!QZ.sending) qzStart();
    return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Soru açılıyor…</span></div>';
  }
  return '<section class="qz-card qz-intro">'.concat(meta, '<h2>Bugünün sorusu hazır</h2>\n    <p>Herkes aynı soruyu çözüyor. Soruyu açınca süre başlar, <strong>tek hakkın var</strong>. Doğru yaptığın her gün serin uzar.</p>\n    <p class="hint">').concat(s.solvers ? "".concat(s.solvers, " kişi çözdü, %").concat(qzPct(s.corrects, s.solvers), " doğru.") : "Henüz kimse çözmedi; ilk sen ol.").concat(s.streak ? " Serin: ".concat(s.streak, " gün.") : "", '</p>\n    <div class="row"><button class="btn primary" data-act="qz-start"').concat(QZ.sending ? " disabled" : "", ">Soruyu aç</button></div></section>\n    ").concat(qzYesterday(s));
}
function qzYesterday(s) {
  const y = s.yesterday;
  if (!y) return "";
  return '<details class="qz-y"><summary>Dünün sorusu ve cevabı <span class="hint">'.concat(esc(y.subject)).concat(y.solvers ? " · ".concat(y.solvers, " kişi, %").concat(qzPct(y.corrects, y.solvers), " doğru") : "", '</span></summary>\n    <p class="qz-text">').concat(esc(y.q), "</p>").concat(qzChoices(y.choices, { answer: y.answer, mine: y.mine == null ? -9 : y.mine })).concat(y.expl ? '<p class="qz-expl"><strong>Çözüm:</strong> '.concat(esc(y.expl), "</p>") : "", "</details>");
}
const duMe = () => DU.row ? DU.row.p1 === Cloud.uid ? 1 : DU.row.p2 === Cloud.uid ? 2 : DU.row.created_by === Cloud.uid ? 1 : 0 : 0;
const duN = (r, k) => r ? r["n" + k] : 0;
function duOpen(id) {
  return __async(this, null, function* () {
    if (DU.id === id && DU.row) return;
    duLeave();
    Object.assign(DU, { id, row: null, names: {}, q: null, rev: null, res: null, err: "", busy: false });
    try {
      const { data, error } = yield Cloud.sb.from("duels").select("*").eq("id", id).maybeSingle();
      if (error || !data) throw error || new Error("Bu düello bulunamadı.");
      DU.row = data;
      duNames();
      if (duN(data, duMe()) >= 5) duResult();
      DU.ch = Cloud.sb.channel("duel:" + id, { config: { private: true, presence: { key: Cloud.uid } } }).on("postgres_changes", { event: "UPDATE", schema: "public", table: "duels", filter: "id=eq." + id }, (p) => duApply(p.new)).on("presence", { event: "sync" }, () => {
        const st = DU.ch ? DU.ch.presenceState() : {};
        DU.opp = Object.keys(st).some((k) => k !== Cloud.uid);
        duScore();
      }).subscribe((s) => {
        if (s === "SUBSCRIBED" && DU.ch) DU.ch.track({ at: Date.now() });
      });
    } catch (e) {
      DU.err = e && e.message || "Düello açılamadı.";
    }
    qzPaint();
  });
}
function duLeave() {
  if (DU.ch) {
    try {
      Cloud.sb.removeChannel(DU.ch);
    } catch (e) {
    }
  }
  DU.ch = null;
  DU.opp = false;
  clearInterval(DU.tick);
}
function duApply(row) {
  const was = DU.row || {};
  DU.row = Object.assign({}, was, row);
  if (!was.p2 && row.p2) {
    duNames();
    toast("Arkadaşın düelloya katıldı!");
  }
  if (row.next_id && !was.next_id && row.next_id !== DU.forward) toast("Rakibin rövanş açtı.");
  if (row.status === "done" && was.status !== "done" && duN(row, duMe()) >= 5) {
    duResult();
    return;
  }
  if (DU.q && !DU.rev) duScore();
  else qzPaint();
}
function duNames() {
  return __async(this, null, function* () {
    try {
      const r = yield Cloud.rpc("duel_names", { p_id: DU.id });
      if (r && r[0]) DU.names = r[0];
    } catch (e) {
    }
    if (DU.q && !DU.rev) duScore();
    else qzPaint();
  });
}
function duResult() {
  return __async(this, null, function* () {
    try {
      DU.res = (yield Cloud.rpc("duel_result", { p_id: DU.id })) || [];
    } catch (e) {
    }
    qzPaint();
  });
}
function duScore() {
  const el = document.getElementById("du-score");
  if (el) el.innerHTML = duScoreHTML();
  else qzPaint();
}
function duScoreHTML() {
  const r = DU.row;
  if (!r) return "";
  const me = duMe(), op = me === 1 ? 2 : 1, nm = DU.names || {};
  const myName = DB.d.profile.name || "Sen", opName = (op === 1 ? nm.p1_name : nm.p2_name) || (r["p" + op] ? "Rakibin" : "Bekleniyor");
  const dots = (n) => '<span class="du-dots" aria-label="'.concat(n, '/5 soru">').concat([0, 1, 2, 3, 4].map((i) => '<i class="'.concat(i < n ? "on" : "", '"></i>')).join(""), "</span>");
  return '<span class="du-p me">'.concat(avatarFor(myName), "<span><strong>").concat(esc(firstName(myName)), "</strong>").concat(dots(duN(r, me)), '</span><b class="du-s">').concat(r["s" + me], '</b></span>\n    <span class="du-vs" aria-hidden="true">–</span>\n    <span class="du-p">').concat(avatarFor(opName), "<span><strong>").concat(esc(firstName(opName)), "</strong>").concat(r["p" + op] ? dots(duN(r, op)) : '<span class="hint">kodu bekliyor</span>').concat(DU.opp ? '<span class="hint">burada</span>' : "", '</span><b class="du-s">').concat(r["p" + op] ? r["s" + op] : "–", "</b></span>");
}
function duNext() {
  return __async(this, null, function* () {
    if (DU.busy) return;
    DU.busy = true;
    DU.rev = null;
    qzPaint();
    try {
      const q = yield Cloud.rpc("duel_q", { p_id: DU.id });
      if (!q) {
        DU.q = null;
        duResult();
      } else {
        const off = Date.now() - new Date(q.now).getTime(), spent = new Date(q.now).getTime() - new Date(q.asked_at).getTime();
        DU.q = q;
        DU.end = Date.now() + QZ_SEC * 1e3 - spent;
        DU.q.off = off;
      }
    } catch (e) {
      toast(e.message || "Soru alınamadı.");
    }
    DU.busy = false;
    qzPaint();
    if (DU.q) {
      duTimer();
      if (DU.end <= Date.now()) duAnswer(-1);
    }
  });
}
function duTimer() {
  clearInterval(DU.tick);
  const bar = document.getElementById("du-bar");
  if (bar) {
    const left = Math.max(0, DU.end - Date.now());
    bar.style.transition = "none";
    bar.style.width = left / (QZ_SEC * 10) + "%";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      bar.style.transition = "width " + left + "ms linear";
      bar.style.width = "0%";
    }));
  }
  DU.tick = setInterval(() => {
    const el = document.getElementById("du-sec"), left = DU.end - Date.now();
    if (el) el.textContent = Math.max(0, Math.ceil(left / 1e3));
    if (left <= 0) {
      clearInterval(DU.tick);
      if (DU.q && !DU.rev && !DU.busy) duAnswer(-1);
    }
  }, 200);
}
function duAnswer(i) {
  return __async(this, null, function* () {
    if (!DU.q || DU.rev || DU.busy) return;
    DU.busy = true;
    clearInterval(DU.tick);
    DU.pick = i;
    $$(".qz-c").forEach((b) => {
      b.disabled = true;
      if (Number(b.dataset.i) === i) b.classList.add("sel");
    });
    try {
      const r = yield Cloud.rpc("duel_answer", { p_id: DU.id, p_idx: DU.q.idx, p_choice: i });
      DU.rev = Object.assign({ mine: i }, r);
      DU.row = Object.assign({}, DU.row, { n1: r.n1, n2: r.n2, s1: r.s1, s2: r.s2, status: r.status });
    } catch (e) {
      toast(e.message || "Cevap gönderilemedi.");
      if (/cevaplandı/.test(e.message || "")) {
        DU.q = null;
      }
    }
    DU.busy = false;
    qzPaint();
  });
}
function duPlay() {
  const r = DU.row, me = duMe(), mine = duN(r, me);
  if (DU.q) {
    const q = DU.q, v = DU.rev;
    const head = '<p class="qz-meta">Soru '.concat(q.idx + 1, "/5 · ").concat(esc(q.subject)).concat(q.topic ? " · " + esc(q.topic) : "", "</p>");
    if (!v) return '<section class="qz-card du-q">'.concat(head, '<div class="du-timer"><span id="du-bar"></span><b id="du-sec">').concat(Math.max(0, Math.ceil((DU.end - Date.now()) / 1e3)), '</b></div>\n      <p class="qz-text">').concat(esc(q.q), "</p>").concat(qzChoices(q.choices, { act: "du-pick", lock: DU.busy }), "</section>");
    const last = q.idx >= 4;
    return '<section class="qz-card du-q">'.concat(head, '<p class="qz-text">').concat(esc(q.q), "</p>").concat(qzChoices(q.choices, { answer: v.answer, mine: v.mine }), '\n      <div class="qz-res ').concat(v.correct ? "win" : "lose", '" aria-live="polite"><div><p class="qz-big">').concat(v.correct ? "+".concat(v.pts, " puan <span>").concat(qzSecs(v.ms), "</span>") : v.late || v.mine < 0 ? "Süre doldu" : "Yanlış", "</p>").concat(v.expl ? "<p>".concat(esc(v.expl), "</p>") : "", '</div></div>\n      <div class="row"><button class="btn primary" data-act="du-next" autofocus>').concat(last ? "Sonucu gör" : "Sonraki soru", "</button></div></section>");
  }
  if (DU.busy) return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Soru geliyor…</span></div>';
  return '<section class="qz-card qz-intro"><h2>'.concat(mine ? "Kaldığın yerden devam et" : "Hazır mısın?", "</h2>\n    <p>").concat(mine ? "".concat(mine, "/5 soruyu çözdün. Sıradaki soru açılınca süre başlar.") : "5 soru, her biri ".concat(QZ_SEC, " saniye. Doğru cevap 100 puan; ne kadar hızlıysan 50'ye kadar ek puan. Ders: ").concat(esc(qzCat(r.cat)), "."), '</p>\n    <div class="row"><button class="btn primary" data-act="du-next">').concat(mine ? "Devam et" : "Başla", "</button></div></section>");
}
function duWaitBox() {
  const r = DU.row;
  if (!r || r.p2 || r.status !== "waiting") return "";
  const link = qzLink("#/yaris/katil/" + r.code);
  return '<div class="du-wait"><p>Arkadaşına bu kodu ver:</p><p class="c-code">'.concat(esc(r.code), '</p><p class="hint">Ders Özetim\'de Yarış &gt; Düello &gt; Koda katıl\'a yazsın ya da bağlantıyı açsın. Sen şimdiden başlayabilirsin; o gelince aynı soruları çözer.</p>\n    <div class="row"><button class="btn" data-act="du-share" data-t="').concat(esc("Ders Özetim'de 5 soruluk düello! Kod: " + r.code + "\n" + link), '">').concat(I.share, "Bağlantıyı paylaş</button>").concat(r.created_by === Cloud.uid ? '<button class="btn" data-act="du-cancel">Vazgeç</button>' : "", "</div></div>");
}
function duDone() {
  const r = DU.row, me = duMe(), op = me === 1 ? 2 : 1, nm = DU.names || {};
  const opName = firstName((op === 1 ? nm.p1_name : nm.p2_name) || "Rakibin");
  const ms = r["s" + me], os = r["s" + op], both = r.status === "done";
  const top = both ? ms > os ? ["win", "Kazandın!", "".concat(esc(opName), "'i ").concat(ms - os, " puan farkla geçtin.")] : ms < os ? ["lose", "Kaybettin", "".concat(esc(opName), " ").concat(os - ms, " puan önde bitirdi. Rövanş?")] : ["tie", "Berabere", "Puanlar eşit. Rövanşta belli olur."] : ["wait", "Sen bitirdin", r.p2 ? "".concat(esc(opName), " ").concat(duN(r, op), "/5 soruda. Bitirince sonuç burada görünür.") : "Arkadaşın katılıp bitirince sonuç burada görünür."];
  const res = DU.res || [];
  const mark = (ok, pts, ch) => ch == null ? '<span class="hint">—</span>' : ok ? '<span class="c-ok">✓ '.concat(pts, "</span>") : '<span class="c-bad">✗'.concat(ch < 0 ? " süre" : "", "</span>");
  return '<div class="qz-res big '.concat(top[0], '" aria-live="polite">').concat(mascotSVG(top[0] === "win" ? "happy" : "ok", 64), '<div><p class="qz-big">').concat(top[1], "</p><p>").concat(top[2], "</p></div></div>\n    ").concat(res.length ? '<ol class="du-list">'.concat(res.map((x) => '<li><details><summary><span class="du-qn">'.concat(x.idx + 1, '</span><span class="du-qt">').concat(esc(x.subject), ": ").concat(esc(x.q.length > 70 ? x.q.slice(0, 68) + "…" : x.q), '</span><span class="du-m">').concat(mark(x.my_correct, x.my_pts, x.my_choice)).concat(mark(x.opp_correct, x.opp_pts, x.opp_choice), '</span></summary>\n      <p class="qz-text">').concat(esc(x.q), "</p>").concat(qzChoices(x.choices, { answer: x.answer, mine: x.my_choice })).concat(x.expl ? '<p class="qz-expl"><strong>Çözüm:</strong> '.concat(esc(x.expl), "</p>") : "", "</details></li>")).join(""), '</ol>\n      <p class="hint du-legend">Sol: sen, sağ: ').concat(esc(opName), ". Soruya dokun, çözümü gör.</p>") : "", '\n    <div class="row">').concat(r.next_id ? '<a class="btn primary" href="#/yaris/duello/'.concat(r.next_id, '">Rövanşa geç</a>') : both ? '<button class="btn primary" data-act="du-rematch">Rövanş</button>' : "", '<button class="btn" data-act="du-open">Yeni düello</button><a class="btn" href="#/yaris">Yarış</a></div>');
}
function duMain() {
  if (DU.err && !DU.row) return '<p class="err">'.concat(esc(DU.err), '</p><div class="row"><a class="btn" href="#/yaris">Yarış</a></div>');
  if (!DU.row) return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Düello yükleniyor…</span></div>';
  const r = DU.row, me = duMe();
  if (!me) return '<p class="err">Bu düelloda değilsin.</p>';
  if (r.status === "abandoned") return emptyBlock("Bu düello iptal edildi", "Yeni bir düello açabilirsin.", '<button class="btn primary" data-act="du-open">Yeni düello</button>');
  const body = duN(r, me) >= 5 && !DU.q ? duDone() : duPlay();
  return '<div class="du-score" id="du-score">'.concat(duScoreHTML(), "</div>").concat(DU.q ? "" : duWaitBox()).concat(body);
}
function duSheet() {
  if (!Cloud.uid) {
    toast("Düello için hesabına giriş yap.");
    ACT["need-login"]();
    return;
  }
  const box = openSheet("Arkadaşınla düello", '<p class="hint">Bir düello aç, kodu arkadaşına gönder. İkiniz de aynı 5 soruyu çözersiniz; aynı anda oynamanız gerekmez.</p>\n    <h3 class="f-h">Dersler</h3><div class="chips">'.concat(QZ_CATS.map(([k, n], i) => '<label class="fchip"><input type="radio" name="du-c" value="'.concat(k, '"').concat(i === 0 ? " checked" : "", "><span>").concat(n, "</span></label>")).join(""), '</div>\n    <div class="row"><button class="btn primary" id="du-new">Düello aç</button></div>\n    <h3 class="f-h">Koda katıl</h3><div class="row"><input id="du-code" class="input" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="Örn. K7PM2Q" style="max-width:180px"><button class="btn" id="du-join">Katıl</button></div>\n    <p class="err" id="du-e" role="alert"></p>'));
  const err = $("#du-e", box);
  $("#du-new", box).addEventListener("click", (e) => __async(this, null, function* () {
    const b = e.currentTarget;
    b.disabled = true;
    try {
      const d = qzRow(yield Cloud.rpc("duel_new", { p_cat: $('input[name="du-c"]:checked', box).value }));
      closeSheet();
      QZ.list = null;
      go("#/yaris/duello/" + d.id);
    } catch (x) {
      err.textContent = x.message || "Düello açılamadı.";
      b.disabled = false;
    }
  }));
  const join = () => __async(this, null, function* () {
    const c = $("#du-code", box).value.trim().toUpperCase();
    if (c.length < 6) {
      err.textContent = "Kod 6 haneli.";
      return;
    }
    try {
      const d = qzRow(yield Cloud.rpc("duel_join", { p_code: c }));
      closeSheet();
      QZ.list = null;
      go("#/yaris/duello/" + d.id);
    } catch (x) {
      err.textContent = x.message || "Katılamadın.";
    }
  });
  $("#du-join", box).addEventListener("click", join);
  $("#du-code", box).addEventListener("keydown", (e) => {
    if (e.key === "Enter") join();
  });
}
function duList() {
  return __async(this, null, function* () {
    if (!Cloud.uid || QZ.listBusy) return;
    QZ.listBusy = true;
    try {
      QZ.list = (yield Cloud.rpc("duel_list")) || [];
    } catch (e) {
      QZ.list = QZ.list || [];
    }
    QZ.listAt = Date.now();
    QZ.listBusy = false;
    qzPaint();
  });
}
function duRow(x) {
  const me = x.p1 === Cloud.uid ? 1 : 2, op = me === 1 ? 2 : 1, opName = op === 1 ? x.p1_name : x.p2_name, mn = x["n" + me], on = x["n" + op], ms = x["s" + me], os = x["s" + op];
  const s = x.status === "done" ? (ms > os ? '<span class="c-ok">Kazandın</span>' : ms < os ? '<span class="c-bad">Kaybettin</span>' : "Berabere") + " · ".concat(ms, "–").concat(os) : mn < 5 ? "<strong>Sıra sende</strong> · ".concat(mn, "/5").concat(x.status === "waiting" ? " · kod " + esc(x.code) : "") : x.status === "waiting" ? "Arkadaşın bekleniyor · kod " + esc(x.code) : "Rakibin oynuyor · ".concat(on, "/5");
  return '<li><a class="room-row" href="#/yaris/duello/'.concat(x.id, '"><span class="cl-b"><strong>').concat(esc(opName || "Bekleniyor"), "</strong><span>").concat(s, " · ").concat(esc(qzCat(x.cat)), "</span></span>").concat(I.next, "</a></li>");
}
function qzHub() {
  qzTurn();
  const games = typeof oyCards === "function" ? '<section class="block"><div class="block-head"><h2>Mini oyunlar</h2><a class="link sm" href="#/oyun">Hepsi</a></div>'.concat(oyCards(), "</section>") : "";
  if (!Cloud.uid) return '<section class="c-hero qz-hero"><span class="c-hero-k qz-k" aria-hidden="true">'.concat(QZ_BOLT, "</span><h1>Yarış</h1><p>Her gün bir soru, arkadaşlarınla sıralama ve 5 soruluk düellolar.</p></section>") + qzLogin("Günün sorusu ve düello") + games;
  qzStatus();
  if (QZ.list == null || Date.now() - QZ.listAt > 5e3) duList();
  if (!QZ.board || Date.now() - QZ.boardAt > 6e4) {
    QZ.boardAt = Date.now();
    qzBoard();
  }
  const s = QZ.st, list = QZ.list || [];
  const open = list.filter((x) => x.status !== "done"), done = list.filter((x) => x.status === "done").slice(0, 8);
  const wins = list.filter((x) => x.status === "done" && x["s" + (x.p1 === Cloud.uid ? 1 : 2)] > x["s" + (x.p1 === Cloud.uid ? 2 : 1)]).length;
  return '<section class="c-hero qz-hero"><span class="c-hero-k qz-k" aria-hidden="true">'.concat(QZ_BOLT, '</span>\n    <h1>Yarış</h1><p>Her gün bir soru, arkadaşlarınla sıralama ve 5 soruluk düellolar.</p>\n    <div class="row"><a class="btn primary" href="#/yaris/gunun">').concat(s && s.answered ? "Günün sorusu: sonucun" : "Günün sorusunu çöz", '</a><button class="btn" data-act="du-open">Düello aç</button></div></section>\n  <section class="block"><div class="block-head"><h2>Günün sorusu</h2>').concat(s && s.streak ? '<span class="pill on">'.concat(I.flame, "<span><strong>").concat(s.streak, "</strong> günlük seri</span></span>") : "", "</div>\n    ").concat(s ? '<p class="hint">'.concat(esc(s.subject)).concat(s.topic ? ", " + esc(s.topic) : "", " · ").concat(s.solvers ? "".concat(s.solvers, " kişi çözdü, %").concat(qzPct(s.corrects, s.solvers), " doğru") : "henüz kimse çözmedi", "</p>") : "", "\n    ").concat(qzBoardHTML(8), '</section>\n  <section class="block"><div class="block-head"><h2>Düellolar</h2>').concat(wins ? '<span class="hint">'.concat(wins, " galibiyet</span>") : "", "</div>\n    ").concat(list.length ? '<ul class="rooms">'.concat(open.concat(done).map(duRow).join(""), "</ul>") : QZ.list ? '<div class="c-cards"><button class="c-card" data-act="du-open"><span class="c-ic">'.concat(I.rooms, "</span><span><strong>İlk düellonu aç</strong><span>Kodu arkadaşına gönder; aynı 5 soruyu çözün, hızlı ve doğru olan kazanır.</span></span></button></div>") : '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Yükleniyor…</span></div>', "\n  </section>").concat(games);
}
function qzMain() {
  const [kind] = (route.arg || "").split("/");
  if (kind === "gunun") return qzDaily();
  if (kind === "duello") return duMain();
  return "";
}
function quizView() {
  const [kind, arg] = (route.arg || "").split("/");
  if (!kind) return qzHub();
  if (!Cloud.uid) return '<header class="page-head slim"><a class="back" href="#/yaris">'.concat(I.back, "Yarış</a></header>") + qzLogin(kind === "gunun" ? "Günün sorusunu çözmek" : "Düello");
  if (kind === "katil") {
    if (DU.joining !== arg) {
      DU.joining = arg;
      Cloud.rpc("duel_join", { p_code: arg }).then((d) => {
        d = qzRow(d);
        QZ.list = null;
        location.replace("#/yaris/duello/" + d.id);
      }, (e) => {
        toast(e.message || "Düelloya katılamadın.");
        location.replace("#/yaris");
      }).then(() => {
        DU.joining = null;
      });
    }
    return '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Düelloya katılıyorsun…</span></div>';
  }
  if (kind === "duello" && DU.id !== arg) duOpen(arg);
  const title = kind === "gunun" ? "Günün sorusu" : "Düello";
  return '<header class="page-head slim"><a class="back" href="#/yaris">'.concat(I.back, 'Yarış</a></header><h1 class="page-title">').concat(title, '</h1><div id="qz-main">').concat(qzMain(), "</div>");
}
quizView.after = () => {
  if (DU.q && !DU.rev && route.page === "yaris") duTimer();
  if (QZ.q) qzTick();
};
VIEWS.yaris = quizView;
window.addEventListener("hashchange", () => {
  if (!/^#\/yaris\/duello\//.test(location.hash)) {
    duLeave();
    DU.id = null;
    DU.row = null;
    DU.q = null;
    DU.rev = null;
    DU.res = null;
  }
  if (!/^#\/yaris\/gunun/.test(location.hash)) clearInterval(QZ.tick);
});
Object.assign(ACT, {
  "qz-start": () => qzStart(),
  "qz-pick": (el) => {
    if (QZ.sending) return;
    QZ.pick = Number(el.dataset.i);
    qzPaint();
  },
  "qz-send": () => qzSend(),
  "qz-reload": () => {
    QZ.err = "";
    qzStatus(true);
  },
  "qz-board": () => {
    QZ.board = null;
    qzPaint();
    qzBoard();
  },
  "qz-share": (el) => qzShare(el.dataset.t),
  "qz-wrong": (el) => {
    const s = QZ.st;
    if (!s || !s.q || typeof newNote !== "function") return;
    ntSave(newNote("wrong", { title: "Günün sorusu: " + (s.topic || s.subject), body: qzWrongText(s.q, s.choices, s.answer, s.expl), subject: s.subject || "", topic: s.topic || "", reason: "" }), true);
    el.disabled = true;
    el.textContent = "Yanlış defterine eklendi";
    toast("Yarın tekrar soracağım.");
  },
  "du-open": () => duSheet(),
  "du-pick": (el) => duAnswer(Number(el.dataset.i)),
  "du-next": () => duNext(),
  "du-share": (el) => qzShare(el.dataset.t),
  "du-cancel": () => __async(this, null, function* () {
    try {
      yield Cloud.rpc("duel_cancel", { p_id: DU.id });
    } catch (e) {
    }
    QZ.list = null;
    go("#/yaris");
  }),
  "du-rematch": (el) => __async(this, null, function* () {
    el.disabled = true;
    try {
      const d = qzRow(yield Cloud.rpc("duel_rematch", { p_id: DU.id }));
      DU.forward = d.id;
      QZ.list = null;
      go("#/yaris/duello/" + d.id);
    } catch (e) {
      toast(e.message || "Rövanş açılamadı.");
      el.disabled = false;
    }
  })
});
