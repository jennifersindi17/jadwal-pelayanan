'use strict';
/* Lapisan PWA di atas app.js: panggilan server lewat fetch, login Google dengan
   redirect, salinan jadwal untuk mode offline, dan pemasangan aplikasi. */
const KUNCI = { data: 'jp_data', nonce: 'jp_nonce', cid: 'jp_cid' };
let luring = false, tawaranPasang = null, sinkron = 0;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- server ---------- */
async function mintaServer(aksi, data) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API_URL)) throw new Error('The server address is missing in config.js.');
  const batal = new AbortController(), t = setTimeout(() => batal.abort(), 45000);
  let r;
  try {
    // Body teks biasa = "simple request", jadi tidak perlu preflight yang tidak didukung Apps Script.
    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ token: token, aksi: aksi, data: data || null }), credentials: 'omit', signal: batal.signal });
    r = await res.json();
  } catch (e) {
    const g = new Error(navigator.onLine ? 'The server isn’t responding. Try again shortly.' : 'You’re offline. Connect to the internet and try again.');
    g.kode = 'JARINGAN';
    throw g;
  } finally { clearTimeout(t); }
  if (r && r.ok) return r.data;
  const e = new Error((r && r.pesan) || 'No response from the server.');
  e.kode = r && r.kode;
  throw e;
}
panggil = async function (aksi, data) {
  try { return await mintaServer(aksi, data); }
  catch (e) {
    if (e.kode === 'LOGIN') { bersih(); tutupLembar(); layarMasuk(e.message); }
    throw e;
  }
};
/* Service worker perlu token untuk mengambil isi notifikasi saat aplikasi tertutup. */
const simpanAsli = simpan;
simpan = function (t) {
  simpanAsli(t);
  if (!('caches' in window)) return;
  caches.open('jp-sesi').then(c => t ? c.put('./__token', new Response(t)) : c.delete('./__token')).catch(() => {});
};
function bersih() {
  simpan(''); lokal.tulis(KUNCI.data, ''); sinkron = 0; luring = false;
  D = null; users = null; M = null; T = null; W = null; C = null; Q = null;
}

/* ---------- login: pindah ke Google lalu kembali membawa ID token ---------- */
async function mulaiLogin(el, ganti) { // ganti: verifikasi email baru untuk user yang sedang masuk
  el.disabled = true; el.lastChild.textContent = 'Opening Google…';
  try {
    const cid = (await mintaServer('info')).clientId;
    if (!cid) throw new Error('Google sign-in is not set up yet. Contact an Admin.');
    const nonce = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(KUNCI.nonce, nonce); lokal.tulis('jp_ganti', ganti ? nonce : '');
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: cid, redirect_uri: location.origin + location.pathname.replace(/index\.html$/, ''),
      response_type: 'id_token', scope: 'openid email', nonce: nonce, state: nonce, prompt: 'select_account'
    }));
  } catch (e) { if (!ganti) return layarMasuk(e.message); el.disabled = false; el.lastChild.textContent = 'Choose New Google Account'; galatForm(e.message); }
}
async function selesaiLogin(h) {
  const nonce = lokal.baca(KUNCI.nonce, '');
  lokal.tulis(KUNCI.nonce, '');
  history.replaceState(null, '', location.pathname); // jangan biarkan token di alamat
  const ganti = !!nonce && lokal.baca('jp_ganti', '') === nonce && !!token;
  lokal.tulis('jp_ganti', '');
  if (ganti) return selesaiGanti(h, nonce);
  if (h.get('error')) return layarMasuk(h.get('error') === 'access_denied' ? 'Google sign-in was cancelled.' : 'Google sign-in failed. Please try again.');
  if (!nonce || h.get('state') !== nonce) return layarMasuk('The sign-in session didn’t match. Please sign in again.');
  $('#akar').innerHTML = '<div class="muat"><div class="putar"></div>Checking account…</div>';
  try {
    simpan((await mintaServer('loginGoogle', { idToken: h.get('id_token'), nonce: nonce })).token);
    muat();
  } catch (e) { bersih(); layarMasuk(e.message); }
}
/** Kembali dari Google dengan akun baru: tukar email, sesi lama tetap dipakai bila gagal. */
async function selesaiGanti(h, nonce) {
  S.hal = 'orang';
  let pesan = '', hasil = null;
  if (h.get('error') || h.get('state') !== nonce) pesan = 'Email was not changed.';
  else {
    $('#akar').innerHTML = '<div class="muat"><div class="putar"></div>Changing email…</div>';
    try { hasil = await panggil('profilEmail', { idToken: h.get('id_token'), nonce: nonce }); simpan(hasil.token); lokal.tulis(KUNCI.data, ''); }
    catch (e) { if (e.kode === 'LOGIN') return; pesan = e.message; }
  }
  await muat();
  if (D) kabar(hasil ? 'Email changed. From now on, sign in with ' + hasil.email + '.' : pesan);
}
lProfilEmail = function () {
  lembar(judulL('Change Email', 'Current: ' + esc(D.user.email)) + '<div id="galat"></div><p>You’ll be asked to sign in to the new Google account, to confirm it’s yours.</p>' +
    '<p class="mute ketT" style="margin:8px 0 12px">After that, the old email can’t be used to sign in. Your schedule, role, and team stay the same.</p><button class="tbl utama" data-a="gantiGoogle">' + ik('orang') + 'Choose New Google Account</button>');
};
AKSI.gantiGoogle = (x, el) => mulaiLogin(el, true);
const masukAsli = layarMasuk;
layarMasuk = function (pesan) {
  BOOT.authUrl = '#'; masukAsli(pesan);
  const a = $('.masuk a.tbl');
  const b = document.createElement('button');
  b.className = a.className; b.dataset.a = 'loginGoogle'; b.innerHTML = a.innerHTML; a.replaceWith(b);
  const k = document.createElement('a');
  k.href = 'privasi.html'; k.textContent = 'Privacy policy'; k.className = 'mute'; k.style.cssText = 'text-align:center;padding:10px;font-size:14px';
  $('.masuk').append(k);
};
AKSI.loginGoogle = (x, el) => mulaiLogin(el);
AKSI.keluar = () => { lepasPush(); bersih(); lokal.tulis('jp_saring', ''); S = S0(); layarMasuk(); };

