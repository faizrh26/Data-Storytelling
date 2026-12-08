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
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-accent)' }}>Rp 5,46 M/cabang</div>
          <strong style={{ display: 'block', marginTop: 4, fontSize: 14 }}>Prioritaskan gerai baru di Kalimantan</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 14, color: 'var(--color-text)', lineHeight: 1.5 }}>
            <li>Alokasikan pembukaan toko ke kota komoditas, di atas Jawa (Rp 4,22 M).</li>
            <li>Evaluasi gerai Sulawesi (Rp 3,12 M) dan NTT (Rp 3,05 M) sebelum tambah unit.</li>
          </ul>
        </div>
        <div className="cta-card">
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-accent)' }}>12.00 · 18.00 · 20.00</div>
          <strong style={{ display: 'block', marginTop: 4, fontSize: 14 }}>Atur shift kasir mengikuti tiga jam puncak</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 14, color: 'var(--color-text)', lineHeight: 1.5 }}>
            <li>Tambah kasir Perkantoran pukul 12.00, Perumahan &amp; Kawasan pukul 18.00, Wisata pukul 20.00.</li>
            <li>Pertahankan shift malam di gerai 24 jam ({pct}% transaksi pukul 22.00-06.00).</li>
          </ul>
        </div>
        <div className="cta-card">
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-accent)' }}>Indeks 247 · Juli-Agustus</div>
          <strong style={{ display: 'block', marginTop: 4, fontSize: 14 }}>Naikkan margin keranjang dan stok Juli-Agustus</strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 14, color: 'var(--color-text)', lineHeight: 1.5 }}>
            <li>Tempatkan Makanan Ringan (24,0%) di dekat Bahan Pokok &amp; Masak (10,3%).</li>
            <li>Tambah stok Kurma, Sirup, dan Alat Tulis mulai pertengahan Mei.</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
