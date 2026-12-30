// Naikkan angka versi setiap kali berkas aplikasi berubah.
const VERSI = 'jadwal-v4';
const BERKAS = ['./', 'style.css', 'pwa.css', 'app.js', 'pwa.js', 'config.js', 'manifest.webmanifest', 'fonts/urbanist.woff2', 'icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(BERKAS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jadwal-') && x !== VERSI).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
// Berkas aplikasi: jaringan dulu supaya selalu versi terbaru, salinan bila offline.
// Data jadwal (script.google.com) tidak pernah lewat sini.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/privasi.html')) return; // halaman biasa, bukan bagian aplikasi
  const kunci = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(VERSI);
    try {
      // no-cache: tanya dulu ke GitHub, jangan percaya cache browser 10 menit.
      const r = await fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin', signal: AbortSignal.timeout(5000) });
      if (r.ok) c.put(kunci, r.clone());
      return r;
    } catch (err) {
      return (await c.match(kunci, { ignoreSearch: true })) || Response.error();
    }
  })());
});
