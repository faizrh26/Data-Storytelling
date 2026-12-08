# INSTRUKsi_KLIK_POWERBI.md — Instruksi Klik Lengkap Dashboard PHI Minimart 2008–2012 (2 Halaman, 4+4 Grafik)

> Sesuaikan dengan file Parquet di `output/sedang/powerbi/` dan theme + DAX di `phi-minimart-synth/dashboard/`. Kanvas **16:9 (1280×720)**. Palet: abu-abu `#8C959F`, biru `#1B6CA8`, oranye `#D95F02`. Jangan matikan Snap to grid & Gridlines.

## Langkah Awal (Sekali Saja — sudah selesai di file kamu)
- [x] Parquet sudah di-load (`Barang`, `Cabang`, `Fact_Penjualan 08-12`, `Fact_Transaksi`, `Karyawan`, `Produk`)
- [x] DAX measure sudah di-load (17 measure di `dax_measures.dax`, nama tabel sesuai Power BI)
- [x] Theme `phi-theme.json` sudah di-import (valid, tidak error)

## Persiapan Model (Wajib — 5 Menit di Transform Data + Model view)
1. Klik **Transform Data** → pilih `Fact_Transaksi` → ganti tipe `tgl_transaksi` jadi DateTime (`tgl_berlaku` → DateTime bila ada) dan `tanggal` menjadi Date.
2. Pilih `Cabang` → ubah `tgl_buka` menjadi **Date** (bukan Text).
3. Pilih `Produk` (dim_tanggal) → **Mark as Date Table** (klik kanan tabel → Mark as Date Table).
4. Model view: pastikan semua relasi **single direction** dari fact ke dim; format yang muncul di Data pane ada di bawah tabel.
5. Buat kolom di `Produk`: 
   - Klik `Produk` → klik `TahunKuartal` (bila belum ada, di Transform Data tambah kolom Calculated: `TahunKuartal = FORMAT([tanggal], "yyyy") & "-Q" & INT((((MONTH([tanggal])-1)/3)+1))`).
   - Kolom `TahunKuartalSort =_YEAR([tanggal])*10 + QUARTER([tanggal])` (Integer), set as Sort column untuk `TahunKuartal`.
   - Kolom `tgl_ke = DAY([tanggal])`.
6. Tabel helper KF8 & KF9 (hanya jika perlu) — simpan CSV/Python kecil `agg_event_kurva(event, h_offset, indeks_omzet)` dan `agg_musiman(bulan, kelompok, indeks)` hasil Python di `phi-minimart-synth/dashboard/` → Get Data → pilih file helper untuk Halaman 2, Grafik 3 & 4.

---

## Halaman 1 — Pendapatan General, Komponen & Pendorong Pertumbuhan (KF1–KF5)

### 1. Header (Baris Atas)
1. Klik **Text box** (Text box di toolbar) → letakkan di kanan header (posisi Baris 1) → Isi subjudul Big Idea:

   > *“Ekspansi Cabang Jadi Pendorong Utama Omzet : Omzet naik 3,6× (2008–2012); margin bergantung pada perpaduan kombinasi produk & jam layanan.”*
   
   Format: Segoe UI 11pt, warna `#616E7C`, alignment left.

2. Tambah **4 KPI Cards** (klik Card visual):
   - **Card 1 – Omzet:** Values = `Omzet` (+ second measure `Omzet YoY %` jika mau ada pembanding). Format currency Rp miliar.
   - **Card 2 – Laba Kotor:** Values = `Laba Kotor` (+ `Margin %`).
   - **Card 3 – Jumlah Struk:** Values = `Jumlah Struk` (+ `Rata-rata Belanja`).
   - **Card 4 – Porsi Cabang Baru:** Values = `Porsi Cabang Baru` (should be about 0.57 when slicer Tahun = 2012).

3. Tambah **3 Slicer** (Slicer visual) di baris atas: Slicer `Tahun` (2008–2012, multi/single select), Slicer `Wilayah`, Slicer `Profil Lokasi` → arris sebelah kanan Card.

4. **Sync slicers:** klik tombol **Sync slicers** di atas → klik setiap slicer → Apply.

### 2. Grafik 1 (Kiri-Tengah) — Stacked Area: Ekspansi Cabang
- **Visual:** Stacked Area Chart.
- **X-axis:** `Produk[TahunKuartal]` (bila belum ada → buat sesuai langkah Model di atas).
- **Y-axis:** `Omzet Same-Store Nominal` (grey `#8C959F`) dan `Omzet Cabang Baru` (biru `#1B6CA8`).
- **Legend:** di atas chart.
- **Title (visual title):** *"Ekspansi 18 cabang baru mendorong 57% omzet 2012, melampaui 12 toko lama."*
- **Analytics:** Tambah rectangle abu-abu muda (alpha 15%) untuk periode krisis Q4 2008–Q2 2010 (Shapes → rectangle → letakkan di belakang chart).

