/* Terang / gelap. Dijalankan sebelum halaman digambar supaya warnanya tidak berkedip. */
const TEMA = {
  baca() { try { return localStorage.getItem('jp_tema') || 'otomatis'; } catch (e) { return TEMA.kini || 'otomatis'; } },
  gelap() { const t = TEMA.baca(); return t === 'otomatis' ? matchMedia('(prefers-color-scheme:dark)').matches : t === 'gelap'; },
  pakai() {
    const g = TEMA.gelap(), m = document.querySelector('meta[name=theme-color]');
    document.documentElement.dataset.tema = g ? 'gelap' : 'terang';
    if (m) m.content = g ? '#0e1012' : '#eeeef2';
  },
  pilih(t) { TEMA.kini = t; try { localStorage.setItem('jp_tema', t); } catch (e) {} TEMA.pakai(); }
};
TEMA.pakai();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', TEMA.pakai);
