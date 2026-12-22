/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * kitap.js: basılı kitap takibi (Kaynaklarım → Kitaplar, #/kitap/<id>). Kitap barkodla ya da elle eklenir; kalınan sayfa,
 * ünite ünite test sonuçları ve soru sayıları tutulur. Test sonucu konu haritasına (DB.d.test.t) ve günün soru sayısına
 * işlenir, yanlış numaraları istenirse yanlış defterine açılır. Kalan sayfa ya da testler günlere dağıtılabilir.
 * Kayıt: DB.d.ktp = [{ id, ad, yay, s, x, bar, say, p, q, us, un:[[no, ad, test sayısı, konu]], t:{ 'no.i':[doğru, yanlış, boş, gün, dk, [yanlış soru no]] }, kay:[[gün, ilk, son]], gn, g, t0, son, bit }]
 */
'use strict';

const KTP = {
  l: () => Array.isArray(DB.d.ktp) ? DB.d.ktp : (DB.d.ktp = []),
  bul: id => KTP.l().find(k => k.id === id),
  /* kitap adında ayırt edici olmayan sözcükler */
  GENEL: new Set('tyt ayt ydt yks lgs soru sorular bankasi banka kitap kitabi konu konular anlatimi anlatimli anlatim test testler deneme denemesi denemeleri defteri defter video cozumlu yeni nesil tamami turkce matematik geometri fizik kimya biyoloji tarih cografya felsefe din edebiyat ingilizce mat geo fiz kim biyo sb kb fasikul fasikulleri seti set yayinlari yayinevi yayin yayincilik basim egitim sinif sinavi hazirlik ve ile'.split(' ')),
  imza: k => KNU.duz(k.ad + ' ' + (k.yay || '')).split(/[^a-z0-9]+/).filter(x => (x.length > 2 || /^\d{3}$/.test(x)) && !KTP.GENEL.has(x) && !/^20\d\d$/.test(x)),
  /* özet: testler, sorular, sayfalar */
  say(k){
    const o = { n: 0, b: 0, d: 0, y: 0, bos: 0, p: k.p || 0, say: k.say || 0 }; k.un.forEach(u => { o.n += u[2]; });
    Object.keys(k.t).forEach(i => { const x = k.t[i]; o.b++; o.d += x[0]; o.y += x[1]; o.bos += x[2]; }); o.s = o.d + o.y + o.bos; o.dg = o.d + o.y ? Math.round(o.d / (o.d + o.y) * 100) : 0;
    const a = []; if (o.n) a.push(o.b / o.n); if (o.say) a.push(o.p / o.say); o.y100 = a.length ? Math.round(Math.max(...a) * 100) : 0; return o;
  },
  konu(k, u){ // ünitenin müfredattaki konusu
    if (u[3]) return { s: k.s || (KNU.bul(u[3]) || {}).s || '', k: u[3] }; const c = KTP.memo = KTP.memo || {}, a = k.s + '|' + (k.x || '') + '|' + u[1]; if (!(a in c)){ const b = KNU.bul((k.x ? k.x + ' ' : '') + (k.s ? k.s + ' ' : '') + u[1], { s: k.s, x: k.x }); c[a] = b && b.k ? { s: b.s, k: b.k } : { s: k.s || (b ? b.s : ''), k: '' }; } return c[a];
  },
  /* son 14 günde günde kaç sayfa / test; bitiş günü */
  hiz(k){
    const g0 = dayKey(addDays(new Date(), -13)), gun = (ilk, n) => n / Math.max(3, Math.min(14, Math.round((fromKey(dayKey()) - fromKey(ilk)) / 864e5) + 1)), S = k.kay.filter(x => x[0] >= g0), T = Object.values(k.t).filter(x => x[3] >= g0);
    return { p: S.length ? gun(S.map(x => x[0]).sort()[0], S.reduce((a, x) => a + Math.max(0, x[2] - x[1]), 0)) : 0, t: T.length ? gun(T.map(x => x[3]).sort()[0], T.length) : 0 };
  },
  bitis(k){ const s = this.say(k), h = this.hiz(k), g = Math.max(s.n && h.t ? (s.n - s.b) / h.t : 0, s.say && h.p ? (s.say - s.p) / h.p : 0); return g > 0 && g < 400 ? dayKey(addDays(new Date(), Math.ceil(g))) : ''; },
  /* test sonucu: r = [doğru, yanlış, boş, dk, [no]] ya da null (sil). Konu başarısı ve soru sayısı farkıyla güncellenir. */
  yaz(k, u, i, r){
    const a = u[0] + '.' + i, e = k.t[a], K = this.konu(k, u), ky = K.s && K.k ? K.s + '|' + K.k : '', fark = (n, d, gun) => { if (n) bump(gun, 'test', n); if (ky && (n || d)){ const T = ts().t, x = T[ky] || [0, 0], y = [Math.max(0, x[0] + n), Math.max(0, x[1] + d)]; if (y[0]) T[ky] = [y[0], Math.min(y[0], y[1])]; else delete T[ky]; } };
    if (e) fark(-(e[0] + e[1]), -e[0], e[3]); if (!r){ delete k.t[a]; k.son = Date.now(); this.bitti(k); return; }
    const gun = e ? e[3] : dayKey(); k.t[a] = [r[0], r[1], r[2], gun, r[3] || 0]; if (r[4] && r[4].length) k.t[a].push(r[4]); fark(r[0] + r[1], r[0], gun); k.son = Date.now(); this.bitti(k);
  },
  sayfa(k, p){ // geri gidince aynı günün kaydı düzelir
    p = Math.max(0, Math.min(k.say || 5000, Math.round(p))); const g = dayKey(), s = k.kay[k.kay.length - 1]; if (p === k.p) return; if (s && s[0] === g){ s[2] = p; if (p <= s[1]) k.kay.pop(); } else if (p > (k.p || 0)) k.kay.push([g, k.p || 0, p]); k.kay = k.kay.slice(-60); k.p = p; k.son = Date.now(); this.bitti(k);
  },
  bitti(k){ const s = this.say(k), b = (s.n || s.say) && (!s.n || s.b >= s.n) && (!s.say || s.p >= s.say || s.n); if (b && !k.bit) k.bit = dayKey(); else if (!b) delete k.bit; return !!b; },
  sirali(){ return this.l().slice().sort((a, b) => (a.bit ? 1 : 0) - (b.bit ? 1 : 0) || (b.son || 0) - (a.son || 0)); },

  /* görev ↔ kitap: { k, p:[ilk, son] | null, t:[[ünite, i]…], tn:[test no…] } */
  gorev(t){
    if (t.kb){ const k = this.bul(t.kb.k); return k ? { k, p: t.kb.p || null, t: (t.kb.t || []).map(a => { const u = k.un.find(u => u[0] === a[0]); return u ? [u, a[1]] : null; }).filter(Boolean), tn: [] } : null; }
    if (!this.l().length || (t.type && /video|ders/.test(t.type))) return null; const m = KNU.duz(t.text || t.label || ''), so = new Set(m.split(/[^a-z0-9]+/)); let en = null, ep = 0;
    this.l().forEach(k => { if (t.subject && k.s && t.subject !== k.s && !(/^(Matematik|Geometri)$/.test(t.subject) && /^(Matematik|Geometri)$/.test(k.s))) return; const im = this.imza(k); if (!im.length) return; const n = im.filter(x => so.has(x)).length; if (!n) return; const p = n * 10 + (k.x && so.has(k.x.toLowerCase()) ? 3 : 0) + (k.bit ? 0 : 1) + (k.son || 0) / 1e14; if (p > ep){ ep = p; en = k; } });
    if (!en) return null; const c = this.sayi(YTS.duz(t.text || t.label || '')), T = []; if (c.test.length){ const b = KNU.bul(t.text || '', { s: en.s, x: en.x }), u = b && b.k && en.un.find(u => this.konu(en, u).k === b.k) || (en.un.length === 1 ? en.un[0] : null); if (u) c.test.forEach(n => { if (n <= u[2]) T.push([u, n - 1]); }); }
    return { k: en, p: c.sayfa, t: T, tn: c.test };
  },
  sayi(m){ // "45-60. sayfa", "3 ve 4. test", "sayfa 12 ile 20 arası"
    const A = '(\\d{1,3})\\.?(?:\\s*(?:-|,|ile|ve)\\s*(\\d{1,3})\\.?)?', al = ad => { const x = m.replace(/[–—]/g, '-').match(new RegExp(A + '\\s*(?:' + ad + ')')) || m.match(new RegExp('(?:' + ad + ')[a-z]*\\s*[:.]?\\s*' + A)); return x ? [Number(x[1]), Number(x[2] || x[1])] : null; }, p = al('sayfa|sf\\b|syf'), t = /\d\s*test\s*(?:coz|yap|bitir)/.test(m) && !/\d\./.test(m) ? null : al('test'), l = [];
    if (t && t[1] >= t[0] && t[1] - t[0] < 20) for (let i = t[0]; i <= t[1]; i++) l.push(i); return { sayfa: p && p[1] >= p[0] ? p : null, test: l };
  },
  gorevBitti(t, on){
    const g = this.gorev(t); if (!g) return; if (g.p){ if (on){ if (g.p[1] > (g.k.p || 0)){ t.kbp = g.k.p || 0; this.sayfa(g.k, g.p[1]); } } else if (t.kbp != null){ if (g.k.p === g.p[1]) this.sayfa(g.k, t.kbp); delete t.kbp; } }
    const b = on ? g.t.filter(([u, i]) => !g.k.t[u[0] + '.' + i]) : []; if (b.length) setTimeout(() => toast(b.length > 1 ? `${b.length} testin sonucunu kitabına işle` : 'Testin sonucunu kitabına işle', { label: 'Sonucu gir', fn: () => { go('#/kitap/' + g.k.id); setTimeout(() => ktpTestSheet(g.k, b[0][0], b[0][1], b.slice(1)), 60); } }), 700);
  },

  /* kalan testleri ya da sayfaları günlere böler */
  dagit(k, o){
    const G = [], t = o.tur === 'test', IS = []; if (t) k.un.forEach(u => { for (let i = 0; i < u[2]; i++) if (!k.t[u[0] + '.' + i]) IS.push([u, i]); }); const say = t ? IS.length : Math.max(0, (k.say || 0) - (k.p || 0)); let c = 0, atla = 0;
    const eski = new Set(this.gorevleri(k).map(x => x.t.id));
    for (let i = o.bas || 0; i < 200 && c < say; i++){
      const d = addDays(new Date(), i), g = (d.getDay() + 6) % 7, wk = wkKey(mondayOf(d)), dk = dayKey(d); if (o.son && dk > o.son) break; if (!o.gn.includes(g)) continue;
      const pay = Math.min(o.g, say - c), x = t ? IS.slice(c, c + pay) : null, dq = t ? Math.round(pay * (k.q || 12) * qSec(k.s, this.konu(k, x[0][0]).k) / 60) : Math.round(pay * 3);
      if (o.bos){ const w = DB.week(wk), yuk = w ? w.tasks.reduce((a, q) => a + (q.day === g && !q.done && !q.tk && !eski.has(q.id) ? taskEst(q) : 0), 0) : 0; if (yuk + dq > kcKap(wk, g) * 1.1){ atla++; continue; } }
      G.push({ wk, d: g, k: dk, t: x, p: t ? null : [(k.p || 0) + c + 1, (k.p || 0) + c + pay], dk: Math.max(5, Math.round(dq / 5) * 5), n: pay }); c += pay;
    }
    return { gunler: G, kalan: say - c, atla };
  },
  metin(k, g){ // "345 Matematik: Üslü Sayılar 3-5. test, 36 soru"
    if (g.p) return `${k.ad}: ${g.p[0] === g.p[1] ? g.p[0] : g.p[0] + '-' + g.p[1]}. sayfa`; const B = []; g.t.forEach(([u, i]) => { const s = B[B.length - 1]; if (s && s.u === u && s.b === i - 1) s.b = i; else B.push({ u, a: i, b: i }); });
    return `${k.ad}: ${B.map(x => `${x.u[1]} ${x.a === x.b ? x.a + 1 : (x.a + 1) + '-' + (x.b + 1)}`).join(', ')}. test, ${g.t.length * (k.q || 12)} soru`;
  },
  gorevleri(k){ const o = []; Object.keys(DB.d.weeks).forEach(wk => DB.d.weeks[wk].tasks.forEach(t => { if (t.kb && t.kb.k === k.id && t.src === 'kitap' && !t.done) o.push({ wk, t }); })); return o; },
  /* dağıtımı yazar; eski, yapılmamış kitap görevleri değişir. Dönen iz geri almak için. */
  programa(k, P){
    const eski = this.gorevleri(k), ekle = []; eski.forEach(x => { const w = DB.week(x.wk); w.tasks = w.tasks.filter(t => t !== x.t); });
    P.gunler.forEach(g => { const K = g.t ? this.konu(k, g.t[0][0]) : { s: k.s, k: '' }, m = this.metin(k, g), t = { id: 'b' + newId().slice(0, 8), day: g.d, text: m, label: m, subject: K.s || k.s || '', topic: K.k, type: g.t ? 'soru' : 'diger', done: false, src: 'kitap', km: 1, kb: g.t ? { k: k.id, t: g.t.map(([u, i]) => [u[0], i]) } : { k: k.id, p: g.p } }; DB.ensureWeek(g.wk).tasks.push(t); ekle.push([g.wk, t.id]); });
    DB.save(); return { eski, ekle };
  },
  geri(iz){ iz.ekle.forEach(([wk, id]) => { const w = DB.week(wk); if (w) w.tasks = w.tasks.filter(t => t.id !== id); }); iz.eski.forEach(x => DB.ensureWeek(x.wk).tasks.push(x.t)); DB.save(); }
};

/* ---------- liste ---------- */
const ktpOzet = (k, s) => [s.n ? `${s.b}/${s.n} test` : '', s.say ? `${s.p}/${s.say} sayfa` : s.p ? s.p + '. sayfadasın' : '', s.d + s.y ? `%${s.dg} doğru` : ''].filter(Boolean).join(' · ') || 'Henüz başlamadın';
const ktpSatir = k => { const s = KTP.say(k); return `<li><a class="kmp-k" href="#/kitap/${esc(k.id)}" style="--c:${subjColor(k.s)}"><span class="kmp-kb"><strong>${esc(k.ad)}</strong><span>${esc([k.yay, k.s].filter(Boolean).join(' · ')) || 'Ders seçilmemiş'}</span>${s.n || s.say ? `<span class="wprog-bar"><i style="width:${s.y100}%"></i></span>` : ''}<span>${k.bit ? 'Bitirdin, ' + trDate(k.bit) : ktpOzet(k, s)}</span></span>${I.next}</a></li>`; };
function ktpListe(){
  const l = KTP.sirali(); return `<div class="row"><button class="btn primary" data-act="ktp-bar">${I.camera}Barkod okut</button><button class="btn" data-act="ktp-elle">Elle ekle</button></div>
  ${l.length ? `<ul class="kmp-l">${l.map(ktpSatir).join('')}</ul>` : emptyBlock('İlk kitabını ekle', 'Soru bankanın ya da konu kitabının barkodunu okut. Kaldığın sayfa, çözdüğün testler ve doğru oranın burada birikir.')}`;
}
const ktpLink = t => { const g = !isTeacher() && KTP.l().length ? KTP.gorev(t) : null; return g ? `<a class="tlink" href="#/kitap/${esc(g.k.id)}">Kitabı aç</a>` : ''; };
/* Bugün sayfasının sağ sütunu */
const ktpKart = () => { const l = KTP.sirali().filter(k => !k.bit); return l.length ? `<section class="block ge kmp-b"><div class="block-head"><h2>${l.length > 1 ? 'Kitapların' : 'Kitabın'}</h2><a class="link sm" href="#/kaynak/kitap">Hepsi</a></div><ul class="kmp-l">${l.slice(0, 2).map(ktpSatir).join('')}</ul></section>` : ''; };

/* ---------- kitap sayfası ---------- */
function kitapView(){
  const k = KTP.bul(route.arg); if (!k) return `<a class="back" href="#/kaynak/kitap">${I.back}Kitaplar</a>${emptyBlock('Bu kitap listende yok', 'Kitabın barkodunu okutup yeniden ekleyebilirsin.', '<a class="btn primary" href="#/kaynak/kitap">Kitaplarım</a>')}`;
  const s = KTP.say(k), bt = KTP.bitis(k), h = KTP.hiz(k), kal = s.n - s.b;
  return `<a class="back" href="#/kaynak/kitap">${I.back}Kitaplar</a><header class="page-head kmp-h"><h1>${esc(k.ad)}</h1></header><p class="sub">${esc([k.yay, k.x, k.s].filter(Boolean).join(' · ')) || 'Ders seçilmemiş'}</p>
  <section class="block kmp-o">${s.n || s.say ? `<div class="wprog"><div class="wprog-bar"><div style="width:${s.y100}%"></div></div><span>%${s.y100}</span></div>` : ''}
    <ul class="ge-s">${s.n ? `<li><strong>${s.b}/${s.n}</strong>test</li>` : ''}<li><strong>${s.say ? s.p + '/' + s.say : s.p}</strong>sayfa</li>${s.s ? `<li><strong>${s.s}</strong>soru</li>` : ''}${s.d + s.y ? `<li><strong>%${s.dg}</strong>doğru</li>` : ''}</ul>
    ${k.bit ? '<p class="hint">Bu kitabı bitirdin. Eline sağlık!</p>' : bt ? `<p class="hint">Bu hızla (${h.t ? 'günde ' + fmtNet(Math.round(h.t * 10) / 10) + ' test' : 'günde ' + Math.round(h.p) + ' sayfa'}) kitap <strong>${kmpGun(bt)}</strong> günü biter.</p>` : ''}
    <form class="ktp-p" id="ktp-pf" novalidate><label class="lbl" for="ktp-p">Kaldığın sayfa</label><div class="row kmp-f"><input class="input" id="ktp-p" type="number" inputmode="numeric" min="0" max="${k.say || 5000}" value="${s.p || ''}" placeholder="0"><button class="btn">Kaydet</button></div></form>
    <div class="row">${kal > 0 || s.say > s.p ? `<button class="btn primary" data-act="ktp-plan">${I.cal}Programa dağıt</button>` : ''}<button class="btn" data-act="ktp-duz">Kitabı düzenle</button></div></section>
  <section class="block"><div class="block-head"><h2>Testler</h2>${k.un.length ? '<button class="link sm" data-act="ktp-un">Üniteleri düzenle</button>' : ''}</div>
    ${k.un.length ? `<p class="hint">Çözdüğün testin numarasına dokun, sonucunu yaz. Renk koyulaştıkça doğru oranın yüksek.</p>${k.un.map(u => { const K = KTP.konu(k, u), T = Array.from({ length: u[2] }, (_, i) => k.t[u[0] + '.' + i]), c = T.filter(Boolean), d = c.reduce((a, x) => a + x[0], 0), y = c.reduce((a, x) => a + x[1], 0);
      return `<div class="ktp-u"><p class="ktp-uh"><strong>${esc(u[1])}</strong><span>${c.length}/${u[2]}${d + y ? ` · %${Math.round(d / (d + y) * 100)}` : ''}</span></p>${K.k && K.k !== u[1] ? `<p class="hint">Konu: ${esc(K.k)}</p>` : ''}<div class="ih-g">${T.map((x, i) => { const p = x && x[0] + x[1] ? Math.round(x[0] / (x[0] + x[1]) * 100) : 0; return `<button class="ih-h ${x ? 's' + ihSv(p) : 'yok'}" data-act="ktp-t" data-u="${u[0]}" data-i="${i}" aria-label="${esc(u[1])} test ${i + 1}: ${x ? `${x[0]} doğru, ${x[1]} yanlış` : 'çözülmedi'}"><i></i><span>${i + 1}</span></button>`; }).join('')}</div></div>`; }).join('')}`
      : `<p>Ünitelerini ve her ünitede kaç test olduğunu ekle; çözdüğün testleri tek tek işaretle, sonuçların konu haritana işlensin.</p><div class="row"><button class="btn primary" data-act="ktp-un">Üniteleri ekle</button></div>`}</section>
  <div class="row links"><a class="link" href="#/calis">Çalışma ekranını aç</a><button class="link danger" data-act="ktp-sil">Kitabı kaldır</button></div>`;
}
VIEWS.kitap = kitapView;

/* ---------- ekleme ve düzenleme ---------- */
async function ktpIsbn(bar){ // Open Library: anahtarsız, yalnız barkod numarası gider
  const c = new AbortController(), z = setTimeout(() => c.abort(), 8000); try { const r = await fetch('https://openlibrary.org/search.json?fields=title,publisher,number_of_pages_median&isbn=' + bar, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }), d = ((await r.json()).docs || [])[0]; return d && typeof d.title === 'string' ? { ad: d.title.slice(0, 80), yay: String((d.publisher || [])[0] || '').slice(0, 40), say: Number(d.number_of_pages_median) || 0 } : null; } finally { clearTimeout(z); }
}
function ktpTahmin(ad){ const m = KNU.duz(ad), b = KNU.bul(ad), l = KNU.dersler(m); return { s: l.length === 1 ? l[0] : b && b.kesin ? b.s : l[0] || '', x: /\btyt\b/.test(m) ? 'TYT' : /\bayt\b/.test(m) ? 'AYT' : /\bydt\b/.test(m) ? 'YDT' : '' }; }
function ktpKitapSheet(k, bar){
  const y = !k, e = k || { ad: '', yay: '', s: '', x: '', say: 0, q: 12, bar: bar || '' }; let dk = false;
  const box = openSheet(y ? 'Kitap ekle' : 'Kitabı düzenle', `${bar ? `<p class="hint" id="kt-d" role="status">Barkod ${esc(bar)} · kitabın adını arıyorum…</p>` : ''}
    <label class="lbl" for="kt-ad">Kitabın adı</label><input class="input" id="kt-ad" maxlength="80" value="${esc(e.ad)}" placeholder="Örnek: 345 TYT Matematik Soru Bankası" autocomplete="off">
    <label class="lbl" for="kt-y">Yayınevi <span class="f-opt">isteğe bağlı</span></label><input class="input" id="kt-y" maxlength="40" value="${esc(e.yay || '')}" autocomplete="off">
    <div class="kyd-iki"><div><label class="lbl" for="kt-s">Ders</label><select class="input" id="kt-s"><option value="">Karışık</option>${SUBJ_ORDER.map(s => `<option${s === e.s ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select></div><div><label class="lbl" for="kt-x">Sınav</label><select class="input" id="kt-x"><option value="">Belirtme</option>${['TYT', 'AYT', 'YDT'].map(s => `<option${s === e.x ? ' selected' : ''}>${s}</option>`).join('')}</select></div></div>
    <div class="kyd-iki"><div><label class="lbl" for="kt-p">Kaç sayfa?</label><input class="input" id="kt-p" type="number" inputmode="numeric" min="0" max="5000" value="${e.say || ''}" placeholder="bilmiyorum"></div><div><label class="lbl" for="kt-q">Bir testte kaç soru?</label><input class="input" id="kt-q" type="number" inputmode="numeric" min="1" max="120" value="${e.q || 12}"></div></div>
    <p class="err" id="kt-e" role="alert"></p><div class="row"><button class="btn primary" id="kt-go">${y ? 'Ekle' : 'Kaydet'}</button><button class="btn" data-act="sheet-close">Vazgeç</button></div>`);
  const q = id => $('#' + id, box), tah = () => { if (dk) return; const t = ktpTahmin(q('kt-ad').value); if (t.s) q('kt-s').value = t.s; if (t.x) q('kt-x').value = t.x; };
  if (y) q('kt-ad').addEventListener('input', tah); ['kt-s', 'kt-x'].forEach(i => q(i).addEventListener('change', () => { dk = true; }));
  if (bar) ktpIsbn(bar).then(r => { if (!document.contains(box)) return; q('kt-d').textContent = r ? 'Kitabı buldum. Bilgileri kontrol et, yanlışı varsa düzelt.' : 'Bu barkodun adı açık kitap listesinde yok; bir kez sen yaz, sonra barkodla açılır.'; if (!r) return; if (!q('kt-ad').value.trim()){ q('kt-ad').value = r.ad; tah(); } if (!q('kt-y').value.trim()) q('kt-y').value = r.yay; if (!q('kt-p').value && r.say) q('kt-p').value = r.say; }, () => { if (document.contains(box)) q('kt-d').textContent = 'Kitabın adına şu an bakamadım; sen yazabilirsin.'; });
  q('kt-go').addEventListener('click', () => {
    const ad = q('kt-ad').value.trim().replace(/\s+/g, ' '); if (!ad){ q('kt-e').textContent = 'Kitabın adını yaz.'; return; } if (y && KTP.l().length >= 40){ q('kt-e').textContent = 'En çok 40 kitap takip edebilirsin. Bitenleri kaldırıp yer açabilirsin.'; return; }
    const v = { ad: ad.slice(0, 80), yay: q('kt-y').value.trim().slice(0, 40), s: q('kt-s').value, x: q('kt-x').value, say: Math.max(0, Math.min(5000, Math.round(Number(q('kt-p').value)) || 0)), q: Math.max(1, Math.min(120, Math.round(Number(q('kt-q').value)) || 12)) };
    if (y){ const n = Object.assign({ id: newId().slice(0, 8), bar: bar || '', p: 0, us: 1, un: [], t: {}, kay: [], t0: dayKey(), son: Date.now() }, v); KTP.l().push(n); DB.save(); closeSheet(); go('#/kitap/' + n.id); toast('Kitap eklendi'); }
    else { Object.assign(k, v); if (k.say && k.p > k.say) k.p = k.say; KTP.bitti(k); DB.save(); closeSheet(); render(); }
  });
}
function ktpBarkod(){ loadJS('js/barkod.js').then(() => barkodSheet(bar => { const k = KTP.l().find(x => x.bar === bar); if (k){ go('#/kitap/' + k.id); toast(k.p ? `Kaldığın yer: ${k.p}. sayfa` : 'Kitabın listende'); } else ktpKitapSheet(null, bar); }), () => toast('Barkod okuyucu yüklenemedi. Bağlantını kontrol et.')); }
/* üniteler: ad ve test sayısı; istenirse sınavın konularından doldurulur */
function ktpUniteSheet(k){
  const L = k.un.map(u => ({ no: u[0], ad: u[1], n: u[2], k: u[3] || '' })), box = openSheet('Üniteler ve testler', '<div id="ku"></div>'), el = $('#ku', box), grup = k.s ? [DB.d.profile.track, 'SAY', 'EA', 'SOZ', 'DIL'].reduce((a, t) => a.concat(mufList(t).filter(g => g.subject === k.s && (!k.x || g.exam === k.x) && !a.some(y => y.exam === g.exam))), []) : [];
  if (!L.length) L.push({ no: 0, ad: '', n: 0, k: '' });
  const oku = () => $$('.ku-r', el).forEach((r, i) => { L[i].ad = $('.ku-a', r).value.trim().slice(0, 60); L[i].n = Math.max(0, Math.min(60, Math.round(Number($('.ku-n', r).value)) || 0)); });
  const ciz = f => { el.innerHTML = `<p class="hint">Kitabın içindekiler sayfasına bakıp her ünitenin test sayısını yaz.</p>${grup.length && L.filter(x => x.ad).length < 2 ? `<div class="chips">${grup.slice(0, 3).map((g, i) => `<button class="fchip" data-g="${i}">${esc(g.exam + ' ' + g.subject)} konularından doldur</button>`).join('')}</div>` : ''}
    <ol class="ku-l">${L.map((x, i) => `<li class="ku-r"><input class="input ku-a" maxlength="60" value="${esc(x.ad)}" placeholder="${i + 1}. ünitenin adı" aria-label="${i + 1}. ünitenin adı"><input class="input ku-n" type="number" inputmode="numeric" min="0" max="60" value="${x.n || ''}" placeholder="0" aria-label="${esc(x.ad || (i + 1) + '. ünite')} test sayısı"><button class="icon-btn" data-x="${i}" aria-label="${esc(x.ad || (i + 1) + '. ünite')} sil">${I.close}</button></li>`).join('')}</ol>
    <div class="row"><button class="btn sm" data-e="1">${I.plus}Ünite ekle</button><button class="btn sm" data-h="1">Boş olanlara aynı sayıyı yaz</button></div><p class="err" id="ku-e" role="alert"></p><div class="row"><button class="btn primary" id="ku-go">Kaydet</button></div>`; if (f != null){ const y = $$('.ku-a', el)[f]; if (y) y.focus(); } };
  ciz(); el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; oku(); if (b.dataset.g != null){ const t = grup[b.dataset.g].topics.map(t => ({ no: 0, ad: t.name, n: 0, k: t.name })); L.splice(0, L.length, ...L.filter(x => x.ad), ...t); ciz(); }
    else if (b.dataset.x != null){ const x = L[b.dataset.x], n = Object.keys(k.t).filter(a => x.no && a.split('.')[0] === String(x.no)).length; if (n && b.dataset.armed !== '1'){ b.dataset.armed = '1'; $('#ku-e', el).textContent = `${x.ad} içinde ${n} test sonucu var; silinsin istiyorsan tekrar bas.`; return; } L.splice(b.dataset.x, 1); ciz(); }
    else if (b.dataset.e){ if (L.length < 60) L.push({ no: 0, ad: '', n: 0, k: '' }); ciz(L.length - 1); } else if (b.dataset.h){ const d = L.find(x => x.n); if (!d){ $('#ku-e', el).textContent = 'Önce bir ünitenin test sayısını yaz.'; return; } L.forEach(x => { if (!x.n) x.n = d.n; }); ciz(); }
    else if (b.id === 'ku-go'){
      const l = L.filter(x => x.ad); if (!l.length){ $('#ku-e', el).textContent = 'En az bir ünite yaz.'; return; } if (l.some(x => !x.n)){ $('#ku-e', el).textContent = `${l.find(x => !x.n).ad}: kaç test var? Olmayan üniteyi silebilirsin.`; return; }
      k.us = k.us || 1; const var_ = new Set(l.map(x => String(x.no))); Object.keys(k.t).forEach(a => { const [no, i] = a.split('.'), x = l.find(y => String(y.no) === no); if (!var_.has(no) || (x && Number(i) >= x.n)){ const u = k.un.find(u => String(u[0]) === no); if (u) KTP.yaz(k, u, Number(i), null); } });
      k.un = l.map(x => { const u = [x.no || k.us++, x.ad, x.n]; if (x.k && x.k !== x.ad) u.push(x.k); return u; }); KTP.memo = {}; k.son = Date.now(); KTP.bitti(k); DB.save(); closeSheet(); render(); toast(`${k.un.length} ünite, ${k.un.reduce((a, u) => a + u[2], 0)} test`);
    }
  });
}

/* ---------- test sonucu ---------- */
async function ktpYanlis(k, u, i, nolar){ // yanlış sorular deftere tek tek açılır; aynı soru iki kez açılmaz
  const K = KTP.konu(k, u); try { await ntLoad(); } catch(e){} let n = 0; nolar.forEach(no => { const ad = `${k.ad}, ${u[1]}, ${i + 1}. test, ${no}. soru`.slice(0, 120); if ((NT.list || []).some(x => x.title === ad)) return; ntSave(newNote('wrong', { title: ad, subject: K.s || '', topic: K.k || '' })); n++; }); return n;
}
const ktpNolar = s => Array.from(new Set((String(s).match(/\d{1,3}/g) || []).map(Number).filter(n => n > 0 && n <= 200))).slice(0, 40);
function ktpTestSheet(k, u, i, sira){
  const e = k.t[u[0] + '.' + i], q = e ? e[0] + e[1] + e[2] : k.q || 12, K = KTP.konu(k, u);
  const box = openSheet(`${u[1]}, ${i + 1}. test`, `${K.k ? `<p class="hint">Sonuç konu haritanda "${esc(K.k)}" konusuna işlenir.</p>` : ''}
    <div class="ktp-3">${[['d', 'Doğru', e ? e[0] : ''], ['y', 'Yanlış', e ? e[1] : ''], ['n', 'Soru sayısı', q]].map(([a, ad, v]) => `<div><label class="lbl" for="kt-${a}">${ad}</label><input class="input" id="kt-${a}" type="number" inputmode="numeric" min="0" max="200" value="${v}"${a === 'd' ? ' autofocus' : ''}></div>`).join('')}</div><p class="hint" id="kt-b"></p>
    <label class="lbl" for="kt-no">Yanlış yaptığın sorular <span class="f-opt">isteğe bağlı</span></label><input class="input" id="kt-no" inputmode="text" value="${e && e[5] ? e[5].join(', ') : ''}" placeholder="Örnek: 3, 7, 12" autocomplete="off">
    <label class="switch-row"><input type="checkbox" id="kt-yd" checked><span><strong>Yanlış defterine ekle</strong><span class="hint">Yazdığın sorular tekrar günüyle birlikte defterine açılır.</span></span></label>
    ${sureNow() ? '' : `<label class="lbl" for="kt-dk">Kaç dakika sürdü? <span class="f-opt">isteğe bağlı</span></label><input class="input" id="kt-dk" type="number" inputmode="numeric" min="0" max="240" value="${e && e[4] || ''}">`}
    <p class="err" id="kt-e" role="alert"></p><div class="row"><button class="btn primary" id="kt-go">Kaydet</button>${typeof dnmKitap === 'function' && !e ? `<button class="btn" id="kt-op">Dijital optikle çöz</button>` : ''}${e ? '<button class="btn danger" id="kt-x">Sonucu sil</button>' : ''}</div>`);
  const v = a => Math.max(0, Math.min(240, Math.round(Number(($('#kt-' + a, box) || {}).value)) || 0)), bos = () => { const b = v('n') - v('d') - v('y'); $('#kt-b', box).textContent = $('#kt-d', box).value === '' ? '' : b >= 0 ? `${b} boş, ${fmtNet(netOf(v('d'), v('y')))} net` : 'Doğru ve yanlış, soru sayısını geçti.'; return b; };
  box.addEventListener('input', () => { bos(); $('#kt-e', box).textContent = ''; }); bos();
  $('#kt-go', box).addEventListener('click', async () => {
    const er = $('#kt-e', box), no = ktpNolar($('#kt-no', box).value); if ($('#kt-d', box).value === '' && $('#kt-y', box).value === ''){ er.textContent = 'Kaç doğru, kaç yanlış yaptığını yaz.'; return; } if (bos() < 0){ er.textContent = 'Doğru ve yanlış toplamı soru sayısını geçemez.'; return; } if (no.length > v('y')){ er.textContent = `${no.length} yanlış numarası yazdın ama yanlış sayısı ${v('y')}.`; return; }
    const dk = v('dk'), yeniDk = dk && !(e && e[4]), yd = $('#kt-yd', box).checked; KTP.yaz(k, u, i, [v('d'), v('y'), bos(), dk || (e && e[4]) || 0, no]); if (yeniDk) logWork(dk, { s: K.s || k.s, k: K.k, t: 's', n: v('n') }); DB.save(); closeSheet(); render();
    const n = no.length && yd ? await ktpYanlis(k, u, i, no) : 0, son = sira && sira.length ? sira : null; if (k.bit === dayKey() && KTP.say(k).b === KTP.say(k).n){ if (typeof celebrate === 'function') celebrate(); toast('Kitabın bütün testlerini bitirdin!'); }
    else if (son) toast('Kaydedildi', { label: 'Sıradaki test', fn: () => ktpTestSheet(k, son[0][0], son[0][1], son.slice(1)) }); else toast(n ? `Kaydedildi, ${n} yanlış deftere eklendi` : 'Test sonucu kaydedildi');
  });
  const x = $('#kt-x', box); if (x) x.addEventListener('click', () => { KTP.yaz(k, u, i, null); DB.save(); closeSheet(); render(); toast('Sonuç silindi', { label: 'Geri al', fn: () => { KTP.yaz(k, u, i, [e[0], e[1], e[2], e[4], e[5]]); k.t[u[0] + '.' + i][3] = e[3]; DB.save(); render(); } }); });
  const op = $('#kt-op', box); if (op) op.addEventListener('click', () => { closeSheet(); dnmKitap(k, u, i, v('n') || k.q || 12); });
}

/* ---------- programa dağıtma ---------- */
function ktpPlanSheet(k){
  const s = KTP.say(k), T = [s.n > s.b ? ['test', 'Test'] : null, s.say > s.p ? ['sayfa', 'Sayfa'] : null].filter(Boolean), o = { tur: T[0][0], g: k.g || (T[0][0] === 'test' ? 2 : 10), gn: (k.gn || [0, 1, 2, 3, 4, 5, 6]).slice(), bos: true, bas: new Date().getHours() >= 20 ? 1 : 0, hafta: 1 }, box = openSheet('Programa dağıt', '<div id="kp"></div>'), el = $('#kp', box), ad = () => o.tur === 'test' ? 'test' : 'sayfa'; let P;
  const ciz = () => {
    P = KTP.dagit(k, Object.assign({ son: o.hafta ? dayKey(addDays(fromKey(thisWeek()), o.hafta * 7 - 1)) : '' }, o)); const G = P.gunler, top = G.reduce((a, g) => a + g.n, 0), b = G[G.length - 1], ad1 = o.tur === 'test' ? 1 : 5;
    el.innerHTML = `${T.length > 1 ? `<div class="seg small">${T.map(([a, y]) => `<button class="seg-b${o.tur === a ? ' on' : ''}" data-t="${a}">${y}</button>`).join('')}</div>` : ''}<div class="kmp-say"><span id="kp-g">Günde kaç ${ad()}?</span><div class="stepper" role="group" aria-labelledby="kp-g"><button data-x="${-ad1}" aria-label="Azalt"${o.g <= ad1 ? ' disabled' : ''}>−</button><strong>${o.g}</strong><button data-x="${ad1}" aria-label="Artır"${o.g >= (o.tur === 'test' ? 12 : 100) ? ' disabled' : ''}>+</button></div></div>
      <p class="f-h" id="kp-gl">Hangi günler?</p><div class="chips" role="group" aria-labelledby="kp-gl">${DAYS_S.map((d, i) => `<button class="fchip${o.gn.includes(i) ? ' on' : ''}" data-d="${i}" aria-pressed="${o.gn.includes(i)}">${d}</button>`).join('')}</div>
      <p class="f-h" id="kp-hl">Ne kadarı eklensin?</p><div class="chips" role="group" aria-labelledby="kp-hl">${[[1, 'Bu hafta'], [2, '2 hafta'], [4, '4 hafta'], [0, 'Hepsi']].map(([v, y]) => `<button class="fchip${o.hafta === v ? ' on' : ''}" data-h="${v}" aria-pressed="${o.hafta === v}">${y}</button>`).join('')}</div>
      <label class="switch-row"><input type="checkbox" id="kp-b"${o.bos ? ' checked' : ''}><span><strong>Dolu günleri atla</strong><span class="hint">Programındaki öbür görevlerle birlikte sığmayan güne koymam.</span></span></label>
      ${G.length ? `<div class="kmp-oz"><p><strong>${top} ${ad()}, ${G.length} gün.</strong> ${P.kalan ? `${P.kalan} ${ad()} sonraya kalıyor.` : `Kitap <strong>${kmpGun(b.k)}</strong> günü biter.`}${P.atla ? ` ${P.atla} dolu gün atlandı.` : ''}</p><ul>${G.slice(0, 5).map(g => `<li><span>${kmpGun(g.k)}, ${DAYS_S[g.d]}</span><span>${esc(KTP.metin(k, g).slice(k.ad.length + 2).replace(/, \d+ soru$/, ''))}</span><span>${dkYaz(g.dk)}</span></li>`).join('')}</ul>${G.length > 5 ? `<p class="hint">ve ${G.length - 5} gün daha</p>` : ''}</div>` : `<p class="hint">${o.gn.length ? 'Bu aralıkta uygun gün yok. Dolu günleri de kullanabilir ya da süreyi uzatabilirsin.' : 'En az bir gün seç.'}</p>`}
      <div class="row"><button class="btn primary" id="kp-go"${G.length ? '' : ' disabled'}>Programa ekle</button></div>`;
  };
  ciz(); el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.t){ o.tur = b.dataset.t; o.g = o.tur === 'test' ? 2 : 10; } else if (b.dataset.x) o.g = clamp(o.g + Number(b.dataset.x), 1, 100); else if (b.dataset.d){ const d = Number(b.dataset.d); o.gn = o.gn.includes(d) ? o.gn.filter(x => x !== d) : o.gn.concat(d).sort(); } else if (b.dataset.h) o.hafta = Number(b.dataset.h);
    else if (b.id === 'kp-go'){ k.g = o.g; k.gn = o.gn; const iz = KTP.programa(k, P); closeSheet(); render(); toast(`${iz.ekle.length} güne eklendi`, { label: 'Geri al', fn: () => { KTP.geri(iz); render(); } }); return; } else return; ciz();
  });
  el.addEventListener('change', e => { if (e.target.id === 'kp-b'){ o.bos = e.target.checked; ciz(); } });
}

document.addEventListener('submit', e => { if (e.target.id !== 'ktp-pf') return; e.preventDefault(); const k = KTP.bul(route.arg), p = Math.round(Number($('#ktp-p').value)); if (!k || !(p >= 0)) return; if (k.say && p > k.say){ toast(`Kitap ${k.say} sayfa. Sayfa sayısı yanlışsa kitabı düzenle.`); return; } const o = k.p || 0; KTP.sayfa(k, p); DB.save(); render(); toast(p > o ? `${p - o} sayfa ilerledin` : 'Sayfa güncellendi'); });
const ktpBu = () => KTP.bul(route.arg), ktpUn = (k, no) => k && k.un.find(u => u[0] === Number(no));
Object.assign(ACT, {
  'ktp-bar': () => ktpBarkod(), 'ktp-elle': () => ktpKitapSheet(null), 'ktp-duz': () => { const k = ktpBu(); if (k) ktpKitapSheet(k); }, 'ktp-un': () => { const k = ktpBu(); if (k) ktpUniteSheet(k); },
  'ktp-t': el => { const k = ktpBu(), u = ktpUn(k, el.dataset.u); if (u) ktpTestSheet(k, u, Number(el.dataset.i)); }, 'ktp-plan': () => { const k = ktpBu(); if (k) ktpPlanSheet(k); },
  'ktp-sil': () => { const k = ktpBu(); if (!k) return; const i = KTP.l().indexOf(k), g = KTP.gorevleri(k); KTP.l().splice(i, 1); g.forEach(x => { const w = DB.week(x.wk); w.tasks = w.tasks.filter(t => t !== x.t); }); DB.save(); go('#/kaynak/kitap'); toast('Kitap kaldırıldı', { label: 'Geri al', fn: () => { KTP.l().splice(i, 0, k); g.forEach(x => DB.ensureWeek(x.wk).tasks.push(x.t)); DB.save(); render(); } }); }
});