/* ---------- salinan offline: tampilkan dulu, segarkan di belakang layar ---------- */
function simpanSalinan() {
  const aman = { user: { ...D.user, hp: undefined, ultah: undefined }, // data pribadi tidak disimpan di perangkat
    kolom: D.kolom, wajib: D.wajib, peran: D.peran, push: D.push, sibuk: D.sibuk, status: D.status0, cuti: D.cuti,
    member: D.member.map(m => ({ n: m.n, t: m.t, p: m.p, g: m.g })), // nomor HP tidak disimpan di perangkat
    jadwal: D.jadwal.map(j => ({ b: j.b, h: j.h, d: j.d, mentah: j.mentah, v: j.v })) };
  sinkron = Date.now();
  lokal.tulis(KUNCI.data, JSON.stringify({ w: sinkron, d: aman }));
}
function pakaiSalinan() {
  try {
    const c = JSON.parse(lokal.baca(KUNCI.data, 'null'));
    if (!c) return false;
    D = c.d; sinkron = c.w; olah(); if (!S.hari) pilihHariAwal();
    return true;
  } catch (e) { lokal.tulis(KUNCI.data, ''); D = null; return false; }
}
muat = async function (diam) {
  if (!D && pakaiSalinan()) gambar();
  if (!D) $('#akar').innerHTML = '<div class="muat"><div class="putar"></div>Loading schedule…</div>';
  try {
    const baru = await panggil('muat');
    D = baru; dimuat = Date.now(); luring = false; olah(); simpanSalinan();
    if (!S.hari) pilihHariAwal();
    gambar();
    sinkronPush();
    if (admin()) panggil('daftarUser').then(u => { users = u; if (S.hal === 'orang' || S.hal === 'akses') gambar(); }).catch(() => {});
    return true;
  } catch (e) {
    if (e.kode === 'LOGIN') return false;
    if (D) { luring = true; gambar(); if (diam) kabar(e.message); return false; }
    $('#akar').innerHTML = '<div class="masuk"><h1>Couldn’t load</h1><p>' + esc(e.message) + '</p><button class="tbl utama" data-a="muatUlang">Try Again</button></div>';
    return false;
  }
};
AKSI.segar = () => { kabar('Refreshing…'); muat(true).then(ok => ok && kabar('Everything is up to date.')); };
const pasangAsli = pasang;
pasang = function (j) { pasangAsli(j); simpanSalinan(); };

const gambarAsli = gambar;
gambar = function () {
  gambarAsli();
  pasangLonceng();
  if (!D || !luring) return;
  const d = new Date(sinkron), p = document.createElement('div');
  p.className = 'luring'; p.setAttribute('role', 'status');
  p.textContent = 'Not connected. Data as of ' + d.getDate() + ' ' + BLN[d.getMonth()] + ', ' + ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2);
  $('.app').prepend(p);
};
addEventListener('online', () => { if (D && token) muat(); });
addEventListener('offline', () => { if (D) { luring = true; gambar(); } });

