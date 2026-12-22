/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * puan.js: YKS puan ve sıralama tahmini (İlerleme > Hedef).
 * Netlerden TYT, SAY, EA, SÖZ ve DİL sınav puanını, diploma notuyla yerleştirme puanını ve
 * geçen yılın dağılımına göre yaklaşık başarı sırasını hesaplar; hedef sıralama için kaç net gerektiğini söyler.
 *
 * Katsayılar: 2026-YKS sonuçlarından türetilmiş net başına puanlar (ÖSYM katsayı yayımlamaz; her yıl değişir).
 * Sıralama: ÖSYM "2026-YKS Sayısal Bilgiler", yerleştirme puanlarının yığınsal dağılımı (belirtilen puan ve
 * üstündeki aday sayısı). Aradaki puanlar için logaritmik ara değer alınır. Sonuç her zaman tahmindir.
 */
'use strict';

const PN_YEAR = 2026;
const PN_TESTS = {
  tur: ['TYT Türkçe', 40], sos: ['TYT Sosyal Bilimler', 20], mat: ['TYT Temel Matematik', 40], fen: ['TYT Fen Bilimleri', 20],
  amat: ['AYT Matematik', 40], fiz: ['AYT Fizik', 14], kim: ['AYT Kimya', 13], bio: ['AYT Biyoloji', 13],
  edb: ['AYT Edebiyat', 24], ta1: ['AYT Tarih-1', 10], co1: ['AYT Coğrafya-1', 6], ta2: ['AYT Tarih-2', 11], co2: ['AYT Coğrafya-2', 11], fel: ['AYT Felsefe grubu', 12], din: ['AYT Din Kültürü', 6],
  ydt: ['YDT Yabancı Dil', 80]
};
const PN_SHORT = { tur: 'Türkçe', sos: 'Sosyal', mat: 'Matematik', fen: 'Fen', amat: 'Matematik', fiz: 'Fizik', kim: 'Kimya', bio: 'Biyoloji', edb: 'Edebiyat', ta1: 'Tarih-1', co1: 'Coğrafya-1', ta2: 'Tarih-2', co2: 'Coğrafya-2', fel: 'Felsefe', din: 'Din Kült.', ydt: 'Yabancı dil' };
const PN_K = {
  TYT: { b: 150.77, tur: 2.71, sos: 3.13, mat: 3.25, fen: 2.58 },
  SAY: { b: 121.77, tur: 1.23, sos: 1.42, mat: 1.47, fen: 1.17, amat: 3.02, fiz: 2.53, kim: 2.52, bio: 2.61 },
  EA: { b: 123.59, tur: 1.20, sos: 1.38, mat: 1.43, fen: 1.14, amat: 2.94, edb: 3.28, ta1: 2.37, co1: 2.55 },
  SOZ: { b: 122.83, tur: 1.14, sos: 1.32, mat: 1.37, fen: 1.09, edb: 3.13, ta1: 2.26, co1: 2.43, ta2: 3.24, co2: 2.93, fel: 4.20, din: 1.99 },
  DIL: { b: 109.65, tur: 1.42, sos: 1.64, mat: 1.71, fen: 1.35, ydt: 2.59 }
};
const PN_NAME = { TYT: 'TYT', SAY: 'Sayısal', EA: 'Eşit ağırlık', SOZ: 'Sözel', DIL: 'Dil' };
// yerleştirme puanı → o puan ve üstündeki aday sayısı (ÖSYM 2026)
const PN_CUM = {
  TYT: [[550, 112], [530, 2045], [510, 8638], [490, 22600], [470, 45313], [450, 76021], [430, 115071], [410, 163211], [390, 225038], [370, 305570], [350, 412011], [330, 553526], [310, 735519], [290, 961261], [270, 1219171], [250, 1499060], [230, 1782951], [210, 2033331], [190, 2166477], [170, 2186977], [150, 2187734]],
  SAY: [[550, 154], [530, 3500], [510, 12887], [490, 27402], [470, 44919], [450, 63669], [430, 83511], [410, 105112], [390, 129485], [370, 157778], [350, 191247], [330, 232317], [310, 282213], [290, 344726], [270, 425443], [250, 533920], [230, 681176], [210, 858167], [190, 1019046], [170, 1117304], [150, 1135198]],
  EA: [[550, 12], [530, 98], [510, 394], [490, 1118], [470, 2482], [450, 5299], [430, 12363], [410, 29700], [390, 58772], [370, 97839], [350, 148570], [330, 215631], [310, 307918], [290, 429479], [270, 585271], [250, 775922], [230, 990764], [210, 1196809], [190, 1347025], [170, 1412649], [150, 1421093]],
  SOZ: [[550, 4], [530, 14], [510, 69], [490, 221], [470, 606], [450, 1566], [430, 4058], [410, 10184], [390, 22750], [370, 45237], [350, 82479], [330, 140496], [310, 223004], [290, 333238], [270, 474443], [250, 642816], [230, 814264], [210, 953036], [190, 1040347], [170, 1078859], [150, 1085505]],
  DIL: [[550, 14], [530, 231], [510, 942], [490, 2252], [470, 4241], [450, 7472], [430, 12254], [410, 18566], [390, 26352], [370, 34585], [350, 43129], [330, 51784], [310, 60948], [290, 70670], [270, 81109], [250, 92274], [230, 104127], [210, 116152], [190, 125789], [170, 131233], [150, 132714]]
};
const PN_AREA = { SAY: ['amat', 'fiz', 'kim', 'bio'], EA: ['amat', 'edb', 'ta1', 'co1'], SOZ: ['edb', 'ta1', 'co1', 'ta2', 'co2', 'fel', 'din'], DIL: ['ydt'] };

