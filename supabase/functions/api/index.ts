// Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
//
// api: sitenin kendi sunucusuna (Cloudflare Pages: /api/ai, /api/yt) köprü.
// Türkiye'de bazı ağlarda pages.dev adresleri engelli; uygulama GitHub Pages ya da is-a.dev
// adresinden açıldığında yapay zekâ ve YouTube araması bu köprüden geçer. Yalnızca bu iki yolu
// iletir, isteği değiştirmez; giriş kontrolü ve kota yine sitenin sunucusunda yapılır.
const ORIGIN = 'https://dersozet.pages.dev/api/';
const ALLOW = new Set(['ai', 'yt']);
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, x-client-info, apikey, content-type, accept', 'access-control-allow-methods': 'GET, POST, OPTIONS' };

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const u = new URL(req.url);
  const sub = u.pathname.replace(/^.*?\/api\/?/, '').split('/')[0];
  if (!ALLOW.has(sub)) return new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: { 'content-type': 'application/json', ...cors } });
  const h = new Headers();
  for (const k of ['authorization', 'content-type', 'accept']){ const v = req.headers.get(k); if (v) h.set(k, v); }
  h.set('x-forwarded-via', 'supabase-api');
  const init: RequestInit = { method: req.method, headers: h };
  if (req.method === 'POST') init.body = await req.arrayBuffer();
  try {
    const r = await fetch(ORIGIN + sub + u.search, init);
    const out = new Headers(cors);
    for (const k of ['content-type', 'cache-control']){ const v = r.headers.get(k); if (v) out.set(k, v); }
    return new Response(r.body, { status: r.status, headers: out });
  } catch(e){
    return new Response(JSON.stringify({ error: 'upstream', detail: String((e as Error).message || e).slice(0, 120) }), { status: 502, headers: { 'content-type': 'application/json', ...cors } });
  }
});
