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
const PK = { lib: null, doc: null, id: "", rec: null, n: 0, oran: [], st: [], ciz: false, is: {}, ver: 0, yazT: 0, z: 1, hist: null };
const pkKim = () => Cloud.uid || "yerel";
function pdfLib() {
  return PK.lib = PK.lib || new Promise((res, rej) => {
    if (!("noModule" in HTMLScriptElement.prototype)) return rej(new Error("eski"));
    const s = document.createElement("script");
    s.type = "module";
    s.src = "vendor/pdf.min.js";
    s.onload = () => {
      const L = window.pdfjsLib;
      if (!L) return rej(new Error("eski"));
      L.GlobalWorkerOptions.workerSrc = new URL("vendor/pdf.worker.min.js", document.baseURI).href;
      res(L);
    };
    s.onerror = () => {
      s.remove();
      rej(new Error("ag"));
    };
    document.head.appendChild(s);
  }).catch((e) => {
    PK.lib = null;
    throw e;
  });
}
function pdfAc(blob) {
  return __async(this, null, function* () {
    const L = yield pdfLib(), data = new Uint8Array(yield blob.arrayBuffer()), is = L.getDocument({ data, isEvalSupported: false, useSystemFonts: true });
    is.onPassword = (ver, neden) => {
      const box = openSheet("Bu PDF şifreli", '<form id="pk-s"><label class="f-h" for="pk-si">'.concat(neden === 2 ? "Şifre yanlış, tekrar dene" : "PDF şifresi", '</label><input class="input" id="pk-si" type="password" autocomplete="off" autofocus><div class="row"><button class="btn primary">Aç</button></div></form>'));
      $("#pk-s", box).addEventListener("submit", (e) => {
        e.preventDefault();
        const v = $("#pk-si", box).value;
        closeSheet();
        ver(v);
      });
    };
    return is.promise;
  });
}
const pkHata = (e) => {
  const m = String(e && e.name + " " + e.message);
  return /eski/.test(m) ? "Tarayıcın PDF açmak için eski kalmış. Tarayıcını ya da cihazını güncelleyince açılır." : /ag\b/.test(m) ? "PDF okuyucu indirilemedi. İnternete bağlanıp tekrar dene; bir kez inince internetsiz de çalışır." : /Invalid|Missing|corrupt/i.test(m) ? "Bu dosya açılamadı. Bozuk olabilir ya da PDF değil." : /Password/i.test(m) ? "Şifre girilmediği için açılmadı." : "PDF açılamadı. Tekrar dene.";
};
function pkKur(el, c) {
  el.innerHTML = '<div class="pk" id="pk" data-pen="pdf"></div>';
  if (!el.dataset.b) {
    el.dataset.b = 1;
    ["dragover", "drop"].forEach((t) => el.addEventListener(t, (e) => {
      if (!e.dataTransfer || !Array.from(e.dataTransfer.types).includes("Files")) return;
      e.preventDefault();
      if (t === "drop" && e.dataTransfer.files[0]) pkEkle(e.dataTransfer.files[0]);
    }));
  }
  if (c.pdf) pkAc(c.pdf, c.pg || 0);
  else pkListe();
}
function pkListe(uyari) {
  return __async(this, null, function* () {
    pkBirak();
    const el = $("#pk");
    if (!el) return;
    const c = calCur();
    let l = [], yok = false;
    try {
      l = (yield Kasa.hepsi("pdf")).filter((r) => r.u === pkKim()).sort((a, b) => b.at - a.at);
    } catch (e) {
      yok = true;
    }
    if (!$("#pk")) return;
    if (c && c.pdf && !uyari) {
      c.pdf = "";
      DB.save();
    }
    el.innerHTML = '<div class="pk-l"><label class="btn primary pk-ac">'.concat(I.up || "", '<span>PDF aç</span><input type="file" id="pk-f" accept="application/pdf,.pdf" hidden></label>\n    ').concat(uyari ? '<p class="err">'.concat(esc(uyari), "</p>") : "", "\n    ").concat(l.length ? '<ul class="menu">'.concat(l.map((r) => '<li class="pk-r"><button data-act="pk-ac" data-id="'.concat(esc(r.id), '"><span>').concat(esc(r.ad), '</span><span class="mv">').concat(r.n ? r.n + " sayfa" : "").concat(r.pg ? ", " + (r.pg + 1) + ". sayfadasın" : "", '</span></button><button class="icon-btn sm ghost" data-act="pk-sil" data-id="').concat(esc(r.id), '" aria-label="').concat(esc(r.ad), ' dosyasını sil">').concat(I.close, "</button></li>")).join(""), "</ul>") : '<p class="hint">Ders notunu, soru bankanı ya da denemeni aç; üstüne kalemle yaz, takıldığın sayfayı '.concat(mAd("e"), " sor.</p>"), '\n    <p class="hint">').concat(yok ? "Tarayıcın dosya saklamaya izin vermiyor (gizli sekme olabilir). PDF açılır ama sekme kapanınca listede kalmaz." : "PDF'ler ve üstüne yazdıkların yalnız bu cihazda durur, başka yere gönderilmez.", "</p></div>");
    $("#pk-f", el).addEventListener("change", (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (f) pkEkle(f);
    });
  });
}
function pkEkle(f) {
  return __async(this, null, function* () {
    const r = yield pkKoy(f);
    if (r) pkAc(r.id, 0);
  });
}
function pkKoy(f) {
  return __async(this, null, function* () {
    if (!/pdf/i.test(f.type) && !/\.pdf$/i.test(f.name)) {
      toast("Bu bir PDF dosyası değil.");
      return null;
    }
    if (f.size > 2e8) {
      toast("Bu PDF çok büyük (en fazla 200 MB).");
      return null;
    }
    const r = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), u: pkKim(), ad: f.name.replace(/\.pdf$/i, "").slice(0, 90) || "PDF", boy: f.size, n: 0, at: Date.now(), pg: 0, blob: new Blob([f], { type: "application/pdf" }) };
    try {
      yield Kasa.yaz("pdf", r.id, r);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {
      });
    } catch (e) {
      PK.gecici = r;
      if (e && /quota/i.test(e.name + e.message)) toast("Cihazda yer az; PDF bu oturumda açık kalır ama saklanamadı.");
    }
    return r;
  });
}
function pkAc(id, pg) {
  return __async(this, null, function* () {
    pkBirak();
    const el = $("#pk"), c = calCur(), ver = ++PK.ver;
    if (!el) return;
    el.innerHTML = calBekle("PDF açılıyor…");
    let r = PK.gecici && PK.gecici.id === id ? PK.gecici : null;
    try {
      r = r || (yield Kasa.al("pdf", id));
    } catch (e) {
    }
    if (ver !== PK.ver) return;
    if (!r) return pkListe("Bu PDF bu cihazda yok. Aynı dosyayı yeniden açabilirsin.");
    let doc;
    try {
      doc = yield pdfAc(r.blob);
    } catch (e) {
      if (ver === PK.ver) pkListe(pkHata(e));
      return;
    }
    if (ver !== PK.ver || !$("#pk")) {
      doc.destroy();
      return;
    }
    const v1 = (yield doc.getPage(1)).getViewport({ scale: 1 }), cz = yield Kasa.al("cizim", id).catch(() => null);
    if (ver !== PK.ver) {
      doc.destroy();
      return;
    }
    Object.assign(PK, { doc, id, rec: r, n: doc.numPages, oran: Array(doc.numPages).fill(v1.height / v1.width), st: cz && cz.s || [], hist: { undo: [], redo: [] }, z: 1, is: {} });
    if (pg == null) pg = r.pg || 0;
    if (c) {
      c.pdf = id;
      c.pg = pg;
      DB.save();
    }
    if (r.n !== doc.numPages) {
      r.n = doc.numPages;
      pkKayit();
    }
    el.innerHTML = '<div class="pk-bar" id="pk-bar"></div><div class="pk-kalem" id="pk-kalem" hidden></div><div class="pg-sc" tabindex="0" aria-label="'.concat(esc(r.ad), '"><div class="pages pdf" id="pk-pages">').concat(Array.from({ length: PK.n }, (_, i) => '<div class="page pdf" data-pg="'.concat(i, '"><canvas class="pg-b"></canvas><canvas></canvas></div>')).join(""), "</div></div>");
    pkBar(Math.min(pg, PK.n - 1));
    penStack("pdf", {
      wrap: $("#pk-pages"),
      pane: true,
      enCok: 4,
      hist: PK.hist,
      zoomed: (z) => {
        PK.z = z;
      },
      oran: (i) => PK.oran[i],
      strokes: () => PK.st,
      set: (l) => {
        PK.st = l;
      },
      oku: () => !PK.ciz,
      alt: pkSayfa,
      changed: () => {
        if (!PK.ciz) {
          PK.ciz = true;
          pkBar();
        }
        clearTimeout(PK.yazT);
        PK.yazT = setTimeout(pkYaz, 700);
      },
      seen: (i) => {
        r.pg = i;
        const y = calCur();
        if (y) y.pg = i;
        const e = $("#pk-no");
        if (e && document.activeElement !== e) e.value = i + 1;
        clearTimeout(PK.pgT);
        PK.pgT = setTimeout(() => {
          pkKayit();
          DB.save();
        }, 1500);
      }
    });
    if (pg) requestAnimationFrame(() => {
      if (PENS.pdf) PENS.pdf.git(pg);
    });
  });
}
function pkSayfa(i, cv, w, h, q) {
  return __async(this, null, function* () {
    const en = Math.round(w * q), ver = PK.ver;
    if (!cv || cv.dataset.w === String(en)) return;
    cv.dataset.w = en;
    if (PK.is[i]) {
      try {
        PK.is[i].cancel();
      } catch (e) {
      }
    }
    try {
      const p = yield PK.doc.getPage(i + 1), v1 = p.getViewport({ scale: 1 }), o = v1.height / v1.width;
      if (ver !== PK.ver || cv.dataset.w !== String(en)) return;
      if (Math.abs(o - PK.oran[i]) > 3e-3) {
        PK.oran[i] = o;
        cv.dataset.w = "";
        if (PENS.pdf) PENS.pdf.tazele();
        return;
      }
      const vp = p.getViewport({ scale: en / v1.width }), t = document.createElement("canvas");
      t.width = en;
      t.height = Math.round(en * o);
      const is = PK.is[i] = p.render({ canvasContext: t.getContext("2d"), viewport: vp });
      yield is.promise;
      if (PK.is[i] === is) delete PK.is[i];
      if (ver !== PK.ver || cv.dataset.w !== String(en)) return;
      cv.width = t.width;
      cv.height = t.height;
      cv.getContext("2d").drawImage(t, 0, 0);
      t.width = t.height = 1;
      p.cleanup();
    } catch (e) {
      if (cv.dataset.w === String(en)) cv.dataset.w = "";
    }
  });
}
function pkBar(pg) {
  const b = $("#pk-bar"), k = $("#pk-kalem");
  if (!b) return;
  if (pg == null) pg = PENS.pdf ? PENS.pdf.sayfa : 0;
  b.innerHTML = '<strong title="'.concat(esc(PK.rec.ad), '">').concat(esc(PK.rec.ad), '</strong><span class="pk-no"><input id="pk-no" inputmode="numeric" value="').concat(pg + 1, '" aria-label="Sayfa"> / ').concat(PK.n, '</span><button class="btn sm').concat(PK.ciz ? " on" : "", '" data-act="pk-ciz" aria-pressed="').concat(PK.ciz, '">').concat(I.pen, '<span>Yaz</span></button><button class="btn sm" data-act="pk-sor">').concat(I.spark, "<span>Sayfayı sor</span></button>\n    ").concat(PK.ciz ? "" : '<span class="pt-zoom"><button class="pt" data-act="pt-zoom" data-z="0.8" aria-label="Uzaklaştır">'.concat(P_IC.zo, '</button><button class="pt-z" data-act="pt-zoom" data-z="0" aria-label="Sayfaya sığdır">').concat(Math.round(PK.z * 100), '%</button><button class="pt" data-act="pt-zoom" data-z="1.25" aria-label="Yaklaştır">').concat(P_IC.zi, "</button></span>"));
  k.hidden = !PK.ciz;
  k.innerHTML = PK.ciz ? penBar() : "";
  penBarState();
}
function pkYaz() {
  return __async(this, null, function* () {
    clearTimeout(PK.yazT);
    PK.yazT = 0;
    if (!PK.id || PK.gecici && PK.gecici.id === PK.id) return;
    try {
      yield Kasa.yaz("cizim", PK.id, { u: pkKim(), s: PK.st });
    } catch (e) {
      toast("PDF üstündeki yazıların saklanamadı; cihazda yer kalmamış olabilir.");
    }
  });
}
function pkKayit() {
  if (PK.rec && !(PK.gecici && PK.gecici.id === PK.rec.id)) Kasa.yaz("pdf", PK.rec.id, PK.rec).catch(() => {
  });
}
function pkBirak() {
  PK.ver++;
  if (PK.yazT) pkYaz();
  clearTimeout(PK.pgT);
  if (PENS.pdf) PENS.pdf.stop();
  if (PK.doc) {
    if (PK.rec) pkKayit();
    PK.doc.destroy();
  }
  PK.doc = null;
  PK.id = "";
  PK.rec = null;
  PK.st = [];
}
function pkKapat() {
  pkBirak();
}
window.addEventListener("pagehide", () => {
  if (PK.yazT) pkYaz();
});
function pkSor() {
  return __async(this, null, function* () {
    const s = PENS.pdf, i = s && s.sayfa;
    if (!s) return;
    const b = $('#pk-pages .page[data-pg="'.concat(i, '"] .pg-b')), u = s.canvas(i);
    if (!b || b.width < 10) {
      toast("Sayfa hazırlanıyor, birazdan tekrar dene.");
      return;
    }
    const t = document.createElement("canvas");
    t.width = b.width;
    t.height = b.height;
    const g = t.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, t.width, t.height);
    g.drawImage(b, 0, 0);
    if (u) g.drawImage(u, 0, 0, t.width, t.height);
    t.toBlob((bl) => __async(this, null, function* () {
      calTool("kebelek", true);
      yield chSetImage(new File([bl], "sayfa.jpg", { type: "image/jpeg" }));
      toast("Sayfa eklendi. Sorunu yazıp gönder.");
    }), "image/jpeg", 0.88);
  });
}
function pkAdopt(uid) {
  return __async(this, null, function* () {
    try {
      for (const r of yield Kasa.hepsi("pdf")) if (r.u === "yerel") {
        r.u = uid;
        yield Kasa.yaz("pdf", r.id, r);
      }
    } catch (e) {
    }
  });
}
document.addEventListener("change", (e) => {
  if (e.target.id === "pk-no" && PENS.pdf) {
    const n = Math.max(1, Math.min(PK.n, parseInt(e.target.value, 10) || 1));
    e.target.value = n;
    e.target.blur();
    PENS.pdf.git(n - 1);
  }
});
Object.assign(ACT, {
  "pk-liste": () => pkListe(),
  "pk-ac": (el) => pkAc(el.dataset.id),
  "pk-ciz": () => {
    PK.ciz = !PK.ciz;
    pkBar();
  },
  "pk-sor": () => pkSor(),
  "pk-sil": (el) => __async(this, null, function* () {
    if (el.dataset.armed !== "1") {
      el.dataset.armed = "1";
      el.classList.add("danger");
      toast("PDF ve üstüne yazdıkların silinsin mi? Tekrar bas.");
      setTimeout(() => {
        el.dataset.armed = "";
        el.classList.remove("danger");
      }, 4e3);
      return;
    }
    try {
      yield Kasa.sil("pdf", el.dataset.id);
      yield Kasa.sil("cizim", el.dataset.id);
    } catch (e) {
    }
    pkListe();
  })
});
