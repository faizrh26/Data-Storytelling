export default function CtaStrip() {
  return (
    <section className="cta-strip" aria-label="Rekomendasi 2013">
      <h2>Keputusan 2013 — dari bukti ke aksi</h2>
      <div className="cta-grid">
        <div className="cta-card">
          <strong>1. Ekspansi luar Jawa</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Prioritaskan Kalimantan &amp; Sulawesi: omzet per cabang tertinggi. Jawa sudah jenuh pada perumahan &amp; perkantoran.
          </p>
        </div>
        <div className="cta-card">
          <strong>2. Shift dinamis per profil lokasi</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Sesuaikan jam ramai per profil (puncak 12 / 18 / 20). Jaga shift malam toko 24 jam — 14,4% transaksi terjadi 22–06.
          </p>
        </div>
        <div className="cta-card">
          <strong>3. Cross-merchandising &amp; pendorong margin</strong>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--color-muted)' }}>
            Pasangkan Bahan Pokok (traffic) + Makanan Ringan (volume) di ujung lorong, beri ruang rak musiman Kurma/Sirup &amp; Alat Tulis.
          </p>
        </div>
      </div>
    </section>
  );
}
