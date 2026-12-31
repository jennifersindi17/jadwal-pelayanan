'use strict';
// Tampilan dan logika bersama. Khusus PWA ada di pwa.js.
const BOOT = { token: '', pesan: '', authUrl: '', emailSesi: '' };
/* ---------- util ---------- */
const $ = (s, el) => (el || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kecil = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
// Tanggal di layar memakai bahasa Inggris. Pesan WhatsApp memakai HARI_WA dan BULAN_WA.
const HARI = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const HARIP = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const BLN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const BULAN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const HARI_WA = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_WA = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const iso = d => d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
const tgl = s => { const p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); };
const geser = (s, n) => { const d = tgl(s); d.setDate(d.getDate() + n); return iso(d); };
const fTgl = (s, thn) => { const d = tgl(s); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + (thn ? ' ' + d.getFullYear() : ''); };
const inisial = n => (String(n).replace(/[^\p{L}\s]/gu, ' ').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('') || '?').toUpperCase();
const byk = (n, satu, jamak) => n + ' ' + (n === 1 ? satu : jamak || satu + 's');
const nTim = t => kecil(t) === 'semua tim' ? 'All teams' : t; // di sheet tetap "Semua tim"
const pendekTim = t => nTim(t).replace(/^Tim\s+/i, '');
const pendekGL = g => g.replace(/^GMS\s+/i, '');

const P = {
  rumah:'<path d="M4 10.5 12 4l8 6.5-1.6 8.2a1.6 1.6 0 0 1-1.6 1.3H7.2a1.6 1.6 0 0 1-1.6-1.3z"/><path d="M9.5 15.5a4 4 0 0 0 5 0"/>',
  kal:'<rect x="4" y="5" width="16" height="15" rx="4"/><path d="M4 10h16M8.5 3v4M15.5 3v4M9 15l2 2 4-4"/>',
  tim:'<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19c.6-3.3 3-5 6-5s5.400 1.700 6 5M15.500 5.300a3.500 3.500 0 0 1 0 6.400M17.500 14.500c2 .700 3.200 2.200 3.500 4.500"/>',
  orang:'<circle cx="12" cy="8" r="4"/><path d="M5.500 20c.600-4 3-6 6.500-6s5.900 2 6.500 6"/>',
  cari:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/>',
  saya:'<path d="M12 4.200l2.300 4.700 5.200.700-3.800 3.600.900 5.200-4.600-2.500-4.600 2.500.900-5.200L4.500 9.600l5.200-.700z"/>',
  tukar:'<path d="M4 8.500h15M15 4.500l4 4-4 4M20 15.500H5M9 11.500l-4 4 4 4"/>',
  salin:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h1"/>',
  lonceng:'<path d="M6.500 16V11a5.500 5.500 0 0 1 11 0v5l1.500 2H5zM10 20.500a2.200 2.200 0 0 0 4 0"/>',
  pesan:'<path d="M20 11.500a8 8 0 0 1-11.700 7.100L4 20l1.400-4.200A8 8 0 1 1 20 11.500z"/>',
  centang:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  bendera:'<path d="M5 21V4.500c4-2 7 2 14 0V14c-7 2-10-2-14 0"/>',
  kanan:'<path d="M4 12h16M14 6l6 6-6 6"/>', serong:'<path d="M7 17 17 7M9 7h8v8"/>',
  kiriK:'<path d="m14.500 6-6 6 6 6"/>', kananK:'<path d="m9.500 6 6 6-6 6"/>',
  tambah:'<path d="M12 5v14M5 12h14"/>', tutup:'<path d="M6 6l12 12M18 6 6 18"/>',
  pena:'<path d="m5 19 1-4L16.500 4.500a2 2 0 0 1 3 3L9 18z"/><path d="m14.500 6.500 3 3"/>',
  panggung:'<rect x="4" y="4.500" width="16" height="11" rx="3"/><path d="M12 15.500V20M8 20h8"/>',
  grafik:'<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M8.500 15v-3M12 15V9M15.500 15v-4.500"/>',
  segar:'<path d="M19 12a7 7 0 1 1-2.200-5.100L19 9M19 4.500V9h-4.500"/>',
  keluar:'<path d="M10 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h3M15 8l4 4-4 4M19 12H9"/>',
  kue:'<path d="M5 20v-6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6M3.500 20h17M5 15.500c1.200 1.300 2.300 1.300 3.500 0s2.300-1.300 3.500 0 2.300 1.300 3.500 0 2.300-1.300 3.500 0M12 11V8M12 5.500v-.500"/>',
  cuti:'<rect x="4" y="5" width="16" height="15" rx="4"/><path d="M4 10h16M8.500 3v4M15.500 3v4M9 15h6"/>',
  kunci:'<path d="M12 3.500 5 6v5.500c0 4.300 2.900 7.500 7 9 4.100-1.500 7-4.700 7-9V6z"/><circle cx="12" cy="10.500" r="2"/><path d="M8.800 16c.500-1.700 1.700-2.500 3.200-2.500s2.700.800 3.200 2.500"/>',
  matahari:'<circle cx="12" cy="12" r="4"/><path d="M12 3v1.500M12 19.500V21M3 12h1.500M19.500 12H21M5.600 5.600l1.100 1.100M17.300 17.300l1.100 1.100M18.400 5.600l-1.100 1.100M6.700 17.300l-1.100 1.100"/>',
  bulan:'<path d="M19.500 14.200A8 8 0 0 1 9.800 4.500a8 8 0 1 0 9.700 9.700z"/>',
  setuju:'<rect x="4" y="4" width="16" height="16" rx="5"/><path d="m8.500 12.300 2.500 2.500 4.800-5"/>',
  buku:'<path d="M5 5.500A2.500 2.500 0 0 1 7.500 3H19v14.500H7.500A2.500 2.500 0 0 0 5 20z"/><path d="M5 20a1.500 1.500 0 0 0 1.500 1H19v-3.500M9 7.500h6M9 11h4"/>',
  berkas:'<path d="M7 3h7l5 5v10a3 3 0 0 1-3 3H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5M9 13h6M9 16.500h4"/>',
  unduh:'<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>',
  awas:'<path d="M12 4 3.500 19h17z"/><path d="M12 10v4M12 16.500v.100"/>'
};
const ik = n => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>';

/* ---------- penyimpanan token & panggilan server ---------- */
let token = '';
let simpan = t => { token = t; try { t ? localStorage.setItem('jp_token', t) : localStorage.removeItem('jp_token'); } catch (e) {} };
try { token = localStorage.getItem('jp_token') || ''; } catch (e) {}

function panggil(aksi, data) {
  return new Promise((ya, tidak) => {
    google.script.run
      .withSuccessHandler(r => {
        if (r && r.ok) return ya(r.data);
        const e = new Error(r ? r.pesan : 'No response from the server.');
        e.kode = r && r.kode;
        if (e.kode === 'LOGIN') { simpan(''); D = null; tutupLembar(); layarMasuk(e.message); }
        tidak(e);
      })
      .withFailureHandler(() => tidak(new Error('Connection lost. Check your internet and try again.')))
      .api(token, aksi, data || null);
  });
}

/* ---------- data ---------- */
let D = null;       // {user, kolom, wajib, member, jadwal}
let R = [];         // jadwal dengan tanggal valid, terurut
let rusak = [];     // jadwal tanpa tanggal valid
let users = null;
let dimuat = 0;
const S0 = () => ({ hal: 'rumah', lihat: 'daftar', waktu: 'depan', gl: '', tim: '', st: '', batas: 30, bulan: '', hari: '', akun: 'ada', peran: '', timP: '', put: 'perlu', timC: '', sop: 'sop' });
let S = S0();
const hariIni = () => iso(new Date());
const kol = n => D.kolom.indexOf(n) - 1;   // indeks ke dalam j.v
const admin = () => D.user.peran === 'Admin';
const timSaya = t => D.user.tim.some(x => kecil(x) === kecil(t));
const SEMUA = 'Semua tim';
const pic = () => D.user.peran === 'PIC CPro'; // setara SD, ditambah memutuskan cuti
const sd = () => D.user.peran === 'Service Director' || pic();
const member = () => D.user.peran === 'Member'; // hanya menerima jadwal gereja lokal dan jadwalnya sendiri
const luar = d => (D.sibuk && D.sibuk[d]) || { n: [], t: [] }; // Member: rekan dan tim yang bertugas di gereja lain
const semuaTim = () => admin() || (sd() && timSaya(SEMUA)); // boleh mengubah semua tim
const timku = () => D.user.tim.filter(t => kecil(t) !== kecil(SEMUA));
const bolehUbah = j => semuaTim() || ((sd() || sc()) && timSaya(j.tim)); // Member hanya melihat
const bolehTukar = j => admin() || sd() || bolehUbah(j); // SD melihat semua tim
const sc = () => D.user.peran === 'Service Coordinator'; // hanya mengubah nama pelayan, bukan tanggal/ibadah/tim/SD
const bolehTambah = () => semuaTim() || (sd() && timku().length > 0);

function olah() {
  if (D.status && !(D.status instanceof Map)) D.status0 = D.status;
  const iw = D.wajib.map(kol), iKru = D.kolom.slice(6).map(kol);
  D.namaSD = [...new Set(D.member.filter(m => m.p === 'Service Director').map(m => kecil(m.n)))];
  D.jadwal.forEach(j => {
    j.gl = j.v[0]; j.ibadah = j.v[1]; j.tim = j.v[2];
    const isi = iw.filter(i => j.v[i]).length;
    j.isi = isi;
    j.st = isi === iw.length ? 'lengkap' : iKru.some(i => j.v[i]) ? 'sebagian' : 'kosong';
  });
  const aku = kecil(D.user.nama);
  D.tampil = new Map(D.member.map(m => [kecil(m.n), m.n]));
  D.hp = new Map();
  D.member.forEach(m => { const k = kecil(m.n); if (m.h) D.hp.set(k, D.hp.has(k) && D.hp.get(k) !== m.h ? '' : m.h); }); // nama kembar dengan nomor berbeda: jangan menebak
  Object.entries(D.hpUser || {}).forEach(([k, h]) => { if (!D.hp.get(k)) D.hp.set(k, h); }); // user di luar database
  D.timDB = new Map(D.member.filter(m => m.t && m.p !== 'Service Director').map(m => [kecil(m.n), m.t]));
  D.jadwal.forEach(j => {
    j.org = D.kolom.slice(4).flatMap((k, i) => String(j.v[i + 3]).split(/[()+\/&]/).map(x => x.trim()).filter(Boolean).map(x => {
      const n = baku(kecil(x), k);
      if (!D.tampil.has(n)) D.tampil.set(n, x);
      return { k: k, n: n };
    }));
    j.saya = aku ? posisiDi(j, aku) : [];
  });
  hitungStatus();
  R = D.jadwal.filter(j => j.d).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.gl.localeCompare(b.gl) || a.ibadah.localeCompare(b.ibadah));
  rusak = D.jadwal.filter(j => !j.d);
}
/** Nama baku (huruf kecil). Khusus kolom SD, singkatan ("Kenji", "Felicia A") dijadikan
 *  nama lengkap bila hanya cocok dengan satu SD di database. */
function baku(n, k) {
  if (k !== 'SD' || D.namaSD.includes(n)) return n;
  const a = n.split(' '), c = D.namaSD.filter(s => { const b = s.split(' '); return a.length <= b.length && a.every((w, x) => b[x].startsWith(w)); });
  return c.length === 1 ? c[0] : n;
}
const posisiDi = (j, n) => [...new Set(j.org.filter(o => o.n === n).map(o => o.k))];
const STATUS = { lengkap: 'Complete', sebagian: 'Partial', kosong: 'Empty' };
const hitung = a => { const h = { lengkap: 0, sebagian: 0, kosong: 0 }; a.forEach(j => h[j.st]++); return h; };
const stKelompok = a => { const h = hitung(a); return h.lengkap === a.length ? 'lengkap' : h.kosong === a.length ? 'kosong' : 'sebagian'; };
const kelompok = (a, f) => { const m = new Map(); a.forEach(j => { const k = f(j); m.has(k) ? m.get(k).push(j) : m.set(k, [j]); }); return m; };
const unik = a => { // gabungkan beda huruf besar/kecil, pakai ejaan yang paling sering
  const m = new Map();
  a.forEach(x => { x = String(x).trim(); if (!x) return; const k = kecil(x); if (!m.has(k)) m.set(k, new Map()); const n = m.get(k); n.set(x, (n.get(x) || 0) + 1); });
  return [...m.values()].map(n => [...n].sort((p, q) => q[1] - p[1])[0][0]).sort((p, q) => p.localeCompare(q));
};
const daftarGL = () => unik(D.jadwal.map(j => j.gl));
const daftarTim = () => unik(D.jadwal.map(j => j.tim).concat(D.member.filter(m => m.p !== 'Service Director').map(m => m.t), timku(), users ? users.flatMap(u => u.tim) : [])).filter(t => kecil(t) !== kecil(SEMUA));

const anggota = t => D.member.filter(m => m.t && kecil(m.t) === kecil(t));
/** Saran nama: anggota tim terpilih dulu, lalu database, lalu nama yang pernah dijadwalkan. */
function saranNama(posisi, tim, gl) {
  const ada = new Set(), hasil = [];
  const tambah = (n, ket) => { const k = kecil(n); if (k && !ada.has(k)) { ada.add(k); hasil.push([String(n).trim(), ket || '']); } };
  const db = f => D.member.filter(f).forEach(m => tambah(m.n, m.t || m.g));
  const riwayat = ks => unik(D.jadwal.filter(j => !gl || j.gl === gl).concat().flatMap(j => ks.map(i => j.v[i]))).forEach(n => tambah(n));
  if (posisi === 'SD') {
    db(m => m.p === 'Service Director' && m.g === gl); db(m => m.p === 'Service Director'); riwayat([kol('SD')]);
  } else if (posisi === 'SC') {
    db(m => m.p === 'Service Coordinator' && kecil(m.t) === kecil(tim)); db(m => m.p === 'Service Coordinator'); riwayat([kol('SC')]);
  } else {
    db(m => tim && kecil(m.t) === kecil(tim)); riwayat(D.kolom.slice(5).map(kol)); db(() => true);
    unik(D.jadwal.flatMap(j => j.v.slice(3))).forEach(n => tambah(n));
  }
  return hasil;
}

/** Ibadah lain di tanggal yang sama tempat orang ini juga bertugas. */
function bentrok(nama, d, baris) {
  const n = kecil(nama);
  if (!n || !d) return [];
  return R.filter(j => j.d === d && j.b !== baris && j.v.slice(3).some(x => kecil(x) === n));
}
const teksBentrok = a => a.length ? 'Also serving that day at: ' + a.map(j => j.ibadah + ' (' + pendekGL(j.gl) + ')').join(', ') : '';

async function muat(diam) {
  if (!diam) $('#akar').innerHTML = '<div class="muat"><div class="putar"></div>Loading schedule…</div>';
  try {
    D = await panggil('muat');
    dimuat = Date.now();
    olah();
    if (!S.hari) pilihHariAwal();
    gambar();
    if (admin() && !users) panggil('daftarUser').then(u => { users = u; if (S.hal === 'orang' || S.hal === 'akses') gambar(); }).catch(() => {});
  } catch (e) {
    if (e.kode === 'LOGIN') return;
    if (diam && D) return kabar(e.message);
    $('#akar').innerHTML = '<div class="masuk"><h1>Couldn’t load</h1><p>' + esc(e.message) + '</p><button class="tbl utama" data-a="muatUlang">Try Again</button></div>';
  }
}
function pilihHariAwal() {
  if (!S.siap) { // saringan terakhir diingat di perangkat ini
    S.siap = true;
    const x = lokal.baca('jp_saring', '').split('|');
    if (x[0] === 'kalender') S.lihat = x[0];
    if (daftarGL().includes(x[1])) S.gl = x[1];
  }
  const n = R.find(j => j.d >= hariIni());
  S.hari = n ? n.d : hariIni();
  S.bulan = S.hari.slice(0, 7);
}

/* ---------- layar ---------- */
function layarMasuk(pesan) {
  const g = '<svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.500c0-1.600-.100-2.800-.400-4H24v7.500h12c-.200 2-1.500 5-4.500 7l6.900 5.300C42.500 36.600 45 31.200 45 24.500z"/><path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.400-5.300L31.500 35.300c-1.800 1.300-4.300 2.200-7.500 2.200-5.800 0-10.700-3.800-12.400-9.100l-7.100 5.500C8 41 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.600 28.400a13.600 13.600 0 0 1 0-8.800l-7.100-5.500a22 22 0 0 0 0 19.800z"/><path fill="#EA4335" d="M24 10.500c4.100 0 6.900 1.800 8.500 3.300l6.200-6C34.900 4.200 29.900 2 24 2 15.400 2 8 7 4.500 14.100l7.100 5.500C13.300 14.300 18.200 10.500 24 10.500z"/></svg>';
  const f = [['saya', 'My schedule', 'See when and in which position you serve.'], ['tukar', 'Swap without conflicts', 'Find a teammate who is free on the same date.'], ['lonceng', 'Reminders', 'New schedules and changes for you.']];
  $('#akar').innerHTML = '<main class="masuk"><div class="hero" aria-hidden="true"></div><p class="eyebrow">SPRO JJB</p><h1>Service Schedule</h1>' +
    '<ul class="fitur">' + f.map(x => '<li>' + ik(x[0]) + '<b>' + x[1] + '</b><span>' + x[2] + '</span></li>').join('') + '</ul>' +
    (pesan ? '<div class="salah" role="alert">' + esc(pesan) + '</div>' : '') +
    (BOOT.authUrl ? '<a class="tbl putih" target="_top" href="' + esc(BOOT.authUrl) + '">' + g + 'Sign in with Google</a>' : '') +
    (BOOT.emailSesi ? '<button class="tbl" data-a="loginSesi">Continue as ' + esc(BOOT.emailSesi) + '</button>' : '') +
    (!BOOT.authUrl && !BOOT.emailSesi ? '<div class="salah">Google sign-in is not set up yet. Contact an Admin.</div>' : '') + '<p class="kakiM">Only for accounts registered by an Admin.</p></main>';
}

function gambar() {
  if (!D) return;
  if ((S.hal === 'akses' && !admin()) || (S.hal === 'putusan' && !pemutus())) S.hal = 'rumah';
  const h = { rumah: hRumah, jadwal: hJadwal, saya: hSaya, tim: hTim, orang: hOrang, akses: hAkses, cuti: hCuti, putusan: hPutusan, sop: hSop }[S.hal]();
  const nav = [['rumah', 'rumah', 'Home'], ['jadwal', 'kal', 'Schedule'], ['saya', 'saya', '<span class="pdk">Mine</span><span class="pjg">My Schedule</span>'], ['cuti', 'cuti', 'Leave'], ['tim', 'tim', 'Team'], ['sop', 'buku', 'SOP & FAQ'], ['orang', 'orang', 'Profile']];
  // di HP menu bawah hanya muat 6: yang lain dibuka dari Home, My Schedule, atau Profile
  const lebih = { cuti: 'saya', sop: 'rumah', ...(admin() ? { putusan: 'rumah' } : {}) };
  if (pemutus()) nav.splice(4, 0, ['putusan', 'setuju', 'Approvals']);
  if (admin()) nav.splice(6, 0, ['akses', 'kunci', '<span class="pdk">Access</span><span class="pjg">User Access</span>']);
  $('#akar').innerHTML = '<main class="app">' + h + '</main><nav class="nav" aria-label="Main menu">' +
    nav.map(n => '<button data-a="hal" data-x="' + n[0] + '"' + (lebih[n[0]] ? ' class="lbr"' : lebih[S.hal] === n[0] ? ' class="induk"' : '') + (S.hal === n[0] ? ' aria-current="page"' : '') + '>' + ik(n[1]) + n[2] + (n[0] === 'putusan' && D.cutiTunggu ? '<i class="lencana">' + D.cutiTunggu + '</i>' : '') + '</button>').join('') + '</nav>';
}

/** Gereja lokal pengguna: dari server (Member) atau dari Database Member. */
const gerejaku = () => { const g = D.user.gereja && D.user.gereja[0]; if (g) return g;
  const m = D.member.find(x => kecil(x.n) === kecil(D.user.nama) && x.g) || D.member.find(x => x.g && timSaya(x.t)); return m ? m.g : ''; };
/** Jadwal yang perlu dilengkapi pengguna ini. Yang mengurus semua tim cukup melihat 14 hari ke depan. */
const jangka = () => semuaTim() ? 14 : 45;
const belumLengkap = () => { const t = hariIni(), z = geser(t, jangka()); return R.filter(j => j.d >= t && j.d <= z && j.st !== 'lengkap' && bolehUbah(j)); };

const tbTema = () => { const g = TEMA.gelap(), k = g ? 'Switch to light mode' : 'Switch to dark mode'; return '<button class="bulat" data-a="gantiTema" aria-label="' + k + '" title="' + k + '">' + ik(g ? 'matahari' : 'bulan') + '</button>'; };
const tbCari = '<button class="bulat" data-a="cari" aria-label="Search" title="Search">' + ik('cari') + '</button>';
const tbTambah = () => bolehTambah() ? '<button class="bulat aksen" data-a="tambah" aria-label="Add Schedule" title="Add Schedule">' + ik('tambah') + '</button>' : '';
/** "Min," dibuat redup, tanggalnya tegas. */
const tglTegas = (d, thn) => '<span>' + fTgl(d).split(' ')[0] + '</span> ' + fTgl(d, thn).split(' ').slice(1).join(' ');

