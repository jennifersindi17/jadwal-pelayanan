importScripts('config.js');
// Naikkan angka versi setiap kali berkas aplikasi berubah.
const VERSI = 'jadwal-v12';
const BERKAS = ['./', 'style.css', 'pwa.css', 'app.js', 'pwa.js', 'config.js', 'manifest.webmanifest', 'fonts/inter.woff2', 'fonts/instrument-serif.woff2', 'icons/hero.jpg', 'icons/icon-192.png', 'icons/badge-96.png'];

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

/* ---------- push ----------
 * Sinyal push datang tanpa isi. Isinya diambil langsung dari server aplikasi memakai sesi pengguna. */
self.addEventListener('push', e => e.waitUntil(tampilkan()));
async function tampilkan() {
  let n = null, jumlah = 0;
  try {
    const t = await (await caches.open('jp-sesi')).match('./__token');
    const r = await fetch(API_URL, { method: 'POST', credentials: 'omit', signal: AbortSignal.timeout(20000), body: JSON.stringify({ token: await t.text(), aksi: 'notif' }) });
    const baru = (await r.json()).data.filter(x => !x.baca);
    n = baru[0]; jumlah = baru.length;
  } catch (err) { /* tetap tampilkan pesan umum: iOS mewajibkan setiap push terlihat */ }
  await self.registration.showNotification(n ? n.judul : 'Jadwal Pelayanan', {
    body: n ? n.isi + (jumlah > 1 ? '\n+' + (jumlah - 1) + ' notifikasi lain' : '') : 'Ada kabar baru tentang jadwal Anda.',
    icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: 'jadwal', renotify: true, lang: 'id'
  });
  if (self.navigator.setAppBadge && jumlah) await self.navigator.setAppBadge(jumlah).catch(() => {});
  (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage('notif-baru'));
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const c = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).find(x => x.url.startsWith(self.registration.scope));
    if (c) { await c.focus(); return c.postMessage('buka-notif'); }
    return self.clients.openWindow('./?hal=notif');
  })());
});
