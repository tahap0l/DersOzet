/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * sdeneme.js: sınıf denemesi. Hoca bir ya da birkaç sınıfa TYT, AYT, YDT ya da kendi kurduğu denemeyi açar; herkes aynı anda
 * kâğıttan (ya da hocanın verdiği bağlantıdan) çözüp dijital optiğe işaretler. Öğrencinin kâğıdı bildiğimiz deneme kaydıdır
 * (deneme.js): aynı form, aynı sayaç, aynı analiz. Yalnız süre ve puan sunucudadır (0022_sinif_denemesi.sql).
 *  - İşaretler sık sık ve teslimde gönderilir; internet kesilirse cihazda bekler, gelince gider.
 *  - Anahtar ve sonuçlar, hoca açana kadar öğrencinin cihazına hiç gelmez.
 *  - Hocanın ekranları (hazırlama, canlı tablo, rapor) sdeneme-hoca.js'tedir, yalnız gerekince yüklenir.
 * Kayıttaki ek alanlar: sd: denemenin sunucudaki kimliği, sdt: türü, sl: kitapçık bağlantısı, sq: kâğıdın sunucudaki sürümü,
 *   sf: 1 teslim alındı, 2 süresinde ulaşmadı, so/sob: kâğıda geri dönülünce önceki süre
 */
'use strict';

const SD = { id: '', q: null, err: '', at: 0, end: 0, tick: 0, bek: false, alan: '', din: false, ch: null, chId: '', chK: null, kat: {}, zin: {}, tek: {}, son: {}, hata: {}, yp: {}, tk: 0 };
const SDL = { k: '', l: null, at: 0, err: '' };
const SD_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="12.500" height="17" rx="2.500"/><path d="M7.500 7.500h5.500M7.500 11h3"/><circle cx="16.500" cy="16" r="4.700" style="fill:var(--surface)"/><path d="M16.500 13.600V16l1.700 1.200"/></svg>';
const SD_N = { TYT: 120, AYT: 80, 'AYT-SAY': 80, 'AYT-EA': 80, 'AYT-SOZ': 80, YDT: 80 }, SD_ALAN = [['AYT-SAY', 'Sayısal'], ['AYT-EA', 'Eşit ağırlık'], ['AYT-SOZ', 'Sözel']];
const sdVar = () => SOS.v >= 22 && sosVar('deneme');
const sdTur = q => q.tur === 'OZEL' ? (q.yapi && q.yapi.length === 1 ? q.yapi[0][0] : q.ders || 'Karma deneme') : q.tur === 'AYT' ? 'AYT' : SET_NAME[q.tur] || 'Deneme';
const sdSoru = q => SD_N[q.tur] || Number(q.n) || 0; // öğrencinin çözdüğü; kitapçıkta başka alanların testleri de olabilir
const sdBilgi = q => `${sdTur(q)}, ${sdSoru(q)} soru, ${fmtMin(q.secs / 60)}`;
const sdGun = ts => { const d = new Date(ts), n = new Date(sunAt()), k = dayKey(d), s = String(d.getHours()).padStart(2, '0') + '.' + String(d.getMinutes()).padStart(2, '0'); return `${k === dayKey(n) ? 'Bugün' : k === dayKey(addDays(n, 1)) ? 'Yarın' : `${d.getDate()} ${MONTHS[d.getMonth()]} ${DAYS[(d.getDay() + 6) % 7]}`} saat ${s}`; };
const sdKalan = s => s >= 86400 ? `${Math.floor(s / 86400)} gün ${Math.floor(s % 86400 / 3600)} saat` : pmFmt(Math.max(0, s));
const sdOrt = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
const sdSira = (l, v) => l.filter(x => x > v + 1e-6).length + 1; // eşit netler aynı sırada

/* ---------- kitapçığın tamamı ile öğrencinin kâğıdı arasındaki eşleme ---------- */
/* [[test, [[ders, soru], …]], …] kitapçıktaki sırayla. Din dersinden muaf olanların ek Felsefe soruları da içindedir. g: [[ad, soru, ders]] */
function sdYapi(tur, g){
  if (tur === 'OZEL') return (g || []).map(([ad, n, s]) => [ad, [[s || ad, n]]]); const L = [];
  (tur === 'AYT' ? ['AYT-SOZ', 'AYT-SAY'] : [tur]).forEach(set => DNM.testler({ set }).forEach(t => { if (!L.some(y => y[0] === t.ad)) L.push([t.ad, t.alt.map(a => a.slice())]); }));
  L.forEach(t => { const a = t[1][t[1].length - 1]; if (a[0] === 'Din Kültürü') t[1].push(['Felsefe', a[1]]); }); return L.sort((a, b) => DNM_SIRA.indexOf(a[0]) - DNM_SIRA.indexOf(b[0]));
}
const sdBoy = t => t[1].reduce((a, y) => a + y[1], 0), sdToplam = Y => Y.reduce((a, t) => a + sdBoy(t), 0);
/* öğrencinin i. sorusunun kitapçığın tamamındaki yeri (-1: yok) */
function sdHarita(Y, x){
  if (x.g) return Array.from({ length: x.c.length }, (_, i) => i); const bas = {}; let o = 0; Y.forEach(t => { bas[t[0]] = [o, sdBoy(t)]; o += sdBoy(t); });
  const M = []; DNM.testler(x).forEach(g => { const b = bas[g.ad]; for (let q = 0; q < g.n; q++){ const no = g.no(q); M.push(b && no <= b[1] ? b[0] + no - 1 : -1); } }); return M;
}
const sdYp = x => SD.yp[x.sd] || sdYapi(x.sdt, x.g);
function sdTam(x){ const Y = sdYp(x), n = sdToplam(Y), a = Array(n).fill('-'), s = Array(n).fill(0); sdHarita(Y, x).forEach((f, i) => { if (f >= 0 && f < n){ a[f] = x.c[i]; s[f] = Math.min(21600, Math.round(+x.sn[i] || 0)); } }); return { ans: a.join(''), sn: s }; }
/* sunucudaki işaretlerden muafiyet: ek Felsefe bölümü işaretlenebiliyorsa öğrenci muaftır */
function sdDin(Y, ans){ let o = 0; for (const t of Y){ const a = t[1]; if (a.length > 1 && a[a.length - 2][0] === 'Din Kültürü') return ans[o + sdBoy(t) - 1] !== '-'; o += sdBoy(t); } return false; }
const sdX = id => DNM.l().find(x => x.sd === id) || null;
/* öğrencinin kâğıdını kurar; sunucuda işaretleri varsa (başka cihazdan girdiyse) onlarla */
function sdKagit(q, o){
  const b = q.ben, g = q.tur === 'OZEL' ? q.yapi.map(t => [String(t[0]), sdBoy(t), String(t[1][0][0])]) : null, y = { ad: q.title, set: g ? '' : b && EXAM_DEF[b.alan] ? b.alan : q.tur === 'AYT' ? o.alan : q.tur, dk: Math.round(q.secs / 60), sureli: 1, sd: q.id, sdt: q.tur };
  if (g) y.g = g; if (q.link) y.sl = q.link; if (b ? sdDin(q.yapi, b.ans) : o.din) y.din = 1; const x = o.gecici ? Object.assign({ id: 'gecici', at: Date.now(), by: {}, sn: {}, pg: {}, dg: {}, kt: {}, k: '' }, y) : DNM.yeni(y);
  if (o.gecici) x.c = '.'.repeat(DNM.testler(x).reduce((a, t) => a + t.n, 0)); if (b){ x.sq = b.seq; x.at = new Date(b.bas).getTime() || x.at; sdHarita(q.yapi, x).forEach((f, i) => { const h = b.ans[f]; if (/^[A-E]$/.test(h || '')) x.c = x.c.slice(0, i) + h + x.c.slice(i + 1); if (b.sn && b.sn[f] > 0) x.sn[i] = b.sn[f]; }); if (b.bitti) x.bit = Date.now(); } return x;
}

