/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * sosyal.js: arkadaşlar, isteğe bağlı çalışma durumu, davetler, çalışma arkadaşı eşleştirme,
 * duyurular ve kişiye özel haber kanalı. Sunucu tarafı: supabase/migrations/0021_sosyal.sql.
 * O dosya sunucuda henüz çalıştırılmadıysa SOS.v sıfırdır ve bu bölümler görünmez.
 */
'use strict';

const SOS = { v: 0, kapali: {}, duyuru: [], gizli: new Set(), ayarAt: 0, kutu: null, kutuAt: 0, ch: null, uid: '', fr: null, frAt: 0, frErr: '', frBusy: false };
const SOS_KEY = 'dersozetim.sos';
const SOS_PARCA = { arkadas: 'Arkadaşlar', eslesme: 'Çalışma arkadaşı eşleştirme', forum: 'Sınıf forumu ve hocaya soru', sinav: 'Canlı mini sınav', deneme: 'Sınıf denemesi', oda: 'Çalışma odaları', yaris: 'Günün sorusu, düello ve sıralama', satranc: 'Satranç', ai: 'Yapay zekâ' };
const SOS_SAYFA = { yaris: 'yaris', satranc: 'satranc' }; // yönetici kapatırsa sayfanın yerine not çıkar
const SI_ARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.500" r="3.500"/><path d="M2.800 19.500c.6-3.400 3-5.200 6.200-5.200s5.600 1.800 6.200 5.200M16 5.400a3.200 3.200 0 0 1 0 6.200M18 14.800c1.800.7 2.900 2.300 3.200 4.700"/></svg>';
function dS(){ const d = DB.d.sos = DB.d.sos && typeof DB.d.sos === 'object' ? DB.d.sos : {}; ['dy', 'sn', 'gr'].forEach(k => { d[k] = d[k] || {}; }); return d; } // dy: kapatılan duyurular, sn: işlenen sınavlar, gr: okunan cevap sayısı
const sosVar = k => SOS.v >= 21 && !(k && k in SOS.kapali);
const sosYok = k => emptyBlock(SOS.v < (k === 'deneme' ? 22 : 21) ? 'Bu bölüm hazırlanıyor' : 'Bu bölüm şu an kapalı', SOS.v < (k === 'deneme' ? 22 : 21) ? 'Sunucu güncellenince burada açılacak.' : esc(SOS.kapali[k] || 'Kısa bir süre sonra yeniden dene.'), '<a class="btn" href="#/bugun">Bugün\'e dön</a>');
const bekle = t => `<div class="progress"><span class="spinner" aria-hidden="true"></span><span>${t || 'Yükleniyor…'}</span></div>`;
const hataYaz = e => { const m = String(e && e.message || ''); return /fetch|network|load failed/i.test(m) || !m ? 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.' : m; };
/* gönderi, davet ve son görülme zamanı */
function zaman(ts){
  const d = new Date(ts), m = Math.floor((sunAt() - d.getTime()) / 60000);
  return m < 1 ? 'az önce' : m < 60 ? m + ' dk önce' : m < 1440 ? Math.floor(m / 60) + ' saat önce' : m < 10080 ? Math.floor(m / 1440) + ' gün önce' : d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear());
}
/* tıklanan düğmeyi kilitler, işi yapar, hatayı bildirir */
async function isYap(el, f){
  if (el && el.disabled) return; if (el) el.disabled = true;
  try { return await f(); } catch(e){ toast(hataYaz(e)); return false; } finally { if (el) el.disabled = false; }
}

/* ---------- sunucudaki ayarlar: kapalı bölümler, duyurular, gizlenen sorular ---------- */
function sosAl(c){
  const o = v => v && typeof v === 'object' ? v : {}; c = o(c);
  navIdx = null; SOS.v = Number(c.v) || 0; SOS.kapali = o(c.kapali); SOS.duyuru = Array.isArray(c.duyuru) ? c.duyuru : []; SOS.gizli = new Set(Array.isArray(c.gizli) ? c.gizli : []);
}
try { sosAl(JSON.parse(localStorage.getItem(SOS_KEY) || 'null')); } catch(e){}
async function sosAyar(){
  if (!Cloud.sb) return;
  let c = null; const t0 = Date.now(); try { c = await Cloud.rpc('app_config'); } catch(e){ if (!/^(PGRST202|42883)$/.test(e && e.code || '')) return; }
  if (c && c.simdi){ saatAyar(c.simdi, t0, Date.now()); delete c.simdi; } const js = JSON.stringify(c || { v: 0 }); SOS.ayarAt = Date.now(); if (js === localStorage.getItem(SOS_KEY)) return;
  sosAl(c); try { localStorage.setItem(SOS_KEY, js); } catch(e){}
  sosCiz(/^(bugun|arkadaslar|esles|odalar|dershane)$/);
}
function sosCiz(re){ if (Cloud.booting) return; if (!sheetEl && (re || /^(bugun|arkadaslar|dershane)$/).test(route.page) && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) render(); else renderNav(renderNav.on); }
/* açılışta ve girişten sonra */
function sosBasla(){ return sosAyar().then(() => { if (Cloud.uid && SOS.v >= 21){ sosDinle(); sosKutu(true); durumYolla(true); sdBaslat(); Cloud.pushProfile().catch(() => {}); } }); }
function sosCikis(){ sosSus(); esKapat(); sdDur(); Object.assign(SOS, { kutu: null, kutuAt: 0, fr: null, frAt: 0, duyuru: SOS.duyuru.filter(d => !d.ozel) }); try { localStorage.removeItem(SOS_KEY); } catch(e){} }