### 3. Grafik 2 (Kanan-Tengah) — Horizontal Bar: Produktivitas Wilayah
- **Visual:** Bar Chart (horizontal).
- **Category Y-axis:** `Cabang[wilayah]` (Jawa, Kalimantan, Sulawesi, Bali, NTT).
- **X-axis:** `Omzet per Cabang` (measure).
- **Format:** Indonesia — Kalimantan (Rp 5,46 M/cabang) aksen biru `#1B6CA8`, 4 wilayah lain abu-abu `#8C959F`; data labels Omzet per Cabang di batang.
- **Title:** *"Jawa menyumbang 52% omzet, namun Kalimantan mencatat rata-rata belanja tertinggi (Rp 61,4 rb)."*

### 4. Grafik 3 (Kiri-Bawah) — Scatterplot Kuadran: Omzet vs Margin
- **Visual:** Scatter Chart.
- **X-axis:** `Omzet`, **Y-axis:** `Margin %`, **Size:** `Laba Kotor`, **Legend:** `Barang[nama_departemen]`.
- **Format:** highlight hanya 2 titik: Makanan Ringan biru `#1B6CA8` (24,0%) dan Bahan Pokok & Masak oranye `#D95F02` (10,3%); sisanya abu-abu.
- **Analytics → Constant Lines:** rata-rata Margin % & median Omzet (dashed abu-abu).
- **Title:** *"Makanan Ringan hanya 8% omzet namun bermargin 24%, hampir menyamai laba Bahan Pokok."*

### 5. Grafik 4 (Kanan-Bawah) — Horizontal Bar: Pendorong Kategori
- **Visual:** Bar Chart (horizontal).
- **Category Y-axis:** `Barang[nama_kategori]` (Top/Bottom 5 saja).
- **X-axis:** rasio pertumbuhan unit 2012/2008 same-store (dari DAX baru: `DIVIDE(CALCULATE([Total Unit], FILTER(ALL(Produk), Produk[tahun]=2012)), CALCULATE([Total Unit], FILTER(ALL(Produk), Produk[tahun]=2008)))`).
- **Format:** 2 tercepat biru `#1B6CA8`, 2 terlambat oranye `#D95F02`, lainnya abu-abu.
- **Title:** *"Minuman & produk musiman tumbuh hampir 2× lebih cepat daripada kategori matang."*

---

## Halaman 2 — Tren Waktu, Ritme Belanja & Lonjakan Pra-Libur (KF6–KF9)

### 6. Grafik 5 (Kiri-Atas) — Small Multiples Line/Area 2×3: Jam Puncak per Lokasi
- **Visual:** Line Chart (atau Area Chart).
- **X-axis:** `Fact_Transaksi[jam]` (7–22), **Y-axis:** `Proporsi Jam %`.
- **Small Multiples:** `Cabang[profil_lokasi]` (grid 2×3, Shared Y-axis On).
- **Format:** Urutan panel: Perkantoran, Perumahan, Kawasan industri, Kota komoditas, Kampus, Wisata. Titik jam puncak (measure `Is Jam Puncak`) diberi Conditional Formatting fill biru `#1B6CA8` + data label langsung (mis. `12:00 9,2%`).
- **Title:** *"Jam puncak terbagi 3 pola — Perkantoran siang (12:00), Perumahan/Industri sore (18:00), dan Kampus/Wisata malam (20:00)."*

### 7. Grafik 6 (Kanan-Atas) — Line Chart Siklus 1–31: Fase Gajian
- **Visual:** Line Chart.
- **X-axis:** `Produk[tgl_ke]` (1–31), **Y-axis:** rata-rata omzet harian (measure: `DIVIDE(SUM('Fact_Penjualan 08-12'[subtotal]), DISTINCTCOUNT(Produk[tanggal]))` dalam Rp jt/hari).
- **Enclosure:** Analytics → Constant Line di rata-rata gajian; jangan pakai 2 Shape Rectangle manual.
- **Title (temuan):** *"Efek gajian (tgl 25–3) mendorong omzet +9,4%, hampir 3× lebih kuat daripada efek akhir pekan (+3,2%)."*

