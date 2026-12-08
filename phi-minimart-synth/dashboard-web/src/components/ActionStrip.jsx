import jam24 from '../data/jam_24h.json';

export default function ActionStrip() {
  const rows = jam24.rows || [];
  const totalMalam = rows.reduce((s, r) => s + (r.malam || 0), 0);
  const total = rows.reduce((s, r) => s + (r.malam || 0) + (r.siang || 0), 0);
  const pct = total ? (totalMalam / total * 100).toFixed(1) : '-';
  return (
    <section className="cta-strip" aria-label="Prioritas operasional 2013">
      <h2>Prioritas Operasional 2013</h2>
      <div className="cta-grid">
        <div className="cta-card">
          <strong>1. Ekspansi luar Jawa, fokus Kalimantan</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Kalimantan mencatat omzet per cabang tertinggi (Rp 5,46 M pada 2012), di atas Jawa (Rp 4,22 M). Alokasikan pembukaan toko baru ke kota komoditas di Kalimantan sambil mengevaluasi produktivitas gerai Sulawesi (Rp 3,12 M) dan NTT (Rp 3,05 M).
          </p>
        </div>
        <div className="cta-card">
          <strong>2. Jadwal kasir per profil dan shift malam</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Sesuaikan puncak kasir dengan jam ramai masing-masing lokasi: pukul 12.00 di perkantoran, 18.00 di perumahan, dan 20.00 di area wisata. Di gerai 24 jam, {pct}% transaksi berlangsung pukul 22.00 hingga 06.00 sehingga shift malam perlu dipertahankan.
          </p>
        </div>
        <div className="cta-card">
          <strong>3. Bauran margin dan stok musiman</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Tempatkan Makanan Ringan (margin 24,0%) di dekat lorong Bahan Pokok &amp; Masak (margin 10,3%) untuk menaikkan laba per keranjang. Tambah stok Kurma, Sirup, dan Alat Tulis 6 minggu sebelum puncak Juni sampai Agustus, serta fokuskan promosi pada tanggal 25-28 dan akhir pekan.
          </p>
        </div>
      </div>
    </section>
  );
}
