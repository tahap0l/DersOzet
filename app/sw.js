/* Ders Özetim — Copyright (C) 2026 Esat Taha Polat — AGPL-3.0
 * Çevrimdışı çalışma ve hızlı açılış. Uygulama dosyaları kurulumda bir kez indirilir ve sonra
 * doğrudan telefondan açılır; ağ beklenmez. Yeni sürüm yayımlarken VERSION'ı artır: yeni çalışan
 * dosyaları arka planda indirir, hazır olunca sayfa bir kez yenilenir. Dosya değişince OZET de yenilenmeli: sh tools/build-legacy.sh */
const VERSION = 'dersozetim-3.19.1';
const CORE = [
  './', 'manifest.webmanifest', 'css/app.css',
  'js/config.js', 'js/core.js', 'js/motivation.js', 'js/ai.js', 'js/pdf.js', 'js/cloud.js', 'js/app.js', 'js/sure.js', 'js/menu.js', 'js/tema.js', 'js/canli.js', 'js/mascot.js', 'js/grafik.js', 'js/school.js', 'js/rooms.js', 'js/spotify.js', 'js/media.js', 'js/admin.js', 'js/kalem.js', 'js/notes.js', 'js/install.js', 'js/chat.js', 'js/yt-sec.js', 'js/youtube.js', 'js/pdfoku.js', 'js/calisma.js', 'data/videolar.json', 'js/mufredat.js', 'js/konu.js', 'js/progress.js', 'js/push.js', 'js/chess.js', 'js/chess-ai.js', 'vendor/chess.min.js', 'js/quiz.js', 'js/soru.js', 'js/soru-uret.js', 'js/soru-bilgi.js', 'data/sorular.json', 'js/listen.js', 'js/kart-data.js', 'js/kart.js', 'js/oyun.js', 'js/puan.js', 'js/hedef.js', 'data/turkiye.json', 'js/plan.js', 'js/koc.js', 'js/kamp.js', 'js/kayit.js', 'js/kitap.js', 'js/deneme.js', 'js/anlat.js', 'js/anlat-bilgi.js', 'js/agac-veri.js', 'js/agac.js', 'js/anahtar.js', 'js/barkod.js', 'js/analiz.js', 'js/ana.js', 'js/evrim.js', 'js/ortam.js', 'js/ortam-uret.js', 'js/odam.js', 'js/aktar.js', 'js/sdeneme.js', 'js/sdeneme-hoca.js', 'js/qr.js', 'js/oda-ciz.js', 'js/sosyal.js', 'js/sinif.js', 'js/sinav.js', 'js/tahta.js', 'js/ses.js', 'js/gezen.js', 'js/lab.js', 'js/deney.js', 'js/lab-tahmin.js', 'js/kur.js', 'js/sims-devre.js', 'js/sims-optik.js', 'js/sims-alan.js', 'js/sims-cekim.js', 'js/sims-fonk.js', 'js/sims-3b-vucut.js', 'js/sims-fizik.js', 'js/sims-kimya.js', 'js/sims-mat.js', 'js/lab3d.js', 'js/sims-3b-canli.js', 'js/sims-3b-kimya.js', 'js/sims-3b-uzay.js', 'js/sims-ek-fizik.js', 'js/sims-ek-fen.js', 'js/sims-ek-mat.js', 'js/main.js', 'data/library.json',
  'vendor/supabase.min.js', 'vendor/fflate.min.js',
  'fonts/fonts.css', 'fonts/nunito-latin-wght-normal.woff2', 'fonts/nunito-latin-ext-wght-normal.woff2', 'fonts/bricolage-grotesque-latin-wght-normal.woff2', 'fonts/bricolage-grotesque-latin-ext-wght-normal.woff2',
  'icons/icon-192.png', 'icons/favicon.png'
];
// PDF kütüphaneleri (indirme 600 KB, okuyucu 1,8 MB) ilk açılışı yavaşlatmasın: ilk PDF'te indirilir, sonra önbellekten gelir.
// CORE'daki dosyaların özeti, aynı sırayla (tools/sw-ozet.js yazar). Yayından sonraki ilk dakikada sunucu bazı dosyaların eskisini verebilir:
// özeti tutmayan dosya biraz sonra yeniden istenir. Uzun süre tutmazsa gelen dosya kabul edilir ki kimse eski sürümde kalmasın.
const OZET = 'd7c3f795 93e4bbad d08feb8d ef370906 a68c58d1 606a67fb 3520779f b765fbfb b7175db0 e803ade0 69163548 41084afc 99eb4e78 0129f974 f5c2b5f3 971dcbb0 d5ff5b5f 049edc69 887b1c7e 857ed8fe 54b0bd47 de38bd63 f35287a4 3dcb5870 b2d5d419 9e9b6db8 d3ff42ef 93d0e9df 292a3b50 9b844440 78f525fc 9321a127 e55cdc25 237b5b63 1ee560a6 68e1042f 1d2b71e6 418bc0ef 5f5fb5f0 7c3b63e9 c1431e24 bfa1bf9d 4fdb9a7a f3c391af e814e77a b8b256a7 118dc2fe 77c26161 1030e62d a5819a00 908d9ae1 a4fc4cb3 c33eac7b a0c01a70 07112d10 baee8ae0 31678297 696d29ad c7fc3104 ccb66a87 62841d31 75bdb6b7 f80fd18e 845bccd4 ac8fb2e2 a0c7db96 59aabc68 0b991335 752d847b 577dbac9 91b4fecc 5f4887a2 25c9b95e 9ca1fecf c65960d4 c155a41d d0b0195f 72adc7b0 9d64f88e e9980974 7a51d79b c6835b63 36a983e1 fb9ca5ef 24c47349 fb36ff2b 0d6078ef cf3921f3 b4fad9de 4ac8b11b 7837fb11 8ce9ec56 ea8f5e37 245ada2e e4cf2978 4ac0c70d 16aade4a 86c3d7a4 11c1ee77 0903934b a867edbc 462ef804 876bd5be 2af86897 90ae2b41 5f31f0bf 01278f55 af3a474c ab8fdb8a'.split(' ');
const base = self.location.href.replace(/sw\.js.*$/, '');
const CORE_URLS = new Set(CORE.map(p => new URL(p, base).href));