/* ---------- işaretleri gönderme ---------- */
/* Aynı hesap telefonda ve bilgisayarda birden açık olabilir. Kâğıdın sürümü (x.sq) yalnız yeni işaret varsa yükselir. Cihaz, gördüğü son
 * sürümü de söyler; arada başka cihazdan yenisi gelmişse sunucu yazmaz, cihaz onu alıp kendi değiştirdiklerini üstüne koyar ve yeniden yollar.
 * Bu cihazın durumu ayrı durur (kayıtla eşitlenseydi boşta duran öbür cihaz da kendinde yeni işaret var sanırdı): b: denemeye buradan
 * girildi, y: gönderilmemiş işaret var, i: değişen sorular, g: buradan gönderilen son sürümler (cevabı yolda kaybolmuş olabilir) */
let SDC = {}; try { const m = JSON.parse(localStorage.getItem('dersozetim.sd') || '{}'); if (m && typeof m === 'object' && !Array.isArray(m)) SDC = m; } catch(e){}
function sdC(id, o){ const a = String(Cloud.uid).slice(0, 8) + '.' + id; if (o){ SDC[a] = Object.assign(SDC[a] || {}, o); Object.keys(SDC).slice(0, -8).forEach(k => delete SDC[k]); try { localStorage.setItem('dersozetim.sd', JSON.stringify(SDC)); } catch(e){} } return SDC[a] || {}; }
const sdAcik = x => !!(x.sd && sdC(x.sd).b && (!x.sf || sdC(x.sd).y)); // bu cihazın teslim etmesi gereken kâğıt
const sdSuruyor = () => !!(DB.d.ex && DB.d.ex.sd && DB.d.ex.running);
const sdKilit = () => { if (!sdSuruyor()) return false; toast('Sınıf denemesinde süre durmaz; herkes aynı anda bitirir.'); return true; };
const sdIsaret = (x, i) => { const d = sdC(x.sd); if (!d.y || !d.b || !(d.i || {})[i]) sdC(x.sd, { b: 1, y: 1, i: Object.assign({}, d.i, { [i]: 1 }) }); sdBaslat(); };
const sdZaman = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('')), ms))]);
/* başka cihazda kaydedilmiş daha yeni işaretler; burada gönderilmemiş olanlar korunur */
function sdAl(x, q){
  const b = q.ben; if (!b || !(b.seq > (x.sq || 0))) return; const d = sdC(x.sd).i || {}; let c = '';
  sdHarita(q.yapi, x).forEach((f, i) => { const h = /^[A-E]$/.test(b.ans[f] || '') ? b.ans[f] : '.'; c += d[i] ? x.c[i] : h; if (b.sn && b.sn[f] > (x.sn[i] || 0)) x.sn[i] = b.sn[f]; });
  x.sq = b.seq; if (c === x.c) return; x.c = c; DB.save(); dnmTazele();
}
/* Hesap eşitlenirken cihazların "son yazan kazanır" kuralı işaret kaybettirmesin (cloud.js): bu cihazda çözülen kâğıt, öbür cihazdan
 * gelen daha eski bir hâlle değişmez; ikisinde de yeni işaret varsa birleşir. e: eşitlemeden önceki kayıtlar */
