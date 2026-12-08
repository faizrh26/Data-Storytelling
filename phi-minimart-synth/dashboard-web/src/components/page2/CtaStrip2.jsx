import jam24 from '../../data/jam_24h.json';

export default function CtaStrip2() {
  const rows = jam24.rows || [];
  const totalMalam = rows.reduce((s, r) => s + (r.malam || 0), 0);
  const total = rows.reduce((s, r) => s + (r.malam || 0) + (r.siang || 0), 0);
  const pct = total ? (totalMalam / total * 100).toFixed(1) : '—';
  return (
    <section className="cta-strip" aria-label="Rekomendasi 2013 halaman 2">
      <h2>Ritme belanja → jadwal &amp; stok 2013</h2>
      <div className="cta-grid">
        <div className="cta-card">
          <strong>Shift malam toko 24 jam: {pct}%</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            {total ? `${totalMalam.toLocaleString('id-ID')} dari ${total.toLocaleString('id-ID')} struk toko 24 jam terjadi 22.00–06.00. Pertahankan kasir malam, jangan potong.` : 'Toko 24 jam terbukti menampung transaksi malam.'}
          </p>
        </div>
        <div className="cta-card">
          <strong>Promo gajian 25–28 &amp; akhir pekan</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Jadwalkan bundel &amp; stok segar pada siklus gaji dan Sabtu–Minggu, bukan di awal bulan.
          </p>
        </div>
        <div className="cta-card">
          <strong>Siapkan stok musiman 6 minggu sebelumnya</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Kurma/Sirup untuk Ramadan, Alat Tulis untuk tahun ajaran baru, Buah mengikuti musim. Lebaran/Natal: raup H-14 s.d. H-1, tutup/logistik pada H=0.
          </p>
        </div>
      </div>
    </section>
  );
}
