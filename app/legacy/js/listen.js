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
const TTS = {
  on: false,
  playing: false,
  items: [],
  i: 0,
  j: 0,
  tok: 0,
  voice: null,
  warned: false,
  slug: "",
  rate() {
    try {
      return Number(localStorage.getItem("dersozetim.tts.rate")) || 1;
    } catch (e) {
      return 1;
    }
  },
  setRate(r) {
    try {
      localStorage.setItem("dersozetim.tts.rate", String(r));
    } catch (e) {
    }
  }
};
const TTS_RATES = [0.8, 1, 1.2, 1.5];
const ttsOk = () => "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
function ttsSay(t, formula) {
  t = String(t || "").replace(/²/g, " kare").replace(/³/g, " küp").replace(/√/g, "karekök ").replace(/π/g, "pi").replace(/Δ/g, "delta ").replace(/≈/g, " yaklaşık ").replace(/≤/g, " küçük eşit ").replace(/≥/g, " büyük eşit ").replace(/≠/g, " eşit değil ").replace(/→|⇒/g, ", ").replace(/°C/g, " santigrat derece").replace(/°/g, " derece").replace(/%\s?(\d)/g, "yüzde $1");
  if (formula) t = t.replace(/\s*=\s*/g, " eşittir ").replace(/\s*[·×*]\s*/g, " çarpı ").replace(/\s*\/\s*/g, " bölü ").replace(/\s*\+\s*/g, " artı ").replace(/\s+[−-]\s+/g, " eksi ").replace(/\^\s*(\w+)/g, " üssü $1");
  return t.replace(/\s+/g, " ").trim();
}
function ttsChunks(t) {
  const out = [];
  (t.match(/[^.!?;:]+[.!?;:]*\s*/g) || [t]).forEach((s) => {
    s = s.trim();
    if (!s) return;
    while (s.length > 220) {
      let k = s.lastIndexOf(",", 220);
      if (k < 60) k = s.lastIndexOf(" ", 220);
      if (k < 60) k = 220;
      out.push(s.slice(0, k + 1).trim());
      s = s.slice(k + 1).trim();
    }
    if (s) out.push(s);
  });
  return out;
}
function ttsCollect() {
  const art = document.querySelector(".reader article.d");
  if (!art) return [];
  const items = [], add = (el, text, formula) => {
    const parts = ttsChunks(ttsSay(text, formula));
    if (parts.length) items.push({ el, parts });
  };
  art.querySelectorAll(".d-title, .d-one, h2, .d-sec h3, p, li, .d-f, .d-term").forEach((el) => {
    if (el.closest("details") || el.closest(".d-course") || el.matches(".d-src, .d-rel, .d-course")) return;
    if (el.matches("li") && el.querySelector("p")) return;
    if (el.matches(".d-f")) {
      const n = el.querySelector(".d-f-name"), f = el.querySelector(".d-f-eq"), o = el.querySelector(".d-f-note");
      add(el, (n ? n.textContent + ": " : "") + (f ? f.textContent : "") + ".", true);
      if (o) items[items.length - 1] && items[items.length - 1].parts.push(...ttsChunks(ttsSay(o.textContent)));
      return;
    }
    if (el.matches(".d-term")) {
      const dt = el.querySelector("dt"), dd = el.querySelector("dd");
      add(el, (dt ? dt.textContent : "") + ": " + (dd ? dd.textContent : ""));
      return;
    }
    if (el.matches("h3")) {
      const t = el.querySelector(".d-ttl");
      add(el, (t ? t.textContent : el.textContent) + ".");
      return;
    }
    if (el.matches(".d-q p.q")) {
      add(el, "Soru: " + el.textContent);
      return;
    }
    if (el.matches("h2, .d-title")) {
      add(el, el.textContent + ".");
      return;
    }
    add(el, el.textContent);
  });
  return items;
}
function ttsPickVoice() {
  const vs = speechSynthesis.getVoices().filter((v) => /^tr([-_]|$)/i.test(v.lang));
  TTS.voice = vs.find((v) => v.localService && !/compact/i.test(v.name)) || vs.find((v) => /google|natural|neural|yelda|seda|emel|tolga/i.test(v.name)) || vs[0] || null;
  return TTS.voice;
}
function ttsStart(fromEl) {
  return __async(this, null, function* () {
    if (!ttsOk()) {
      toast("Bu tarayıcı sesli okumayı desteklemiyor.");
      return;
    }
    try {
      speechSynthesis.cancel();
      const u0 = new SpeechSynthesisUtterance(" ");
      u0.volume = 0;
      speechSynthesis.speak(u0);
    } catch (e) {
    }
    if (!speechSynthesis.getVoices().length) yield new Promise((r) => {
      const t = setTimeout(r, 1500);
      speechSynthesis.addEventListener("voiceschanged", () => {
        clearTimeout(t);
        r();
      }, { once: true });
    });
    if (!ttsPickVoice() && !TTS.warned) {
      TTS.warned = true;
      toast('Cihazında Türkçe ses bulunamadı; varsayılan sesle okunuyor. Telefon ayarlarından "Metin okuma" dilini Türkçe yapabilirsin.');
    }
    TTS.items = ttsCollect();
    if (!TTS.items.length) {
      toast("Okunacak bir şey bulunamadı.");
      return;
    }
    TTS.on = true;
    TTS.slug = route.arg;
    TTS.i = 0;
    TTS.j = 0;
    if (fromEl) {
      const k = TTS.items.findIndex((x) => x.el === fromEl || x.el.contains(fromEl));
      if (k >= 0) TTS.i = k;
    }
    ttsPlay();
  });
}
function ttsPlay() {
  speechSynthesis.cancel();
  const tok = ++TTS.tok;
  TTS.playing = true;
  ttsBar();
  ttsMark();
  const it = TTS.items[TTS.i];
  if (!it) {
    ttsStop();
    toast("Özet bitti.");
    return;
  }
  const u = new SpeechSynthesisUtterance(it.parts[TTS.j]);
  u.lang = TTS.voice ? TTS.voice.lang : "tr-TR";
  if (TTS.voice) {
    try {
      u.voice = TTS.voice;
    } catch (e) {
    }
  }
  u.rate = TTS.rate();
  u.pitch = 1;
  u.onend = () => {
    if (tok !== TTS.tok || !TTS.playing) return;
    TTS.j++;
    if (TTS.j >= it.parts.length) {
      TTS.i++;
      TTS.j = 0;
    }
    ttsPlay();
  };
  u.onerror = (e) => {
    if (tok !== TTS.tok || !TTS.playing) return;
    if (e && (e.error === "interrupted" || e.error === "canceled")) return;
    TTS.j++;
    if (TTS.j >= it.parts.length) {
      TTS.i++;
      TTS.j = 0;
    }
    setTimeout(() => {
      if (tok === TTS.tok) ttsPlay();
    }, 50);
  };
  setTimeout(() => {
    if (tok === TTS.tok) speechSynthesis.speak(u);
  }, 60);
}
function ttsPause() {
  TTS.playing = false;
  TTS.tok++;
  speechSynthesis.cancel();
  ttsBar();
}
function ttsStop() {
  TTS.on = false;
  TTS.playing = false;
  TTS.tok++;
  if (ttsOk()) speechSynthesis.cancel();
  $$(".tts-on").forEach((e) => e.classList.remove("tts-on"));
  const b = document.getElementById("tts-bar");
  if (b) b.remove();
  document.body.classList.remove("tts-open");
  const btn = document.querySelector('[data-act="tts-start"]');
  if (btn) btn.hidden = false;
}
function ttsMark() {
  $$(".tts-on").forEach((e) => e.classList.remove("tts-on"));
  const it = TTS.items[TTS.i];
  if (!it || !it.el.isConnected) return;
  it.el.classList.add("tts-on");
  const r = it.el.getBoundingClientRect();
  if (r.top < 70 || r.bottom > innerHeight - 160) it.el.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
function ttsBar() {
  let b = document.getElementById("tts-bar");
  if (!b) {
    b = document.createElement("div");
    b.id = "tts-bar";
    b.className = "tts-bar";
    b.setAttribute("role", "region");
    b.setAttribute("aria-label", "Sesli okuma");
    document.body.appendChild(b);
    document.body.classList.add("tts-open");
  }
  const btn = document.querySelector('[data-act="tts-start"]');
  if (btn) btn.hidden = true;
  const n = TTS.items.length, sec = (() => {
    for (let k = Math.min(TTS.i, n - 1); k >= 0; k--) {
      const el = TTS.items[k].el;
      if (el.matches("h2, h3, .d-title")) return el.querySelector(".d-ttl") ? el.querySelector(".d-ttl").textContent : el.textContent;
    }
    return "";
  })();
  b.innerHTML = '<button class="tts-b main" data-act="'.concat(TTS.playing ? "tts-pause" : "tts-play", '" aria-label="').concat(TTS.playing ? "Duraklat" : "Devam et", '">').concat(TTS.playing ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7Z" style="fill:currentColor"/></svg>', '</button>\n    <button class="tts-b" data-act="tts-prev" aria-label="Önceki paragraf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M18 5l-9 7 9 7Z"/></svg></button>\n    <button class="tts-b" data-act="tts-next" aria-label="Sonraki paragraf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M6 5l9 7-9 7Z"/></svg></button>\n    <span class="tts-t"><strong>').concat(esc(sec || "Özet"), '</strong><span class="tts-p"><span style="width:').concat(n ? Math.round(TTS.i / n * 100) : 0, '%"></span></span></span>\n    <button class="tts-r" data-act="tts-rate" aria-label="Okuma hızı">').concat(String(TTS.rate()).replace(".", ","), 'x</button>\n    <button class="tts-b" data-act="tts-stop" aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>');
}
function ttsJump(d) {
  if (!TTS.on) return;
  TTS.i = Math.max(0, Math.min(TTS.items.length - 1, TTS.i + d));
  TTS.j = 0;
  ttsPlay();
}
topicView.after = () => {
  if (!TTS.on || route.arg !== TTS.slug) return;
  const i = TTS.i;
  TTS.items = ttsCollect();
  TTS.i = Math.min(i, Math.max(0, TTS.items.length - 1));
  ttsBar();
  ttsMark();
};
window.addEventListener("hashchange", () => {
  if (TTS.on && !(route.page === "konu" && route.arg === TTS.slug)) ttsStop();
});
document.addEventListener("click", (e) => {
  if (!TTS.on || e.target.closest("details, summary, button, a, input, #tts-bar")) return;
  const el = e.target.closest(".reader article.d *");
  if (!el) return;
  const k = TTS.items.findIndex((x) => x.el === el || x.el.contains(el) || el.contains(x.el));
  if (k >= 0) {
    TTS.i = k;
    TTS.j = 0;
    ttsPlay();
  }
});
Object.assign(ACT, {
  "tts-start": () => ttsStart(),
  "tts-play": () => {
    if (!TTS.items[TTS.i] || !TTS.items[TTS.i].el.isConnected) {
      ttsStart();
      return;
    }
    ttsPlay();
  },
  "tts-pause": () => ttsPause(),
  "tts-stop": () => ttsStop(),
  "tts-prev": () => ttsJump(-1),
  "tts-next": () => ttsJump(1),
  "tts-rate": () => {
    const r = TTS.rate(), k = TTS_RATES.indexOf(r);
    TTS.setRate(TTS_RATES[(k + 1) % TTS_RATES.length]);
    if (TTS.playing) ttsPlay();
    else ttsBar();
  }
});