function sdKoru(e){
  if (!e || !Array.isArray(e.dnm) || !Cloud.uid || (e.owner && e.owner !== Cloud.uid)) return; let de = 0;
  e.dnm.forEach(o => {
    if (!o.sd || o.k || !sdC(o.sd).b) return; const y = sdC(o.sd).y, n = DNM.al(o.id), k = (e.cal || []).find(z => z.dnm === o.id); if (o.bit && o.sf && !y) return;
    if (k && !DB.d.cal.some(z => z.id === k.id)){ DB.d.cal.unshift(k); de = 1; } if (!n){ DNM.l().unshift(o); de = 1; return; } if (n.k || !n.sd || n.c.length !== o.c.length) return;
    const f = (n.sq || 0) - (o.sq || 0); if (f < 0 || (f === 0 && o.bit && !n.bit)){ Object.assign(n, o); if (!o.bit) delete n.bit; de = 1; return; } // gelen daha eski
    if (y){ const g = sdC(o.sd).i || {}, c = Array.from(n.c, (h, i) => g[i] ? o.c[i] : h).join(''); Object.keys(o.sn).forEach(i => { if (o.sn[i] > (n.sn[i] || 0)) n.sn[i] = o.sn[i]; }); if (c !== n.c){ n.c = c; de = 1; } }
  });
  const x = e.ex && e.ex.sd && e.ex.running && DNM.al(e.ex.dnm || ''), d = DB.d.ex; if (x && x.sd && !x.bit && sdC(x.sd).b && !(d && d.dnm === x.id && d.running)){ DB.d.ex = e.ex; de = 1; }
  if (de) setTimeout(() => { DB.save(); sdBaslat(); sureLoop(); }, 0);
}
async function sdTaze(x){ const id = x.sd, q = await Cloud.rpc('ce_get', { p_id: id }); SD.yp[id] = q.yapi; sdAl(DNM.al(x.id) || x, q); return q; }
/* istekler sırayla çıkar; öncekisi dönmeden gelen, bitince bir kez daha gönderilir */
function sdGonder(x){
  if (!Cloud.uid || !x.sd) return Promise.resolve(); const xid = x.id, id = x.sd; if (SD.zin[xid]){ SD.tek[xid] = 1; return SD.zin[xid]; }
  SD.son[xid] = Date.now(); const c = x.c, bit = !!x.bit, T = sdTam(x), sq = sdC(id).y || !x.sq ? Math.max(Math.round(sunAt()), (x.sq || 0) + 1) : x.sq, eski = x.sq || null, once = [x.sq, x.sf].join(), al = () => { x = DNM.al(xid) || x; return x; }; // hesap eşitlenince kayıt yenilenmiş olabilir
  if (sq !== eski) sdC(id, { g: (sdC(id).g || []).concat(sq).slice(-6) });
  return SD.zin[xid] = sdZaman(Cloud.rpc('ce_answer', { p_id: id, p_ans: T.ans, p_alan: x.g ? 'OZEL' : x.set, p_done: bit, p_sn: T.sn, p_seq: sq, p_eski: eski }), 20000).then(async r => {
    al(); SD.hata[xid] = '';
    if (r.cakis){ // sunucudaki, bu cihazın bildiğinden yeni: ya cevabı yolda kaybolan kendi gönderdiğimiz ya da başka cihazdan gelen
      if ((sdC(id).g || []).includes(r.seq)){ x.sq = r.seq; SD.tek[xid] = 1; return; } await sdTaze(x); al(); if (sdC(id).y || (x.bit && !r.bitti)) SD.tek[xid] = 1; else if (x.bit) x.sf = 1; else if (r.bitti) sdKapandi(x, 'Kâğıdın başka bir cihazda teslim edilmiş.'); else sdC(id, { b: 0 }); return;
    }
    x.sq = r.seq || sq; if (x.c === c) sdC(id, { y: 0, i: {} }); if (bit && x.bit){ if (r.bitti) x.sf = 1; } else if (!bit && r.bitti && !x.bit) sdKapandi(x); else if (r.kalan > 0 && !x.bit) sdEsit(x, r.secs, r.kalan);
  }, async e => {
    const m = String(e && e.message || ''); al();
    if (/Süre doldu/.test(m)){ const y = sdC(id).y; sdC(id, { y: 0, i: {} }); if (!y) try { await sdTaze(x); al(); } catch(z){} if (!x.bit) sdKapandi(x); x.sf = y || x.sf === 2 ? 2 : 1; delete SD.tek[xid]; } else if (/erişimin yok/.test(m)) sdKop(x);
    else if (/okunamadı/.test(m) && !SD.yp[id]){ try { SD.yp[id] = (await Cloud.rpc('ce_get', { p_id: id })).yapi; SD.tek[xid] = 1; } catch(z){} } else SD.hata[xid] = hataYaz(e);
  }).then(() => { delete SD.zin[xid]; al(); if ([x.sq, x.sf].join() !== once) DB.save(); if (SD.tek[xid] && x.sd){ delete SD.tek[xid]; return sdGonder(x); } if (route.page === 'sdeneme' && SD.id === id) sdCiz(); if (CAL.id) dnmBas(); });
}
/* sayaç sunucuya göre kurulur; sonradan girende kaçırdığı süre harcanmış sayılmaz (kac) */
function sdSayac(x, secs, kalan){
  let e = DB.d.ex; if (!(e && e.b && e.dnm === x.id)){ e = DB.d.ex = dnmSayac(x); e.first = Date.now(); e.kac = Math.max(0, secs - kalan); x.st = 0; delete x.gt; }
  e.sd = 1; e.dk = secs / 60; x.dk = Math.round(e.dk); e.left = kalan; e.endAt = Date.now() + kalan * 1000; e.running = true; DB.save(true); sureLoop();
}
function sdEsit(x, secs, kalan){
  const e = DB.d.ex, bu = e && e.dnm === x.id && e.running, fark = bu ? secs - Math.round(e.dk * 60) : 0; if (bu && !fark && Math.abs(exLeft() - kalan) < 2.5) return; if (!bu && exOn() && !(e && e.dnm === x.id)) return;
  sdSayac(x, secs, kalan); sureRepaint(); if (fark > 0){ toast(`Hocan süreye ${Math.round(fark / 60)} dakika ekledi.`); beep(); }
}
/* hoca erken bitirdi, süre bu cihaz kapalıyken doldu ya da kâğıt başka cihazda teslim edildi */
function sdKapandi(x, soz){ if (x.bit) return; const s = EX().dnm === x.id && exOn(); SD.soz = soz || (s && exLeft() > 10 ? 'Hocan denemeyi bitirdi, işaretlerin gönderiliyor.' : ''); if (s) exEnd(); else dnmBitti(x, { sn: 0, b: [] }); }
/* süre doldu ama deneme başka cihazda çözülüyor: orada teslim edilir, burada yalnız sayaç kapanır (sure.js) */
function sdPasif(){ const x = DNM.al(EX().dnm || ''); if (!x || !x.sd || sdC(x.sd).b) return false; DB.d.ex = null; sureLoop(); sureRepaint(); setTimeout(() => sdDurum(x.sd), 9000); return true; }
/* deneme silindi ya da öğrenci sınıftan çıkarıldı: kâğıt öğrencinin kendi denemesi olarak kalır */
function sdKop(x){ delete x.sd; delete x.sf; if (DB.d.ex && DB.d.ex.dnm === x.id) delete DB.d.ex.sd; DB.save(true); toast('Bu sınıf denemesi artık yok. İşaretlerin "Deneme çöz" sayfanda duruyor.'); if (route.page === 'sdeneme') sdYukle(); else if (route.page === 'calis') render(); }
/* arka plandaki nabız: süren kâğıdı kaydeder, teslim edilememiş olanı yeniden dener */
function sdBaslat(){ if (!SD.tk && Cloud.uid && DNM.l().some(sdAcik)) SD.tk = setInterval(sdNabiz, 5000); }
function sdDur(){ clearInterval(SD.tk); SD.tk = 0; if (route.page !== 'sdeneme') sdKanal(''); }
function sdNabiz(zorla){
  const L = Cloud.uid && sdVar() ? DNM.l().filter(sdAcik) : []; if (!L.length){ sdDur(); return; }
  L.forEach(x => { const g = Date.now() - (SD.son[x.id] || 0); if (g > (zorla === true ? 2500 : x.bit ? 15000 : sdC(x.sd).y ? 20000 : 60000)) sdGonder(x); });
  const s = L.find(x => !x.bit); if (s && (route.page !== 'sdeneme' || !SD.id)) sdKanal(s.sd);
}
window.addEventListener('online', () => { sdNabiz(true); if (route.page === 'sdeneme' && !SD.q) sdYukle(true); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden){ DNM.l().forEach(x => { if (x.sd && sdC(x.sd).y) sdGonder(x); }); return; } if (SD.tk) sdNabiz(true);
  const k = CAL.id && calCur(), x = k && k.dnm && DNM.al(k.dnm); if (x && x.sd && !x.bit && !sdC(x.sd).b) sdDurum(x.sd); // öbür cihazda sürüp buraya dönüldü
});
/* deneme.js: süre doldu, öğrenci teslim etti ya da hoca bitirdi */
function sdBitti(x, o){
  const B = {}, soz = SD.soz || 'Süre doldu, işaretlerin hocana gönderiliyor.'; SD.soz = ''; (x.sob || []).concat(x.bs || []).forEach(([n, m, q]) => { B[n] = B[n] || [n, 0, q]; B[n][1] += m; }); x.bs = Object.values(B); x.sure = Math.round((x.so || 0) + (o.sn || 0)); delete x.so; delete x.sob; x.sf = 0; sdC(x.sd, { b: 1 }); DB.save(true); sdGonder(x); sdBaslat();
  if (o.el || route.page === 'sdeneme' || route.page === 'calis'){ SD.at = 0; go('#/sdeneme/' + x.sd); if (!o.el) toast(soz); return; } if (route.page === 'bugun') render();
  openSheet('Deneme bitti', `<div class="m-head">${mascotSVG('happy', 56)}<p><strong>${esc(DNM.ad(x))}</strong> bitti, işaretlerin hocana gönderiliyor.</p></div><div class="row"><a class="btn primary" href="#/sdeneme/${x.sd}">Aç</a><button class="btn" data-act="sheet-close">Tamam</button></div>`);
}

