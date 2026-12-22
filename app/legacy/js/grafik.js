/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0. Eski tarayıcılar için çevrilmiş kopya; kaynak app/js, üreten tools/build-legacy.sh */
"use strict";
const GR = { tip: null, el: null, t: 0 };
function grTip(el) {
  if (GR.el === el) return;
  if (GR.el) GR.el.classList.remove("gr-on");
  GR.el = el;
  clearTimeout(GR.t);
  if (!el) {
    if (GR.tip) GR.tip.hidden = true;
    return;
  }
  if (!GR.tip || !GR.tip.isConnected) {
    GR.tip = document.createElement("div");
    GR.tip.className = "gr-tip";
    GR.tip.setAttribute("role", "status");
    document.body.appendChild(GR.tip);
  }
  const [v, ad] = String(el.dataset.tip).split("|"), b = document.createElement("strong"), s = document.createElement("span");
  b.textContent = v;
  s.textContent = ad || "";
  GR.tip.textContent = "";
  GR.tip.appendChild(b);
  GR.tip.appendChild(s);
  GR.tip.hidden = false;
  el.classList.add("gr-on");
  const yan = el.hasAttribute("data-yan"), r = (!yan && el.querySelector("i, circle") || el).getBoundingClientRect(), t = GR.tip.getBoundingClientRect(), x = yan ? r.right + 10 : Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2)), y = yan ? r.top + r.height / 2 - t.height / 2 : r.top - t.height - 8;
  GR.tip.style.transform = "translate(".concat(Math.round(x), "px,").concat(Math.round(y < 8 ? r.bottom + 8 : y), "px)");
}
document.addEventListener("pointerover", (e) => {
  if (e.pointerType !== "touch") grTip(e.target.closest ? e.target.closest("[data-tip]") : null);
});
document.addEventListener("focusin", (e) => {
  const el = e.target.closest && e.target.closest("[data-tip]");
  if (el && el.matches(":focus-visible")) grTip(el);
  else if (!el) grTip(null);
});
document.addEventListener("click", (e) => {
  let el = e.target.closest && e.target.closest("[data-tip]");
  if (el && el.dataset.act) el = null;
  if (el !== GR.el) grTip(el);
  if (el) GR.t = setTimeout(() => grTip(null), 3500);
});
window.addEventListener("scroll", () => grTip(null), { passive: true, capture: true });
window.addEventListener("hashchange", () => grTip(null));
function grTavan(m, dk) {
  if (dk) {
    const l = [30, 60, 90, 120, 180, 240, 300, 360, 480, 600, 720, 900, 1200];
    return l.find((x) => x >= m) || grTavan(m / 60) * 60;
  }
  if (m <= 4) return m <= 2 ? 2 : 4;
  const u = Math.pow(10, Math.floor(Math.log10(m)));
  return [1, 2, 3, 4, 5, 6, 8, 10].map((x) => x * u).find((x) => x >= m && x % 2 === 0);
}
const grTablo = (bas, l) => '<details class="gr-t"><summary>Tablo olarak gör</summary><div class="gr-tw"><table><thead><tr>'.concat(bas.map((b) => '<th scope="col">'.concat(esc(b), "</th>")).join(""), "</tr></thead><tbody>").concat(l.map((r) => "<tr>".concat(r.map((c, i) => i ? "<td>".concat(esc(c), "</td>") : '<th scope="row">'.concat(esc(c), "</th>")).join(""), "</tr>")).join(""), "</tbody></table></div></details>");
function grSutun(l, o) {
  o = o || {};
  const y = o.y || (o.dk ? (v) => v >= 60 ? (v / 60).toLocaleString("tr") + " sa" : v + " dk" : (v) => v.toLocaleString("tr")), top = grTavan(Math.max(1, o.ref ? o.ref.v : 0, ...l.map((x) => x.v)), o.dk), yuz = (v) => Math.max(0, Math.min(100, v / top * 100));
  return '<figure class="gr" role="group" aria-label="'.concat(esc(o.ad || ""), '"><div class="gr-g" style="--h:').concat(o.boy || 132, 'px"><div class="gr-y" aria-hidden="true"><span>').concat(y(top), "</span><span>").concat(y(top / 2), '</span><span>0</span></div>\n    <div class="gr-p"><span class="gr-l" style="bottom:100%"></span><span class="gr-l" style="bottom:50%"></span>').concat(o.ref ? '<span class="gr-r" style="bottom:'.concat(yuz(o.ref.v), '%"><b>').concat(esc(o.ref.ad), "</b></span>") : "", '\n    <div class="gr-s').concat(o.soluk ? " soluk" : "", '">').concat(l.map((x) => '<span class="gr-c'.concat(x.on ? " on" : "", '" tabindex="0" role="img" data-tip="').concat(esc(x.tip), '" aria-label="').concat(esc(x.tip.split("|").reverse().join(": ")), '">').concat(x.yaz ? '<em style="bottom:'.concat(yuz(x.v), '%">').concat(esc(x.yaz), "</em>") : "", '<i style="height:').concat(x.v > 0 ? Math.max(1.5, yuz(x.v)) : 0, '%"></i></span>')).join(""), '</div></div>\n    <div class="gr-x').concat(l.length > 12 ? " cok" : "", '" aria-hidden="true">').concat(l.map((x) => '<span class="'.concat(x.on ? "on" : "", '">').concat(esc(x.alt != null ? x.alt : x.ad), "</span>")).join(""), "</div></div>").concat(o.tablo === false ? "" : grTablo(o.bas || ["", ""], l.map((x) => {
    const p = x.tip.split("|");
    return [p[1] || x.ad, p[0]];
  })), "</figure>");
}
function grCizgi(l, o) {
  const yaz = o.yaz || String, hep = l.map((x) => x.v).concat(o.ref ? [o.ref.v] : []), mn = Math.min(...hep), mx = Math.max(...hep), adim = [1, 2, 5, 10, 20, 25, 50, 100, 200].find((s) => (mx - mn) / s <= 3) || 500;
  let lo = Math.floor(mn / adim) * adim, hi = Math.ceil(mx / adim) * adim;
  if (hi === lo) {
    lo -= adim;
    hi += adim;
  }
  if (mn >= 0) lo = Math.max(0, lo);
  const cz = [];
  for (let v = hi; v >= lo - 1e-9; v -= adim) cz.push(v);
  const n = l.length, px = (i) => (i + 0.5) / n * 100, py = (v) => (v - lo) / (hi - lo) * 100, ara = Math.max(1, Math.ceil(n / 5));
  return '<figure class="gr gr-cz" role="group" aria-label="'.concat(esc(o.ad || ""), '"><div class="gr-g" style="--h:').concat(o.boy || 132, 'px"><div class="gr-y" aria-hidden="true">').concat(cz.map((v) => "<span>".concat(yaz(v), "</span>")).join(""), '</div>\n    <div class="gr-p">').concat(cz.slice(0, -1).map((v) => '<span class="gr-l" style="bottom:'.concat(py(v), '%"></span>')).join("")).concat(o.ref ? '<span class="gr-r" style="bottom:'.concat(py(o.ref.v), '%"><b>').concat(esc(o.ref.ad), "</b></span>") : "", '\n    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="').concat(l.map((x, i) => (i ? "L" : "M") + px(i).toFixed(2) + " " + (100 - py(x.v)).toFixed(2)).join(""), '" vector-effect="non-scaling-stroke"/></svg>\n    <div class="gr-s">').concat(l.map((x, i) => '<span class="gr-c" tabindex="0" role="img" data-tip="'.concat(esc(x.tip), '" aria-label="').concat(esc(x.tip.split("|").reverse().join(": ")), '"><i style="bottom:').concat(py(x.v), '%"></i>').concat(i === n - 1 ? "<em".concat(n > 7 ? ' class="dar"' : "", ' style="bottom:').concat(py(x.v), '%">').concat(esc(yaz(x.v)), "</em>") : "", "</span>")).join(""), '</div></div>\n    <div class="gr-x" aria-hidden="true">').concat(l.map((x, i) => '<span class="'.concat(i === n - 1 ? "on" : "", '">').concat(i === n - 1 || i % ara === 0 && n - 1 - i >= ara * 0.75 ? esc(x.ad) : "", "</span>")).join(""), "</div></div>").concat(o.tablo === false ? "" : grTablo(o.bas || ["", ""], l.map((x) => {
    const p = x.tip.split("|");
    return [p[1] || x.ad, p[0]];
  })), "</figure>");
}
function grCubuk(l, o) {
  const R = o && o.ref, m = o && o.top || Math.max(1, ...l.map((x) => x.v), R ? R.v * 1.08 : 0);
  return "".concat(R ? '<p class="gr-ref"><i aria-hidden="true"></i>'.concat(esc(R.ad), "</p>") : "", '<ul class="gr-h" style="--gr-y:').concat((Math.max(...l.map((x) => String(x.yaz).length)) * 0.9 + 0.6).toFixed(1), "ch").concat(R ? ";--ref:".concat(R.v / m * 100, "%") : "", '">').concat(l.map((x) => "<li".concat(x.tip ? ' data-tip="'.concat(esc(x.tip), '" tabindex="0"') : "", '><span class="gr-ha">').concat(x.c ? '<span class="dot" style="--c:'.concat(x.c, '"></span>') : "").concat(esc(x.ad), '</span><span class="gr-hb').concat(R ? " ref" : "", '" aria-hidden="true"><i style="width:').concat(Math.max(x.v > 0 ? 1.5 : 0, x.v / m * 100), '%"></i></span><b>').concat(esc(x.yaz), "</b></li>")).join(""), "</ul>");
}
const grKutu = (ad, deger, fark, not) => '<div class="gr-k"><span class="gr-ka">'.concat(esc(ad), "</span><strong>").concat(deger, "</strong>").concat(fark ? '<span class="delta sm '.concat(fark.iyi ? "up" : "down", '">').concat(esc(fark.t), "</span>") : "").concat(not ? '<span class="gr-kn">'.concat(esc(not), "</span>") : "", "</div>");