const bekle = ms => new Promise(r => setTimeout(r, ms));
async function tutuyor(b, i){
  if (!OZET[i]) return true;
  try { // satır sonu (CRLF) farkı sayılmaz
    const h = await crypto.subtle.digest('SHA-256', new Uint8Array(b).filter(x => x !== 13));
    return Array.from(new Uint8Array(h, 0, 4), x => ('0' + x.toString(16)).slice(-2)).join('') === OZET[i];
  } catch(x){ return true; }
}
async function indir(c, p, i){
  let hata;
  for (let ag = 0, es = 0; ag < 4 && es < 10; await bekle(es ? 3000 + es * 1500 : ag * 1500)){
    try {
      // cache: 'no-cache' sunucuya sorar: dosya değişmediyse yeniden indirmez (304), değiştiyse yenisini alır
      const r = await fetch(new Request(p, { cache: 'no-cache' })), b = r.ok && await r.clone().arrayBuffer();
      if (b && (es > 8 || await tutuyor(b, i))) return await c.put(new URL(p, base).href, r);
      hata = new Error(p + ' ' + r.status); es++; // eski dosya geldi ya da yeni dosya o sunucuda henüz yok
    } catch(x){ hata = x; ag++; } // bağlantı bir an koptuysa bütün güncelleme boşa gitmesin
  }
  throw hata;
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map((p, i) => indir(c, p, i)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(async keys => {
    const eski = keys.filter(k => k !== VERSION && k.startsWith('dersozetim-'));
    await Promise.all(eski.map(k => caches.delete(k))); await self.clients.claim();
    // 3.16 ve öncesi: ekrana dokunulduysa sayfa eski hâliyle açık kalıyordu. O sayfalar bir kez yeni sürümle açılır (odadaki ve maçtaki kişi bölünmez).
    // Açılış beklenmez: sayfa bu çalışanın hazır olmasını bekler. Adrese ?yeni=1 eklenir, yoksa # içeren adres yeniden yüklenmez; uygulama açılınca siler.
    if (eski.some(k => /^dersozetim-([012]|3\.(\d|1[0-6]))\./.test(k))) for (const w of await self.clients.matchAll({ type: 'window' })){
      const u = new URL(w.url); if (!w.navigate || /^#\/(oda\/|satranc\/oyun|yaris\/duello)/.test(u.hash) || (u.hash && !/^#\//.test(u.hash))) continue;
      u.searchParams.set('yeni', '1'); w.navigate(u.href).catch(() => {});
    }
  }));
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
