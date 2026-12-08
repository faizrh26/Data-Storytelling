# POWERBI_BUILD_SPEC.md — Blueprint 2 Halaman Power BI (4+4 Grafik)

> Sesuai `DASHBOARD_GUIDE.md` (Langkah 1–7) dan `DASHBOARD_BRIEF.md`. Kanvas **16:9 (1280×720)**, grid + snap to grid, margin seragam, white space lega. Judul visual = temuan (dengan pewarnaan kata kunci), bukan nama variabel. Palet: abu-abu netral `#8C959F`, aksen biru `#1B6CA8`, negatif/krisis oranye `#D95F02`. Highlight ≤10% elemen. Bar chart wajib mulai dari 0. Tanpa border/latar/bayangan/gridline tebal.

## Relasi Star Schema & Persiapan Model (sekali, sebelum membuat halaman)

**Import:** Get Data → Parquet → folder `phi-minimart-synth/output/sedang/powerbi/`. Di Power Query, Append `fact_penjualan_2008.parquet` s.d. `fact_penjualan_2012.parquet` menjadi tabel `fact_penjualan`. Set tipe: `tgl_transaksi` = datetime, `tanggal` = date, `jam`/`tahun` = whole number, `total_belanja`/`subtotal` = currency.

**Persiapan Power Query (wajib sebelum DAX jalan):**
1. Cast `dim_cabang[tgl_buka]` → tipe **Date** (di Parquet bertipe `large_string`; jangan bandingkan string dengan `DATE()`).
2. **Mark `dim_tanggal` as Date Table** (tanggal = date).
3. Buat kolom baru di `dim_tanggal`: `TahunKuartal` (mis. `"2008-Q1"`, text) + `TahunKuartalSort = tahun*10 + kuartal` (sort column). `dim_tanggal[kuartal]` di Parquet bertipe `int64` (1–4) — memplot X = `kuartal` akan menggabungkan semua tahun.
4. Buat kolom `tgl_ke = DAY(dim_tanggal[tanggal])` untuk KF7.
5. Untuk KF8: siapkan tabel helper aggregrat `agg_event_kurva (event, h_offset, indeks_omzet)` dari Python/Power Query (skop cabang tiap event berbeda: Lebaran nasional, Natal Kupang/Manado, Nyepi Bali, Tahun Baru semua cabang).

**Relasi (single direction, one-to-many):**

| Fakta | Dimensi | Kunci |
|---|---|---|
| `fact_penjualan[kode_cabang]` | `dim_cabang[kode_cabang]` | KP → `dim_cabang[kode_cabang]` |
| `fact_penjualan[kode_produk]` | `dim_produk[kode_produk]` | KP → `dim_produk[kode_produk]` |
| `fact_penjualan[tanggal]` | `dim_tanggal[tanggal]` | KP → `dim_tanggal[tanggal]` |
| `fact_penjualan[kode_kasir]` | `dim_karyawan[kode_karyawan]` | KP → `dim_karyawan[kode_karyawan]` |
| `fact_struk[kode_cabang]` | `dim_cabang` | idem |
| `fact_struk[tanggal]` | `dim_tanggal` | idem |
| `fact_struk[kode_kasir]` | `dim_karyawan` | idem |

Set Cross-filter direction = **Single**.

**DAX:** salin `dax_measures.dax` ke Model view (Omzet, Laba Kotor, Margin %, Jumlah Struk, Rata-rata Belanja, Item per Struk, Total Unit, Omzet YoY %, Omzet Same-Store Nominal, Omzet Cabang Baru, Share Same-Store, Porsi Cabang Baru, Omzet Same-Store Riil, Omzet per Cabang, Proporsi Jam %, Is Jam Puncak, Judul Dinamis).

**Slicer Panel (konsisten & tersinkron di semua halaman):** letakkan di baris atas setiap halaman. Slicer: `Tahun` (2008–2012), `Wilayah`, `Profil Lokasi`. Aktifkan **Sync slicers** antar halaman. Tambahkan tombol navigasi halaman (Bookmarks + Shapes): tombol 1 → Halaman 1, tombol 2 → Halaman 2 (Action = Page).

---

## Halaman 1 — Pendapatan General, Komponen & Pendorong Pertumbuhan (KF1–KF5)

*Pola baca Z: Subjudul Big Idea (kiri atas) → KPI strip atas → Grafik 1 (Kiri-Tengah) → Grafik 2 (Kanan-Tengah) → Grafik 3 (Kiri-Bawah) → Grafik 4 (Kanan-Bawah). Maks. 4 grafik + panel KPI.*