### 8. Grafik 7 (Kiri-Bawah) — Small Multiples Line 2×2: H-14..H+7 Hari Libur
- **Visual:** Line Chart.
- **X-axis:** `h_offset` (dari tabel helper `agg_event_kurva`), **Y-axis:** `indeks_omzet`, **Small Multiples:** `event` (Lebaran, Natal, Nyepi, Tahun Baru), Shared X & Y.
- **Format:** Lebaran biru `#1B6CA8`, 3 lainnya abu-abu `#6B7280`. Constant line Y = 100 (dashed abu-abu), garis vertikal X = 0 (dotted oranye). Anotasi di puncak & H=0 (data labels langsung, tanpa legend terpisah).
- **Title:** *"Lebaran memicu lonjakan belanja hingga 1,7× (H-7 s.d. H-2) dan jeda pemulihan 7 hari, sedangkan Nyepi & Tahun Baru pulih dalam 1 hari."*

### 9. Grafik 8 (Kanan-Bawah) — Heatmap Musiman Bulan 1–12
- **Visual:** Matrix.
- **Rows:** kelompok kategori (Kurma & Musiman, Sirup, Alat Tulis, Buah, Obat & Anti Nyamuk), **Columns:** `bulan` (1–12), **Values:** indeks musiman (rata-rata = 100).
- **Conditional Formatting:** 1 hue biru `#1B6CA8` (semakin biru = semakin tinggi indeks).
- **Title:** *"Kurma/Sirup meledak di Ramadan–Lebaran, Alat Tulis di Juli, sedangkan Obat/Anti Nyamuk naik di musim hujan."*

### 10. CTA Strip (Bawah Halaman 2)
- **Text Box** 3 rekomendasi (sebagai Text Box/strip CTA, bukan grafik):
  1. **Ekspansi luar Jawa** (Kalimantan & Sulawesi/NTT) — omzet per cabang tertinggi (Kalimantan Rp 5,46 M/cabang) dibanding Jawa (Rp 4,22 M/cabang); prioritaskan lokasi dengan profil Kawasan Industri/Kota Komoditas (omzet per cabang tertinggi).
  2. **Jadwal shift dinamis per profil lokasi** — Perkantoran tambah kasir jam makan siang (12:00), Kawasan Industri/Perumahan jam pulang kerja (18:00), Kampus/Wisata malam (20:00); 3 toko 24 jam (Kawasan Industri/Perkantoran) butuh minimal 1–2 kasir malam (shift malam 14,4%).
  3. **Bauran kategori** — Cross-merchandising Bahan Pokok (traffic driver, margin 10,3%) dengan Makanan Ringan (margin 24,0%) untuk mengangkat margin; perluas ruang rak Minuman Ringan, Minuman Kesehatan, Kurma & Musiman, dan Buah (pertumbuhan tercepat).

### 11. Tombol Navigasi Antar Halaman + Alt Text
- **Shapes → Buttons pada Text box/Rectangle:** “Halaman 1” & “Halaman 2” → Action = Page → tujuan Halaman 1/2 (Bookmarks).
- **Alt text setiap visual** diisi manual (Format → Alt text) agar lolos WCAG AA di audit Langkah 7.
- **Footer kecil** di setiap halaman: “Sumber: Dataset sintetis PHI Minimart 2008–2012 (skala sedang: 6,63 jt struk / 21,49 jt baris).”

---

## Checklist Review Langkah 7 (isi status di `POWERBI_BUILD_SPEC.md`)
- [ ] Judul visual = temuan (dengan pewarnaan kata kunci via Text Box, bukan title bawaan).
- [ ] Bar chart mulai dari 0; tanpa pie banyak kategori, 3D, sumbu Y ganda.
- [ ] Highlight ≤10% elemen; data lain abu-abu; tidak ada merah-hijau berdampingan.
- [ ] Warna & istilah konsisten di semua halaman (oranye hanya untuk negatif/margin tipis, bukan kategori netral).
- [ ] Slicer dikumpulkan di satu panel (atas), tersinkron di kedua halaman; tombol navigasi antar halaman jelas.
- [ ] Alt text setiap visual diisi; urutan tab mengikuti alur cerita (Big Idea → KPI → Grafik 1 → 2 → 3 → 4 → CTA).
- [ ] Tes mata (Langkah 3): mata pertama kali tertuju ke Big Idea/KPI, bukan dekorasi.
- [ ] Angka sumber dicek ulang terhadap EDA (minimal total omzet per tahun; margin Bahan Pokok 10,3% & Rokok 4,5%).

*(Parquet sumber di `output/sedang/powerbi/`, cara impor & DAX lengkap ada di `POWERBI_GUIDE.md` & `dax_measures.dax`.)*