/** Kartu tugas terdekat milik pengguna. */
function kTugas(j, ajakan) {
  const n = Math.round((tgl(j.d) - tgl(hariIni())) / 864e5);
  return '<button class="tugas" data-a="detail" data-x="' + j.b + '"><span><small>Your next service</small><h2>' + tglTegas(j.d) + '</h2><small><b>' + esc(j.ibadah) + '</b> · ' + esc(pendekGL(j.gl)) + (j.tim ? '<br>' + esc(j.tim) : '') + '</small></span>' +
    '<span class="hitung">' + (n < 2 ? '<strong class="kata">' + (n ? 'Tomorrow' : 'Today') + '</strong>' : '<strong>' + n + '</strong><small>days to go</small>') + '</span>' +
    '<span class="chip" style="grid-column:1/-1">' + j.saya.map(k => '<span class="tag">' + k + '</span>').join('') + '</span>' +
    (ajakan ? '<span class="geserB"><i>' + ik('kananK') + '</i>See who you serve with</span>' : '') + '</button>';
}
const ringkasSt = a => hitung(a).lengkap + ' of ' + a.length + ' complete';

const tindakan = (a, x, n, judul, ket, penting) => '<button class="item" data-a="' + a + '" data-x="' + esc(x) + '"><span class="angka' + (penting ? ' penting' : '') + '">' + n + '</span><span class="isi"><h3>' + judul + '</h3><small>' + ket + '</small></span>' + ik('kananK') + '</button>';

function hRumah() {
  const t = hariIni(), n = R.find(j => j.d >= t && j.saya.length), g = gerejaku();
  const dekat = R.filter(j => j.d >= t && (!g || j.gl === g)).slice(0, 6), kurang = belumLengkap();
  const ingat = !admin() && !sd() ? R.find(j => j.d >= t && j.d <= geser(t, 7) && bolehIngatkan(j) && penerima(j).some(o => !dikirim[kunciJ(j, o)])) : null;
  const tugas = (D.siap === false ? tindakan('siapkan', '', ik('lonceng'), 'Turn on automatic reminders', 'Schedule, leave, and birthday notifications are off', true) : '') +
    (kurang.length ? tindakan('belum', '', kurang.length, 'Incomplete schedules', 'Next: ' + fTgl(kurang[0].d) + ', ' + esc(kurang[0].ibadah), true) : '') +
    (D.cutiTunggu ? tindakan('hal', 'putusan', D.cutiTunggu, 'Leave requests', 'Waiting for your approval', true) : '') +
    (isiCuti().length ? tindakan('cutiIsi', '', isiCuti().length, 'People on leave', 'Still on the schedule, find a replacement', true) : '') +
    (ingat ? tindakan('ingatkan', ingat.b, ik('pesan'), 'Remind your team on WA', fTgl(ingat.d) + ', ' + esc(ingat.ibadah)) : '') +
    (D.waBaru ? tindakan('wa', '', D.waBaru, 'WA messages waiting', 'New schedules and changes') : '') +
    (admin() && rusak.length ? tindakan('rusak', '', rusak.length, 'Dates to fix', 'These schedules don’t show on the calendar', true) : '');
  return '<header class="top"><h1><span>Shalom,</span> ' + esc(rapi(kecil(D.user.nama || 'rekan')).split(' ')[0]) + '</h1><span class="alat">' + tbTema() + '</span></header>' +
    '<button class="carian" data-a="cari">' + ik('cari') + 'Search name, service, or team</button>' +
    '<div class="belah"><div>' + (n ? kTugas(n, true) : '<div class="hampa" style="margin-bottom:8px">You have no upcoming services.</div>') +
    (tugas ? '<h2 class="sub">Needs attention</h2><div class="daftar">' + tugas + '</div>' : '') + kUltah() + '</div><section>' +
    '<h2 class="sub">Upcoming services' + (g ? ' at ' + esc(pendekGL(g)) : '') + ' <button class="tautan" data-a="hal" data-x="jadwal">View All</button></h2>' +
    (dekat.length ? '<div class="daftar">' + dekat.map(j => kItem(j, true)).join('') + '</div>' : '<div class="hampa">No upcoming schedules.</div>') +
    '<div class="hanyaHp"><h2 class="sub">More</h2><div class="daftar">' + (admin() ? tindakan('hal', 'putusan', ik('setuju'), 'Approvals', 'Leave requests and who is away') : '') + tindakan('hal', 'sop', ik('buku'), 'SOP &amp; FAQ', 'Creative Production guides and answers') + '</div></div></section></div>';
}

