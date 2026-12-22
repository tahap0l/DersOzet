/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * /api/yt: programdaki konu için YouTube'da ders videosu bulur. API anahtarı kullanmaz;
 * YouTube'un arama sayfasını okur. Sıralamayı app/js/yt-sec.js yapar: başlığı konuyla eşleşen
 * videolar önce gelir, izlenme ve tarih ancak onların arasında sıra belirler.
 *   GET /api/yt?q=Mutlak Değer&s=Matematik&x=TYT&n=2&g=12&t=Rehber Matematik|Şenol Hoca
 *       x sınav, n kaçıncı bölüm, g sınıf, k konu|soru|tekrar, e ek söz
 *       l "1,2,3": görev birkaç videoyu birden istiyorsa numaraları (u video | ders | gun) → { seri }
 *   GET /api/yt?v=VİDEO_KİMLİĞİ → { title, ch } (öğrencinin yapıştırdığı bağlantının adı)
 *   GET /api/yt?list=LİSTE_KİMLİĞİ → { id, title, ch, vs: [[kimlik, başlık, saniye]] } (oynatma listesi, en çok 600 video)
 *   GET /api/yt?pq=TYT Matematik kampı&s=Matematik → { lists: [{ id, title, ch, n, ilk }] } (oynatma listesi arar)
 */
import '../../app/js/yt-sec.js';

const Y = globalThis.YTS;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36';
const json = (o, status = 200, cache) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cache || 'no-store', 'access-control-allow-origin': '*' } });

const norm = s => String(s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, '');
const text = o => !o ? '' : typeof o === 'string' ? o : o.simpleText || (Array.isArray(o.runs) ? o.runs.map(r => r.text).join('') : '') || o.content || '';

function ageDays(t){
  const m = String(t || '').toLocaleLowerCase('tr').match(/(\d+)\s*(saniye|dakika|saat|gün|hafta|ay|yıl|second|minute|hour|day|week|month|year)/);
  if (!m) return null;
  const n = Number(m[1]), u = m[2];
  const k = /saniye|dakika|saat|second|minute|hour/.test(u) ? 0 : /gün|day/.test(u) ? 1 : /hafta|week/.test(u) ? 7 : /ay|month/.test(u) ? 30 : 365;
  return n * k;
}
function views(t){
  const s = String(t || '').toLocaleLowerCase('tr');
  const m = s.match(/([\d.,]+)\s*(b|bin|mn|milyon|k|m)?\b/);
  if (!m) return 0;
  let n = Number(m[1].replace(/\./g, '').replace(',', '.'));
  if (/^(b|bin|k)$/.test(m[2] || '')) n *= 1e3; else if (/^(mn|milyon|m)$/.test(m[2] || '')) n *= 1e6;
  return Math.round(n) || 0;
}
function secs(t){ const p = String(t || '').split(':').map(Number); if (p.some(isNaN) || !p.length) return 0; return p.reduce((a, b) => a * 60 + b, 0); }

