/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * grafik.js: ortak grafik parçaları. Tek renk (tema rengi), ince sütun, saç teli çizgi; üstüne gelince,
 * dokununca ya da klavyeyle gelince değer balonu; her grafiğin altında aynı sayılar tablo olarak da açılır.
 */
'use strict';

const GR = { tip: null, el: null, t: 0 };
/* data-tip="değer|etiket" taşıyan her parça */
function grTip(el){
  if (GR.el === el) return; if (GR.el) GR.el.classList.remove('gr-on'); GR.el = el; clearTimeout(GR.t);
  if (!el){ if (GR.tip) GR.tip.hidden = true; return; }
  if (!GR.tip || !GR.tip.isConnected){ GR.tip = document.createElement('div'); GR.tip.className = 'gr-tip'; GR.tip.setAttribute('role', 'status'); document.body.appendChild(GR.tip); }
  const [v, ad] = String(el.dataset.tip).split('|'), b = document.createElement('strong'), s = document.createElement('span'); b.textContent = v; s.textContent = ad || ''; GR.tip.textContent = ''; GR.tip.appendChild(b); GR.tip.appendChild(s); GR.tip.hidden = false; el.classList.add('gr-on');
  const yan = el.hasAttribute('data-yan'), r = ((!yan && el.querySelector('i, circle')) || el).getBoundingClientRect(), t = GR.tip.getBoundingClientRect(), x = yan ? r.right + 10 : Math.max(8, Math.min(innerWidth - t.width - 8, r.left + r.width / 2 - t.width / 2)), y = yan ? r.top + r.height / 2 - t.height / 2 : r.top - t.height - 8;
  GR.tip.style.transform = `translate(${Math.round(x)}px,${Math.round(y < 8 ? r.bottom + 8 : y)}px)`;
}
document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') grTip(e.target.closest ? e.target.closest('[data-tip]') : null); });
document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) grTip(el); else if (!el) grTip(null); });
document.addEventListener('click', e => { let el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.dataset.act) el = null; if (el !== GR.el) grTip(el); if (el) GR.t = setTimeout(() => grTip(null), 3500); });
window.addEventListener('scroll', () => grTip(null), { passive: true, capture: true });
window.addEventListener('hashchange', () => grTip(null));

/* eksenin üst sınırı: okunur bir sayı. dk: dakika ekseni (30, 60, 90, 120, 180…) */
function grTavan(m, dk){
  if (dk){ const l = [30, 60, 90, 120, 180, 240, 300, 360, 480, 600, 720, 900, 1200]; return l.find(x => x >= m) || grTavan(m / 60) * 60; }
  if (m <= 4) return m <= 2 ? 2 : 4; const u = Math.pow(10, Math.floor(Math.log10(m))); return [1, 2, 3, 4, 5, 6, 8, 10].map(x => x * u).find(x => x >= m && x % 2 === 0); // yarısı da tam sayı olsun
}
const grTablo = (bas, l) => `<details class="gr-t"><summary>Tablo olarak gör</summary><div class="gr-tw"><table><thead><tr>${bas.map(b => `<th scope="col">${esc(b)}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;

/* sütun grafiği. l: [{ ad, v, tip, on: vurgulu, alt: eksen yazısı, yaz: sütunun üstündeki değer }]
   o: { ad, dk, ref: { v, ad }, boy, bas: tablo başlıkları, soluk: vurgulanmayanlar soluk, y: birim yazımı } */
function grSutun(l, o){
  o = o || {}; const y = o.y || (o.dk ? v => v >= 60 ? (v / 60).toLocaleString('tr') + ' sa' : v + ' dk' : v => v.toLocaleString('tr')), top = grTavan(Math.max(1, o.ref ? o.ref.v : 0, ...l.map(x => x.v)), o.dk), yuz = v => Math.max(0, Math.min(100, v / top * 100));
  return `<figure class="gr" role="group" aria-label="${esc(o.ad || '')}"><div class="gr-g" style="--h:${o.boy || 132}px"><div class="gr-y" aria-hidden="true"><span>${y(top)}</span><span>${y(top / 2)}</span><span>0</span></div>
    <div class="gr-p"><span class="gr-l" style="bottom:100%"></span><span class="gr-l" style="bottom:50%"></span>${o.ref ? `<span class="gr-r" style="bottom:${yuz(o.ref.v)}%"><b>${esc(o.ref.ad)}</b></span>` : ''}
    <div class="gr-s${o.soluk ? ' soluk' : ''}">${l.map(x => `<span class="gr-c${x.on ? ' on' : ''}" tabindex="0" role="img" data-tip="${esc(x.tip)}" aria-label="${esc(x.tip.split('|').reverse().join(': '))}">${x.yaz ? `<em style="bottom:${yuz(x.v)}%">${esc(x.yaz)}</em>` : ''}<i style="height:${x.v > 0 ? Math.max(1.5, yuz(x.v)) : 0}%"></i></span>`).join('')}</div></div>
    <div class="gr-x${l.length > 12 ? ' cok' : ''}" aria-hidden="true">${l.map(x => `<span class="${x.on ? 'on' : ''}">${esc(x.alt != null ? x.alt : x.ad)}</span>`).join('')}</div></div>${o.tablo === false ? '' : grTablo(o.bas || ['', ''], l.map(x => { const p = x.tip.split('|'); return [p[1] || x.ad, p[0]]; }))}</figure>`;
}
/* çizgi grafik (zamanla değişim). l: [{ ad, v, tip }], o: { ad, ref: { v, ad }, boy, bas, yaz: değer yazımı }.
   Eksen sıfırdan başlamaz; alt ve üst sınır yazılıdır. Üstüne gelinen noktada dikey kılavuz çıkar */
