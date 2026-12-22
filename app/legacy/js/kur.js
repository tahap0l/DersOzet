/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
function kurTez(S, o) {
  const el = S.arac("".concat(o.araclar && o.araclar.length ? '<div class="kur-bar" role="group" aria-label="Araçlar">'.concat(o.araclar.map(([k, ad, svg]) => '<button type="button" class="kur-b" data-k="'.concat(k, '" aria-pressed="false">').concat(svg || "", "<span>").concat(ad, "</span></button>")).join(""), "</div>") : "", '\n    <div class="kur-alt">').concat((o.dug || []).map(([k, ad], i) => '<button type="button" class="btn sm'.concat(i ? "" : " primary", '" data-d="').concat(k, '">').concat(esc(ad), "</button>")).join(""), '<button type="button" class="kur-i" data-i="geri" aria-label="Geri al" title="Geri al">').concat(I.undo, '</button><button type="button" class="kur-i" data-i="ileri" aria-label="Yinele" title="Yinele">').concat(I.redo, "</button>").concat(o.hazir ? '<button type="button" class="btn sm" data-i="hazir" aria-expanded="false">Hazır düzenler</button>' : "").concat(o.bos ? '<button type="button" class="btn sm" data-i="temiz">Temizle</button>' : "", "</div>\n    ").concat(o.hazir ? '<div class="kur-h chips" hidden>'.concat(o.hazir.map(([ad], i) => '<button type="button" class="fchip" data-h="'.concat(i, '">').concat(esc(ad), "</button>")).join(""), "</div>") : "", '\n    <div class="kur-panel" hidden></div>'));
  const q = (s) => el.querySelector(s), G = [], Y = [];
  let son = "";
  const K = { arac: o.ilk || "" }, oz = () => JSON.stringify(o.al());
  const cubuk = () => {
    q('[data-i="geri"]').disabled = !G.length;
    q('[data-i="ileri"]').disabled = !Y.length;
    el.querySelectorAll("[data-k]").forEach((b) => {
      const on = b.dataset.k === K.arac;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on);
    });
  };
  K.sec = (a) => {
    K.arac = a;
    cubuk();
    if (o.secildi) o.secildi(a);
  };
  K.kayit = () => {
    const y = oz();
    if (y === son) return;
    G.push(son);
    if (G.length > 60) G.shift();
    Y.length = 0;
    son = y;
    cubuk();
    labOyna("h");
  };
  K.gecici = () => labOyna("h", true);
  K.ver = (d, uzak) => {
    LAB.yeni = 1;
    o.ver(d, uzak);
    son = oz();
    if (!uzak) {
      G.length = Y.length = 0;
    }
    cubuk();
  };
  K.ac = (d) => {
    o.ver(JSON.parse(JSON.stringify(d)));
    K.kayit();
  };
  const git = (A, B) => {
    if (!A.length) return;
    B.push(son);
    son = A.pop();
    o.ver(JSON.parse(son));
    cubuk();
    labOyna("h");
  };
  K.geri = () => git(G, Y);
  K.ileri = () => git(Y, G);
  K.panel = (kur) => {
    const p = q(".kur-panel");
    p.innerHTML = "";
    if (kur) {
      S.kap = p;
      try {
        kur(p);
      } finally {
        S.kap = null;
      }
    }
    p.hidden = !p.childElementCount;
  };
  K.ad = (k, ad) => {
    const b = q('[data-d="'.concat(k, '"]'));
    if (b && b.textContent !== ad) b.textContent = ad;
  };
  K.tus = (e) => {
    if (!(e.ctrlKey || e.metaKey)) return false;
    const k = e.key.toLowerCase();
    if (k === "z" && !e.shiftKey) K.geri();
    else if (k === "y" || k === "z" && e.shiftKey) K.ileri();
    else return false;
    return true;
  };
  el.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || !el.contains(b)) return;
    if (b.dataset.d) {
      o.dug.find((x) => x[0] === b.dataset.d)[2]();
      return labOyna("h");
    }
    if (b.dataset.k) return K.sec(b.dataset.k);
    if (b.dataset.h) {
      q(".kur-h").hidden = true;
      q('[data-i="hazir"]').setAttribute("aria-expanded", "false");
      return K.ac(o.hazir[b.dataset.h][1]);
    }
    const i = b.dataset.i;
    if (i === "geri") K.geri();
    if (i === "ileri") K.ileri();
    if (i === "temiz") K.ac(o.bos());
    if (i === "hazir") {
      const h = q(".kur-h");
      h.hidden = !h.hidden;
      b.setAttribute("aria-expanded", String(!h.hidden));
    }
  };
  const bar = q(".kur-bar"), sol = () => bar.classList.toggle("dvm", bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 6);
  if (bar) {
    bar.onscroll = sol;
    setTimeout(sol, 60);
  }
  K.basla = () => {
    son = oz();
    cubuk();
  };
  return K;
}
const kurSay = (v, a, b, y, bas) => {
  v = Number(v);
  return Number.isFinite(v) ? Math.round(clamp(v, a, b) * (bas || 100)) / (bas || 100) : y;
};
const kurSvg = (d) => '<svg viewBox="0 0 32 24" aria-hidden="true">'.concat(d, "</svg>");
