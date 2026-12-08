# PRD Sintesis Data PHI Minimart 2008-2012

Dec 5, 2026 · @Tuan Muda · Status: Draft v0.1

## Ringkasan & tujuan

Kita membangun generator data sintetis yang memperluas PHI Minimart dari 3 cabang × 1 tahun menjadi **30 cabang × 5 tahun (1 Jan 2008 – 31 Des 2012)**, lengkap dengan struk dan jam transaksi per detik. Hasilnya dipakai sebagai bahan latihan dan portofolio dashboard penjualan ritel.

Tujuan yang harus tercapai:

1. **Cerita makro yang terbaca di dashboard**: penjualan turun sejak akhir 2008 karena krisis keuangan global (PHK menurunkan daya beli), mencapai titik terendah awal 2010, lalu pulih dari pertengahan 2010 sampai 2012.
2. **Musiman yang realistis**: lonjakan 1–2 minggu sebelum Ramadan, Lebaran, Natal, dan Tahun Baru, dengan efek berbeda per wilayah.
3. **Variasi antar kategori**: ada kategori yang naik (sembako, sirup, kurma, dll.) dan ada yang turun.
4. **Struktur ritel yang rapi**: taksonomi kategori bertingkat ala minimarket, ±260 SKU, kasir yang bertambah seiring jumlah toko.
5. **Tetap kompatibel** dengan skema PHI Minimart asli (nama tabel dan kolom lama dipertahankan), supaya tutorial dan query lama masih jalan.

Semua data diberi label **sintetis**. Pola yang ditanam dicatat dalam file kunci jawaban, sehingga hasil dashboard bisa dicek benar atau tidaknya.

## Latar belakang

Dataset asli (`phi_minimart_mysql_v0_1_sql`, dump MySQL 5.0 tahun 2009) cukup bersih, tetapi terlalu sempit untuk dashboard yang menarik.

| Aspek | Kondisi dataset asli | Dampak ke analisis |
| --- | --- | --- |
| Periode | 1 Jan – 30 Des 2008 (31 Des kosong) | Tidak bisa analisis tahun ke tahun |
| Cabang | 500 nama cabang, hanya 3 yang punya transaksi (Makassar 01, Jakarta Pusat 01, Surabaya 01) | Analisis wilayah tidak bermakna |
| Produk | 41 produk, 3 kategori (Buah, Makanan & Minuman, Sayur-Sayuran) | Kategori terlalu kasar |
| Kasir | 30 orang, 29 aktif | Tidak ada pertumbuhan tenaga kerja |
| Transaksi | 437.724 baris, semua jam 00:00, tanpa nomor struk | Tidak ada analisis jam ramai, struk, atau isi keranjang |
| Jumlah beli | 1–20 per baris, rata-rata 10,5, pola rata | Tren datar, kurang realistis untuk minimarket |
| Harga harian | Lengkap 41 produk × 366 hari × 3 cabang | Sudah bagus, dipertahankan konsepnya |

**Konteks ekonomi untuk skenario krisis.** Di dunia nyata, Indonesia tumbuh di atas 6% sampai triwulan III 2008 dan baru tertekan berat di triwulan IV 2008. Pertumbuhan 2009 melambat ke sekitar 4,5%, dengan PHK terutama di industri berorientasi ekspor (tekstil, kertas, perkayuan, perkebunan). Pemulihan konsumsi mulai terlihat sejak pertengahan 2009. Skenario di PRD ini sengaja dibuat lebih dalam dan lebih panjang (titik terendah awal 2010) supaya pola krisis-pemulihan terlihat jelas di dashboard. Lihat keputusan terbuka #2.

## Ruang lingkup

**Termasuk:**

- Transaksi 2008–2012 di 30 cabang, dengan nomor struk dan waktu transaksi sampai detik.
- Skenario makro krisis → titik terendah → pemulihan.
- Musiman Ramadan, Lebaran, Natal, Tahun Baru, plus pola harian dan mingguan.
- Tren berbeda per kategori (naik, turun, sensitif krisis).
- Taksonomi produk baru (departemen → kategori) dan perluasan ke ±260 SKU.
- Kasir yang bertambah dan berganti (masuk/keluar) seiring pembukaan toko.
- Harga harian per produk per cabang dengan inflasi dan perbedaan harga antar wilayah.
- Generator yang bisa diatur (seed, skala, besar efek) dan file kunci jawaban.

**Tidak termasuk:**

- Data member atau pelanggan (sesuai permintaan).
- Metode pembayaran, promo/diskon, retur.
- Stok, inventori, pembelian ke supplier.
- Biaya operasional di luar `biaya_cabang` per produk (gaji, sewa, listrik).

## Model data output

Semua tabel dan kolom asli dipertahankan. Perubahan hanya berupa kolom tambahan dan dua tabel baru (`ms_departemen`, `tr_struk`), sehingga query PHI Minimart lama tetap jalan.