function grCizgi(l, o){
  const yaz = o.yaz || String, hep = l.map(x => x.v).concat(o.ref ? [o.ref.v] : []), mn = Math.min(...hep), mx = Math.max(...hep), adim = [1, 2, 5, 10, 20, 25, 50, 100, 200].find(s => (mx - mn) / s <= 3) || 500;
  let lo = Math.floor(mn / adim) * adim, hi = Math.ceil(mx / adim) * adim; if (hi === lo){ lo -= adim; hi += adim; } if (mn >= 0) lo = Math.max(0, lo);
  const cz = []; for (let v = hi; v >= lo - 1e-9; v -= adim) cz.push(v); const n = l.length, px = i => (i + .5) / n * 100, py = v => (v - lo) / (hi - lo) * 100, ara = Math.max(1, Math.ceil(n / 5));
  return `<figure class="gr gr-cz" role="group" aria-label="${esc(o.ad || '')}"><div class="gr-g" style="--h:${o.boy || 132}px"><div class="gr-y" aria-hidden="true">${cz.map(v => `<span>${yaz(v)}</span>`).join('')}</div>
    <div class="gr-p">${cz.slice(0, -1).map(v => `<span class="gr-l" style="bottom:${py(v)}%"></span>`).join('')}${o.ref ? `<span class="gr-r" style="bottom:${py(o.ref.v)}%"><b>${esc(o.ref.ad)}</b></span>` : ''}
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${l.map((x, i) => (i ? 'L' : 'M') + px(i).toFixed(2) + ' ' + (100 - py(x.v)).toFixed(2)).join('')}" vector-effect="non-scaling-stroke"/></svg>
    <div class="gr-s">${l.map((x, i) => `<span class="gr-c" tabindex="0" role="img" data-tip="${esc(x.tip)}" aria-label="${esc(x.tip.split('|').reverse().join(': '))}"><i style="bottom:${py(x.v)}%"></i>${i === n - 1 ? `<em${n > 7 ? ' class="dar"' : ''} style="bottom:${py(x.v)}%">${esc(yaz(x.v))}</em>` : ''}</span>`).join('')}</div></div>
    <div class="gr-x" aria-hidden="true">${l.map((x, i) => `<span class="${i === n - 1 ? 'on' : ''}">${i === n - 1 || (i % ara === 0 && n - 1 - i >= ara * .75) ? esc(x.ad) : ''}</span>`).join('')}</div></div>${o.tablo === false ? '' : grTablo(o.bas || ['', ''], l.map(x => { const p = x.tip.split('|'); return [p[1] || x.ad, p[0]]; }))}</figure>`;
}
/* yatay çubuklar: ad, çubuk, değer. l: [{ ad, v, yaz, c: nokta rengi, tip }] */
function grCubuk(l, o){ // o.ref: { v, ad } → bütün çubukları kesen kesikli çizgi
  const R = o && o.ref, m = (o && o.top) || Math.max(1, ...l.map(x => x.v), R ? R.v * 1.08 : 0);
  return `${R ? `<p class="gr-ref"><i aria-hidden="true"></i>${esc(R.ad)}</p>` : ''}<ul class="gr-h" style="--gr-y:${(Math.max(...l.map(x => String(x.yaz).length)) * .9 + .6).toFixed(1)}ch${R ? `;--ref:${R.v / m * 100}%` : ''}">${l.map(x => `<li${x.tip ? ` data-tip="${esc(x.tip)}" tabindex="0"` : ''}><span class="gr-ha">${x.c ? `<span class="dot" style="--c:${x.c}"></span>` : ''}${esc(x.ad)}</span><span class="gr-hb${R ? ' ref' : ''}" aria-hidden="true"><i style="width:${Math.max(x.v > 0 ? 1.5 : 0, x.v / m * 100)}%"></i></span><b>${esc(x.yaz)}</b></li>`).join('')}</ul>`;
}
/* sayı kutusu: etiket, değer, geçen döneme göre fark */
const grKutu = (ad, deger, fark, not) => `<div class="gr-k"><span class="gr-ka">${esc(ad)}</span><strong>${deger}</strong>${fark ? `<span class="delta sm ${fark.iyi ? 'up' : 'down'}">${esc(fark.t)}</span>` : ''}${not ? `<span class="gr-kn">${esc(not)}</span>` : ''}</div>`;
