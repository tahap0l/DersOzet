/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * kur.js: kurmalı deneylerin (devre atölyesi, optik masası, serbest alan, yörüngeler, grafik çizer) ortak parçaları:
 * araç çubuğu, seçili parçanın ayar paneli, geri al ve yinele, hazır düzenler.
 *
 * kurTez(S, o) → K. o: { araclar: [[anahtar, ad, svg]], ilk, hazir: [[ad, düzen]], bos: () => düzen,
 *   al: () => düzen (yalın nesne), ver: (d, uzak) => düzeni denetleyip kurar, secildi: araç değişince,
 *   dug: [[anahtar, ad, işlev]] (Başlat, Başa al gibi öne konan düğmeler; adı K.ad(anahtar, ad) ile değişir) }
 * Deney init'i { al, ver: K.ver, kur: K.ac, gor } döndürür; deney.js kaydetme, paylaşma, görev ve ortak
 * kullanımı bunların üstünden yapar.
 */
'use strict';

function kurTez(S, o){
  const el = S.arac(`${o.araclar && o.araclar.length ? `<div class="kur-bar" role="group" aria-label="Araçlar">${o.araclar.map(([k, ad, svg]) => `<button type="button" class="kur-b" data-k="${k}" aria-pressed="false">${svg || ''}<span>${ad}</span></button>`).join('')}</div>` : ''}
    <div class="kur-alt">${(o.dug || []).map(([k, ad], i) => `<button type="button" class="btn sm${i ? '' : ' primary'}" data-d="${k}">${esc(ad)}</button>`).join('')}<button type="button" class="kur-i" data-i="geri" aria-label="Geri al" title="Geri al">${I.undo}</button><button type="button" class="kur-i" data-i="ileri" aria-label="Yinele" title="Yinele">${I.redo}</button>${o.hazir ? '<button type="button" class="btn sm" data-i="hazir" aria-expanded="false">Hazır düzenler</button>' : ''}${o.bos ? '<button type="button" class="btn sm" data-i="temiz">Temizle</button>' : ''}</div>
    ${o.hazir ? `<div class="kur-h chips" hidden>${o.hazir.map(([ad], i) => `<button type="button" class="fchip" data-h="${i}">${esc(ad)}</button>`).join('')}</div>` : ''}
    <div class="kur-panel" hidden></div>`);
  const q = s => el.querySelector(s), G = [], Y = []; let son = '';
  const K = { arac: o.ilk || '' }, oz = () => JSON.stringify(o.al());
  const cubuk = () => { q('[data-i="geri"]').disabled = !G.length; q('[data-i="ileri"]').disabled = !Y.length; el.querySelectorAll('[data-k]').forEach(b => { const on = b.dataset.k === K.arac; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
  K.sec = a => { K.arac = a; cubuk(); if (o.secildi) o.secildi(a); };
  /* değişiklik bitti: geri alınabilir bir adım olarak yaz */
  K.kayit = () => { const y = oz(); if (y === son) return; G.push(son); if (G.length > 60) G.shift(); Y.length = 0; son = y; cubuk(); labOyna('h'); };
  /* sürüklerken: ortak deneyde öbürleri de görsün, geri al listesine girmesin */
  K.gecici = () => labOyna('h', true);
  /* dışarıdan gelen düzen (taslak, kayıt, odadaki arkadaş) */
  K.ver = (d, uzak) => { LAB.yeni = 1; o.ver(d, uzak); son = oz(); if (!uzak){ G.length = Y.length = 0; } cubuk(); };
  /* kullanıcının açtığı düzen: geri alınabilir */
  K.ac = d => { o.ver(JSON.parse(JSON.stringify(d))); K.kayit(); };
  const git = (A, B) => { if (!A.length) return; B.push(son); son = A.pop(); o.ver(JSON.parse(son)); cubuk(); labOyna('h'); }; // labOyna son sırada: değerler yeni düzenle güncellensin
  K.geri = () => git(G, Y); K.ileri = () => git(Y, G);
  /* seçili parçanın ayarları: kur(kutu) içinde S.slider, S.toggle, S.button kullanılabilir */
  K.panel = kur => { const p = q('.kur-panel'); p.innerHTML = ''; if (kur){ S.kap = p; try { kur(p); } finally { S.kap = null; } } p.hidden = !p.childElementCount; };
  K.ad = (k, ad) => { const b = q(`[data-d="${k}"]`); if (b && b.textContent !== ad) b.textContent = ad; };
  /* Ctrl+Z, Ctrl+Y */
  K.tus = e => { if (!(e.ctrlKey || e.metaKey)) return false; const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) K.geri(); else if (k === 'y' || (k === 'z' && e.shiftKey)) K.ileri(); else return false; return true; };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    if (b.dataset.d){ (o.dug.find(x => x[0] === b.dataset.d))[2](); return labOyna('h'); }
    if (b.dataset.k) return K.sec(b.dataset.k); if (b.dataset.h){ q('.kur-h').hidden = true; q('[data-i="hazir"]').setAttribute('aria-expanded', 'false'); return K.ac(o.hazir[b.dataset.h][1]); }
    const i = b.dataset.i; if (i === 'geri') K.geri(); if (i === 'ileri') K.ileri(); if (i === 'temiz') K.ac(o.bos()); if (i === 'hazir'){ const h = q('.kur-h'); h.hidden = !h.hidden; b.setAttribute('aria-expanded', String(!h.hidden)); }
  };
  /* telefonda araçlar yana kayar: sağda daha varsa kenar soluklaşır */
  const bar = q('.kur-bar'), sol = () => bar.classList.toggle('dvm', bar.scrollLeft + bar.clientWidth < bar.scrollWidth - 6); if (bar){ bar.onscroll = sol; setTimeout(sol, 60); }
  K.basla = () => { son = oz(); cubuk(); };
  return K;
}
/* düzeni denetlerken: sayı, aralık ve basamak */
const kurSay = (v, a, b, y, bas) => { v = Number(v); return Number.isFinite(v) ? Math.round(clamp(v, a, b) * (bas || 100)) / (bas || 100) : y; };
const kurSvg = d => `<svg viewBox="0 0 32 24" aria-hidden="true">${d}</svg>`;