| Tabel | Status | Perubahan | Relasi |
| --- | --- | --- | --- |
| `ms_propinsi` | Tetap | Isi asli dipakai apa adanya (34 baris) | — |
| `ms_kota` | Tetap | Isi asli dipakai (95 baris); semua kota target sudah ada | → `ms_propinsi` |
| `ms_cabang` | Diubah | Dikurangi jadi 30 cabang aktif. Tambah `tgl_buka`, `profil_lokasi`, `jam_buka`, `jam_tutup` | → `ms_kota` |
| `ms_departemen` | **Baru** | `kode_departemen`, `nama_departemen` | — |
| `ms_kategori` | Diubah | Isi diganti taksonomi baru (±30 kategori). Tambah `kode_departemen`. Panjang `nama_kategori` jadi 40 | → `ms_departemen` |
| `ms_produk` | Diubah | 41 → ±260 SKU. Kode lama `PROD-0000001`–`0000041` dipertahankan. Tambah `tgl_mulai_jual`, `tgl_akhir_jual`, `flag_musiman` | → `ms_kategori` |
| `ms_karyawan` | Diubah | 30 → ±400 orang (termasuk yang sudah keluar). Tambah `tgl_masuk`, `tgl_keluar`, `shift`. Kolom nama diperlebar jadi 20 | → `ms_cabang` |
| `ms_harga_harian` | Tetap (struktur) | Diisi untuk 30 cabang × ±260 produk × hari aktif cabang | → `ms_produk`, `ms_cabang` |
| `tr_struk` | **Baru** | Header struk: `no_struk`, `tgl_transaksi` (datetime sampai detik), `kode_cabang`, `kode_kasir`, `jumlah_item`, `total_belanja` | → `ms_cabang`, `ms_karyawan` |
| `tr_penjualan` | Diubah | Jadi detail struk. `tgl_transaksi` kini berisi jam. Tambah `no_struk`, `harga_satuan`, `subtotal` | → `tr_struk`, `ms_produk` |

**Format kode baru:**

- `no_struk`: `<kode cabang 3 digit>-<YYYYMMDD>-<urut 4 digit>`, misalnya `047-20090315-0128`.
- `kode_karyawan`: format asli `<kode cabang 3 digit>-<urut 3 digit>`, misalnya `047-075`.
- `kode_departemen`: `DEP-01` dst; `kode_kategori`: `KTG-001` dst (diberi nomor ulang sesuai taksonomi baru).

## Cabang & wilayah

Ada 30 cabang: Jawa 15, Bali 3, NTT 2, Kalimantan 5, Sulawesi 5. Ekspansi bertahap: **12 cabang** aktif per Jan 2008, 15 di akhir 2008, **tanpa pembukaan selama krisis** (2009 – pertengahan 2010), lalu 19 di akhir 2010, 25 di akhir 2011, dan 30 di akhir 2012. Pola ini memungkinkan analisis *same-store sales* (cabang lama saja) dibandingkan dengan pertumbuhan total.

Kode dan nama cabang diambil dari `ms_cabang` asli supaya tetap nyambung. Tiga cabang asli (039, 047, 065) dipertahankan.

| Kode | Cabang | Provinsi | Profil lokasi | Buka |
| --- | --- | --- | --- | --- |
| CABANG-047 | Jakarta Pusat 01 | DKI Jakarta | Perkantoran | Jan 2008 (asli) |
| CABANG-136 | Jakarta Selatan 01 | DKI Jakarta | Perkantoran, 24 jam | Jan 2008 |
| CABANG-008 | Jakarta Timur 01 | DKI Jakarta | Perumahan | Jan 2008 |
| CABANG-013 | Bekasi 01 | Jawa Barat | Kawasan industri | Jan 2008 |
| CABANG-168 | Bekasi 02 | Jawa Barat | Kawasan industri | Jul 2008 |
| CABANG-221 | Bandung 01 | Jawa Barat | Kawasan industri (tekstil) | Jan 2008 |
| CABANG-003 | Bogor 01 | Jawa Barat | Perumahan | Jan 2008 |
| CABANG-087 | Cirebon 01 | Jawa Barat | Perumahan | Feb 2012 |
| CABANG-026 | Semarang 01 | Jawa Tengah | Perumahan | Sep 2010 |
| CABANG-075 | Surakarta 01 | Jawa Tengah | Perumahan | Mar 2011 |
| CABANG-264 | Yogyakarta 01 | DI Yogyakarta | Kampus | Jan 2008 |
| CABANG-065 | Surabaya 01 | Jawa Timur | Perkantoran | Jan 2008 (asli) |
| CABANG-082 | Surabaya 02 | Jawa Timur | Kawasan industri, 24 jam | Apr 2008 |
| CABANG-114 | Malang 01 | Jawa Timur | Kampus | Agu 2010 |
| CABANG-139 | Kediri 01 | Jawa Timur | Perumahan | Jun 2011 |
| CABANG-077 | Denpasar 01 | Bali | Perumahan | Jan 2008 |
| CABANG-145 | Denpasar 02 | Bali | Wisata, 24 jam | Okt 2008 |
| CABANG-190 | Denpasar 03 | Bali | Wisata | Mei 2012 |
| CABANG-025 | Kupang 01 | NTT | Perumahan | Nov 2010 |
| CABANG-033 | Kupang 02 | NTT | Perkantoran | Agu 2012 |
| CABANG-341 | Pontianak 01 | Kalimantan Barat | Kota komoditas (sawit, karet) | Jan 2008 |
| CABANG-017 | Balikpapan 01 | Kalimantan Timur | Kota komoditas (migas, batu bara) | Jan 2008 |
| CABANG-015 | Banjarmasin 01 | Kalimantan Selatan | Kota komoditas (batu bara) | Jan 2011 |
| CABANG-127 | Samarinda 01 | Kalimantan Timur | Kota komoditas (batu bara) | Apr 2011 |
| CABANG-115 | Palangka Raya 01 | Kalimantan Tengah | Kota komoditas (sawit) | Sep 2011 |
| CABANG-039 | Makassar 01 | Sulawesi Selatan | Perkantoran | Jan 2008 (asli) |
| CABANG-041 | Makassar 02 | Sulawesi Selatan | Perumahan | Jan 2012 |
| CABANG-058 | Manado 01 | Sulawesi Utara | Perumahan | Okt 2010 |
| CABANG-144 | Palu 01 | Sulawesi Tengah | Perumahan | Nov 2011 |
| CABANG-088 | Kendari 01 | Sulawesi Tenggara | Kota komoditas (nikel) | Okt 2012 |