### Subjudul Big Idea (Text Box, kiri atas Halaman 1)
> “Omzet PHI Minimart melesat 3,6× selama 2008–2012 terutama berkat ekspansi cabang, namun profitabilitas dan efisiensi operasional 2013 bergantung pada penyesuaian jam layanan per lokasi serta pergeseran bauran produk ke kategori bermargin tinggi yang tumbuh cepat.”

Catatan: klaim “toko sensitif-krisis” dihapus dari Big Idea karena tidak divisualkan di dashboard.

### KPI Strip (4 Card, di atas Big Idea)
| Card | Measure | Pembanding / konteks |
|---|---|---|
| Omzet | `Omzet` | `Omzet YoY %` (mis. Rp122,4 M \| +41% YoY) |
| Laba Kotor | `Laba Kotor` | Margin % (`Margin %` di bawahnya) |
| Jumlah Struk | `Jumlah Struk` | Avg Ticket: `Rata-rata Belanja` (Rp/struk) |
| Porsi Cabang Baru | `Porsi Cabang Baru` | label “56,8% dari total omzet 2012” (dari hasil EDA) |

Tambahan sub-teks KF1 di KPI strip: tampilkan `Omzet Same-Store Riil` vs `Omzet Same-Store Nominal` agar kontras riil vs nominal (pertumbuhan riil terlihat vs inflasi) — jangan hanya tampilkan nominal.

### Grafik 1 (KF1+KF2 — Stacked Area/Line Chart): **“Ekspansi 18 cabang baru mendorong 57% omzet 2012, melampaui 12 toko lama.”**
- *Data:* Omzet per Kuartal 2008-Q1 s.d. 2012-Q4 (X = `dim_tanggal[TahunKuartal]`, Y = `Omzet`), dua seri bertumpuk: `12 cabang lama` (abu-abu `#8C959F`, dari `Omzet Same-Store Nominal`) dan `18 cabang baru` (aksen biru `#1B6CA8`, dari `Omzet Cabang Baru`). Lengkapi dengan *enclosure* rectangle abu-abu muda (`alpha 15%`) untuk periode krisis Q4 2008–Q2 2010.
- *Alt text:* “Grafik area bertumpuk omzet kuartalan 2008–2012: 12 cabang lama (abu-abu) vs 18 cabang baru (biru). Porsi cabang baru naik dari 9,7% (2008) menjadi 56,8% (2012).”