/* ---------- kişisel haber kanalı ---------- */
const SOS_OLAY = ['istek', 'arkadas', 'ping', 'esles', 'begeni', 'soru', 'cevap', 'duyuru', 'sinav', 'deneme', 'mesaj'];
async function sosDinle(){
  if (SOS.ch && SOS.uid === Cloud.uid) return; sosSus(); SOS.uid = Cloud.uid;
  try { await Cloud.sb.realtime.setAuth(); } catch(e){}
  const ch = SOS.ch = Cloud.sb.channel('kisi:' + SOS.uid, { config: { private: true } });
  SOS_OLAY.forEach(ev => ch.on('broadcast', { event: ev }, m => sosHaber(ev, m && m.payload || {})));
  let kop = false; ch.subscribe(st => { if (st === 'SUBSCRIBED'){ if (kop) sosKutu(true); kop = false; } else kop = true; });
}
function sosSus(){ const c = SOS.ch; SOS.ch = null; SOS.uid = ''; if (c) try { Cloud.sb.removeChannel(c); } catch(e){} }
function sosHaber(ev, p){
  const ad = String(p.name || 'Biri'), t = String(p.title || '').slice(0, 60), ac = h => { SOS.th = h; return { label: 'Aç', fn: () => go(h) }; };
  if (ev === 'esles'){ esBuldu(p.id); return; }
  if (ev === 'begeni'){ if (ES.info && ES.info.id === p.match) esYenile(); return; }
  if (ev === 'istek') toast(`${ad} seni arkadaş eklemek istiyor.`, { label: 'Bak', fn: () => go('#/arkadaslar') });
  if (ev === 'arkadas'){ toast(`${ad} ile artık arkadaşsınız.`); if (ES.info && ES.info.id === p.match) esYenile(); }
  if (ev === 'ping'){ const x = pingYazi(p); if (x) toast(x.t, { label: x.d, fn: () => pingGit(p.id, x.h) }); beep(); }
  if (/^(soru|cevap|duyuru)$/.test(ev)) sfTaze();
  if (ev === 'soru') toast(`${ad} soru sordu: ${t}`, ac('#/gonderi/' + p.id));
  if (ev === 'cevap'){ if (route.page === 'gonderi' && route.arg === p.id) gnYukle(p.id, true); else toast(`${ad} cevap yazdı: ${t}`, ac('#/gonderi/' + p.id)); }
  if (ev === 'duyuru') toast(`Duyuru: ${t}`, ac('#/gonderi/' + p.id));
  if (ev === 'sinav') toast(`${ad} mini sınav açtı: ${t}`, Object.assign(ac('#/sinav/' + p.id), { label: 'Gir' }));
  if (ev === 'deneme') sdHaber(p);
  if (ev === 'mesaj'){ sosAyar(); return; }
  if (ev === 'istek' || ev === 'arkadas'){ SOS.frAt = 0; if (route.page === 'arkadaslar') frYukle(true); }
  sosKutu(true);
}

window.addEventListener('hashchange', () => { if (SOS.th && location.hash === SOS.th){ SOS.th = ''; const t = $('#toast'); if (t.classList.contains('act')) t.classList.remove('show', 'act'); } }); // haberin kendisi açıldı

/* ---------- gelen kutusu ---------- */
async function sosKutu(zorla){
  if (!Cloud.uid || !sosVar() || (!zorla && Date.now() - SOS.kutuAt < 45000)) return; if (SOS.kutuBusy){ if (zorla) SOS.kutuTek = true; return; }
  SOS.kutuBusy = true; SOS.kutuAt = Date.now();
  try { const k = await Cloud.rpc('inbox', { p_since: dS().gor || null }), y = JSON.stringify(k); if (y !== SOS.kutuJs){ SOS.kutuJs = y; SOS.kutu = k; sosCiz(); } } catch(e){}
  SOS.kutuBusy = false; if (SOS.kutuTek){ SOS.kutuTek = false; sosKutu(true); }
}
const kutuCevap = () => (SOS.kutu && SOS.kutu.cevap || []).map(x => Object.assign({}, x, { n: Math.min(x.n, x.top - (dS().gr[x.id] || 0)) })).filter(x => x.n > 0);
function sosSayi(id){ // menüdeki sayılar
  const k = SOS.kutu; if (!k || !sosVar()) return 0;
  return id === 'arkadaslar' ? (k.istek || 0) + (k.ping || []).length : id === 'dershane' ? (k.soru || 0) + kutuCevap().length + (k.sinav || []).length + sdSayi() : 0;
}
const PING_H = { dur: () => '#/odak', oda: r => r.length > 10 ? '#/oda/' + r : '#/katil/' + r, satranc: r => '#/satranc/katil/' + r, duello: r => '#/yaris/katil/' + r };
function pingYazi(p){
  const ad = firstName(p.kim && p.kim.name) || 'Arkadaşın', r = String(p.ref || '').replace(/[^\w-]/g, ''); if (!PING_H[p.kind]) return null;
  return { h: PING_H[p.kind](r), d: p.kind === 'dur' ? 'Başla' : 'Katıl', t: { dur: `${ad} seni dürttü: hadi çalışalım!`, oda: `${ad} seni “${p.title || 'çalışma'}” odasına çağırıyor.`, satranc: `${ad} seninle satranç oynamak istiyor.`, duello: `${ad} seni bilgi düellosuna çağırıyor.` }[p.kind] };
}
function pingGit(id, h){ if (SOS.kutu) SOS.kutu.ping = (SOS.kutu.ping || []).filter(p => String(p.id) !== String(id)); if (id) Cloud.rpc('ping_seen', { p_ids: [Number(id)] }).catch(() => {}); if (h) go(h); else sosCiz(); }
/* Bugün sayfasındaki "Sana gelenler" */
function gelenKart(){
  const k = SOS.kutu, l = []; if (!k || !Cloud.uid || !sosVar()) return '';
  const satir = (ic, ad, alt, son) => `<li><span class="gk-i" aria-hidden="true">${ic}</span><span class="gk-b"><strong>${ad}</strong>${alt ? `<span>${alt}</span>` : ''}</span>${son}</li>`, dg = (h, t, a) => `<a class="btn sm${a ? ' primary' : ''}" href="${h}">${t}</a>`;
  sdSatirlar().forEach(([ad, alt, h, d, on]) => l.push(satir(SD_IC, ad, alt, dg(h, d, on))));
  (k.sinav || []).forEach(s => l.push(satir(I.quiz, esc(s.title), `Mini sınav, ${s.n} soru. ${s.durum === 'acik' ? 'Başladı!' : 'Birazdan başlıyor.'}`, dg('#/sinav/' + s.id, 'Gir', 1))));
  (k.ping || []).forEach(p => { const x = pingYazi(p); if (x) l.push(satir(avKisi(p.kim, 'sm'), esc(x.t), zaman(p.at), `<button class="btn sm primary" data-act="ar-ping" data-id="${Number(p.id)}" data-h="${esc(x.h)}">${x.d}</button><button class="icon-btn ghost sm" data-act="ar-ping" data-id="${Number(p.id)}" aria-label="Kapat">${I.close}</button>`)); });
  if (k.istek) l.push(satir(SI_ARK, k.istek === 1 ? 'Bir arkadaşlık isteğin var' : `${k.istek} arkadaşlık isteğin var`, '', dg('#/arkadaslar', 'Bak')));
  if (k.soru) l.push(satir(I.chat, `${k.soru} soru cevabını bekliyor`, 'Öğrencilerin sordu', dg('#/sorular', 'Cevapla', 1)));
  kutuCevap().forEach(c => l.push(satir(I.chat, `“${esc(c.title)}”`, c.n === 1 ? 'Yeni bir cevap var' : `${c.n} yeni cevap var`, dg('#/gonderi/' + c.id, 'Oku'))));
  if (k.forum && !isTeacher()){ const m = Cloud.school.find(x => x.role === 'student' && x.class_id); if (m) l.push(satir(I.school, `Sınıf forumunda ${k.forum} yeni gönderi`, '', dg(`#/dershane/${m.institution_id}/${m.class_id}/forum`, 'Bak'))); }
  return l.length ? `<section class="block gk"><div class="block-head"><h2>Sana gelenler</h2></div><ul class="gk-l">${l.join('')}</ul></section>` : '';
}

