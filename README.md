# Jadwal Pelayanan (PWA)

Tampilan aplikasi jadwal pelayanan. Data dan hak akses tetap diatur oleh Google Sheet dan Apps Script; repo ini tidak berisi jadwal, nama, nomor HP, atau kunci rahasia.

## Menyambungkan

1. **Apps Script**: pasang `Code.gs` terbaru, lalu **Deploy > New deployment > Web app** dengan *Execute as: Me* dan *Who has access: Anyone*.
2. **`config.js`**: isi `API_URL` dengan URL `/exec` dari deployment itu.
3. **Google Cloud > Clients** (tipe Web application): tambahkan alamat GitHub Pages ini, termasuk garis miring di akhir, ke **Authorized redirect URIs**.
4. **Apps Script > Project Settings > Script Properties**: isi `OAUTH_CLIENT_ID` dengan Client ID. Client secret tidak dibutuhkan untuk PWA.

## Berkas

| Berkas | Isi |
|---|---|
| `config.js` | Alamat server |
| `app.js`, `style.css` | Tampilan dan logika |
| `pwa.js`, `pwa.css` | Login Google, mode offline, pemasangan |
| `sw.js` | Service worker. Naikkan `VERSI` di sini dan `?v=` di `index.html` setiap kali berkas berubah |

Font Inter dan Instrument Serif berlisensi SIL OFL (lihat folder `fonts`).