function veri(html){
  const i = html.indexOf('ytInitialData');
  if (i < 0) return null;
  const s = html.indexOf('{', i);
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let k = s; k < html.length; k++){
    const c = html[k];
    if (inStr){ if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true; else if (c === '{') depth++; else if (c === '}'){ depth--; if (!depth){ end = k + 1; break; } }
  }
  if (end < 0) return null;
  try { return JSON.parse(html.slice(s, end)); } catch(e){ return null; }
}
/* sayfadaki bütün "ad" parçaları, geçiş sırasıyla */
function parcalar(data, ad){
  const out = [], walk = (o, d) => { if (!o || typeof o !== 'object' || d > 60) return; if (Array.isArray(o)){ o.forEach(x => walk(x, d + 1)); return; } for (const k in o){ if (k === ad) out.push(o[k]); else walk(o[k], d + 1); } };
  walk(data, 0); return out;
}
/* YouTube'un yeni kart biçimi (lockupViewModel) */
function kart(x){
  const m = (x.metadata || {}).lockupMetadataViewModel || {}, rows = (((m.metadata || {}).contentMetadataViewModel || {}).metadataRows || []).map(r => (r.metadataParts || []).map(p => text(p.text)).filter(Boolean)).filter(r => r.length);
  const ilk = ((x.rendererContext || {}).commandContext || {}).onTap, w = ilk && parcalar(ilk, 'watchEndpoint')[0];
  return { id: String(x.contentId || ''), tur: String(x.contentType || ''), title: text(m.title).slice(0, 140), rows, rozet: text((parcalar(x.contentImage || {}, 'thumbnailBadgeViewModel').find(b => /\d/.test(text(b.text))) || {}).text), ilk: w ? w.videoId : '' };
}
function parse(html){
  const data = veri(html); if (!data) return [];
  const out = [], seen = new Set();
  parcalar(data, 'lockupViewModel').map(kart).forEach(k => {
    if (!/_VIDEO$/.test(k.tur) || !k.id || seen.has(k.id)) return; seen.add(k.id); const alt = [].concat(...k.rows.slice(1)), yas = alt.find(t => ageDays(t) != null) || '', iz = alt.find(t => /izlen|görüntü|view/i.test(t)) || '';
    out.push({ id: k.id, title: k.title, ch: k.rows[0] ? k.rows[0][0] : '', chUrl: '', age: yas, days: ageDays(yas), views: views(iz), len: k.rozet, sec: secs(k.rozet), live: !/^\d+(:\d\d)+$/.test(k.rozet) });
  });
  const walk = (o, d) => {
    if (!o || typeof o !== 'object' || d > 40) return;
    if (Array.isArray(o)){ o.forEach(x => walk(x, d + 1)); return; }
    const v = o.videoRenderer;
    if (v && v.videoId && !seen.has(v.videoId)){
      seen.add(v.videoId);
      const own = (v.ownerText || v.longBylineText || {}).runs || [];
      const be = own[0] && own[0].navigationEndpoint && own[0].navigationEndpoint.browseEndpoint || {};
      out.push({ id: v.videoId, title: text(v.title).slice(0, 140), ch: own[0] ? own[0].text : '', chUrl: be.canonicalBaseUrl || '',
        age: text(v.publishedTimeText), days: ageDays(text(v.publishedTimeText)), views: views(text(v.viewCountText) || text(v.shortViewCountText)),
        len: text(v.lengthText), sec: secs(text(v.lengthText)), live: !!(v.badges || []).find(b => /canl|live/i.test(JSON.stringify(b))) });
    }
    for (const k in o) if (k !== 'videoRenderer') walk(o[k], d + 1);
  };
  walk(data, 0);
  return out;
}

async function sayfa(url, ttl = 21600){
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'tr-TR,tr;q=0.9', cookie: 'CONSENT=YES+cb; SOCS=CAI' }, cf: { cacheTtl: ttl, cacheEverything: true } });
  if (!r.ok) throw new Error('yt ' + r.status);
  return r.text();
}
// YouTube'un bu yıl filtresi tek başına güvenilir değil. Normal aramayı da yap, yaş bilgisini sonuçtan doğrula.
const search = async (q, recent = false) => parse(await sayfa('https://www.youtube.com/results?hl=tr&gl=TR&search_query=' + encodeURIComponent(q) + (recent ? '&sp=EgIIBQ%253D%253D' : '')));

