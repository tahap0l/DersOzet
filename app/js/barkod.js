/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * barkod.js: kitap barkodu (EAN-13) okuma. Tarayıcının kendi okuyucusu varsa o da kullanılır; iPhone ve Firefox gibi
 * desteklemeyenlerde buradaki çözücü çalışır: karenin üstünden çizgiler geçirilir, siyah-beyaz genişlikleri rakama
 * çevrilir, denetim basamağı tutan ve en az iki çizginin aynı okuduğu numara kabul edilir. Görüntü cihazdan çıkmaz.
 * Yalnız gerektiğinde iner (kitap.js yükler).
 */
'use strict';

const BRK = (() => {
  const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map(s => s.split('').map(Number)), G = L.map(x => x.slice().reverse());
  const ILK = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const gecerli = k => /^\d{13}$/.test(k) && k.split('').reduce((a, c, i) => a + c * (i % 2 ? 3 : 1), 0) % 10 === 0;
  /* eski 10 haneli ISBN ve 13 haneli numara aynı biçime gelir; geçersizse '' */
  function duz(s){
    const k = String(s || '').toUpperCase().replace(/[^0-9X]/g, ''); if (gecerli(k)) return k; if (!/^\d{9}[\dX]$/.test(k)) return '';
    if (k.split('').reduce((a, c, i) => a + (c === 'X' ? 10 : Number(c)) * (10 - i), 0) % 11) return ''; const g = '978' + k.slice(0, 9), t = g.split('').reduce((a, c, i) => a + c * (i % 2 ? 3 : 1), 0); return g + (10 - t % 10) % 10;
  }

  /* parlaklık dizisi → siyah/beyaz genişlikleri; eşik her noktada çevresindeki en koyu ile en açığın ortası */
  function kosu(p){
    const n = p.length, w = Math.max(8, Math.round(n / 14)), B = Math.ceil(n / w), mn = new Array(B).fill(255), mx = new Array(B).fill(0), out = [];
    for (let i = 0; i < n; i++){ const b = Math.floor(i / w); if (p[i] < mn[b]) mn[b] = p[i]; if (p[i] > mx[b]) mx[b] = p[i]; }
    const es = b => { const a = Math.max(0, b - 1), c = Math.min(B - 1, b + 1), k = Math.min(mn[a], mn[b], mn[c]), u = Math.max(mx[a], mx[b], mx[c]); return u - k < 26 ? [0, 0] : [(k + u) / 2, (u - k) * .06]; };
    const E = []; for (let b = 0; b < B; b++) E.push(es(b)); const esik = i => { const f = i / w - .5, b = Math.max(0, Math.min(B - 1, Math.floor(f))), c = Math.min(B - 1, b + 1), k = Math.max(0, Math.min(1, f - b)), x = E[b], y = E[c]; return !x[0] ? y : !y[0] ? x : [x[0] + (y[0] - x[0]) * k, x[1]]; };
    let kara = false, son = 0;
    for (let i = 1; i < n; i++){ const [t, h] = esik(i); if (!t) { if (kara){ out.push([i - son, 1]); kara = false; son = i; } continue; }
      const y = p[i] < t - h ? true : p[i] > t + h ? false : kara; if (y === kara) continue; const a = p[i - 1] - t, b = p[i] - t, x = a !== b && a * b <= 0 ? i - 1 + a / (a - b) : i - .5; out.push([Math.max(.01, x - son), kara ? 1 : 0]); son = x; kara = y; }
    out.push([n - son, kara ? 1 : 0]); return out;
  }
  function rakam(a, sol, s){ // dört genişlik → [rakam, L|G, hata]; s: mürekkep yayılması (koyular incelir, açıklar kalınlaşır)
    const t = a[0] + a[1] + a[2] + a[3]; if (!(t > 0)) return null; const m = t / 7, v = a.map((x, i) => (x + ((i % 2 === 0) === sol ? s : -s)) / m); let en = null, iki = 9;
    const dene = (P, ad) => P.forEach((q, r) => { const h = Math.abs(v[0] - q[0]) + Math.abs(v[1] - q[1]) + Math.abs(v[2] - q[2]) + Math.abs(v[3] - q[3]); if (!en || h < en[2]){ if (en) iki = en[2]; en = [r, ad, h]; } else if (h < iki) iki = h; });
    dene(L, 'L'); if (sol) dene(G, 'G'); return en[2] < 1.9 && iki - en[2] > .12 ? en : null;
  }
  function cizgi(p){
    const R = kosu(p); for (let i = 0; i + 58 < R.length; i++){
      if (!R[i][1]) continue; let t = 0; for (let j = 0; j < 59; j++) t += R[i + j][0]; const m = t / 95; if (m < .9) continue;
      const yak = (j, k) => { const x = R[i + j][0] / m; return x > .3 * k && x < 1.9 * k; }; if (![0, 1, 2, 27, 28, 29, 30, 31, 56, 57, 58].every(j => yak(j, 1))) continue;
      if (i && R[i - 1][0] < m * 3) continue; // başında boşluk olmalı
      const s = ((R[i][0] + R[i + 2][0]) / 2 - R[i + 1][0] + (R[i + 56][0] + R[i + 58][0]) / 2 - R[i + 57][0]) / 4, al = j => [R[i + j][0], R[i + j + 1][0], R[i + j + 2][0], R[i + j + 3][0]]; let k = '', e = '', ok = true;
      for (let d = 0; ok && d < 6; d++){ const r = rakam(al(3 + d * 4), true, s); if (r){ k += r[0]; e += r[1]; } else ok = false; }
      const ilk = ok ? ILK.indexOf(e) : -1; if (ilk < 0) continue; for (let d = 0; ok && d < 6; d++){ const r = rakam(al(32 + d * 4), false, s); if (r) k += r[0]; else ok = false; }
      if (ok && gecerli(ilk + k)) return ilk + k;
    }
    return '';
  }
  /* RGBA ya da gri kare → { numara: kaç çizgi okudu }. Yatay, eğik ve dik çizgiler denenir. */
  function kare(d, w, h, kanal){
    const oy = {}, c = kanal || 4, L = c === 4 ? i => (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8 : i => d[i], cx = w / 2, cy = h / 2; let top = 0;
    for (const der of [0, 7, -7, 15, -15, 24, -24, 90, 83, 97, 35, -35]){
      const a = der * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, boy = der > 60 && der < 120 ? h : w, gen = der > 60 && der < 120 ? w : h;
      for (const o of [0, .1, -.1, .2, -.2, .3, -.3]){
        const p = []; for (let i = 0; i < boy; i++){ let s = 0, n = 0; for (let k = -1; k < 2; k++){ const x = cx + (i - boy / 2) * ux + (o * gen + k * 1.5) * nx, y = cy + (i - boy / 2) * uy + (o * gen + k * 1.5) * ny; if (x < 0 || y < 0 || x >= w - 1 || y >= h - 1) continue; const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, q = yi * w + xi; s += (L(q) * (1 - fx) + L(q + 1) * fx) * (1 - fy) + (L(q + w) * (1 - fx) + L(q + w + 1) * fx) * fy; n++; } p.push(n ? s / n : 255); }
        const k = cizgi(p) || cizgi(p.slice().reverse()); if (k){ oy[k] = (oy[k] || 0) + 1; if (++top >= 3) return oy; }
      }
    }
    return oy;
  }
  const en = oy => { const k = Object.keys(oy).sort((a, b) => oy[b] - oy[a])[0]; return k && oy[k] >= 2 ? k : ''; };
  /* resim (Image, canvas, video) → numara */
  function resim(el, gw, gh, buyuk){ const k = Math.min(1, (buyuk || 720) / Math.max(gw, gh)), c = resim.c = resim.c || document.createElement('canvas'); c.width = Math.max(2, Math.round(gw * k)); c.height = Math.max(2, Math.round(gh * k)); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(el, 0, 0, c.width, c.height); return kare(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); }
  let bd = null; async function yerli(){ if (bd !== null) return bd; bd = false; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('ean_13')) bd = new BarcodeDetector({ formats: ['ean_13'] }); } catch(e){} return bd; }
  async function dosya(f){
    const url = URL.createObjectURL(f); try { const im = new Image(); im.src = url; await im.decode(); const y = await yerli(); if (y){ try { const r = (await y.detect(im)).map(b => duz(b.rawValue)).find(Boolean); if (r) return r; } catch(e){} }
      for (const b of [900, 1500, 560]){ const oy = resim(im, im.naturalWidth, im.naturalHeight, b), k = en(oy) || Object.keys(oy)[0]; if (k) return k; } return ''; } finally { URL.revokeObjectURL(url); }
  }
  return { duz, gecerli, cizgi, kare, en, resim, dosya, yerli };
})();