/* ---------- sonucu öğrencinin kaydına işleme ---------- */
const sdKonu = k => { const [s, ad] = String(k || '').split('|'); return s && ad && SUBJ_ORDER.includes(s) && topicsOfSubject(s).includes(ad) ? s + '|' + ad : ''; };
/* geçerli olan sunucudaki kâğıttır. Hoca anahtarı sonradan düzeltirse yalnız fark işlenir (DNM.kaydet) */
function sdIsle(q){
  if (!q.ben || !q.key) return null; const y = sdX(q.id), x = y || sdKagit(q, { gecici: 1 }), M = sdHarita(q.yapi, x), k = M.map(f => q.key[f] || '.').join(''), c = M.map(f => /^[A-E]$/.test(q.ben.ans[f] || '') ? q.ben.ans[f] : '.').join(''), kt = {}; let tam = 0;
  M.forEach((f, i) => { const t = sdKonu(q.konu && q.konu[f]); if (t){ kt[i] = t; tam++; } else if (x.kt[i]) kt[i] = x.kt[i]; }); tam = tam >= x.c.length * .8 ? 1 : 0;
  if (x.k === k && x.c === c && x.bit && !!x.ktam === !!tam && JSON.stringify(x.kt) === JSON.stringify(kt)) return x;
  Object.assign(x, { c, k, kt, ktam: tam, sf: x.sf || 1, sq: q.ben.seq }); if (y) sdC(q.id, { y: 0, i: {} }); if (!x.bit) x.bit = new Date(q.bitis || Date.now()).getTime(); if (y) DNM.kaydet(x); return x;
}
const sdGor = () => { const d = dS(); return d.sd = d.sd || {}; };
function sdGordum(q){ const k = (SOS.kutu && SOS.kutu.deneme || []).find(z => z.id === q.id), g = sdGor(), v = k && k.sonuc || (g[q.id] || '1'); if (g[q.id] === v) return; g[q.id] = v; const l = Object.keys(g); if (l.length > 40) l.slice(0, l.length - 40).forEach(z => delete g[z]); DB.save(); renderNav(renderNav.on); }

/* ---------- canlı kanal ---------- */
function sdKanal(id){
  if (SD.chId === id) return; const eski = SD.ch; SD.ch = null; SD.chId = id; SD.kat = {}; if (eski) SD.chK = aktBirak(eski); if (!id || !Cloud.sb) return;
  Promise.resolve(SD.chK).then(() => {
    if (SD.chId !== id || SD.ch) return; const ch = SD.ch = Cloud.sb.channel('deneme:' + id, { config: { private: true, presence: { key: Cloud.uid } } });
    ch.on('presence', { event: 'sync' }, () => { if (SD.ch !== ch) return; SD.kat = ch.presenceState(); if (route.page === 'sdeneme' && SD.q && SD.q.durum === 'hazir') sdCiz(); })
      .on('broadcast', { event: 'durum' }, () => { if (SD.ch === ch) sdDurum(id); }).subscribe(s => { if (s !== 'SUBSCRIBED' || SD.ch !== ch) return; SD.brd = null; sdBurada(); if (route.page === 'sdeneme' && SD.id === id && Date.now() - SD.at > 300) sdYukle(true); });
  });
}
const sdBurada = () => { if (SD.ch && SD.ch.state === 'joined' && SD.q && SD.q.id === SD.chId && !SD.q.yonet && !SD.brd){ SD.brd = SD.ch; SD.ch.track({}).catch(() => {}); } else if (SD.brd !== SD.ch) SD.brd = null; };
const sdKac = () => Object.keys(SD.kat).length;
/* hoca bir şey değiştirdi: başladı, uzattı, bitirdi, açıkladı */
async function sdDurum(id){
  if (route.page === 'sdeneme' && SD.id === id){ sdYukle(true); return; } let x = sdX(id); if (!x || x.bit) return;
  try { const q = await sdTaze(x); x = sdX(id); if (x && !x.bit) sdUy(x, q); } catch(e){ if (/erişimin yok/.test(String(e && e.message))) sdKop(x); }
}

/* bu cihazdaki kâğıdı denemenin sunucudaki durumuna getirir */
function sdUy(x, q){ if (q.durum === 'bitti') sdKapandi(x); else if (q.durum === 'acik'){ if (q.ben && q.ben.bitti && !sdC(x.sd).y) sdKapandi(x, 'Kâğıdın başka bir cihazda teslim edilmiş.'); else sdEsit(x, q.secs, q.kalan); } }