**Aturan per profil:**

- **Sensitivitas krisis**: tinggi untuk kawasan industri dan kota komoditas (PHK pabrik ekspor, harga komoditas anjlok akhir 2008); sedang untuk perkantoran dan wisata; rendah untuk perumahan dan kampus.
- **Profil hari raya**: Denpasar (mayoritas Hindu), Kupang, dan Manado (mayoritas Kristen) punya efek Ramadan/Lebaran lemah dan efek Natal kuat. Bali tutup penuh saat Nyepi. Cabang lain mengikuti pola mayoritas Muslim.
- **Arus mudik**: cabang Jabodetabek turun tajam sekitar Lebaran; cabang di kota tujuan mudik (Semarang, Surakarta, Yogyakarta, Malang, Kediri, Cirebon) justru naik.
- **Jam operasional**: 07.00–22.00, kecuali tiga cabang 24 jam.
- **Ukuran toko sama** untuk semua cabang: volume dasar dan jumlah kasir sama. Supaya tidak identik, tiap cabang diberi faktor acak tetap 0,85–1,15×.
- Cabang baru butuh **6 bulan ramp-up**: volume mulai 60% lalu naik ke 100%.

## Kategori & produk

Taksonomi baru punya dua tingkat: **10 departemen → 30 kategori**, dengan total ±275 SKU. Istilahnya mengikuti pembagian yang lazim di minimarket Indonesia. 41 produk asli dipetakan ke kategori baru dengan kode `PROD-` yang sama; produk baru mulai dari `PROD-0000042`.

| Departemen | Kategori | Contoh produk | SKU |
| --- | --- | --- | --- |
| DEP-01 Makanan Segar | KTG-001 Buah | jeruk, apel, mangga, durian, pisang (asli) + pir, anggur, melon | 20 |
|  | KTG-002 Sayur | bawang merah, kentang, wortel (asli) + cabai, bayam, jagung | 18 |
|  | KTG-003 Telur & Protein Segar | telur ayam ras/kampung (asli), tahu, tempe, nugget beku | 8 |
|  | KTG-004 Roti & Kue | roti tawar, roti manis, bolu | 8 |
| DEP-02 Bahan Pokok & Masak | KTG-005 Sembako | beras 5 kg, gula pasir 1 kg, minyak goreng 1 L/2 L, tepung terigu, garam | 14 |
|  | KTG-006 Bumbu & Bahan Masak | bumbu fried chicken (asli), kecap, saus sambal, santan, bumbu instan | 14 |
|  | KTG-007 Mi & Makanan Instan | mi instan 1 dus (asli), mi instan per bungkus, nasi goreng instan (asli), bihun | 12 |
|  | KTG-008 Makanan Kaleng & Olahan | sarden, kornet, sosis | 8 |
|  | KTG-009 Kurma & Makanan Musiman | kurma 500 g/1 kg, parsel Lebaran, kue kering toples | 6 |
| DEP-03 Makanan Ringan | KTG-010 Snack Gurih | snack gurih, kacang goreng, kacang mete (asli), keripik | 14 |
|  | KTG-011 Biskuit & Wafer | biskuit, wafer, biskuit kaleng | 14 |
|  | KTG-012 Cokelat & Permen | cokelat batang, permen, cokelat kotak hadiah | 10 |
| DEP-04 Minuman | KTG-013 Air Minum Dalam Kemasan | air mineral 600 ml (asli), 1,5 L, gelas 240 ml | 6 |
|  | KTG-014 Minuman Ringan | minuman bersoda, teh dalam kemasan, minuman jeli | 10 |
|  | KTG-015 Sirup & Minuman Serbuk | sirup markisa 600 ml (asli), sirup cocopandan, sirup jeruk, minuman serbuk | 10 |
|  | KTG-016 Kopi & Teh | kopi sachet, kopi bubuk, teh celup | 10 |
|  | KTG-017 Minuman Kesehatan | jus kesehatan, minuman probiotik (asli), isotonik, minuman energi | 8 |
| DEP-05 Susu & Bayi | KTG-018 Susu Cair | susu kotak 800 ml dan 1 L (asli), UHT 200 ml | 6 |
|  | KTG-019 Susu Kental Manis & Bubuk | susu kental manis kaleng/sachet, susu bubuk | 6 |
|  | KTG-020 Bayi & Anak | popok, susu formula, bubur bayi | 8 |
| DEP-06 Perawatan Pribadi | KTG-021 Perawatan Mandi & Rambut | sabun mandi, sampo | 10 |
|  | KTG-022 Perawatan Mulut | pasta gigi, sikat gigi | 5 |
|  | KTG-023 Kebersihan Wanita | pembalut, pantyliner | 5 |
| DEP-07 Kebutuhan Rumah Tangga | KTG-024 Deterjen & Pencuci | deterjen bubuk, sabun cuci piring, pelembut pakaian | 8 |
|  | KTG-025 Pembersih & Pengharum | pembersih lantai, pengharum ruangan | 5 |
|  | KTG-026 Tisu & Kertas | tisu wajah, tisu gulung | 5 |
|  | KTG-027 Anti Nyamuk & Perlengkapan | obat nyamuk bakar/semprot, baterai, korek api | 6 |
| DEP-08 Kesehatan | KTG-028 Obat Bebas & Vitamin | obat sakit kepala, obat masuk angin, vitamin C | 8 |
| DEP-09 Rokok | KTG-029 Rokok | kretek, kretek filter, rokok putih | 8 |
| DEP-10 Umum | KTG-030 Alat Tulis & Perlengkapan Sekolah | buku tulis, pulpen, pensil | 6 |

