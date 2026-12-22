/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * kamp.js: YouTube oynatma listesi ve kamp takibi (#/kaynak/kamp, #/kamp/<liste>).
 *  - Liste /api/yt?list= ile bir kez alınır ve cihazda saklanır (do-liste-<id>); hesapta yalnız adı, sayısı ve izlenenler durur.
 *  - Kalan süre izleme hızına göre, bitiş günü programa ya da son günlerin temposuna göre hesaplanır.
 *  - Kamp programa dağıtılır (dolu günler atlanabilir); geride kalınca kalan videolar yeniden dağıtılır, geri alınabilir.
 *  - "Rehber Matematik 12-13. video" gibi görevler kendi kampındaki videolara bağlanır; görev bitince videolar izlendi sayılır.
 */
'use strict';

/* { id liste kimliği, ad, ch kanal, s ders, n video sayısı, sn toplam saniye, iz: { videoId: gün }, hz izleme hızı, g günde kaç video, gn: [haftanın günleri], t0 eklendiği gün, bit bitti } */
const KMP = {
  v: {}, kis: {}, bek: {}, memo: {}, ara: null,
  l(){ return Array.isArray(DB.d.kamp) ? DB.d.kamp : (DB.d.kamp = []); },
  bul(id){ return this.l().find(k => k.id === id) || null; },
  linkId(s){ const m = String(s || '').match(/(?:youtube\.com|youtu\.be)\/\S*[?&]list=([A-Za-z][\w-]{11,49})/); return m && !/^(RD|WL|LL)/.test(m[1]) ? m[1] : ''; },
  /* listenin videoları [[kimlik, başlık, saniye]]; cihazda yoksa null */
  vs(id){
    if (this.v[id]) return this.v[id].vs;
    try { const j = JSON.parse(localStorage.getItem('do-liste-' + id) || 'null'); if (j && Array.isArray(j.vs) && j.vs.length){ this.v[id] = j; return j.vs; } } catch(e){} return null;
  },
  /* takip edilmeyen listeler (bakılıp eklenmeyen, kaldırılan) cihazda yer tutmasın; gerekirse yeniden iner */
  temizle(id){ try { for (let i = localStorage.length - 1; i >= 0; i--){ const a = localStorage.key(i) || ''; if (/^do-liste-/.test(a) && a !== 'do-liste-' + id && !this.bul(a.slice(9))) localStorage.removeItem(a); } } catch(e){} },
  async getir(id){ // ağdan al ve sakla
    if (this.bek[id]) return this.bek[id];
    return this.bek[id] = (async () => {
      let r; try { r = await fetch(apiUrl('/api/yt?list=' + encodeURIComponent(id))); } catch(e){ throw new Error('ag'); }
      if (!r.ok) throw new Error(r.status === 404 || r.status === 400 ? 'yok' : 'ag'); const j = await r.json();
      const vs = (Array.isArray(j.vs) ? j.vs : []).filter(v => Array.isArray(v) && /^[\w-]{11}$/.test(v[0])).map(v => [v[0], String(v[1] || 'Video').slice(0, 120), Math.max(0, Math.round(+v[2] || 0))]); if (!vs.length) throw new Error('yok');
      this.v[id] = { at: Date.now(), ad: String(j.title || 'Oynatma listesi').slice(0, 120), ch: String(j.ch || '').slice(0, 60), vs }; delete this.kis[id]; this.memo = {};
      this.temizle(id); try { localStorage.setItem('do-liste-' + id, JSON.stringify(this.v[id])); } catch(e){}
      const k = this.bul(id); if (k){ const n = vs.length, sn = vs.reduce((a, v) => a + v[2], 0); if (k.n !== n || k.sn !== sn){ k.n = n; k.sn = sn; DB.save(); } }
      return this.v[id];
    })().finally(() => { delete this.bek[id]; });
  },
  /* görev satırı için sessizce alınır; gelince sayfa bir kez yenilenir */
  iste(id){ const a = 'liste' + id, y = /^(bugun|program|calis|kamp)$/; if (this.bek[id] || Retry.wait(a)) return; this.getir(id).then(() => { Retry.ok(a); if (y.test(route.page) && !sheetEl) render(); }, () => Retry.fail(a, y, render)); },
  /* başlıklarda ortak olan parçalar atılır: "49 Günde TYT Matematik Kampı 12.Gün | Üslü Sayılar 1 | Rehber Matematik" → "12. gün · Üslü Sayılar 1" */
  kisa(id){
    if (this.kis[id]) return this.kis[id]; const vs = this.vs(id) || [], bol = s => s.replace(/#\S+/g, ' ').split(/\s*[|•·]\s*|\s+[-–—]\s+/).map(x => x.replace(/^[\s\-–:.]+|[\s\-–:]+$/g, '')).filter(Boolean), nm = s => YTS.duz(s).replace(/[^a-z]+/g, ' ').trim(), say = {};
    vs.forEach(v => new Set(bol(v[1]).map(nm)).forEach(x => { say[x] = (say[x] || 0) + 1; })); const cok = Math.max(3, vs.length * .3), kn = {}; // çok videoda geçse de konu adı olan parça kalır
    Object.keys(say).forEach(x => { if (say[x] < cok) return; const b = x && KNU.bul(x); kn[x] = !!(b && b.k) && say[x] < vs.length * .85; });
    return this.kis[id] = vs.map((v, i) => { const t = YTS.duz(v[1]), g = (t.match(/\b(\d{1,3}) ?\. ?gun\b/) || t.match(/\bgun ?[-–:#]? ?(\d{1,3})\b/) || [])[1], p = bol(v[1]).filter(x => { const y = nm(x); return y && ((say[y] || 0) < cok || kn[y]); }); const ad = (p.join(' · ') || v[1]).slice(0, 110); return { n: i + 1, g: g ? +g : 0, ad: g && !/\bgun\b/.test(YTS.duz(ad)) ? `${g}. gün · ${ad}` : ad }; });
  },
  konu(k, i){ const x = this.kisa(k.id)[i]; if (!x) return null; if (x.k === undefined){ const b = KNU.bul(x.ad, { s: k.s }); x.k = b && b.k ? { s: b.s, k: b.k } : null; } return x.k; },
  izli(k, vid){ return !!(k.iz && k.iz[vid]); },
  say(k){ const vs = this.vs(k.id), iz = k.iz || {}, n = vs ? vs.length : k.n || 0, b = vs ? vs.filter(v => iz[v[0]]).length : Math.min(n, Object.keys(iz).length), ks = vs ? vs.reduce((a, v) => a + (iz[v[0]] ? 0 : v[2]), 0) : n ? (k.sn || 0) * (n - b) / n : 0; return { n, b, k: n - b, sn: ks / (k.hz || 1), y: n ? Math.round(b / n * 100) : 0 }; },
  sira(k){ const vs = this.vs(k.id); return vs ? vs.findIndex(v => !this.izli(k, v[0])) : -1; },
  /* izlendi işareti; gun verilmezse bugün */
  izle(k, vid, on, gun){ k.iz = k.iz || {}; if (on) k.iz[vid] = k.iz[vid] || gun || dayKey(); else delete k.iz[vid]; const s = this.say(k); if (s.n && s.b >= s.n){ if (!k.bit) k.bit = dayKey(); } else delete k.bit; this.memo = {}; },

  /* ---------- görev ↔ kamp ---------- */
  /* görevin kampı ve videoları: { k, i: [sıra numaraları] }; kampla ilgisi yoksa null */
  gorev(t){
    if (!t || !this.l().length) return null;
    if (t.kp){ const k = this.bul(t.kp.k), vs = k && this.vs(k.id); return k ? { k, i: vs ? t.kp.v.map(id => vs.findIndex(v => v[0] === id)).filter(i => i >= 0) : [], bek: !vs } : null; }
    if ((t.vm && !t.kk) || t.src === 'focus') return null; const mk = t.id + '|' + (t.kk || '') + '|' + (t.text || ''); if (mk in this.memo) return this.memo[mk]; return this.memo[mk] = this.metin(t);
  },
  metin(t){
    const text = String(t.text || t.label || ''), l = this.linkId(text), d = KNU.duz(text), w = new Set(YTS.ham(d));
    const k = t.kk && this.bul(t.kk) || (l ? this.bul(l) : this.l().map(k => {
      if (t.subject && k.s && t.subject !== k.s && !(KNU_YAKIN[t.subject] || []).includes(k.s)) return null;
      const c = YTS.duz(k.ch).replace(/[^a-z0-9]+/g, ' ').trim(), kn = c.length > 4 && d.includes(' ' + c + ' ') ? 3 : 0, a = YTS.ham(k.ad).filter(x => x.length > 3 && !/^(kamp|video|ders|gun|konu)/.test(x) && YTS.duz(k.s || '') !== x), ay = a.length ? a.filter(x => w.has(x)).length / a.length : 0;
      const p = kn + (/ kamp/.test(d) ? 1.5 : 0) + (ay >= .5 ? 1.5 : 0); return p >= 1.5 ? { k, p } : null;
    }).filter(Boolean).sort((a, b) => (!!a.k.bit - !!b.k.bit) || b.p - a.p).map(x => x.k)[0]);
    if (!k) return null; const vs = this.vs(k.id); if (!vs) return { k, i: [], bek: true };
    const vn = KNU.videolar(text), ks = this.kisa(k.id), b = KNU.bul(text.replace(new RegExp(k.ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), ' '), k.s ? { s: k.s } : null), kn = b && b.k ? vs.map((v, i) => i).filter(i => { const x = this.konu(k, i); return x && x.k === b.k; }) : [];
    const no = vs.map(v => YTS.nolar(YTS.duz(v[1]), b && b.k ? YTS.anahtar(b.k) : ['yok'])), oran = a => no.filter(x => x[a]).length / vs.length;
    let i = [];
    if (vn.l.length){
      if (vn.tur === 'gun') i = ks.filter(x => vn.l.includes(x.g)).map(x => x.n - 1);
      else if (kn.length > 1){ i = kn.filter(j => vn.l.includes(no[j].video)); if (i.length < vn.l.length) i = vn.l.map(n => kn[n - 1]).filter(j => j != null); } // "Üslü sayılar 1 ve 2. video": konunun videolarının sırası
      else if (oran('ders') > .5) i = no.map((x, j) => vn.l.includes(x.ders) ? j : -1).filter(j => j >= 0);
      if (!i.length) i = vn.l.map(n => n - 1).filter(j => j < vs.length);
    } else if (kn.length) i = kn.slice(0, 8);
    else { const s = vs.map((v, j) => j).filter(j => !this.izli(k, vs[j][0])); i = s.slice(0, vn.adet || 1); if (!i.length) i = [vs.length - 1]; }
    return i.length ? { k, i: i.slice(0, 25) } : null;
  },
  /* görev bitince ya da geri açılınca kampındaki videolar da işaretlenir */
  gorevBitti(t, on){ const g = this.gorev(t); if (!g || !g.i.length) return; const vs = this.vs(g.k.id); g.i.forEach(i => { const id = vs[i][0]; if (on) this.izle(g.k, id, true); else if (g.k.iz && g.k.iz[id] === (t.doneOn || dayKey())) this.izle(g.k, id, false); }); },

  /* ---------- programa dağıtma ---------- */
  gorevleri(k, gelecek){ const o = [], bu = thisWeek(), di = todayIdx(); Object.keys(DB.d.weeks).forEach(wk => DB.d.weeks[wk].tasks.forEach(t => { if (t.kp && t.kp.k === k.id && !t.done && !t.tk && (!gelecek || wk > bu || (wk === bu && t.day >= di))) o.push({ wk, t }); })); return o; },
  /* { gunler: [{ wk, d, i: [sıralar], dk }], kalan } */
  dagit(k, o){
    const vs = this.vs(k.id) || [], R = vs.map((v, i) => i).filter(i => !this.izli(k, vs[i][0])), out = [], bas = new Date(), eski = new Set(this.gorevleri(k).map(x => x.t.id)), hz = k.hz || 1; bas.setHours(12, 0, 0, 0); let atla = 0;
    const yuk = (wk, d) => { const w = DB.week(wk); return w ? w.tasks.reduce((a, t) => a + (t.day === d && !t.done && !t.tk && !eski.has(t.id) ? taskEst(t) : 0), 0) : 0; };
    for (let g = o.bas || 0; R.length && g < 400 && out.length < 200; g++){
      const x = addDays(bas, g), wk = wkKey(mondayOf(x)), d = (x.getDay() + 6) % 7; if (!o.gn.includes(d)) continue; if (o.son && dayKey(x) > o.son) break;
      let n = Math.min(o.g, R.length); if (o.bos){ const bosluk = kcKap(wk, d) * 1.1 - yuk(wk, d); let s = 0, m = 0; while (m < n && s + vs[R[m]][2] / 60 / hz * 1.15 <= bosluk){ s += vs[R[m]][2] / 60 / hz * 1.15; m++; } if (!m){ atla++; if (atla < 60) continue; m = 1; } n = m; }
      const i = R.splice(0, n); out.push({ wk, d, k: dayKey(x), i, dk: Math.round(i.reduce((a, j) => a + vs[j][2], 0) / 60 / hz) });
    }
    return { gunler: out, kalan: R.length, atla };
  },
  /* dağıtılan günleri göreve çevirir; eski kamp görevleri kalkar. Geri almak için ne değiştiğini döndürür */
  yaz(k, P){
    const sil = this.gorevleri(k).map(x => { const w = DB.week(x.wk); w.tasks = w.tasks.filter(t => t !== x.t); return x; }), ekle = [], vs = this.vs(k.id), ks = this.kisa(k.id);
    P.gunler.forEach(g => {
      const ns = g.i.map(i => i + 1), ar = ns.length === 1 ? ns[0] + '.' : ns.every((n, j) => !j || n === ns[j - 1] + 1) ? `${ns[0]}-${ns[ns.length - 1]}.` : ns.join(', ') + '.', kn = g.i.map(i => this.konu(k, i)).filter(Boolean), ad = Array.from(new Set(kn.map(x => x.k)));
      const t = { id: 'm' + newId().slice(0, 8), day: g.d, text: `${k.ch || k.ad} kampı ${ar} video`, label: `${(k.ch || k.ad).slice(0, 40)} ${ar} video${ad.length ? ': ' + ad.slice(0, 2).join(', ') : g.i.length === 1 ? ': ' + ks[g.i[0]].ad.slice(0, 60) : ''}`, detail: '', type: 'video', subject: kn[0] ? kn[0].s : k.s || '', topic: ad.length === 1 ? ad[0] : '', done: false, src: 'kamp', kp: { k: k.id, v: g.i.map(i => vs[i][0]) } };
      DB.ensureWeek(g.wk).tasks.push(t); ekle.push({ wk: g.wk, t });
    });
    k.g = P.o.g; k.gn = P.o.gn; DB.save(); this.memo = {}; return { sil, ekle };
  },
  geri(iz){ iz.ekle.forEach(x => { const w = DB.week(x.wk); if (w && !x.t.done) w.tasks = w.tasks.filter(t => t.id !== x.t.id); }); iz.sil.forEach(x => DB.ensureWeek(x.wk).tasks.push(x.t)); this.memo = {}; DB.save(); },
  /* günü geçmiş ama izlenmemiş video sayısı */
  geride(k){ const bu = thisWeek(), di = todayIdx(); return this.gorevleri(k).filter(x => x.wk < bu || (x.wk === bu && x.t.day < di)).reduce((a, x) => a + x.t.kp.v.filter(id => !this.izli(k, id)).length, 0); },
  /* bitiş günü: programdaki son kamp görevi, yoksa son 14 günün temposu */
  bitis(k){
    const s = this.say(k); if (!s.k) return null; const G = this.gorevleri(k, true).map(x => dayKey(addDays(fromKey(x.wk), x.t.day))).sort(), pv = this.gorevleri(k, true).reduce((a, x) => a + x.t.kp.v.filter(id => !this.izli(k, id)).length, 0);
    if (G.length && pv >= s.k) return { k: G[G.length - 1], prog: 1 };
    const b0 = dayKey(addDays(new Date(), -13)), t0 = k.t0 && k.t0 > b0 ? k.t0 : b0, gun = Math.max(1, Math.round((fromKey(dayKey()) - fromKey(t0)) / 864e5) + 1), n = Object.values(k.iz || {}).filter(x => x >= t0).length; if (n < 2 || gun < 2) return null;
    const h = n / gun; return { k: dayKey(addDays(new Date(), Math.ceil(s.k / h))), h };
  }
};
const kmpSure = sn => { const m = Math.round(sn / 60); return m >= 60 ? Math.floor(m / 60) + ' sa' + (m % 60 && m < 1200 ? ' ' + m % 60 + ' dk' : '') : m + ' dk'; };
const kmpGun = k => { const d = fromKey(k), y = d.getFullYear() !== new Date().getFullYear(); return fmtDay(d) + (y ? ' ' + d.getFullYear() : ''); };
const kmpKapak = (id, w) => `<img src="https://i.ytimg.com/vi/${encodeURIComponent(id)}/mqdefault.jpg" alt="" loading="lazy" width="${w || 120}" height="${Math.round((w || 120) * .5625)}">`;
const kmpHata = e => e && e.message === 'yok' ? 'Bu liste bulunamadı. Gizli ya da silinmiş olabilir; bağlantıyı kontrol et.' : navigator.onLine === false ? 'İnternet yok. Bağlanınca yeniden dene.' : "YouTube'a şu an ulaşılamadı. Biraz sonra yeniden dene.";

/* ---------- kamplarım ---------- */
function kmpSatir(k){
  const s = KMP.say(k), i = KMP.sira(k), gr = KMP.geride(k), vs = KMP.vs(k.id);
  return `<li><a class="kmp-k" href="#/kamp/${esc(k.id)}" style="--c:${subjColor(k.s)}"><span class="kmp-kb"><strong>${esc(k.ad)}</strong><span>${esc([k.ch, k.s].filter(Boolean).join(' · '))}</span>
    <span class="wprog-bar" aria-hidden="true"><i style="width:${s.y}%"></i></span><span>${k.bit ? `Bitti, ${s.n} video` : `${s.b}/${s.n} video · ${kmpSure(s.sn)} kaldı`}${gr ? ` · <b class="kmp-gr">${gr} video geride</b>` : ''}</span>${!k.bit && vs && i >= 0 ? `<span class="kmp-sr">Sıradaki: ${esc(KMP.kisa(k.id)[i].ad)}</span>` : ''}</span>${I.next}</a></li>`;
}
function kmpListe(){
  const l = KMP.l().slice().sort((a, b) => (!!a.bit - !!b.bit) || (b.t0 || '').localeCompare(a.t0 || '')), P = DB.d.profile, T = MUF_TRACK[P.track] || MUF_TRACK.SAY, x = P.track === 'TYT' || P.grade === '9' || P.grade === '10' ? 'TYT' : 'AYT', A = KMP.ara;
  const on = Object.keys(T).reduce((a, e) => a.concat(T[e].map(s => [e, s])), []).filter(([e]) => e === x || !l.length).filter(([e, s]) => !l.some(k => k.s === s && !k.bit)).slice(0, 7);
  return `${l.length ? `<ul class="kmp-l">${l.map(kmpSatir).join('')}</ul>` : ''}
  <section class="block kmp-e"><div class="block-head"><h2>${l.length ? 'Başka kamp ekle' : 'İlk kampını ekle'}</h2></div><p class="hint">Hocanın ya da kampın adını yaz; oynatma listesinin bağlantısını yapıştırman da olur.</p>
    <form class="row kmp-f" id="kmp-f"><input class="input" id="kmp-q" type="search" autocomplete="off" maxlength="200" placeholder="Örnek: TYT matematik kampı" aria-label="Kamp ara ya da bağlantı yapıştır" value="${esc(A ? A.q : '')}"><button class="btn primary">Bul</button></form>
    ${!A ? `<div class="chips">${on.map(([e, s]) => `<button class="fchip" data-act="kmp-oner" data-q="${esc(e + ' ' + s + ' kampı')}">${esc(e + ' ' + s)}</button>`).join('')}</div>` : ''}
    <div id="kmp-r" aria-live="polite">${kmpSonuc()}</div></section>`;
}
function kmpSonuc(){
  const A = KMP.ara; if (!A) return ''; if (A.bek) return `<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Oynatma listeleri aranıyor…</span></div>`; if (A.err) return `<p class="err">${esc(A.err)}</p>`;
  return A.l.length ? `<ul class="yt-list">${A.l.map(x => { const var_ = KMP.bul(x.id); return `<li><button class="ytl" data-act="kmp-ekle" data-id="${esc(x.id)}"${var_ ? ' disabled' : ''}>${x.ilk ? kmpKapak(x.ilk) : `<span class="kmp-bos">${YT_IC}</span>`}<span class="ytl-b"><strong>${esc(x.title)}</strong><span>${esc([x.ch, x.n + ' video'].filter(Boolean).join(' · '))}</span>${var_ ? '<span class="ytl-tags"><span class="tag">Takipte</span></span>' : ''}</span></button></li>`; }).join('')}</ul>` : '<p class="hint">Uygun oynatma listesi bulunamadı. Hocanın adını da yazmayı dene.</p>';
}
async function kmpAra(q){
  q = String(q || '').trim(); const id = KMP.linkId(q) || (/^PL[\w-]{10,48}$/.test(q) ? q : ''); if (id){ kmpEkle(id); return; }
  if (/youtu\.?be/i.test(q)){ KMP.ara = { q, l: [], err: 'Bu bağlantı tek bir videonun. Oynatma listesinin sayfasında Paylaş, Bağlantıyı kopyala de ve onu yapıştır.' }; render(); return; } if (q.length < 3) return;
  const A = KMP.ara = { q, l: [], bek: true }; render();
  try { const r = await fetch(apiUrl('/api/yt?pq=' + encodeURIComponent(q))); if (!r.ok) throw new Error('ag'); const j = await r.json(); A.l = (j.lists || []).filter(x => x && /^[A-Za-z][\w-]{11,49}$/.test(x.id)).slice(0, 12); } catch(e){ A.err = kmpHata(e); }
  A.bek = false; if (KMP.ara === A && route.page === 'kaynak'){ const e = $('#kmp-r'); if (e) e.innerHTML = kmpSonuc(); else render(); }
}
/* listeyi alır, dersini tahmin eder ve onaylatır */
async function kmpEkle(id, gorev){
  if (KMP.bul(id)){ if (gorev){ delete gorev.vm; gorev.kk = id; KMP.memo = {}; DB.save(); closeSheet(); render(); toast('Görev bu kampa bağlandı'); } else go('#/kamp/' + id); return; } if (KMP.l().length >= 12){ toast('En çok 12 kamp takip edilebilir. Bitenlerden birini kaldır.'); return; }
  const box = openSheet('Kampı ekle', `<div id="kmp-yz"><div class="progress"><span class="spinner" aria-hidden="true"></span><span>Videolar alınıyor…</span></div></div>`), el = $('#kmp-yz', box); let j;
  try { j = await KMP.getir(id); } catch(e){ el.innerHTML = `<p class="err">${kmpHata(e)}</p><div class="row"><button class="btn" data-act="sheet-close">Kapat</button></div>`; return; }
  if (!el.isConnected) return; const oy = {}, sy = s => { if (s) oy[s] = (oy[s] || 0) + 1; }, ds = KNU.dersler(KNU.duz(j.ad + ' ' + j.ch)); j.vs.slice(0, 60).forEach(v => { const b = KNU.bul(v[1]); if (b) sy(b.s); }); const s0 = ds[0] || (Object.entries(oy).sort((a, b) => b[1] - a[1])[0] || [''])[0], sn = j.vs.reduce((a, v) => a + v[2], 0);
  el.innerHTML = `<div class="kmp-on">${kmpKapak(j.vs[0][0], 160)}<div><strong>${esc(j.ad)}</strong><p class="hint">${esc(j.ch)} · ${j.vs.length} video · ${kmpSure(sn)}</p></div></div>
    <label class="lbl" for="kmp-s">Hangi ders?</label><select class="input" id="kmp-s"><option value="">Karışık ya da başka</option>${SUBJ_ORDER.map(s => `<option${s === s0 ? ' selected' : ''}>${esc(s)}</option>`).join('')}</select>
    <label class="lbl" for="kmp-b">Buraya kadar kaç videosunu izledin?</label><input class="input" id="kmp-b" type="number" inputmode="numeric" min="0" max="${j.vs.length}" value="0">
    <div class="row"><button class="btn primary" id="kmp-go">Takibe al</button><button class="btn" data-act="sheet-close">Vazgeç</button></div>`;
  $('#kmp-go', el).addEventListener('click', () => {
    const b = clamp(parseInt($('#kmp-b', el).value, 10) || 0, 0, j.vs.length), k = { id, ad: j.ad, ch: j.ch, s: $('#kmp-s', el).value, n: j.vs.length, sn, iz: {}, hz: 1, g: 2, gn: [0, 1, 2, 3, 4, 5, 6], t0: dayKey() };
    const once = dayKey(addDays(new Date(), -30)); j.vs.slice(0, b).forEach(v => { k.iz[v[0]] = once; }); // önceden izlenenler tempoyu bozmasın
    if (KMP.bul(id)) return; KMP.l().unshift(k); KMP.ara = null; KMP.memo = {}; if (b >= j.vs.length) k.bit = dayKey(); if (gorev){ delete gorev.vm; gorev.kk = id; } DB.save(); closeSheet(); if (gorev){ render(); toast('Kamp takibe alındı, görev ona bağlandı'); } else { go('#/kamp/' + id); toast('Kamp takibe alındı'); }
  });
}

/* ---------- tek kamp ---------- */
function kampView(){
  const k = KMP.bul(route.arg); if (!k) return `<a class="back" href="#/kaynak/kamp">${I.back}Kamplar</a>` + emptyBlock('Bu kamp takipte değil', 'Kaldırılmış ya da başka bir hesapta eklenmiş olabilir.', '<a class="btn primary" href="#/kaynak/kamp">Kamplara dön</a>');
  const vs = KMP.vs(k.id), s = KMP.say(k), i = KMP.sira(k), bt = KMP.bitis(k), gr = KMP.geride(k), bas = `<a class="back" href="#/kaynak/kamp">${I.back}Kamplar</a><header class="page-head kmp-h" style="--c:${subjColor(k.s)}"><div><h1>${esc(k.ad)}</h1><p class="sub">${esc([k.ch, k.s].filter(Boolean).join(' · '))}</p></div></header>
  <section class="block kmp-o"><div class="wprog" role="img" aria-label="${s.n} videonun ${s.b} tanesi izlendi"><div class="wprog-bar"><div style="width:${s.y}%"></div></div><span>%${s.y}</span></div>
    <ul class="ge-s"><li><strong>${s.b}/${s.n}</strong>video izlendi</li><li><strong>${s.k ? kmpSure(s.sn) : 'Bitti'}</strong>${s.k ? 'kaldı' : k.bit ? kmpGun(k.bit) : ''}</li>${bt ? `<li><strong>${kmpGun(bt.k)}</strong>${bt.prog ? 'programına göre biter' : 'bu tempoyla biter'}</li>` : ''}</ul>
    ${s.k ? `<div class="kmp-hz" role="group" aria-label="İzleme hızı"><span>İzleme hızın</span>${[1, 1.25, 1.5, 1.75, 2].map(h => `<button class="fchip${(k.hz || 1) === h ? ' on' : ''}" data-act="kmp-hz" data-h="${h}" aria-pressed="${(k.hz || 1) === h}">${String(h).replace('.', ',')}×</button>`).join('')}</div>` : ''}
    ${gr ? `<p class="kmp-gu"><strong>${gr} video geride kaldın.</strong> Kalanları önündeki günlere yeniden dağıtabilirim.</p>` : ''}
    <div class="row">${s.k ? `<button class="btn${gr ? ' primary' : ''}" data-act="kmp-plan">${I.cal}${gr ? 'Yeniden dağıt' : KMP.gorevleri(k).length ? 'Programı değiştir' : 'Programa dağıt'}</button>` : ''}<a class="btn" href="https://www.youtube.com/playlist?list=${esc(k.id)}" target="_blank" rel="noopener">${YT_IC}YouTube'da aç</a></div></section>`;
  if (!vs){
    if (!Retry.wait('liste' + k.id)){ KMP.getir(k.id).then(() => { Retry.ok('liste' + k.id); if (route.page === 'kamp') render(); }, () => { Retry.fail('liste' + k.id, /^kamp$/, render); if (route.page === 'kamp') render(); }); return bas + '<div class="progress"><span class="spinner" aria-hidden="true"></span><span>Video listesi alınıyor…</span></div>'; }
    return bas + emptyBlock('Video listesi alınamadı', 'Neleri izlediğin kayıtlı. Bağlantı gelince liste yeniden yüklenir.', '<button class="btn primary" data-act="kmp-yenile">Yeniden dene</button>');
  }
  const ks = KMP.kisa(k.id), kal = ui.kmpF === 'kalan', gor = vs.map((v, j) => j).filter(j => !kal || !KMP.izli(k, vs[j][0]));
  return bas + `${i >= 0 ? `<section class="block kmp-s"><div class="block-head"><h2>Sıradaki video</h2><span class="hint">${i + 1}. video · ${kmpSure(vs[i][2] / (k.hz || 1))}</span></div><button class="ytl" data-act="kmp-ac" data-i="${i}">${kmpKapak(vs[i][0], 160)}<span class="ytl-b"><strong>${esc(ks[i].ad)}</strong><span>Çalışma ekranında aç</span></span></button><div class="row"><button class="btn primary" data-act="kmp-iz" data-i="${i}">${I.check}İzledim</button></div></section>` : ''}
  <section class="block"><div class="block-head"><h2>Videolar</h2><div class="seg sm" role="group" aria-label="Süz"><button class="${kal ? '' : 'on'}" data-act="kmp-f" data-f="" aria-pressed="${!kal}">Hepsi</button><button class="${kal ? 'on' : ''}" data-act="kmp-f" data-f="kalan" aria-pressed="${kal}">Kalan ${s.k}</button></div></div>
    <ol class="kmp-v">${gor.map(j => { const v = vs[j], ok = KMP.izli(k, v[0]); return `<li class="${ok ? 'ok' : ''}"><button class="kmp-c" data-act="kmp-iz" data-i="${j}" role="checkbox" aria-checked="${ok}" aria-label="${j + 1}. video izlendi">${I.check}</button><button class="kmp-t" data-act="kmp-ac" data-i="${j}"><span class="kmp-n">${j + 1}</span><span>${esc(ks[j].ad)}</span><span class="kmp-d">${kmpSure(v[2])}</span></button></li>`; }).join('')}</ol></section>
  <div class="row links"><button class="link" data-act="kmp-yenile">Listeyi yenile</button><button class="link" data-act="kmp-ders">Dersini değiştir</button><button class="link danger" data-act="kmp-sil">Kampı kaldır</button></div>`;
}
VIEWS.kamp = kampView;
/* Kaynaklarım: takip edilen kamplar ve kitaplar */
function kaynakView(){
  const kt = route.arg === 'kitap' && typeof ktpListe === 'function'; ui.kaynak = kt ? 'kitap' : 'kamp';
  return `<header class="page-head"><h1>Kaynaklarım</h1></header><p class="sub">Takip ettiğin kamplar ve kitaplar. Ne kadar kaldığını, ne zaman biteceğini burada görürsün.</p>
  ${typeof ktpListe === 'function' ? `<div class="seg" role="tablist" aria-label="Kaynak türü"><a class="seg-b${kt ? '' : ' on'}" role="tab" aria-selected="${!kt}" href="#/kaynak/kamp">Kamplar</a><a class="seg-b${kt ? ' on' : ''}" role="tab" aria-selected="${kt}" href="#/kaynak/kitap">Kitaplar</a></div>` : ''}
  ${kt ? ktpListe() : kmpListe()}`;
}
VIEWS.kaynak = kaynakView;

/* ---------- programa dağıtma penceresi ---------- */
function kmpPlanSheet(k){
  const o = { g: k.g || 2, gn: (k.gn || [0, 1, 2, 3, 4, 5, 6]).slice(), bos: true, bas: new Date().getHours() >= 20 ? 1 : 0, hafta: 0 }, s = KMP.say(k), box = openSheet('Programa dağıt', '<div id="kp"></div>'), el = $('#kp', box); let P;
  const ciz = () => {
    const son = o.hafta ? dayKey(addDays(fromKey(thisWeek()), o.hafta * 7 - 1)) : ''; P = KMP.dagit(k, Object.assign({ son }, o)); P.o = o; const G = P.gunler, top = G.reduce((a, g) => a + g.i.length, 0), b = G[G.length - 1], ort = G.length ? Math.round(G.reduce((a, g) => a + g.dk, 0) / G.length) : 0;
    el.innerHTML = `<div class="kmp-say"><span id="kp-g">Günde kaç video?</span><div class="stepper" role="group" aria-labelledby="kp-g"><button data-x="-1" aria-label="Azalt"${o.g <= 1 ? ' disabled' : ''}>−</button><strong>${o.g}</strong><button data-x="1" aria-label="Artır"${o.g >= 8 ? ' disabled' : ''}>+</button></div></div>
      <p class="f-h" id="kp-gl">Hangi günler?</p><div class="chips" role="group" aria-labelledby="kp-gl">${DAYS_S.map((d, i) => `<button class="fchip${o.gn.includes(i) ? ' on' : ''}" data-d="${i}" aria-pressed="${o.gn.includes(i)}">${d}</button>`).join('')}</div>
      <p class="f-h" id="kp-hl">Ne kadarı eklensin?</p><div class="chips" role="group" aria-labelledby="kp-hl">${[[1, 'Bu hafta'], [2, '2 hafta'], [4, '4 hafta'], [0, 'Hepsi']].map(([v, ad]) => `<button class="fchip${o.hafta === v ? ' on' : ''}" data-h="${v}" aria-pressed="${o.hafta === v}">${ad}</button>`).join('')}</div>
      <label class="switch-row"><input type="checkbox" id="kp-b"${o.bos ? ' checked' : ''}><span><strong>Dolu günleri atla</strong><span class="hint">Programındaki öbür görevlerle birlikte sığmayan güne video koymam.</span></span></label>
      ${G.length ? `<div class="kmp-oz"><p><strong>${top} video, ${G.length} gün.</strong> ${P.kalan ? `${P.kalan} video sonraya kalıyor.` : `Kamp <strong>${kmpGun(b.k)}</strong> günü biter.`} Günde ortalama ${kmpSure(ort * 60)}${(k.hz || 1) > 1 ? `, ${String(k.hz).replace('.', ',')}× hızla` : ''}.${P.atla ? ` ${P.atla} dolu gün atlandı.` : ''}</p><ul>${G.slice(0, 6).map(g => `<li><span>${kmpGun(g.k)}, ${DAYS_S[g.d]}</span><span>${g.i.map(i => i + 1).join(', ')}. video</span><span>${kmpSure(g.dk * 60)}</span></li>`).join('')}</ul>${G.length > 6 ? `<p class="hint">ve ${G.length - 6} gün daha</p>` : ''}</div>` : `<p class="err">${o.gn.length ? 'Seçtiğin günlerde boş yer yok. "Dolu günleri atla"yı kapatabilir ya da başka gün ekleyebilirsin.' : 'En az bir gün seç.'}</p>`}
      <div class="row"><button class="btn primary" id="kp-go"${G.length ? '' : ' disabled'}>Programa ekle</button></div>`;
  };
  ciz(); el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) o.g = clamp(o.g + Number(b.dataset.x), 1, 8); else if (b.dataset.d){ const d = Number(b.dataset.d); o.gn = o.gn.includes(d) ? o.gn.filter(x => x !== d) : o.gn.concat(d).sort(); } else if (b.dataset.h) o.hafta = Number(b.dataset.h);
    else if (b.id === 'kp-go'){ const iz = KMP.yaz(k, P); closeSheet(); render(); toast(`${iz.ekle.length} güne ${s.k === P.kalan ? 0 : s.k - P.kalan} video eklendi`, { label: 'Geri al', fn: () => { KMP.geri(iz); render(); } }); return; } else return; ciz();
  });
  el.addEventListener('change', e => { if (e.target.id === 'kp-b'){ o.bos = e.target.checked; ciz(); } });
}
/* izlenince: görev bitti mi, konunun videoları tamam mı */
function kmpIzlendi(k, i){
  const vs = KMP.vs(k.id), x = KMP.konu(k, i), wk = thisWeek(), w = DB.week(wk), t = w && w.tasks.find(t => !t.done && t.kp && t.kp.k === k.id && t.kp.v.includes(vs[i][0]) && t.kp.v.every(id => KMP.izli(k, id)));
  if (k.bit){ if (typeof celebrate === 'function') celebrate(); toast('Kampı bitirdin! ' + k.n + ' video tamam.'); return; }
  if (t){ toast('Bu görevin videoları bitti', { label: 'Görevi bitir', fn: () => { taskDone(wk, t.id, true); DB.save(); render(); } }); return; }
  if (!x || !vs.every((v, j) => { const y = KMP.konu(k, j); return !y || y.k !== x.k || KMP.izli(k, v[0]); })) return; const m = mufEs({ text: x.k, topic: x.k, subject: x.s, km: 1 }); if (m && !topicsDone()[m.id]) toast(`${m.name} videoları bitti`, { label: 'Konuyu bitti say', fn: () => { topicsDone()[m.id] = dayKey(); DB.save(); render(); } });
}
/* videoyu çalışma ekranında açar */
function kmpAc(k, i){
  const v = KMP.vs(k.id)[i], x = KMP.konu(k, i), c = calNew({ ad: KMP.kisa(k.id)[i].ad, s: x ? x.s : k.s || '', k: x ? x.k : '', tur: 'konu', t: ['video', 'defter', 'kebelek'], v: { id: v[0], title: v[1], ch: k.ch, t: 0, kp: k.id } }); DB.save(); go('#/calis/' + c.id);
}
/* Bugün sayfasındaki kart */
function kmpKart(){
  const l = KMP.l().filter(k => !k.bit); if (!l.length) return ''; return `<section class="block ge kmp-b"><div class="block-head"><h2>${l.length > 1 ? 'Kampların' : 'Kampın'}</h2><a class="link sm" href="#/kaynak/kamp">Hepsi</a></div><ul class="kmp-l">${l.slice(0, 2).map(kmpSatir).join('')}</ul></section>`;
}
document.addEventListener('submit', e => { if (e.target.id === 'kmp-f'){ e.preventDefault(); kmpAra($('#kmp-q').value); } });
const kmpBu = () => KMP.bul(route.arg);
Object.assign(ACT, {
  'kmp-oner': el => kmpAra(el.dataset.q), 'kmp-ekle': el => kmpEkle(el.dataset.id),
  'kmp-plan': () => { const k = kmpBu(); if (k && KMP.vs(k.id)) kmpPlanSheet(k); },
  'kmp-hz': el => { const k = kmpBu(); if (k){ k.hz = Number(el.dataset.h) || 1; DB.save(); render(); } },
  'kmp-f': el => { ui.kmpF = el.dataset.f; render(); },
  'kmp-ac': el => { const k = kmpBu(); if (k) kmpAc(k, Number(el.dataset.i)); },
  'kmp-iz': el => { const k = kmpBu(), i = Number(el.dataset.i), v = k && (KMP.vs(k.id) || [])[i]; if (!v) return; const on = !KMP.izli(k, v[0]); KMP.izle(k, v[0], on); DB.save(); render(); if (on) kmpIzlendi(k, i); },
  'kmp-yenile': () => { const k = kmpBu(); if (!k) return; toast('Liste yenileniyor…'); KMP.getir(k.id).then(() => { Retry.ok('liste' + k.id); render(); toast(`Liste güncel: ${k.n} video`); }, e => toast(kmpHata(e))); },
  'kmp-ders': () => { const k = kmpBu(); if (!k) return; const box = openSheet('Kampın dersi', `<div class="chips">${SUBJ_ORDER.concat(['']).map(s => `<button class="fchip${k.s === s ? ' on' : ''}" data-s="${esc(s)}">${esc(s || 'Karışık')}</button>`).join('')}</div>`); box.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; k.s = b.dataset.s; delete KMP.kis[k.id]; KMP.memo = {}; DB.save(); closeSheet(); render(); }); },
  'kmp-sil': () => { const k = kmpBu(); if (!k) return; const i = KMP.l().indexOf(k), g = KMP.gorevleri(k, true); KMP.l().splice(i, 1); g.forEach(x => { const w = DB.week(x.wk); w.tasks = w.tasks.filter(t => t !== x.t); }); KMP.memo = {}; DB.save(); go('#/kaynak/kamp');
    toast(g.length ? `Kamp ve programdaki ${g.length} görevi kaldırıldı` : 'Kamp kaldırıldı', { label: 'Geri al', fn: () => { KMP.l().splice(i, 0, k); g.forEach(x => DB.ensureWeek(x.wk).tasks.push(x.t)); KMP.memo = {}; DB.save(); render(); } }); }
});