/* ---------- sayfa ---------- */
function sdKapat(){ clearInterval(SD.tick); Object.assign(SD, { id: '', q: null, err: '', at: 0, end: 0, tick: 0, bek: false, alan: '', din: false, brd: null }); if (typeof sdhKapat === 'function') sdhKapat(); const s = DNM.l().find(x => sdAcik(x) && !x.bit); sdKanal(s ? s.sd : ''); }
async function sdYukle(zorla){
  const id = SD.id; if (!id) return; if (SD.busy){ if (zorla) SD.yine = true; return; } SD.busy = true; SD.at = Date.now();
  try {
    const t0 = Date.now(), q = await Cloud.rpc('ce_get', { p_id: id }); if (SD.id !== id) return; const eski = SD.q; if (q.simdi) saatAyar(q.simdi, t0, Date.now()); SD.yp[id] = q.yapi; SD.q = q; SD.err = ''; SD.at = Date.now(); sdKanal(id); SD.end = q.kalan != null ? Date.now() + q.kalan * 1000 : 0;
    if (!SD.alan) SD.alan = defaultAyt(); if (q.durum === 'hazir') SD.bek = true; const x = q.yonet ? null : sdX(id);
    if (x){ sdAl(x, q); if (!x.bit){ sdUy(x, q); if (q.link && x.sl !== q.link){ x.sl = q.link; DB.save(); } } }
    if (q.yayin && !q.yonet){ sdIsle(q); sdGordum(q); } sdBurada(); if (typeof sdhGeldi === 'function' && q.yonet) sdhGeldi(q, eski);
    if (q.durum === 'acik' && SD.bek && !q.yonet && !(x && x.bit)){ SD.bek = false; sdCiz(); beep(); sdGir(); return; } sdCiz();
  } catch(e){ if (SD.id === id){ SD.err = hataYaz(e); if (!SD.q || /erişimin yok/.test(SD.err)){ SD.q = null; sdCiz(); } } } finally { SD.busy = false; if (SD.yine){ SD.yine = false; sdYukle(); } }
}
/* saniyede iki kez: saatler, saati gelen başlangıç, süre bitince ve arada bir yenileme */
function sdTik(){
  if (route.page !== 'sdeneme' || String(route.arg || '').split('/')[0] !== SD.id){ sdKapat(); return; } const q = SD.q, g = Date.now() - SD.at; if (!q){ if (SD.err && g > 8000 && !/erişimin yok/.test(SD.err)) sdYukle(); return; }
  $$('[data-sds]').forEach(el => { const s = (SD.end - Date.now()) / 1000, t = pmFmt(Math.max(0, s)); if (el.textContent !== t) el.textContent = t; el.classList.toggle('az', s < 300); });
  if (q.durum === 'hazir' && q.plan){ const s = (new Date(q.plan).getTime() - sunAt()) / 1000, el = $('#sd-geri'); if (el) el.textContent = s > 0 ? sdKalan(s) : 'Başlıyor…'; if (s <= 0 && g > 1500 + (SD.sap = SD.sap || Math.random() * 1200)) sdYukle(); }
  if (q.durum === 'hazir' && g > 15000) sdYukle(); if (q.durum === 'acik' && (Date.now() > SD.end + 5400 ? g > 2500 : g > 30000)) sdYukle(); if (q.durum === 'bitti' && !q.yayin && g > 30000 && !q.yonet) sdYukle();
  if (q.yonet && typeof sdhTik === 'function') sdhTik(q);
}
function sdCiz(){
  const el = $('#sd'); if (!el || route.page !== 'sdeneme') return; const h = sdIc(); if (SD.html === h) return; const o = document.activeElement, s = o && el.contains(o) && o.dataset.act ? ['act', 'k', 'i', 'u'].filter(k => o.dataset[k] != null).map(k => `[data-${k}="${o.dataset[k].replace(/["\\]/g, '\\$&')}"]`).join('') : '', kay = $$('.sd-tw', el).map(z => z.scrollLeft);
  SD.html = h; el.innerHTML = h; segGor(el); $$('.sd-tw', el).forEach((z, i) => { z.scrollLeft = kay[i] || 0; }); if (s){ const b = $(s, el); if (b) b.focus({ preventScroll: true }); } el.classList.toggle('sd-gen', !!(SD.q && SD.q.yonet && SD.q.durum !== 'hazir'));
}
/* hocanın ekranları ayrı dosyada */
function sdHoca(){ if (typeof sdhIc === 'function') return true; if (!Retry.wait('sdhoca')) loadJS('js/sdeneme-hoca.js').then(() => { Retry.ok('sdhoca'); if (route.page === 'sdeneme'){ if (SD.q && typeof sdhGeldi === 'function') sdhGeldi(SD.q, null); render(); } }, () => Retry.fail('sdhoca', /^sdeneme$/, () => { if (route.page === 'sdeneme') render(); })); return false; }
function sdenemeView(){
  const [a, b] = String(route.arg || '').split('/'); if (!Cloud.uid) return needLogin('Sınıf denemesine girmek için hesabına giriş yap.'); if (!sdVar()) return sosYok('deneme');
  if (a === 'yeni') return sdHoca() ? sdhYeni(b) : bekle(); if (!a){ const m = Cloud.school.find(z => z.role === 'student' && z.class_id); setTimeout(() => location.replace(m ? `#/dershane/${m.institution_id}/${m.class_id}/sinav` : '#/dershane'), 0); return bekle(); } // menüden: sınıfın sınav listesi
  if (SD.id !== a){ sdKapat(); SD.id = a; sdYukle(); SD.tick = setInterval(sdTik, 500); } SD.html = sdIc(); return `<div id="sd" class="${SD.q && SD.q.yonet && SD.q.durum !== 'hazir' ? 'sd-gen' : ''}">${SD.html}</div>`;
}
sdenemeView.after = () => { if (typeof sdhSonra === 'function') sdhSonra(); };
VIEWS.sdeneme = sdenemeView;
const sdGeri = q => { const l = q.siniflar || [], c = l.some(x => x.id === SDL.k) ? SDL.k : q.cls && l.some(x => x.id === q.cls) ? q.cls : l.length ? l[0].id : ''; return c ? `#/dershane/${q.inst}/${c}/sinav` : '#/dershane'; };
function sdIc(){
  const q = SD.q, y = !q && SD.err && sdX(SD.id); if (y) return sdKopuk(y); if (!q) return SD.err ? emptyBlock('Deneme açılamadı', esc(SD.err), '<button class="btn primary" data-act="sd-tek">Tekrar dene</button><a class="btn" href="#/dershane">Dershanem</a>') : bekle('Deneme açılıyor…');
  const bas = `<header class="page-head slim"><a class="back" href="${sdGeri(q)}">${I.back}Sınavlar</a>${q.yonet ? `<button class="icon-btn" data-act="sdh-men" aria-label="Deneme seçenekleri">${I.dots}</button>` : ''}</header>`;
  return q.yonet ? (sdHoca() ? sdhIc(q, bas) : bas + bekle()) : bas + sdOgr(q);
}
/* sunucuya ulaşılamıyor ama öğrencinin kâğıdı bu cihazda */
const sdKopuk = x => `<header class="page-head slim"><a class="back" href="#/dershane">${I.back}Dershanem</a></header><section class="block sn-l sd-l">${mascotSVG('think', 92)}<h1>${esc(DNM.ad(x))}</h1>${x.bit ? `<p><strong>Deneme bitti.</strong></p>${sdYol(x)}` : `<p>İnternet yok, ama süren işliyor ve işaretlerin cihazında duruyor.</p><div class="row"><button class="btn primary" data-act="dnm-ac" data-id="${x.id}">İşaretlemeye dön</button></div>`}<p class="hint">Bağlantı gelince bu sayfa kendiliğinden yenilenir.</p></section>`;
/* girmeden önce seçilenler: AYT'de alan, din dersinden muafiyet */
function sdSecim(q){
  const din = q.tur === 'TYT' || q.tur === 'AYT-SOZ' || (q.tur === 'AYT' && SD.alan === 'AYT-SOZ');
  return `${q.tur === 'AYT' ? `<p class="f-h" id="sd-al">Hangi alandan gireceksin?</p><div class="seg small" role="group" aria-labelledby="sd-al">${SD_ALAN.map(([k, l]) => `<button class="seg-b${SD.alan === k ? ' on' : ''}" data-act="sd-alan" data-k="${k}" aria-pressed="${SD.alan === k}">${l}</button>`).join('')}</div>` : ''}${din ? `<label class="switch-row"><input type="checkbox" data-sdc="din"${SD.din ? ' checked' : ''}><span><strong>Din Kültürü'nden muafım</strong><span class="hint">Onun yerine testin sonundaki ek Felsefe sorularını işaretlersin.</span></span></label>` : ''}`;
}
const sdKit = (q, x) => { const l = q.link || (x && x.sl) || ''; return l ? `<a class="btn" href="${esc(l)}" target="_blank" rel="noopener noreferrer">Kitapçığı aç</a>` : ''; };
/* işaretlerin nerede olduğu: gitti, yolda, bekliyor */
const sdYol = x => !x ? '' : x.sf === 1 && !(x.sd && sdC(x.sd).y) ? '<p class="sd-yol ok" role="status">İşaretlerin hocana ulaştı.</p>' : x.sf === 2 ? '<p class="sd-yol" role="status">Son işaretlerin süresinde ulaşmadı. Hocanda en son kaydedilen hâli var.</p>' : SD.hata[x.id] ? `<p class="sd-yol" role="status">İşaretlerin henüz gitmedi, cihazında duruyor. İnternetin gelince kendiliğinden gönderilecek.</p><button class="btn sm" data-act="sd-yol">Şimdi dene</button>` : '<p class="sd-yol" role="status">İşaretlerin gönderiliyor…</p>';
function sdOgr(q){
  const x = sdX(q.id), ust = (ruh, alt) => `<section class="block sn-l sd-l">${mascotSVG(ruh, 92)}<h1>${esc(q.title)}</h1><p>${esc(sdBilgi(q))}</p>${alt}</section>`, not = q.note ? `<p class="sd-not"><strong>${esc(firstName(q.kuran) || 'Hocan')}:</strong> ${esc(q.note)}</p>` : '';
  if (q.durum === 'hazir') return `${ust('think', `${q.plan ? `<p class="hint">${esc(sdGun(q.plan))}</p><p class="sd-ge" id="sd-geri" role="timer">${sdKalan(Math.max(0, (new Date(q.plan).getTime() - sunAt()) / 1000))}</p><p role="status">Saati gelince form kendiliğinden açılır. Bu sayfada bekle.</p>` : '<p role="status">Hocan başlatınca form kendiliğinden açılır. Bu sayfada bekle.</p>'}${not}${sdKac() > 1 ? `<p class="hint">${sdKac()} kişi hazır bekliyor.</p>` : ''}`)}
    <section class="block"><h2>Başlamadan önce</h2>${sdSecim(q)}<ul class="dnm-c"><li>${q.kit ? 'Kitapçığın bağlantısı deneme başlayınca açılır.' : 'Kitapçığını ve kalemini hazırla; işaretlerini burada yapacaksın.'}</li><li>Süre herkeste aynı anda işler ve durmaz. Sonradan giren, kalan süreyle girer.</li><li>İşaretlerin kendiliğinden kaydedilir. İnternetin kesilirse devam et, gelince gönderilir.</li><li>Hocan işaretlerini ve sorulara ayırdığın süreyi görür. Sen de sonucunu, hocan açınca görürsün.</li></ul></section>`;
  if (q.durum === 'acik'){
    const s = `<p class="sd-ge" data-sds role="timer">${pmFmt(Math.max(0, (SD.end - Date.now()) / 1000))}</p>`;
    if (x && !x.bit) return ust('happy', `${s}<p>${x.c.replace(/\./g, '').length}/${x.c.length} soru işaretli.</p>${not}<div class="row"><button class="btn primary" data-act="sd-gir">İşaretlemeye dön</button>${sdKit(q, x)}<button class="btn" data-act="dnm-bitir" data-id="${x.id}">Teslim et</button></div>`);
    if (x || (q.ben && q.ben.bitti)) return ust('happy', `<p><strong>Kâğıdını teslim ettin.</strong></p>${sdYol(x)}${s}<p class="hint">Süre bitene kadar dönüp değiştirebilirsin. Sonuçları hocan açınca burada görürsün.</p><div class="row"><button class="btn" data-act="sd-gir">Kâğıdıma dön</button></div>`);
    return `${ust('happy', `${s}<p>Deneme başladı.${q.ben ? ' Başka bir cihazda işaretlediklerin burada da açılır.' : ''}</p>${not}<div class="row"><button class="btn primary" data-act="sd-gir">${q.ben ? 'Devam et' : 'Başla'}</button>${sdKit(q)}</div>`)}${q.ben ? '' : sdSecim(q) ? `<section class="block">${sdSecim(q)}</section>` : ''}`;
  }
  if (q.yayin) return q.ben ? sdSonuc(q) : ust('think', `<p>Bu denemeye girmedin.</p><p class="hint">İstersen aynı kitapçığı şimdi kendin çöz: süre tutulur, sonucun hemen çıkar. Sınıf sıralamasına girmez.</p><div class="row"><button class="btn primary" data-act="sd-kendi">Şimdi kendim çözeyim</button></div>`) + (q.tur === 'AYT' || q.tur === 'TYT' || q.tur === 'AYT-SOZ' ? `<section class="block">${sdSecim(q)}</section>` : '');
  return ust(x || q.ben ? 'happy' : 'think', x || q.ben ? `<p><strong>Deneme bitti.</strong></p>${sdYol(x || (q.ben ? { sf: 1 } : null))}<p class="hint">Hocan sonuçları açınca netin, sıralaman ve sınıfın ortalaması burada çıkar; sana haber veririm.</p>` : '<p>Bu denemeye girmedin.</p>') + (x ? dnmIsaret(x) : '');
}