**Aturan produk:**

- Nama produk **generik** dengan ukuran (“mi instan goreng 85 g”), tanpa merek asli. Lihat keputusan terbuka #5.
- Sekitar 20 SKU baru diluncurkan bertahap (`tgl_mulai_jual` 2009–2012, terutama minuman kesehatan dan teh kemasan), dan sekitar 8 SKU dihentikan (`tgl_akhir_jual`). Hasilnya analisis siklus hidup produk bisa dilakukan.
- `flag_musiman` = 1 untuk produk yang hanya laku pada periode tertentu: kurma, parsel, biskuit kaleng, cokelat kotak hadiah, dan buah musiman (durian, rambutan, manggis).

## Kasir

Semua cabang punya jumlah kasir yang sama. Totalnya naik dari ±110 kasir aktif di awal 2008 menjadi ±280 di akhir 2012, atau ±400 orang sepanjang periode jika yang sudah keluar ikut dihitung.

| Jenis cabang | Kasir aktif (kondisi normal) | Shift |
| --- | --- | --- |
| Semua cabang | 9 | Pagi 07–15, sore 14–22 |
| Cabang 24 jam (tambahan) | +3 | Malam 22–07 |

**Aturan:**

- Kasir direkrut 2–4 minggu sebelum cabang buka (`tgl_masuk`).
- Pergantian kasir sekitar 25% per tahun. Yang keluar diganti dalam 2–6 minggu.
- **Selama krisis (2009 – pertengahan 2010)**, kasir yang keluar di cabang dengan sensitivitas krisis tinggi tidak diganti. Jumlah kasir di cabang itu turun sekitar 1–2 orang, lalu pulih saat rekrutmen dibuka lagi.
- Setiap struk diberikan ke kasir yang sedang bertugas di shift itu. Tidak boleh ada transaksi oleh kasir sebelum `tgl_masuk`, sesudah `tgl_keluar`, atau di luar shiftnya.
- Nama kasir diambil acak dari daftar nama depan dan belakang Indonesia yang beragam per wilayah. Komposisi jenis kelamin sekitar 65% perempuan (`W`) dan 35% laki-laki (`P`), mengikuti kode asli.

## Model transaksi

Setiap kunjungan pembeli menjadi satu **struk** (`tr_struk`) berisi satu atau lebih **baris produk** (`tr_penjualan`). Waktu transaksi dicatat sampai detik, dan semua baris dalam satu struk memakai waktu yang sama.

**Kedatangan pembeli (jumlah struk):**

- Jumlah struk per jam dibangkitkan dengan proses acak Poisson. Rata-ratanya = volume dasar cabang × indeks makro × faktor musiman × faktor hari × profil jam. Detik transaksi disebar acak di dalam jam itu.
- Volume dasar (skala sedang, kondisi normal 2008): ±180 struk per hari, sama untuk semua cabang (dikali faktor acak cabang 0,85–1,15×).
- Jadi untuk toko sedang, rata-rata ada transaksi setiap 4–5 menit, dan setiap 1–2 menit di jam sibuk.

**Profil jam (hari biasa):**

| Jam | Bobot relatif | Keterangan |
| --- | --- | --- |
| 07–09 | Rendah–sedang | Sarapan, berangkat kerja |
| 09–11 | Rendah | — |
| 11–13 | Sedang–tinggi | Istirahat siang (kuat di cabang perkantoran) |
| 13–16 | Sedang | — |
| 16–20 | **Puncak** | Pulang kerja (kuat di perumahan dan kawasan industri) |
| 20–22 | Sedang | Kampus dan wisata tetap ramai |
| 22–07 | Sangat rendah | Hanya cabang 24 jam |