/* ---------- duyurular ---------- */
function duyuruBant(){
  const t = isTeacher(), l = SOS.duyuru.filter(d => (d.hedef === 'herkes' || d.hedef === (t ? 'hoca' : 'ogrenci')) && (d.tur === 'bakim' || !dS().dy[d.id])); if (!l.length) return '';
  return l.slice(0, 3).map(d => `<aside class="dy dy-${/^(yeni|uyari|bakim)$/.test(d.tur) ? d.tur : 'bilgi'}"><span class="dy-i" aria-hidden="true">${d.tur === 'yeni' ? I.spark : d.tur === 'bilgi' ? I.chat : I.shield}</span><span class="dy-b"><strong>${esc(d.title)}</strong>${d.body ? `<span>${esc(d.body)}</span>` : ''}${/^(https:\/\/|#\/)/.test(d.link || '') ? `<a class="link sm" href="${esc(d.link)}"${/^https/.test(d.link) ? ' target="_blank" rel="noopener"' : ''}>${/^#/.test(d.link) ? 'Aç' : 'Bağlantıyı aç'}</a>` : ''}</span>${d.tur === 'bakim' ? '' : `<button class="icon-btn ghost sm" data-act="dy-kapat" data-id="${esc(d.id)}" aria-label="Duyuruyu kapat">${I.close}</button>`}</aside>`).join('');
}

/* ---------- başkasının avatarı ----------
   Görünüş bilgisi sunucudan gelir; yalnız tanınan parçalar alınır, başka hiçbir şey çizime girmez. */
function gorTemiz(l){
  if (!l || typeof l !== 'object' || !Object.prototype.hasOwnProperty.call(CN_TUR, l.tur)) return null;
  const al = (L, v) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(L, v) ? v : '', sy = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v)) || a)), R = CN_TUR[l.tur].r;
  return { tur: l.tur, renk: (R.find(r => r.id === l.renk) || R[0]).id, kanat: al(CN_KANAT, l.kanat), bas: al(CN_BAS, l.bas), goz: al(CN_GOZ, l.goz) || 'yuvarlak', boyun: al(CN_BOYUN, l.boyun), sirt: al(CN_SIRT, l.sirt), el: al(CN_EL, l.el), cer: al(CN_CERCEVE, l.cer), lv: sy(l.lv, 1, 100), evre: sy(l.evre, 0, 6) };
}
/* sunucuya giden görünüş (profiles.look) */
const gorBen = () => { const g = mkGor(), o = { lv: g.lv }; ['tur', 'renk', 'kanat', 'bas', 'goz', 'boyun', 'sirt', 'el', 'evre'].forEach(k => { if (g[k]) o[k] = g[k]; }); const c = mkCer(); if (c) o.cer = c; return o; };
const gorImza = l => { l = l || {}; return ['tur', 'renk', 'kanat', 'bas', 'goz', 'boyun', 'sirt', 'el', 'evre', 'lv', 'cer'].map(k => l[k] || '').join('|'); };
function avKisi(k, cls, ruh){
  const g = k && gorTemiz(k.look), c = cls ? ' ' + cls : '';
  return `<span class="av-w av-k${c}" aria-hidden="true">${g ? `<span class="avatar mk${c}">${cnSvg(g, ruh || 'ok', 40)}</span>` : `<span class="avatar${c}">${avHarf(k && k.name)}</span>`}${g && g.cer ? cnCerceve(g.cer) : ''}</span>`;
}

/* ---------- çalışma durumu (kişi açarsa paylaşılır) ---------- */
const DUR = { son: '', at: 0 };
function durumBul(){
  const n = sureNow(), f = sureFor(), ders = [f.s, f.k].filter(Boolean).join(': ');
  if (n && !(n.m === 'pm' && T().mode !== 'focus')) return ['calisiyor', n.m === 'ex' ? n.ad : ders];
  const o = typeof Room !== 'undefined' && Room.id && Room.room && Room.room.timer; if (o && o.running) return o.mode === 'brk' ? ['mola', ''] : ['calisiyor', roomDoing() || ders];
  if (ES.info && ES.info.timer && ES.info.timer.on) return ['calisiyor', ES.info.ders || ''];
  return n ? ['mola', ''] : ['bos', ''];
}
function durumYolla(zorla){
  if (!Cloud.uid || !DB.d.onboarded || !dS().durum || !sosVar('arkadas')) return;
  const [st, tx] = durumBul(), im = st + '|' + tx, sure = Date.now() - DUR.at;
  if (!zorla && im === DUR.son && (sure < 4 * 60e3 || (document.hidden && st === 'bos'))) return; if (!zorla && sure < 5000) return;
  DUR.son = im; DUR.at = Date.now(); Cloud.rpc('status_set', { p_st: st, p_text: tx.slice(0, 80) }).catch(() => { DUR.son = ''; });
}
setInterval(() => durumYolla(), 15000);
function durumYazi(d){
  if (!d) return null; const g = sunAt() - new Date(d.seen).getTime(), dk = Math.round((sunAt() - new Date(d.since).getTime()) / 60000);
  if (g > 11 * 60e3) return { s: '', t: 'Son görülme: ' + zaman(d.seen) };
  return d.st === 'calisiyor' ? { s: 'on', t: `Çalışıyor${d.text ? ': ' + d.text : ''}${dk > 2 ? ' (' + fmtMin(dk) + ')' : ''}` } : d.st === 'mola' ? { s: 'mola', t: 'Molada' } : { s: 'bos', t: 'Uygulamada' };
}