function pnState(){
  const d = DB.d.calc = DB.d.calc || {};
  if (!d.area) d.area = ({ SAY: 'SAY', EA: 'EA', SOZ: 'SOZ', DIL: 'DIL' })[DB.d.profile.track] || 'SAY';
  d.nets = d.nets || {}; if (d.obp == null) d.obp = 80;
  return d;
}
const pnNet = k => { const v = Number(pnState().nets[k]); return isFinite(v) ? Math.max(-PN_TESTS[k][1] / 4, Math.min(PN_TESTS[k][1], v)) : 0; };
function pnRaw(type){
  const k = PN_K[type]; let p = k.b, any = false;
  Object.keys(k).forEach(t => { if (t === 'b') return; const n = pnNet(t); if (n) any = true; p += k[t] * n; });
  // ÖSYM: TYT Türkçe ya da Temel Matematikten en az 0,5 net; alan puanı için alan testlerinden birinde en az 0,5 net
  if (pnNet('tur') < 0.5 && pnNet('mat') < 0.5) return null;
  if (type !== 'TYT' && !PN_AREA[type].some(t => pnNet(t) >= 0.5)) return null;
  return any ? Math.max(100, Math.min(560, p)) : null;
}
const pnPlace = p => p == null ? null : p + Math.max(50, Math.min(100, Number(pnState().obp) || 0)) * 5 * 0.12;
function pnRank(type, score){
  if (score == null) return null;
  const t = PN_CUM[type];
  if (score >= t[0][0]){ const [s0, c0] = t[0], [s1, c1] = t[1]; return Math.max(1, Math.round(Math.exp(Math.log(c0) + (score - s0) * (Math.log(c0) - Math.log(c1)) / (s0 - s1)))); }
  for (let i = 0; i < t.length - 1; i++){
    const [s0, c0] = t[i], [s1, c1] = t[i + 1];
    if (score <= s0 && score >= s1) return Math.round(Math.exp(Math.log(c1) + (score - s1) / (s0 - s1) * (Math.log(c0) - Math.log(c1))));
  }
  return t[t.length - 1][1];
}
function pnScoreFor(type, rank){
  const t = PN_CUM[type];
  if (rank <= t[0][1]) return 550;
  for (let i = 0; i < t.length - 1; i++){
    const [s0, c0] = t[i], [s1, c1] = t[i + 1];
    if (rank >= c0 && rank <= c1) return s1 + (Math.log(c1) - Math.log(rank)) / (Math.log(c1) - Math.log(c0)) * (s0 - s1);
  }
  return t[t.length - 1][0];
}
const pnFmt = n => n == null ? '–' : (Math.round(n * 100) / 100).toLocaleString('tr', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pnRankFmt = r => r == null ? '–' : r < 1000 ? String(r) : r < 1e6 ? (Math.round(r / 100) / 10).toLocaleString('tr') + ' bin' : (Math.round(r / 1e5) / 10).toLocaleString('tr') + ' milyon';
const pnRankText = r => r == null ? '–' : r.toLocaleString('tr');

/* bir denemenin netleri puan testlerine çevrilir. Dersler toplu girildiyse (EXAM_GRUP) grup neti soru sayısına göre paylaştırılır */
function pnTestNet(e){
  const var1 = s => e.nets[s] ? e.nets[s].n : null, top = (g, ...l) => { if (e.nets[g]) return e.nets[g].n; const v = l.map(var1).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };
  const pay = (g, m) => { const G = e.nets[g] ? e.nets[g].n : null, t = Object.values(m).reduce((a, k) => a + PN_TESTS[k][1], 0), o = {}; Object.keys(m).forEach(s => { const v = G == null ? var1(s) : G * PN_TESTS[m[s]][1] / t; if (v != null) o[m[s]] = v; }); return o; };
  const o = e.set === 'TYT' ? { tur: var1('Türkçe'), sos: top('Sosyal Bilimler', 'Tarih', 'Coğrafya', 'Felsefe', 'Din Kültürü'), mat: var1('Matematik'), fen: top('Fen Bilimleri', 'Fizik', 'Kimya', 'Biyoloji') }
    : e.set === 'AYT-SAY' ? Object.assign({ amat: var1('Matematik') }, pay('Fen Bilimleri', { Fizik: 'fiz', Kimya: 'kim', Biyoloji: 'bio' }))
    : e.set === 'AYT-EA' ? Object.assign({ amat: var1('Matematik') }, pay('Edebiyat ve Sosyal 1', { Edebiyat: 'edb', Tarih: 'ta1', 'Coğrafya': 'co1' }))
    : e.set === 'AYT-SOZ' ? Object.assign(pay('Edebiyat ve Sosyal 1', { Edebiyat: 'edb', Tarih: 'ta1', 'Coğrafya': 'co1' }), pay('Sosyal 2', { 'Tarih-2': 'ta2', 'Coğrafya-2': 'co2', Felsefe: 'fel', 'Din Kültürü': 'din' }))
    : { ydt: var1('İngilizce') };
  Object.keys(o).forEach(k => { if (o[k] == null) delete o[k]; }); return o;
}
/* son denemelerden doldur */
function pnFromExams(){
  const st = pnState(), tyt = examsOf('TYT')[0], ayt = examsOf({ SAY: 'AYT-SAY', EA: 'AYT-EA', SOZ: 'AYT-SOZ', DIL: 'YDT' }[st.area])[0];
  if (!tyt && !ayt) return false;
  const koy = (e, keys) => { const n = pnTestNet(e); keys.forEach(k => { st.nets[k] = Math.round((n[k] || 0) * 100) / 100; }); };
  if (tyt) koy(tyt, ['tur', 'sos', 'mat', 'fen']); if (ayt) koy(ayt, PN_AREA[st.area]);
  return true;
}

function pnInputs(keys){
  const st = pnState();
  return keys.map(k => `<label class="pn-in"><span>${PN_SHORT[k]}<small>${PN_TESTS[k][1]} soru</small></span>
    <input class="input sm" type="number" inputmode="decimal" step="0.25" min="${-PN_TESTS[k][1] / 4}" max="${PN_TESTS[k][1]}" data-pn="${k}" value="${st.nets[k] != null && st.nets[k] !== 0 ? st.nets[k] : ''}" placeholder="0" aria-label="${esc(PN_TESTS[k][0])} neti"></label>`).join('');
}
function pnResults(){
  const st = pnState(), a = st.area;
  const rows = ['TYT', a].map(t => { const raw = pnRaw(t), pl = pnPlace(raw), r = pnRank(t, pl);
    return `<div class="pn-r${t === a ? ' main' : ''}"><p class="pn-t">${PN_NAME[t]}</p><p class="pn-p">${pnFmt(pl)}</p><p class="hint">sınav puanı ${pnFmt(raw)}</p>
      <p class="pn-rank">${r == null ? 'Puan hesaplanmadı' : `≈ <strong>${pnRankFmt(r)}</strong>. sıra`}</p></div>`; }).join('');
  const raw = pnRaw(a), pl = pnPlace(raw), rank = pnRank(a, pl);
  let goal = '';
  const target = Number(st.goal) || 0;
  if (target > 0 && pl != null){
    const need = pnScoreFor(a, target) - pl;
    if (need <= 0) goal = `<p class="pn-goal ok"><strong>Hedefin içindesin.</strong> ${pnRankText(target)}. sıra için ≈ ${pnFmt(pnScoreFor(a, target))} puan yetiyor; sen ${pnFmt(pl)} puandasın.</p>`;
    else {
      const k = PN_K[a], opts = Object.keys(k).filter(t => t !== 'b').map(t => ({ t, need: need / k[t], room: PN_TESTS[t][1] - pnNet(t) })).filter(o => o.need <= o.room).sort((x, y) => x.need - y.need).slice(0, 3);
      // örnek plan: katsayısı yüksek testlerden başla, her testte kalan boşluğun en fazla %60'ını iste
      const plan = []; let rem = need;
      for (const share of [0.6, 1]){
        Object.keys(k).filter(t => t !== 'b').sort((x, y) => k[y] - k[x]).forEach(t => {
          if (rem <= 0.01) return;
          const used = (plan.find(p => p.t === t) || { n: 0 }).n, room = (PN_TESTS[t][1] - pnNet(t)) * share - used;
          if (room <= 0) return;
          const add = Math.min(room, Math.ceil(rem / k[t] * 4) / 4); if (add <= 0) return;
          const e = plan.find(p => p.t === t); if (e) e.n += add; else plan.push({ t, n: add }); rem -= add * k[t];
        });
      }
      goal = `<p class="pn-goal"><strong>≈ ${pnFmt(need)} puan</strong> daha lazım; ${pnRankText(target)}. sıra ≈ ${pnFmt(pnScoreFor(a, target))} puan.</p>
        ${opts.length ? `<p class="f-h">Tek testten kapatmak istersen</p><ul class="pn-opts">${opts.map(o => `<li>${esc(PN_TESTS[o.t][0])}: <strong>+${(Math.ceil(o.need * 4) / 4).toLocaleString('tr')} net</strong></li>`).join('')}</ul>` : ''}
        ${rem <= 0.01 ? `<p class="f-h">Örnek plan</p><ul class="pn-opts">${plan.map(p => `<li>${esc(PN_TESTS[p.t][0])}: <strong>+${(Math.round(p.n * 4) / 4).toLocaleString('tr')} net</strong></li>`).join('')}</ul>` : '<p class="hint">Bu sıralama için netlerin neredeyse tamamı gerekiyor; daha yakın bir ara hedefle başla.</p>'}`;
    }
  }
  return { rows: `<div class="pn-res">${rows}</div>`, goal: goal || (rank ? '<p class="hint">Hedef sıralamanı yaz, kaç net daha gerektiğini göstereyim.</p>' : '<p class="hint">Netlerini yazınca hedefe ne kadar kaldığını gösteririm.</p>') };
}
function puanTab(){
  const st = pnState(), a = st.area, R = pnResults();
  return `<section class="block pn"><div class="block-head"><h2>Puan hesapla</h2><button class="btn sm" data-act="pn-fill">Denememden doldur</button></div>
    <div class="seg small" role="tablist" aria-label="Puan türü">${['SAY', 'EA', 'SOZ', 'DIL'].map(k => `<button class="seg-b${a === k ? ' on' : ''}" data-act="pn-area" data-k="${k}" role="tab" aria-selected="${a === k}">${PN_NAME[k]}</button>`).join('')}</div>
    <h3 class="f-h">TYT netlerin</h3><div class="pn-grid">${pnInputs(['tur', 'sos', 'mat', 'fen'])}</div>
    <h3 class="f-h">${a === 'DIL' ? 'YDT netin' : 'AYT netlerin'}</h3><div class="pn-grid">${pnInputs(PN_AREA[a])}</div>
    <label class="pn-obp"><span class="f-h">Diploma notu</span><input class="input sm" type="number" inputmode="decimal" min="50" max="100" step="0.01" data-pn="obp" value="${st.obp}" aria-label="Diploma notu"><span class="hint">OBP katkısı ≈ ${pnFmt(Math.max(50, Math.min(100, Number(st.obp) || 0)) * 0.6)} puan</span></label>
    <div id="pn-out">${R.rows}</div>
    <div class="pn-goal-b"><h3 class="f-h">Hedef sıralama <span class="f-opt">${PN_NAME[a]}</span></h3>
      <input class="input" id="pn-goal" type="number" inputmode="numeric" min="1" step="1000" placeholder="Örn. 50000" value="${Number(st.goal) || ''}" style="max-width:200px" aria-label="Hedef sıralama">
      <div id="pn-gout">${R.goal}</div></div>
    <p class="hint pn-note">Bu bir <strong>tahmin</strong>. Katsayılar ${PN_YEAR} YKS sonuçlarından türetildi, sıralama ÖSYM'nin ${PN_YEAR} yerleştirme puanı dağılımından. ÖSYM katsayıları her yıl sınavın zorluğuna göre değişir; gerçek puanın ve sıran farklı çıkabilir. Geçen yıl yerleşmiş adaylarda OBP katkısı yarıya iner.</p></section>`;
}
let pnT = null;
document.addEventListener('input', e => {
  const el = e.target.closest('[data-pn], #pn-goal'); if (!el) return;
  const st = pnState();
  if (el.id === 'pn-goal') st.goal = Math.max(0, Math.round(Number(el.value) || 0));
  else if (el.dataset.pn === 'obp') st.obp = el.value === '' ? 80 : Number(el.value);
  else st.nets[el.dataset.pn] = el.value === '' ? 0 : Number(String(el.value).replace(',', '.'));
  const R = pnResults(), out = document.getElementById('pn-out'), go = document.getElementById('pn-gout');
  if (out) out.innerHTML = R.rows; if (go) go.innerHTML = R.goal;
  const h = el.closest('.pn') && el.closest('.pn').querySelector('.pn-obp .hint'); if (h && el.dataset.pn === 'obp') h.textContent = 'OBP katkısı ≈ ' + pnFmt(Math.max(50, Math.min(100, Number(st.obp) || 0)) * 0.6) + ' puan';
  clearTimeout(pnT); pnT = setTimeout(() => DB.save(), 600);
});
Object.assign(ACT, {
  'pn-area': el => { pnState().area = el.dataset.k; DB.save(); render(); },
  'pn-fill': () => { if (pnFromExams()){ DB.save(); render(); toast('Son denemenden dolduruldu.'); } else toast('Önce İlerleme > Denemeler\'e bir deneme ekle.'); }
});