/* kamera penceresi: numara bulununca then(numara) çağrılır; kamera yoksa fotoğraf ya da elle yazma */
function barkodSheet(then){
  const box = openSheet('Barkodu okut', `<div class="brk"><video id="brk-v" playsinline muted></video><i aria-hidden="true"></i><p class="brk-m" id="brk-m" role="status">Kamera açılıyor…</p></div>
    <p class="hint">Kitabın arka kapağındaki çizgili barkodu çerçeveye getir. Görüntü cihazından çıkmaz.</p>
    <div class="row"><label class="btn">${I.camera}Fotoğraftan oku<input type="file" accept="image/*" hidden id="brk-f"></label>${aktBtn('#brk-f')}<button class="btn" id="brk-i" hidden>Işığı aç</button></div>
    <form class="row kmp-f" id="brk-y"><input class="input" id="brk-n" inputmode="numeric" autocomplete="off" maxlength="20" placeholder="Barkod numarasını yaz" aria-label="Barkod numarası"><button class="btn">Tamam</button></form><p class="err" id="brk-e" role="alert"></p>`);
  const v = $('#brk-v', box), m = $('#brk-m', box), er = $('#brk-e', box), oy = {}; let akis = null, bitti = false, yer = null;
  const kapat = () => { bitti = true; if (akis) akis.getTracks().forEach(t => t.stop()); akis = null; };
  const bul = k => { if (bitti) return; kapat(); try { if (navigator.vibrate) navigator.vibrate(40); } catch(e){} closeSheet(); then(k); };
  const don = async () => {
    if (bitti) return; if (!document.contains(v)) return kapat(); // pencere kapandı
    if (v.readyState >= 2 && v.videoWidth && !document.hidden){
      try { if (yer){ const r = (await yer.detect(v)).map(b => BRK.duz(b.rawValue)).find(Boolean); if (r) return bul(r); } } catch(e){ yer = null; }
      const o = BRK.resim(v, v.videoWidth, v.videoHeight, 640); Object.keys(o).forEach(k => { oy[k] = (oy[k] || 0) + o[k]; }); const k = BRK.en(oy); if (k) return bul(k);
    }
    setTimeout(don, 90);
  };
  (async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('yok'); const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      if (bitti || !document.contains(v)){ s.getTracks().forEach(t => t.stop()); return; } akis = s; v.srcObject = s; await v.play().catch(() => {}); yer = await BRK.yerli(); m.textContent = 'Barkodu çerçeveye getir';
      const t = s.getVideoTracks()[0], cap = t.getCapabilities ? t.getCapabilities() : {}; if (cap.torch){ const b = $('#brk-i', box); let ac = false; b.hidden = false; b.addEventListener('click', () => { ac = !ac; t.applyConstraints({ advanced: [{ torch: ac }] }).then(() => { b.textContent = ac ? 'Işığı kapat' : 'Işığı aç'; }, () => { b.hidden = true; }); }); }
      don();
    } catch(e){ if (!document.contains(v)) return; v.parentNode.classList.add('yok'); m.textContent = e && e.name === 'NotAllowedError' ? 'Kamera izni verilmedi. Fotoğraf seçebilir ya da numarayı yazabilirsin.' : 'Bu cihazda kamera açılamadı. Fotoğraf seçebilir ya da numarayı yazabilirsin.'; }
  })();
  $('#brk-f', box).addEventListener('change', async e => { const f = e.target.files && e.target.files[0]; if (!f) return; er.textContent = ''; m.textContent = 'Fotoğraf okunuyor…'; let k = ''; try { k = await BRK.dosya(f); } catch(x){} e.target.value = ''; if (k) bul(k); else { m.textContent = 'Barkodu çerçeveye getir'; er.textContent = 'Bu fotoğrafta barkod okuyamadım. Daha yakından ve düz çek ya da numarayı yaz.'; } });
  $('#brk-y', box).addEventListener('submit', e => { e.preventDefault(); const k = BRK.duz($('#brk-n', box).value); if (k) bul(k); else er.textContent = 'Bu numara geçerli bir kitap barkodu değil. 13 haneyi çizgilerin altından yaz.'; });
}