/* ---------- Arkadaşlar sayfası ---------- */
async function frYukle(zorla){
  if (SOS.frBusy || (!zorla && ((SOS.fr && Date.now() - SOS.frAt < 60000) || Retry.wait('arkadas')))) return;
  SOS.frBusy = true;
  try { SOS.fr = await Cloud.rpc('friend_list', { p_week: thisWeek() }); SOS.frErr = ''; SOS.frAt = Date.now(); Retry.ok('arkadas'); }
  catch(e){ SOS.frErr = 'Arkadaş listesi alınamadı. İnternetini kontrol et.'; Retry.fail('arkadas', /^arkadaslar$/, () => frYukle()); }
  SOS.frBusy = false; if (route.page === 'arkadaslar' && !sheetEl) render();
}
const frLink = () => SHARE_URL + '#/ekle/' + SOS.fr.code;
const frBul = id => SOS.fr && SOS.fr.list.find(f => f.id === id);
function arkadasView(){
  const bas = `<header class="page-head"><h1>Arkadaşlar</h1>${Cloud.uid && sosVar('arkadas') ? `<button class="btn sm primary" data-act="ar-ekle">Arkadaş ekle</button>` : ''}</header>`;
  if (!Cloud.uid) return bas + needLogin('Arkadaş ekleyip birlikte çalışmak için hesabına giriş yap.');
  if (!sosVar('arkadas')) return bas + sosYok('arkadas');
  frYukle(); const F = SOS.fr; if (!F) return bas + (SOS.frErr ? `<p class="err">${esc(SOS.frErr)}</p><div class="row"><button class="btn" data-act="ar-yenile">Tekrar dene</button></div>` : bekle('Arkadaşların yükleniyor…'));
  const sira = f => { const d = durumYazi(f.durum); return d ? ({ on: 0, mola: 1, bos: 2 }[d.s] != null ? { on: 0, mola: 1, bos: 2 }[d.s] : 3) : 4; };
  const L = F.list.slice().sort((a, b) => sira(a) - sira(b) || String(a.name).localeCompare(b.name, 'tr')), oneri = frOneri();
  const satir = f => { const d = durumYazi(f.durum), h = f.hafta; return `<li class="ar">${avKisi(f, '', d && d.s === 'on' ? 'happy' : 'ok')}<button class="ar-b" data-act="ar-ac" data-u="${f.id}"><strong>${esc(f.name || 'Öğrenci')}</strong>${d ? `<span class="ar-d ${d.s}">${esc(d.t)}</span>` : ''}<span class="hint">${h && (h.dk || h.soru || h.gorev) ? 'Bu hafta ' + [h.dk ? fmtMin(h.dk) : '', h.soru ? h.soru + ' soru' : '', h.gorev ? h.gorev + ' görev' : ''].filter(Boolean).join(', ') : esc(whoTag(f))}</span></button><button class="btn sm" data-act="ar-cagir" data-u="${f.id}">Çağır</button></li>`; };
  return `${bas}
  ${F.gelen.length ? `<section class="block"><div class="block-head"><h2>Arkadaşlık istekleri</h2></div><ul class="ar-l">${F.gelen.map(k => `<li class="ar">${avKisi(k)}<span class="ar-b"><strong>${esc(k.name)}</strong><span class="hint">${esc(whoTag(k) || zaman(k.at))}</span></span><button class="btn sm primary" data-act="ar-cevap" data-u="${k.id}" data-ok="1">Kabul et</button><button class="btn sm" data-act="ar-cevap" data-u="${k.id}">Sil</button></li>`).join('')}</ul></section>` : ''}
  <section class="block"><div class="block-head"><h2>Arkadaşların</h2>${L.length ? `<span class="hint">${L.length} kişi</span><button class="icon-btn ghost sm" data-act="ar-yenile" aria-label="Yenile">${I.refresh}</button>` : ''}</div>
    ${L.length ? `<ul class="ar-l">${L.map(satir).join('')}</ul>` : `<p>Arkadaşına kodunu ya da bağlantını gönder. Ekleyince birbirinizin haftalık çalışmasını görür, odaya, satranca ve düelloya çağırırsınız.</p><div class="row"><button class="btn primary" data-act="ar-paylas">${I.share}Bağlantımı gönder</button><button class="btn" data-act="ar-ekle">Kod yaz</button></div>`}
    ${F.giden.length ? `<p class="hint">Cevap beklenen: ${F.giden.map(k => `${esc(k.name)} <button class="link sm" data-act="ar-cevap" data-u="${k.id}">geri al</button>`).join(', ')}</p>` : ''}</section>
  ${sosVar('eslesme') && !isTeacher() ? `<a class="c-promo" href="#/esles"><span class="c-ic es-i" aria-hidden="true">${SI_ARK}</span><span><strong>Çalışma arkadaşı bul</strong><span>Şu an çalışmak isteyen biriyle eşleş, ortak sayaçla birlikte çalışın.</span></span>${I.next}</a>` : ''}
  ${oneri.length ? `<section class="block"><div class="block-head"><h2>Tanıdıkların</h2><span class="hint">sınıfından ve odalarından</span></div><ul class="ar-l">${oneri.map(r => `<li class="ar">${avKisi(r)}<span class="ar-b"><strong>${esc(r.name || 'Öğrenci')}</strong><span class="hint">${r.in_class ? 'Sınıf arkadaşın' : 'Oda arkadaşın'}</span></span><button class="btn sm" data-act="ar-iste" data-u="${r.user_id}">Ekle</button></li>`).join('')}</ul></section>` : ''}
  <section class="block"><div class="block-head"><h2>Paylaşım</h2></div>
    <label class="switch-row"><input type="checkbox" data-act="ar-durum"${dS().durum ? ' checked' : ''}><span><strong>Çalışma durumumu göster</strong><span class="hint">Açarsan arkadaşların çalışırken hangi derse baktığını görür. İstediğin an kapatabilirsin.</span></span></label>
    <label class="switch-row"><input type="checkbox" data-act="lb-hide"${DB.d.profile.rankHidden ? '' : ' checked'}><span><strong>Haftalık çalışmamı göster</strong><span class="hint">Arkadaş listesinde ve sıralamada bu haftaki süren görünür.</span></span></label>
    <div class="codebox"><div><p class="cb-l">Arkadaş kodun</p><p class="cb-c">${esc(F.code)}</p></div><div class="cb-a"><button class="btn sm" data-act="ar-paylas">Paylaş</button><button class="link sm" data-act="ar-kod">Yenile</button></div></div>
    ${F.engel.length ? `<p class="hint">Engellediklerin: ${F.engel.map(k => `${esc(k.name)} <button class="link sm" data-act="ar-engelkaldir" data-u="${k.id}">engeli kaldır</button>`).join(', ')}</p>` : ''}</section>`;
}
/* aynı sınıf ve odadakilerden henüz arkadaş olmayanlar (sıralama listesinden) */
function frOneri(){
  if (typeof LB === 'undefined' || isTeacher()) return []; if (!LB.rows) lbLoad();
  const F = SOS.fr, var1 = new Set(F.list.concat(F.gelen, F.giden, F.engel).map(k => k.id)); return (LB.rows || []).filter(r => !r.me && !var1.has(r.user_id)).slice(0, 6);
}
function arSheet(id){
  const f = frBul(id); if (!f) return; const d = durumYazi(f.durum), h = f.hafta || {}, g = gorTemiz(f.look);
  const box = openSheet(f.name, `<div class="ar-ust">${g ? cnSvg(g, d && d.s === 'on' ? 'happy' : 'ok', 104) : avKisi(f, 'lg')}<p>${[whoTag(f), g && f.kind !== 'teacher' ? g.lv + '. seviye' : ''].filter(Boolean).map(esc).join(', ')}</p>${d ? `<p class="ar-d ${d.s}">${esc(d.t)}</p>` : ''}</div>
    ${f.hafta ? `<ul class="ge-s"><li><strong>${fmtMin(h.dk || 0)}</strong>bu hafta</li><li><strong>${h.soru || 0}</strong>soru</li><li><strong>${h.seri || 0}</strong>gün seri</li></ul>` : '<p class="hint">Haftalık çalışmasını paylaşmıyor ya da bu hafta henüz başlamadı.</p>'}
    <div class="row"><button class="btn primary" data-k="cagir">Çağır</button><button class="btn" data-k="dur">Dürt</button></div>
    <ul class="menu"><li><button data-k="sikayet"><span>Şikâyet et</span></button></li><li><button data-k="cikar"><span>Arkadaşlıktan çıkar</span></button></li><li><button class="danger" data-k="engel"><span>Engelle</span><span class="mv">Sana ulaşamaz</span></button></li></ul>`);
  box.addEventListener('click', e => { const b = e.target.closest('[data-k]'), k = b && b.dataset.k; if (!k) return;
    if (k === 'cagir') return arCagir(id); if (k === 'dur') return arPing(id, 'dur', '', b).then(ok => { if (ok) closeSheet(); }); if (k === 'sikayet') return sikayetSheet({ uid: id, ad: f.name });
    if (b.dataset.armed !== '1'){ b.dataset.armed = '1'; b.firstElementChild.textContent = 'Emin misin? Tekrar dokun'; return; }
    isYap(b, async () => { await Cloud.rpc('friend_remove', { p_user: id, p_block: k === 'engel' }); closeSheet(); toast(`${f.name} ${k === 'engel' ? 'engellendi' : 'arkadaşlarından çıkarıldı'}`); frYukle(true); }); });
}
async function arPing(id, kind, ref, el){ return isYap(el, async () => { await Cloud.rpc('ping_send', { p_to: id, p_kind: kind, p_ref: ref || '' }); const f = frBul(id); toast(`${ek(firstName(f && f.name) || 'Arkadaşın', 'e')} haber gitti.`); return true; }); }
/* çağırma: açık odaya, yeni odaya, satranca ya da düelloya */
function arCagir(id){
  const f = frBul(id), ad = firstName(f && f.name), oda = typeof Room !== 'undefined' && Room.id && Room.room && Room.room.code ? Room.room : null;
  const box = openSheet(`${ek(ad, 'i')} çağır`, `<div class="opts">
    ${oda ? `<button class="opt" data-k="buoda"><span><strong>${esc(oda.name)}</strong><span>Şu an bulunduğun odaya gelsin</span></span></button>` : ''}
    ${sosVar('oda') ? `<button class="opt" data-k="oda"><span><strong>Birlikte çalışmaya</strong><span>İkiniz için bir oda açılır: ortak sayaç, sohbet, ses ve tahta</span></span></button>` : ''}
    <button class="opt" data-k="satranc"><span><strong>Satranç oynamaya</strong><span>Renkler rastgele seçilir</span></span></button>
    ${isTeacher() ? '' : '<button class="opt" data-k="duello"><span><strong>Bilgi düellosuna</strong><span>5 karışık soru, hızlı olan daha çok puan alır</span></span></button>'}
    <button class="opt" data-k="dur"><span><strong>Sadece dürt</strong><span>“Hadi çalışalım” haberi gider</span></span></button></div>`);
  box.addEventListener('click', e => { const b = e.target.closest('[data-k]'), k = b && b.dataset.k; if (!k) return;
    if (k === 'dur') return arPing(id, 'dur', '', b).then(ok => { if (ok) closeSheet(); });
    isYap(b, async () => {
      let ref, h;
      if (k === 'buoda'){ ref = oda.id; h = '#/oda/' + ref; }
      if (k === 'oda'){ const r = await Cloud.rpc('create_room', { p_name: `${firstName(DB.d.profile.name)} ve ${ad}`.slice(0, 60), p_inst: null, p_class: null }); RL.list = null; ref = r.id; h = '#/oda/' + r.id; }
      if (k === 'satranc'){ const r = await Cloud.rpc('chess_new', { p_color: 'r' }), o = Array.isArray(r) ? r[0] : r; ref = o.code; h = '#/satranc/oyun/' + o.id; }
      if (k === 'duello'){ const o = qzRow(await Cloud.rpc('duel_new', { p_cat: 'karisik' })); QZ.list = null; ref = o.code; h = '#/yaris/duello/' + o.id; }
      await Cloud.rpc('ping_send', { p_to: id, p_kind: k === 'buoda' ? 'oda' : k, p_ref: ref }); closeSheet(); toast(`${ek(ad, 'e')} davet gitti.`); go(h);
    }); });
}
/* oda, forum ve eşleşmeden ortak şikâyet penceresi. o: { uid, ad, post, reply, match, bitti } */
const SIKAYET = ['Hakaret ya da zorbalık', 'Uygunsuz içerik', 'Kişisel bilgi istedi', 'Sürekli rahatsız ediyor', 'Başka bir şey'];
function sikayetSheet(o){
  const box = openSheet('Şikâyet et', `<p>${esc(o.ad || 'Bu kişi')} hakkında ne oldu?</p><div class="opts">${SIKAYET.map((t, i) => `<label class="opt"><input type="radio" name="rp" value="${t}"${i ? '' : ' checked'}><span><strong>${t}</strong></span></label>`).join('')}</div>
    <textarea id="rp-t" rows="2" maxlength="250" placeholder="İstersen kısaca anlat"></textarea><div class="row"><button class="btn primary" id="rp-go">Gönder</button></div>
    <p class="hint">${o.match ? 'Kişi engellenir, bir daha eşleşmezsiniz. ' : ''}Tehlikedeysen ya da biri seni tehdit ediyorsa bir yetişkine ve gerekirse 112'ye haber ver.</p>`);
  $('#rp-go', box).addEventListener('click', e => isYap(e.currentTarget, async () => { const ek1 = $('#rp-t', box).value.trim();
    await Cloud.rpc('report_add', { p_user: o.uid, p_reason: ((box.querySelector('input[name="rp"]:checked') || {}).value || '') + (ek1 ? ': ' + ek1 : ''), p_post: o.post || null, p_reply: o.reply || null, p_match: o.match || null }); closeSheet(); toast('Şikâyetin alındı.'); if (o.bitti) o.bitti(); }));
}
async function arEkle(kod, uid2, el){
  return isYap(el, async () => { const r = await Cloud.rpc('friend_add', { p_code: kod || null, p_user: uid2 || null });
    toast({ gonderildi: `${ek(r.name, 'e')} istek gönderildi.`, bekliyor: `${ek(r.name, 'e')} zaten istek göndermiştin.`, zaten: `${r.name} zaten arkadaşın.`, oldu: `${r.name} ile artık arkadaşsınız.` }[r.durum] || 'Tamam'); frYukle(true); return r; });
}
/* bağlantıyla gelenler: #/ekle/KOD ve #/katil/KOD */
function ekleView(){
  const kod = (route.arg || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10), bas = '<header class="page-head"><h1>Arkadaş ekle</h1></header>';
  if (!Cloud.uid) return bas + needLogin('Arkadaşını eklemek için giriş yap; sonra bu sayfa kendiliğinden devam eder.');
  if (!sosVar('arkadas')) return bas + sosYok('arkadas');
  return `${bas}<section class="block ek-k">${mascotSVG('happy', 96)}<p>Bu bağlantının sahibi seninle birlikte çalışmak istiyor.</p><p class="cb-c">${esc(kod)}</p><div class="row"><button class="btn primary" data-act="ar-linkekle" data-kod="${esc(kod)}">Arkadaşlık isteği gönder</button><a class="btn" href="#/arkadaslar">Vazgeç</a></div></section>`;
}
function katilView(){
  const kod = (route.arg || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10), bas = '<header class="page-head"><h1>Odaya katıl</h1></header>';
  if (!Cloud.uid) return bas + needLogin('Çalışma odasına girmek için hesabına giriş yap; sonra bu sayfa kendiliğinden devam eder.');
  return `${bas}<section class="block ek-k">${mascotSVG('happy', 96)}<p>Arkadaşın seni birlikte çalışmaya çağırıyor. Kamera ve mikrofonun sen açana kadar kapalı kalır.</p><p class="cb-c">${esc(kod)}</p><div class="row"><button class="btn primary" data-act="ar-linkoda" data-kod="${esc(kod)}">Odaya gir</button><a class="btn" href="#/odalar">Vazgeç</a></div></section>`;
}

