# DASHBOARD_BRIEF.md — Draft Brief PHI Minimart 2008–2012 (9 Key Findings, 2 Topik)

> Draft per Langkah 0 `DASHBOARD_GUIDE.md`. Finalisasi visual Power BI dilakukan setelah hasil EDA di `eda_phi_minimart.ipynb` tersedia.

## WHO
- **Audiens:** Direktur Operasional & Kepala Merchandising jaringan PHI Minimart (membuka dashboard pada tinjauan strategis/ekspansi 2013).
- **Istilah yang dipahami audiens:** omzet, laba kotor, margin %, *same-store* (12 cabang sejak 2008), *average ticket*, profil lokasi, shift kasir.

## WHAT
- **Action:** menentukan prioritas lokasi ekspansi 2013, menyesuaikan jam/shift kasir per profil lokasi, dan menyeimbangkan bauran kategori (traffic driver vs margin driver).
- **Mechanism:** dipresentasikan langsung di Power BI Desktop (2 halaman + interaksi slicer).
- **Tone:** analitis, objektif, berorientasi keputusan.

## HOW
Sumber: `phi-minimart-synth/output/sedang/powerbi/` (`fact_struk`, `fact_penjualan_2008..2012`, `dim_cabang`, `dim_produk`, `dim_karyawan`, `dim_tanggal`). Metrik inti:

| Metrik | Kolom sumber |
|---|---|
| Omzet | `SUM(fact_penjualan.subtotal)` |
| Laba Kotor | `SUM(fact_penjualan[jumlah_pembelian] × (harga_satuan − modal_satuan − biaya_satuan))` |
| Margin % | Laba Kotor / Omzet |
| Jumlah Struk | `COUNT(fact_struk.no_struk)` |
| Rata-rata Belanja/Struk | Omzet / Jumlah Struk |
| Omzet Same-Store (12 cabang 2008) | filter `dim_cabang.tgl_buka = "2008-01-01"` |
| Omzet Riil (harga konstan 2008) | `SUM(jumlah_pembelian × dim_produk.harga_dasar_2008)` |

## Big Idea (draft awal)
"Omzet PHI Minimart melesat 3,6× selama 2008–2012 terutama berkat ekspansi cabang dan ketahanan toko sensitif-krisis saat pemulihan, namun profitabilitas dan efisiensi operasional 2013 bergantung pada penyesuaian jam layanan per lokasi serta pergeseran bauran produk ke kategori bermargin tinggi yang tumbuh cepat."

## Cerita 3 Menit (draft)
(1) ringkasan 5 tahun; (2) bukti Halaman 1 — dari mana pertumbuhan berasal & komponen apa yang paling menguntungkan; (3) bukti Halaman 2 — kapan pelanggan paling ramai & lonjakan musiman; (4) 3 rekomendasi aksi 2013 (ekspansi luar Jawa, jadwal shift dinamis, cross-merchandising Bahan Pokok + Makanan Ringan + ruang rak Minuman/Musiman).

## 9 Pertanyaan Bisnis → 9 Key Findings → 2 Topik & 4+4 Grafik

### Topik 1 (Halaman 1) — Pendapatan General, Komponen & Pendorong Pertumbuhan
1. **KF1:** Bagaimana pertumbuhan omzet 2008–2012 didekomposisi (volume struk vs nilai keranjang vs inflasi)? → Grafik 1 (Stacked Area/Line omzet kuartalan cabang lama vs baru).
2. **KF2:** Berapa kontribusi ekspansi 18 cabang baru vs pertumbuhan organik 12 cabang lama, dan bagaimana pola *ramp-up* cabang baru? → Grafik 1 (Stacked Area/Line).
3. **KF3:** Wilayah/profil lokasi mana yang paling produktif per cabang (bukan sekadar total)? → Grafik 2 (Horizontal Bar produktivitas per wilayah).
4. **KF4:** Departemen apa yang paling berkontribusi pada omzet vs laba kotor (paradoks omzet vs margin)? → Grafik 3 (Scatterplot 10 departemen: Omzet vs Margin %).
5. **KF5:** Kategori apa yang menjadi pendorong pertumbuhan unit/omzet 2012 vs 2008 (total dan same-store)? → Grafik 4 (Horizontal Bar Top/Bottom 5 kategori).

### Topik 2 (Halaman 2) — Tren Waktu, Ritme Belanja & Lonjakan Pra-Libur
6. **KF6:** Jam berapa puncak belanja tiap profil lokasi, dan mana-mana shift malam di toko 24 jam penting? → Grafik 1 (Heatmap jam 07–22 × 6 profil lokasi).
7. **KF7:** Tanggal berapa dalam sebulan yang paling ramai (siklus tanggal 1–31) dan bagaimana pola hari dalam seminggu? → Grafik 2 (Line chart siklus 1–31 + ringkasan Senin–Minggu).
8. **KF8:** Bagaimana lonjakan belanja menjelang dan tepat pada Hari Raya (Lebaran, Natal, Nyepi, Tahun Baru)? → Grafik 3 (Line chart / small multiples kurva H-14..H+7).
9. **KF9:** Bagaimana tren musiman bulanan kategori-kategori musiman (Ramadan, tahun ajaran baru, musim buah, musim hujan)? → Grafik 4 (Multi-line/heatmap indeks musiman bulan 1–12).

## Storyboard Sementara
- **Halaman 1:** KPI strip (Omzet/Laba/Margin/Struk/Avg Ticket) → Grafik 1 (KF1+KF2) → Grafik 2 (KF3) → Grafik 3 (KF4) → Grafik 4 (KF5).
- **Halaman 2:** Grafik 1 (KF6) → Grafik 2 (KF7) → Grafik 3 (KF8) → Grafik 4 (KF9).

## Catatan
- Data ini **sintetis, diturunkan dari PHI Minimart**; angka dashboard wajib dicocokkan ke hasil EDA notebook.
- Temuan di luar Big Idea disimpan di halaman detail/eksplorasi, bukan di halaman utama.