### Grafik 2 (KF3 — Horizontal Bar Chart mulai dari 0): **“Jawa menyumbang 52% omzet, namun Kalimantan mencatat rata-rata belanja tertinggi (Rp 61,4 rb).”**
- *Data:* **Omzet per Cabang** (`dim_cabang[wilayah]`, X = `Omzet per Cabang`) untuk tahun terpilih; warna: Kalimantan (tertinggi, Rp 5,46 M/cabang) aksen biru `#1B6CA8`, 4 wilayah lain abu-abu. Tampilkan total omzet per wilayah sebagai pembanding kecil/subtitle (“Jawa Rp 63,32 M dari 15 cabang”) dan *data label* omzet per cabang di batang. **Jangan plot Total Omzet saja** (Jawa #1) karena bertentangan dengan rekomendasi ekspansi luar Jawa.
- *Alt text:* “Bar horizontal omzet per cabang 2012 per wilayah; Kalimantan tertinggi (Rp 5,46 M/cabang), Jawa Rp 4,22 M/cabang dari 15 cabang.”

### Grafik 3 (KF4 — Scatterplot Kuadran): **“Makanan Ringan hanya 8% omzet namun bermargin 24%, hampir menyamai laba Bahan Pokok.”**
- *Data:* 10 departemen — X = `Omzet`, Y = `Margin %`, ukuran titik = `Laba Kotor`. **Highlight maksimal 2 titik kontras saja:** Makanan Ringan biru `#1B6CA8` (margin 24,0%) dan Bahan Pokok & Masak oranye `#D95F02` (margin 10,3%); lainnya abu-abu netral. Tambahkan *Analytics → Constant Line* di rata-rata Margin % & median Omzet (garis abu-abu dashed).
- *Alt text:* “Scatter omzet vs margin % 10 departemen; Makanan Ringan (biru) margin 24,0%, Bahan Pokok & Masak (oranye) margin tipis 10,3%, Rokok 4,5%.”

> Angka margin dikoreksi sesuai EDA: Bahan Pokok & Masak **10,3%** (bukan 10,6%) dan Rokok **4,5%** (bukan 4,3%).

### Grafik 4 (KF5 — Horizontal Bar Chart mulai dari 0): **“Minuman & produk musiman tumbuh hampir 2× lebih cepat daripada kategori matang.”**
- *Data:* rasio pertumbuhan unit 2012/2008 untuk 12 cabang lama (X = rasio, Y = `nama_kategori`), Tampilkan Top 5 + Bottom 5 saja. Highlight: 2 tercepat biru `#1B6CA8`, 2 terlambat oranye `#D95F02`, lainnya abu-abu. Sumber angka dari KF5 di notebook.
- *Alt text:* “Bar horizontal top/bottom pertumbuhan unit kategori 2012/2008 (12 cabang lama); Minuman Ringan tumbuh tercepat, Mi & Makanan Instan paling lambat.”

---

## Halaman 2 — Tren Waktu, Ritme Belanja & Lonjakan Pra-Libur (KF6–KF9)

*Pola baca Z: Grafik 1 (Kiri-Atas) → Grafik 2 (Kanan-Atas) → Grafik 3 (Kiri-Bawah) → Grafik 4 (Kanan-Bawah).*

### Grafik 1 (KF6 — Small Multiples Line/Area 2×3): **“Jam puncak terbagi 3 pola — Perkantoran siang (12:00), Perumahan/Industri sore (18:00), dan Kampus/Wisata malam (20:00).”**
- *Data:* Line/Area chart `Proporsi Jam %` (Y) per `jam` 7–22 (X), *Small Multiples* = `dim_cabang[profil_lokasi]` (grid 2×3, Shared Y-axis On). Urutan panel: Perkantoran, Perumahan, Kawasan industri, Kota komoditas, Kampus, Wisata. Titik jam puncak (measure `Is Jam Puncak`) diberi Conditional Formatting fill biru `#1B6CA8` + label langsung (`12:00 9,2%`).
- *Alt text:* “Enam panel kecil distribusi jam 07–22 per profil lokasi; Perkantoran memuncak 12:00, Kampus/Wisata 20:00. Subjudul: Di 3 toko 24 jam, shift malam 22:00–06:59 menyumbang 14,4% transaksi.”
- *Item pendamping (Callout Card, bukan grafik utama):* “Shift malam (22:00–06:59) di 3 toko 24 jam: 14,4% dari 940 rb struk (rasio: 1–2 kasir malam).”

### Grafik 2 (KF7 — Line Chart siklus 1–31 + Callout Senin–Minggu): **“Efek gajian (tgl 25–3) mendorong omzet +9,4%, hampir 3× lebih kuat daripada efek akhir pekan (+3,2%).”**
- *Data:* Line chart rata-rata omzet harian per tanggal 1–31 (X = `dim_tanggal[tgl_ke]`, Y = `DIVIDE(SUM(fact_penjualan[subtotal]), DISTINCTCOUNT(dim_tanggal[tanggal]))`, dalam Rp jt/hari), garis rata-rata bulanan dashed. **Jangan pakai 2 Shape Rectangle manual** (rawan bergeser & menutupi grafik/z-order trap) — ganti dengan *Analytics → Constant Line* di rata-rata gajian atau Column Chart Conditional Formatting (tanggal 25–3 & 1–3 biru `#1B6CA8`, hari lain abu-abu `#8C959F`). Panel Callout kecil di kanan atas: “Akhir pekan Rp 186,3 jt/hari vs hari kerja Rp 180,6 jt/hari (+3,2%)”.
- *Alt text:* “Kurva rata-rata omzet harian tanggal 1–31 dengan zona gajian (tgl 25–3, Rp 194 jt/hari) disorot biru; pertengahan bulan (15–24) terendah.”

### Grafik 3 (KF8 — Small Multiples Line 2×2): **“Lebaran memicu lonjakan belanja hingga 1,7× (H-7 s.d. H-2) dan jeda pemulihan 7 hari, sedangkan Nyepi & Tahun Baru pulih dalam 1 hari.”**
- *Data:* Line chart indeks omzet harian H-14..H+7 (X = `h_offset` dari tabel helper, Y = indeks, baseline = 100) dengan *Small Multiples* = `event` (Lebaran, Natal, Nyepi, Tahun Baru), Shared X & Y. Lebaran biru `#1B6CA8`, 3 lainnya abu-abu `#6B7280`. Constant line Y = 100 (dashed abu-abu), garis vertikal X = 0 (dotted oranye). Anotasi di puncak & H=0 (Label langsung, tanpa legend terpisah).
- *Alt text (per panel):* “Lebaran: puncak 171 di H-6, turun ke 3 di H=0, pulih lambat H+1..H+7 (37–72). Nyepi/Tahun Baru: turun singkat di H=0 lalu normal di H+1 (~100–117).”

### Grafik 4 (KF9 — Heatmap bulan 1–12): **“Kurma/Sirup meledak di Ramadan–Lebaran, Alat Tulis di Juli, sedangkan Obat/Anti Nyamuk naik di musim hujan.”**
- *Data:* **Matrix visual + Conditional Formatting 1 hue biru `#1B6CA8`** (Matrix: X = `bulan` 1–12, Y = kelompok kategori/5 kelompok, Value = indeks musiman, rata-rata = 100). Avoid multi-line 5 garis (spaghetti chart di bulan 7–9) dan jangan gunakan warna oranye untuk kategori netral (makna oranye = negatif).
- *Alt text:* “Matrix indeks musiman bulanan 5 kelompok kategori; Kurma puncak Agustus (247), Alat Tulis puncak Juli (186), Buah/Obat naik November–Desember.”

---

## Halaman CTA — Rekomendasi & Ringkasan Aksi 2013 (di akhir Halaman 2 atau Halaman 3 ringkas)

**Tiga rekomendasi (sebagai Text Box/strip CTA, bukan grafik):**
1. **Ekspansi luar Jawa** (Kalimantan & Sulawesi/NTT) — omzet per cabang tertinggi (Kalimantan Rp 5,46 M/cabang) dibanding Jawa (Rp 4,22 M/cabang); prioritaskan lokasi dengan profil Kawasan Industri/Kota Komoditas (omzet per cabang tertinggi).
2. **Jadwal shift dinamis per profil lokasi** — Perkantoran tambah kasir jam makan siang (12:00), Kawasan Industri/Perumahan jam pulang kerja (18:00), Kampus/Wisata malam (20:00); 3 toko 24 jam (Kawasan Industri/Perkantoran) butuh minimal 1–2 kasir malam (shift malam 14,4%).
3. **Bauran kategori** — Cross-merchandising Bahan Pokok (traffic driver, margin 10,3%) dengan Makanan Ringan (margin 24,0%) untuk mengangkat margin; perluas ruang rak Minuman Ringan, Minuman Kesehatan, Kurma & Musiman, dan Buah (pertumbuhan tercepat).

Judul multi-warna (kata kunci berwarna sesuai data) tidak didukung oleh visual title Power BI — gunakan susunan Text Box + KPI Card terpisah.

---

## Checklist Review Langkah 7 (isi status)
- [ ] Gunakan tema `phi_theme.json` (Segoe UI, abu-abu + biru `#1B6CA8` + oranye `#D95F02`, tanpa border/latar/gridline).
- [ ] Judul visual = temuan (Langkah 3), dengan pewarnaan kata kunci (via Text Box, bukan title bawaan).
- [ ] Bar chart mulai dari 0; tanpa pie banyak kategori, 3D, sumbu Y ganda.
- [ ] Highlight ≤10% elemen; data lain abu-abu; tidak ada merah-hijau berdampingan.
- [ ] Warna & istilah konsisten di semua halaman (oranye hanya untuk negatif/margin tipis, bukan kategori netral).
- [ ] Slicer dikumpulkan di satu panel (atas), tersinkron di kedua halaman; tombol navigasi antar halaman jelas.
- [ ] Alt text setiap visual diisi; urutan tab mengikuti alur cerita (Big Idea → KPI → Grafik 1 → 2 → 3 → 4 → CTA).
- [ ] Tes mata (Langkah 3): mata pertama kali tertuju ke Big Idea/KPI, bukan dekorasi.
- [ ] Angka sumber dicek ulang terhadap EDA (minimal total omzet per tahun; margin Bahan Pokok 10,3% & Rokok 4,5%).
- [ ] Footer kecil di setiap halaman: “Sumber: Dataset sintetis PHI Minimart 2008–2012 (skala sedang: 6,63 jt struk / 21,49 jt baris).”

*(Ringkasan Parquet sumber di `output/sedang/powerbi/`, cara impor & DAX lengkap ada di `POWERBI_GUIDE.md` & `dax_measures.dax`. `ms_harga_harian` tidak masuk folder powerbi karena terlalu besar.)*