/* ---------- çalışma arkadaşı eşleştirme ----------
   Tanımadık iki öğrenci eşleşebildiği için serbest yazı, ses ve görüntü yoktur: ortak sayaç ve hazır cümleler vardır. */
const ES = { d: 'bos', t0: 0, z: 0, n: 0, info: null, ch: null, tick: 0, soz: [], var1: false, dk: null };
const ES_SOZ = ['Merhaba! 👋', 'Başlayalım mı?', 'Süper gidiyoruz 💪', 'Kısa mola?', 'Devam! 🔥', 'Bende bitti ✅', 'Teşekkürler 🙏'];
const esAyar = () => { const e = dS().es = dS().es || {}; e.dk = [25, 50, 90].includes(e.dk) ? e.dk : 25; e.kim = e.kim || (Cloud.school.length ? 'okul' : 'herkes'); if (e.kim === 'okul' && !Cloud.school.length) e.kim = 'herkes'; return e; };
const esDers = () => [...new Set(mufList(DB.d.profile.track).map(x => x.subject))];
function esView(){
  const bas = `<a class="back" href="#/arkadaslar">${I.back}Arkadaşlar</a><header class="page-head"><h1>Çalışma arkadaşı bul</h1></header>`;
  if (!Cloud.uid) return bas + needLogin('Eşleşmek için hesabına giriş yap.');
  if (isTeacher()) return bas + emptyBlock('Eşleştirme öğrenciler içindir', 'Öğrencilerinle ders odasında çalışabilirsin.', '<a class="btn" href="#/odalar">Odalara git</a>');
  if (!sosVar('eslesme')) return bas + sosYok('eslesme');
  return `${bas}<div id="es">${esIc()}</div>`;
}
function esIc(){
  if (ES.d === 'var' && ES.info) return esOda();
  if (ES.d === 'ara'){ const sn = Math.floor((Date.now() - ES.t0) / 1000); return `<section class="block es-a"><div class="es-ik"><span>${mascotSVG('ok', 92)}</span><i aria-hidden="true"></i><span class="es-kim" aria-hidden="true">?</span></div><p class="es-t" role="status">Sana uygun biri aranıyor</p><p class="hint"><span id="es-sn">${pmFmt(sn)}</span>${ES.n ? `, şu an ${ES.n} kişi daha arıyor` : ''}</p>${sn > 45 ? `<p class="hint">Şu an uygun kimse yok gibi. Aramaya devam ederken ${esAyar().kim === 'okul' ? '“Herkes” seçeneğini deneyebilir ya da ' : ''}bir arkadaşını çağırabilirsin.</p>` : ''}<div class="row"><button class="btn" data-act="es-dur">Vazgeç</button><a class="btn" href="#/arkadaslar">Arkadaş çağır</a></div></section>`; }
  const e = esAyar(), cip = (k, v, t, on) => `<button class="fchip${on ? ' on' : ''}" data-act="es-sec" data-k="${k}" data-v="${esc(v)}" aria-pressed="${on}">${t}</button>`;
  return `<section class="block"><p>Aynı anda çalışmak isteyen bir öğrenciyle eşleşirsin. Ortak bir sayaç açılır, biri başlatınca ikinizde de başlar.</p>
    <p class="f-h" id="es-l1">Ne çalışacaksın?</p><div class="chips" role="group" aria-labelledby="es-l1">${cip('ders', '', 'Fark etmez', !e.ders)}${esDers().map(d => cip('ders', d, esc(d), e.ders === d)).join('')}</div>
    <p class="f-h" id="es-l2">Ne kadar?</p><div class="chips" role="group" aria-labelledby="es-l2">${[25, 50, 90].map(d => cip('dk', d, d + ' dakika', e.dk === d)).join('')}</div>
    ${Cloud.school.length ? `<p class="f-h" id="es-l3">Kiminle?</p><div class="chips" role="group" aria-labelledby="es-l3">${cip('kim', 'okul', 'Yalnız dershanemden', e.kim === 'okul')}${cip('kim', 'herkes', 'Herkes', e.kim === 'herkes')}</div>` : ''}
    <div class="row"><button class="btn primary" data-act="es-ara">Eşleş</button></div></section>
    <p class="hint safety">Karşındaki yalnızca adını (soyadın olmadan), sınıfını, çalıştığın dersi ve maskotunu görür. Yazışma, ses ve görüntü yoktur; hazır cümleler gönderilir. İkiniz de isterseniz arkadaş olursunuz.</p>`;
}
const esCiz = () => { const el = $('#es'); if (el) el.innerHTML = esIc(); if (typeof roomMiniPaint === 'function') roomMiniPaint(); };
async function esAra(){
  if (ES.d !== 'ara') return; const e = esAyar();
  try {
    const r = await Cloud.rpc('match_find', { p_subject: e.ders || '', p_dk: e.dk, p_scope: e.kim }); if (ES.d !== 'ara'){ if (!r || !r.id) Cloud.rpc('match_cancel').catch(() => {}); return; }
    ES.hata = 0; if (r && r.id) return esGir(r); ES.n = r && r.n || 0; esCiz();
  } catch(x){ if (ES.d !== 'ara') return; ES.hata = (ES.hata || 0) + 1; if (/hakkın|sınıfını|öğrenciler|kapalı|kısıtl/.test(x.message || '') || ES.hata > 4){ ES.d = 'bos'; clearInterval(ES.tick); esCiz(); toast(hataYaz(x)); return; } }
  clearTimeout(ES.z); ES.z = setTimeout(esAra, 4000);
}
async function esBuldu(id){ if (ES.info && ES.info.id === id) return; try { const r = await Cloud.rpc('match_info', { p_id: id }); if (r && !r.bitti && ES.d === 'ara') esGir(r); } catch(e){} }
function esGir(r){
  clearTimeout(ES.z); clearInterval(ES.tick); Object.assign(ES, { d: 'var', info: r, soz: [], var1: false, dk: ortakDk() }); r.ders = esAyar().ders || ''; r.timer = esTemiz(r.timer); beep(); if (navigator.vibrate) try { navigator.vibrate(60); } catch(e){}
  toast(`${r.kisi.name} ile eşleştin.`, route.page === 'esles' ? null : { label: 'Git', fn: () => go('#/esles') });
  const ch = ES.ch = Cloud.sb.channel('esles:' + r.id, { config: { private: true, presence: { key: Cloud.uid }, broadcast: { self: false } } });
  ch.on('presence', { event: 'sync' }, () => { const v = Object.keys(ch.presenceState()).some(k => k !== Cloud.uid); if (v !== ES.var1){ ES.var1 = v; if (v) ES.geldi = 1; esCiz(); } })
    .on('broadcast', { event: 'sayac' }, ({ payload }) => { if (ES.info && payload){ ES.info.timer = esTemiz(payload); esTick(); esCiz(); } })
    .on('broadcast', { event: 'soz' }, ({ payload }) => { const t = ES_SOZ[payload && payload.i]; if (t) esSoz(t); })
    .on('broadcast', { event: 'bitti' }, () => esBitti())
    .subscribe(st => { if (st === 'SUBSCRIBED') ch.track({ at: Date.now() }).catch(() => {}); });
  ES.tick = setInterval(esTick, 500); esCiz(); if (route.page === 'esles') window.scrollTo(0, 0);
}
async function esYenile(){ if (!ES.info) return; try { const r = await Cloud.rpc('match_info', { p_id: ES.info.id }); if (r && ES.info && r.id === ES.info.id){ ES.info = Object.assign(r, { timer: Object.keys(r.timer || {}).length ? esTemiz(r.timer) : ES.info.timer, ders: ES.info.ders }); esCiz(); } } catch(e){} }
const esTemiz = t => t && typeof t === 'object' ? { on: !!t.on, end: rtSay(t.end, 0, 9e15, 0), left: t.left == null ? null : rtSay(t.left, 0, 36000, 0), bitti: t.bitti ? 1 : 0 } : {};
const esKalan = () => { const m = ES.info, t = m.timer || {}; return t.on ? Math.max(0, (t.end - sunAt()) / 1000) : t.left != null ? t.left : m.dk * 60; };
function esTick(){
  if (ES.d === 'ara'){ const s = $('#es-sn'); if (s) s.textContent = pmFmt((Date.now() - ES.t0) / 1000); return; }
  const m = ES.info; if (!m) return; const t = m.timer = m.timer || {};
  ES.dk(t.on ? t.end : 0, { s: m.ders, t: 'r' });
  if (t.on && t.end <= sunAt()){ m.timer = { on: false, left: 0, bitti: 1 }; ES.dk(0); beep(); toast(`Tur bitti! ${m.kisi.name} ile ${m.dk} dakika çalıştınız.`); if (typeof confettiBurst === 'function' && route.page === 'esles') confettiBurst(); esCiz(); }
  const el = $('#es-sure'); if (el) el.textContent = pmFmt(esKalan()); const b = $('#es-dol'); if (b) b.style.width = (100 - esKalan() / (m.dk * 60) * 100).toFixed(2) + '%'; const n = $('#rmini-n'); if (n && ES.info && route.page !== 'esles' && !Room.id) n.textContent = pmFmt(esKalan());
}
function esSayac(t){ ES.info.timer = t; if (ES.ch) ES.ch.send({ type: 'broadcast', event: 'sayac', payload: t }); Cloud.rpc('match_timer', { p_id: ES.info.id, p_timer: t }).catch(() => {}); esTick(); esCiz(); }
function esSoz(t, ben){ ES.soz = ES.soz.concat({ t, ben }).slice(-4); esCiz(); }
function esOda(){
  const m = ES.info, k = m.kisi, t = m.timer || {}, g = gorTemiz(k.look), alt = [whoTag(Object.assign({ kind: 'student' }, k)), k.subject].filter(Boolean).join(', ');
  return `<section class="block es-o"><div class="es-ik var"><span>${mascotSVG(t.on ? 'happy' : 'ok', 92)}<b>Sen</b></span><i aria-hidden="true"></i><span>${g ? cnSvg(g, ES.var1 ? (t.on ? 'happy' : 'ok') : 'sleep', 92) : avKisi(k, 'lg')}<b>${esc(k.name)}</b></span></div>
    <p class="hint" role="status">${ES.bit ? `${esc(k.name)} ayrıldı.` : ES.var1 || !ES.geldi ? esc(alt) : `${esc(k.name)} şu an çevrimdışı.`}</p>
    <p class="es-sure" id="es-sure" role="timer">${pmFmt(esKalan())}</p><div class="es-bar" aria-hidden="true"><i id="es-dol"></i></div>
    <div class="row">${ES.bit ? '' : t.bitti ? `<button class="btn primary" data-act="es-git">Bir tur daha</button>` : `<button class="btn primary" data-act="es-git">${t.on ? 'Duraklat' : 'Başlat'}</button>`}${m.arkadas ? `<span class="tag">Arkadaşsınız</span>` : `<button class="btn" data-act="es-ark"${m.ben ? ' disabled' : ''}>${m.ben ? 'Cevabı bekleniyor' : m.o ? 'O da istiyor: arkadaş ol' : 'Arkadaş olmak isterim'}</button>`}</div>
    ${ES.soz.length ? `<ul class="es-l" aria-live="polite">${ES.soz.map(s => `<li${s.ben ? ' class="ben"' : ''}>${esc(s.t)}</li>`).join('')}</ul>` : ''}
    ${ES.bit ? '' : `<div class="chips es-c" role="group" aria-label="Hazır cümle gönder">${ES_SOZ.map((s, i) => `<button class="fchip" data-act="es-soz" data-i="${i}">${s}</button>`).join('')}</div>`}
    <div class="row"><button class="btn" data-act="es-bitir">${ES.bit ? 'Kapat' : 'Bitir'}</button><button class="link sm danger" data-act="es-sikayet">Şikâyet et</button></div></section>`;
}
function esBitti(){ if (!ES.info || ES.bit) return; ES.bit = 1; const t = ES.info.timer || {}; if (t.on) ES.info.timer = { on: false, left: Math.round(esKalan()) }; ES.dk(0); if (route.page !== 'esles') toast(`${ES.info.kisi.name} ayrıldı.`); esCiz(); }
function esKapat(){ clearTimeout(ES.z); clearInterval(ES.tick); if (ES.dk) ES.dk(0); const c = ES.ch; if (c) try { Cloud.sb.removeChannel(c); } catch(e){} Object.assign(ES, { d: 'bos', info: null, ch: null, soz: [], bit: 0, geldi: 0, var1: false, dk: null }); }
/* başka sayfadayken üstte duran küçük şerit (rooms.js > roomMiniHTML) */
const esMini = () => !ES.info || route.page === 'esles' ? '' : `<div class="rmini" id="rmini" role="status"><span class="rmini-dot" aria-hidden="true"></span><a class="rmini-b" href="#/esles"><strong>${esc(ES.info.kisi.name)} ile çalışıyorsun</strong><span id="rmini-n">${pmFmt(esKalan())}</span></a><a class="btn sm" href="#/esles">Dön</a></div>`;
/* yeni sürüm gelince sayfa kendiliğinden yenilenmesin */
const sosMesgul = () => ES.d !== 'bos' || (typeof SN !== 'undefined' && !!SN.acik);