**Profil jam selama Ramadan** (cabang mayoritas Muslim): siang (07–15) turun ±30%, lonjakan 15.30–17.45 menjelang berbuka, sepi saat berbuka (±18.00–19.00), ramai lagi sesudah tarawih (19.30–21.30). Cabang 24 jam punya lonjakan kecil saat sahur (02.30–04.00).

**Faktor hari:** Sabtu +12%, Minggu +8% (kecuali cabang perkantoran: Sabtu −15%, Minggu −25%). Masa gajian (tanggal 25 sampai tanggal 3) +8%, tanggal 15–24 −5%.

**Isi keranjang:**

- Jumlah baris produk per struk: rata-rata 3 (rentang 1–15). Saat krisis turun sekitar 10%, menjelang hari raya naik 30–60%.
- Jumlah per baris tergantung kategori: umumnya 1–2; air mineral dan mi instan per bungkus 1–6; rokok 1–2 bungkus; sembako hampir selalu 1.
- Pemilihan produk berbobot popularitas × tren kategori × faktor musiman. Ada aturan keterkaitan ringan supaya *market basket analysis* menghasilkan sesuatu: mi instan + telur, kopi + gula, sirup + gula saat Ramadan, minuman ringan + snack saat Tahun Baru.

## Skenario makro: krisis lalu pulih

Indeks permintaan turun 16% dari awal 2008 ke titik terendah di 2010 Q1, kembali ke 100 di 2010 Q4, lalu tumbuh sekitar 3 poin per kuartal sampai 124 di akhir 2012.

&#91;embedded content: Kurva target skenario PRD (asumsi, bukan data nyata) · 20 kuartal 2008–2012\]

Indeks ini mengalikan jumlah struk dan nilai keranjang di semua cabang. Cabang dengan sensitivitas krisis tinggi memakai penurunan 1,5× lebih dalam, cabang perumahan dan kampus 0,5×. Penurunan terjadi lewat dua jalur: jumlah kunjungan turun sekitar 60% dari total efek, isi keranjang menyusut sekitar 40%. Efek musiman dan cabang baru ditumpuk di atas kurva ini.

## Musiman & hari raya

Lonjakan terbesar terjadi 1–2 minggu sebelum Lebaran. Ramadan, Natal, dan Tahun Baru menghasilkan lonjakan yang lebih kecil dan bergantung wilayah. Karena Ramadan dan Lebaran maju sekitar 11 hari setiap tahun, puncaknya bergeser dari Oktober (2008) ke Agustus (2012). Ini pola yang bagus untuk ditunjukkan di dashboard.

**Tanggal acuan** (penetapan pemerintah):

| Tahun | Awal Ramadan | Idul Fitri | Nyepi (Bali tutup) |
| --- | --- | --- | --- |
| 2008 | 1 Sep | 1 Okt | 7 Mar |
| 2009 | 22 Agu | 20 Sep | 26 Mar |
| 2010 | 11 Agu | 10 Sep | 16 Mar |
| 2011 | 1 Agu | 31 Agu | 5 Mar |
| 2012 | 21 Jul | 19 Agu | 23 Mar |