/* oynatma listesi: ilk sayfa 100 video verir, gerisi devam anahtarıyla gelir */
async function liste(id){
  const html = await sayfa('https://www.youtube.com/playlist?hl=tr&gl=TR&list=' + id, 10800), data = veri(html); if (!data) throw new Error('liste');
  const vs = [], seen = new Set(), ekle = d => {
    parcalar(d, 'playlistVideoRenderer').forEach(v => { if (v.videoId && !seen.has(v.videoId) && v.isPlayable !== false){ seen.add(v.videoId); vs.push([v.videoId, text(v.title).slice(0, 120), Number(v.lengthSeconds) || secs(text(v.lengthText))]); } });
    parcalar(d, 'lockupViewModel').map(kart).forEach(k => { if (/_VIDEO$/.test(k.tur) && /^[\w-]{11}$/.test(k.id) && !seen.has(k.id) && !/^\[?(özel|silinmiş|private|deleted) video/i.test(k.title)){ seen.add(k.id); vs.push([k.id, k.title.slice(0, 120), secs(k.rozet)]); } });
  };
  const anahtar = d => { const c = parcalar(d, 'continuationCommand').find(x => x && (x.token || (x.innertubeCommand || {}).continuationCommand)); return c ? c.token || c.innertubeCommand.continuationCommand.token : ''; };
  const govde = data.contents || {}; ekle(govde); let tok = vs.length >= 90 ? anahtar(govde) : '';
  const ver = (html.match(/"INNERTUBE_CLIENT_VERSION":"([\d.]+)"/) || [])[1] || '2.20261201.00.00';
  for (let i = 0; tok && i < 5; i++){
    const r = await fetch('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', { method: 'POST', headers: { 'user-agent': UA, 'content-type': 'application/json', cookie: 'CONSENT=YES+cb; SOCS=CAI' }, body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion: ver, hl: 'tr', gl: 'TR' } }, continuation: tok }) }).catch(() => null);
    const j = r && r.ok ? await r.json().catch(() => null) : null, once = vs.length; if (!j) break; ekle(j); tok = vs.length > once ? anahtar(j) : '';
  }
  const h = parcalar(data, 'playlistHeaderRenderer')[0] || {}, md = parcalar(data, 'playlistMetadataRenderer')[0] || {}, sa = parcalar(data, 'videoOwnerRenderer')[0] || {};
  const title = text(h.title) || md.title || '', n = parseInt(text(h.numVideosText).replace(/\D/g, ''), 10) || vs.length;
  return { id, title: String(title).slice(0, 140), ch: (text(sa.title) || text(h.ownerText)).slice(0, 60), n, vs };
}
/* oynatma listesi araması (YouTube'un "yalnız listeler" süzgeci) */
async function listeAra(q, s){
  const data = veri(await sayfa('https://www.youtube.com/results?hl=tr&gl=TR&sp=EgIQAw%3D%3D&search_query=' + encodeURIComponent(q))); if (!data) return [];
  const l = parcalar(data, 'lockupViewModel').map(kart).filter(k => /_(PLAYLIST|COURSE)$/.test(k.tur) && /^[\w-]{12,50}$/.test(k.id)).map(k => ({ id: k.id, title: k.title, ch: k.rows[0] ? k.rows[0][0] : '', n: parseInt(k.rozet.replace(/\D/g, ''), 10) || 0, ilk: /^[\w-]{11}$/.test(k.ilk) ? k.ilk : '' }));
  return l.filter(k => k.n >= 3 && !Y.baskasi(k.title));
}