/* ---------- öğrencinin sonucu: kendi neti, sınıftaki yeri, sınıfla karşılaştırma ---------- */
/* netlerin dağılımı; ben: kendi neti */
function sdDagilim(L, ben, ad){
  if (L.length < 3) return ''; const mn = Math.min(...L), mx = Math.max(...L), g = [1, 2, 5, 10, 20, 25].find(w => Math.floor(mx / w) - Math.floor(mn / w) < 6) || 40, a = Math.floor(mn / g), z = Math.floor(mx / g), B = [];
  for (let i = a; i <= z; i++){ const n = L.filter(v => Math.floor(v / g) === i).length, ar = g === 1 ? String(i * g) : `${i * g}–${(i + 1) * g}`; B.push({ ad: ar, alt: ar, v: n, yaz: n ? String(n) : '', tip: `${n} kişi|${ar} net${ben != null && Math.floor(ben / g) === i ? ', sen buradasın' : ''}`, on: ben != null && Math.floor(ben / g) === i }); }
  return grSutun(B, { ad: ad || 'Netlerin dağılımı', soluk: ben != null, bas: ['Net', 'Kişi'], boy: 118 });
}
const sdArt = v => { v = Math.round(v * 10) / 10; return (v > 0 ? '+' : '') + fmtNet(v); }, sdFark = v => { const a = Math.round(v * 10); return `<span class="delta sm${a > 0 ? ' up' : a < 0 ? ' down' : ''}">${sdArt(v)}</span>`; };
function sdSonuc(q){
  const x = sdIsle(q), b = q.ben, O = q.ozet || {}, N = (O.net || []).map(Number), C = (O.cls || []).map(Number), net = Number(b.net) || 0, H = DNM.hesap(x), M = sdHarita(q.yapi, x), top = f => { const y = O.q && O.q[f]; return y ? y[0] + y[1] + y[2] : 0; };
  const cok = q.siniflar.length > 1 && C.length && N.length > C.length, sira = sdSira(N, net), oran = i => { const f = M[i], t = top(f); return t >= 3 ? O.q[f][0] / t : null; };
  const sD = [], T = []; let o = 0; H.ders.forEach(a => { let s = 0; for (let k = 0; k < a.n; k++){ const f = M[o + k], t = top(f); if (t && /[A-E]/.test(x.k[o + k])) s += (O.q[f][0] - O.q[f][1] / 4) / t; } sD.push(s); T.push(a.n); o += a.n; });
  const kac = H.s.map((v, i) => (v === 'y' || v === 'b') && oran(i) >= .6 ? i : -1).filter(i => i >= 0).sort((i, j) => oran(j) - oran(i)).slice(0, 12), zor = H.s.map((v, i) => v === 'd' && oran(i) != null && oran(i) <= .3 ? i : -1).filter(i => i >= 0), dug = i => { const y = DNM.yer(x, i); return `<button class="dq v${H.s[i]}" data-act="sd-soru" data-i="${i}" aria-label="${esc(y.ad)} ${y.no}. soru, sınıfta doğru oranı yüzde ${Math.round(oran(i) * 100)}"><span>${esc(y.ad.slice(0, 3))} ${y.no}</span><b>%${Math.round(oran(i) * 100)}</b></button>`; };
  return `<h1 class="page-title">${esc(q.title)}</h1><p class="sub">${esc(sdTur(q) + (q.tur === 'AYT' && x.set ? ', ' + SET_NAME[x.set].replace('AYT ', '') : ''))} · ${trDate(dayKey(new Date(q.basla)))}</p>
  <section class="block"><div class="ex-big"><p><strong>${fmtNet(net)}</strong> net<span class="hint"> / ${x.c.length}</span></p><span class="hint">${b.d} doğru, ${b.y} yanlış, ${b.b} boş</span></div>
    ${N.length > 1 ? `<div class="gr-ks sd-ks">${grKutu(cok ? 'Bütün sınıflarda' : 'Sınıfta', `${sira}.`, null, `${N.length} kişi içinde`)}${cok ? grKutu('Kendi sınıfında', `${sdSira(C, net)}.`, null, `${C.length} kişi içinde`) : ''}${grKutu('Ortalama', fmtNet(Math.round(sdOrt(N) * 10) / 10), { iyi: net >= sdOrt(N), t: sdArt(net - sdOrt(N)) })}${grKutu('En yüksek', fmtNet(N[0]))}</div>${sdDagilim(N, net)}` : '<p class="hint">Karşılaştırma için en az iki kâğıt gerekiyor.</p>'}
    ${x.id === 'gecici' ? '<div class="row"><button class="btn" data-act="sd-ekle">Denemelerime ekle</button></div><p class="hint">Bu deneme kendi listende yok. Eklersen netlerin İlerleme sayfasına işlenir, ayrıntılı analizin açılır.</p>' : `<div class="row"><a class="btn primary" href="#/deneme/${x.id}">Ayrıntılı analizim</a></div>`}${x.sf === 2 ? sdYol(x) : ''}</section>
  ${N.length > 1 ? `<section class="block"><h2>Derslerde sen ve sınıf</h2><div class="ex-tbl-w"><table class="dnm-t"><thead><tr><th>Ders</th><th>Sen</th>${dnmTh('Ortalama', 'Ort.')}<th>Fark</th></tr></thead><tbody>${H.ders.map((a, i) => `<tr>${dnmDers(a.ad)}<td><strong>${fmtNet(a.net)}</strong> / ${T[i]}</td><td>${fmtNet(Math.round(sD[i] * 10) / 10)}</td><td>${sdFark(a.net - sD[i])}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
  ${kac.length ? `<section class="block"><h2>Sınıfın çoğu yaptı, sen kaçırdın</h2><p class="hint">En hızlı net buradan gelir. Yüzde, sınıfta kaç kişinin yaptığını gösterir; kırmızılar yanlışın, kesik çerçeveliler boşun.</p><div class="dq-g">${kac.map(dug).join('')}</div></section>` : ''}
  ${zor.length ? `<section class="block"><h2>Zor olanları yaptın</h2><p>Sınıfın en çok %30'unun yapabildiği <strong>${zor.length} soruyu</strong> doğru işaretledin.</p><div class="dq-g">${zor.slice(0, 12).map(dug).join('')}</div></section>` : ''}
  ${O.list && O.list.length ? `<section class="block"><div class="block-head"><h2>Sınıf sıralaması</h2></div><ol class="sn-k">${O.list.map(y => `<li class="${y.id === Cloud.uid ? 'ben' : ''}"><span class="lb-n">${sdSira(O.list.map(z => Number(z.net)), Number(y.net))}</span>${avKisi(y, 'sm')}<span class="sn-kb"><strong>${esc(y.name || 'Öğrenci')}${y.id === Cloud.uid ? ' (sen)' : ''}</strong></span><b>${fmtNet(y.net)} net</b></li>`).join('')}</ol></section>` : ''}`;
}

/* ---------- denemeye girme ---------- */
function sdGir(){
  const q = SD.q; if (!q || q.yonet || q.durum !== 'acik') return; let x = sdX(q.id); const kal = (SD.end - Date.now()) / 1000; if (kal < 2) return;
  if (exOn() && !(x && EX().dnm === x.id)){ const d = DNM.al(EX().dnm || ''); const box = openSheet('Yarım kalan bir sayacın var', `<p><strong>${esc(d ? DNM.ad(d) : exAd())}</strong> için süre tutuyordun. Sınıf denemesine girince o biter, süren kaydedilir.</p><div class="row"><button class="btn primary" id="sd-bg">Onu bitir ve gir</button></div>`); $('#sd-bg', box).addEventListener('click', () => { closeSheet(); exEnd(1); closeSheet(); sdGir(); }); return; }
  if (!x) x = sdKagit(q, { alan: SD.alan || defaultAyt(), din: SD.din }); if (x.bit){ x.so = x.sure || 0; x.sob = x.bs || []; delete x.bit; delete x.uz; const c = DB.d.cal.find(y => y.dnm === x.id); if (c) c.bit = 0; } // teslim etmişti, geri dönüyor
  if (SW().running || SW().acc) swCommit(); if (T().running) pmPause(); audioWake(); x.sf = 0; sdC(q.id, { b: 1, y: 1 }); sdSayac(x, q.secs, kal); sdGonder(x); sdBaslat(); dnmAc(x);
}
/* denemeye girememiş öğrenci, sonuçlar açıldıktan sonra aynı kitapçığı kendi çözer */
function sdKendi(){
  const q = SD.q; if (exOn()){ toast('Süren bir deneme sayacın var. Önce onu bitir.'); return; } const x = sdKagit(Object.assign({}, q, { ben: null }), { alan: SD.alan, din: SD.din }), M = sdHarita(q.yapi, x); x.k = M.map(f => q.key[f] || '.').join(''); M.forEach((f, i) => { const t = sdKonu(q.konu && q.konu[f]); if (t) x.kt[i] = t; }); x.ktam = Object.keys(x.kt).length >= x.c.length * .8 ? 1 : 0; delete x.sd; DB.d.ex = dnmSayac(x); DB.save(true); dnmAc(x);
}

/* ---------- sınıf sayfasındaki liste ---------- */
async function sdListeYukle(cid){
  if (SDL.busy || (SDL.k === cid && Date.now() - SDL.at < 20000)) return; if (SDL.k !== cid){ SDL.k = cid; SDL.l = null; } SDL.busy = true; SDL.at = Date.now();
  try { SDL.l = await Cloud.rpc('ce_list', { p_class: cid }) || []; SDL.err = ''; } catch(e){ SDL.err = hataYaz(e); } SDL.busy = false; if (route.page === 'dershane' && !sheetEl) render();
}
function sdListe(m, cid){
  sdListeYukle(cid); const hoca = m.role !== 'student', l = SDL.k === cid ? SDL.l : null;
  const et = s => s.durum === 'acik' ? '<span class="tag ok">Şu an sürüyor</span>' : s.durum === 'hazir' ? '<span class="tag bek">Başlamadı</span>' : hoca && !s.yayin ? `<span class="tag bek">${s.anahtar ? 'Sonuçlar kapalı' : 'Anahtar bekliyor'}</span>` : '';
  return `<section class="sd-li"><div class="block-head"><h2>Sınıf denemeleri</h2>${hoca ? `<a class="btn sm primary" href="#/sdeneme/yeni/${cid}">Yeni deneme</a>` : ''}</div>${SDL.err ? `<p class="err">${esc(SDL.err)}</p>` : ''}${!l && !SDL.err ? bekle() : ''}
  ${l ? (l.length ? `<ul class="fp-l">${l.map(s => `<li><a class="fp" href="#/sdeneme/${s.id}"><span class="gk-i" aria-hidden="true">${SD_IC}</span><span class="fp-b"><span class="fp-e">${et(s)}</span><strong>${esc(s.title)}</strong><span class="hint">${esc([sdTur(s), fmtMin(s.secs / 60), s.durum === 'hazir' ? (s.plan ? sdGun(s.plan) : 'hoca başlatınca') : trDate(dayKey(new Date(s.basla || s.at))), s.durum !== 'hazir' && (hoca || s.yayin) ? `${s.katilan} kişi girdi` : '', s.ort != null ? 'ortalama ' + fmtNet(s.ort) + ' net' : '', !hoca && s.durum === 'bitti' && !s.girdi ? 'girmedin' : ''].filter(Boolean).join(', '))}</span></span>${s.net != null ? `<b class="sn-p">${fmtNet(s.net)} net</b>` : I.next}</a></li>`).join('')}</ul>` : `<p class="hint">${hoca ? 'Kitapçığı dağıt, süreyi sen başlat: sınıfın aynı anda dijital optiğe işaretler, anahtarı okutunca herkesin neti, soru soru sınıf raporu ve öğrenci karneleri çıkar.' : 'Hocan sınıf denemesi açınca burada görürsün; herkes aynı anda çözer.'}</p>`) : ''}</section>`;
}

/* ---------- haber ve gelen kutusu ---------- */
function sdHaber(p){
  const t = String(p.title || '').slice(0, 60), h = '#/sdeneme/' + String(p.id || '').replace(/[^\w-]/g, ''), acik = route.page === 'sdeneme' && SD.id === p.id; SDL.at = 0; if (acik){ sdYukle(true); return; } SOS.th = h; const ac = ad => ({ label: ad, fn: () => go(h) });
  if (p.ne === 'yeni') toast(`${p.name || 'Hocan'} sınıf denemesi açtı: ${t}${p.plan ? `. ${sdGun(p.plan)}` : ''}`, ac('Bak')); if (p.ne === 'basla' && !sdX(p.id)){ toast(`Sınıf denemesi başladı: ${t}`, ac('Gir')); beep(); } if (p.ne === 'sonuc') toast(`Sonuçlar açıldı: ${t}`, ac('Gör'));
  if (route.page === 'dershane' && !sheetEl) render();
}
const sdIs = d => d.hoca ? d.durum === 'acik' || d.durum === 'bitti' : d.durum === 'acik' ? !d.bitti && !(sdX(d.id) || {}).bit : !!d.sonuc && sdGor()[d.id] !== d.sonuc; // yapılacak bir şey var mı
const sdKutu = () => sdVar() && SOS.kutu && Array.isArray(SOS.kutu.deneme) ? SOS.kutu.deneme : [];
const sdSayi = cid => sdKutu().filter(d => sdIs(d) && (!cid || (d.cls || []).includes(cid))).length;
/* Bugün sayfasındaki "Sana gelenler" satırları: [başlık, açıklama, düğme, vurgulu] */
function sdSatirlar(){
  return sdKutu().filter(d => d.durum !== 'bitti' || sdIs(d)).map(d => { const h = '#/sdeneme/' + d.id, b = d.hoca ? d.durum === 'acik' ? ['Sınıfın şu an çözüyor.', 'Canlı tablo', 1] : d.durum === 'hazir' ? [`${sdGun(d.plan)}, kendiliğinden başlar.${d.anahtar ? '' : ' Cevap anahtarı daha eklenmedi.'}`, 'Aç'] : [d.anahtar ? 'Rapor hazır. Sonuçları açınca öğrenciler de görür.' : 'Deneme bitti, sıra cevap anahtarında.', 'Aç', 1]
    : d.durum === 'acik' ? d.bitti || (sdX(d.id) || {}).bit ? null : [`Başladı! Bitiş ${sdGun(d.bitis).replace('Bugün ', '')}.`, sdX(d.id) || d.girdi ? 'Devam et' : 'Gir', 1] : d.durum === 'hazir' ? [d.plan ? sdGun(d.plan) : 'Hocan başlatınca açılır.', 'Hazırlan'] : ['Sonuçlar açıldı. Netini ve sınıftaki yerini gör.', 'Gör', 1]; return b && [esc(d.title), b[0], h, b[1], b[2]]; }).filter(Boolean);
}
/* saatli deneme başlayınca uygulamanın başka yerindeki öğrenciye haber */
setInterval(() => {
  if (document.hidden || !Cloud.uid || route.page === 'sdeneme' || !SOS.kutu) return; const n = sunAt(); sdKutu().forEach(d => { if (d.hoca || d.durum !== 'hazir' || !d.plan) return; const s = (new Date(d.plan).getTime() - n) / 1000; if (s > 0 && s < 300 && !d.uy){ d.uy = 1; toast(`${d.title} ${Math.max(1, Math.round(s / 60))} dakika sonra başlıyor.`, { label: 'Hazırlan', fn: () => go('#/sdeneme/' + d.id) }); beep(); } if (s <= 0 && d.uy !== 2){ d.uy = 2; d.durum = 'acik'; toast(`Sınıf denemesi başladı: ${d.title}`, { label: 'Gir', fn: () => go('#/sdeneme/' + d.id) }); beep(); sosCiz(); } });
}, 5000);

Object.assign(ACT, {
  'sd-tek': () => { SD.err = ''; sdCiz(); sdYukle(); }, 'sd-gir': () => sdGir(), 'sd-kendi': () => sdKendi(), 'sd-alan': el => { SD.alan = el.dataset.k; sdCiz(); }, 'sd-yol': el => isYap(el, async () => { const x = sdX(SD.id); if (x) await sdGonder(x); }),
  'sd-ekle': () => { const q = SD.q; if (!q || !q.ben || sdX(q.id)) return; const x = sdKagit(q, {}); x.bit = new Date(q.bitis || Date.now()).getTime(); sdIsle(q); go('#/deneme/' + x.id); toast('Denemelerine eklendi.'); },
  'sd-soru': el => { const q = SD.q, x = q && sdIsle(q); if (x) dnmSoru(x, Number(el.dataset.i)); }
});
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.sdc === 'din') SD.din = e.target.checked; });