/* ---------- pemasangan ---------- */
const orangAsli = hOrang;
hOrang = function () {
  const p = kartuPush(), h = orangAsli().replace('<button class="tbl" data-a="keluar">', () => p + '<button class="tbl" data-a="keluar">');
  if (standalone() || (!tawaranPasang && !iOS)) return h;
  return h.replace('<button class="tbl" data-a="keluar">', () => '<button class="tbl utama" data-a="pasangApp" style="margin-bottom:8px">' + ik('tambah') + 'Install App</button><button class="tbl" data-a="keluar">');
};
AKSI.pasangApp = async () => {
  if (tawaranPasang) { const t = tawaranPasang; tawaranPasang = null; await t.prompt(); return gambar(); }
  lembar(judulL('Install on iPhone') + '<p style="margin-bottom:8px">1. Open this page in <b>Safari</b>.</p><p style="margin-bottom:8px">2. Tap the <b>Share</b> button (a square with an up arrow).</p><p>3. Choose <b>Add to Home Screen</b>, then <b>Add</b>.</p>');
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaranPasang = e; if (D && S.hal === 'orang') gambar(); });
addEventListener('appinstalled', () => { tawaranPasang = null; if (D) gambar(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- tombol kembali HP menutup lembar, bukan menutup aplikasi ---------- */
/* Membuka lembar menambah satu langkah riwayat, dipakai ulang selama belum ditekan "kembali".
   Menutup lembar lewat tombol tidak memanggil history.back(), supaya tidak pernah mundur terlalu jauh. */
let adaRiwayat = false;
const lembarAsli = lembar;
lembar = function (h, f) { lembarAsli(h, f); if (!adaRiwayat) { adaRiwayat = true; history.pushState({ lembar: 1 }, ''); } };
addEventListener('popstate', () => {
  if (!adaRiwayat) return;
  adaRiwayat = false;
  if ($('.lembar')) return tutupLembar();
  if (D && S.hal !== 'rumah') return pindah('rumah');
  history.back(); // sudah di Beranda: keluar seperti biasa
});

/* ---------- notifikasi ---------- */
const bisaPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
let statusPush = ''; // '', 'pasang', 'tidak', 'ditolak', 'mati', 'aktif'
const langganan = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();

async function cekPush() {
  const lama = statusPush;
  if (!bisaPush()) statusPush = iOS && !standalone() ? 'pasang' : 'tidak';
  else if (Notification.permission === 'denied') statusPush = 'ditolak';
  else {
    const s = await langganan().catch(() => null);
    statusPush = s && Notification.permission === 'granted' ? 'aktif' : 'mati';
  }
  if (statusPush !== lama && D && (S.hal === 'orang' || S.hal === 'saya') && !$('.lembar')) gambar();
}
const namaHp = () => (iOS ? 'iPhone/iPad' : /Android/.test(navigator.userAgent) ? 'Android' : 'Computer') + (standalone() ? ' (app)' : ' (browser)');
const keBytes = s => Uint8Array.from(atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

async function daftarkanPush() {
  const pm = (await navigator.serviceWorker.ready).pushManager;
  let s = await pm.getSubscription();
  if (s && s.options.applicationServerKey) { // kunci server berganti: langganan lama tidak berlaku
    const k = new Uint8Array(s.options.applicationServerKey), b = keBytes(D.push);
    if (k.length !== b.length || k.some((x, i) => x !== b[i])) { await s.unsubscribe(); s = null; }
  }
  s = s || await pm.subscribe({ userVisibleOnly: true, applicationServerKey: keBytes(D.push) });
  await panggil('pushDaftar', { endpoint: s.endpoint, perangkat: namaHp() });
  lokal.tulis('jp_push', D.user.email + '|' + s.endpoint);
}
/** Akun berganti atau pendaftaran sebelumnya gagal: daftarkan ulang diam-diam. */
async function sinkronPush() {
  await cekPush();
  if (statusPush !== 'aktif' || !D || !D.push) return;
  const s = await langganan();
  if (s && lokal.baca('jp_push', '') !== D.user.email + '|' + s.endpoint) daftarkanPush().catch(() => {});
}
function lepasPush() {
  if (!bisaPush() || !lokal.baca('jp_push', '')) return;
  const e = lokal.baca('jp_push', '').split('|')[1];
  lokal.tulis('jp_push', '');
  mintaServer('pushHapus', { endpoint: e }).catch(() => {}); // token masih dipakai sebelum dihapus
  langganan().then(s => s && s.unsubscribe()).then(() => { statusPush = 'mati'; }).catch(() => {});
}
function kartuPush() {
  if (!D.push || !statusPush || statusPush === 'tidak') return '';
  const isi = {
    pasang: '<small>On iPhone, install the app to your Home Screen first, then open it from there.</small>',
    ditolak: '<small>Notifications are blocked. Allow them for this app in your phone or browser settings.</small>',
    mati: '<small>New schedules, changes, and reminders 3 days and 1 day before.</small><button class="tbl utama" data-a="pushNyala" style="margin-top:8px">' + ik('lonceng') + 'Turn On Notifications</button>',
    aktif: '<small>On for this device.</small><div class="aksi" style="margin-bottom:0"><button class="tbl" data-a="pushTes">Send Test</button><button class="tbl" data-a="pushMati">Turn Off</button></div>'
  }[statusPush];
  return '<section class="panel"><div class="barisan"><span class="bulat kecil' + (statusPush === 'aktif' ? ' aksen' : '') + '">' + ik('lonceng') + '</span><h2>Notifications</h2></div>' + isi + '</section>';
}
const tekan = async (el, kerja) => { el.disabled = true; try { await kerja(); } catch (e) { if (e.kode !== 'LOGIN') kabar(e.message || 'That didn’t work. Try again.'); } if (el.isConnected) el.disabled = false; };
AKSI.pushNyala = (x, el) => tekan(el, async () => {
  const izin = await Notification.requestPermission(); // harus dari ketukan pengguna
  if (izin === 'granted') {
    try { await daftarkanPush(); } catch (e) { if (e.kode) throw e; throw new Error('This device couldn’t register for notifications. Try again or use Chrome.'); }
    kabar('Notifications are on.');
  }
  await cekPush();
});
AKSI.pushTes = (x, el) => tekan(el, async () => { await panggil('pushTes', { endpoint: (await langganan()).endpoint }); kabar('Test sent. Wait a few seconds.'); });
AKSI.pushMati = (x, el) => tekan(el, async () => {
  const s = await langganan();
  if (s) { await panggil('pushHapus', { endpoint: s.endpoint }); await s.unsubscribe(); }
  lokal.tulis('jp_push', ''); kabar('Notifications are off for this device.'); await cekPush();
});

function pasangLonceng() {
  if (!D || (S.hal !== 'rumah' && S.hal !== 'saya')) return;
  const b = document.createElement('button'), n = D.notifBaru || 0;
  b.className = 'bulat lonceng'; b.dataset.a = 'notif';
  b.setAttribute('aria-label', n ? n + ' new notifications' : 'Notifications');
  b.innerHTML = ik('lonceng') + (n ? '<i>' + (n > 9 ? '9+' : n) + '</i>' : '');
  $('.top .alat').prepend(b);
  if (S.hal === 'saya' && statusPush === 'mati' && D.push) $('.top').insertAdjacentHTML('afterend', '<button class="banner" data-a="pushNyala"><span class="ic">' + ik('lonceng') + '</span><b>Turn on schedule notifications</b>' + ik('kananK') + '</button>');
  if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
}
const fWaktu = w => { const d = w.slice(0, 10); return (d === hariIni() ? 'Today' : d === geser(hariIni(), -1) ? 'Yesterday' : fTgl(d)) + ', ' + w.slice(11, 16).replace(':', '.'); };
AKSI.notif = async () => {
  lembar(judulL('Notifications') + '<div id="nIsi"><div class="hampa">Loading…</div></div>');
  try {
    const a = await panggil('notif', { tandai: true });
    if (!$('#nIsi')) return;
    $('#nIsi').innerHTML = a.length ? '<div class="daftar">' + a.map(n => '<div class="item notifI' + (n.baca ? '' : ' baru') + '"><span class="isi"><small>' + esc(fWaktu(n.waktu)) + '</small><h3>' + esc(n.judul) + '</h3><p>' + esc(n.isi) + '</p></span></div>').join('') + '</div>'
      : '<div class="hampa">No notifications yet. New schedules and reminders will appear here.</div>';
    D.notifBaru = 0; gambar();
  } catch (e) { if ($('#nIsi')) $('#nIsi').innerHTML = '<div class="salah">' + esc(e.message) + '</div>'; }
};
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => {
  if (!D) return;
  if (e.data === 'notif-baru') muat(true);
  if (e.data === 'buka-notif') AKSI.notif();
});

/* ---------- mulai ---------- */
{
  const h = new URLSearchParams(location.hash.slice(1)), hal = new URLSearchParams(location.search).get('hal');
  if (['jadwal', 'saya', 'tim'].includes(hal)) S.hal = hal;
  if (hal === 'notif') { S.hal = 'saya'; history.replaceState(null, '', location.pathname); }
  if (h.has('id_token') || h.has('error')) selesaiLogin(h);
  else if (token) { simpan(token); muat().then(() => { if (hal === 'notif' && D) AKSI.notif(); }); }
  else layarMasuk();
}
