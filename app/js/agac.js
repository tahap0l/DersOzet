/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * agac.js: ön koşullu konu ağacı (İlerleme > Konular > Ağaç, #/ilerleme/agac[/konu-kimliği]).
 *  - Konular ve ön koşulları agac-veri.js'ten, durumlar var olan kayıtlardan gelir: konu takibi (DB.d.topicsDone)
 *    ve soru çözme karnesi (DB.d.test.t). Ayrı kayıt tutulmaz.
 *  - Durumlar: o oturdu, z zorlanıyor, y sürüyor, s sırada (ön koşulları tamam), b önce ön koşulu var.
 *  - Aynı veri konu kartında (ihSheet) ve Kebelek'in önerilerinde de kullanılır.
 */
'use strict';

const AGC = { id: '', v: null, no: 0 };
const AGC_AD = { o: 'Oturdu', z: 'Zorlanıyorsun', y: 'Sürüyor', s: 'Sırada', b: 'Ön koşulu eksik' };

/* kimlik → { id, ex, s, k, i, on: [{ id, ned, yum }], son: [id] }; yum: başka dersten, şart değil */
function agcVeri(){
  if (AGC.v) return AGC.v; const V = AGC.v = {}, kim = (ex, s, k) => slugify(ex + ' ' + s + ' ' + k); let i = 0, ex = '', s = '';
  Object.keys(MUF).forEach(e => Object.keys(MUF[e]).forEach(d => MUF[e][d].forEach(k => { const id = kim(e, d, k); V[id] = { id, ex: e, s: d, k, i: i++, on: [], son: [] }; })));
  AGC_VERI.split('\n').forEach(l => {
    let m = l.match(/^# (\S+)\|(.+)$/); if (m){ ex = m[1]; s = m[2]; return; } m = l.match(/^(.+?) ([<+]) (.+?) = (.+)$/); if (!m) return;
    const d = V[kim(ex, s, m[1])], j = m[3].indexOf('/'), a = m[3].slice(0, j), b = m[3].slice(j + 1), o = m[2] === '+' ? [ex, 'TYT', 'AYT'].map(e => V[kim(e, a, b)]).find(Boolean) : j < 0 ? V[kim(ex, s, m[3])] : V[kim(a, s, b)];
    if (!d || !o){ (AGC.bozuk = AGC.bozuk || []).push(l); return; } d.on.push({ id: o.id, ned: m[4], yum: m[2] === '+' }); if (m[2] === '<') o.son.push(d.id);
  });
  return V;
}
/* 'Ders|Konu' (ve varsa sınavı) → düğüm */
const agcBul = (k, ex) => { const [s, ad] = k.split('|'), V = agcVeri(); return [ex, 'TYT', 'AYT', 'YDT'].filter(Boolean).map(e => V[slugify(e + ' ' + s + ' ' + ad)]).find(Boolean) || null; };

/* ---------- durum ---------- */
function agcKarne(n){ return ihKonu(n.s + '|' + n.k); }
/* aynı adlı konu TYT'de de varsa soru karnesi ikisine birden aittir; AYT'yi tek başına "oturdu" saymaz */
const agcOrtak = n => n.ex !== 'TYT' && !!MUF.TYT[n.s] && MUF.TYT[n.s].includes(n.k);
function agcDurumlar(){
  const V = agcVeri(), D = {}, td = topicsDone(); Object.values(V).forEach(n => { const t = agcKarne(n), ort = agcOrtak(n); D[n.id] = t && t.n >= 4 && t.p < 50 ? 'z' : td[n.id] || (!ort && t && t.n >= 8 && t.p >= 70) ? 'o' : !ort && t && t.n >= 4 ? 'y' : ''; });
  Object.values(V).forEach(n => { if (!D[n.id]) D[n.id] = n.on.every(o => o.yum || 'oy'.includes(D[o.id] || '-')) ? 's' : 'b'; }); return D;
}
/* kullanıcının alanındaki dersler: [{ ex, s, ids }] */
const agcDersler = () => mufList(DB.d.profile.track).map(g => ({ ex: g.exam, s: g.subject, ids: g.topics.map(t => t.id) }));
const agcKume = (id, yon) => { const V = agcVeri(), o = new Set(), git = x => (yon === 'on' ? V[x].on.filter(y => !y.yum).map(y => y.id) : V[x].son).forEach(y => { if (!o.has(y)){ o.add(y); git(y); } }); git(id); return o; };
/* zorlanılan konunun temeli: ön koşullarında da zorlanıyorsa en derindeki; yoksa hiç çalışılmamış doğrudan ön koşul */
function agcKok(id, D){
  const V = agcVeri(), td = topicsDone(), ata = [...agcKume(id, 'on')], z = ata.filter(x => D[x] === 'z' && ![...agcKume(x, 'on')].some(y => D[y] === 'z')); if (z.length) return { n: V[z.sort((a, b) => agcKarne(V[a]).p - agcKarne(V[b]).p)[0]], z: true };
  if (Object.keys(td).length < 5) return null; const b = V[id].on.filter(o => !o.yum && 'sb'.includes(D[o.id]))[0]; return b ? { n: V[b.id], z: false } : null;
}
/* sıradaki konular: ön koşulu tamam olanlar, önünü açtığı konu sayısına göre */
function agcSira(ids, D){
  const V = agcVeri(), S = new Set(ids); return ids.filter(x => D[x] === 's' || D[x] === 'y').map(x => ({ n: V[x], a: [...agcKume(x, 'son')].filter(y => D[y] !== 'o' && S.has(y)).length })).sort((a, b) => (D[b.n.id] === 'y') - (D[a.n.id] === 'y') || b.a - a.a || a.n.i - b.n.i);
}
const agcSoz = (n, d) => { const t = agcKarne(n), td = topicsDone()[n.id], eks = n.on.filter(o => !o.yum && !'oy'.includes(AGC.D[o.id])).map(o => agcVeri()[o.id].k); return d === 'o' ? (td && td !== '1' ? `${trDate(td)} günü bitirdin.` : td ? 'Bitti olarak işaretledin.' : `${t.n} soruda yüzde ${t.p} doğrun var; konu oturmuş.`) : d === 'z' ? `${t.n} soruda yüzde ${t.p} doğrun var; tekrar gerekiyor.` : d === 'y' ? `${t.n} soruda yüzde ${t.p} doğrun var, az kaldı.` : d === 's' ? (n.on.some(o => !o.yum) ? 'Ön koşulları tamam, başlayabilirsin.' : 'Ön koşulu yok, buradan başlayabilirsin.') : `Önce ${eks.length > 1 ? eks.slice(0, -1).join(', ') + ' ve ' + eks[eks.length - 1] : eks[0]}.`; };

/* ---------- konu kartının ağaç bölümü ---------- */
const agcSatir = (o, D) => { const x = agcVeri()[o.id], t = agcKarne(x), n = agcVeri()[AGC.kart] || x; return `<li><button class="agc-s" data-act="agc-sec" data-k="${x.id}"><i class="agc-i ${D[x.id]}" aria-hidden="true"></i><span><strong>${x.s !== n.s ? esc(x.s) + ': ' : ''}${esc(x.k)}${x.ex !== n.ex ? ` <small class="agc-x">${x.ex}</small>` : ''}</strong><span>${esc(o.ned)}.</span></span><em>${D[x.id] === 'z' || D[x.id] === 'y' ? '%' + t.p : AGC_AD[D[x.id]] === AGC_AD.b ? 'Bekliyor' : AGC_AD[D[x.id]]}</em></button></li>`; };
function agcBlok(n){
  const D = AGC.D = agcDurumlar(), V = agcVeri(); AGC.kart = n.id; const sart = n.on.filter(o => !o.yum), yum = n.on.filter(o => o.yum);
  return `${sart.length ? `<h3 class="gr-ad">Önce bilmen gerekenler</h3><ul class="agc-l">${sart.map(o => agcSatir(o, D)).join('')}</ul>` : ''}${yum.length ? `<h3 class="gr-ad">Yardımı olur</h3><ul class="agc-l">${yum.map(o => agcSatir(o, D)).join('')}</ul>` : ''}
    ${n.son.length ? `<h3 class="gr-ad">Önünü açtığı konular</h3><div class="chips agc-c">${n.son.map(x => `<button class="fchip" data-act="agc-sec" data-k="${x}">${esc(V[x].k)}${V[x].ex !== n.ex ? ` <small>${V[x].ex}</small>` : ''}</button>`).join('')}</div>` : ''}`;
}
/* bitti anahtarı ve "buraya kadar biliyorum"; yalnız kullanıcının alanındaki konularda */
function agcIsaret(n){
  if (!agcDersler().some(g => g.ids.includes(n.id))) return ''; const td = topicsDone(), kalan = [...agcKume(n.id, 'on')].filter(x => !td[x]).length;
  return `<label class="switch-row agc-b"><input type="checkbox" data-agc="${n.id}"${td[n.id] ? ' checked' : ''}><span><strong>Bu konuyu bitirdim</strong></span></label>${kalan && !td[n.id] ? `<button class="link sm" data-act="agc-hepsi" data-k="${n.id}">Buraya kadarki ${kalan + 1} konuyu biliyorum</button>` : ''}`;
}

/* ---------- sayfa ---------- */
const agcGor = () => { try { return localStorage.getItem('dersozetim.konugor') === 'agac' ? 'agac' : 'konular'; } catch(e){ return 'konular'; } };
const agcSekme = (ag, ek) => `<div class="agc-ust"><div class="seg small agc-g" role="group" aria-label="Görünüm"><a class="seg-b${ag ? '' : ' on'}" href="#/ilerleme/konular"${ag ? '' : ' aria-current="true"'}>Liste</a><a class="seg-b${ag ? ' on' : ''}" href="#/ilerleme/agac"${ag ? ' aria-current="true"' : ''}>Ağaç</a></div>${ek || ''}</div>`;
function agcSecim(){
  const L = agcDersler(), id = (route.arg || '').slice(5), n = agcVeri()[id]; if (n && AGC.yol !== route.arg){ AGC.yol = route.arg; AGC.id = id; ui.agc = { ex: n.ex, s: n.s }; }
  let u = ui.agc; if (!u){ try { u = JSON.parse(localStorage.getItem('dersozetim.agac')); } catch(e){} } if (!u || !L.some(g => g.ex === u.ex && g.s === u.s)){ const b = todayTopics().map(t => agcBul(t.subject + '|' + t.name)).filter(x => x && L.some(g => g.ids.includes(x.id)))[0]; u = b ? { ex: b.ex, s: b.s } : { ex: 'TYT', s: 'Matematik' }; } return ui.agc = u;
}
function agacTab(){
  const u = agcSecim(), L = agcDersler(), D = AGC.D = agcDurumlar(), sn = [...new Set(L.map(g => g.ex))], g = L.find(x => x.ex === u.ex && x.s === u.s), V = agcVeri(), say = x => x.ids.filter(i => D[i] === 'o').length;
  const sira = agcSira(g.ids, D).slice(0, 3), zor = g.ids.filter(x => D[x] === 'z').map(x => ({ n: V[x], k: agcKok(x, D) })), bos = !say(g) && !zor.length;
  const kokler = {}; zor.forEach(({ n, k }) => { const h = k ? k.n : n, x = kokler[h.id] = kokler[h.id] || { h, l: [], z: !k || k.z }; if (h !== n) x.l.push(n); });
  return `${agcSekme(true, sn.length > 1 ? `<div class="seg small agc-e" role="group" aria-label="Sınav">${sn.map(e => `<button class="seg-b${e === u.ex ? ' on' : ''}" data-act="agc-d" data-ex="${e}" data-s="${esc(L.some(x => x.ex === e && x.s === u.s) ? u.s : L.find(x => x.ex === e).s)}" aria-pressed="${e === u.ex}">${e}</button>`).join('')}</div>` : '')}
  <div class="agc-ds" role="group" aria-label="Ders">${L.filter(x => x.ex === u.ex).map(x => `<button class="fchip${x === g ? ' on' : ''}" data-act="agc-d" data-ex="${x.ex}" data-s="${esc(x.s)}" aria-pressed="${x === g}" style="--c:${subjColor(x.s)}"><span class="dot"></span>${esc(x.s)}<small>${say(x)}/${x.ids.length}</small></button>`).join('')}</div>
  ${zor.length ? `<section class="block agc-z"><h2>Zorlandığın yerin temeli</h2><ul class="agc-l">${Object.values(kokler).slice(0, 3).map(({ h, l, z }) => { const ad = l.slice(0, 2).map(n => `${n.k} (%${agcKarne(n).p})`).join(' ve '); return `<li><button class="agc-s" data-act="agc-sec" data-k="${h.id}"><i class="agc-i ${D[h.id]}" aria-hidden="true"></i><span><strong>${esc(h.k)}${h.ex !== u.ex ? ` <small class="agc-x">${h.ex}</small>` : ''}</strong><span>${!z ? `Henüz çalışmadın; ${esc(ad)} buna dayanıyor.` : l.length ? `%${agcKarne(h).p} doğru. ${esc(ad)} da buna dayanıyor; önce burayı toparla.` : `%${agcKarne(h).p} doğru. Ön koşulları tamam; konunun kendisini tekrar et.`}</span></span>${I.next}</button></li>`; }).join('')}</ul></section>` : ''}
  <section class="agc-sr"><h2>${bos ? 'Buradan başla' : 'Sıradaki konular'}</h2>${sira.length ? `<div class="agc-sl">${sira.map(x => `<button class="agc-k" data-act="agc-sec" data-k="${x.n.id}"><strong>${esc(x.n.k)}</strong><span>${D[x.n.id] === 'y' ? `%${agcKarne(x.n).p} doğru, sürüyor` : x.a ? `${x.a} konunun önünü açıyor` : 'Ön koşulları tamam'}</span></button>`).join('')}</div>` : `<p class="hint">${say(g) === g.ids.length ? 'Bu dersin bütün konuları tamam.' : 'Önce zorlandığın konuları toparla; ağacın devamı onlara bağlı.'}</p>`}</section>
  <div class="agc-w"><div class="agc-sol"><div class="agc" style="--c:${subjColor(u.s)}" aria-label="${esc(u.ex + ' ' + u.s)} konu ağacı" role="group"></div>
    <p class="agc-a" aria-hidden="true">${['o', 'y', 's', 'z', 'b'].map(k => `<span><i class="agc-i ${k}"></i>${AGC_AD[k]}</span>`).join('')}</p><div class="agc-m" hidden></div></div>
    <aside class="block agc-p" hidden></aside></div>
  <p class="hint">Yukarıdan aşağıya doğru ilerler; çizgi, üstteki konunun alttaki için gerektiğini gösterir. Konuya dokununca yolu ve nedenleri görünür. Kilit yoktur, istediğin konuya çalışabilirsin.</p>`;
}

/* ---------- yerleşim ---------- */
/* W: genişlik, w: düğüm eni, cap: satırdaki en çok düğüm, yuk(id): ölçülen yükseklik → { y: { id: { x, y, h } }, H } */
function agcYer(ids, W, w, cap, bos, yuk){
  const V = agcVeri(), S = new Set(ids), ust = {}, alt = {}, sv = {}; ids.forEach(id => { ust[id] = V[id].on.filter(o => !o.yum && S.has(o.id)).map(o => o.id); alt[id] = V[id].son.filter(x => S.has(x)); });
  const sev = id => id in sv ? sv[id] : (sv[id] = Math.max(-1, ...ust[id].map(sev)) + 1); ids.forEach(sev);
  ids.forEach(id => { if (!ust[id].length && alt[id].length) sv[id] = Math.max(0, Math.min(...alt[id].map(x => sv[x])) - 1); }); // kökler çocuklarının hemen üstüne
  const kat = []; ids.forEach(id => (kat[sv[id]] = kat[sv[id]] || []).push(id)); const sat = [];
  kat.forEach((k, i) => { const n = Math.ceil(k.length / cap); for (let a = 0, j = 0; j < n; j++){ const c = Math.ceil((k.length - a) / (n - j)); sat.push({ k: i, l: k.slice(a, a + c), ilk: !j }); a += c; } });
  const x = {}, ara = w + bos, diz = (l, istek) => { // istenen yere en yakın, çakışmasız diziliş
    const s = l.slice().sort((a, b) => istek[a] - istek[b] || V[a].i - V[b].i), g = []; s.forEach((id, i) => { g.push({ t: istek[id] - i * ara, n: 1 }); while (g.length > 1 && g[g.length - 2].t > g[g.length - 1].t){ const b = g.pop(), a = g[g.length - 1]; a.t = (a.t * a.n + b.t * b.n) / (a.n + b.n); a.n += b.n; } });
    let i = 0; g.forEach(b => { for (let j = 0; j < b.n; j++, i++) x[s[i]] = Math.min(Math.max(b.t + i * ara, w / 2 + i * ara), W - w / 2 - (s.length - 1 - i) * ara); }); };
  sat.forEach(r => { const e = {}; r.l.forEach((id, i) => { e[id] = W / 2 + (i - (r.l.length - 1) / 2) * ara; }); diz(r.l, e); });
  const ort = l => l.reduce((a, b) => a + x[b], 0) / l.length; for (let t = 0; t < 5; t++){ (t % 2 ? sat.slice().reverse() : sat).forEach(r => { const e = {}; r.l.forEach(id => { const k = t % 2 ? alt[id] : ust[id]; e[id] = k.length ? ort(k) : x[id]; }); diz(r.l, e); }); }
  let y = 12; const o = {}; sat.forEach((r, i) => { if (i) y += r.ilk ? 38 : 24; const h = Math.max(...r.l.map(yuk)); r.l.forEach(id => { o[id] = { x: x[id], y: y + (h - yuk(id)) / 2, h: yuk(id), r: i }; }); r.y = y; r.h = h; y += h; }); return { y: o, H: y + 8, ust, sat, w, bos };
}
/* üstteki konudan alttakine çizgi; ara satırlarda kutuların arkasından değil aralarından geçer */
function agcCizgi(P, a, b){
  const p = P.y[a], q = P.y[b], r = v => Math.round(v * 10) / 10; let x = p.x, y = p.y + p.h, d = `M${r(x)} ${r(y)}`; const git = (x2, y2) => { const k = Math.max(8, (y2 - y) * .5); d += `C${r(x)} ${r(y + k)} ${r(x2)} ${r(y2 - k)} ${r(x2)} ${r(y2)}`; x = x2; y = y2; };
  for (let i = p.r + 1; i < q.r; i++){ const s = P.sat[i], t = x + (q.x - x) * (i - p.r) / (q.r - p.r), m = P.w / 2 + 3, ad = [t].concat(...s.l.map(id => [P.y[id].x - P.w / 2 - P.bos / 2, P.y[id].x + P.w / 2 + P.bos / 2])).filter(v => s.l.every(id => Math.abs(P.y[id].x - v) >= m)).sort((u, v) => Math.abs(u - t) - Math.abs(v - t))[0]; if (ad === undefined) continue; git(ad, s.y); d += `V${r(s.y + s.h)}`; y = s.y + s.h; }
  git(q.x, q.y); return d;
}
function agcKur(){
  const el = $('.agc'); if (!el) return; const u = ui.agc, V = agcVeri(), D = AGC.D, g = agcDersler().find(x => x.ex === u.ex && x.s === u.s); if (!g) return; const W = el.clientWidth; if (!W) return; AGC.en = W;
  const hayalet = [...new Set([].concat(...g.ids.map(id => V[id].on.filter(o => !o.yum && !g.ids.includes(o.id)).map(o => o.id))))], ids = hayalet.concat(g.ids).sort((a, b) => V[a].i - V[b].i), dar = W < 440, bos = dar ? 8 : 16, cap = Math.max(2, Math.floor((W + bos) / ((dar ? 102 : 132) + bos))), w = Math.floor(Math.min(dar ? 128 : 160, (W - bos * (cap - 1)) / cap));
  const td = topicsDone(), rozet = id => { const t = agcKarne(V[id]); return D[id] === 'o' ? `<em class="ok">${I.check}</em>` : D[id] === 'z' || D[id] === 'y' ? `<em>%${t.p}</em>` : D[id] === 's' ? '<em class="nk"></em>' : ''; };
  el.innerHTML = '<svg aria-hidden="true"></svg>' + ids.map(id => `<button class="agc-n ${D[id]}${hayalet.includes(id) ? ' gh' : ''}" data-act="agc-sec" data-k="${id}" style="width:${w}px" aria-label="${esc(V[id].k)}, ${AGC_AD[D[id]].toLocaleLowerCase('tr')}${V[id].on.some(o => !o.yum) ? '. Ön koşulu: ' + esc(V[id].on.filter(o => !o.yum).map(o => V[o.id].k).join(', ')) : ''}"><span lang="tr">${esc(V[id].k)}</span>${hayalet.includes(id) ? `<small>${V[id].ex}</small>` : ''}${rozet(id)}</button>`).join('');
  const B = {}; $$('.agc-n', el).forEach(b => { B[b.dataset.k] = b; }); const Y = {}; ids.forEach(id => { Y[id] = B[id].offsetHeight; }); const P = AGC.P = agcYer(ids, W, w, cap, bos, id => Y[id]);
  ids.forEach(id => { const p = P.y[id]; B[id].style.left = Math.round(p.x - w / 2) + 'px'; B[id].style.top = Math.round(p.y) + 'px'; }); el.style.height = Math.round(P.H) + 'px';
  el.firstChild.innerHTML = [].concat(...ids.map(id => P.ust[id].map(a => `<path data-a="${a}" data-b="${id}" d="${agcCizgi(P, a, id)}"/>`))).join('');
  // ekran okuyucu ve klavye sırası yukarıdan aşağıya olsun
  ids.slice().sort((a, b) => P.y[a].r - P.y[b].r || P.y[a].x - P.y[b].x).forEach(id => el.appendChild(B[id]));
  const gen = el.closest('.agc-w').clientWidth >= 860; $('.agc-w').classList.toggle('gen', gen); if (gen && el.clientWidth !== W && !AGC.don){ AGC.don = true; agcKur(); AGC.don = false; return; }
  if (AGC.id && !B[AGC.id]) AGC.id = ''; agcBoya(); agcPano(); return td;
}
/* seçilen konunun yolu: üstündeki bütün ön koşullar ve altında açtığı konular */
function agcBoya(){
  const el = $('.agc'); if (!el) return; const id = AGC.id, on = id ? agcKume(id, 'on') : new Set(), son = id ? agcKume(id, 'son') : new Set(); el.classList.toggle('sec', !!id);
  $$('.agc-n', el).forEach(b => { const k = b.dataset.k; b.classList.toggle('on', k === id); b.classList.toggle('yol', k === id || on.has(k) || son.has(k)); if (k === id) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  $$('.agc > svg path').forEach(p => { const { a, b } = p.dataset, u = (b === id || on.has(b)) && on.has(a), t = (a === id || son.has(a)) && son.has(b); p.setAttribute('class', u ? 'ust' : t ? 'alt' : ''); });
}
const agcKart = n => `<h2 class="agc-h">${esc(n.k)}</h2>${ihGovde(n.s + '|' + n.k, n)}`;
/* geniş ekranda sağdaki kart, darda altta küçük şerit */
function agcPano(){
  const p = $('.agc-p'), m = $('.agc-m'); if (!p) return; const gen = $('.agc-w').classList.contains('gen'), n = agcVeri()[AGC.id]; p.hidden = !gen; m.hidden = gen || !n;
  if (!gen){ if (n) m.innerHTML = `<span><strong>${esc(n.k)}</strong><span>${esc(agcSoz(n, AGC.D[n.id]))}</span></span><button class="btn primary sm" data-act="agc-kart" data-k="${n.id}">Ayrıntı</button>`; return; }
  p.innerHTML = n ? agcKart(n) : `<h2 class="agc-h">Bir konu seç</h2><p>Seçtiğin konunun ön koşulları, nedenleri ve önünü açtığı konular burada görünür.</p>`;
}
function agcSec(id, odak){
  const acik = !!sheetEl;
  const n = agcVeri()[id], u = ui.agc; if (!n) return; const el = $('.agc'); if (!el){ ihSheet(n.s + '|' + n.k, n.ex); return; } const L = agcDersler(), kendi = L.some(g => g.ids.includes(id));
  if (!$$('.agc-n', el).some(b => b.dataset.k === id) && kendi){ if (sheetEl) closeSheet(); ui.agc = { ex: n.ex, s: n.s }; AGC.id = id; agcSakla(); render(); } else if (kendi || $$('.agc-n', el).some(b => b.dataset.k === id)) AGC.id = id; // başka dersin konusu: o dersin ağacına geç
  agcBoya(); agcPano(); const b = $$('.agc-n').find(x => x.dataset.k === id), gen = $('.agc-w').classList.contains('gen'); if (b && odak !== false){ const r = b.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - (gen ? 20 : 190)) b.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
  if (!gen && acik) ihSheet(n.s + '|' + n.k, n.ex);
}
const agcSakla = () => { try { localStorage.setItem('dersozetim.agac', JSON.stringify(ui.agc)); } catch(e){} };
/* işaretleme değişince sayfayı ve açık kartı tazele */
function agcTaze(){ DB.save(); const n = agcVeri()[AGC.kart]; if (route.page === 'ilerleme') render(); const b = sheetEl && $('.sheet-body', sheetEl); if (b && n && $('.agc-b', b)) b.innerHTML = ihGovde(n.s + '|' + n.k, n); }

/* ---------- Kebelek'in önerileri ---------- */
function agcOner(ekle){
  if (isTeacher()) return; const D = AGC.D = agcDurumlar(), L = agcDersler(), ids = [].concat(...L.map(g => g.ids)), V = agcVeri(), zor = ids.filter(x => D[x] === 'z').map(x => ({ n: V[x], k: agcKok(x, D) })).filter(x => x.k).sort((a, b) => agcKarne(a.n).p - agcKarne(b.n).p)[0];
  if (zor){ const h = zor.k.n; ekle('kok' + h.id, 56, `${zor.n.k} konusunda zorlanıyorsun (%${agcKarne(zor.n).p}). ${zor.k.z ? `Temelindeki ${h.k} de oturmamış (%${agcKarne(h).p}).` : `Temelindeki ${h.k} konusunu henüz çalışmamışsın.`} Önce onu toparlayalım mı?`, 'Yolunu göster', 'kc-git', '#/ilerleme/agac/' + h.id); return; }
  const td = topicsDone(), bit = Object.keys(td).filter(x => V[x]); if (bit.length < 3) return; const w = DB.week(thisWeek()), prog = new Set((w ? w.tasks : []).map(t => t.topic ? topicSlug(t.subject, t.topic) : '')), son = V[bit.sort((a, b) => (td[b] > td[a] ? 1 : -1))[0]], g = L.find(x => x.ids.includes(son.id)) || L[0], s = agcSira(g.ids, D).find(x => !prog.has(topicSlug(x.n.s, x.n.k)) && x.a);
  if (s) ekle('sira' + s.n.id, 26, `${s.n.s} dersinde sıradaki konun ${s.n.k}: ön koşulları tamam, ${s.a} konunun önünü açıyor.`, 'Ağaçta gör', 'kc-git', '#/ilerleme/agac/' + s.n.id);
}

Object.assign(ACT, {
  'agc-d': el => { ui.agc = { ex: el.dataset.ex, s: el.dataset.s }; AGC.id = ''; agcSakla(); const x = $('.agc-ds'), sol = x ? x.scrollLeft : 0, ex = el.dataset.ex, s = el.dataset.s, y = scrollY; render(); const z = $('.agc-ds'); if (z){ z.scrollLeft = sol; const b = $$('.fchip', z).find(q => q.dataset.s === s); if (b){ const r = b.getBoundingClientRect(), k = z.getBoundingClientRect(); if (r.left < k.left || r.right > k.right) b.scrollIntoView({ block: 'nearest', inline: 'center' }); if (el.classList.contains('fchip')) b.focus({ preventScroll: true }); else { const e = $$('.agc-e .seg-b').find(q => q.dataset.ex === ex); if (e) e.focus({ preventScroll: true }); } } } scrollTo(0, y); },
  'agc-sec': el => { const b = el.closest('.agc'), k = el.dataset.k; if (b && AGC.id === k && !$('.agc-w').classList.contains('gen')){ ACT['agc-kart'](el); return; } agcSec(k, !b); },
  'agc-kart': el => { const n = agcVeri()[el.dataset.k]; ihSheet(n.s + '|' + n.k, n.ex); },
  'agc-hepsi': el => { const id = el.dataset.k, td = topicsDone(), y = [id, ...agcKume(id, 'on')].filter(x => !td[x]); y.forEach(x => { td[x] = '1'; }); agcTaze(); toast(`${y.length} konu bitti olarak işaretlendi.`, { label: 'Geri al', fn: () => { y.forEach(x => { if (topicsDone()[x] === '1') delete topicsDone()[x]; }); agcTaze(); } }); }
});
document.addEventListener('change', e => { const t = e.target; if (!t.matches || !t.matches('input[data-agc]')) return; const td = topicsDone(), id = t.dataset.agc; if (t.checked) td[id] = dayKey(); else delete td[id]; agcTaze(); const y = $$('input[data-agc]').find(x => x.dataset.agc === id); if (y) y.focus({ preventScroll: true }); });
/* boş yere dokununca seçim kalkar; ok tuşları ağaçta gezdirir */
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.agc'); if (a && !e.target.closest('.agc-n') && AGC.id){ AGC.id = ''; agcBoya(); agcPano(); } });
document.addEventListener('keydown', e => {
  const b = e.target.closest && e.target.closest('.agc-n'); if (!b || !/^Arrow/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey || !AGC.P) return; const Y = AGC.P.y, k = b.dataset.k, p = Y[k], yan = /Left|Right/.test(e.key), yon = /Left|Up/.test(e.key) ? -1 : 1;
  const l = Object.keys(Y).filter(x => x !== k && (yan ? Y[x].r === p.r && (Y[x].x - p.x) * yon > 0 : (Y[x].r - p.r) * yon > 0)).sort((x, y) => yan ? Math.abs(Y[x].x - p.x) - Math.abs(Y[y].x - p.x) : Math.abs(Y[x].r - p.r) - Math.abs(Y[y].r - p.r) || Math.abs(Y[x].x - p.x) - Math.abs(Y[y].x - p.x));
  if (l[0]){ e.preventDefault(); const h = $$('.agc-n').find(x => x.dataset.k === l[0]); if (h){ h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest' }); } }
});
let agcRt = 0; window.addEventListener('resize', () => { if (!$('.agc')) return; clearTimeout(agcRt); agcRt = setTimeout(() => { const el = $('.agc'); if (el && el.clientWidth !== AGC.en) agcKur(); }, 120); });
