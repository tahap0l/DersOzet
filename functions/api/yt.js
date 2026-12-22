/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 *
 * /api/yt: programdaki konu için YouTube'da ders videosu bulur. API anahtarı kullanmaz;
 * YouTube'un arama sayfasını okur. Sıralamayı app/js/yt-sec.js yapar: başlığı konuyla eşleşen
 * videolar önce gelir, izlenme ve tarih ancak onların arasında sıra belirler.
 *   GET /api/yt?q=Mutlak Değer&s=Matematik&x=TYT&n=2&g=12&t=Rehber Matematik|Şenol Hoca
 *       x sınav, n kaçıncı bölüm, g sınıf, k konu|soru|tekrar, e ek söz
 *   GET /api/yt?v=VİDEO_KİMLİĞİ → { title, ch } (öğrencinin yapıştırdığı bağlantının adı)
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

function parse(html){
  const i = html.indexOf('ytInitialData');
  if (i < 0) return [];
  const s = html.indexOf('{', i);
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let k = s; k < html.length; k++){
    const c = html[k];
    if (inStr){ if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true; else if (c === '{') depth++; else if (c === '}'){ depth--; if (!depth){ end = k + 1; break; } }
  }
  if (end < 0) return [];
  let data; try { data = JSON.parse(html.slice(s, end)); } catch(e){ return []; }
  const out = [], seen = new Set();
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

async function search(q){
  const url = 'https://www.youtube.com/results?hl=tr&gl=TR&search_query=' + encodeURIComponent(q);
  const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'tr-TR,tr;q=0.9', cookie: 'CONSENT=YES+cb; SOCS=CAI' }, cf: { cacheTtl: 21600, cacheEverything: true } });
  if (!r.ok) throw new Error('yt ' + r.status);
  return parse(await r.text());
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
  const q = al('q', 120), subj = al('s', 40), x = /^(TYT|AYT|YDT)$/.test(al('x', 3)) ? al('x', 3) : '';
  const teachers = al('t', 160).split('|').map(t => t.trim()).filter(Boolean).slice(0, 3);
  const o = { q, s: subj, x, g: al('g', 6), n: Math.min(30, Math.max(0, parseInt(al('n', 2), 10) || 0)), k: /^(soru|tekrar)$/.test(al('k', 6)) ? al('k', 6) : 'konu', e: al('e', 60) };
  if (q.length < 2) return json({ error: 'bad_request' }, 400);
  const tn = teachers.map(norm).filter(x => x.length >= 3);
  try {
    const jobs = [search(Y.sorgu(o))].concat(teachers.map(t => search(`${t} ${x} ${subj} ${q}${o.n > 1 ? ' ' + o.n : ''}`.replace(/\s+/g, ' ').trim())));
    const sonuc = await Promise.allSettled(jobs); if (sonuc.every(r => r.status === 'rejected')) throw sonuc[0].reason;
    const all = new Map(), kat = l => l.forEach(v => { if (!all.has(v.id)) all.set(v.id, v); });
    sonuc.forEach(r => { if (r.status === 'fulfilled') kat(r.value); });
    const sec = () => Y.sirala(Array.from(all.values()).filter(v => v.sec >= 240 && !v.live), Object.assign({}, o, { mine: tn.length ? v => isMine(v, tn) : null }));
    let sirali = sec();
    // hiçbiri konuyla eşleşmediyse başka bir söyleyişle bir kez daha aranır
    if (!sirali.length || !sirali[0].iyi){ kat(await search(`${q} ${subj} konu anlatımı YKS`.replace(/\s+/g, ' ').trim()).catch(() => [])); sirali = sec(); }
    const list = sirali.slice(0, 12).map(v => ({ id: v.id, title: v.title, ch: v.ch, chUrl: v.chUrl, age: v.age, days: v.days, views: v.views, len: v.len, sec: v.sec, uy: v.uy, iyi: v.iyi, mine: tn.length ? isMine(v, tn) : false }));
    return json({ q, videos: list }, 200, list.length ? 'public, max-age=21600' : 'no-store');
  } catch(e){
    return json({ error: 'yt', detail: String(e && e.message || e).slice(0, 200) }, 502);
  }
}
