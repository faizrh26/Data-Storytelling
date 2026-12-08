export default function FooterNote() {
  return (
    <footer className="footer-note">
      Sumber: Dataset <strong>sintetis</strong>, diturunkan dari PHI Minimart (dump MySQL 2009, 3 cabang aktif, 1 tahun). Skala sedang: 6,63 jt struk / 21,49 jt baris penjualan (2008–2012). Nama produk generik, tanpa merek dagang asli. Agregat pra-hitung dari Parquet via Python; audit EDA di <code>eda_phi_minimart.ipynb</code>.
    </footer>
  );
}