const saringGL = a => S.gl ? a.filter(j => j.gl === S.gl) : a;
const saring = a => a.filter(j => (!S.gl || j.gl === S.gl) && (!S.tim || (S.tim === '@' ? timSaya(j.tim) : j.tim === S.tim)) && (!S.st || j.st === S.st));
const pilihan = (n, label, a) => '<select data-s="' + n + '" aria-label="' + label + '"' + (S[n] ? ' class="aktif"' : '') + '><option value="">' + label + '</option>' + a.map(x => '<option value="' + esc(x[0]) + '"' + (S[n] === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>').join('') + '</select>';
const saringanGL = () => daftarGL().length < 2 ? '' : pilihan('gl', 'Church', daftarGL().map(g => [g, pendekGL(g)]));
const kepalaBulan = tambahan => { const p = S.bulan.split('-');
  return '<div class="barisan"><h2>' + BULAN[p[1] - 1] + ' ' + p[0] + '</h2>' + (tambahan || '') + '<button class="bulat kecil" data-a="bulan" data-x="-1" aria-label="Previous month">' + ik('kiriK') + '</button><button class="bulat kecil" data-a="bulan" data-x="1" aria-label="Next month">' + ik('kananK') + '</button></div>'; };

function hJadwal() {
  const tim = unik(saringGL(R).map(j => j.tim)), ada = S.gl || S.tim || S.st;
  if (S.tim && S.tim !== '@' && !tim.includes(S.tim)) S.tim = '';
  const alat = '<header class="top"><h1>Schedule</h1><span class="alat">' + tbCari + tbTambah() + '</span></header>' +
    '<div class="ruas"><button data-a="lihat" data-x="daftar" aria-pressed="' + (S.lihat === 'daftar') + '">List</button><button data-a="lihat" data-x="kalender" aria-pressed="' + (S.lihat === 'kalender') + '">Calendar</button></div>' +
    '<div class="saringan">' + saringanGL() + pilihan('tim', 'Team', (timku().length ? [['@', 'My Team']] : []).concat(tim.map(x => [x, pendekTim(x)]))) + pilihan('st', 'Status', Object.keys(STATUS).map(k => [k, STATUS[k]])) +
    (ada ? '<button class="bulat" data-a="bersihkan" aria-label="Clear filters" title="Clear filters">' + ik('tutup') + '</button>' : '') + '</div>';
  return alat + (S.lihat === 'daftar' ? isiDaftar() : isiKalender());
}
const nihilSaring = m => '<div class="hampa">' + m + (S.gl || S.tim || S.st ? '<div class="aksi" style="margin:10px 0 0"><button class="tbl" data-a="bersihkan">Clear filters</button></div>' : '') + '</div>';
function isiDaftar() {
  const a = saring(R).filter(j => j.d >= hariIni()), x = a.slice(0, S.batas);
  if (!a.length) return nihilSaring('No upcoming schedules match.');
  return [...kelompok(x, j => j.d)].map(([d, y]) => { const u = a.filter(j => j.d === d);
    return '<h2 class="sub">' + fTgl(d, d.slice(0, 4) !== hariIni().slice(0, 4)) + ' <span>' + ringkasSt(u) + '</span></h2><div class="daftar">' + y.map(j => kItem(j)).join('') + '</div>'; }).join('') +
    (a.length > x.length ? '<div class="aksi"><button class="tbl" data-a="lebih">Show more (' + (a.length - x.length) + ' left)</button></div>' : '');
}
function isiKalender() {
  const bln = saring(R).filter(j => j.d.slice(0, 7) === S.bulan);
  const per = kelompok(bln, j => j.d), t = hariIni();
  const p = S.bulan.split('-'), n = new Date(+p[0], +p[1], 0).getDate(), geserAwal = (new Date(+p[0], p[1] - 1, 1).getDay() + 6) % 7;
  let kal = HARI.slice(1).concat(HARI[0]).map(h => '<span>' + h + '</span>').join('') + '<em></em>'.repeat(geserAwal);
  for (let i = 1; i <= n; i++) {
    const d = S.bulan + '-' + ('0' + i).slice(-2), x = per.get(d), kini = d === t ? ' kini' : '';
    kal += x ? '<button class="num s-' + stKelompok(x) + (d < t ? ' lalu' : '') + kini + '" data-a="hari" data-x="' + d + '" aria-pressed="' + (S.hari === d) + '" aria-label="' + fTgl(d) + ', ' + byk(x.length, 'service') + ', ' + STATUS[stKelompok(x)].toLowerCase() + '">' + i + '</button>'
      : '<em class="num' + kini + '">' + i + '</em>';
  }
  const hr = per.get(S.hari) || [];
  return '<div class="belah"><section class="panel">' + kepalaBulan('<button class="tautan" data-a="hariIni">Nearest</button>') + '<div class="kal">' + kal + '</div><div class="legenda">' + Object.keys(STATUS).map(s => '<span class="s-' + s + '"><span class="st">' + STATUS[s] + '</span></span>').join('') + '</div></section>' +
    '<section>' + (hr.length ? '<h2 class="sub">' + fTgl(S.hari) + ' <span>' + ringkasSt(hr) + '</span></h2><div class="daftar">' + hr.map(j => kItem(j)).join('') + '</div>' : (per.size ? '<div class="hampa">Pick a date with a dot to see its services.</div>' : nihilSaring('No schedules this month.'))) + '</section></div>';
}

const stSingkat = j => '<span class="st s-' + j.st + '" title="' + j.isi + ' of ' + D.wajib.length + ' required positions filled">' + (j.st === 'lengkap' ? 'Complete' : j.st === 'kosong' && j.isi ? 'SC only' : j.isi ? j.isi + '/' + D.wajib.length + ' filled' : STATUS[j.st]) + '</span>';
function kItem(j, tanggal, catatan) {
  const d = tanggal && j.d ? tgl(j.d) : null, sc = j.v[kol('SC')];
  return '<button class="item" data-a="detail" data-x="' + j.b + '">' + (d ? '<span class="tglK"><b>' + d.getDate() + '</b><small>' + BLN[d.getMonth()] + (d.getFullYear() !== tgl(hariIni()).getFullYear() ? ' ’' + String(d.getFullYear()).slice(2) : '') + '</small></span>' : '') +
    '<span class="isi"><h3>' + esc(j.ibadah) + '</h3><small>' + (d ? HARIP[d.getDay()] + ' · ' : '') + esc(pendekGL(j.gl)) + (catatan ? '' : ' · ' + esc(j.tim ? pendekTim(j.tim) : 'No team yet')) + '</small>' +
    (catatan || sc ? '<small>' + esc(catatan || 'SC ' + sc) + '</small>' : '') + '</span>' + stSingkat(j) + '</button>';
}

function hSaya() {
  const t = hariIni(), semua = R.filter(j => j.saya.length), depan = semua.filter(j => j.d >= t), lalu = semua.filter(j => j.d < t).reverse();
  const kepala = '<header class="top"><h1>My Schedule</h1><span class="alat"><button class="pilih tbCuti" data-a="keCuti">' + ik('cuti') + 'Leave</button>' + tbCari.replace('"bulat"', '"bulat lbrB"') + '</span></header>';
  if (!semua.length) return kepala + '<div class="hampa">No schedules found for <b>' + esc(D.user.nama || D.user.email) + '</b>.<br>' +
    (admin() ? 'Make sure the name in User Access matches the name on the schedule.' : 'If this name differs from the one on the schedule, ask an Admin to fix it.') + '</div>';
  const n = depan[0], a = S.waktu === 'lalu' ? lalu : depan;
  return kepala + '<div class="belah"><div>' + (n ? kTugas(n) + '<div class="cepat">' + tombolIngatkan(n) + tombolTukar(n) + tombolKal(n) + '</div>'
      : '<div class="hampa" style="margin-bottom:8px">You have no upcoming services.</div>') +
    '</div><section><div class="ruas"><button data-a="waktu" data-x="depan" aria-pressed="' + (S.waktu !== 'lalu') + '">Upcoming (' + depan.length + ')</button><button data-a="waktu" data-x="lalu" aria-pressed="' + (S.waktu === 'lalu') + '">Past (' + lalu.length + ')</button></div>' +
    (a.length ? [...kelompok(a, j => j.d.slice(0, 7))].map(([b, x]) => '<h2 class="sub">' + BULAN[b.slice(5) - 1] + ' ' + b.slice(0, 4) + ' <span>' + byk(x.length, 'service') + '</span></h2><div class="daftar">' +
      x.map(j => kItem(j, true, j.saya.join(', ') + (j.tim ? ' · ' + pendekTim(j.tim) : ''))).join('') + '</div>').join('') : '<div class="hampa">No schedules.</div>') + '</section></div>';
}
const tombolTukar = j => j.d >= hariIni() && j.saya.length ? '<button class="ubin" data-a="tukar" data-x="' + j.b + '" data-n="' + esc(kecil(D.user.nama)) + '">' + ik('tukar') + 'Find Swap</button>' : '';
/** Tautan ke Google Calendar. Jam ibadah tidak ada di jadwal, jadi dibuat acara sepanjang hari. */
const tombolKal = j => j.d >= hariIni() && j.saya.length ? '<a class="ubin" target="_blank" rel="noopener" href="' + esc('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Serving: ' + j.ibadah) + '&dates=' + j.d.replace(/-/g, '') + '/' + geser(j.d, 1).replace(/-/g, '') + '&location=' + encodeURIComponent(j.gl) + '&details=' + encodeURIComponent('Position: ' + j.saya.join(', ') + (j.tim ? '\n' + j.tim : ''))) + '">' + ik('kal') + 'Add to Calendar</a>' : '';

/** Anggota tim: dari Database Member. Bila timnya belum ada di sana, dari nama yang pernah dijadwalkan bersama tim itu. */
function anggotaTim(t) {
  const m = new Map(), k = kecil(t);
  D.member.forEach(x => { if (x.t && x.p !== 'Service Director' && kecil(x.t) === k && !m.has(kecil(x.n))) m.set(kecil(x.n), { n: x.n, p: x.p }); });
  const db = m.size > 0;
  if (!db) R.forEach(j => { if (kecil(j.tim) === k) j.org.forEach(o => { if (o.k !== 'SD' && !m.has(o.n)) m.set(o.n, { n: nama(o.n), p: D.status.get(o.n) || 'Member' }); }); });
  const urut = x => x.p === 'Service Coordinator' ? 0 : 1;
  return { db: db, a: [...m.values()].sort((x, y) => urut(x) - urut(y) || x.n.localeCompare(y.n)) };
}
const lebar = () => matchMedia('(min-width:900px)').matches;
const pendekP = k => k.replace('Fieldman', 'Field').replace('Teleprompter', 'Prompter');
/** Kartu anggota: nama, peran, dan tanggal beserta posisinya di bulan ini. */
function kAnggota(x, bln) {
  const k = kecil(x.n), a = R.filter(j => j.d.slice(0, 7) === bln && j.org.some(o => o.n === k)), hp = D.hp.get(k);
  return '<div class="agt"><button class="bukaR" data-a="orang" data-n="' + esc(k) + '"><span class="ava' + (k === kecil(D.user.nama) ? ' aktif' : '') + '" aria-hidden="true">' + esc(inisial(x.n)) + '</span><span class="isi"><h3>' + esc(rapi(k)) + (x.p === 'Service Coordinator' ? ' <span class="tag">SC</span>' : '') + '</h3>' +
    (u => u ? '<small class="ultahA">Birthday ' + fUltah(u.u) + '</small>' : '')((D.ultah || []).find(q => kecil(q.n) === k && q.u.slice(0, 2) === bln.slice(5))) +
    (() => { const c = (D.cuti || []).find(q => q.n === k && q.a.slice(0, 7) <= bln && q.z.slice(0, 7) >= bln); return c ? '<small class="bentrok">On leave ' + fRentang(c.a, c.z) + '</small>' : ''; })() +
    (a.length ? '<span class="tugasA">' + a.map(j => '<span><b>' + fTgl(j.d).replace(',', '').replace(/ \S+$/, '') + '</b> ' + esc(posisiDi(j, k).map(pendekP).join(', ')) + '</span>').join('') + '</span>' : '<small>Not scheduled</small>') + '</span></button>' +
    (hp ? '<a class="bulat kecil waA" target="_blank" rel="noopener" href="https://wa.me/' + hp + '" aria-label="Chat WhatsApp ' + esc(x.n) + '" title="Chat WhatsApp">' + ik('pesan') + '</a>' : '') + '</div>';
}
/** Isi satu tim. Dipakai di panel kanan (laptop) dan di lembar (HP). */
function isiTim(t, diLembar) {
  const k = kecil(t), g = anggotaTim(t), x = R.filter(j => kecil(j.tim) === k && j.d.slice(0, 7) === S.bulan && (!S.gl || j.gl === S.gl)), bln = BULAN[S.bulan.slice(5) - 1];
  const kerja = g.a.filter(m => R.some(j => j.d.slice(0, 7) === S.bulan && j.org.some(o => o.n === kecil(m.n)))).length;
  const bisaIngat = timReminder().some(y => kecil(y) === k);
  const ket = (g.db ? byk(g.a.length, 'member') : byk(g.a.length, 'name') + ' from schedule') + ' · ' + (x.length ? byk(x.length, 'service') + ' in ' + bln : 'Not serving in ' + bln);
  return (diLembar ? judulL(esc(pendekTim(t)), ket) : '<header class="kepalaP"><div><h2>' + esc(pendekTim(t)) + (timSaya(t) ? ' <span class="tag">My Team</span>' : '') + '</h2><p class="mute">' + ket + '</p></div>' + (bisaIngat ? '<button class="pilih" data-a="reminder" data-x="' + esc(t) + '">' + ik('pesan') + 'Monthly Reminder</button>' : '') + '</header>') +
    (diLembar && bisaIngat ? '<button class="tbl" data-a="reminder" data-x="' + esc(t) + '">' + ik('pesan') + 'Monthly Reminder</button>' : '') +
    (x.length ? '<h2 class="sub">' + bln + ' schedule <span>' + ringkasSt(x) + '</span></h2><div class="daftar">' + x.map(j => kItem(j, true)).join('') + '</div>' : '') +
    '<h2 class="sub">' + (g.db ? 'Members' : 'Names from schedule') + ' <span>' + kerja + ' of ' + g.a.length + ' scheduled</span></h2>' +
    (g.db || !g.a.length ? '' : '<p class="mute ketT">This team is not in Database Member yet. The list may include substitutes.</p>') +
    (g.a.length ? '<div class="kisiA">' + g.a.map(m => kAnggota(m, S.bulan)).join('') + '</div>' : '<div class="hampa">No members yet.</div>');
}
function barisTim(t, x) {
  const g = anggotaTim(t), sc = g.db ? g.a.filter(m => m.p === 'Service Coordinator').map(m => rapi(kecil(m.n))) : [];
  return '<button class="item barisT" data-a="pilihTim" data-x="' + esc(t) + '" data-t="' + esc(kecil(t + ' ' + g.a.map(m => m.n).join(' '))) + '"' + (kecil(t) === S.timP ? ' aria-current="true"' : '') + '><span class="isi"><h3>' + esc(pendekTim(t)) + '</h3><small>' + (sc.length ? 'SC ' + esc(sc[0]) + (sc.length > 1 ? ' +' + (sc.length - 1) : '') : g.db ? byk(g.a.length, 'member') : byk(g.a.length, 'name') + ' from schedule') + '</small></span>' +
    (x.length ? '<span class="st s-' + stKelompok(x) + '" title="' + ringkasSt(x) + '">' + hitung(x).lengkap + '/' + x.length + '</span>' : '<small>Off</small>') + ik('kananK') + '</button>';
}
/** Rincian satu orang: tim, nomor (bila boleh melihat), dan jadwalnya. */
function lOrang(n) {
  const a = R.filter(j => j.org.some(o => o.n === n)), t = hariIni(), depan = a.filter(j => j.d >= t), lalu = a.filter(j => j.d < t).reverse().slice(0, 10), hp = D.hp.get(n), m = D.member.find(x => kecil(x.n) === n);
  const tulis = (h, x) => x.length ? '<h2 class="sub">' + h + ' <span>' + x.length + '</span></h2><div class="daftar">' + x.map(j => kItem(j, true, posisiDi(j, n).join(', ') + (j.tim ? ' · ' + pendekTim(j.tim) : ''))).join('') + '</div>' : '';
  // Teman satu tim: nomor dan ulang tahun. Tim lain hanya terlihat oleh pengurus, sesuai yang dikirim server.
  const ul = (D.ultah || []).find(x => kecil(x.n) === n), setim = D.member.some(x => kecil(x.n) === n && timSaya(x.t)), ada = D.ultah && (D.user.peran !== 'Member' || D.rekan);
  const info = (label, isi) => '<div class="item"><span class="isi"><small>' + label + '</small><h3' + (isi ? '' : ' class="mute"') + '>' + esc(isi || 'Not set') + '</h3></span></div>';
  const kontak = (hp || ada && (setim || admin() || sd()) ? info('Phone (WhatsApp)', hp && fHp(hp)) : '') + (ul || ada && (setim || admin()) ? info('Birthday', ul && +ul.u.slice(3) + ' ' + BULAN[ul.u.slice(0, 2) - 1]) : '');
  lembar(judulL(esc(nama(n)), esc([m ? m.p : D.status.get(n), m && m.t && pendekTim(m.t)].filter(Boolean).join(' · '))) +
    (kontak ? '<div class="daftar dataP" style="margin-bottom:12px">' + kontak + '</div>' : '') +
    (hp && n !== kecil(D.user.nama) ? '<a class="tbl utama" target="_blank" rel="noopener" href="https://wa.me/' + hp + '">' + ik('pesan') + 'Chat WhatsApp</a>' : '') +
    (tulis('Upcoming', depan) + tulis('Recently served', lalu) || '<div class="hampa">No schedules yet.</div>'));
}

function hTim() {
  const a = saringGL(R).filter(j => j.d.slice(0, 7) === S.bulan), h = hitung(a), per = kelompok(a.filter(j => j.tim), j => kecil(j.tim)), p = S.bulan.split('-');
  // tim yang bertugas bulan ini, ditambah tim di database yang sedang tidak bertugas
  const tim = unik(a.map(j => j.tim).concat(D.member.filter(m => m.t && m.p !== 'Service Director' && (!S.gl || m.g === S.gl)).map(m => m.t)));
  const grup = t => timSaya(t) ? 'My Team' : { umum: 'Umum', aog: 'AOG', kidz: 'Kidz' }[rumpun(t)] || 'Others', urut = ['My Team', 'Umum', 'AOG', 'Kidz', 'Others'];
  const g = kelompok(tim.slice().sort((x, y) => urut.indexOf(grup(x)) - urut.indexOf(grup(y)) || x.localeCompare(y)), grup), semua = [...g.values()].flat();
  if (!semua.some(t => kecil(t) === S.timP)) S.timP = semua.length ? kecil(semua[0]) : '';
  const kini = semua.find(t => kecil(t) === S.timP);
  return '<header class="top"><h1>Team</h1><span class="alat">' + tbCari + '</span></header>' +
    '<div class="saringan bilahT">' + saringanGL() + '<div class="langkah"><button data-a="bulan" data-x="-1" aria-label="Previous month">' + ik('kiriK') + '</button><b>' + BULAN[p[1] - 1] + ' ' + p[0] + '</b><button data-a="bulan" data-x="1" aria-label="Next month">' + ik('kananK') + '</button></div></div>' +
    (a.length ? '<section class="strip"><div class="stripS">' + Object.keys(h).map(k => '<button data-a="keStatus" data-x="' + k + '" title="View in Schedule"' + (h[k] ? '' : ' disabled') + '><strong class="num">' + h[k] + '</strong><span class="st s-' + k + '">' + STATUS[k] + '</span></button>').join('') + '</div><div class="meter" aria-hidden="true">' +
      Object.keys(h).filter(k => h[k]).map(k => '<i class="s-' + k + '" style="flex:' + h[k] + '"></i>').join('') + '</div></section>' : '') +
    (semua.length ? '<div class="duaT"><nav class="kolT" aria-label="Team list"><input id="qTim" type="search" placeholder="Search team or member" aria-label="Search team or member" autocomplete="off"><div class="gulirT">' +
      [...g].map(([n, x]) => '<div class="grupT"><h2 class="sub">' + n + ' <span>' + byk(x.length, 'team') + '</span></h2><div class="daftar">' + x.map(t => barisTim(t, per.get(kecil(t)) || [])).join('') + '</div></div>').join('') + '<div class="hampa" id="nihilT" hidden>No results.</div></div></nav>' +
      '<section class="panelT" id="panelT">' + (lebar() ? isiTim(kini) : '') + '</section></div>' : '<div class="hampa">No teams this month.</div>');
}

/** Anggota di database yang belum punya akun, satu baris per nama. */
const tanpaAkun = () => { const ada = new Set(users.map(u => kecil(u.nama))), m = new Map();
  D.member.forEach(x => { const k = kecil(x.n); if (!ada.has(k) && !m.has(k)) m.set(k, x); }); return [...m.values()].sort((a, b) => a.n.localeCompare(b.n)); };

/* ---------- SOP & FAQ ---------- */
let Q = null, urlSop = ''; // Q: { kelola, daftar }
async function muatSop() {
  try { Q = await panggil('sop'); } catch (e) { if (e.kode === 'LOGIN') return; Q = { daftar: [], salah: e.message === 'Unknown action.' || e.message === 'Aksi tidak dikenal.' ? 'SOP documents become available after the latest Apps Script files are installed.' : e.message }; }
  if (D && S.hal === 'sop') gambar();
}
/** Tentang aplikasi ini. Bawaan, tidak disimpan di sheet. */
const FAQ_APP = [
  ['How do I request leave?', 'Open Leave and tap Request Leave, then choose the dates and add a reason. A Member’s request goes to their Service Coordinator first, then to PIC CPro. Requests from Service Coordinators and Service Directors go straight to PIC CPro.'],
  ['I can’t serve on my date. What should I do?', 'Open My Schedule and tap Find Swap. The app lists people who are free that day. Send them a request on WhatsApp. Once you both agree, ask your Service Coordinator or Service Director to update the schedule.'],
  ['Why doesn’t my schedule show up?', 'Your name in the app must match your name on the schedule. Ask an Admin to check it.'],
  ['How do I change my phone number, birthday, or email?', 'Open Profile and tap Edit next to the one you want to change.'],
  ['Who can see my phone number and birthday?', 'Your own team and Admins can see both. Service Directors and PIC CPro can also see phone numbers. Your birth year is never shown.']
];
const fUkuran = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.0', '') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const paragraf = t => esc(t).replace(/\n/g, '<br>');
const tbPena = x => Q.kelola ? '<button class="bulat kecil" data-a="sopUbah" data-x="' + esc(x.id) + '" aria-label="Edit ' + esc(x.judul) + '" title="Edit">' + ik('pena') + '</button>' : '';
function kSop(x) {
  const ext = (x.nama.split('.').pop() || '').toUpperCase().slice(0, 4), isi = '<span class="jenisB" aria-hidden="true">' + (x.ada ? esc(ext) : ik('serong')) + '</span><span class="isi"><h3>' + esc(x.judul) + '</h3>' + (x.isi ? '<small>' + paragraf(x.isi) + '</small>' : '') +
    '<small>' + esc([x.ada ? fUkuran(x.ukuran) : 'Link', x.diubah && 'Updated ' + fTgl(x.diubah.slice(0, 10), true).split(', ')[1]].filter(Boolean).join(' · ')) + '</small></span>';
  return '<div class="item barisS" data-t="' + esc(kecil([x.judul, x.isi, x.kategori, x.nama].join(' '))) + '">' + (x.ada ? '<button class="bukaR" data-a="sopBuka" data-x="' + esc(x.id) + '">' + isi + '</button>' : '<a class="bukaR" target="_blank" rel="noopener noreferrer" href="' + esc(x.link) + '">' + isi + '</a>') + tbPena(x) + '</div>';
}
const kFaq = x => '<div class="item barisS" data-t="' + esc(kecil([x.judul, x.isi, x.kategori].join(' '))) + '"><details class="tanya"><summary>' + esc(x.judul) + ik('kananK') + '</summary><p>' + paragraf(x.isi) + '</p></details>' + (x.id ? tbPena(x) : '') + '</div>';
function hSop() {
  const siap = Q && !Q.salah, faq = S.sop === 'faq', kepala = '<header class="top"><h1>SOP &amp; FAQ</h1><span class="alat">' + (siap && Q.kelola ? '<button class="pilih utamaP" data-a="sopBaru">' + ik('tambah') + (faq ? 'Add FAQ' : 'Add SOP') + '</button>' : '') + '</span></header>';
  if (!Q) { muatSop(); return kepala + '<div class="hampa">Loading…</div>'; }
  const s = Q.daftar.filter(x => x.jenis === 'SOP'), f = Q.daftar.filter(x => x.jenis === 'FAQ'), a = faq ? f : s;
  // per kategori sesuai abjad; yang tanpa kategori di akhir
  const g = [...kelompok(a.slice().sort((x, y) => !x.kategori - !y.kategori || x.kategori.localeCompare(y.kategori) || x.judul.localeCompare(y.judul)), x => kecil(x.kategori))].map(([k, x]) => [x[0].kategori || (faq ? 'Creative Production' : 'General'), x]);
  return kepala + '<div class="lajur"><div class="ruas">' + [['sop', 'SOP', s.length], ['faq', 'FAQ', f.length + FAQ_APP.length]].map(t => '<button data-a="sopTab" data-x="' + t[0] + '" aria-pressed="' + (S.sop === t[0]) + '">' + t[1] + (siap ? ' (' + t[2] + ')' : '') + '</button>').join('') + '</div>' +
    (Q.salah ? '<div class="salah">' + esc(Q.salah) + '</div>' : '') +
    (a.length || faq ? '<input type="search" id="qSop" placeholder="' + (faq ? 'Search questions' : 'Search SOP') + '" aria-label="Search">' : '') +
    g.map(([k, x]) => '<div class="grupS"><h2 class="sub">' + esc(k) + ' <span>' + x.length + '</span></h2><div class="daftar">' + x.map(faq ? kFaq : kSop).join('') + '</div></div>').join('') +
    (faq ? '<div class="grupS"><h2 class="sub">Using this app</h2><div class="daftar">' + FAQ_APP.map(x => kFaq({ judul: x[0], isi: x[1], kategori: '' })).join('') + '</div></div>' : '') +
    (!a.length && !faq && siap ? '<div class="hampa">No SOP documents yet.' + (Q.kelola ? ' Tap Add SOP to upload the first one.' : '') + '</div>' : '') + '<div class="hampa" id="nihilS" hidden>No results.</div></div>';
}
function lSop(id) {
  const x = id ? Q.daftar.find(q => q.id === id) : null, faq = x ? x.jenis === 'FAQ' : S.sop === 'faq', v = x || { judul: '', isi: '', kategori: '', link: '' };
  const kat = unik(Q.daftar.map(q => q.kategori));
  lembar(judulL((x ? 'Edit ' : 'Add ') + (faq ? 'FAQ' : 'SOP'), 'Visible to everyone who can sign in.') + '<form id="fSop" data-id="' + esc(id || '') + '" data-j="' + (faq ? 'FAQ' : 'SOP') + '"><div id="galat"></div>' +
    '<label><span>' + (faq ? 'Question' : 'Title') + '</span><input name="judul" required maxlength="200" value="' + esc(v.judul) + '"></label>' +
    (faq ? '' : '<label><span>File</span><input name="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"></label><p class="mute ketT">' + (v.ada ? 'Current file: ' + esc(v.nama) + '. Choose a new one to replace it.' : 'PDF, Word, Excel, PowerPoint, JPG, or PNG, up to 10 MB.') + '</p>' +
      '<label><span>' + (v.ada ? 'Link (optional)' : 'Or a link') + '</span><input name="link" type="url" maxlength="1000" placeholder="https://" value="' + esc(v.link) + '"></label>') +
    '<label><span>' + (faq ? 'Answer' : 'Description (optional)') + '</span><textarea name="isi" rows="' + (faq ? 6 : 2) + '" maxlength="5000"' + (faq ? ' required' : '') + '>' + esc(v.isi) + '</textarea></label>' +
    '<label><span>Category (optional)</span><input name="kategori" maxlength="60" list="dKat" placeholder="Example: Stage, Fieldman, Multimedia" value="' + esc(v.kategori) + '"></label><datalist id="dKat">' + kat.map(k => '<option value="' + esc(k) + '">').join('') + '</datalist>' +
    '<div class="kunciB">' + (x ? '<button class="tbl bahaya" type="button" data-a="sopHapus" data-x="' + esc(x.id) + '">Delete</button>' : '') + '<button class="tbl utama" type="submit">Save</button></div></form>', '[name=judul]');
}
const bacaFile = f => new Promise((ya, tidak) => { const r = new FileReader(); r.onload = () => ya(String(r.result).split(',')[1] || ''); r.onerror = () => tidak(new Error('The file couldn’t be read. Choose it again.')); r.readAsDataURL(f); });
/** Isi file diambil lewat server (bukan link publik), lalu dibuka dari HP atau laptop pengguna. */
async function bukaSop(id) {
  const x = Q.daftar.find(q => q.id === id), ket = esc([x.nama, fUkuran(x.ukuran)].join(' · '));
  const lewat = x.link ? '<a class="tbl" style="margin-top:8px" target="_blank" rel="noopener noreferrer" href="' + esc(x.link) + '">' + ik('serong') + 'Open Link</a>' : '';
  lembar(judulL(esc(x.judul), ket) + (x.isi ? '<p style="margin-bottom:10px">' + paragraf(x.isi) + '</p>' : '') + '<div id="isiS" data-id="' + esc(id) + '"><div class="hampa">Loading file…</div></div>' + lewat);
  const kotak = $('#isiS');
  try {
    const f = await panggil('sopFile', { id: id });
    if (!kotak.isConnected) return;
    const b = new Blob([Uint8Array.from(atob(f.data), c => c.charCodeAt(0))], { type: f.tipe });
    if (urlSop) URL.revokeObjectURL(urlSop);
    urlSop = URL.createObjectURL(b);
    berkasSop = new File([b], f.nama, { type: f.tipe });
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let bagi = false; try { bagi = ios && navigator.canShare && navigator.canShare({ files: [berkasSop] }); } catch (e) { /* tidak didukung */ }
    kotak.innerHTML = (/^image\//.test(f.tipe) ? '<img class="gambarS" alt="' + esc(x.judul) + '" src="' + urlSop + '">' : '') +
      (bagi ? '<button class="tbl utama" data-a="sopBagi">' + ik('berkas') + 'Open or Save File</button>' : '<a class="tbl utama" download="' + esc(f.nama) + '" href="' + urlSop + '">' + ik('unduh') + 'Download File</a>');
  } catch (e) {
    if (e.kode !== 'LOGIN' && kotak.isConnected) kotak.innerHTML = '<div class="salah">' + esc(e.message) + '</div>';
  }
}
let berkasSop = null;

const bisaProfil = () => 'hp' in D.user; // server lama belum mendukung ubah profil
function hOrang() {
  const u = D.user, ubah = bisaProfil();
  const baris = (label, isi, aksi, kosong) => (aksi ? '<button class="item" data-a="' + aksi + '">' : '<div class="item">') + '<span class="isi"><small>' + label + '</small><h3' + (kosong ? ' class="bentrok"' : '') + '>' + esc(isi) + '</h3></span>' + (aksi ? '<span class="tautan">Edit</span></button>' : '</div>');
  const gereja = u.gereja && u.gereja.length ? u.gereja.join(', ') : gerejaku();
  return '<header class="top"><h1>Profile</h1></header><div class="belahP"><section>' +
    '<div class="panel profil"><span class="ava aktif">' + esc(inisial(u.nama || u.email)) + '</span><div><h2>' + esc(u.nama || u.email) + '</h2><span class="tag">' + esc(u.peran) + '</span></div></div>' +
    '<h2 class="sub">Contact and sign-in</h2><div class="daftar dataP">' + baris('Phone (WhatsApp)', !ubah ? 'Not available yet' : u.hp ? fHp(u.hp) : 'Not set', ubah ? 'profilHp' : '', ubah && !u.hp) + (bisaUltah() ? baris('Birthday', u.ultah ? +u.ultah.slice(3) + ' ' + BULAN[u.ultah.slice(0, 2) - 1] : 'Not set', 'profilUltah', !u.ultah) : '') + baris('Google sign-in email', u.email, ubah ? 'profilEmail' : '') + '</div>' +
    (ubah ? '' : '<p class="mute ketT">Editable after the latest Code.gs and UserAccess.gs are installed.</p>') +
    '<h2 class="sub">Ministry</h2><div class="daftar dataP">' + baris('Team', u.tim.length ? u.tim.map(nTim).join(', ') : 'No team yet') + baris('Local church', gereja || 'Not set') + '</div>' +
    (admin() ? '' : '<p class="mute ketT">Name, role, team, and church are managed by Admins.</p>') + '</section><section>' +
    (admin() && rusak.length ? '<h2 class="sub">Needs attention</h2><div class="daftar" style="margin-bottom:8px">' + tindakan('rusak', '', rusak.length, 'Dates to fix', 'These schedules don’t show on the calendar', true) + '</div>' : '') +
    '<h2 class="sub">Appearance</h2><div class="ruas">' + [['otomatis', 'Auto'], ['terang', 'Light'], ['gelap', 'Dark']].map(t => '<button data-a="tema" data-x="' + t[0] + '" aria-pressed="' + (TEMA.baca() === t[0]) + '">' + t[1] + '</button>').join('') + '</div>' +
    '<h2 class="sub">App</h2><button class="tbl" data-a="segar" style="margin-bottom:8px">' + ik('segar') + 'Refresh Data</button><button class="tbl" data-a="keluar">' + ik('keluar') + 'Log Out</button></section></div>';
}
function lProfilHp() {
  lembar(judulL('Phone (WhatsApp)', 'Used for reminders and swap requests.') + '<form id="fHp"><div id="galat"></div><label><span>Number</span><input name="hp" type="tel" inputmode="tel" autocomplete="tel" maxlength="25" placeholder="0812 3456 7890" value="' + esc(fHp(D.user.hp)) + '"></label>' +
    '<p class="mute ketT">Visible to your team, Service Directors, PIC CPro, and Admins. Leave blank to remove.</p><div class="kunciB"><button class="tbl utama" type="submit">Save</button></div></form>', '[name=hp]');
}
/** Di link Apps Script tidak ada login Google, jadi Admin mengetik emailnya dua kali. Di PWA diganti dengan verifikasi Google. */
function lProfilEmail() {
  if (!admin()) return lembar(judulL('Change Email') + '<p>Open the app at ' + esc(LINK_APP) + ' to change your email.</p>');
  lembar(judulL('Change Email', 'Current: ' + esc(D.user.email)) + '<form id="fEmail"><div id="galat"></div><label><span>New Google email</span><input name="email" type="email" required autocomplete="off" placeholder="name@gmail.com"></label><label><span>Type it again</span><input name="ulang" type="email" required autocomplete="off"></label>' +
    '<p class="mute ketT">After saving, you can only sign in with the new email. Make sure it is your Google account and you can open it.</p><div class="kunciB"><button class="tbl utama" type="submit">Change Email</button></div></form>', '[name=email]');
}
function emailBerganti(r) { simpan(r.token); D.user.email = r.email; tutupLembar(); gambar(); kabar('Email changed. From now on, sign in with ' + r.email + '.'); users = null; muat(true); }

/* ---------- ulang tahun ---------- */
const bisaUltah = () => 'ultah' in D.user; // server lama belum mengenal tanggal lahir
const fUltah = u => u ? +u.slice(3) + ' ' + BLN[u.slice(0, 2) - 1] : '';
/** Jarak hari ke ulang tahun terdekat; -1 dan -2 = kemarin dan dua hari lalu. Lahir 29 Februari: 28 Februari di tahun biasa. */
function jarakUltah(u) {
  const t = tgl(hariIni()), y = t.getFullYear();
  const pada = th => { const d = new Date(th, u.slice(0, 2) - 1, +u.slice(3)); return d.getMonth() === u.slice(0, 2) - 1 ? d : new Date(th, 1, 28); };
  return [y - 1, y, y + 1].map(th => Math.round((pada(th) - t) / 864e5)).find(x => x >= -2);
}
const teksJarak = n => n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n < 0 ? -n + ' days ago' : 'In ' + n + ' days';
/** Anggota tim pengguna ini yang tanggal lahirnya diketahui, diurutkan dari yang terdekat. */
const ultahTim = () => (D.ultah || []).filter(x => x.t.some(timSaya) && kecil(x.n) !== kecil(D.user.nama)).map(x => ({ ...x, hari: jarakUltah(x.u) })).sort((a, b) => a.hari - b.hari || a.n.localeCompare(b.n));
const kunciUltah = x => 'ultah|' + geser(hariIni(), x.hari).slice(0, 4) + '|' + kecil(x.n);
const pesanUltah = x => 'Shalom ' + rapi(kecil(x.n)) + '!\n\nSelamat ulang tahun! 🎉 Terima kasih sudah setia melayani bersama ' + (x.t.find(timSaya) || 'tim kita') + '. Kiranya Tuhan selalu memberkati, menyertai, dan memberi sukacita di umur yang baru.\n\nTuhan Yesus memberkati!';
function barisUltah(x) {
  const k = kecil(x.n), kini = x.hari <= 0, sudah = dikirim[kunciUltah(x)], hp = D.hp.get(k);
  return '<div class="item ultah' + (x.hari === 0 ? ' kini' : '') + '"><span class="tglK"><b>' + +x.u.slice(3) + '</b><small>' + BLN[x.u.slice(0, 2) - 1] + '</small></span><span class="isi"><h3>' + esc(rapi(k)) + '</h3><small>' + teksJarak(x.hari) + ' · ' + esc(x.t.filter(timSaya).concat(x.t).slice(0, 1).map(pendekTim).join('')) + (sudah ? ' · Greeting opened' : '') + '</small></span>' +
    (x.hari <= 1 ? '<a class="' + (kini && !sudah ? 'pilih utamaP' : 'pilih') + ' ucap" target="_blank" rel="noopener" data-a="ucapkan" data-n="' + esc(kunciUltah(x)) + '" href="' + esc('https://wa.me/' + (hp || '') + '?text=' + encodeURIComponent(pesanUltah(x))) + '" aria-label="Send a greeting to ' + esc(x.n) + '">' + ik(sudah ? 'centang' : 'pesan') + 'Greet</a>' : '') + '</div>';
}
/** Bagian di Beranda: 14 hari ke depan dan dua hari ke belakang. */
function kUltah() {
  if (!bisaUltah() || member() || !timku().length) return '';
  const a = ultahTim(), x = a.filter(q => q.hari <= 14);
  return '<h2 class="sub">Team birthdays <button class="tautan" data-a="ultahSemua">View All</button></h2>' +
    (x.length ? '<div class="daftar">' + x.slice(0, 6).map(barisUltah).join('') + '</div>' : '<div class="hampa kecilH">' + (a.length ? 'None in the next 14 days. Next is ' + esc(rapi(kecil(a[0].n))) + ', ' + fUltah(a[0].u) + '.' : 'No birthdays added yet. Members can add theirs in Profile, or an Admin in User Access.') + '</div>');
}
function lUltah() {
  const a = ultahTim(), ada = new Set(a.map(x => kecil(x.n)).concat(kecil(D.user.nama)));
  const kosong = [...new Map(timku().flatMap(t => { const g = anggotaTim(t); return g.db ? g.a : []; }).filter(m => !ada.has(kecil(m.n))).map(m => [kecil(m.n), m.n])).values()];
  lembar(judulL('Team Birthdays', esc(timku().map(pendekTim).join(', '))) + (a.length ? '<div class="daftar">' + a.map(barisUltah).join('') + '</div>' : '<div class="hampa">No birthdays added yet.</div>') +
    (kosong.length ? '<h2 class="sub">Not set yet <span>' + byk(kosong.length, 'person', 'people') + '</span></h2><p class="mute ketT">' + esc(kosong.map(n => rapi(kecil(n))).join(', ')) + '</p><a class="tbl" target="_blank" rel="noopener" href="' + esc('https://wa.me/?text=' + encodeURIComponent('Shalom semua! Mohon isi tanggal lahir di aplikasi Service Schedule ya: buka ' + LINK_APP + ', masuk, lalu buka Profile > Birthday > Edit. Terima kasih!')) + '">' + ik('pesan') + 'Ask in the WA group</a>' : ''));
}
const pilihUltah = (u, mati) => '<div class="dua"><label><span>Birth date</span><select name="uh"' + (mati ? ' disabled' : '') + '><option value="">Day</option>' + Array.from({ length: 31 }, (x, i) => ('0' + (i + 1)).slice(-2)).map(h => '<option value="' + h + '"' + (u && u.slice(3) === h ? ' selected' : '') + '>' + +h + '</option>').join('') + '</select></label>' +
  '<label><span>Birth month</span><select name="ub"' + (mati ? ' disabled' : '') + '><option value="">Month</option>' + BULAN.map((b, i) => { const k = ('0' + (i + 1)).slice(-2); return '<option value="' + k + '"' + (u && u.slice(0, 2) === k ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select></label></div>';
function nilaiUltah(f) {
  if (!f.uh.value !== !f.ub.value) throw new Error('Choose both day and month, or leave both blank.');
  return f.uh.value ? f.ub.value + '-' + f.uh.value : '';
}
function lProfilUltah() {
  lembar(judulL('Birthday', 'So your team can wish you a happy birthday.') + '<form id="fUltah"><div id="galat"></div>' + pilihUltah(D.user.ultah) +
    '<p class="mute ketT">We don’t ask for the year. Visible to your team and Admins. Leave both blank to remove.</p><div class="kunciB"><button class="tbl utama" type="submit">Save</button></div></form>', '[name=uh]');
}

/* ---------- cuti ---------- */
const bisaCuti = () => Array.isArray(D.cuti); // server lama belum mendukung cuti
const cutiDi = (n, d) => (D.cuti || []).find(c => c.n === n && c.a <= d && d <= c.z);
const fRentang = (a, z) => a === z ? fTgl(a) : a.slice(0, 7) === z.slice(0, 7) ? +a.slice(8) + '–' + +z.slice(8) + ' ' + BLN[a.slice(5, 7) - 1] : +a.slice(8) + ' ' + BLN[a.slice(5, 7) - 1] + ' – ' + +z.slice(8) + ' ' + BLN[z.slice(5, 7) - 1];
const teksCuti = c => 'On leave ' + fRentang(c.a, c.z);
const lamaCuti = (a, z) => Math.round((tgl(z) - tgl(a)) / 864e5) + 1;
/** Jadwal seseorang di rentang tanggal ini. */
const tugasAntara = (n, a, z) => R.filter(j => j.d >= a && j.d <= z && j.org.some(o => o.n === n));
/** Jadwal mendatang yang masih memuat orang yang cuti, dan boleh diubah pengguna ini. */
const isiCuti = () => (D.cuti || []).length ? R.filter(j => j.d >= hariIni() && bolehUbah(j) && j.org.some(o => cutiDi(o.n, j.d))) : [];
let C = null; // { daftar, rute }
async function muatCuti() {
  try { C = await panggil('cuti'); } catch (e) { if (e.kode === 'LOGIN') return; C = { salah: e.message }; }
  if (D && (S.hal === 'cuti' || S.hal === 'putusan')) gambar();
}
function pakaiCuti(c) { C = c; D.cutiTunggu = c.daftar.filter(x => x.boleh).length; tutupLembar(); gambar(); muat(true); }
// Status di sheet App Cuti tetap berbahasa Indonesia; ini hanya sebutannya di layar.
const NAMA_CUTI = { 'Menunggu SC': 'Waiting for SC', 'Menunggu PIC CPro': 'Waiting for PIC CPro', 'Disetujui': 'Approved', 'Ditolak': 'Declined', 'Dibatalkan': 'Cancelled' };
const WARNA_CUTI = { 'Disetujui': 'lengkap', 'Ditolak': 'kosong', 'Dibatalkan': 'mati' };
const aktifCuti = c => /^Menunggu|^Disetujui/.test(c.status);
function alurCuti(c) {
  const jam = w => fTgl(w.slice(0, 10)), tolak = c.status === 'Ditolak', satu = (nama, st, ket) => '<li class="' + st + '"><b>' + nama + '</b><small>' + esc(ket) + '</small></li>';
  const pakaiSc = c.wsc || c.status === 'Menunggu SC', batal = c.status === 'Dibatalkan';
  return '<ol class="alur">' + satu('Requested', 'ya', jam(c.dibuat)) +
    (pakaiSc ? satu('SC', c.wsc ? tolak && !c.wpic ? 'tidak' : 'ya' : batal ? '' : 'kini', c.wsc ? c.sc : batal ? '–' : 'Waiting') : '') +
    satu('PIC CPro', c.wpic ? tolak ? 'tidak' : 'ya' : c.status === 'Menunggu PIC CPro' ? 'kini' : '', c.wpic ? c.pic : c.status === 'Menunggu PIC CPro' ? 'Waiting' : '–') + '</ol>';
}
function kCuti(c, papan) {
  const sendiri = c.milik && !papan;
  const t = aktifCuti(c) ? tugasAntara(kecil(c.nama), c.a, c.z).filter(j => j.d >= hariIni()) : [], hp = D.hp.get(kecil(c.nama));
  return '<article class="panel kCuti"><header><div><h3>' + (sendiri ? fRentang(c.a, c.z) : esc(c.nama) + (c.milik ? ' (You)' : '')) + '</h3><small>' + (sendiri ? '' : fRentang(c.a, c.z) + ' · ') + byk(lamaCuti(c.a, c.z), 'day') + (sendiri ? '' : ' · ' + esc(c.peran === 'Member' || c.peran === 'Service Coordinator' ? c.tim.map(pendekTim).join(', ') || c.peran : c.peran)) + '</small></div><span class="st s-' + (WARNA_CUTI[c.status] || 'sebagian') + '">' + (NAMA_CUTI[c.status] || c.status) + '</span></header>' +
    '<p>' + esc(c.alasan) + '</p>' + (c.catatan ? '<p class="catatanC">' + esc(c.catatan) + '</p>' : '') + (papan && /^Menunggu/.test(c.status) ? timbangCuti(c) : '') + alurCuti(c) +
    (t.length ? '<div class="terdampak"><small class="bentrok">' + (c.milik ? 'You are still scheduled. Tap to find a replacement:' : 'Still scheduled on these dates:') + '</small>' + t.map(j => '<button data-a="detail" data-x="' + j.b + '"><b>' + fTgl(j.d) + '</b> ' + esc(j.ibadah) + ' · ' + esc(posisiDi(j, kecil(c.nama)).join(', ')) + ik('kananK') + '</button>').join('') + '</div>' : '') +
    (c.boleh ? '<div class="aksi">' + (hp ? '<a class="tbl" target="_blank" rel="noopener" href="https://wa.me/' + hp + '">' + ik('pesan') + 'Chat</a>' : '') + '<button class="tbl bahaya" data-a="cutiTolak" data-x="' + c.id + '">Decline</button><button class="tbl utama" data-a="cutiSetuju" data-x="' + c.id + '">Approve</button></div>' : '') +
    (c.milik && aktifCuti(c) && c.z >= hariIni() ? '<div class="aksi"><button class="tbl" data-a="cutiBatal" data-x="' + c.id + '">Cancel ' + (c.status === 'Disetujui' ? 'leave' : 'request') + '</button></div>' : '') + '</article>';
}
function hCuti() {
  const kepala = '<header class="top"><button class="bulat hanyaHp" data-a="hal" data-x="saya" aria-label="Back to My Schedule">' + ik('kiriK') + '</button><h1>Leave</h1><span class="alat">' + (bisaCuti() ? '<button class="pilih utamaP" data-a="cutiBaru">' + ik('tambah') + 'Request Leave</button>' : '') + '</span></header>';
  if (!bisaCuti()) return kepala + '<div class="hampa">Leave becomes available after the latest Apps Script files are installed.</div>';
  if (!C) { muatCuti(); return kepala + '<div class="hampa">Loading…</div>'; }
  if (C.salah) return kepala + '<div class="salah">' + esc(C.salah) + '</div><button class="tbl" data-a="cutiUlang">Try Again</button>';
  const milik = C.daftar.filter(c => c.milik), n = pemutus() ? C.daftar.filter(c => c.boleh).length : 0;
  return kepala + '<div class="lajur">' + (n ? '<button class="banner" data-a="hal" data-x="putusan"><span class="ic">' + ik('setuju') + '</span><b>' + byk(n, 'request') + ' waiting for your approval</b>' + ik('kananK') + '</button>' : '') +
    (milik.length ? milik.slice(0, 60).map(c => kCuti(c)).join('') : '<div class="hampa">You have no leave requests.</div>') + '</div>';
}

/* ---------- persetujuan: dashboard SC, PIC CPro, dan Admin ---------- */
const pemutus = () => admin() || pic() || sc();
/** Pengajuan dipilah per keadaan. Milik sendiri ikut terlihat, tetapi tidak bisa diputuskan sendiri. */
function pilahCuti() {
  const t = hariIni(), semua = C.daftar, a = semua.filter(c => !S.timC || c.tim.some(x => kecil(x) === S.timC)), tunggu = c => /^Menunggu/.test(c.status), ya = c => c.status === 'Disetujui';
  const mulai = (x, y) => x.a.localeCompare(y.a);
  return {
    semua, perlu: a.filter(c => c.boleh).sort(mulai), proses: a.filter(c => tunggu(c) && !c.boleh).sort(mulai),
    kini: a.filter(c => ya(c) && c.a <= t && c.z >= t).sort(mulai), depan: a.filter(c => ya(c) && c.a > t).sort(mulai),
    lama: a.filter(c => !tunggu(c) && !(ya(c) && c.z >= t))
  };
}
/** Bahan pertimbangan: seberapa mendesak, dan siapa lagi dari tim yang sama yang tidak ada. */
function timbangCuti(c) {
  const t = hariIni(), mulai = Math.round((tgl(c.a) - tgl(t)) / 864e5), lama = Math.round((tgl(t) - tgl(c.dibuat.slice(0, 10))) / 864e5);
  const lain = C.daftar.filter(x => x.id !== c.id && aktifCuti(x) && x.a <= c.z && x.z >= c.a && kecil(x.nama) !== kecil(c.nama) && x.tim.some(y => c.tim.some(q => kecil(q) === kecil(y))));
  return '<div class="timbang">' + (mulai <= 7 ? '<span class="tag gawat">' + (mulai < 0 ? 'Already started' : mulai === 0 ? 'Starts today' : mulai === 1 ? 'Starts tomorrow' : 'Starts in ' + mulai + ' days') + '</span>' : '') +
    (lama > 0 ? '<span class="tag">Waiting ' + byk(lama, 'day') + '</span>' : '') + '</div>' +
    (lain.length ? '<p class="mute ketC">Same team, also away: ' + esc(lain.map(x => rapi(kecil(x.nama)) + ' (' + fRentang(x.a, x.z) + (x.status === 'Disetujui' ? '' : ', not approved yet') + ')').join(', ')) + '</p>' : '');
}
/** Empat minggu ke depan: berapa orang cuti per hari. */
function kisiCuti(p) {
  const t = hariIni(), awal = geser(t, -((tgl(t).getDay() + 6) % 7)), ya = p.kini.concat(p.depan), nanti = p.perlu.concat(p.proses);
  let h = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => '<b aria-hidden="true">' + x + '</b>').join('');
  for (let i = 0; i < 28; i++) {
    const d = geser(awal, i), a = ya.filter(c => c.a <= d && c.z >= d), b = nanti.filter(c => c.a <= d && c.z >= d), ket = fTgl(d) + ': ' + (a.length || b.length ? a.map(c => rapi(kecil(c.nama))).concat(b.map(c => rapi(kecil(c.nama)) + ' (waiting)')).join(', ') : 'no one away');
    const kls = (d < t ? 'lalu' : '') + (d === t ? ' kini' : '') + (a.length ? ' ada' : b.length ? ' nanti' : ''), n = a.length + b.length;
    h += n ? '<button class="' + kls + '" data-a="hariCuti" data-x="' + d + '" title="' + esc(ket) + '" aria-label="' + esc(ket) + '"><i>' + +d.slice(8) + '</i><em>' + n + '</em></button>' : '<span class="' + kls + '"><i>' + +d.slice(8) + '</i></span>';
  }
  return '<h2 class="sub">Next 4 weeks <span>People away per day</span></h2><div class="panel"><div class="kisiC">' + h + '</div><div class="legenda"><span class="st s-lengkap">Approved</span><span class="st s-sebagian">Waiting</span></div></div>';
}
/** Satu orang yang cuti: tanggal, durasi, dan sudah sampai hari ke berapa. */
function barisAway(c) {
  const t = hariIni(), lama = lamaCuti(c.a, c.z), jalan = c.a <= t, ke = jalan ? lamaCuti(c.a, t) : 0, sisa = lama - ke, mulai = lamaCuti(t, c.a) - 1, balik = geser(c.z, 1);
  const st = jalan ? sisa ? byk(sisa, 'day') + ' left' : 'Last day' : mulai === 1 ? 'Starts tomorrow' : 'Starts in ' + mulai + ' days';
  const siapa = c.peran === 'Member' || c.peran === 'Service Coordinator' ? (c.peran === 'Member' ? '' : 'SC · ') + (c.tim.map(pendekTim).join(', ') || c.peran) : c.peran;
  return '<button class="item away" data-a="lihatCuti" data-x="' + esc(c.id) + '"><span class="ava' + (c.milik ? ' aktif' : '') + '" aria-hidden="true">' + esc(inisial(c.nama)) + '</span>' +
    '<span class="siapaA"><h3>' + esc(rapi(kecil(c.nama))) + (c.milik ? ' (You)' : '') + '</h3><small>' + esc(siapa) + '</small></span>' +
    '<span class="tglA">' + fRentang(c.a, c.z) + '</span><span class="lamaA"><b>' + lama + '</b> ' + (lama === 1 ? 'day' : 'days') + '</span>' +
    '<span class="stA' + (jalan ? ' jalan' : '') + '"><b>' + st + '</b><small>Back ' + (balik === geser(t, 1) ? 'tomorrow' : fTgl(balik)) + '</small></span>' +
    (jalan ? '<span class="batangA" role="img" aria-label="Day ' + ke + ' of ' + lama + '"><i style="width:' + Math.round(ke / lama * 100) + '%"></i></span>' : '') + '</button>';
}
const daftarAway = (judul, a, nihil) => '<h2 class="sub">' + judul + ' <span>' + (a.length ? byk(new Set(a.map(c => kecil(c.nama))).size, 'person', 'people') : '') + '</span></h2>' +
  (a.length ? '<div class="daftar tabelA"><div class="kepalaA" aria-hidden="true"><span></span><span>Name</span><span>Dates</span><span>Duration</span><span>Status</span></div>' + a.slice(0, 50).map(barisAway).join('') + '</div>' + (a.length > 50 ? '<p class="mute ketT">Showing 50 of ' + a.length + '.</p>' : '') : '<div class="hampa kecilH">' + nihil + '</div>');
function hPutusan() {
  const kepala = '<header class="top"><h1>Approvals</h1><span class="alat">' + (C && !C.salah ? '<button class="pilih" data-a="putTab" data-x="lama" aria-pressed="' + (S.put === 'lama') + '">History (' + pilahCuti().lama.length + ')</button>' : '') + (bisaCuti() ? '<button class="bulat" data-a="cutiSegar" aria-label="Refresh" title="Refresh">' + ik('segar') + '</button>' : '') + '</span></header>';
  if (!bisaCuti()) return kepala + '<div class="hampa">Leave becomes available after the latest Apps Script files are installed.</div>';
  if (!C) { muatCuti(); return kepala + '<div class="hampa">Loading…</div>'; }
  if (C.salah) return kepala + '<div class="salah">' + esc(C.salah) + '</div><button class="tbl" data-a="cutiUlang">Try Again</button>';
  const p = pilahCuti(), tims = unik(p.semua.flatMap(c => c.tim));
  const ubin = [['perlu', 'Needs your approval'], ['proses', 'In progress'], ['kini', 'On leave now'], ['depan', 'Upcoming leave']];
  const judul = { perlu: 'Needs your approval', proses: 'In progress', kini: 'On leave now', depan: 'Upcoming leave', lama: 'History' }[S.put], a = p[S.put];
  const nihil = { perlu: 'All caught up. No requests are waiting for you.', proses: sc() ? 'No requests are waiting for PIC CPro.' : 'No requests are waiting for someone else.', kini: 'No one is on leave today.', depan: 'No upcoming leave.', lama: 'No history yet.' }[S.put];
  const ganti = p.kini.concat(p.depan).flatMap(c => tugasAntara(kecil(c.nama), c.a, c.z).filter(j => j.d >= hariIni()).map(j => ({ j, c }))).sort((x, y) => x.j.d.localeCompare(y.j.d));
  return kepala + '<p class="mute ketT">' + (sc() ? 'Leave requests from Members of ' + esc(timku().map(pendekTim).join(', ') || 'your team') + '. After you approve, they go to PIC CPro.' : pic() ? 'Final approval for all leave requests.' : 'You can approve at any stage as a backup.') + '</p>' +
    '<div class="ubinP">' + ubin.map(u => '<button class="mini' + (u[0] === 'perlu' && p.perlu.length ? ' gawat' : '') + '" data-a="putTab" data-x="' + u[0] + '" aria-pressed="' + (S.put === u[0]) + '"><strong>' + p[u[0]].length + '</strong><span>' + u[1] + '</span></button>').join('') + '</div>' +
    (tims.length > 1 ? '<div class="saringan">' + pilihan('timC', 'All teams', tims.map(t => [kecil(t), pendekTim(t)])) + '</div>' : '') +
    '<div class="papan"><section>' + (S.put === 'kini' || S.put === 'depan' ? daftarAway(judul, a, nihil) :
      '<h2 class="sub">' + judul + (S.put === 'lama' ? ' <button class="tautan" data-a="putTab" data-x="perlu">Back to Requests</button>' : ' <span>' + (a.length || '') + '</span>') + '</h2>' +
      (a.length ? a.slice(0, 60).map(c => kCuti(c, true)).join('') + (a.length > 60 ? '<p class="mute ketT">Showing 60 of ' + a.length + '.</p>' : '') : '<div class="hampa kecilH">' + nihil + '</div>') +
      daftarAway('Who’s away', p.kini.concat(p.depan), 'No one is on leave now, and no leave is coming up.')) + '</section><section>' + kisiCuti(p) +
    '<h2 class="sub">Needs a replacement <span>' + (ganti.length || '') + '</span></h2>' + (ganti.length ? '<div class="daftar">' + ganti.slice(0, 20).map(x => '<button class="item" data-a="detail" data-x="' + x.j.b + '"><span class="isi"><h3>' + esc(rapi(kecil(x.c.nama))) + '</h3><small>' + fTgl(x.j.d) + ' · ' + esc(x.j.ibadah) + ' · ' + esc(posisiDi(x.j, kecil(x.c.nama)).join(', ')) + '</small></span>' + ik('kananK') + '</button>').join('') + '</div>' : '<div class="hampa kecilH">Everyone on approved leave is off the schedule.</div>') + '</section></div>';
}
function lCuti() {
  const t = hariIni(), r = (C && C.rute) || { sc: null, pic: [], adaPic: true }, p = r.adaPic ? 'PIC CPro (' + r.pic.join(', ') + ')' : 'an Admin, because there is no PIC CPro user yet';
  lembar(judulL('Request Leave', 'While on leave, you won’t be suggested for schedules or as a replacement.') + '<form id="fCuti"><div id="galat"></div><div class="dua"><label><span>From</span><input type="date" name="a" required min="' + t + '" value="' + t + '"></label><label><span>To</span><input type="date" name="z" required min="' + t + '" value="' + t + '"></label></div>' +
    '<div id="infoCuti"></div><label><span>Reason</span><textarea name="alasan" rows="3" required maxlength="500" placeholder="Example: out of town with family"></textarea></label>' +
    '<p class="mute ketT">Sent to ' + esc(r.sc && r.sc.length ? 'SC ' + r.sc.join(', ') + ', then ' + p : p) + '.' + (r.sc && !r.sc.length ? ' Your team has no SC in the app yet.' : '') + ' Only they and Admins can see the reason.</p>' +
    '<div class="kunciB"><button class="tbl utama" type="submit">Request Leave</button></div></form>', '[name=a]');
  infoCuti();
}
function infoCuti() {
  const f = $('#fCuti'), a = f.a.value; if (f.z.value < a) f.z.value = a; f.z.min = a;
  const x = a ? tugasAntara(kecil(D.user.nama), a, f.z.value) : [];
  $('#infoCuti').innerHTML = !a ? '' : x.length ? '<div class="salah">You are scheduled on ' + x.map(j => fTgl(j.d) + ' (' + esc(j.ibadah) + ')').join(', ') + '. You can still request leave, but a replacement is needed.</div>' : '<p class="mute ketT">' + byk(lamaCuti(a, f.z.value), 'day') + '. You have no services on these dates.</p>';
}
function lPutus(id, ya) {
  const c = C.daftar.find(x => x.id === id), lanjut = c.status === 'Menunggu SC';
  lembar(judulL((ya ? 'Approve' : 'Decline') + ' leave for ' + esc(c.nama) + '?', fRentang(c.a, c.z) + ' · ' + byk(lamaCuti(c.a, c.z), 'day')) + '<form id="fPutus" data-id="' + c.id + '" data-st="' + c.status + '" data-ya="' + (ya ? 1 : '') + '"><div id="galat"></div><p style="margin-bottom:10px">' + esc(c.alasan) + '</p>' +
    '<label><span>' + (ya ? 'Note (optional)' : 'Reason for declining') + '</span><textarea name="catatan" rows="2" maxlength="500"' + (ya ? '' : ' required') + '></textarea></label>' +
    '<p class="mute ketT">' + (ya ? lanjut ? 'Next, this goes to PIC CPro.' : 'The leave takes effect right away and the requester is notified.' : 'The request ends here and the requester is notified.') + '</p>' +
    '<div class="kunciB"><button class="tbl" type="button" data-a="tutup">Back</button><button class="tbl ' + (ya ? 'utama' : 'bahaya') + '" type="submit">' + (ya ? 'Approve' : 'Decline Leave') + '</button></div></form>', '[name=catatan]');
}

/* ---------- User Access (khusus Admin) ---------- */
const DAFTAR_PERAN = [['Admin', 'Admin', 'Full access'], ['PIC CPro', 'PIC CPro', 'Like Director, approves leave'], ['Service Director', 'Director', 'Sees all, edits own teams'], ['Service Coordinator', 'Coordinator', 'Fills own team’s positions'], ['Member', 'Member', 'View only']];
/** 628123456789 -> 0812-3456-789 */
const fHp = n => { if (!n) return ''; const x = n.startsWith('62') ? '0' + n.slice(2) : '+' + n; return x[0] === '0' ? x.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3') : x; };
const bisaHp = () => users.some(u => 'hp' in u); // server lama belum mengenal No HP
const LINK_APP = 'https://jennifersindi17.github.io/jadwal-pelayanan/';
const waUndang = u => 'https://wa.me/' + u.hp + '?text=' + encodeURIComponent('Shalom ' + rapi(kecil(u.nama)) + '!\n\nKamu sudah terdaftar di aplikasi Service Schedule. Caranya:\n1. Buka ' + LINK_APP + '\n2. Tekan Sign in with Google\n3. Pilih akun ' + u.email + '\n\nDi sana kamu bisa melihat jadwal pelayananmu. Terima kasih, Tuhan Yesus memberkati!');
const akunSendiri = u => kecil(u.email) === kecil(D.user.email);
function barisUser(u) {
  const login = u.asal !== 'app' ? '' : u.login ? 'Last sign-in ' + fTgl(u.login.slice(0, 10)).split(', ')[1] : 'Never signed in';
  return '<div class="item barisU' + (u.aktif ? '' : ' padam') + '" data-t="' + esc(kecil(u.nama + ' ' + u.email + ' ' + u.peran + ' ' + u.tim.join(' '))) + '"><button class="bukaR" data-a="user" data-x="' + esc(u.email) + '" aria-label="Edit access for ' + esc(u.nama || u.email) + '"><span class="ava' + (u.peran === 'Admin' ? ' aktif' : '') + '">' + esc(inisial(u.nama || u.email)) + '</span><span class="isi"><h3>' + esc(u.nama || u.email) + (akunSendiri(u) ? ' (You)' : '') + '</h3><small>' + esc(u.email) + '</small><small>' +
    (u.tim.length ? esc(u.tim.map(pendekTim).join(', ')) : 'No team yet') + (u.ganda || !u.aktif || !login ? '' : '</small><small>' + login) + '</small>' + ('hp' in u ? u.hp ? '<small>' + fHp(u.hp) + '</small>' : '<small class="bentrok">No phone number</small>' : '') + (u.ganda ? '<small class="bentrok">Email is used by several names, can’t sign in yet</small>' : u.aktif ? '' : '<small class="bentrok">Inactive, can’t sign in</small>') + '</span></button>' +
    '<span class="kananU">' + (akunSendiri(u) || u.ganda ? '<span class="tag">' + esc((DAFTAR_PERAN.find(p => p[0] === u.peran) || ['', u.peran || 'Not set'])[1]) + '</span>'
      : '<select class="peranU" data-e="' + esc(u.email) + '" aria-label="Role for ' + esc(u.nama || u.email) + '">' + (u.peran ? '' : '<option value="">Choose role</option>') + DAFTAR_PERAN.map(p => '<option value="' + p[0] + '"' + (p[0] === u.peran ? ' selected' : '') + '>' + p[1] + '</option>').join('') + '</select>') +
    (u.hp && u.aktif && !u.ganda && !akunSendiri(u) ? '<a class="tautan" target="_blank" rel="noopener" href="' + esc(u.login ? 'https://wa.me/' + u.hp : waUndang(u)) + '" aria-label="' + (u.login ? 'Chat' : 'Send invite') + ' on WhatsApp to ' + esc(u.nama) + '">' + ik('pesan') + (u.login ? 'Chat WA' : 'Invite on WA') + '</a>' : '') + '</span></div>';
}
function hAkses() {
  const kepala = '<header class="top"><h1>User Access</h1><span class="alat"><button class="pilih utamaP" data-a="userBaru">' + ik('tambah') + 'Add User</button></span></header>';
  if (!users) return kepala + '<div class="hampa">Loading users…</div>';
  const belum = tanpaAkun(), cocok = x => !S.peran || x === S.peran;
  const a = users.filter(u => cocok(u.peran)), b = belum.filter(m => cocok(m.p));
  const ada = S.akun === 'ada', n = ada ? a.length : b.length;
  return kepala + '<div class="belah"><section><h2 class="sub">Roles' + (S.peran ? ' <button class="tautan" data-a="peranF" data-x="">Show All</button>' : '') + '</h2><div class="kisiP">' + DAFTAR_PERAN.map(p =>
      '<button class="mini" data-a="peranF" data-x="' + p[0] + '" aria-pressed="' + (S.peran === p[0]) + '"><h3>' + p[0] + '<b class="num">' + (ada ? users.map(u => u.peran) : belum.map(m => m.p)).filter(x => x === p[0]).length + '</b></h3><small>' + p[2] + '</small></button>').join('') + '</div></section><section>' +
    '<div class="ruas"><button data-a="akunF" data-x="ada" aria-pressed="' + ada + '">Has Account (' + users.length + ')</button><button data-a="akunF" data-x="belum" aria-pressed="' + !ada + '">No Account (' + belum.length + ')</button></div>' +
    (n > 6 ? '<input id="saringUser" type="search" placeholder="Search name, email, or team" aria-label="Search users" autocomplete="off" style="margin-bottom:8px">' : '') +
    '<p class="mute ketT">' + (ada ? 'Change roles right from the list. Tap a name to edit phone, birthday, or team, or to deactivate.' : 'Tap a name to add a phone number and birthday, or a Google email to create an account.') + '</p>' +
    (n ? '<div class="daftar">' + (ada ? a.map(barisUser) : b.map(m => '<button class="item barisU" data-a="userDari" data-n="' + esc(kecil(m.n)) + '" data-t="' + esc(kecil(m.n + ' ' + m.p + ' ' + m.t)) + '"><span class="ava">' + esc(inisial(m.n)) + '</span><span class="isi"><h3>' + esc(m.n) + '</h3><small>' + esc([m.p, m.t && pendekTim(m.t), !m.t && m.g && pendekGL(m.g)].filter(Boolean).join(' · ')) + '</small>' + (D.hp.get(kecil(m.n)) ? '<small>' + fHp(D.hp.get(kecil(m.n))) + '</small>' : '<small class="bentrok">No phone number</small>') + '</span>' + ik('tambah') + '</button>')).join('') + '</div>'
      : '<div class="hampa">No ' + (S.peran ? S.peran : 'user') + ' in this list.</div>') + '</section></div>';
}
/** Ganti peran dari daftar; data lain tetap. */
async function ubahPeran(email, peran) {
  const u = users.find(x => x.email === email), lama = u.peran;
  if (peran === 'Service Coordinator' && !u.tim.some(t => kecil(t) !== kecil(SEMUA))) { // SC wajib punya tim
    gambar(); lUser(email, { p: peran }); return galatForm('Choose a team for the Service Coordinator, then save.');
  }
  const kirimP = (p, tim) => panggil('simpanUser', { email: u.email, nama: u.nama, peran: p, aktif: u.aktif, tim: tim });
  try {
    users = await kirimP(peran, peran === 'Service Coordinator' ? u.tim.filter(t => kecil(t) !== kecil(SEMUA)) : u.tim);
    gambar(); kabar(u.nama + ' is now ' + peran + '.', lama ? async () => { try { users = await kirimP(lama, u.tim); gambar(); kabar('Undone.'); } catch (e) { if (e.kode !== 'LOGIN') kabar(e.message); } } : null);
  } catch (e) { if (e.kode !== 'LOGIN') { gambar(); kabar(e.message); } }
}
function lRusak() {
  lembar(judulL('Dates to fix', 'Open the schedule, pick the correct date, then save.') + '<div class="daftar">' + rusak.map(j =>
    '<button class="item" data-a="ubah" data-x="' + j.b + '">' + ik('awas') + '<span class="isi"><h3>' + esc(j.ibadah || 'No service name') + '</h3><small>Row ' + j.b + ' · ' + esc(pendekGL(j.gl)) + ' · ' + (j.mentah ? 'written as “' + esc(j.mentah) + '”' : 'no date') + '</small></span>' + ik('kananK') + '</button>').join('') + '</div>');
}

/* ---------- lembar bawah ---------- */
let asal = null;
function lembar(html, fokus) {
  if (!$('.lembar')) asal = document.activeElement;
  $('#lapis').innerHTML = '<div class="tirai" data-a="tirai"><div class="lembar" role="dialog" aria-modal="true" tabindex="-1">' + html + '</div></div>';
  document.body.style.overflow = 'hidden';
  ($(fokus || '.lembar')).focus();
}
function tutupLembar() {
  $('#lapis').innerHTML = ''; document.body.style.overflow = '';
  if (asal && asal.isConnected) asal.focus();
  asal = null;
}
const judulL = (h, k) => '<div class="judul"><div><h2>' + h + '</h2>' + (k ? '<p class="mute">' + k + '</p>' : '') + '</div><button class="bulat kecil" data-a="tutup" aria-label="Close">' + ik('tutup') + '</button></div>';
const cariBaris = b => D.jadwal.find(j => j.b === +b);

function lDetail(b) {
  const j = cariBaris(b); if (!j) return;
  const depan = j.d && j.d >= hariIni(), aku = kecil(D.user.nama), ubah = depan && bolehUbah(j);
  lembar(judulL(esc(j.ibadah), (j.d ? fTgl(j.d, true) : 'Invalid date') + ' · ' + esc(pendekGL(j.gl)) + ' · ' + esc(j.tim || 'No team assigned')) +
    '<div class="terisi s-' + j.st + '"><span>' + j.isi + ' of ' + D.wajib.length + ' required positions filled</span><span class="meter" aria-hidden="true">' + D.wajib.map((x, i) => '<i' + (i < j.isi ? ' class="ya"' : '') + '></i>').join('') + '</span></div>' +
    '<div class="cepat">' + tombolIngatkan(j) + tombolTukar(j) + tombolKal(j) + '</div>' +
    '<div class="posisi">' + D.kolom.slice(4).map((k, i) => {
      const n = j.v[i + 3], wajib = D.wajib.includes(k), isi = ubah && bolehKolom(k), o = j.org.find(q => q.k === k);
      if (!n && !wajib && !isi) return '';
      const x = n ? [...j.org.filter(q => q.k === k && cutiDi(q.n, j.d)).map(q => teksCuti(cutiDi(q.n, j.d))), teksBentrok(tugasLain(j, o && o.n))].filter(Boolean).join('. ') : '';
      const ganti = !isi && n && depan && bolehTukar(j) && o; // SD hanya mencarikan penukar
      const kelas = n ? j.org.some(q => q.k === k && q.n === aku) ? 'aku' : '' : 'nihil' + (wajib ? '' : ' opsional');
      const badan = '<small>' + k + '</small><span><b>' + (n ? esc(n) : isi ? 'Choose person' : 'Not set') + '</b>' + (x ? '<small class="bentrok">' + esc(x) + '</small>' : '') + '</span>';
      return isi ? '<button class="' + kelas + '" data-a="isi" data-x="' + j.b + '" data-k="' + k + '">' + badan + ik(n ? 'kananK' : 'tambah') + '</button>'
        : ganti ? '<button class="' + kelas + '" data-a="tukar" data-x="' + j.b + '" data-n="' + esc(o.n) + '" title="Find swap">' + badan + ik('tukar') + '</button>'
        : '<div class="' + kelas + '">' + badan + '</div>';
    }).join('') + '</div>' +
    (ubah ? '<p class="mute ketT">Tap a position to assign or change the person.</p>' : '') +
    (bolehUbah(j) ? '<button class="tbl" data-a="ubah" data-x="' + j.b + '">' + ik('pena') + (sc() ? 'Fill All Positions' : 'Edit Date, Service, or Team') + '</button>' : ''));
}

/* ---------- pilih pelayan untuk satu posisi ---------- */
const bolehKolom = k => k !== 'SD' || !sc(); // kolom SD tidak boleh diubah Service Coordinator
/** Jadwal lain di tanggal yang sama tempat orang ini bertugas. */
const tugasLain = (j, n) => n ? R.filter(x => x.d === j.d && x.b !== j.b && x.org.some(o => o.n === n)) : [];
let I = null; // { b, k, q }
function lIsi(b, k) {
  const j = cariBaris(b); if (!j) return;
  I = { b: j.b, k: k, q: '' };
  const n = j.v[kol(k)], o = j.org.find(q => q.k === k);
  lembar(judulL(esc(k), fTgl(j.d) + ' · ' + esc(j.ibadah) + ' · ' + esc(pendekGL(j.gl))) + '<div id="galat"></div>' +
    (n ? '<div class="asalT"><small>Current</small><b>' + esc(n) + '</b></div><div class="cepat">' + (o ? '<button class="ubin" data-a="tukar" data-x="' + j.b + '" data-n="' + esc(o.n) + '">' + ik('tukar') + 'Find Swap</button>' : '') + '<button class="ubin" data-a="pilihOrang" data-n="">' + ik('tutup') + 'Clear</button></div>' : '') +
    '<input id="qI" type="search" placeholder="Search or type a name" aria-label="Search or type a name" autocomplete="off" maxlength="150"><div id="hI"></div>' +
    '<button class="tbl" data-a="detail" data-x="' + j.b + '" style="margin-top:10px">' + ik('kiriK') + 'Back to Schedule</button>');
  isiOrang();
}
function isiOrang() {
  const j = cariBaris(I.b), q = kecil(I.q), bln = j.d.slice(0, 7), kini = kecil(j.v[kol(I.k)]), beban = new Map();
  R.forEach(x => { if (x.d.slice(0, 7) === bln) new Set(x.org.map(o => o.n)).forEach(n => beban.set(n, (beban.get(n) || 0) + 1)); });
  const a = saranNama(I.k, j.tim, j.gl).map(x => x[0]).filter(n => kecil(n) !== kini && !/[+\/&()]/.test(n) && (!q || kecil(n).includes(q) || kecil(D.timDB.get(kecil(n)) || '').includes(q)))
    .map((n, i) => { const m = kecil(n), lain = tugasLain(j, m), sini = posisiDi(j, m); return { n: n, m: m, i: i, setim: kecil(D.timDB.get(m) || '') === kecil(j.tim) && !!j.tim, lain: lain, sini: sini, cuti: cutiDi(m, j.d) }; })
    .sort((x, y) => !!x.cuti - !!y.cuti || (x.lain.length > 0) - (y.lain.length > 0) || (x.sini.length > 0) - (y.sini.length > 0) || x.i - y.i);
  const baris = c => { const t = D.timDB.get(c.m), jml = beban.get(c.m) || 0;
    return '<button class="item" data-a="pilihOrang" data-n="' + esc(c.n) + '"' + (c.lain.length || c.cuti ? ' data-bentrok="' + (c.cuti ? 'On leave' : 'Already serving') + '"' : '') + '><span class="ava" aria-hidden="true">' + esc(inisial(c.n)) + '</span><span class="isi"><h3>' + esc(c.n) + '</h3><small>' +
      (c.sini.length ? 'Already ' + esc(c.sini.join(', ')) + ' · ' : t && !c.setim ? esc(pendekTim(t)) + ' · ' : '') + (jml ? byk(jml, 'service') : 'No services') + ' in ' + BULAN[bln.slice(5) - 1] + '</small>' + (c.lain.length || c.cuti ? '<small class="bentrok">' + esc([c.cuti && teksCuti(c.cuti), teksBentrok(c.lain)].filter(Boolean).join('. ')) + '</small>' : '') + '</span></button>'; };
  const grup = (h, x, maks) => x.length ? '<h2 class="sub">' + h + '</h2><div class="daftar">' + x.slice(0, maks).map(baris).join('') + '</div>' : '';
  const tim = a.filter(c => c.setim), lain = a.filter(c => !c.setim), pas = a.some(c => c.m === q) || kini === q;
  $('#hI').innerHTML = grup(esc(pendekTim(j.tim || '')), tim, 60) + grup(tim.length ? 'Other teams' : 'Suggested names', lain, q ? 40 : 12) +
    (q.length > 2 && !pas ? '<div class="aksi"><button class="tbl" data-a="pilihOrang" data-n="' + esc(I.q.trim()) + '">Use “' + esc(I.q.trim()) + '”</button></div>' : '') +
    (!q && lain.length > 12 ? '<p class="mute ketT">Type a name to find others.</p>' : '');
}
/** Simpan satu sel pada jadwal. Isi lain dikirim apa adanya; server menolak bila barisnya sudah berubah. */
async function simpanSel(j, ubah) {
  const v = j.v.slice(); Object.keys(ubah).forEach(k => { v[kol(k)] = ubah[k]; });
  const baru = await panggil('simpanJadwal', { baris: j.b, sidik: j.h, nilai: [j.d].concat(v) });
  const h = S.hari, b = S.bulan; pasang(baru); S.hari = h; S.bulan = b; gambar();
  return cariBaris(baru.b);
}
async function gagalSimpan(e) {
  if (e.kode === 'LOGIN') return;
  if (e.kode === 'KONFLIK') { tutupLembar(); kabar(e.message); return muat(true); }
  if ($('#galat')) galatForm(e.message); else kabar(e.message);
}
async function pilihOrang(n, el) {
  if (el.dataset.bentrok && !el.dataset.yakin) { // peringatan dulu, tetap boleh
    el.dataset.yakin = 1; $('.bentrok', el).textContent = el.dataset.bentrok + ' on this date. Tap again to choose anyway.'; return;
  }
  const j = cariBaris(I.b), k = I.k, lama = j.v[kol(k)], semua = document.querySelectorAll('.lembar button');
  semua.forEach(x => x.disabled = true); kabar('Saving…');
  try {
    const x = await simpanSel(j, { [k]: n });
    lDetail(x.b);
    kabar(n ? k + ' set to ' + n + '.' : k + ' cleared.', async () => { try { await simpanSel(cariBaris(x.b), { [k]: lama }); if ($('.lembar')) lDetail(x.b); kabar('Undone.'); } catch (e) { gagalSimpan(e); } });
  } catch (e) { semua.forEach(x => x.disabled = false); $('#kabar').innerHTML = ''; gagalSimpan(e); }
}
/** Ganti satu orang di semua posisinya pada jadwal ini. "A + B" hanya diganti bagian yang cocok. */
function gantiDi(j, dari, ke) {
  const h = {};
  D.kolom.slice(4).forEach(k => {
    const v = j.v[kol(k)]; if (!v || !j.org.some(o => o.k === k && o.n === dari)) return;
    h[k] = v.split(/([()+\/&])/).map(x => x.trim() && baku(kecil(x), k) === dari ? x.replace(x.trim(), () => nama(ke)) : x).join('');
  });
  return h;
}
const bisaTerapkan = (j, n) => bolehUbah(j) && posisiDi(j, n).every(bolehKolom);

function lDaftar(judul, ket, a, tambahan) {
  lembar(judulL(judul, ket) + (a.length ? '<div class="daftar">' + a.slice(0, 80).map(j => kItem(j, true)).join('') + '</div>' + (a.length > 80 ? '<p class="mute" style="margin-top:12px">Showing 80 of ' + a.length + ' services.</p>' : '') : '<div class="hampa">No schedules.</div>') + (tambahan || ''));
}

function lCari() {
  lembar(judulL('Search') + '<input id="q" type="search" placeholder="Person, service, church, or team" aria-label="Keyword" autocomplete="off"><div id="hasil" style="margin-top:14px"></div>', '#q');
  $('#q').addEventListener('input', () => {
    const q = kecil($('#q').value), t = hariIni();
    if (q.length < 2) { $('#hasil').innerHTML = ''; return; }
    const c = [];
    R.forEach(j => {
      const pos = D.kolom.slice(4).filter((k, i) => kecil(j.v[i + 3]).includes(q));
      if (pos.length || kecil(j.v.slice(0, 3).join(' ')).includes(q)) c.push([j, pos]);
    });
    const depan = c.filter(x => x[0].d >= t), lalu = c.filter(x => x[0].d < t).reverse();
    const tulis = (n, a) => a.length ? '<h2 class="sub">' + n + ' <span>' + a.length + '</span></h2><div class="daftar">' + a.slice(0, 40).map(([j, pos]) => kItem(j, true, pos.length ? pos.map(k => k + ': ' + j.v[kol(k)]).join(', ') : '')).join('') + '</div>' : '';
    $('#hasil').innerHTML = tulis('Upcoming', depan) + tulis('Past', lalu) || '<div class="hampa">No results. Try part of the name.</div>';
  });
}

/* ---------- tukar jadwal ---------- */
let T = null; // { j, n, tab, semua, q, opsi }
const nama = n => D.tampil.get(n) || n;
/** Kelompok tukar di jadwal ini: SD hanya dengan SD, Service Coordinator sesama SC, Member sesama Member. */
const golongan = (n, pos) => pos.includes('SD') ? 'Service Director' : D.status.get(n) || 'Member';
/** Status tiap orang: dari Database Member; yang belum terdaftar disimpulkan dari posisi yang paling sering dipegang. */
function hitungStatus() {
  const h = new Map();
  D.jadwal.forEach(j => new Set(j.org.map(o => o.n)).forEach(n => {
    const p = posisiDi(j, n); if (p.includes('SD')) return;
    const c = h.get(n) || [0, 0]; c[p.includes('SC') ? 0 : 1]++; h.set(n, c);
  }));
  D.status = new Map([...h].map(([n, c]) => [n, c[0] >= c[1] ? 'Service Coordinator' : 'Member']));
  Object.entries(D.status0 || {}).forEach(([n, s]) => D.status.set(n, s)); // Member: dihitung server dari semua jadwal
  D.member.forEach(m => { if (m.p === 'Service Coordinator' || m.p === 'Member') D.status.set(kecil(m.n), m.p); });
}
const dasar = k => k.split(' ')[0]; // Stage, Fieldman, Runner, ...
const rumpun = t => (/\b(umum|aog|kidz)\b/i.exec(t || '') || [''])[0].toLowerCase(); // jenis tim
const pada = d => R.filter(j => j.d === d);

/** Tugas lain orang ini di tanggal d (selain baris yang sedang ditukar). */
const sibuk = (n, d, kecuali) => !!cutiDi(n, d) || luar(d).n.includes(n) || pada(d).some(j => !kecuali.includes(j.b) && j.org.some(o => o.n === n));

/** Hal yang tidak pasti bentrok tetapi perlu ditanyakan. */
function catatanCek(n, d, kecuali) {
  const h = [], a = n.split(' ');
  const lain = pada(d).filter(j => !kecuali.includes(j.b));
  const t = D.timDB.get(n), tj = t && lain.find(j => kecil(j.tim) === kecil(t));
  if (tj) h.push(pendekTim(t) + ' is also serving on ' + fTgl(d) + ' (' + tj.ibadah + ')');
  else if (t && luar(d).t.includes(kecil(t))) h.push(pendekTim(t) + ' is also serving on ' + fTgl(d) + ' at another church');
  const mirip = new Set(lain.flatMap(j => j.org.map(o => o.n)).concat(luar(d).n).filter(m => { const b = m.split(' '); return m !== n && (a.every(w => b.includes(w)) || b.every(w => a.includes(w))); }));
  if (mirip.size) h.push('Similar name “' + [...mirip].map(nama).join('”, “') + '” is serving on ' + fTgl(d) + ', make sure it’s not the same person');
  return h;
}

/** Member yang akan memegang posisi SC perlu dipastikan dulu. */
const cekSC = (n, pos) => pos.includes('SC') && golongan(n, pos) === 'Member' ? [nama(n) + ' would serve as SC'] : [];

/** Orang dengan status sama yang bisa bertukar tanpa bentrok di kedua tanggal. */
function calonTukar(j, n) {
  const posku = posisiDi(j, n), jn = golongan(n, posku), per = new Map();
  R.filter(x => x.d >= hariIni() && x.b !== j.b && (T.semua || x.gl === j.gl) && !posisiDi(x, n).length).forEach(x => {
    const ku = [j.b, x.b];
    if (sibuk(n, x.d, ku)) return;                       // saya sudah ada tugas di tanggal dia
    [...new Set(x.org.map(o => o.n))].forEach(m => {
      const pos = posisiDi(x, m);
      if (golongan(m, pos) !== jn || posisiDi(j, m).length || sibuk(m, j.d, ku)) return; // dia sudah ada tugas di tanggal saya
      const cek = catatanCek(m, j.d, ku).concat(catatanCek(n, x.d, ku), cekSC(m, posku), cekSC(n, pos));
      if (!per.has(m)) per.set(m, []);
      per.get(m).push({ j: x, pos: pos, cek: cek, sama: pos.some(k => posku.some(p => dasar(p) === dasar(k))), serumpun: rumpun(x.tim) === rumpun(j.tim) });
    });
  });
  const nilai = o => (o.cek.length ? 4 : 0) + (o.serumpun ? 0 : 2) + (o.sama ? 0 : 1);
  return [...per].map(([m, o]) => ({ n: m, o: o.sort((a, b) => nilai(a) - nilai(b) || (a.j.d < b.j.d ? -1 : 1)) }))
    .sort((a, b) => nilai(a.o[0]) - nilai(b.o[0]) || (a.o[0].j.d < b.o[0].j.d ? -1 : a.o[0].j.d > b.o[0].j.d ? 1 : nama(a.n).localeCompare(nama(b.n))));
}

/** Orang yang kosong di tanggal ini dan biasa memegang jenis posisi yang sama. */
function calonGanti(j, n) {
  const posku = posisiDi(j, n), jn = golongan(n, posku), bln = j.d.slice(0, 7), timku = D.timDB.get(n) || j.tim, calon = new Set();
  D.member.forEach(m => { if ((T.semua || m.g === j.gl) && m.p === jn) calon.add(kecil(m.n)); });
  R.forEach(x => { if (T.semua || x.gl === j.gl) x.org.forEach(o => { if (golongan(o.n, posisiDi(x, o.n)) === jn) calon.add(o.n); }); });
  const beban = new Map(), dekat = new Map(), timAkhir = new Map();
  R.forEach(x => new Set(x.org.map(o => o.n)).forEach(m => {
    if (x.tim) timAkhir.set(m, x.tim);
    if (x.d.slice(0, 7) === bln) beban.set(m, (beban.get(m) || 0) + 1);
    if (x.d >= hariIni() && !dekat.has(m)) dekat.set(m, x);
  }));
  return [...calon].filter(m => m !== n && !sibuk(m, j.d, []))
    .map(m => ({ n: m, cek: catatanCek(m, j.d, [j.b]).concat(cekSC(m, posku)), beban: beban.get(m) || 0, dekat: dekat.get(m), setim: kecil(D.timDB.get(m) || '') === kecil(timku), serumpun: rumpun(D.timDB.get(m) || timAkhir.get(m)) === rumpun(j.tim) }))
    .sort((a, b) => (a.cek.length > 0) - (b.cek.length > 0) || b.setim - a.setim || b.serumpun - a.serumpun || a.beban - b.beban || nama(a.n).localeCompare(nama(b.n)));
}

function lTukar(b, n) {
  const j = cariBaris(b); if (!j) return;
  if (!T || T.j.b !== j.b || T.n !== n) T = { j: j, n: n, tab: 'tukar', semua: member(), q: '' };
  T.j = j;
  T.tukar = calonTukar(j, n); T.ganti = calonGanti(j, n);
  lembar(judulL('Swap Schedule', esc(nama(n)) + ' · ' + golongan(n, posisiDi(j, n))) +
    '<div class="asalT"><b>' + fTgl(j.d, true) + '</b><small>' + esc(j.ibadah) + ' · ' + esc(j.gl) + '</small><small>' + esc(posisiDi(j, n).join(', ')) + '</small></div>' +
    '<div class="pil pilT"><button data-a="tabT" data-x="tukar" aria-pressed="' + (T.tab === 'tukar') + '">Swap (' + T.tukar.length + ')</button><button data-a="tabT" data-x="ganti" aria-pressed="' + (T.tab === 'ganti') + '">Replacement (' + T.ganti.length + ')</button>' + (member() ? '' : '<button data-a="semuaT" aria-pressed="' + T.semua + '">All Churches</button>') + '</div>' +
    '<p class="mute ketT">' + golongan(n, posisiDi(j, n)) + 's only. ' + (T.tab === 'tukar' ? 'Free on this date, and ' + (n === kecil(D.user.nama) ? 'you are' : esc(nama(n)) + ' is') + ' free on theirs. Pick a date to swap.' : 'Free on this date. Sorted by same team, then fewest services.') + '</p>' +
    '<input id="qT" type="search" placeholder="Filter by name or team" aria-label="Filter by name or team" autocomplete="off" value="' + esc(T.q) + '"><div id="hT"></div>');
  isiTukar();
}
function isiTukar() {
  const q = kecil(T.q), a = (T.tab === 'tukar' ? T.tukar : T.ganti).filter(c => !q || c.n.includes(q) || kecil(D.timDB.get(c.n) || '').includes(q));
  const awas = c => c.length ? '<small class="bentrok">Check first: ' + esc(c.join('. ')) + '</small>' : '';
  $('#hT').innerHTML = (a.slice(0, 40).map((c, i) => {
    const t = D.timDB.get(c.n);
    const kepala = '<span class="ava" aria-hidden="true">' + esc(inisial(nama(c.n))) + '</span><span class="isi"><h3>' + esc(nama(c.n)) + '</h3><small>';
    if (T.tab === 'ganti') return '<button class="item calon" data-a="pilihT" data-n="' + esc(c.n) + '">' + kepala + (t ? esc(pendekTim(t)) + ' · ' : '') + (c.beban ? byk(c.beban, 'service') : 'no services') + ' in ' + BULAN[T.j.d.slice(5, 7) - 1] + (c.dekat ? '<br>Next: ' + fTgl(c.dekat.d) : '') + '</small>' + awas(c.cek) + '</span>' + ik('kananK') + '</button>';
    return '<div class="calon tk2"><span class="barisan">' + kepala + esc(t ? pendekTim(t) : pendekGL(c.o[0].j.gl)) + '</small></span></span><div class="opsiT">' + c.o.map(o =>
      '<button data-a="pilihT" data-n="' + esc(c.n) + '" data-x="' + o.j.b + '"><span><b>' + fTgl(o.j.d) + '</b><small>' + esc(o.j.ibadah) + (T.semua ? ' · ' + esc(pendekGL(o.j.gl)) : '') + ' · ' + esc(o.pos.join(', ')) + '</small>' + awas(o.cek) + '</span>' + ik('kananK') + '</button>').join('') + '</div></div>';
  }).join('') || '<div class="hampa">' + (q ? 'Name not found.' : 'No match' + (T.semua ? '' : ' at ' + esc(T.j.gl) + '. Try turning on “All Churches”') + '.') + '</div>') +
    (a.length > 40 ? '<p class="mute ketT">Showing 40 of ' + a.length + '. Type a name to filter.</p>' : '');
}

const panggilan = n => { const x = nama(n).split(' ')[0]; return x[0].toUpperCase() + x.slice(1).toLowerCase(); };
function lPilih(m, b) {
  const j = T.j, x = b ? cariBaris(b) : null, saya = T.n === kecil(D.user.nama), pos = posisiDi(j, T.n).join(', ');
  const satu = (y, p) => fPanjang(y.d) + ', ' + y.ibadah + ' (' + y.gl + ') sebagai ' + p;
  const posX = x ? posisiDi(x, m).join(', ') : '';
  const cek = (x ? catatanCek(m, j.d, [j.b, x.b]).concat(catatanCek(T.n, x.d, [j.b, x.b]), cekSC(T.n, posisiDi(x, m))) : catatanCek(m, j.d, [j.b])).concat(cekSC(m, posisiDi(j, T.n)));
  T.pesan = saya
    ? 'Halo ' + panggilan(m) + ', saya terjadwal pelayanan ' + satu(j, pos) + ', tapi berhalangan di tanggal itu.\n\n' +
      (x ? 'Apakah bisa tukar dengan jadwal kamu ' + satu(x, posX) + '? Dari jadwal yang ada, kita berdua tidak bentrok di kedua tanggal itu.' : 'Apakah kamu bisa menggantikan saya? Dari jadwal yang ada, kamu belum terjadwal di tanggal itu.') + '\n\nKalau belum bisa tidak apa-apa, kabari saja ya. Terima kasih!'
    : 'Halo ' + panggilan(m) + ', ' + nama(T.n) + ' terjadwal pelayanan ' + satu(j, pos) + ' dan membutuhkan ' + (x ? 'tukar jadwal' : 'pengganti') + '.\n\n' +
      (x ? 'Apakah kamu bisa bertukar dengan jadwal kamu ' + satu(x, posX) + '?' : 'Apakah kamu bisa menggantikan di tanggal itu?') + '\n\nKalau belum bisa tidak apa-apa, kabari saja ya. Terima kasih!';
  const terap = bisaTerapkan(j, T.n) && (!x || bisaTerapkan(x, m));
  const baris = (y, dari, ke, p) => '<div class="asalT"><b>' + fTgl(y.d, true) + '</b><small>' + esc(y.ibadah) + ' · ' + esc(y.gl) + '</small><small>' + esc(p) + '</small><span class="ganti">' + esc(nama(dari)) + ik('kanan') + '<b>' + esc(nama(ke)) + '</b></span></div>';
  lembar(judulL(x ? 'Swap with ' + esc(nama(m)) : 'Replaced by ' + esc(nama(m)), terap ? '1. Send the request. 2. Once they agree, apply it to the schedule.' : 'The schedule hasn’t changed yet. Once you both agree, ask your SC or SD to update it.') +
    baris(j, T.n, m, pos) + (x ? baris(x, m, T.n, posX) : '') +
    (cek.length ? '<div class="salah">Check first: ' + esc(cek.join('. ')) + '.</div>' : '') +
    '<div id="galat"></div><h2 class="sub">Request message</h2><p class="pesanT">' + esc(T.pesan) + '</p>' +
    '<a class="tbl utama" target="_blank" rel="noopener" href="' + esc(waUrl(T.pesan, m)) + '">' + ik('pesan') + 'Send on WhatsApp</a><p class="mute ketT">' + ketWa(m) + '</p>' + (terap ? '<button class="tbl" data-a="terapkan" data-x="' + (x ? x.b : '') + '" data-n="' + esc(m) + '">' + ik('centang') + 'They Agreed, Apply to Schedule</button>' : '') + '<div class="aksi" style="margin-top:8px"><button class="tbl" data-a="tukar" data-x="' + j.b + '" data-n="' + esc(T.n) + '">' + ik('kiriK') + 'Back</button><button class="tbl" data-a="salin">' + ik('salin') + 'Copy Message</button></div>');
}
async function salin(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0';
  ($('.lembar') || document.body).append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  a.remove(); return ok;
}

/* ---------- reminder bulanan ---------- */
const TPL_BAWAAN = 'Shalom {nama}!\n\nBerikut jadwal pelayanan kamu di bulan {bulan}:\n\n{jadwal}\n\nMohon balas pesan ini untuk konfirmasi. Kalau ada tanggal yang berhalangan, kabari secepatnya supaya bisa dicarikan pengganti.\n\nTerima kasih, Tuhan Yesus memberkati!';
const lokal = {
  baca: (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } },
  tulis: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} }
};
let tpl = lokal.baca('jp_tpl', TPL_BAWAAN);
let dikirim = {}; try { dikirim = JSON.parse(lokal.baca('jp_kirim', '{}')); } catch (e) {}
let M = null; // { bulan, tim, orang }
const fPanjang = s => { const d = tgl(s); return HARI_WA[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN_WA[d.getMonth()] + ' ' + d.getFullYear(); };
const namaBulan = b => BULAN[b.slice(5) - 1] + ' ' + b.slice(0, 4);
const namaBulanWa = b => BULAN_WA[b.slice(5) - 1] + ' ' + b.slice(0, 4);
const rapi = n => { const x = nama(n); return x === x.toUpperCase() || x === x.toLowerCase() ? x.toLowerCase().replace(/(^|[\s.])\p{L}/gu, c => c.toUpperCase()) : x; };
const timReminder = () => admin() || sd() ? daftarTim() : sc() ? unik(timku()) : [];
const waUrl = (t, n) => 'https://wa.me/' + (D.hp.get(n) || '') + '?text=' + encodeURIComponent(t);
const ketWa = n => D.hp.get(n) ? 'Opens a chat with +' + D.hp.get(n) + '.' : 'No phone number yet, so pick the contact in WhatsApp.';

function pesanOrang(o) {
  const banyak = o.j.length > 1;
  const jad = o.j.map((j, i) => (banyak ? (i + 1) + '. ' : '') + '*' + fPanjang(j.d) + '*\n' + j.ibadah + ' - ' + j.gl + '\n' + (j.tim ? j.tim + '\n' : '') + 'Posisi: ' + posisiDi(j, o.n).join(', ')).join('\n\n');
  // Fungsi pengganti dipakai agar tanda $ di isi tidak ditafsirkan.
  return tpl.replace(/\{(nama|bulan|jadwal)\}/g, (x, k) => ({ nama: rapi(o.n), bulan: namaBulanWa(M.bulan), jadwal: jad })[k]);
}
function pesanGrup() {
  return '*Jadwal ' + M.tim + ' - ' + namaBulanWa(M.bulan) + '*\n\n' + M.baris.map(j => '*' + fPanjang(j.d) + '*\n' + j.ibadah + ' - ' + j.gl + '\n' +
    (D.kolom.slice(4).filter(k => j.v[kol(k)]).map(k => k + ': ' + j.v[kol(k)]).join('\n') || 'Pelayan belum diisi')).join('\n\n') + '\n\nMohon dicek jadwal masing-masing. Kalau ada yang berhalangan, kabari secepatnya ya. Terima kasih!';
}
const kunciKirim = n => M.bulan + '|' + n;

function lReminder(tim) {
  const t = hariIni(), daftar = timReminder();
  if (!M) { // mulai tanggal 20, yang dibuka adalah bulan berikutnya
    const d = tgl(t), b = iso(new Date(d.getFullYear(), d.getMonth() + (d.getDate() >= 20 ? 1 : 0), 1)).slice(0, 7);
    M = { bulan: b, tim: daftar.find(timSaya) || daftar[0] };
  }
  if (tim) M.tim = daftar.find(x => kecil(x) === kecil(tim)) || M.tim;
  const depan = R.filter(j => j.d.slice(0, 7) === M.bulan && j.d >= t);
  M.baris = depan.filter(j => kecil(j.tim) === kecil(M.tim));
  const semua = new Set(anggota(M.tim).map(m => kecil(m.n)));
  M.baris.forEach(j => j.org.forEach(o => { if (o.k !== 'SD') semua.add(o.n); }));
  M.orang = [...semua].map(n => ({ n: n, j: depan.filter(j => posisiDi(j, n).length) }));
  const ada = M.orang.filter(o => o.j.length), tanpa = M.orang.filter(o => !o.j.length), kosong = M.baris.filter(j => j.st !== 'lengkap');
  lembar(judulL('Monthly Reminder', 'Tap the chat icon to send, or a name to see the message.') +
    '<div class="barisan" style="margin-bottom:8px"><h2>' + namaBulan(M.bulan) + '</h2><button class="bulat kecil" data-a="bulanR" data-x="-1" aria-label="Previous month"' + (M.bulan <= t.slice(0, 7) ? ' disabled' : '') + '>' + ik('kiriK') + '</button><button class="bulat kecil" data-a="bulanR" data-x="1" aria-label="Next month">' + ik('kananK') + '</button></div>' +
    '<select id="timR" aria-label="Team">' + opsi(daftar, M.tim) + '</select>' +
    (kosong.length ? '<div class="salah" style="margin:8px 0 0">' + byk(kosong.length, 'service') + ' for this team not complete yet: ' + kosong.map(j => fTgl(j.d) + ' (' + esc(j.ibadah) + ')').join(', ') + '. Complete them first so every member gets a reminder.</div>' : '') +
    (M.baris.length ? '<button class="banner" data-a="grupR" style="margin:8px 0 0"><span class="ic">' + ik('tim') + '</span><b>Message for the team group</b>' + ik('kananK') + '</button>' : '') +
    '<h2 class="sub">By member <span>' + (ada.length ? ada.filter(o => dikirim[kunciKirim(o.n)]).length + ' of ' + ada.length + ' opened' : '') + '</span></h2>' +
    (ada.length ? '<div class="daftar">' + ada.map(o => { const ya = dikirim[kunciKirim(o.n)];
      return '<div class="item orangR"><button class="bukaR" data-a="orangR" data-n="' + esc(o.n) + '"><span class="ava' + (ya ? ' aktif' : '') + '">' + (ya ? ik('centang') : esc(inisial(nama(o.n)))) + '</span><span class="isi"><h3>' + esc(nama(o.n)) + '</h3>' +
        o.j.map(j => '<small>' + fTgl(j.d) + ' · ' + esc(j.ibadah) + ' · ' + esc(posisiDi(j, o.n).join(', ')) + '</small>').join('') + (D.hp.get(o.n) ? '' : '<small class="bentrok">No phone number</small>') + '</span></button><a class="bulat kecil kirimR' + (D.hp.get(o.n) ? ' aksen' : '') + '" target="_blank" rel="noopener" data-a="tandai" data-n="' + esc(o.n) + '" href="' + esc(waUrl(pesanOrang(o), o.n)) + '" aria-label="Send WhatsApp to ' + esc(nama(o.n)) + '" title="Send WhatsApp">' + ik('pesan') + '</a></div>'; }).join('') + '</div>' : '<div class="hampa">No one on this team is scheduled yet.</div>') +
    (tanpa.length ? '<p class="mute ketT" style="margin-top:10px">Not scheduled: ' + esc(tanpa.map(o => rapi(o.n)).join(', ')) + '</p>' : '') +
    '<button class="tbl" data-a="ubahTpl" style="margin-top:10px">' + ik('pena') + 'Edit Message Template</button>');
}
function lPesan(judul, ket, pesan, n) {
  T = { j: { b: 0 }, n: '', pesan: pesan };
  lembar(judulL(judul, ket) + '<p class="pesanT">' + esc(pesan) + '</p><a class="tbl utama" target="_blank" rel="noopener" data-a="tandai" data-n="' + esc(n || '') + '" href="' + esc(waUrl(pesan, n)) + '">Send on WhatsApp</a><p class="mute ketT">' + (n ? ketWa(n) : 'Pick the team group in WhatsApp.') + '</p>' +
    '<div class="aksi" style="margin-top:8px"><button class="tbl" data-a="reminder">' + ik('kiriK') + 'Back</button><button class="tbl" data-a="salin" data-n="' + esc(n || '') + '">' + ik('salin') + 'Copy Message</button></div>');
}
function tandai(n) { if (!n) return; dikirim[kunciKirim(n)] = 1; lokal.tulis('jp_kirim', JSON.stringify(dikirim)); }
function lTemplate() {
  lembar(judulL('Message Template', 'Applies to every member. Saved in this browser.') + '<div id="galat"></div><textarea id="tpl" rows="12" aria-label="Template text">' + esc(tpl) + '</textarea>' +
    '<p class="mute ketT">Filled in automatically: <b>{nama}</b> member name, <b>{bulan}</b> month, <b>{jadwal}</b> their schedule. Text between *asterisks* is bold in WhatsApp.</p>' +
    '<button class="tbl utama" data-a="simpanTpl">Save Template</button><div class="aksi" style="margin-top:8px"><button class="tbl" data-a="reminder">' + ik('kiriK') + 'Back</button><button class="tbl" data-a="bawaanTpl">Use Default</button></div>', '#tpl');
}

/* ---------- reminder WA per jadwal, dikirim oleh SC ---------- */
/** Admin, SD, dan SC tim ini. SC yang tertulis di jadwal juga boleh, walau itu tim lain. */
const bolehIngatkan = j => admin() || sd() || (sc() && (timSaya(j.tim) || j.saya.includes('SC')));
const tombolIngatkan = j => j.d && j.d >= hariIni() && bolehIngatkan(j) && penerima(j).length ? '<button class="ubin" data-a="ingatkan" data-x="' + j.b + '">' + ik('pesan') + 'WA Reminder</button>' : '';
/** Semua yang bertugas selain pengirim; SD ditaruh terakhir. */
const penerima = j => [...new Set(j.org.filter(o => o.k !== 'SD').concat(j.org).map(o => o.n))].filter(n => n !== kecil(D.user.nama));
const kunciJ = (j, n) => [j.d, j.gl, j.ibadah, n].join('|');
const rincianJ = j => '*' + fPanjang(j.d) + '*\n' + j.ibadah + ' - ' + j.gl + (j.tim ? '\n' + j.tim : '');
const pesanJ = (j, n) => 'Shalom ' + rapi(n) + '!\n\nMengingatkan jadwal pelayanan kamu:\n\n' + rincianJ(j) + '\nPosisi: ' + posisiDi(j, n).join(', ') +
  '\n\nMohon balas pesan ini untuk konfirmasi. Kalau berhalangan, kabari secepatnya supaya bisa dicarikan pengganti.\n\nTerima kasih, Tuhan Yesus memberkati!';
const pesanJGrup = j => 'Shalom semua! Mengingatkan jadwal pelayanan kita:\n\n' + rincianJ(j) + '\n\n' + D.kolom.slice(4).filter(k => j.v[kol(k)]).map(k => k + ': ' + j.v[kol(k)]).join('\n') +
  '\n\nMohon konfirmasi kehadirannya. Kalau berhalangan, kabari secepatnya ya. Tuhan Yesus memberkati!';

function lIngatkan(b) {
  const j = cariBaris(b); if (!j) return;
  const a = penerima(j), sudah = a.filter(n => dikirim[kunciJ(j, n)]).length, kosong = D.wajib.filter(k => !j.v[kol(k)]);
  lembar(judulL('Send Reminder', 'Tap the chat icon to open WhatsApp for each person.') +
    '<div class="asalT"><b>' + fTgl(j.d, true) + '</b><small>' + esc(j.ibadah) + ' · ' + esc(j.gl) + (j.tim ? ' · ' + esc(j.tim) : '') + '</small></div>' +
    (kosong.length ? '<div class="salah" style="margin:0 0 8px">Not filled: ' + esc(kosong.join(', ')) + '.</div>' : '') +
    '<button class="banner" data-a="ingatGrup" data-x="' + j.b + '" style="margin:0"><span class="ic">' + ik('tim') + '</span><b>Message for the team group</b>' + ik('kananK') + '</button>' +
    '<h2 class="sub">Serving <span>' + sudah + ' of ' + a.length + ' opened</span></h2><div class="daftar">' + a.map(n => {
      const ya = dikirim[kunciJ(j, n)], hp = D.hp.get(n);
      return '<div class="item"><button class="bukaR" data-a="ingatLihat" data-x="' + j.b + '" data-n="' + esc(n) + '"><span class="ava' + (ya ? ' aktif' : '') + '">' + (ya ? ik('centang') : esc(inisial(nama(n)))) + '</span><span class="isi"><h3>' + esc(nama(n)) + '</h3><small>' + esc(posisiDi(j, n).join(', ')) + '</small>' + (hp ? '' : '<small class="bentrok">No phone number</small>') + '</span></button>' +
        '<a class="bulat kecil kirimR' + (hp ? ' aksen' : '') + '" target="_blank" rel="noopener" data-a="ingatKirim" data-x="' + j.b + '" data-n="' + esc(n) + '" href="' + esc(waUrl(pesanJ(j, n), n)) + '" aria-label="Send WhatsApp to ' + esc(nama(n)) + '" title="Send WhatsApp">' + ik('pesan') + '</a></div>';
    }).join('') + '</div>');
}
function lIngatPesan(j, n) {
  T = { j: { b: 0 }, n: '', pesan: n ? pesanJ(j, n) : pesanJGrup(j) };
  lembar(judulL(n ? esc(nama(n)) : 'Group Message', fTgl(j.d, true) + ' · ' + esc(j.ibadah)) + '<p class="pesanT">' + esc(T.pesan) + '</p><a class="tbl utama" target="_blank" rel="noopener" data-a="ingatKirim" data-x="' + j.b + '" data-n="' + esc(n || '') + '" href="' + esc(waUrl(T.pesan, n)) + '">Send on WhatsApp</a>' +
    '<p class="mute ketT">' + (n ? ketWa(n) : 'Pick the team group in WhatsApp.') + '</p><div class="aksi"><button class="tbl" data-a="ingatkan" data-x="' + j.b + '">' + ik('kiriK') + 'Back</button><button class="tbl" data-a="salin">' + ik('salin') + 'Copy Message</button></div>');
}

/* ---------- antrean pesan WhatsApp ---------- */
let W = null; // { data, q, semua }
const orangWa = () => [...kelompok(W.data, x => kecil(x.nama))].map(([n, x]) => ({ n: n, nama: x[0].nama, tim: x[0].tim, x: x, push: x[0].push }));
function pesanWa(o) {
  return 'Shalom ' + rapi(kecil(o.nama)) + '!\n\n' + o.x.map(x => '*' + x.judul + '*\n' + x.isi).join('\n\n') +
    '\n\nMohon balas pesan ini untuk konfirmasi. Kalau berhalangan, kabari secepatnya ya. Terima kasih, Tuhan Yesus memberkati!';
}
async function lWa() {
  if (!W) {
    lembar(judulL('WA Messages') + '<div class="hampa">Loading…</div>');
    try { W = { data: await panggil('wa'), q: '', semua: false }; }
    catch (e) { if (e.kode !== 'LOGIN') lembar(judulL('WA Messages') + '<div class="salah">' + esc(e.message) + '</div>'); return; }
    if (!$('.lembar')) { W = null; return; }
  }
  const a = orangWa(), push = a.filter(o => o.push).length;
  lembar(judulL('WA Messages', 'New schedules, changes, and reminders not sent yet.') +
    (a.length > 6 ? '<input id="qW" type="search" placeholder="Filter by name or team" aria-label="Filter by name or team" autocomplete="off" value="' + esc(W.q) + '">' : '') +
    (push ? '<div class="pil pilT" style="margin-top:8px"><button data-a="waSemua" aria-pressed="' + W.semua + '">Also show people already notified (' + push + ')</button></div>' : '') + '<div id="hW"></div>');
  isiWa();
}
function isiWa() {
  const q = kecil(W.q), a = orangWa().filter(o => (W.semua || !o.push) && (!q || o.n.includes(q) || kecil(o.tim).includes(q)));
  $('#hW').innerHTML = a.length ? '<h2 class="sub">Waiting <span>' + byk(a.length, 'person', 'people') + '</span></h2><div class="daftar">' + a.slice(0, 60).map(o =>
    '<div class="item"><button class="bukaR" data-a="waLihat" data-n="' + esc(o.n) + '"><span class="ava">' + esc(inisial(o.nama)) + '</span><span class="isi"><h3>' + esc(o.nama) + '</h3>' +
      o.x.map(x => '<small>' + esc(x.judul) + ': ' + esc(x.isi.split('\n')[0]) + (x.isi.includes('\n') ? ' …' : '') + '</small>').join('') + (D.hp.get(o.n) ? '' : '<small class="bentrok">No phone number</small>') + '</span></button>' +
      '<a class="bulat kecil kirimR' + (D.hp.get(o.n) ? ' aksen' : '') + '" target="_blank" rel="noopener" data-a="waKirim" data-n="' + esc(o.n) + '" href="' + esc(waUrl(pesanWa(o), o.n)) + '" aria-label="Send WhatsApp to ' + esc(o.nama) + '" title="Send WhatsApp">' + ik('pesan') + '</a></div>').join('') + '</div>' +
    (a.length > 60 ? '<p class="mute ketT">Showing 60 of ' + a.length + '.</p>' : '') +
    '<button class="tbl" data-a="waBersih" style="margin-top:10px">' + (q ? 'Skip these ' + a.length + ' results' : 'Skip all') + '</button>'
    : '<div class="hampa" style="margin-top:8px">' + (q ? 'No results.' : 'No messages waiting. Schedule changes appear here within a few minutes.') + '</div>';
}
/** Tandai di server supaya Admin, SD, atau SC lain tidak mengirim pesan yang sama. */
function selesaiWa(orang, lewati) {
  const id = orang.flatMap(o => o.x.map(x => x.id)), s = new Set(id);
  W.data = W.data.filter(x => !s.has(x.id));
  D.waBaru = orangWa().filter(o => !o.push).length;
  gambar();
  return panggil('waTandai', { id: id, lewati: !!lewati }).catch(e => { if (e.kode !== 'LOGIN') kabar('Mark not saved: ' + e.message); });
}
const cariWa = n => orangWa().find(o => o.n === n);


/* ---------- form jadwal ---------- */
const opsi = (a, pilih) => a.map(x => '<option' + (x === pilih ? ' selected' : '') + '>' + esc(x) + '</option>').join('');
const dl = (id, a) => '<datalist id="' + id + '">' + a.map(x => '<option value="' + esc(x) + '"></option>').join('') + '</datalist>';

function lForm(b) {
  const kunci = sc() ? ' disabled' : '';
  const j = b ? cariBaris(b) : null, v = j ? j.v : D.kolom.slice(1).map(() => '');
  const d = j ? j.d : (S.hari >= hariIni() ? S.hari : hariIni());
  const gl = v[0] || (j ? '' : S.gl);
  const timOps = semuaTim() ? null : unik(timku());
  const glOps = daftarGL(); if (gl && !glOps.includes(gl)) glOps.push(gl);
  const inTim = timOps
    ? '<select name="k3" required' + kunci + '>' + (timOps.length > 1 && !j ? '<option value="">Choose team</option>' : '') + opsi(timOps, timOps.find(t => kecil(t) === kecil(v[2]))) + '</select>'
    : '<input name="k3" list="dlTim" value="' + esc(v[2]) + '" autocomplete="off" placeholder="Choose or type a team">' + dl('dlTim', daftarTim());
  lembar(judulL(j ? 'Edit Schedule' : 'Add Schedule', j ? esc(j.ibadah) + ' · ' + esc(j.gl) : '') +
    '<form id="fJadwal" data-b="' + (j ? j.b : '') + '" data-h="' + (j ? j.h : '') + '" autocomplete="off"><div id="galat"></div>' +
    '<div class="dua"><label><span>Date</span><input type="date" name="k0"' + (kunci ? '' : ' required') + ' value="' + d + '"' + kunci + '></label>' +
    '<label><span>Local church</span><select name="k1" required' + kunci + '><option value="">Choose church</option>' + opsi(glOps, gl) + '</select></label></div>' +
    '<label><span>Service</span><input name="k2" list="dlIbadah" required value="' + esc(v[1]) + '"' + kunci + ' placeholder="Choose or type a service"></label>' + dl('dlIbadah', unik(D.jadwal.map(x => x.ibadah))) +
    '<label><span>Team</span>' + inTim + '</label><h2 class="sub">Positions</h2><div class="dua">' +
    D.kolom.slice(4).map((k, i) => '<label><span>' + k + '</span><input name="k' + (i + 4) + '" list="' + (k === 'SD' ? 'dlSD' : k === 'SC' ? 'dlSC' : 'dlNama') + '" value="' + esc(v[i + 3]) + '" maxlength="150" data-nama' + (k === 'SD' && kunci ? ' placeholder="Not set"' + kunci : ' placeholder="Type a name"') + '><small class="bentrok"></small></label>').join('') + '</div>' +
    '<datalist id="dlSD"></datalist><datalist id="dlSC"></datalist><datalist id="dlNama"></datalist>' +
    '<div class="kunciB">' + (j && admin() ? '<button class="tbl bahaya" type="button" data-a="hapus">Delete Schedule</button>' : '') + '<button class="tbl utama" type="submit">Save</button></div></form>');
  isiSaran();
  cekForm();
}
function isiSaran() {
  const f = $('#fJadwal');
  [['dlSD', 'SD'], ['dlSC', 'SC'], ['dlNama', '']].forEach(([id, p]) => {
    $('#' + id).innerHTML = saranNama(p, f.k3.value, f.k1.value).map(([n, k]) => '<option value="' + esc(n) + '">' + esc(k) + '</option>').join('');
  });
}
function cekForm() {
  const f = $('#fJadwal'); if (!f) return;
  f.querySelectorAll('[data-nama]').forEach(i => { const c = i.value && cutiDi(kecil(i.value), f.k0.value); i.nextElementSibling.textContent = [c && teksCuti(c), teksBentrok(bentrok(i.value, f.k0.value, +f.dataset.b))].filter(Boolean).join('. '); });
}
const galatForm = m => { $('#galat').innerHTML = '<div class="salah" role="alert">' + esc(m) + '</div>'; $('.lembar').scrollTop = 0; };

async function kirim(f, sibuk, kerja) {
  const t = $('[type=submit]', f), lama = t.textContent, semua = f.querySelectorAll('button');
  t.textContent = sibuk; semua.forEach(x => x.disabled = true);
  try { await kerja(); }
  catch (e) {
    if (e.kode === 'LOGIN') return;
    if (e.kode === 'KONFLIK') { tutupLembar(); kabar(e.message); return muat(true); }
    if (f.isConnected) { t.textContent = lama; semua.forEach(x => x.disabled = false); galatForm(e.message); }
  }
}
function pasang(j) {
  D.jadwal = D.jadwal.filter(x => x.b !== j.b).concat(j); olah();
  if (j.d) { S.hari = j.d; S.bulan = j.d.slice(0, 7); }
  gambar();
}

/* ---------- form user ---------- */
const KET_PERAN = {
  'PIC CPro': 'Approves leave. Sees all teams, and edits schedules for the teams chosen below or “All teams”.',
  'Admin': 'Full access to all schedules and users. Team is optional.',
  'Service Director': 'Sees all teams. Edits schedules for the teams chosen below, or “All teams”.',
  'Service Coordinator': 'Fills positions for their team. A team is required.',
  'Member': 'Only sees their local church’s schedules and their own.'
};
function lUser(email, isi) { // isi: { n, p, t, db } sebagai nilai awal; db = anggota database yang belum punya akun
  const u = email ? users.find(x => x.email === email) : null; isi = isi || {};
  const punya = u ? u.tim : isi.t || [], peran = isi.p || (u ? u.peran : 'Member');
  const hp = u ? u.hp : D.hp.get(kecil(isi.n || '')), hpMati = !bisaHp(), uMati = !users.some(x => 'ultah' in x), lahir = u ? u.ultah : ((D.ultah || []).find(x => kecil(x.n) === kecil(isi.n || '')) || {}).u;
  lembar(judulL(u ? 'Edit Access' : 'Add User', u ? '' : isi.db ? 'Leave the email blank to save only the phone number or birthday.' : 'They can sign in with this Gmail right away.') + '<form id="fUser" data-baru="' + (u ? '' : 1) + '"' + (isi.db && !hpMati ? ' data-db="1"' : '') + '><div id="galat"></div>' +
    '<label><span>Google email</span><input name="email" type="email"' + (isi.db && !hpMati ? '' : ' required') + ' value="' + esc(u ? u.email : '') + '"' + (u ? ' readonly' : '') + ' placeholder="name@gmail.com"></label>' +
    '<label><span>Name</span><input name="nama" list="dlAnggota" autocomplete="off" required maxlength="100" value="' + esc(u ? u.nama : isi.n || '') + '"' + (isi.db ? ' readonly' : '') + '></label>' +
    '<label><span>Phone (WhatsApp)</span><input name="hp" type="tel" inputmode="tel" autocomplete="off" maxlength="25" placeholder="0812 3456 7890" value="' + esc(fHp(hp)) + '"' + (hpMati ? ' disabled' : '') + '></label>' + (hpMati ? '<p class="mute ketT">Phone can be added after the latest Code.gs and UserAccess.gs are installed.</p>' : '') + (uMati ? '' : pilihUltah(lahir)) +
    '<div class="dua"><label><span>Role</span><select name="peran">' + opsi(D.peran || ['Service Director', 'Admin'], peran) + '</select></label>' +
    '<label><span>Status</span><select name="aktif">' + opsi(['Active', 'Inactive'], !u || u.aktif ? 'Active' : 'Inactive') + '</select></label></div>' +
    '<p class="mute ketT" id="ketPeran">' + (KET_PERAN[peran] || '') + '</p><label style="margin-bottom:6px"><span>Team</span><input type="search" id="saringTim" placeholder="Filter teams"></label><div class="centang">' +
    [SEMUA].concat(unik(daftarTim().concat(punya)).filter(t => kecil(t) !== kecil(SEMUA))).map(t => '<label data-t="' + esc(kecil(t)) + '"><input type="checkbox" name="tim" value="' + esc(t) + '"' + (punya.some(p => kecil(p) === kecil(t)) ? ' checked' : '') + '><b>' + esc(nTim(t)) + '</b></label>').join('') +
    '</div>' + dl('dlAnggota', unik(D.member.map(m => m.n))) + '<div class="kunciB"><button class="tbl utama" type="submit">Save</button></div></form>', u ? '[name=nama]' : '[name=email]');
}

/* ---------- interaksi ---------- */
let tKabar, urungkan = null;
function kabar(m, batal) { urungkan = batal || null; $('#kabar').innerHTML = '<div class="toast">' + esc(m) + (batal ? '<button data-a="urung">Undo</button>' : '') + '</div>'; clearTimeout(tKabar); tKabar = setTimeout(() => $('#kabar').innerHTML = '', batal ? 8000 : 4500); }
const ingatSaring = () => lokal.tulis('jp_saring', S.lihat + '|' + S.gl);
const pindah = h => { S.hal = h; gambar(); scrollTo(0, 0); };

const AKSI = {
  hal: x => { if (x === 'cuti' || x === 'putusan') { C = null; S.put = 'perlu'; } if (x === 'sop') Q = null; pindah(x); },
  tema: x => { TEMA.pilih(x); gambar(); },
  gantiTema: () => { TEMA.pilih(TEMA.gelap() ? 'terang' : 'gelap'); gambar(); },
  tukar: (x, el) => { if (T && T.j.b !== +x) T = null; lTukar(x, el.dataset.n); },
  tabT: x => { T.tab = x; lTukar(T.j.b, T.n); },
  semuaT: () => { T.semua = !T.semua; lTukar(T.j.b, T.n); },
  pilihT: (x, el) => lPilih(el.dataset.n, x),
  isi: (x, el) => lIsi(x, el.dataset.k),
  pilihOrang: (x, el) => pilihOrang(el.dataset.n, el),
  terapkan: async (b, el) => {
    if (!el.dataset.yakin) { el.dataset.yakin = 1; el.textContent = 'Tap again to change the schedule'; return; }
    const j = cariBaris(T.j.b), x = b ? cariBaris(b) : null, dari = T.n, ke = el.dataset.n;
    const kedua = x ? gantiDi(x, ke, dari) : null; // dihitung sebelum ada yang berubah
    el.disabled = true; el.textContent = 'Saving…';
    try { await simpanSel(j, gantiDi(j, dari, ke)); } catch (e) { el.disabled = false; el.textContent = 'Try Again'; return gagalSimpan(e); }
    if (x) { try { await simpanSel(cariBaris(x.b), kedua); } catch (e) {
      if (e.kode === 'LOGIN') return;
      lDetail(x.b); return kabar('Only partly done: ' + fTgl(j.d) + ' was updated, ' + fTgl(x.d) + ' was not. Replace ' + nama(ke) + ' in this schedule. (' + e.message + ')');
    } }
    T = null; lDetail(j.b); kabar(x ? 'Both schedules swapped.' : nama(ke) + ' has replaced ' + nama(dari) + '.');
  },
  lihat: x => { S.lihat = x; ingatSaring(); gambar(); },
  lebih: () => { S.batas += 30; gambar(); },
  bersihkan: () => { S.gl = S.tim = S.st = ''; S.batas = 30; ingatSaring(); gambar(); },
  rusak: () => lRusak(),
  urung: () => { const f = urungkan; urungkan = null; $('#kabar').innerHTML = ''; if (f) f(); },
  ingatkan: x => lIngatkan(x),
  ingatGrup: x => lIngatPesan(cariBaris(x)),
  ingatLihat: (x, el) => lIngatPesan(cariBaris(x), el.dataset.n),
  ingatKirim: (x, el) => {
    const n = el.dataset.n; if (!n) return;
    dikirim[kunciJ(cariBaris(x), n)] = 1; lokal.tulis('jp_kirim', JSON.stringify(dikirim));
    setTimeout(() => { if ($('.lembar')) { const y = $('.lembar').scrollTop; lIngatkan(x); $('.lembar').scrollTop = y; } }, 300); // biarkan WhatsApp terbuka dulu
  },
  wa: () => { W = null; lWa(); },
  waKembali: () => lWa(),
  waSemua: () => { W.semua = !W.semua; lWa(); },
  waLihat: (x, el) => {
    const o = cariWa(el.dataset.n); T = { j: { b: 0 }, n: '', pesan: pesanWa(o) };
    lembar(judulL(esc(o.nama), esc(o.tim)) + '<p class="pesanT">' + esc(T.pesan) + '</p><a class="tbl utama" target="_blank" rel="noopener" data-a="waKirim" data-n="' + esc(o.n) + '" href="' + esc(waUrl(T.pesan, o.n)) + '">Send on WhatsApp</a><p class="mute ketT">' + ketWa(o.n) + '</p>' +
      '<div class="aksi"><button class="tbl" data-a="waKembali">' + ik('kiriK') + 'Back</button><button class="tbl" data-a="salin">' + ik('salin') + 'Copy</button><button class="tbl" data-a="waLewati" data-n="' + esc(o.n) + '">Skip</button></div>');
  },
  waKirim: (x, el) => { const o = cariWa(el.dataset.n); setTimeout(() => { if (o && W) { selesaiWa([o]); if ($('.lembar')) { const y = $('.lembar').scrollTop; lWa(); $('.lembar').scrollTop = y; } } }, 300); },
  waLewati: (x, el) => { selesaiWa([cariWa(el.dataset.n)], true); lWa(); },
  waBersih: (x, el) => {
    if (!el.dataset.yakin) { el.dataset.yakin = 1; el.textContent = 'Tap again. These messages won’t be sent'; return; }
    const q = kecil(W.q); selesaiWa(orangWa().filter(o => (W.semua || !o.push) && (!q || o.n.includes(q) || kecil(o.tim).includes(q))), true); W.q = ''; lWa();
  },
  reminder: x => lReminder(x),
  bulanR: x => { const p = M.bulan.split('-'); M.bulan = iso(new Date(+p[0], p[1] - 1 + +x, 1)).slice(0, 7); lReminder(); },
  grupR: () => lPesan('Group Message', esc(M.tim) + ' · ' + namaBulan(M.bulan), pesanGrup()),
  orangR: (x, el) => { const o = M.orang.find(q => q.n === el.dataset.n); lPesan(esc(nama(o.n)), namaBulan(M.bulan) + ' · ' + byk(o.j.length, 'service'), pesanOrang(o), o.n); },
  tandai: (x, el) => { tandai(el.dataset.n); if (el.matches('.kirimR')) setTimeout(() => { if ($('#timR')) { const y = $('.lembar').scrollTop; lReminder(); $('.lembar').scrollTop = y; } }, 300); },
  ubahTpl: () => lTemplate(),
  simpanTpl: () => { const v = $('#tpl').value.trim(); if (!v.includes('{jadwal}')) return galatForm('The template must include {jadwal}, where the member’s schedule goes.'); tpl = v; lokal.tulis('jp_tpl', v === TPL_BAWAAN ? '' : v); lReminder(); kabar('Template saved.'); },
  bawaanTpl: () => { $('#tpl').value = TPL_BAWAAN; },
  salin: async (x, el) => { const ok = await salin(T.pesan); if (ok) tandai(el.dataset.n); kabar(ok ? 'Message copied.' : 'Couldn’t copy automatically. Press and hold the message text to copy it.'); },
  waktu: x => { S.waktu = x; gambar(); },
  bulan: x => { const p = S.bulan.split('-'); S.bulan = iso(new Date(+p[0], p[1] - 1 + +x, 1)).slice(0, 7); const f = (S.hal === 'jadwal' ? saring : saringGL)(R).find(j => j.d.slice(0, 7) === S.bulan); S.hari = f ? f.d : S.bulan + '-01'; gambar(); },
  hari: x => { S.hari = x; gambar(); },
  hariIni: () => { pilihHariAwal(); gambar(); },

  detail: x => lDetail(x),
  ubah: x => lForm(x),
  tambah: () => lForm(),
  cari: () => lCari(),
  belum: () => lDaftar('Incomplete', 'Next ' + jangka() + ' days. Open a schedule to fill its positions.', belumLengkap()),
  timDetail: x => lembar(isiTim(x, true)),
  user: x => lUser(x),
  orang: (x, el) => lOrang(el.dataset.n),
  ultahSemua: () => lUltah(),
  ucapkan: (x, el) => { dikirim[el.dataset.n] = 1; lokal.tulis('jp_kirim', JSON.stringify(dikirim)); setTimeout(() => { if (!D) return; if ($('.lembar')) lUltah(); gambar(); }, 300); },
  profilUltah: () => lProfilUltah(),
  siapkan: async (x, el) => {
    el.disabled = true; $('h3', el).textContent = 'Turning on…'; $('small', el).textContent = 'This can take up to a minute. Keep the app open.';
    try { await panggil('siapkan'); D.siap = true; gambar(); kabar('Automatic reminders are on.'); muat(true); }
    catch (e) { if (e.kode === 'LOGIN') return; gambar(); lembar(judulL('Not On Yet') + '<p>' + esc(e.message) + '</p>'); }
  },
  keCuti: () => AKSI.hal('cuti'),
  putTab: x => { S.put = x; gambar(); },
  lihatCuti: x => { const c = C.daftar.find(q => q.id === x); lembar(judulL('Leave Details') + kCuti(c, true)); },
  hariCuti: d => { const a = pilahCuti(), f = x => x.filter(c => c.a <= d && c.z >= d), ya = f(a.kini.concat(a.depan)), nanti = f(a.perlu.concat(a.proses));
    lembar(judulL(fTgl(d, true), byk(ya.length + nanti.length, 'person', 'people') + ' away') + (ya.length ? daftarAway('Approved', ya) : '') + (nanti.length ? '<h2 class="sub">Waiting for approval <span>' + nanti.length + '</span></h2><div class="daftar">' + nanti.map(c => '<button class="item" data-a="lihatCuti" data-x="' + esc(c.id) + '"><span class="ava" aria-hidden="true">' + esc(inisial(c.nama)) + '</span><span class="isi"><h3>' + esc(rapi(kecil(c.nama))) + (c.milik ? ' (You)' : '') + '</h3><small>' + fRentang(c.a, c.z) + ' · ' + byk(lamaCuti(c.a, c.z), 'day') + '</small></span>' + ik('kananK') + '</button>').join('') + '</div>' : '')); },
  cutiSegar: () => { C = null; gambar(); },
  cutiUlang: () => { C = null; gambar(); },
  cutiBaru: () => { if (C && C.rute) lCuti(); },
  cutiSetuju: x => lPutus(x, true),
  cutiTolak: x => lPutus(x, false),
  cutiBatal: async (x, el) => {
    if (!el.dataset.yakin) { el.dataset.yakin = 1; el.textContent = 'Tap again to cancel it'; return; }
    el.disabled = true;
    try { pakaiCuti(await panggil('cutiBatal', { id: x })); kabar('Leave cancelled.'); } catch (e) { if (e.kode !== 'LOGIN') { kabar(e.message); C = null; gambar(); } }
  },
  cutiIsi: () => lDaftar('People on leave', 'Open the schedule, then replace the person marked as on leave.', isiCuti()),
  profilHp: () => lProfilHp(),
  sopTab: x => { S.sop = x; gambar(); },
  sopBaru: () => lSop(),
  sopUbah: x => lSop(x),
  sopBuka: x => bukaSop(x),
  sopBagi: () => navigator.share({ files: [berkasSop] }).catch(() => {}),
  sopHapus: (x, el) => {
    if (!el.dataset.yakin) { el.dataset.yakin = 1; el.textContent = 'Tap again to delete'; return; }
    kirim($('#fSop'), 'Deleting…', async () => { Q = await panggil('sopHapus', { id: x }); tutupLembar(); gambar(); kabar('Deleted.'); });
  },
  profilEmail: () => lProfilEmail(),
  pilihTim: x => {
    if (!lebar()) return lembar(isiTim(x, true));
    S.timP = kecil(x); // hanya panel kanan yang digambar ulang, supaya posisi gulir daftar tidak lompat
    document.querySelectorAll('.barisT').forEach(e => kecil(e.dataset.x) === S.timP ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'));
    $('#panelT').innerHTML = isiTim(x); if ($('#panelT').getBoundingClientRect().top < 0) scrollTo(0, 0);
  },
  keStatus: x => { S.st = x; S.tim = ''; S.lihat = 'kalender'; const f = saring(R).filter(j => j.d.slice(0, 7) === S.bulan); if (f.length) S.hari = (f.find(j => j.d >= hariIni()) || f[0]).d; pindah('jadwal'); },
  userBaru: () => lUser(),
  userDari: (x, el) => { const m = D.member.filter(q => kecil(q.n) === el.dataset.n); lUser('', { db: true, n: m[0].n, p: m[0].p in KET_PERAN ? m[0].p : 'Member', t: unik(m.map(q => q.t)) }); },
  peranF: x => { S.peran = S.peran === x ? '' : x; gambar(); },
  akunF: x => { S.akun = x; gambar(); },
  tutup: () => tutupLembar(),
  segar: () => { kabar('Refreshing…'); muat(true).then(() => D && kabar('Everything is up to date.')); },
  muatUlang: () => muat(),
  keluar: () => { simpan(''); lokal.tulis('jp_saring', ''); D = null; users = null; M = null; T = null; W = null; C = null; Q = null; S = S0(); layarMasuk(); },
  loginSesi: async (x, el) => { el.disabled = true; try { simpan((await panggil('loginSesi')).token); muat(); } catch (e) { if (e.kode !== 'LOGIN') layarMasuk(e.message); } },
  hapus: (x, el) => {
    if (!el.dataset.yakin) { el.dataset.yakin = 1; el.textContent = 'Tap again to delete'; return; }
    const f = $('#fJadwal'), b = +f.dataset.b;
    kirim(f, 'Deleting…', async () => { await panggil('hapusJadwal', { baris: b, sidik: f.dataset.h }); D.jadwal = D.jadwal.filter(j => j.b !== b); olah(); tutupLembar(); gambar(); kabar('Schedule deleted.'); });
  }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  if (el.dataset.a === 'tirai') { if (e.target === el && !$('.lembar form')) tutupLembar(); return; }
  AKSI[el.dataset.a](el.dataset.x, el);
});
document.addEventListener('keydown', e => {
  const l = $('.lembar'); if (!l) return;
  if (e.key === 'Escape') return tutupLembar();
  if (e.key !== 'Tab') return;
  const f = [...l.querySelectorAll('button,input,select,textarea,a[href]')].filter(x => !x.disabled && x.offsetParent), a = f[0], z = f[f.length - 1];
  if (e.shiftKey && (document.activeElement === a || document.activeElement === l)) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
});
document.addEventListener('change', e => {
  if (e.target.matches('.peranU')) { e.target.disabled = true; return ubahPeran(e.target.dataset.e, e.target.value); }
  const n = e.target.dataset.s; if (!n) return;
  S[n] = e.target.value; S.batas = 30; ingatSaring();
  if (S.hal === 'jadwal') { // kalender ikut pindah ke jadwal terdekat yang cocok
    const f = saring(R); if (!f.some(j => j.d === S.hari)) { const x = f.find(j => j.d >= hariIni()); if (x) { S.hari = x.d; S.bulan = x.d.slice(0, 7); } }
  }
  gambar(); const el = $('[data-s=' + n + ']'); if (el) el.focus();
});
document.addEventListener('input', e => {
  if (e.target.matches('#fCuti [type=date]')) infoCuti();
  if (e.target.id === 'qSop') {
    const q = kecil(e.target.value); let n = 0;
    document.querySelectorAll('.barisS').forEach(b => { b.hidden = !b.dataset.t.includes(q); n += !b.hidden; });
    document.querySelectorAll('.grupS').forEach(g => { const k = g.querySelectorAll('.barisS:not([hidden])').length, e = $('h2 span', g); g.hidden = !k; if (e) e.textContent = k; });
    $('#nihilS').hidden = !!n;
  }
  if (e.target.id === 'qTim') {
    const q = kecil(e.target.value); let ada = 0;
    document.querySelectorAll('.grupT').forEach(g => { let n = 0; g.querySelectorAll('.barisT').forEach(b => { b.hidden = !b.dataset.t.includes(q); if (!b.hidden) n++; }); g.hidden = !n; ada += n; });
    $('#nihilT').hidden = ada > 0;
  }
  if (e.target.id === 'qI') { I.q = e.target.value; isiOrang(); }
  if (e.target.matches('#fJadwal [data-nama],#fJadwal [name=k0]')) cekForm();
  if (e.target.matches('#fJadwal [name=k3],#fJadwal [name=k1]')) isiSaran();
  if (e.target.matches('#fUser [name=peran]')) $('#ketPeran').textContent = KET_PERAN[e.target.value] || '';
  if (e.target.id === 'timR') lReminder(e.target.value);
  if (e.target.id === 'qW') { W.q = e.target.value; isiWa(); }
  if (e.target.id === 'qT') { T.q = e.target.value; isiTukar(); }
  if (e.target.id === 'saringUser') { const q = kecil(e.target.value); document.querySelectorAll('.barisU').forEach(l => l.hidden = !l.dataset.t.includes(q)); }
  if (e.target.matches('#fUser[data-baru="1"] [name=nama]')) { // isi peran dan tim dari database
    const c = D.member.filter(m => kecil(m.n) === kecil(e.target.value)), f = e.target.form;
    if (c.length && f.uh && !f.uh.value) { const x = (D.ultah || []).find(q => kecil(q.n) === kecil(e.target.value)); if (x) { f.uh.value = x.u.slice(3); f.ub.value = x.u.slice(0, 2); } }
    if (c.length && !f.hp.value && !f.hp.disabled) f.hp.value = fHp(D.hp.get(kecil(e.target.value)));
    if (c.length && [...f.peran.options].some(o => o.value === c[0].p)) {
      f.peran.value = c[0].p; $('#ketPeran').textContent = KET_PERAN[c[0].p] || '';
      f.querySelectorAll('[name=tim]').forEach(t => { t.checked = c.some(m => kecil(m.t) === kecil(t.value)); });
    }
  }
  if (e.target.id === 'saringTim') { const q = kecil(e.target.value); document.querySelectorAll('.centang label').forEach(l => l.hidden = !l.dataset.t.includes(q)); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'fJadwal') kirim(f, 'Saving…', async () => {
    const j = await panggil('simpanJadwal', { baris: f.dataset.b, sidik: f.dataset.h, nilai: D.kolom.map((k, i) => f['k' + i].value) });
    tutupLembar(); pasang(j); kabar('Schedule saved.');
  });
  if (f.id === 'fCuti') kirim(f, 'Sending…', async () => {
    const c = await panggil('cutiAjukan', { a: f.a.value, z: f.z.value, alasan: f.alasan.value });
    S.hal = 'cuti'; pakaiCuti(c); kabar('Request sent.');
  });
  if (f.id === 'fSop') kirim(f, 'Saving…', async () => {
    const b = f.file && f.file.files[0];
    if (b && b.size > 10485760) throw new Error('The file is larger than 10 MB. Compress it or add a link instead.');
    if (b) $('[type=submit]', f).textContent = 'Uploading…';
    Q = await panggil('sopSimpan', { id: f.dataset.id, jenis: f.dataset.j, judul: f.judul.value, isi: f.isi.value, kategori: f.kategori.value, link: f.link ? f.link.value : '', file: b ? { nama: b.name, data: await bacaFile(b) } : null });
    tutupLembar(); gambar(); kabar('Saved.');
  });
  if (f.id === 'fPutus') kirim(f, 'Saving…', async () => {
    pakaiCuti(await panggil('cutiPutus', { id: f.dataset.id, status: f.dataset.st, setuju: !!f.dataset.ya, catatan: f.catatan.value })); kabar(f.dataset.ya ? 'Leave approved.' : 'Leave declined.');
  });
  if (f.id === 'fUltah') kirim(f, 'Saving…', async () => {
    D.user.ultah = (await panggil('profilUltah', { ultah: nilaiUltah(f) })).ultah;
    tutupLembar(); gambar(); kabar(D.user.ultah ? 'Birthday saved.' : 'Birthday removed.');
  });
  if (f.id === 'fHp') kirim(f, 'Saving…', async () => {
    D.user.hp = (await panggil('profilHp', { hp: f.hp.value })).hp;
    tutupLembar(); gambar(); kabar(D.user.hp ? 'Phone number saved.' : 'Phone number removed.'); muat(true);
  });
  if (f.id === 'fEmail') kirim(f, 'Saving…', async () => {
    if (kecil(f.email.value) !== kecil(f.ulang.value)) throw new Error('The two emails don’t match. Check again.');
    emailBerganti(await panggil('profilEmail', { email: f.email.value }));
  });
  if (f.id === 'fUser') kirim(f, 'Saving…', async () => {
    const hanyaHp = f.dataset.db && !f.email.value.trim(), hp = f.hp.disabled ? {} : { hp: f.hp.value };
    if (f.uh) hp.ultah = nilaiUltah(f);
    if (hanyaHp && !f.hp.value.trim() && !hp.ultah && !D.hp.get(kecil(f.nama.value)) && !(D.ultah || []).some(x => kecil(x.n) === kecil(f.nama.value))) throw new Error('Add a phone number, birthday, or Google email.');
    users = hanyaHp ? await panggil('simpanHp', { ...hp, nama: f.nama.value }) : await panggil('simpanUser', { ...hp, baru: !!f.dataset.baru, email: f.email.value, nama: f.nama.value, peran: f.peran.value, aktif: f.aktif.value === 'Active', tim: [...f.querySelectorAll('[name=tim]:checked')].map(c => c.value) });
    tutupLembar(); gambar(); kabar(hanyaHp ? 'Saved.' : 'Access saved.');
    if (!f.hp.disabled || kecil(f.email.value) === kecil(D.user.email)) muat(true); // nomor, nama, atau tim berubah
  });
});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (D && !$('.lembar')) gambar(); });
matchMedia('(min-width:900px)').addEventListener('change', () => { if (D && S.hal === 'tim' && !$('.lembar')) gambar(); });
// Segarkan otomatis saat app dibuka lagi setelah lebih dari 2 menit.
document.addEventListener('visibilitychange', () => { if (!document.hidden && D && !$('.lembar') && Date.now() - dimuat > 120000) muat(true); });
