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
const MASCOT = { name: "Kebelek" };
function mascotSVG(mood, size) {
  mood = mood || "ok";
  const ink = "#2A1D52";
  const eyes = mood === "happy" ? '<path class="m-eye" d="M44 57q5-6 10 0M66 57q5-6 10 0" fill="none" stroke="'.concat(ink, '" stroke-width="3" stroke-linecap="round"/>') : mood === "sleepy" ? '<path class="m-eye" d="M44 57h10M66 57h10" stroke="'.concat(ink, '" stroke-width="3" stroke-linecap="round"/>') : '<g class="m-eye"><circle cx="49" cy="56" r="4.6" fill="'.concat(ink, '"/><circle cx="71" cy="56" r="4.6" fill="').concat(ink, '"/><circle cx="50.7" cy="54.2" r="1.6" fill="#fff"/><circle cx="72.7" cy="54.2" r="1.6" fill="#fff"/></g>');
  const mouth = mood === "sleepy" ? '<ellipse cx="60" cy="72" rx="3.4" ry="2.6" fill="'.concat(ink, '"/>') : mood === "think" ? '<path d="M54.5 72.5q5.5-2.5 11 1" fill="none" stroke="'.concat(ink, '" stroke-width="2.7" stroke-linecap="round"/>') : '<path d="M52 70q8 7.5 16 0" fill="none" stroke="'.concat(ink, '" stroke-width="2.9" stroke-linecap="round"/>');
  const kanat = '<path d="M56 62C49 32 27 10 11 14-3 18 0 45 13 57c10 9 27 13 43 10Z" fill="var(--m-wing,#B9A2FF)"/>\n      <path d="M57 68C41 63 20 67 14 80c-6 14 6 28 19 24 13-4 22-19 26-31Z" fill="var(--m-wing2,#FFC94D)"/>\n      <path d="M50 56C44 38 29 23 17 24 8 26 10 43 19 50c8 6 20 8 31 6Z" class="m-ns" fill="#fff" opacity=".32"/>\n      <circle class="m-ns" cx="21" cy="33" r="5.5" fill="#FF8FB8"/><circle class="m-ns" cx="33" cy="45" r="3.6" fill="#fff" opacity=".85"/><circle class="m-ns" cx="27" cy="87" r="5" fill="#fff" opacity=".7"/>';
  return '<svg class="mascot m-'.concat(mood, '" viewBox="0 0 120 124" style="width:').concat(size || 72, "px;height:").concat(Math.round((size || 72) * 124 / 120), 'px" role="img" aria-label="').concat(MASCOT.name, '">\n    <ellipse class="m-ns" cx="60" cy="120" rx="24" ry="3.5" fill="var(--m-shadow,rgba(60,40,140,.14))"/>\n    <g class="m-wing">').concat(kanat, '<g transform="matrix(-1 0 0 1 120 0)">').concat(kanat, '</g></g>\n    <path d="M52 34C49 22 42 15 34 13M68 34C71 22 78 15 86 13" fill="none" stroke="var(--m-ant,#5B3FC0)" stroke-width="3" stroke-linecap="round"/>\n    <circle cx="33" cy="12.5" r="4.2" fill="#FFC94D"/><circle cx="87" cy="12.5" r="4.2" fill="#FFC94D"/>\n    <path d="M49 76c-2 16 3 33 11 39 8-6 13-23 11-39Z" fill="var(--m-shade,#6A4BD6)"/>\n    <path d="M49.6 89q10.4 5 20.8 0M51.8 100q8.2 4 16.4 0" fill="none" stroke="#C9B8FF" stroke-width="2.6" stroke-linecap="round"/>\n    <circle cx="60" cy="57" r="27" fill="var(--m-body,#8C6CF0)"/>\n    <ellipse class="m-ns" cx="46" cy="39.5" rx="7" ry="3.8" transform="rotate(-32 46 39.5)" fill="#fff" opacity=".42"/>\n    <ellipse class="m-ns" cx="39.5" cy="66.5" rx="4.6" ry="3.2" fill="#FF9EC0" opacity=".7"/><ellipse class="m-ns" cx="80.5" cy="66.5" rx="4.6" ry="3.2" fill="#FF9EC0" opacity=".7"/>\n    <g fill="none" stroke="').concat(ink, '" stroke-width="2.4"><circle cx="49" cy="56" r="9.6" fill="rgba(255,255,255,.62)"/><circle cx="71" cy="56" r="9.6" fill="rgba(255,255,255,.62)"/><path d="M58.5 55q1.5-1.4 3 0"/></g>\n    ').concat(eyes).concat(mouth, "\n  </svg>");
}
function mascotMood() {
  const h = (/* @__PURE__ */ new Date()).getHours(), di = todayIdx(), w = DB.week(thisWeek());
  const ts = w ? w.tasks.filter((t) => t.day === di) : [];
  if (ts.length && ts.every((t) => t.done)) return "happy";
  if (h >= 23 || h < 6) return "sleepy";
  return "ok";
}
function todayTopics() {
  const w = DB.week(thisWeek()), di = todayIdx(), seen = /* @__PURE__ */ new Set(), out = [];
  (w ? w.tasks.filter((t) => t.day === di) : []).forEach((t) => {
    if (!t.topic) return;
    const slug = topicSlug(t.subject, t.topic);
    if (seen.has(slug)) return;
    seen.add(slug);
    out.push({ slug, subject: t.subject, name: t.topic, done: t.done, sum: sumFor(slug) });
  });
  return out;
}
const joinTr = (a) => a.length < 2 ? a[0] || "" : a.slice(0, -1).join(", ") + " ve " + a[a.length - 1];
function mascotLines() {
  const p = DB.d.profile, di = todayIdx(), w = DB.week(thisWeek());
  const ts = w ? w.tasks.filter((t) => t.day === di) : [];
  const tops = todayTopics(), open = ts.filter((t) => !t.done);
  const h = (/* @__PURE__ */ new Date()).getHours();
  const name = p.name ? firstName(p.name) : "";
  if (!ts.length) {
    const tom = w ? w.tasks.filter((t) => t.day === (di + 1) % 7 && t.topic) : [];
    if (w && w.tasks.length) return ["Bugün programında görev yok".concat(name ? ", " + name : "", "."), tom.length ? "Yarın ".concat(joinTr(tom.slice(0, 2).map((t) => t.topic)), " var; istersen bugün özetine bir göz at.") : "Dinlen, ya da geçen haftanın yanlışlarına dön."];
    return ["Bu hafta için programın yok.", Cloud.school.some((m) => m.role === "student") ? "Hocan programı yükleyince burada göreceksin. O zamana kadar kendi planını yapabilirsin." : "Excel programını yükle ya da birlikte bir plan yapalım."];
  }
  if (!open.length) return ["Bugünkü ".concat(ts.length, " görevin hepsi bitti").concat(name ? ", " + name : "", "!"), "Yarın da böyle devam. Yatmadan önce 5 dakika bugünün konularını hatırlamak kalıcılığı artırır."];
  const lines = [];
  if (tops.length) lines.push("Bugün ".concat(tops.length === 1 ? "konun" : "konuların", ": ").concat(joinTr(tops.slice(0, 3).map((t) => t.name))).concat(tops.length > 3 ? " ve " + (tops.length - 3) + " konu daha" : "", "."));
  else lines.push("Bugün ".concat(ts.length, " görevin var."));
  const first = open[0];
  const fs = first.topic && sumFor(topicSlug(first.subject, first.topic));
  if (h < 12) lines.push(fs ? "Başlamadan ".concat(first.topic, " özetine 5 dakika göz at, sonra soruya geç.") : "İlk iş: ".concat(sentence(first.label || first.text), "."));
  else if (h < 19) lines.push(open.length === ts.length ? "Daha başlamadık. ".concat(sentence(first.label || first.text), " ile açalım mı?") : "".concat(ts.length - open.length, " görev bitti, ").concat(open.length, " kaldı. Sıradaki: ").concat(sentence(first.label || first.text), "."));
  else lines.push("Akşam oldu; ".concat(open.length, " görev kaldı. Hepsine yetişmezse en az ").concat(first.topic || "ilk görevi", " bitir."));
  return lines;
}
function mascotCard(say) {
  const tops = todayTopics().filter((t) => t.sum);
  const qs = tops.reduce((a, t) => a + (t.sum.summary.questions || []).length, 0);
  const lines = say || mascotLines();
  const wd = typeof NT !== "undefined" ? NT.due().length : 0;
  if (wd) lines.push("Yanlış defterinde bugün ".concat(wd, " soru seni bekliyor."));
  const sim = typeof simsFor === "function" ? todayTopics().map((t) => [t, simsFor(t.slug)[0]]).find((x) => x[1]) : null;
  if (sim) lines.push("".concat(sim[0].name, " için laboratuvarda bir deney var: ").concat(sim[1].title, ". Kurcalayınca daha iyi oturur."));
  return '<section class="mascot-card" aria-label="'.concat(MASCOT.name, '">\n    <div class="mc-face">').concat(mascotSVG(mascotMood(), 76), '</div>\n    <div class="mc-b">\n      <p class="mc-name">').concat(MASCOT.name, '</p>\n      <div class="bubble">').concat(lines.map((l) => "<p>".concat(esc(l), "</p>")).join(""), '</div>\n      <div class="mc-acts">\n        ').concat(tops.length ? '<button class="mc-btn" data-act="m-topics">Konuları hatırlat</button>' : "", "\n        ").concat(qs ? '<button class="mc-btn" data-act="m-quiz">Beni sına</button>' : "", "\n        ").concat(wd ? '<button class="mc-btn" data-act="m-wrongs">Yanlışları tekrar et</button>' : "", "\n        ").concat(sim ? '<a class="mc-btn" href="#/lab/'.concat(sim[1].id, '">Deneyi aç</a>') : "", "\n        ").concat(Cloud.uid ? '<label class="mc-btn" for="qs-file">Fotoğraflı soru</label><input type="file" id="qs-file" accept="image/*" hidden>' : "", '\n        <button class="mc-btn" data-act="m-chat">Sor</button>\n      </div>\n    </div>\n  </section>');
}
function mTopicsSheet() {
  const tops = todayTopics().filter((t) => t.sum);
  openSheet("Bugünün konuları", '<div class="m-head">'.concat(mascotSVG("ok", 44), "<p>Her konudan en önemli birkaç şey. Ayrıntı için özeti aç.</p></div>\n    ").concat(tops.map((t) => {
    const s = t.sum.summary || {};
    const pts = (s.formulas || []).slice(0, 2).map((f) => typeof f === "string" ? f : (f.name ? f.name + ": " : "") + (f.formula || f.f || "")).concat((s.mistakes || []).slice(0, 2).map((m) => "Dikkat: " + m));
    return '<article class="m-topic" style="--c:'.concat(subjColor(t.subject), '">\n        <p class="m-t">').concat(chip(t.subject), "<strong>").concat(esc(t.name), "</strong></p>\n        ").concat(s.oneLiner ? "<p>".concat(esc(s.oneLiner), "</p>") : "", "\n        ").concat(pts.length ? "<ul>".concat(pts.map((x) => "<li>".concat(esc(x), "</li>")).join(""), "</ul>") : "", '\n        <a class="tlink" href="#/konu/').concat(encodeURIComponent(t.slug), '">Özeti aç</a>').concat(typeof simsFor === "function" ? simsFor(t.slug).map((x) => ' <a class="tlink" href="#/lab/'.concat(x.id, '">Deney: ').concat(esc(x.title), "</a>")).join("") : "", "\n      </article>");
  }).join("")));
}
const SINA = "dersozetim.sina";
const snRead = () => {
  try {
    return JSON.parse(localStorage.getItem(SINA) || "{}");
  } catch (e) {
    return {};
  }
};
function snMark(k, at) {
  const s = snRead();
  s[k] = at;
  const ks = Object.keys(s);
  if (ks.length > 500) ks.sort((a, b) => s[a] - s[b]).slice(0, ks.length - 500).forEach((x) => delete s[x]);
  try {
    localStorage.setItem(SINA, JSON.stringify(s));
  } catch (e) {
  }
}
function mQuizSheet() {
  const tops = todayTopics().filter((t) => t.sum);
  const qs = [];
  tops.forEach((t) => (t.sum.summary.questions || []).forEach((q, n) => qs.push({ k: t.slug + "#" + n, q: q.q, a: q.a, topic: t.name, subject: t.subject })));
  for (let i2 = qs.length - 1; i2 > 0; i2--) {
    const j = Math.floor(Math.random() * (i2 + 1));
    [qs[i2], qs[j]] = [qs[j], qs[i2]];
  }
  const seen = snRead();
  qs.sort((a, b) => (seen[a.k] || 0) - (seen[b.k] || 0));
  const list = qs.slice(0, 6), miss = /* @__PURE__ */ new Set();
  let i = 0, ok = 0;
  const box = openSheet("Kebelek soruyor", '<div id="mq"></div>');
  const paint = () => {
    const el = $("#mq", box);
    if (i >= list.length) {
      el.innerHTML = '<div class="m-head">'.concat(mascotSVG(ok >= list.length * 0.7 ? "happy" : "think", 52), "<p><strong>").concat(list.length, " sorudan ").concat(ok, " tanesini bildin.</strong> ").concat(miss.size ? "Tekrar bakman gerekenler: " + esc(joinTr(Array.from(miss))) + "." : "Bugünün konuları sağlam görünüyor.", '</p></div>\n        <div class="row"><button class="btn primary" id="mq-again">Yeniden sor</button></div>');
      $("#mq-again", box).addEventListener("click", () => {
        closeSheet();
        mQuizSheet();
      });
      return;
    }
    const q = list[i];
    snMark(q.k, Date.now());
    el.innerHTML = '<p class="hint">'.concat(i + 1, "/").concat(list.length, " · ").concat(esc(q.subject), ", ").concat(esc(q.topic), '</p>\n      <p class="mq-q">').concat(esc(q.q), '</p>\n      <div class="mq-a" id="mq-a" hidden><p>').concat(esc(q.a), '</p></div>\n      <div class="row" id="mq-c"><button class="btn primary" id="mq-show">Cevabı göster</button></div>');
    $("#mq-show", box).addEventListener("click", () => {
      $("#mq-a", box).hidden = false;
      $("#mq-c", box).innerHTML = '<button class="btn primary" id="mq-y">Bildim</button><button class="btn" id="mq-n">Tekrar bakmalıyım</button>';
      $("#mq-y", box).addEventListener("click", () => {
        ok++;
        i++;
        paint();
      });
      $("#mq-n", box).addEventListener("click", () => {
        miss.add(q.topic);
        snMark(q.k, 1);
        i++;
        paint();
      });
    });
  };
  paint();
}
const mChat = { msgs: [] };
function mChatSheet() {
  const tops = todayTopics();
  const ctx = tops.map((t) => "".concat(t.subject, " - ").concat(t.name).concat(t.sum && t.sum.summary.oneLiner ? ": " + t.sum.summary.oneLiner : "")).join("\n");
  const sys = "Sen Kebelek'sin: Ders Özetim uygulamasının maskotu, mor kanatlı, gözlüklü bir kelebek. YKS'ye hazırlanan bir öğrenciye Türkçe, kısa (en fazla 5 cümle), sıcak ve net cevaplar verirsin. Bilmediğin bir şeyi uydurmazsın; emin değilsen ders kitabına bakmasını söylersin. Öğrencinin adı: ".concat(DB.d.profile.name || "bilinmiyor", ". Bugünün konuları:\n").concat(ctx || "Bugün konu yok.");
  if (!AI.ready()) {
    openSheet("Kebelek'e sor", '<div class="m-head">'.concat(mascotSVG("think", 52), '<p>Sohbet için bir yapay zekâ seçmen gerekiyor. Ücretsiz seçenekler var: bu cihazda çalışan model ya da Ollama.</p></div>\n      <div class="row"><a class="btn primary" href="#/asistan/ayar">Yapay zekâyı seç</a></div>\n      <p class="hint">Konuları hatırlatma ve soru sorma, yapay zekâ olmadan da çalışır.</p>'));
    return;
  }
  const box = openSheet("Kebelek'e sor", '<div class="m-chat" id="mc-log">'.concat(mChat.msgs.length ? "" : '<div class="m-head">'.concat(mascotSVG("ok", 44), "<p>Bugünün konularıyla ilgili ne sormak istersin?</p></div>"), '</div>\n    <form class="m-form" id="mc-f"><input id="mc-i" class="input" maxlength="400" placeholder="Örn. Kaldırma kuvveti neden yoğunluğa bağlı?" autocomplete="off" autofocus><button class="btn primary">Gönder</button></form>'));
  const log = $("#mc-log", box);
  const paint = () => {
    log.innerHTML = mChat.msgs.map((m) => '<p class="mc-msg '.concat(m.role, '">').concat(esc(m.content), "</p>")).join("") || log.innerHTML;
    log.scrollTop = log.scrollHeight;
  };
  if (mChat.msgs.length) paint();
  $("#mc-f", box).addEventListener("submit", (e) => __async(this, null, function* () {
    e.preventDefault();
    const inp = $("#mc-i", box), q = inp.value.trim();
    if (!q) return;
    inp.value = "";
    mChat.msgs.push({ role: "user", content: q });
    mChat.msgs.push({ role: "assistant", content: "…" });
    paint();
    const last = mChat.msgs[mChat.msgs.length - 1];
    try {
      const hist = mChat.msgs.slice(0, -1).slice(-8);
      const txt = yield AI.chat([{ role: "system", content: sys }].concat(hist), { maxTokens: 500, onText: (s) => {
        last.content = stripThink(s);
        paint();
      } });
      last.content = stripThink(txt).trim() || "Bunu cevaplayamadım, başka türlü sorar mısın?";
    } catch (err) {
      last.content = "Şu an cevap veremiyorum. Yapay zekâ ayarlarına bir bak.";
    }
    if (document.contains(log)) paint();
  }));
}
Object.assign(ACT, {
  "m-topics": () => mTopicsSheet(),
  "m-quiz": () => mQuizSheet(),
  "m-chat": () => go("#/asistan/sor")
});
