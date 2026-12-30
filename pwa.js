'use strict';
/* Lapisan PWA di atas app.js: panggilan server lewat fetch, login Google dengan
   redirect, salinan jadwal untuk mode offline, dan pemasangan aplikasi. */
const KUNCI = { data: 'jp_data', nonce: 'jp_nonce', cid: 'jp_cid' };
let luring = false, tawaranPasang = null, sinkron = 0;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- server ---------- */
async function mintaServer(aksi, data) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(API_URL)) throw new Error('Alamat server belum diisi di config.js.');
  const batal = new AbortController(), t = setTimeout(() => batal.abort(), 45000);
  let r;
  try {
    // Body teks biasa = "simple request", jadi tidak perlu preflight yang tidak didukung Apps Script.
    const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ token: token, aksi: aksi, data: data || null }), credentials: 'omit', signal: batal.signal });
    r = await res.json();
  } catch (e) {
    const g = new Error(navigator.onLine ? 'Server tidak merespons. Coba lagi sebentar.' : 'Anda sedang offline. Sambungkan internet lalu coba lagi.');
    g.kode = 'JARINGAN';
    throw g;
  } finally { clearTimeout(t); }
  if (r && r.ok) return r.data;
  const e = new Error((r && r.pesan) || 'Tidak ada jawaban dari server.');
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
function bersih() {
  simpan(''); lokal.tulis(KUNCI.data, ''); sinkron = 0; luring = false;
  D = null; users = null; M = null; T = null;
}

/* ---------- login: pindah ke Google lalu kembali membawa ID token ---------- */
async function mulaiLogin(el) {
  el.disabled = true; el.lastChild.textContent = 'Membuka Google…';
  try {
    const cid = (await mintaServer('info')).clientId;
    if (!cid) throw new Error('Login Google belum dikonfigurasi. Hubungi Admin.');
    const nonce = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(KUNCI.nonce, nonce);
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: cid, redirect_uri: location.origin + location.pathname.replace(/index\.html$/, ''),
      response_type: 'id_token', scope: 'openid email', nonce: nonce, state: nonce, prompt: 'select_account'
    }));
  } catch (e) { layarMasuk(e.message); }
}
async function selesaiLogin(h) {
  const nonce = lokal.baca(KUNCI.nonce, '');
  lokal.tulis(KUNCI.nonce, '');
  history.replaceState(null, '', location.pathname); // jangan biarkan token di alamat
  if (h.get('error')) return layarMasuk(h.get('error') === 'access_denied' ? 'Login Google dibatalkan.' : 'Login Google gagal. Silakan coba lagi.');
  if (!nonce || h.get('state') !== nonce) return layarMasuk('Sesi login tidak cocok. Silakan masuk lagi.');
  $('#akar').innerHTML = '<div class="muat"><div class="putar"></div>Memeriksa akun…</div>';
  try {
    simpan((await mintaServer('loginGoogle', { idToken: h.get('id_token'), nonce: nonce })).token);
    muat();
  } catch (e) { bersih(); layarMasuk(e.message); }
}
const masukAsli = layarMasuk;
layarMasuk = function (pesan) {
  BOOT.authUrl = '#'; masukAsli(pesan);
  const a = $('.masuk a.tbl');
  const b = document.createElement('button');
  b.className = a.className; b.dataset.a = 'loginGoogle'; b.innerHTML = a.innerHTML; a.replaceWith(b);
  const k = document.createElement('a');
  k.href = 'privasi.html'; k.textContent = 'Kebijakan privasi'; k.className = 'mute'; k.style.cssText = 'text-align:center;padding:10px;font-size:14px';
  $('.masuk').append(k);
};
AKSI.loginGoogle = (x, el) => mulaiLogin(el);
AKSI.keluar = () => { bersih(); S = { hal: 'rumah', rentang: 'minggu', waktu: 'depan', gl: '', bulan: '', hari: '' }; layarMasuk(); };

/* ---------- salinan offline: tampilkan dulu, segarkan di belakang layar ---------- */
function simpanSalinan() {
  const aman = { user: D.user, kolom: D.kolom, wajib: D.wajib, peran: D.peran,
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
  if (!D) $('#akar').innerHTML = '<div class="muat"><div class="putar"></div>Memuat jadwal…</div>';
  try {
    const baru = await panggil('muat');
    D = baru; dimuat = Date.now(); luring = false; olah(); simpanSalinan();
    if (!S.hari) pilihHariAwal();
    gambar();
    if (admin()) panggil('daftarUser').then(u => { users = u; if (S.hal === 'orang') gambar(); }).catch(() => {});
    return true;
  } catch (e) {
    if (e.kode === 'LOGIN') return false;
    if (D) { luring = true; gambar(); if (diam) kabar(e.message); return false; }
    $('#akar').innerHTML = '<div class="masuk"><h1>Belum bisa memuat</h1><p>' + esc(e.message) + '</p><button class="tbl utama" data-a="muatUlang">Coba lagi</button></div>';
    return false;
  }
};
AKSI.segar = () => { kabar('Memuat ulang…'); muat(true).then(ok => ok && kabar('Data sudah terbaru.')); };
const pasangAsli = pasang;
pasang = function (j) { pasangAsli(j); simpanSalinan(); };

const gambarAsli = gambar;
gambar = function () {
  gambarAsli();
  if (!D || !luring) return;
  const d = new Date(sinkron), p = document.createElement('div');
  p.className = 'luring'; p.setAttribute('role', 'status');
  p.textContent = 'Tidak terhubung. Data per ' + d.getDate() + ' ' + BLN[d.getMonth()] + ', ' + ('0' + d.getHours()).slice(-2) + '.' + ('0' + d.getMinutes()).slice(-2);
  $('.app').prepend(p);
};
addEventListener('online', () => { if (D && token) muat(); });
addEventListener('offline', () => { if (D) { luring = true; gambar(); } });

/* ---------- pemasangan ---------- */
const orangAsli = hOrang;
hOrang = function () {
  if (standalone() || (!tawaranPasang && !iOS)) return orangAsli();
  return orangAsli().replace('<button class="tbl" data-a="keluar">', () => '<button class="tbl utama" data-a="pasangApp" style="margin-bottom:8px">' + ik('tambah') + 'Pasang di HP ini</button><button class="tbl" data-a="keluar">');
};
AKSI.pasangApp = async () => {
  if (tawaranPasang) { const t = tawaranPasang; tawaranPasang = null; await t.prompt(); return gambar(); }
  lembar(judulL('Pasang di iPhone') + '<p style="margin-bottom:8px">1. Buka halaman ini di <b>Safari</b>.</p><p style="margin-bottom:8px">2. Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).</p><p>3. Pilih <b>Tambah ke Layar Utama</b>, lalu <b>Tambah</b>.</p>');
};
addEventListener('beforeinstallprompt', e => { e.preventDefault(); tawaranPasang = e; if (D && S.hal === 'orang') gambar(); });
addEventListener('appinstalled', () => { tawaranPasang = null; if (D) gambar(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

/* ---------- mulai ---------- */
{
  const h = new URLSearchParams(location.hash.slice(1)), hal = new URLSearchParams(location.search).get('hal');
  if (['jadwal', 'saya', 'tim'].includes(hal)) S.hal = hal;
  if (h.has('id_token') || h.has('error')) selesaiLogin(h);
  else if (token) muat();
  else layarMasuk();
}
