/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * legacy-css.js: css/app.css'ten eski tarayıcılar için yedek kurallar üretir (bağımlılık yok).
 *   app/legacy/legacy.css     -> flex "gap", max()/min()/clamp(), inset, place-* yedekleri
 *   app/legacy/aspect.js      -> aspect-ratio yedeği (yükseklik JS ile verilir)
 * Yalnız eski kopya (app/legacy) yüklendiğinde kullanılır. tools/build-legacy.sh çağırır.
 *   node tools/legacy-css.js app
 */
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'app';
const css = fs.readFileSync(path.join(dir, 'css/app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/* --- küçük ayrıştırıcı: {at:[...@media], sel, decls:[[ad, değer]]} --- */
const rules = [];
(function parse(src, at){
  let i = 0;
  while (i < src.length){
    const o = src.indexOf('{', i); if (o < 0) break;
    const head = src.slice(i, o).trim();
    let depth = 1, j = o + 1;
    while (j < src.length && depth){ const c = src[j]; if (c === '{') depth++; else if (c === '}') depth--; else if (c === '"' || c === "'"){ j = src.indexOf(c, j + 1); } j++; }
    const body = src.slice(o + 1, j - 1);
    if (head.startsWith('@media') || head.startsWith('@supports')) parse(body, at.concat(head));
    else if (!head.startsWith('@')){
      const decls = [];
      body.split(/;(?![^(]*\))/).forEach(d => { const k = d.indexOf(':'); if (k > 0) decls.push([d.slice(0, k).trim().toLowerCase(), d.slice(k + 1).trim()]); });
      rules.push({ at, sel: head, decls });
    }
    i = j;
  }
})(css, []);

/* seçici başına display/flex-direction/flex-wrap (medya sorgusu fark etmeksizin) */
const info = {};
rules.forEach(r => r.sel.split(',').map(s => s.trim()).forEach(s => {
  const x = info[s] || (info[s] = {});
  r.decls.forEach(([k, v]) => {
    if (k === 'display') x.display = v; if (k === 'flex-direction') x.dir = v; if (k === 'flex-wrap') x.wrap = v;
    if (k === 'flex-flow'){ if (/column/.test(v)) x.dir = 'column'; if (/wrap/.test(v)) x.wrap = 'wrap'; }
  });
}));

const out = { gap: [], fn: [], inset: [], place: [], mix: [], env: [], lg: [], lgEnv: [], grid: [] }, aspect = [], aspectAuto = [];
const imp = v => /!important/.test(v) ? ' !important' : '';
const clean = v => v.replace(/\s*!important/, '');
function args(s){ const a = []; let d = 0, cur = ''; for (const c of s){ if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d){ a.push(cur.trim()); cur = ''; } else cur += c; } a.push(cur.trim()); return a; }
/* max(16px, env(..)) -> 16px ; min(78vw,300px) -> 300px ; clamp(34px,9vw,46px) -> 34px */
function fnFallback(v){
  let guard = 0;
  while (/(?:^|[^a-z-])(max|min|clamp)\(/.test(v) && guard++ < 20){
    v = v.replace(/(^|[^a-z-])(max|min|clamp)\(((?:[^()]|\([^()]*\))*)\)/, (m, pre, fn, inner) => {
      const a = args(inner).filter(x => !/env\(|var\(/.test(x));
      const px = a.filter(x => /^-?[\d.]+(px|rem|em)$/.test(x));
      let pick = fn === 'clamp' ? a[0] : (px[0] || a[0] || '0');
      return pre + pick;
    });
  }
  return v;
}
function words(s){ const a = []; let d = 0, cur = ''; for (const c of s){ if (c === '(') d++; if (c === ')') d--; if (/\s/.test(c) && !d){ if (cur) a.push(cur); cur = ''; } else cur += c; } if (cur) a.push(cur); return a; }
function noEnv(v){ return v.replace(/env\(\s*[\w-]+\s*(?:,\s*([^()]*?))?\)/g, (m, fb) => (fb || '0px').trim()); }
function box(v){ const p = v.split(/\s+/); const [t, r = t, b = t, l = r] = p; return { top: t, right: r, bottom: b, left: l }; }

/* CSS Grid yok (Chrome 56 / iOS 10.2 ve öncesi): ızgarayı esnek kutuya çevir */
rules.forEach(r => {
  const d = Object.fromEntries(r.decls.map(x => [x[0], clean(x[1])]));
  const sels = r.sel.split(',').map(s => s.trim());
  const isGrid = /grid/.test(d.display || '') || (d['grid-template-columns'] && sels.some(s => /grid/.test((info[s] || {}).display || '')));
  if (!isGrid) return;
  const css = [];
  if (/grid/.test(d.display || '')) css.push(`${r.sel}{display:${/inline/.test(d.display) ? 'inline-flex' : 'flex'};flex-wrap:wrap;flex-direction:${d['grid-template-columns'] ? 'row' : 'column'}${/center/.test(d['place-items'] || d['place-content'] || d['justify-items'] || '') ? ';align-items:center;justify-content:center' : ''}}`);
  const cols = d['grid-template-columns'];
  if (cols){
    const m = cols.match(/^repeat\(\s*(\d+)\s*,/); let n = m ? +m[1] : words(cols).length;
    if (/auto-(fit|fill)/.test(cols)) n = 0;
    const kids = sels.map(s => s + '>*').join(',');
    css.push(n ? `${kids}{width:${(100 / n).toFixed(4)}%;flex:0 0 auto;box-sizing:border-box}` : `${kids}{flex:1 1 220px}`);
    if (!/grid/.test(d.display || '')) css.push(`${r.sel}{flex-direction:row}`);
  }
  css.forEach(c => out.grid.push({ at: r.at, css: c }));
});

rules.forEach(r => {
  const sels = r.sel.split(',').map(s => s.trim());
  r.decls.forEach(([k, v0]) => {
    const v = clean(v0), im = imp(v0);
    /* flex gap: gap'i tanımayan tarayıcıda çocuklara kenar boşluğu */
    if (k === 'gap' || k === 'row-gap' || k === 'column-gap'){
      const parts = v.split(/\s+/), row = k === 'column-gap' ? null : parts[0], col = k === 'row-gap' ? null : (k === 'gap' ? (parts[1] || parts[0]) : parts[0]);
      sels.forEach(s => {
        const x = info[s] || {};
        if (/grid/.test(x.display || '')){ out.gap.push({ at: r.at, css: `${s}{${k === 'gap' ? 'grid-gap' : 'grid-' + k}:${v}}` }); return; }
        if (!/flex/.test(x.display || '')) return;
        const S = s.split(/\s+/).map((p, i) => i === 0 ? (/^(html|:root)/.test(p) ? p + '.nogap' : '.nogap ' + p) : p).join(' ');
        if (/column/.test(x.dir || '')){ if (row) out.gap.push({ at: r.at, css: `${S}>*+*{margin-top:${row}}` }); }
        else if (/wrap/.test(x.wrap || '') && x.wrap !== 'nowrap'){ out.gap.push({ at: r.at, css: `${S}>*{${col ? 'margin-right:' + col + ';' : ''}${row ? 'margin-bottom:' + row : ''}}` }); }
        else if (col) out.gap.push({ at: r.at, css: `${S}>*+*{margin-left:${col}}` });
      });
    }
    if (/(^|[^a-z-])(max|min|clamp)\(/.test(v) && !/^grid-template/.test(k)){
      const f = noEnv(fnFallback(v));
      if (k === 'width' && /(^|[^a-z-])min\(/.test(v)){
        const a = args(v.replace(/^.*?min\(([\s\S]*)\)\s*$/, '$1')), px = a.find(x => /^[\d.]+px$/.test(x)), rel = a.find(x => x !== px);
        out.fn.push({ at: r.at, css: `${r.sel}{width:${rel || f}${im};max-width:${px || '100%'}${im}}` });
      } else out.fn.push({ at: r.at, css: `${r.sel}{${k}:${f}${im}}` });
    }
    /* color-mix(.. var() ..): eski tarayıcı var() yüzünden bu satırı geçerli sayar, sonra rengi siler (şeffaf olur).
       Aynı kuraldaki bir önceki düz değeri yeniden yaz. */
    if (/color-mix\(/.test(v)){
      const i = r.decls.findIndex(d => d[1] === v0), prev = r.decls.slice(0, i).reverse().find(d => d[0] === k && !/color-mix\(/.test(d[1]));
      if (prev) out.mix.push({ at: r.at, css: `${r.sel}{${k}:${prev[1]}}` });
    }
    /* var() + env(): env bilmeyen tarayıcı (Chrome 68 öncesi) satırı geçerli sayıp sonra siler; env'siz hâlini ver */
    if (/var\(/.test(v) && /env\(/.test(v) && !/-(block|inline)/.test(k)) out.env.push({ at: r.at, css: `${r.sel}{${k}:${noEnv(v)}${im}}` });
    /* padding-block / margin-block / -inline (iOS 14.1, Chrome 87 öncesi yok) -> üst/alt, sol/sağ */
    const lg = k.match(/^(padding|margin)-(block|inline)(-start|-end)?$/);
    if (lg){
      const p = words(v), a2 = lg[2] === 'block' ? ['top', 'bottom'] : ['left', 'right'];
      const sides = lg[3] ? [[lg[3] === '-start' ? a2[0] : a2[1], p[0]]] : [[a2[0], p[0]], [a2[1], p[1] || p[0]]];
      const decl = f => sides.map(([sd, x]) => `${lg[1]}-${sd}:${f(x)}${im}`).join(';');
      out.lg.push({ at: r.at, css: `${r.sel}{${decl(noEnv)}}` });
      if (/env\(/.test(v)) out.lgEnv.push({ at: r.at, css: `${r.sel}{${decl(x => x)}}` });
    }
    if (k === 'inset'){ const b = box(v); out.inset.push({ at: r.at, css: `${r.sel}{top:${b.top}${im};right:${b.right}${im};bottom:${b.bottom}${im};left:${b.left}${im}}` }); }
    if (k === 'place-items' || k === 'place-content'){ const p = v.split(/\s+/), w = k.split('-')[1]; out.place.push({ at: r.at, css: `${r.sel}{align-${w}:${p[0]};justify-${w}:${p[1] || p[0]}}` }); }
    if (k === 'aspect-ratio'){
      if (/^auto$/.test(v)) aspectAuto.push(r.sel);
      else { const m = v.match(/^([\d.]+)\s*(?:\/\s*([\d.]+))?$/); if (m) aspect.push([r.sel, +m[1] / (+m[2] || 1)]); }
    }
  });
});

const wrap = (list, cond) => {
  if (!list.length) return '';
  const lines = list.map(x => x.at.reduceRight((c, a) => `${a}{${c}}`, x.css));
  return cond ? `@supports not (${cond}){\n${lines.join('\n')}\n}\n` : lines.join('\n') + '\n';
};
const head = '/* Ders Özetim — eski tarayıcı yedekleri. Elle düzenleme: tools/legacy-css.js üretir (kaynak css/app.css). */\n';
fs.writeFileSync(path.join(dir, 'legacy/legacy.css'), head
  + '/* flex gap yok (Chrome 83 / iOS 14.0 ve öncesi): .nogap sınıfını index.html koyar */\n' + wrap(out.gap)
  + wrap(out.grid, 'display:grid') + wrap(out.mix, 'color:color-mix(in srgb,red 50%,blue)') + wrap(out.env, 'top:env(safe-area-inset-top,0px)') + wrap(out.lg, 'padding-block:0')
  + (out.lgEnv.length ? wrap(out.lgEnv).replace(/^/, '@supports (not (padding-block:0)) and (top:env(safe-area-inset-top,0px)){\n') + '}\n' : '') + wrap(out.fn, 'width:max(1px,2px)') + wrap(out.inset, 'inset:0') + wrap(out.place, 'place-items:center'));

fs.writeFileSync(path.join(dir, 'legacy/aspect.js'), `/* Ders Özetim — aspect-ratio yedeği (iOS 14 / Chrome 87 öncesi). tools/legacy-css.js üretir. */
(function(){
  if (!window.CSS || !CSS.supports || CSS.supports('aspect-ratio', '1')) return;
  var L = ${JSON.stringify(aspect)}, A = ${JSON.stringify(aspectAuto.join(','))}, t = 0;
  function fit(){
    t = 0;
    for (var i = 0; i < L.length; i++){
      var els = document.querySelectorAll(L[i][0]);
      for (var j = 0; j < els.length; j++){
        var e = els[j]; if (A && e.matches && e.matches(A)){ if (e.__ar){ e.style.height = ''; e.__ar = 0; } continue; }
        var w = e.getBoundingClientRect().width; if (!w) continue;
        var h = Math.round(w / L[i][1] * 100) / 100 + 'px';
        if (e.style.height !== h){ e.style.height = h; e.__ar = 1; }
      }
    }
  }
  function later(){ if (!t) t = setTimeout(fit, 30); }
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-size'] });
  window.addEventListener('resize', later); later();
})();
`);
console.log('legacy.css: gap ' + out.gap.length + ', max/min ' + out.fn.length + ', inset ' + out.inset.length + ', place ' + out.place.length + ', color-mix ' + out.mix.length + ', env ' + out.env.length + ', block/inline ' + out.lg.length + ', grid ' + out.grid.length + ' · aspect ' + aspect.length);