const isMine = (v, teachers) => { const c = norm(v.ch), u = norm(v.chUrl); return teachers.some(t => c.includes(t) || u.includes(t) || (c.length >= 6 && t.includes(c))); };
export async function onRequestGet({ request }){
  const u = new URL(request.url), al = (k, n) => (u.searchParams.get(k) || '').trim().slice(0, n);
  const vid = al('v', 20);
  if (vid){
    if (!/^[\w-]{11}$/.test(vid)) return json({ error: 'bad_request' }, 400);
    try {
      const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + vid), { headers: { 'user-agent': UA }, cf: { cacheTtl: 86400, cacheEverything: true } });
      if (r.status === 404 || r.status === 400) return json({ error: 'yok' }, 404);
      const j = r.ok ? await r.json() : {};
      return json({ title: String(j.title || '').slice(0, 140), ch: String(j.author_name || '').slice(0, 60), embed: r.ok }, 200, 'public, max-age=86400');
    } catch(e){ return json({ error: 'yt' }, 502); }
  }
  const pl = al('list', 60), pq = al('pq', 90);
  if (pl){
    if (!/^[A-Za-z][\w-]{11,49}$/.test(pl)) return json({ error: 'bad_request' }, 400);
    try { const l = await liste(pl); return l.vs.length ? json(l, 200, 'public, max-age=10800') : json({ error: 'yok' }, 404); } catch(e){ const y = /yt 4(04|10)/.test(String(e && e.message)); return json({ error: y ? 'yok' : 'yt' }, y ? 404 : 502); }
  }
  if (pq.length > 1){ try { const lists = (await listeAra(pq, al('s', 40))).slice(0, 14); return json({ lists }, 200, lists.length ? 'public, max-age=21600' : 'no-store'); } catch(e){ return json({ error: 'yt' }, 502); } }
  const q = al('q', 120), subj = al('s', 40), x = /^(TYT|AYT|YDT)$/.test(al('x', 3)) ? al('x', 3) : '';
  const teachers = al('t', 160).split('|').map(t => t.trim()).filter(Boolean).slice(0, 3);
  const L = Array.from(new Set(al('l', 60).split(',').map(y => parseInt(y, 10)).filter(y => y > 0 && y < 400))).slice(0, 12), tur = /^(ders|gun)$/.test(al('u', 5)) ? al('u', 5) : 'video';
  const o = { q, s: subj, x, g: al('g', 6), n: Math.min(399, Math.max(0, parseInt(al('n', 3), 10) || 0)), k: /^(soru|tekrar)$/.test(al('k', 6)) ? al('k', 6) : 'konu', e: al('e', 60) };
  if (q.length < 2) return json({ error: 'bad_request' }, 400);
  const tn = teachers.map(norm).filter(x => x.length >= 3);
  try {
    const jobs = [search(Y.sorgu(o), true), search(Y.sorgu(o))].concat(teachers.map(t => search(`${t} ${x} ${subj} ${q}${o.n > 1 ? ' ' + o.n : ''}`.replace(/\s+/g, ' ').trim())));
    const sonuc = await Promise.allSettled(jobs); if (sonuc.every(r => r.status === 'rejected')) throw sonuc[0].reason;
    const all = new Map(), kat = l => l.forEach(v => { if (!all.has(v.id)) all.set(v.id, v); });
    sonuc.forEach(r => { if (r.status === 'fulfilled') kat(r.value); });
    const sec = () => Y.sirala(Array.from(all.values()).filter(v => v.sec >= 240 && !v.live), Object.assign({}, o, { mine: tn.length ? v => isMine(v, tn) : null }));
    let sirali = sec();
    // hiçbiri konuyla eşleşmediyse başka bir söyleyişle bir kez daha aranır
    if (!sirali.some(v => v.iyi && Y.guncel(v))){ kat(await search(`${q} ${subj} konu anlatımı YKS ${new Date().getFullYear()}`.replace(/\s+/g, ' ').trim()).catch(() => [])); sirali = sec(); }
    // görev birkaç video istiyorsa: aynı kanalın dizisi; eksik numaralar sırayla aranır (YouTube aynı anda gelen istekleri keser)
    let seri = null;
    if (L.length > 1){
      seri = Y.seri(sirali.filter(Y.guncel), o, L, tur); const kim = seri ? seri.ch : (sirali[0] && sirali[0].iyi ? sirali[0].ch : '');
      for (let i = 0; kim && i < 3 && (!seri || seri.eksik.length); i++){
        const n = seri ? seri.eksik[0] : L[0], once = seri ? seri.eksik.length : L.length + 1; kat(await search(`${kim} ${q} ${n}${tur === 'gun' ? '. gün' : tur === 'ders' ? '. ders' : ''}`).catch(() => [])); sirali = sec();
        seri = Y.seri(sirali.filter(v => Y.guncel(v) && v.ch === kim), o, L, tur) || seri; if (seri && seri.eksik.length >= once && i) break;
      }
      if (seri) seri = { ch: seri.ch, vs: L.filter(n => seri.v[n]).map(n => { const v = seri.v[n]; return { n, id: v.id, title: v.title, ch: v.ch, len: v.len, days: v.days, age: v.age }; }), eksik: seri.eksik };
    }
    const list = sirali.slice(0, 12).map(v => ({ id: v.id, title: v.title, ch: v.ch, chUrl: v.chUrl, age: v.age, days: v.days, views: v.views, len: v.len, sec: v.sec, uy: v.uy, iyi: v.iyi, mine: tn.length ? isMine(v, tn) : false }));
    return json(seri ? { q, videos: list, seri } : { q, videos: list }, 200, list.length ? 'public, max-age=21600' : 'no-store');
  } catch(e){
    return json({ error: 'yt', detail: String(e && e.message || e).slice(0, 200) }, 502);
  }
}