Natal selalu 25 Des dan Tahun Baru 1 Jan. Tanggal Ramadan dan Nyepi perlu dicek ulang sebelum generator dijalankan (keputusan terbuka #8).

**Efek per event** (pengali terhadap hari biasa di periode yang sama; H = hari raya):

| Event | Periode | Jumlah struk | Kategori yang naik | Catatan wilayah |
| --- | --- | --- | --- | --- |
| Menjelang Ramadan | H-14 s.d. H-1 awal puasa | naik bertahap sampai 1,25× | sembako +40%, sirup +80%, kurma ×5 dari basis kecil, susu kental manis +40% | Lemah di Denpasar, Kupang, Manado |
| Selama Ramadan | 30 hari | ±1,05× (pola jam berubah) | kurma, sirup, susu kental manis, biskuit tetap tinggi; snack dan minuman siang turun | Idem |
| Menjelang Lebaran | H-14 s.d. H-1 | puncak 1,3–1,6× di H-7 s.d. H-2 | biskuit kaleng ×6, kue kering dan parsel, sirup ×3, minuman ringan ×2, sembako +60% | Kota tujuan mudik naik lebih tinggi mulai H-5 |
| Hari Lebaran | H dan H+1 | 0 (tutup) atau 0,3× | — | Cabang mayoritas Muslim tutup H; buka setengah hari H+1 |
| Sesudah Lebaran | H+2 s.d. H+7 | 0,5–0,7× di Jabodetabek; 1,2× di kota tujuan mudik | air mineral, snack | Arus balik; normal lagi di H+10 |
| Menjelang Natal | 11–24 Des | 1,1× umum; 1,4–1,6× di Kupang dan Manado | cokelat dan biskuit hadiah, sirup, minuman ringan, kue | Juga sedang di Denpasar dan Pontianak |
| Hari Natal | 25 Des | 0,4× umum; tutup di Kupang dan Manado | — | — |
| Menjelang Tahun Baru | 26–31 Des | 1,15×; puncak 31 Des sore | minuman ringan, snack, air mineral, rokok | Denpasar (wisata) 1,4× |
| Tahun Baru | 1 Jan | 0,5×, pagi sangat sepi | — | — |
| Nyepi | 1 hari | 0 (tutup) | Hari sebelumnya 1,3× | Hanya Bali |

**Pola musiman lain** (aktif secara default, bisa dimatikan di konfigurasi): tahun ajaran baru (pertengahan Jul) menaikkan alat tulis ×3; musim buah (durian, rambutan, manggis Nov–Feb; mangga Sep–Des); musim hujan (Nov–Mar) menaikkan obat masuk angin dan anti nyamuk. Imlek dan Idul Adha tidak dimodelkan.

## Tren per kategori

Setiap kategori punya tiga parameter: **tren jangka panjang** (pertumbuhan unit per tahun), **respons krisis** (perubahan unit di titik terendah dibanding kondisi tanpa krisis), dan **profil musiman** (bagian sebelumnya). Barang kebutuhan pokok dan barang murah bertahan atau naik saat krisis; barang premium dan impulsif turun paling dalam.

| Kategori | Tren unit per tahun | Respons krisis | Catatan |
| --- | --- | --- | --- |
| Kurma & Makanan Musiman | +20% | −10% | Hampir nol di luar Ramadan–Lebaran; makin besar tiap tahun |
| Minuman Kesehatan | +18% (mulai 2010) | −15% | Didorong peluncuran SKU isotonik dan probiotik baru |
| Sirup & Minuman Serbuk | +8% | −5% | Puncak sangat tinggi saat Ramadan dan Lebaran |
| Susu Cair | +7% | −8% | — |
| Sembako | +6% | **+8%** | Orang lebih banyak masak di rumah saat krisis |
| Air Minum Dalam Kemasan | +6% | −3% | — |
| Kopi & Teh | +5% | 0% | Sachet naik, kemasan besar turun |
| Perawatan Pribadi, Rumah Tangga | +5% | −5% | Saat krisis bergeser ke ukuran kecil atau sachet |
| Mi & Makanan Instan | +4% | **+12%** | Pengganti makan di luar yang paling murah |
| Bumbu & Bahan Masak | +4% | +3% | Ikut naik bersama sembako |
| Telur & Protein Segar | +3% | +5% | Telur ayam kampung turun 6% per tahun, bergeser ke telur ras |
| Sayur | +2% | 0% | Harga fluktuatif, volume stabil |
| Rokok | +2% | −3% | Bergeser ke bungkus isi lebih sedikit |
| Buah | +1% | −20% | Buah impor (apel, pir, anggur) −30% dan pulih lambat; buah lokal stabil |
| Biskuit & Wafer, Roti & Kue | +3% | −10% | — |
| Makanan Kaleng & Olahan | 0% | −10% | Datar |
| Bayi & Anak | +2% | −12% | Susu formula pindah ke kemasan kecil; popok stabil |
| Cokelat & Permen | 0% | −20% | Baru kembali ke level 2008 di akhir 2012 |
| Snack Gurih | −1% | −18% | Kacang mete dan snack premium −25%; snack murah stabil |
| Minuman Ringan | −2% | −15% | Minuman bersoda turun 4% per tahun, digantikan teh dalam kemasan |
| Alat Tulis | −5% | −10% | Turun struktural, ada puncak tahun ajaran baru |
| Obat Bebas & Vitamin | +4% | 0% | Naik saat musim hujan |

**Efek “turun kelas” (*trading down*)**: selama krisis, porsi penjualan pindah dari ukuran besar ke ukuran kecil dan dari produk premium ke produk murah dalam kategori yang sama. Karena itu setiap kategori utama punya pasangan SKU besar/kecil atau premium/ekonomis.

## Harga harian & inflasi

`ms_harga_harian` tetap berisi satu harga per produk, per cabang, per hari, dengan tiga komponen asli: `harga_berlaku_cabang`, `modal_cabang`, `biaya_cabang`. Untuk 41 produk asli, harga awal Januari 2008 di 3 cabang asli memakai nilai dari dataset asli. Produk baru diberi harga dasar yang wajar untuk tahun 2008.

**Pembentuk harga:**

1. **Harga dasar** per produk (Rp, Jan 2008).
2. **Faktor wilayah**: Jawa 1,00; Bali 1,05; Sulawesi 1,07; Kalimantan 1,08; NTT 1,12 (biaya logistik).
3. **Inflasi kumulatif per kategori**, mengikuti kira-kira inflasi tahunan Indonesia (perkiraan, perlu dicek ke BPS): 2008 ±11%, 2009 ±3%, 2010 ±7%, 2011 ±4%, 2012 ±4%. Bahan segar dan sembako lebih bergejolak, barang olahan lebih halus.
4. **Kejutan harga**: kenaikan BBM akhir Mei 2008 (semua kategori naik bertahap 3–8% dalam 2 bulan); lonjakan cabai dan bawang akhir 2010 – awal 2011 (sampai 2–3×); harga sembako dan segar naik 5–15% di H-14 s.d. H Lebaran.
5. **Pembulatan** ke Rp 50 untuk harga di bawah Rp 10.000 dan ke Rp 100 di atasnya. Harga diubah dalam langkah, bukan tiap hari: bahan segar bisa berubah tiap 1–3 hari, barang olahan tiap 1–3 bulan.

**Modal dan biaya** dihitung dari margin kotor per departemen, sehingga `harga > modal + biaya` di semua baris:

| Departemen | Margin kotor |
| --- | --- |
| Sembako, Rokok | 4–7% |
| Susu & Bayi, Minuman | 10–15% |
| Bahan Masak, Mi Instan | 8–12% |
| Makanan Segar | 15–25% |
| Perawatan Pribadi, Rumah Tangga, Kesehatan | 15–20% |
| Makanan Ringan, Kurma & Musiman, Umum | 20–30% |

`biaya_cabang` = 1–3% dari harga (penanganan, susut), lebih tinggi untuk bahan segar. Di `tr_penjualan`, `harga_satuan` adalah salinan harga hari itu, supaya omzet bisa dihitung tanpa join ke tabel harga.

## Volume data & parameter skala

Pada skala sedang (default), hasilnya sekitar **7 juta struk dan 21 juta baris penjualan** dari ±35.000 hari-toko. Ukurannya diatur dengan satu parameter `skala` yang mengalikan volume dasar tanpa mengubah pola.

| Skala | Pengali | Struk | Baris `tr_penjualan` | Perkiraan ukuran CSV | Cocok untuk |
| --- | --- | --- | --- | --- | --- |
| Kecil | 0,25 | ±1,8 juta | ±5,3 juta | ±400 MB | Uji cepat, laptop, Looker Studio |
| Sedang (default) | 1 | ±7 juta | ±21 juta | ±1,6 GB | Power BI, Tableau, Metabase di atas MySQL/PostgreSQL |
| Besar | 2 | ±14 juta | ±42 juta | ±3,2 GB | Latihan optimasi query dan agregasi |

`ms_harga_harian` versi harian penuh berisi ±9,3 juta baris (±600 MB) di semua skala. Versi “hanya saat harga berubah” sekitar 1 juta baris, tapi query lama yang join per tanggal harus diubah (keputusan terbuka #4).

Tabel master tetap kecil: 30 cabang, ±275 produk, ±400 karyawan.

**Parameter lain di `config.yaml`:** `seed` (supaya hasil bisa diulang), periode, daftar dan jadwal buka cabang, kurva indeks makro, pengali tiap event, tren dan respons krisis per kategori, toggle pola opsional, dan format output.

## Deliverables & format output

| # | Deliverable | Isi |
| --- | --- | --- |
| 1 | `generate_phi_minimart.py` + `config.yaml` | Generator Python (pandas/numpy) yang dijalankan sekali dan menghasilkan semua tabel; tiap parameter di bagian sebelumnya bisa diatur |
| 2 | Dump MySQL | Satu file `.sql` per tabel; kompatibel MySQL 5.7/8.0 dan MariaDB; InnoDB, utf8mb4, foreign key opsional; `CREATE TABLE` mempertahankan kolom asli |
| 3 | CSV per tabel | Untuk impor ke Power BI, Tableau, Looker Studio, atau PostgreSQL; header di baris pertama, tanggal format ISO |
| 4 | Kamus data (`DATA_DICTIONARY.md`) | Penjelasan setiap tabel dan kolom, kode, dan relasi |
| 5 | Kunci jawaban (`events_ground_truth.csv`) | Daftar semua pola yang ditanam: tanggal, cabang, kategori, jenis event, besar efek. Dipakai untuk mengecek apakah dashboard berhasil memunculkannya |
| 6 | Laporan validasi (`validation_report.md`) | Hasil semua pengecekan di bagian kriteria penerimaan, plus ringkasan statistik per tahun dan cabang |
| 7 | `README.md` | Cara menjalankan, cara impor, dan pernyataan bahwa data ini **sintetis** dan dikembangkan dari PHI Minimart |

## Kriteria penerimaan

Data dianggap selesai jika semua pengecekan di bawah lolos dan tercatat di laporan validasi.

**Integritas (harus 0 pelanggaran):**

- [ ] Tidak ada kode yatim: semua kode cabang, kota, produk, kategori, kasir, dan struk punya pasangan di tabel masternya.
- [ ] Tidak ada transaksi di cabang sebelum `tgl_buka`, di luar jam operasional, atau di hari tutup (Lebaran, Natal di Kupang/Manado, Nyepi di Bali).
- [ ] Tidak ada transaksi oleh kasir di luar masa kerja atau shiftnya.
- [ ] Tidak ada produk terjual sebelum `tgl_mulai_jual` atau sesudah `tgl_akhir_jual`.
- [ ] Setiap baris penjualan punya harga di `ms_harga_harian` untuk tanggal dan cabang yang sama, dan `harga_satuan` sama dengan harga itu.
- [ ] `harga > modal + biaya` di semua baris harga; `total_belanja` struk sama dengan jumlah `subtotal` barisnya.

**Pola (harus terlihat di data):**

- [ ] Indeks omzet riil *same-store* (harga konstan 2008) per kuartal berada dalam ±3 poin dari kurva target; titik terendah di 2009 Q4 – 2010 Q1; 2012 Q4 ≥ 120.
- [ ] Cabang dengan sensitivitas krisis tinggi turun lebih dalam daripada cabang perumahan/kampus.
- [ ] Omzet harian H-7 s.d. H-2 Lebaran ≥ 1,3× rata-rata 28 hari sebelum Ramadan, di cabang mayoritas Muslim.
- [ ] Minggu menjelang Natal di Kupang dan Manado ≥ 1,4× rata-rata November.
- [ ] Arah tren unit setiap kategori (naik/turun) sesuai tabel tren per kategori.
- [ ] Rata-rata baris per struk 2,5–3,5; jam puncak hari biasa ada di 16–20.

**Teknis:**

- [ ] Seed yang sama menghasilkan file yang identik (dicek dengan hash).
- [ ] Dump bisa di-import bersih ke MySQL 8.0 dan query contoh dari tutorial PHI Minimart asli tetap jalan.
- [ ] Generator skala sedang selesai di bawah 30 menit di laptop biasa (8 GB RAM).

## Keputusan terbuka

| # | Keputusan | Pilihan | Rekomendasi |
| --- | --- | --- | --- |
| 1 | Data 2008 asli di 3 cabang | (a) Dibangkitkan ulang mengikuti model baru; (b) dipertahankan apa adanya | (a). Data asli tidak punya struk dan jam, dan jumlah beli 1–20 per baris tidak cocok dengan model keranjang. Kode cabang, produk, dan harga awalnya tetap dipakai |
| 2 | Kedalaman krisis | (a) Sesuai permintaan: titik terendah awal 2010, pulih mulai pertengahan 2010; (b) lebih dekat data nyata: terendah pertengahan 2009, pulih mulai akhir 2009 | (a) sebagai default, (b) disediakan sebagai preset di konfigurasi |
| 3 | Skala volume | Kecil / Sedang / Besar | Sedang; jalankan Kecil dulu untuk uji |
| 4 | Bentuk `ms_harga_harian` | (a) Harian penuh (±9,3 juta baris); (b) hanya saat harga berubah (±1 juta baris) | (a), demi kompatibilitas dengan query asli |
| 5 | Nama produk | (a) Generik; (b) merek asli | (a), aman untuk dibagikan di portofolio |
| 6 | Kategori rokok | Disertakan / tidak | Disertakan; porsinya besar di minimarket Indonesia. Bisa dimatikan |
| 7 | Tool dashboard yang dipakai | Power BI / Tableau / Looker Studio / Metabase / lainnya | Perlu jawaban: menentukan format output utama dan skala yang masuk akal |
| 8 | Tanggal hari raya | Pakai tabel di PRD / dicek ulang ke kalender resmi | Dicek ulang (terutama awal Ramadan dan Nyepi) sebelum generator final dijalankan |

## Sumber

- Dataset asli: `phi_minimart_mysql_v0_1_sql`, dari [arsip Google Code contoh-database](https://code.google.com/archive/p/contoh-database/).
- Kondisi ekonomi 2008: [Bank Indonesia, Laporan Perekonomian Indonesia 2008](https://www.bi.go.id/id/publikasi/laporan/Pages/lpi_2008.aspx).
- Pertumbuhan 2009: [Bank Indonesia, Laporan Perekonomian Indonesia 2009, Bab I](https://www.bi.go.id/id/publikasi/laporan/Documents/9d7829d50c114cd59e2a7093ffba3078BabI1.pdf).
- PHK di industri ekspor: [Bank Indonesia, Mengatasi Dampak Krisis Global melalui APBN 2009](https://www.bi.go.id/en/iru/economic-policies/Documents/985debbc3e664ec187b0e60618f60b39APBNPenyesuaian_20091.pdf).
- Idul Fitri 2008: [NU Online](https://nu.or.id/warta/1-syawal-1429-hijriyah-ditetapkan-1-oktober-2008-vKd7Y); 2009: [NU Online](https://www.nu.or.id/warta/perhitungan-lapan-idul-fitri-20-september-vOseF); 2010: [The Jakarta Post](https://www.thejakartapost.com/news/2010/09/09/idul-fitri-starts-friday.html); 2010–2012: [Calendarific](https://calendarific.com/holiday/indonesia/idul-fitri).
- Awal Ramadan 2009–2012: [Infoplease (arsip)](https://webarchive.library.unt.edu/eot2008/20090117035619/http:/www.infoplease.com/spot/islamicholidays.html); 2012: [NU Online](https://nu.or.id/news/ri-needs-special-body-to-harmonize-ramadhan-idul-fitri-CkXFx).
- Angka inflasi tahunan dan tanggal Nyepi berasal dari ingatan (perkiraan) dan perlu dicek ke BPS dan kalender resmi.
