/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 * Çevrimdışı çalışma ve hızlı açılış. Uygulama dosyaları kurulumda bir kez indirilir ve sonra
 * doğrudan telefondan açılır; ağ beklenmez. Yeni sürüm yayımlarken VERSION'ı artır: yeni çalışan
 * dosyaları arka planda indirir, hazır olunca sayfa bir kez yenilenir. */
const VERSION = 'dersozetim-3.19.0';
const CORE = [
  './', 'manifest.webmanifest', 'css/app.css',
  'js/config.js', 'js/core.js', 'js/motivation.js', 'js/ai.js', 'js/pdf.js', 'js/cloud.js', 'js/app.js', 'js/sure.js', 'js/menu.js', 'js/tema.js', 'js/canli.js', 'js/mascot.js', 'js/grafik.js', 'js/school.js', 'js/rooms.js', 'js/spotify.js', 'js/media.js', 'js/admin.js', 'js/kalem.js', 'js/notes.js', 'js/install.js', 'js/chat.js', 'js/yt-sec.js', 'js/youtube.js', 'js/pdfoku.js', 'js/calisma.js', 'data/videolar.json', 'js/mufredat.js', 'js/konu.js', 'js/progress.js', 'js/push.js', 'js/chess.js', 'js/chess-ai.js', 'vendor/chess.min.js', 'js/quiz.js', 'js/soru.js', 'js/soru-uret.js', 'js/soru-bilgi.js', 'data/sorular.json', 'js/listen.js', 'js/kart-data.js', 'js/kart.js', 'js/oyun.js', 'js/puan.js', 'js/hedef.js', 'data/turkiye.json', 'js/plan.js', 'js/koc.js', 'js/kamp.js', 'js/kayit.js', 'js/kitap.js', 'js/deneme.js', 'js/anlat.js', 'js/anlat-bilgi.js', 'js/agac-veri.js', 'js/agac.js', 'js/anahtar.js', 'js/barkod.js', 'js/analiz.js', 'js/ana.js', 'js/evrim.js', 'js/ortam.js', 'js/ortam-uret.js', 'js/odam.js', 'js/aktar.js', 'js/sdeneme.js', 'js/sdeneme-hoca.js', 'js/qr.js', 'js/oda-ciz.js', 'js/sosyal.js', 'js/sinif.js', 'js/sinav.js', 'js/tahta.js', 'js/ses.js', 'js/gezen.js', 'js/lab.js', 'js/deney.js', 'js/lab-tahmin.js', 'js/kur.js', 'js/sims-devre.js', 'js/sims-optik.js', 'js/sims-alan.js', 'js/sims-cekim.js', 'js/sims-fonk.js', 'js/sims-3b-vucut.js', 'js/sims-fizik.js', 'js/sims-kimya.js', 'js/sims-mat.js', 'js/lab3d.js', 'js/sims-3b-canli.js', 'js/sims-3b-kimya.js', 'js/sims-3b-uzay.js', 'js/sims-ek-fizik.js', 'js/sims-ek-fen.js', 'js/sims-ek-mat.js', 'js/main.js', 'data/library.json',
  'vendor/supabase.min.js', 'vendor/fflate.min.js',
  'fonts/fonts.css', 'fonts/nunito-latin-wght-normal.woff2', 'fonts/nunito-latin-ext-wght-normal.woff2', 'fonts/bricolage-grotesque-latin-wght-normal.woff2', 'fonts/bricolage-grotesque-latin-ext-wght-normal.woff2',
  'icons/icon-192.png', 'icons/favicon.png'
];
// PDF kütüphaneleri (indirme 600 KB, okuyucu 1,8 MB) ilk açılışı yavaşlatmasın: ilk PDF'te indirilir, sonra önbellekten gelir.
const base = self.location.href.replace(/sw\.js.*$/, '');
const CORE_URLS = new Set(CORE.map(p => new URL(p, base).href));

self.addEventListener('install', e => {
  // cache: 'no-cache' sunucuya sorar: dosya değişmediyse yeniden indirmez (304), değiştiyse yenisini alır
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(p => fetch(new Request(p, { cache: 'no-cache' })).then(r => {
    if (!r.ok) throw new Error(p + ' ' + r.status);
    return c.put(new URL(p, base).href, r);
  })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k.startsWith('dersozetim-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const timeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // Supabase, YouTube, hava durumu vb. doğrudan ağa
  if (!url.pathname.startsWith(new URL(base).pathname)) return; // /api/ ve tanıtım sayfası çalışanın dışında
  const key = req.mode === 'navigate' ? base : url.origin + url.pathname;
  e.respondWith(caches.open(VERSION).then(async cache => {
    const hit = await cache.match(key);
    // Uygulama dosyası: telefondan hemen aç
    if (hit && CORE_URLS.has(key)) return hit;
    const net = fetch(req).then(res => { if (res && res.ok && res.type === 'basic') cache.put(key, res.clone()); return res; }).catch(() => null);
    if (hit){ const res = await timeout(net, 3000); return res && res.ok ? res : hit; }
    const res = await net; if (res) return res;
    if (req.mode === 'navigate'){ const shell = await cache.match(base); if (shell) return shell; }
    return Response.error();
  }));
});

/* telefon bildirimi: sunucudaki push fonksiyonu gönderir */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch(x){ d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Ders Özetim', { body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/favicon.png', tag: d.tag || 'ders-ozetim', data: { url: d.url || './#/bugun' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(x => x.url.startsWith(self.registration.scope));
    if (w){ w.focus(); return w.navigate ? w.navigate(url).catch(() => {}) : null; }
    return self.clients.openWindow(url);
  }));
});