VIEWS.arkadaslar = arkadasView; VIEWS.ekle = ekleView; VIEWS.katil = katilView; VIEWS.esles = esView;
esView.after = () => { if (ES.info) esTick(); };
Object.assign(ACT, {
  'ar-ping': el => pingGit(el.dataset.id, el.dataset.h),
  'ar-yenile': () => { SOS.frErr = ''; frYukle(true); if (!SOS.fr) render(); },
  'ar-ac': el => arSheet(el.dataset.u),
  'ar-cagir': el => arCagir(el.dataset.u),
  'ar-iste': el => arEkle(null, el.dataset.u, el),
  'ar-cevap': el => isYap(el, async () => { const id = el.dataset.u, ok = el.dataset.ok === '1'; await Cloud.rpc('friend_answer', { p_user: id, p_ok: ok }); const k = SOS.fr.gelen.find(x => x.id === id); if (ok && k) toast(`${k.name} ile artık arkadaşsınız.`); sosKutu(true); await frYukle(true); }),
  'ar-engelkaldir': el => isYap(el, async () => { await Cloud.rpc('friend_unblock', { p_user: el.dataset.u }); await frYukle(true); }),
  'es-sikayet': () => { const m = ES.info; if (m) sikayetSheet({ uid: m.kisi.id, ad: m.kisi.name, match: m.id, bitti: () => { if (ES.ch) ES.ch.send({ type: 'broadcast', event: 'bitti', payload: {} }); setTimeout(() => { esKapat(); render(); }, 60); } }); }
});
document.addEventListener('change', e => { const el = e.target; if (!el.matches || !el.matches('input[data-act="ar-durum"]')) return; dS().durum = el.checked ? 1 : 0; DB.save(); if (el.checked) durumYolla(true); else { DUR.son = ''; Cloud.rpc('status_set', { p_st: null, p_text: '' }).catch(() => {}); } toast(el.checked ? 'Arkadaşların çalışma durumunu görebilir.' : 'Çalışma durumun artık görünmüyor.'); });
Object.assign(ACT, {
  'ar-paylas': () => qzShare(`Ders Özetim'de arkadaş olalım, birlikte çalışalım. Kodum: ${SOS.fr.code}\n${frLink()}`),
  'ar-kod': el => { if (el.dataset.armed !== '1'){ el.dataset.armed = '1'; el.textContent = 'Eski kod çalışmayacak, tekrar dokun'; return; } isYap(el, async () => { SOS.fr.code = await Cloud.rpc('friend_code', { p_new: true }); render(); toast('Kodun yenilendi.'); }); },
  'ar-ekle': () => {
    const box = openSheet('Arkadaş ekle', `<p class="hint">Arkadaşının 7 haneli kodunu yaz ya da ona kendi kodunu gönder.</p><form id="ar-f" class="m-form"><input id="ar-k" class="input code-in" maxlength="7" placeholder="Örn. K7PM2QA" autocomplete="off" autocapitalize="characters" autofocus aria-label="Arkadaş kodu"><button class="btn primary">Ekle</button></form>
      <p class="f-h">Senin kodun</p><div class="codebox"><div><p class="cb-c">${esc(SOS.fr ? SOS.fr.code : '…')}</p></div><div class="cb-a"><button class="btn sm" data-act="ar-paylas">${I.share}Paylaş</button></div></div>`);
    $('#ar-f', box).addEventListener('submit', e => { e.preventDefault(); const k = $('#ar-k', box).value.trim(); if (k.length < 5) return; arEkle(k, null, $('.btn', e.target)).then(r => { if (r) closeSheet(); }); });
  },
  'ar-linkekle': el => arEkle(el.dataset.kod, null, el).then(r => { if (r) go('#/arkadaslar'); }),
  'ar-linkoda': el => isYap(el, async () => { const id = await Cloud.rpc('join_room', { p_code: el.dataset.kod }); location.replace('#/oda/' + id); }),
  'dy-kapat': el => { dS().dy[el.dataset.id] = 1; const l = Object.keys(dS().dy); if (l.length > 60) l.slice(0, l.length - 60).forEach(k => delete dS().dy[k]); DB.save(); render(); },
  'es-sec': el => { const e = esAyar(), k = el.dataset.k; e[k] = k === 'dk' ? Number(el.dataset.v) : el.dataset.v; DB.save(); esCiz(); },
  'es-ara': () => { if (!DB.d.profile.grade && esAyar().kim === 'herkes'){ toast('Önce profilinden kaçıncı sınıfta olduğunu seç.', { label: 'Profil', fn: () => go('#/profil') }); return; } audioWake(); Object.assign(ES, { d: 'ara', t0: Date.now(), n: 0, hata: 0 }); clearInterval(ES.tick); ES.tick = setInterval(esTick, 1000); esCiz(); Cloud.pushProfile().catch(() => {}).then(esAra); },
  'es-dur': () => { esKapat(); Cloud.rpc('match_cancel').catch(() => {}); esCiz(); },
  'es-git': () => { audioWake(); const t = ES.info.timer || {}, k = Math.round(esKalan()); esSayac(t.on ? { on: false, left: k } : { on: true, end: sunAt() + (t.bitti || !k ? ES.info.dk * 60 : k) * 1000 }); },
  'es-soz': el => { const i = Number(el.dataset.i); if (Date.now() - (ES.sozAt || 0) < 1200) return; ES.sozAt = Date.now(); if (ES.ch) ES.ch.send({ type: 'broadcast', event: 'soz', payload: { i } }); esSoz(ES_SOZ[i], true); },
  'es-ark': el => isYap(el, async () => { const r = await Cloud.rpc('match_like', { p_id: ES.info.id }); ES.info.ben = r.ben; ES.info.o = r.o; ES.info.arkadas = r.arkadas; toast(r.arkadas ? `${r.kisi.name} ile artık arkadaşsınız.` : 'O da isterse arkadaş olacaksınız.'); SOS.frAt = 0; esCiz(); }),
  'es-bitir': () => { const id = ES.info && ES.info.id; if (ES.ch && !ES.bit) ES.ch.send({ type: 'broadcast', event: 'bitti', payload: {} }); setTimeout(esKapat, 60); setTimeout(() => { esCiz(); if (route.page === 'esles') render(); }, 90); if (id) Cloud.rpc('match_end', { p_id: id }).catch(() => {}); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (Date.now() - SOS.ayarAt > 10 * 60e3) sosAyar(); sosKutu(); durumYolla(); });
window.addEventListener('online', () => sosKutu(true));
setInterval(() => { if (!document.hidden) sosKutu(); }, 5 * 60e3);
