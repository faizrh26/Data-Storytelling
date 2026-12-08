# PLAN.md — Generator Data Sintetis PHI Minimart 2008–2012

Status: Draft untuk Checkpoint 1. Sumber kebenaran: `PRD Sintesis Data PHI Minimart 2008-2012.md`.
Dump asli: `phi_minimart_mysql_v0.1.sql.txt` (tidak diubah, hanya di-parse).

## Keputusan & arahan yang sudah disepakati

- Data 2008 dibangkitkan ulang; kode cabang/produk + harga awal Jan 2008 tetap dipakai (Keputusan PRD #1).
- Skenario krisis default: titik terendah 2010 Q1; preset `realistis` (terendah pertengahan 2009) di config (PRD #2).
- Skala kecil/sedang/besar; jalankan kecil dulu, lalu sedang.
- `ms_harga_harian` harian penuh (kompatibel query lama) (PRD #4).
- Nama produk generik + ukuran, tanpa merek (PRD #5). Rokok ikut, bisa dimatikan via config (PRD #6).
- Lokasi repo: `phi-minimart-synth/` di dalam folder ini (`Dashboard Presentasi Data dan Storytelling/`), bukan di root.
- Output: CSV + dump MySQL + folder Power BI Parquet (+ `POWERBI_GUIDE.md`), sesuai target dashboard Power BI.
- `tr_struk.jumlah_item` = **jumlah baris produk dalam struk** (rata-rata ~3, sesuai PRD). Total unit fisik tetap tersedia via `SUM(tr_penjualan.jumlah_pembelian)`.
- Tanggal hari raya memakai tabel PRD; Nyepi dan awal Ramadan ditandai "perlu diverifikasi" di README (PRD #8, Keputusan #8 prompt). Tidak mencari tanggal sendiri.
- Semua cabang berukuran sama: 9 kasir, ~180 struk/hari (skala sedang), faktor tetap per cabang 0,85–1,15. Cabang 24 jam +3 kasir malam.
- **Keputusan user (6 Des 2026): produk baseline ditambah dari 41 menjadi 108** — 41 produk asli dari dump + 67 produk warisan generik (nama generik+ukuran, harga dasar 2008, tanpa merek). Total katalog menjadi **108 baseline + 235 SKU baru = 343 SKU**. Penyimpangan dari PRD (41 asli / 276 SKU) dicatat di Asumsi A15 dan dilaporkan di laporan akhir; ini tidak menambah fitur baru, hanya menggemukkan `products.csv` agar tiap kategori lebih kaya isinya.

## Hasil parse dump asli (fact-checked)

- `ms_propinsi`: 34 baris (`P01`–`P34`). `ms_kota`: 95 baris. `ms_cabang`: 500 baris (semua 30 target ada). `ms_karyawan`: 30 baris.
- `ms_produk`: **41 produk** (`PROD-0000001`–`PROD-0000041`). Terverifikasi dari file: `PROD-0000001`–`0000012` = KTG-003 sayur; `0000013`–`0000026` = KTG-002 makanan-minuman; `0000027`–`0000041` = KTG-001 buah (lihat tabel 0).
- `ms_harga_harian`: 45.018 baris = 41 produk × 366 hari (2008, leap year, `2008-01-01`–`2008-12-31`) × 3 cabang (`CABANG-039/047/065`). Harga acuan 2008-01-01 di `CABANG-047` terverifikasi lengkap (41 produk) dan dipakai sebagai `harga_dasar_2008` untuk 41 produk asli + turunan inflasi wilayah untuk cabang lain.
- `tr_penjualan`: jam selalu `00:00:00`, `jumlah_pembelian` 1–20 — tidak dipakai untuk model baru (dibangkitkan ulang).

### Tabel 0 — 41 produk asli → taksonomi baru

| Kode | Nama asli (dump) | Kategori baru | Departemen |
|---|---|---|---|
| PROD-0000001 | bawang merah 1kg | KTG-002 Sayur | DEP-01 |
| PROD-0000002 | bawang putih 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000003 | buncis 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000004 | kacang panjang 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000005 | kacang hijau 1 kg (sembako — pindah dari KTG-002 ke KTG-005 di taksonomi baru, lihat Asumsi A14) | KTG-005 Sembako | DEP-02 |
| PROD-0000006 | kentang 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000007 | ketimun 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000008 | kobis 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000009 | tomat 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000010 | ubi kayu basah 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000011 | ubi jalar 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000012 | wortel 1 kg | KTG-002 Sayur | DEP-01 |
| PROD-0000013 | susu kotak (800 ml) | KTG-018 Susu Cair | DEP-05 |
| PROD-0000014 | telur ayam ras 1 kg | KTG-003 Telur & Protein | DEP-01 |
| PROD-0000015 | telur ayam kampung 1 kg | KTG-003 Telur & Protein | DEP-01 |
| PROD-0000016 | mie instant 1 kotak (40 bungkus) | KTG-007 Mi & Instan | DEP-02 |
| PROD-0000017 | air mineral 600 ml | KTG-013 AMDK | DEP-04 |
| PROD-0000018 | jus kesehatan 600 ml | KTG-017 Minuman Kesehatan | DEP-04 |
| PROD-0000019 | nasi goreng instant (1 ons) | KTG-007 Mi & Instan | DEP-02 |
| PROD-0000020 | snack gurih 1 ons | KTG-010 Snack Gurih | DEP-03 |
| PROD-0000021 | kacang goreng 1 kg | KTG-010 Snack Gurih | DEP-03 |
| PROD-0000022 | kacang mete 1 kg | KTG-010 Snack Gurih | DEP-03 |
| PROD-0000023 | markisa 600 ml (sirup, lihat Asumsi A11) | KTG-015 Sirup & Serbuk | DEP-04 |
| PROD-0000024 | bumbu fried chicken | KTG-006 Bumbu & Bahan Masak | DEP-02 |
| PROD-0000025 | susu kotak 1 l | KTG-018 Susu Cair | DEP-05 |
| PROD-0000026 | minuman probiotik | KTG-017 Minuman Kesehatan | DEP-04 |
| PROD-0000027 | jeruk 1 kg | KTG-001 Buah | DEP-01 |
| PROD-0000028 | apel 1 kg | KTG-001 Buah | DEP-01 |
| PROD-0000029 | alpukat 1 kg | KTG-001 Buah | DEP-01 |
| PROD-0000030 | belimbing 1 kg | KTG-001 Buah | DEP-01 |
| PROD-0000031 | durian 1 kg (musiman) | KTG-001 Buah | DEP-01 |
| PROD-0000032 | kelapa muda | KTG-001 Buah | DEP-01 |
| PROD-0000033 | mangga 1 kg (musiman) | KTG-001 Buah | DEP-01 |
| PROD-0000034 | Manggis 1 kg (musiman) | KTG-001 Buah | DEP-01 |
| PROD-0000035 | nenas 1 kg | KTG-001 Buah | DEP-01 |
| PROD-0000036 | nangka 1 kg | KTG-001 Buah | DEP-01 |
| PROD-0000037 | pepaya 1 buah | KTG-001 Buah | DEP-01 |
| PROD-0000038 | pisang 1 sisir | KTG-001 Buah | DEP-01 |
| PROD-0000039 | rambutan 1 kg (musiman) | KTG-001 Buah | DEP-01 |
| PROD-0000040 | salak 1 kg | KTG-001 Buah | DEP-01 |
| PROD-0000041 | semangka 1 buah | KTG-001 Buah | DEP-01 |

`kode_item` asli (`ITM-001`–`ITM-039`; ada duplikat `ITM-022/ITM-023` di dump) dipertahankan apa adanya untuk 41 produk ini; SKU baru mulai `ITM-040` dan tidak duplikat.

### Tabel 0b — 67 produk warisan generik (baseline tambahan, nama generik+ukuran, tanpa merek)
Produk warisan di bawah ini *bukan* dari dump asli (murni buatan). Semuanya tersedia mulai 2008-01-01 dan dipakai sebagai stok baseline bersama 41 produk asli agar total baseline = 108 SKU. Kode `PROD-` dan `ITM-` dilanjutkan dari yang baru tersedia (PROD-0000042+ / ITM-040+), tersimpan di `products.csv` kolom `sumber` = `warisan`.

| KTG | Produk warisan (nama generik + ukuran 2008) | Harga dasar 2008 (Rp) |
|---|---|---|
| KTG-001 Buah | jeruk nipis 1 kg, jambu biji 1 kg, jambu air 1 kg, kelengkeng 1 kg, leci 1 kg | 12000, 14000, 16000, 38000, 52000 |
| KTG-002 Sayur | cabai merah 1 kg, cabai rawit 1 kg, bawang bombay 1 kg, bayam 1 ikat, jagung manis 1 kg, terong 1 kg, labu siam 1 kg | 30000, 45000, 23000, 8000, 12000, 14000, 10000 |
| KTG-003 Telur & Protein | telur ayam kampung 1 butir, tahu 1 bungkus, tempe 1 papan, nugget beku 500 g, sosis segar 500 g, ayam potong 1 kg | 2500, 5000, 6000, 38000, 45000, 28000 |
| KTG-004 Roti & Kue | roti isi 1 kemasan, bakpao 1 bungkus, donat 1 kotak, bolu gulung 1 kotak | 2500, 8000, 12000, 10000 |
| KTG-005 Sembako | beras 5 kg, beras 10 kg, beras 2,5 kg, gula pasir 1 kg, gula 500 g, minyak goreng 1 L, minyak goreng 2 L, tepung terigu 1 kg, tepung beras 500 g, garam 500 g, ketan 1 kg, bihun 1 bungkus, maizena 1 bungkus | (lihat SKU tabel) |
| KTG-006 Bumbu & Bahan Masak | kecap manis 275 ml, saus sambal 200 ml, saus tomat 200 ml, santan instan 200 ml, bumbu instan ayam 1 bungkus, bumbu opor 1 bungkus, bumbu rendang 1 bungkus, kaldu bubuk 100 g, bawang goreng 100 g, terasi 1 bungkus, saus tiram 150 ml | (lihat SKU tabel) |
| KTG-007 Mi & Instan | mie instant goreng 85 g, mie instan kuah 75 g, mie gelas 75 g, nasi instan 1 porsi, bihun instan 1 bungkus, mi telur 200 g, mi eko 85 g, spaghetti 400 g, macaroni 250 g, mi soun 1 bungkus | (lihat SKU tabel) |
| KTG-008 Makanan Kaleng | sarden 425 g, kornet 170 g, sosis kaleng 1 kaleng, daging kaleng 200 g | 14000, 9800, 10500, 16000 |
| KTG-010 Snack Gurih | kacang tanah 500 g, kacang eko 250 g, keripik singkong 200 g, keripik kentang 85 g, keripik singkong pedas 200 g, kerupuk 250 g, emping 250 g, snack jagung 80 g | 18000, 7000, 8000, 6500, 9500, 5500, 14000, 4500 |
| KTG-011 Biskuit & Wafer | wafer cokelat 1 bungkus, wafer susu 1 bungkus, biskuit isi 10 bungkus, roti kering 1 kemasan, biskuit air 1 bungkus, cracker 1 bungkus, kue keju 1 kemasan, biskuit jahe 1 kemasan | 3000, 3000, 12000, 8500, 4000, 5500, 9500, 6000 |
| KTG-012 Cokelat & Permen | cokelat batang 80 g, cokelat eko 40 g, permen susu 1 kemasan, gummy 1 kemasan, cokelat kacang 80 g, permen asam 1 kemasan | 12000, 5500, 4500, 5000, 11000, 4000 |
| KTG-013 AMDK | air mineral 1,5 L, air mineral gelas 240 ml, air mineral galon 19 L, air mineral 1 L | 3200, 1500, 16500, 2200 |
| KTG-014 Minuman Ringan | soda cola 390 ml, soda jeruk 390 ml, soda limau 390 ml, teh dalam kemasan 350 ml, teh botol 450 ml, minuman jeli 250 ml, minuman jeli besar 500 ml, susu kedelai 200 ml, minuman berenergi 250 ml, minuman berenergi jumbo 325 ml | (lihat SKU tabel) |
| KTG-015 Sirup & Serbuk | sirup cocopandan 600 ml, sirup jeruk 600 ml, sirup leci 600 ml, sirup melon 600 ml, minuman serbuk jeruk 1 sachet, serbuk cokelat 1 bungkus, serbuk jahe 1 bungkus, sirup eko 600 ml, serbuk asam 1 bungkus | (lihat SKU tabel) |
| KTG-016 Kopi & Teh | kopi sachet 1 renceng, kopi bubuk 100 g, kopi tubruk 200 g, kopi eko 100 g, teh celup 20 kantong, teh tubruk 100 g, kopi sachet ginseng 1 renceng, teh manis 1 cup, kopi sachet cokelat 1 renceng, teh botol jeruk 450 ml | 9500, 14000, 18000, 9000, 8000, 5000, 12000, 1500, 11000, 3400 |
| KTG-017 Minuman Kesehatan | jus buah botol 350 ml, isotonik 500 ml, isotonik kecil 350 ml, jus sari buah 1 L, minuman yogurt 1 botol, jus sayur 1 botol | 6500, 6000, 4200, 14000, 8500, 7500 |
| KTG-018 Susu Cair | susu UHT 200 ml, susu kotak 1 L cokelat, susu kotak 800 ml cokelat, susu segar 1 L | 4500, 14500, 12500, 16000 |
| KTG-019 SKM & Bubuk | susu kental manis kaleng 370 g, SKM sachet 1 renceng, susu bubuk 400 g, susu bubuk cokelat 400 g, susu bubuk eko 400 g, susu evaporasi 1 kaleng | 8500, 9500, 32000, 33500, 26000, 11000 |
| KTG-020 Bayi & Anak | popok bayi S 1 pack, popok bayi M 1 pack, popok bayi L 1 pack, susu formula 1 400 g, susu formula 2 400 g, bubur bayi 1 box, tisu basah bayi 1 pack, susu formula kecil 200 g | (lihat SKU tabel) |
| KTG-021–023 Perawatan Pribadi | sabun mandi 1 batang, sabun mandi cair 250 ml, sampo 170 ml, sampo refil 340 ml, kondisioner 170 ml, sampo sachet 1 renceng, bedak 1 bungkus, sabun wajah 1 batang; pasta gigi 100 g, pasta gigi eko 100 g, sikat gigi 1 buah, kumur 250 ml; pembalut 1 pack, pembalut eko 1 pack, pantyliner 1 pack, pembalut max 1 pack, pembalut malam 1 pack | (lihat SKU tabel) |
| KTG-024–027 Rumah Tangga | deterjen bubuk 900 g, deterjen eko 900 g, sabun cuci piring 1 botol, pelembut pakaian 1 botol, pemutih 1 botol; pembersih lantai 1 botol, pengharum ruangan 1 kaleng; tisu wajah 1 kotak, tisu gulung 1 pack, sapu tangan 1 pack; obat nyamuk bakar 1 kemasan, obat nyamuk semprot 1 kaleng, baterai AA 1 set, korek api 1 pak, lampu 1 buah | (lihat SKU tabel) |
| KTG-028 Kesehatan | obat sakit kepala 1 kemasan, obat masuk angin 1 kemasan, vitamin C 1 botol, obat batuk 1 botol, balsem 1 botol, plester 1 kemasan, vitamin eko 1 botol, minyak angin 1 botol | (lihat SKU tabel) |
| KTG-029 Rokok | kretek 1 bungkus, kretek filter 1 bungkus, rokok putih 1 bungkus, kretek eko 1 bungkus, rokok putih filter 1 bungkus, kretek mild 1 bungkus, kretek ekonomi 1 bungkus, kretek 1/2 bungkus | 8500, 9500, 11000, 6500, 11500, 10500, 5500, 4500 |
| KTG-030 Alat Tulis | buku tulis 1 pack, pulpen 1 buah, pensil 1 set, penghapus 1 buah, buku gambar 1 buah, map 1 buah | 18000, 3500, 2500, 1500, 15000, 4000 |

Produk warisan di atas secara fisik adalah "SKU baru" dalam arti belum ada di dump, tetapi untuk katalog final mereka dikelompokkan sebagai baris tersendiri di `products.csv` daripada digabung ke dalam 235 baris SKU baru di Daftar. Artinya, total baris unik di `products.csv` = **41 (`sumber=asli`, PROD-0000001–0000041) + 67 (`sumber=warisan`, PROD-0000042–0000108) + 235 (`sumber=baru`, PROD-0000109–0000366) = 343 SKU unik**, dengan baseline 108 (asli + warisan) tersedia sejak 2008-01-01 dan ~20 SKU dari kelompok `baru` bertag `tgl_mulai_jual` 2009–2012 (lifecycle PRD). Tabel dibawah ini (§Daftar SKU, 150–218) mendeskripsikan per kategori total 276 SKU (target PRD); 67 warisan menambah jumlah per kategorinya agar katalog final 343 SKU terpenuhi. Porsi kategori di `products.csv` final: KTG-001 37, KTG-002 29, KTG-003 15, KTG-004 11, KTG-005 14, KTG-006 22, KTG-007 16, KTG-008 8, KTG-009 11, KTG-010 14, KTG-011 14, KTG-012 10, KTG-013 6, KTG-014 10, KTG-015 10, KTG-016 10, KTG-017 11, KTG-018 6, KTG-019 6, KTG-020 8, KTG-021 10, KTG-022 5, KTG-023 5, KTG-024 8, KTG-025 5, KTG-026 5, KTG-027 6, KTG-028 12, KTG-029 8, KTG-030 11 = 343.

## 30 cabang (dari PRD §Cabang & wilayah, semua kode terverifikasi ada di dump)

| Kode | Nama (dump) | Kota | Wilayah | Profil | Buka | Jam |
|---|---|---|---|---|---|---|
| CABANG-047 | Jakarta Pusat 01 | KOTA-046 | Jawa | Perkantoran | Jan 2008 (asli) | 07–22 |
| CABANG-136 | Jakarta Selatan 01 | KOTA-049 | Jawa | Perkantoran, 24 jam | Jan 2008 | 24 jam |
| CABANG-008 | Jakarta Timur 01 | KOTA-048 | Jawa | Perumahan | Jan 2008 | 07–22 |
| CABANG-013 | Bekasi 01 | KOTA-038 | Jawa | Kawasan industri | Jan 2008 | 07–22 |
| CABANG-168 | Bekasi 02 | KOTA-038 | Jawa | Kawasan industri | Jul 2008 | 07–22 |
| CABANG-221 | Bandung 01 | KOTA-036 | Jawa | Kawasan industri (tekstil) | Jan 2008 | 07–22 |
| CABANG-003 | Bogor 01 | KOTA-039 | Jawa | Perumahan | Jan 2008 | 07–22 |
| CABANG-087 | Cirebon 01 | KOTA-041 | Jawa | Perumahan | Feb 2012 | 07–22 |
| CABANG-026 | Semarang 01 | KOTA-053 | Jawa | Perumahan | Sep 2010 | 07–22 |
| CABANG-075 | Surakarta 01 | KOTA-051 | Jawa | Perumahan | Mar 2011 | 07–22 |
| CABANG-264 | Yogyakarta 01 | KOTA-065 | Jawa | Kampus | Jan 2008 | 07–22 |
| CABANG-065 | Surabaya 01 | KOTA-064 | Jawa | Perkantoran | Jan 2008 (asli) | 07–22 |
| CABANG-082 | Surabaya 02 | KOTA-064 | Jawa | Kawasan industri, 24 jam | Apr 2008 | 24 jam |
| CABANG-114 | Malang 01 | KOTA-060 | Jawa | Kampus | Agu 2010 | 07–22 |
| CABANG-139 | Kediri 01 | KOTA-058 | Jawa | Perumahan | Jun 2011 | 07–22 |
| CABANG-077 | Denpasar 01 | KOTA-066 | Bali | Perumahan | Jan 2008 | 07–22 |
| CABANG-145 | Denpasar 02 | KOTA-066 | Bali | Wisata, 24 jam | Okt 2008 | 24 jam |
| CABANG-190 | Denpasar 03 | KOTA-066 | Bali | Wisata | Mei 2012 | 07–22 |
| CABANG-025 | Kupang 01 | KOTA-069 | NTT | Perumahan | Nov 2010 | 07–22 |
| CABANG-033 | Kupang 02 | KOTA-069 | NTT | Perkantoran | Agu 2012 | 07–22 |
| CABANG-341 | Pontianak 01 | KOTA-070 | Kalimantan | Kota komoditas (sawit, karet) | Jan 2008 | 07–22 |
| CABANG-017 | Balikpapan 01 | KOTA-075 | Kalimantan | Kota komoditas (migas, batu bara) | Jan 2008 | 07–22 |
| CABANG-015 | Banjarmasin 01 | KOTA-073 | Kalimantan | Kota komoditas (batu bara) | Jan 2011 | 07–22 |
| CABANG-127 | Samarinda 01 | KOTA-077 | Kalimantan | Kota komoditas (batu bara) | Apr 2011 | 07–22 |
| CABANG-115 | Palangka Raya 01 | KOTA-074 | Kalimantan | Kota komoditas (sawit) | Sep 2011 | 07–22 |
| CABANG-039 | Makassar 01 | KOTA-080 | Sulawesi | Perkantoran | Jan 2008 (asli) | 07–22 |
| CABANG-041 | Makassar 02 | KOTA-080 | Sulawesi | Perumahan | Jan 2012 | 07–22 |
| CABANG-058 | Manado 01 | KOTA-087 | Sulawesi | Perumahan | Okt 2010 | 07–22 |
| CABANG-144 | Palu 01 | KOTA-085 | Sulawesi | Perumahan | Nov 2011 | 07–22 |
| CABANG-088 | Kendari 01 | KOTA-084 | Sulawesi | Kota komoditas (nikel) | Okt 2012 | 07–22 |

Hitungan aktif: 12 (Jan 2008) → 15 (Des 2008) → 19 (Des 2010) → 25 (Des 2011) → 30 (Des 2012). Tanpa pembukaan 2009–pertengahan 2010 (sesuai PRD). Ramp-up cabang baru: 60% pada bulan 0 → 100% pada bulan 6 (interpolasi linier), tetap selama bulan pertama.

Atribut turunan: `sensitivitas_krisis` (tinggi: Kawasan industri + Kota komoditas; sedang: Perkantoran + Wisata; rendah: Perumahan + Kampus), `mayoritas_muslim` (semua kecuali Denpasar 01–03, Kupang 01–02, Manado 01; catatan: Pontianak ikut pola umum menurut PRD), `kota_tujuan_mudik` (Semarang, Surakarta, Yogyakarta, Malang, Kediri, Cirebon), `jabodetabek` (Jakarta Pusat/Selatan/Timur, Bekasi 01–02, Bogor), `wilayah` untuk faktor harga (Jawa 1,00; Bali 1,05; Sulawesi 1,07; Kalimantan 1,08; NTT 1,12).

## Daftar SKU (343 SKU: 108 baseline + 235 SKU baru)

Sumber: `data/reference/products.csv` (nama generik+ukuran, kategori, harga dasar Jan 2008 Rp, `flag_musiman`, `tgl_mulai_jual`, `tgl_akhir_jual`). Kode `PROD-0000042` dst untuk SKU baru, `ITM-040` dst. Kolom "Varian" menandai pasangan trading-down (ekonomis↔premium / kecil↔besar) dan pasangan market-basket.

### DEP-01 Makanan Segar (margin kotor 15–25%, `biaya` 2–3%), target total 54 SKU
| Kategori | SKU | Harga dasar 2008 (Rp) | Varian / catatan |
|---|---|---|---|
| KTG-001 Buah (20 SKU: 15 asli buah PROD-0000027–0000041 + 5 baru, musiman: durian, rambutan, manggis, mangga) | 15 asli + pir 1 kg 28000, anggur 1 kg 45000, melon 1 buah 18000, stroberi 250 g 22000 (premium), jambu biji 1 kg 14000 | musiman flag untuk durian/rambutan/manggis/mangga; buah impor (apel, pir, anggur) respons krisis −30% |
| KTG-002 Sayur (18 SKU: 11 asli PROD-0000001–0000004, PROD-0000006–0000012 + 7 baru; lihat Asumsi A14) | 11 asli + cabai merah 1 kg 30000, cabai rawit 1 kg 45000, bawang bombai 1 kg 23000, bayam 1 ikat 8000, jagung 1 kg 12000, terong 1 kg 14000, labu siam 1 kg 10000 | cabai/bawang punya shock harga akhir 2010 |
| KTG-003 Telur & Protein (8 SKU: 2 asli PROD-0000014–0000015 + 6 baru) | telur ayam ras 1 kg (asli), kampung (asli), telur kampung 1 butir 2500 (kecil↔besar), tahu 1 bungkus 5000, tempe 1 papan 6000, nugget beku 500 g 38000, sosis segar 500 g 45000, ayam potong 1 kg 28000 | telur kampung turun 6%/thn (pergeseran ke ras) |
| KTG-004 Roti & Kue (8 SKU, baru semua) | roti tawar 400 g 12000, roti tawar jumbo 600 g 16500, roti manis cokelat 6 isi 15000, bolu gulung 10000, donat 1 kotak 12000, bakpao 1 bungkus 8000, roti isi 1 kemasan 2500, kue lapis 1 kotak 20000 | — |

### DEP-02 Bahan Pokok & Masak (margin 8–12% / sembako 4–7%), target total 54 SKU
| Kategori | SKU | Harga dasar 2008 | Varian |
|---|---|---|---|
| KTG-005 Sembako (14 SKU: 1 asli kacang hijau PROD-0000005 pindah ke sini karena sembako, + 13 baru; lihat Asumsi A14) | beras 5 kg 38000, beras 10 kg 72000 (besar), beras 2,5 kg 20000 (kecil), gula pasir 1 kg 10500, gula 500 g 5600 (kecil), minyak goreng 1 L 12500, 2 L 22800 (besar), tepung terigu 1 kg 8000, tepung beras 500 g 7000, garam 500 g 3000, ketan 1 kg 14000, bihun 1 bungkus 4500, maizena 1 bungkus 6000 | besar↔kecil → trading down saat krisis |
| KTG-006 Bumbu & Bahan Masak (14 SKU: 1 asli bumbu fried chicken PROD-0000024 + 13 baru) | bumbu fried chicken (asli), kecap manis 275 ml 9500, kecap manis 600 ml 14500 (besar), saus sambal 200 ml 8000, saus tomat 200 ml 7500, santan instan 200 ml 5500, bumbu instan ayam 1 bungkus 3500, bumbu opor 1 bungkus 4000, bumbu rendang 1 bungkus 4500, kaldu bubuk 100 g 6000, bawang goreng 100 g 12000, terasi 1 bungkus 2500, saus tiram 150 ml 9000, minyak wijen 100 ml 11000 | — |
| KTG-007 Mi & Makanan Instan (12 SKU: 2 asli PROD-0000016, PROD-0000019 + 10 baru) | mie instant 1 kotak (asli 40 bungkus), mie instant goreng 85 g 2500 (menonjol), mie instan kuah 75 g 2200, mie gelas 75 g 3000 (premium), nasi goreng instant (asli), nasi instan 1 porsi 6500, bihun instan 1 bungkus 2800, mi telur 200 g 4500, mi eko 85 g 1400 (ekonomis), spaghetti 400 g 9500, macaroni 250 g 7000, mi soun 1 bungkus 3800 | **pasangan:** mi instant → telur ayam ras (probabilitas kondisional di keranjang, lihat §Rumus) |
| KTG-008 Makanan Kaleng & Olahan (8 SKU, baru semua) | sarden 425 g 14000, kornet 170 g 9800, sosis kaleng 1 kaleng 10500, daging kaleng 200 g 16000, sayur kaleng 1 kaleng 12000, jamur kaleng 1 kaleng 9500, sup kaleng 1 kaleng 8500, buah kaleng 1 kaleng 13000 | flat 0%/thn |
| KTG-009 Kurma & Musiman (6 SKU, baru semua) | kurma 500 g 32000, kurma 1 kg 58000 (besar), kurma eko 500 g 22000, kue kering toples 500 g 35000, parsel Lebaran 1 kotak 150000, biskuit kaleng 1 kaleng 65000 | **semua `flag_musiman=1`**; penjualan hampir nol di luar Ramadan–Lebaran; tren +20%/thn |

### DEP-03 Makanan Ringan (margin 20–30%), target total 38 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-010 Snack Gurih (14 SKU: 3 asli PROD-0000020–0000022 + 11 baru) | snack gurih 1 ons (asli), kacang goreng 1 kg (asli), kacang mete 1 kg (asli), kacang tanah 500 g 18000, kacang eko 250 g 7000, keripik singkong 200 g 8000, keripik kentang 85 g 6500, keripik singkong pedas 200 g 9500, kerupuk 250 g 5500, kacang mete eko 500 g 38000, emping 250 g 14000, stik keju 100 g 7500, snack jagung 80 g 4500, kacang hijau goreng 250 g 9000 | mete & premium −25% saat krisis |
| KTG-011 Biskuit & Wafer (14 SKU, baru semua) | biskuit 1 bungkus 3500, wafer cokelat 1 bungkus 3000, wafer susu 1 bungkus 3000, biskuit isi 10 bungkus 12000, roti kering 1 kemasan 8500, biskuit air 1 bungkus 4000, wafer matcha 1 bungkus 5000, biskuit kacang 1 bungkus 4500, cracker 1 bungkus 5500, biskuit cokelat 10 isi 11500, kue keju 1 kemasan 9500, biskuit jahe 1 kemasan 6000, kue kering nastar 500 g 38000, kue kacang 1 toples 32000 | — |
| KTG-012 Cokelat & Permen (10 SKU, baru semua) | cokelat batang 80 g 12000, cokelat kotak hadiah (musiman) 85000, permen 1 kemasan 5500, cokelat eko 40 g 5500, cokelat premium 100 g 28000, permen susu 1 kemasan 4500, gummy 1 kemasan 5000, marshmallow 1 kemasan 6000, cokelat kacang 80 g 11000, permen asam 1 kemasan 4000 | −20% krisis, kembali level 2008 akhir 2012 |

### DEP-04 Minuman (margin 10–15%), target total 44 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-013 AMDK (6 SKU: 1 asli PROD-0000017 + 5 baru) | air mineral 600 ml (asli) 1200, 1,5 L 3200, gelas 240 ml 1500, galon isi ulang 19 L 16500, air mineral 1 L 2200, air mineral eko 600 ml 800 | **pasangan volume:** air mineral + snack (Tahun Baru) sebagian |
| KTG-014 Minuman Ringan (10 SKU, baru semua) | soda cola 390 ml 4500, soda jeruk 390 ml 4200, soda limau 390 ml 4200, teh dalam kemasan 350 ml 2500, teh botol 450 ml 3200, minuman jeli 250 ml 2800, minuman jeli besar 500 ml 4000, susu kedelai 200 ml 3500, minuman berenergi 250 ml 5500, minuman berenergi jumbo 325 ml 7500 | soda −4%/thn → teh kemasan |
| KTG-015 Sirup & Serbuk (10 SKU: 1 asli PROD-0000023 + 9 baru) | markisa 600 ml (asli) 14000, sirup cocopandan 600 ml 13500, sirup jeruk 600 ml 12500, sirup leci 600 ml 13000, sirup melon 600 ml 12800, minuman serbuk jeruk 1 sachet 1800, serbuk cokelat 1 bungkus 2500, serbuk jahe 1 bungkus 2000, sirup eko 600 ml 9500, serbuk asam 1 bungkus 1500 | **pasangan:** sirup → gula (Ramadan) |
| KTG-016 Kopi & Teh (10 SKU, baru semua) | kopi sachet 1 renceng 9500, kopi bubuk 100 g 14000, kopi tubruk 200 g 18000, kopi eko 100 g 9000, teh celup 20 kantong 8000, teh tubruk 100 g 5000, kopi sachet ginseng 1 renceng 12000, teh manis 1 cup 1500, kopi sachet cokelat 1 renceng 11000, teh botol jeruk 450 ml 3400 | **pasangan:** kopi → gula |
| KTG-017 Minuman Kesehatan (8 SKU: 2 asli PROD-0000018, PROD-0000026 + 6 baru) | jus kesehatan 600 ml (asli) 9000, minuman probiotik (asli) 900, jus buah botol 350 ml 6500, isotonik 500 ml 6000, isotonik kecil 350 ml 4200, jus sari buah 1 L 14000, minuman yogurt 1 botol 8500, jus sayur 1 botol 7500 | tren +18%/thn mulai 2010; SKU baru 2009–2012 (`tgl_mulai_jual`) |

### DEP-05 Susu & Bayi (margin 10–15%), target total 20 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-018 Susu Cair (6 SKU: 2 asli PROD-0000013, PROD-0000025 + 4 baru) | susu kotak (800 ml) (asli) 12000, susu kotak 1 l (asli) 14000, susu UHT 200 ml 4500, susu kotak 1 L cokelat 14500, susu kotak 800 ml cokelat 12500, susu segar 1 L 16000 | +7%/thn |
| KTG-019 SKM & Bubuk (6 SKU, baru semua) | susu kental manis kaleng 370 g 8500, SKM sachet 1 renceng 9500, susu bubuk 400 g 32000, susu bubuk cokelat 400 g 33500, susu bubuk eko 400 g 26000, susu evaporasi 1 kaleng 11000 | **pasangan:** sirup → SKM/gula saat Ramadan |
| KTG-020 Bayi & Anak (8 SKU, baru semua) | popok bayi S 1 pack 32000, popok bayi M 1 pack 45000, popok bayi L 1 pack 58000, susu formula 1 400 g 55000, susu formula 2 400 g 60000, bubur bayi 1 box 18000, tisu basah bayi 1 pack 12000, susu formula kecil 200 g 32000 | formula → kemasan kecil saat krisis |

### DEP-06 Perawatan Pribadi (margin 15–20%), target total 20 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-021 Mandi & Rambut (10 SKU, baru semua) | sabun mandi 1 batang 3500, sabun mandi cair 250 ml 14500, sampo 170 ml 9500, sampo refil 340 ml 15000, sabun mandi eko 1 batang 2000, kondisioner 170 ml 10500, sampo sachet 1 renceng 4000, sabun mandi cair refil 450 ml 18000, bedak 1 bungkus 6000, sabun wajah 1 batang 4500 | +5%/thn |
| KTG-022 Perawatan Mulut (5 SKU, baru semua) | pasta gigi 100 g 8500, pasta gigi eko 100 g 4500, sikat gigi 1 buah 6000, kumur 250 ml 12000, pasta gigi isi ulang 190 g 11500 | — |
| KTG-023 Kebersihan Wanita (5 SKU, baru semua) | pembalut 1 pack 14000, pembalut eko 1 pack 9000, pantyliner 1 pack 6500, pembalut max 1 pack 17500, pembalut malam 1 pack 16000 | — |

### DEP-07 Kebutuhan Rumah Tangga (margin 15–20%), target total 24 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-024 Deterjen & Pencuci (8 SKU, baru semua) | deterjen bubuk 900 g 18000, deterjen bubuk 1,8 kg 32000 (besar), deterjen eko 900 g 12000, sabun cuci piring 1 botol 8500, sabun cuci piring refil 1 pouch 14000, pelembut pakaian 1 botol 11000, deterjen cair 1 botol 22000, pemutih 1 botol 9500 | besar ↔ eko |
| KTG-025 Pembersih & Pengharum (5 SKU, baru semua) | pembersih lantai 1 botol 12000, pembersih lantai refil 1 pouch 18000, pengharum ruangan 1 kaleng 9500, pembersih kaca 1 botol 8500, pembersih dapur 1 botol 10500 | — |
| KTG-026 Tisu & Kertas (5 SKU, baru semua) | tisu wajah 1 kotak 9500, tisu gulung 1 pack 12000, tisu eko 1 kotak 6000, tisu basah 1 kemasan 8500, sapu tangan 1 pack 4500 | — |
| KTG-027 Anti Nyamuk & Perlengkapan (6 SKU, baru semua) | obat nyamuk bakar 1 kemasan 4500, obat nyamuk semprot 1 kaleng 14500, baterai AA 1 set 6500, korek api 1 pak 3000, obat nyamuk elektrik 1 set 45000, lampu 1 buah 15000 | musim hujan naik |

### DEP-08 Kesehatan (margin 15–20%), target total 8 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-028 Obat Bebas & Vitamin (8 SKU, baru semua) | obat sakit kepala 1 kemasan 8000, obat masuk angin 1 kemasan 6500, vitamin C 1 botol 22000, obat batuk 1 botol 12000, balsem 1 botol 9500, plester 1 kemasan 5500, vitamin eko 1 botol 15000, minyak angin 1 botol 7500 | musim hujan naik |

### DEP-09 Rokok (margin 4–7%, bisa dimatikan), target total 8 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-029 Rokok (8 SKU, baru semua) | kretek 1 bungkus 8500, kretek filter 1 bungkus 9500, rokok putih 1 bungkus 11000, kretek eko 1 bungkus 6500 (isi lebih sedikit), kretek 1/2 bungkus 4500, rokok putih filter 1 bungkus 11500, kretek mild 1 bungkus 10500, kretek ekonomi 1 bungkus 5500 | +2%/thn, −3% krisis; eko ↔ standar |

### DEP-10 Umum (margin 20–30%), target total 6 SKU
| Kategori | SKU | Harga |
|---|---|---|
| KTG-030 Alat Tulis & Sekolah (6 SKU, baru semua) | buku tulis 1 pack 18000, pulpen 1 buah 3500, pensil 1 set 2500, penghapus 1 buah 1500, buku gambar 1 buah 15000, map 1 buah 4000 | −5%/thn; ×3 pertengahan Jul (tahun ajaran baru) |

**Total katalog: 108 baseline (41 produk asli dump + 67 produk warisan generik) + 235 SKU baru = 343 SKU.** Per kategori target PRD sudah tercakup: KTG-001 20, KTG-002 18, KTG-003 8, KTG-004 8, KTG-005 14, KTG-006 14, KTG-007 12, KTG-008 8, KTG-009 6, KTG-010 14, KTG-011 14, KTG-012 10, KTG-013 6, KTG-014 10, KTG-015 10, KTG-016 10, KTG-017 8, KTG-018 6, KTG-019 6, KTG-020 8, KTG-021 10, KTG-022 5, KTG-023 5, KTG-024 8, KTG-025 5, KTG-026 5, KTG-027 6, KTG-028 8, KTG-029 8, KTG-030 6. Subtotal departemen: DEP-01 54 + DEP-02 54 + DEP-03 38 + DEP-04 44 + DEP-05 20 + DEP-06 20 + DEP-07 24 + DEP-08 8 + DEP-09 8 + DEP-10 6 = **276**. Katalog 343 SKU = 276 SKU tabel PRD + 67 warisan. Lifecycle: ~20 SKU bertag `tgl_mulai_jual` 2009–2012 (terutama KTG-014/017 — teh kemasan, isotonik, probiotik varian baru); ~8 SKU bertag `tgl_akhir_jual` (mis. besar/premium yang diganti varian baru, rokok besar, susu bubuk kemasan tertentu). `flag_musiman=1` untuk: KTG-009 (6 SKU semua), biskuit kaleng, cokelat kotak hadiah, durian/rambutan/manggis/mangga (`tgl` tetap tapi bobot musiman tinggi Nov–Feb / Sep–Des, bukan nol di luar musim — lihat Asumsi A8). Estimasi `ms_harga_harian` untuk semua skala: ±11,6 jt baris (30 cabang × 1826 hari × 343 SKU, hari tutup ciklo cabang di-skip).

Harga dasar 41 produk asli = harga `2008-01-01 CABANG-047` dari dump; untuk cabang Jawa lain dipakai nilai yang sama (faktor wilayah diterapkan di `prices.py`, bukan di master). Untuk 67 produk warisan, harga dasar = harga Jan 2008 generik dari `products.csv`.

Total katalog = **108 baseline (41 asli + 67 warisan) + 235 SKU baru = 343 SKU unik** di `products.csv` (kolom `sumber` = `asli`/`warisan`/`baru`; `warisan` (PROD-0000042–0000108) dan `baru` (PROD-0000109–0000343) adalah himpunan terpisah dan tidak digandakan; 168 SKU `baru` tersedia sejak 2008 kecuali ~20 SKU yang bertag `tgl_mulai_jual` 2009–2012).

## Rumus permintaan (inti generator)

Notasi: `c` = cabang, `d` = tanggal, `h` = jam (0–23), `k` = kategori, `s` = SKU. Semua angka di `config.yaml` (tidak ada angka ajaib di kode). Besaran yang dimaksud adalah per SKU; jumlah SKU aktif per hari tergantung `tgl_mulai_jual`/`tgl_akhir_jual` dan `flag_musiman`.

### 1) Indeks makro harian `M(d)` (satu kurva kalibrasi)
- 20 nilai kuartalan PRD (Q1-2008 = 100) di-interpolasi linier per hari (per kuartal jadi `.interp` atas tanggal tengah kuartal). Default `preset=krisis_panjang`: **rendah 2010 Q1 (`84`)**. Preset `realistis`: **rendah pertengahan 2009** (`config.yaml: makro.preset`).
- Sensitivitas cabang: `sens_factor = 1.0 + sens_k(c) * (M(d) − 1)` dengan `sens_k`: tinggi `1.5`, sedang `1.0`, rendah `0.5`. Jadi cabang sensitif turun lebih dalam dan pulih lebih lambat.
- Porsi efek: **60% ke intensitas struk, 40% ke ukuran keranjang** (lihat (4)).

### 2) Intensitas struk per jam `λ(c,d,h)` → Poisson
```
λ = base_daily_rate(180, skala sedang)
    × store_factor(c)                 # 0.85–1.15, tetap per cabang, dari seed
    × ramp(c,d)                       # 0.6 → 1.0 selama 6 bulan pertama; 0 sebelum tgl_buka
    × makro_struk(c,d)                # ( = 1 + 0.6*(M_sens(c,d)-1) )
    × event_factor(c,d)               # pengali jumlah struk dari kalender (lihat tabel di bawah)
    × day_factor(c,d)                 # Sabtu +12%, Minggu +8%; kantor Sab −15% Min −25%; gajian 25–3 +8%, 15–24 −5%
    × hour_profile(c,d,h)             # Σ_h = 1 per hari (hari biasa / Ramadan / puncak musiman)
```
`N_struk ~ Poisson(λ)`. Detik dalam jam disebar `rng.uniform` di dalam jam. Jam di luar jam operasional → λ = 0 (07–22, 24 jam → 0–23). Hari tutup → λ = 0.

Profil jam hari biasa (bobot relatif, dinormalisasi): 07–09 rendah–sedang, 09–11 rendah, 11–13 sedang–tinggi (kuat di perkantoran), 13–16 sedang, **16–20 puncak** (kuat di perumahan/industri), 20–22 sedang (kampus/wisata ramai), 22–07 sangat rendah (hanya 24 jam). Varian per profil lokasi dengan bobot berbeda untuk jam 11–13 vs 16–20 (simpan sebagai vektor 24-entri per profil lokasi di config).
Profil Ramadan (cabang mayoritas Muslim): 07–15 ×0.70, spike 15.30–17.45, ~0.3× saat buka puasa 18–19, ×1.35 sesudah tarawih 19.30–21.30; cabang 24 jam punya lonjakan sahur 02.30–04.00 (bobot kecil).

Faktor event `event_factor` (pengali struk; di `calendar.py` per hari dinormalisasi dengan menggabungkan maksimum-effect, bukan melipatgandakan semua — contoh: H-7 s.d. H-2 Lebaran = ramp 1.0→1.6):
- Menjelang Ramadan (H-14 s.d. H-1 awal puasa): 1.0→1.25 (lemah di non-Muslim).
- Selama Ramadan: 1.05 (pola jam berubah).
- Menjelang Lebaran (H-14 s.d. H-1 Idul Fitri): puncak 1.3–1.6 di H-7 s.d. H-2; kota mudik naik lebih tinggi mulai H-5.
- Hari Lebaran: 0 (Muslim, tutup H) / 0.3; H+1 buka setengah hari (λ dipotong 50%).
- Sesudah Lebaran (H+2 s.d. H+7): 0.5–0.7 Jabodetabek; 1.2 kota mudik; normal di H+10.
- Menjelang Natal (11–24 Des): 1.1 umum; 1.4–1.6 Kupang/Manado; sedang Denpasar/Pontianak.
- Hari Natal: 0.4 umum; 0 (tutup) Kupang/Manado.
- Menjelang Tahun Baru (26–31 Des): 1.15; Denpasar/wisata 1.4; puncak 31 Des sore.
- Tahun Baru (1 Jan): 0.5, pagi sangat sepi (bobot jam pagi ×0.2).
- Nyepi (Bali, 1 hari): 0 (tutup); H-1 = 1.3.
Pengali event kategori (kebobotan pilihan SKU, lihat (5)): menjelang Ramadan sembako +40%, sirup +80%, kurma ×5 (dari basis kecil), SKM +40%; Lebaran: biskuit kaleng ×6, kue kering/parsel ×4, sirup ×3, minuman ringan ×2, sembako +60%; Natal: cokelat/biskuit hadiah ×3, sirup/minuman ringan +50%; Tahun Baru: minuman ringan/snack/air mineral/rokok +30–50%; musim buah (durian/rambutan/manggis Nov–Feb, mangga Sep–Des) ×3 untuk buah musiman; tahun ajaran baru (mid-Jul) alat tulis ×3; musim hujan (Nov–Mar) obat masuk angin & anti nyamuk +40%.

### 3) Skala kecil/sedang/besar
Satu pengali `skala.pengali`: kecil `0.25` (~1,8 jt struk), sedang `1` (~7 jt struk), besar `2` (~14 jt struk). `λ_kecil = λ_sedang × 0.25` — pola tidak berubah, hanya frekuensi. Order struk per cabang per hari dihitung dari `base_daily_rate × pengali`.

### 4) Isi keranjang
- Jumlah baris/struk `B`: distribusi Poisson-truncated / diskrit dengan rata-rata **3.0** (normal), `× (1 + 0.4*(M_sens−1))` (krisis → ~10% turun), `× event_keranjang (1.3–1.6)` menjelang hari raya. Rentang 1–15 (clip). **Tidak melipatgandakan baris melebihi jumlah SKU aktif** (jika > jumlah SKU aktif hari itu, gabungkan jadi baris ganda — tidak valid; implementasi: loop berulang hanya sampai B-barang unik, maksimal = min(B, jumlah SKU aktif/d). Dengan ±200+ SKU aktif, B=15 tidak pernah menyentuh batas, jadi aman dan tetap vectorized per struk).
- Jumlah per baris `q` (per kategori): default 1–2; air mineral (KTG-013) & mi instan (KTG-007 mi per bungkus) → 1–6; rokok 1–2; sembako hampir selalu 1; segar 1–3. Dipecah menjadi 2 baris `tr_penjualan` hanya jika produk yang sama muncul 2× dalam satu struk — dihindari dengan sampling tanpa pengulangan per struk.
- Sampel SKU dengan bobot `w(s,d,c) = pop(s) × trend(k,d) × seasonal(k,d,c) × lifecycle(s,d) × lokasi_profil(k,profil_c)`. `pop(s)` = popularitas dasar SKU dari seed (distribusi lognormal per kategori). Pilihan tanpa pengulangan dalam satu struk (hypergeometric sampling vectorized per struk-block).
- **Trading-down**: jika krisis terdeteksi (`M_sens < 0.95`) dan SKU punya pasangan `varian_grup`, bobot dipindahkan: ekonomi ×1.5, premium ×0.65 (dan sebaliknya saat pemulihan). Pasangan eko/premium/kecil/besar harus dipasangkan per kategori utama (sembako, mi instan, kopi & teh, susu, rokok, segar, dll.).
- **Pasangan market-basket**: setelah sampling `B` SKU, probabilistik tambah SKU pasangan jika item kunci ada (mi instan → telur ayam ras; kopi → gula; sirup → gula saat Ramadan; minuman ringan → snack saat Tahun Baru; AMDK → snack), probabilitas ~0.35 di periode relevan, ~0.1 di luar periode. Pasangan tidak menambah jumlah baris yang sudah dihitung B; implementasi sebagai penggantian item terakhir bila struk sudah ada; atau `B_eff = B + 1` hanya bila penjualan pasangan tidak terekstrak — implementasi: ganti salah satu item non-prioritas dengan SKU pasangan.

### 5) Tren kategori & respons krisis
- `trend(k,d) = Π (1 + tren_tahunan(k))^(t-2008.0)`, disegmentasi per tahun di config (mis. Minuman Kesehatan +18% **mulai 2010**). Tabel tren dari PRD dimasukkan ke `config.yaml: kategori_tren`.
- Respons krisis per kategori: `krisis_depth(c,d) = max(0, (1 - M_sens_frac(c,d)) / (1 - M_min_frac))` dimana `M_sens_frac` adalah indeks makro cabang yang dinormalisasi (titik kembali ke 1 = normal), dn `M_min_frac` adalah nilai terendah kurva makro global pada preset aktif (default: 0,84 di 2010 Q1; `realistis`: ~0,86 di pertengahan 2009). Kemudian bobot SKU dikali `resp_scaled(k,c,d) = 1 + resp(k) * krisis_depth(c,d)` agar tepat di titik terendah krisis efeknya mencapai `1 + resp(k)` (mis. buah impor −30% → 0,70, sembako +8% → 1,08, mi instan +12% → 1,12) dan tepat 1.0 saat tidak krisis/pulih.
- Telur ayam kampung → ras: tren kampung −6%/thn, ras +3%/thn (sudah tercermin dalam tren KTG-003).
- Rokok −3% krisis, soda −4%/thn, alat tulis −5%/thn, dll.

### 6) Harga harian
```
harga(c,s,d) = round50_100( base(s, Jan 2008)
               × wilayah_factor(wilayah_c)
               × inflasi_kumulatif(kategori_s, d)
               × shock_factor(s, d) )          # BBM Mei 2008 (3–8% selama 2 bulan),
                                               # cabai/bawang akhir 2010–awal 2011 (×2–3, ramp),
                                               # sembako/segar H-14..H Lebaran (+5–15%)
```
Perubahan bertahap: log-harga mengikuti langkah (`step`) — segar 1–3 hari, olahan 1–3 bulan, sembako/musiman berhari. Implementasi: `harga_base_step(d) = harga_base × Π step_factor` di titik-titik step. `biaya_cabang = harga × biaya_rate(departemen)`; `modal_cabang = harga × (1 - margin_rate(departemen))`. **Invarian:** `modal + biaya < harga` (karena margin ≥ 4% > biaya ≤ 3% per PRD, selalu terpenuhi).

### 7) Kasir
- Setiap cabang: 9 aktif (÷ shift pagi 07–15 / sore 14–22) + 3 malam (22–07) untuk 24 jam. Total ~110 aktif awal 2008 → ~280 akhir 2012, total terdata ±400 (termasuk yang keluar).
- `tgl_masuk` = 2–4 minggu sebelum `tgl_buka` untuk kohort awal cabang; pergantian ~25%/tahun (keluar teracak, diganti 2–6 minggu kemudian).
- **Beku rekrutmen krisis (2009–pertengahan 2010)**: cabang `sensitivitas=tinggi` yang keluar tidak diganti → aktif −1–2 orang; pulih saat rekrutmen dibuka.
- Struk dipilih dari kasir aktif di shift tersebut (uniform di antara kasir cabang yang aktif di shift itu; jam 07–14 pagi, 14–22 sore, 22–07 malam). Tidak ada transaksi sebelum `tgl_masuk` / sesudah `tgl_keluar` / di luar shift. Nama dari `data/reference/names.csv` (variasi Indonesia regional, 65% W / 35% P).

## Skema output & arsitektur modul (sederhana, tanpa overengineering)

```
phi-minimart-synth/
  config.yaml                    # semua parameter: seed, skala, makro, event, kategori, margin, wilayah, profil jam, dsb.
  generate_phi_minimart.py       # entry: python generate_phi_minimart.py --config config.yaml --skala kecil/sedang/besar
  synth/
    masters.py                   # parse dump → ms_propinsi..ms_karyawan
    calendar.py                  # tabel fitur harian (event,H-rel Lebaran, gajian, musim, tutup) + tabel event ground truth
    demand.py                    # hitung λ(c,d,h), bobot kategori, keranjang per (bulan,cabang) — vectorized numpy
    prices.py                    # harga harian (bulan × cabang × produk) — numpy step
    transactions.py              # orkestrasi per bulan×cabang: Poisson → struk+baris → streaming writer
    export.py                    # writer CSV/SQL/Parquet (append per bulan)
    validate.py                  # semua kriteria PRD + 4 grafik PNG
  data/reference/
    products.csv                 # SKU
    names.csv                    # nama kasir
  output/<skala>/csv|sql|powerbi|plots
  DATA_DICTIONARY.md, README.md, POWERBI_GUIDE.md, PLAN.md,
  validation_report.md (di root output), events_ground_truth.csv
```

Tidak ada `source_parser.py` terpisah (parse ~50 baris di `masters.py`), tidak ada file reference berlebih (taksonomi/cabang/hari raya tinggal di `config.yaml`). Streaming per bulan × cabang; seed satu `numpy.random.default_rng(seed)` dengan sub-seed deterministik per (bulan, cabang).

Volume target (verifikasi di Checkpoint 2 / 5): kecil ~1,8 jt struk / ~5,3 jt baris; sedang ~7 jt / ~21 jt; besar ~14 jt / ~42 jt. `ms_harga_harian` harian penuh ±11,6 jt baris semua skala.

## Validasi (Checkpoin 2 & 5)

`synth/validate.py` menjalankan semua kriteria PRD dan menulis `validation_report.md` (status lolos/gagal + angka aktual). Grafik PNG: indeks same-store kuartalan vs kurva target; omzet harian sekitar Lebaran 2009; tren unit per kategori per tahun; profil jam rata-rata. Validation skala kecil dulu; skala sedang setelah persetujuan checkpoint 2.

Kriteria teknis PRD yang diuji eksplisit: (1) **Seed identik** — menjalankan generator dua kali dengan `seed` sama memberi hash file identik (cek SHA-256 per file); (2) **Import MySQL 8.0 bersih** — seluruh dump `output/<skala>/sql/*.sql` bisa diimport ke MySQL 8.0 tanpa error dan query contoh tutorial PHI Minimart asli tetap jalan (dibuktikan dengan fungsi di `synth/validate.py` + perintah CLI `mysql`; bila server MySQL tidak tersedia di environment, dinyatakan jujur di laporan); (3) **Runtime < 30 menit skala sedang di laptop 8 GB** — diukur dengan timer generator dan dicatat di `validation_report.md`.

## Konten yang akan dibuat pada tahap awal (setelah persetujuan Checkpoint 1)
1. `config.yaml` lengkap + `data/reference/products.csv` + `names.csv`
2. `synth/masters.py`, `synth/calendar.py`, `synth/prices.py`, `synth/demand.py`, `synth/transactions.py`, `synth/export.py`, `synth/validate.py` + `generate_phi_minimart.py`
3. `PLAN.md` final, `DATA_DICTIONARY.md`, `README.md`, `POWERBI_GUIDE.md`, `events_ground_truth.csv`

## Asumsi (beri tahu user)
- A1. Tahun-tahun kalender Ramadan/Lebaran/Nyepi memakai tabel PRD; Nyepi & awal Ramadan perlu diverifikasi user (README).
- A2. Balikpapan/Samarinda/Banjarmasin/Palangkaraya ikut sensitif-krisis tinggi (kota komoditas) dan pola mayoritas-Muslim (tidak diecualikan PRD).
- A3. Pontianak ikut pola umum (tidak dikecualikan di tabel PRD meski mayoritas Kristen di kota; PRD hanya menyebut Denpasar/Kupang/Manado).
- A4. Sampel `1 PHI Mini Market - Lhokseumawe 01` (CABANG-001) tidak dipakai (bukan bagian 30 cabang PRD).
- A5. Tugas menyebut `phi_minimart_mysql_v0_1_sql.txt`; file aktual `phi_minimart_mysql_v0.1.sql.txt` (titik vs underscore) — memakai file aktual, tidak mengubah dump.
- A6. Estimasi indeks makro kuartalan: dilinearisasi dari kurva PRD; titik terendah 2010 Q1 index 84 (krisis default) / pertengahan 2009 (preset realistis, index ~86).
- A7. `jumlah_item` di `tr_struk` = jumlah baris produk dalam struk (rata-rata ~3, PRD). Total unit tersedia via SUM(jumlah_pembelian).
- A8. SKU musiman tidak nol di luar musim; bobotnya saja sangat kecil (mis. kurma hanya 5–10% pembelanjaan hari biasa vs puncak Lebaran).
- A9. Volume dasar 180 struk/hari/cabang adalah kondisi normal `skala=sedang` (sebelum makro/event). Skala kecil dikali 0.25 → ~45/hari.
- A10. Jam malam 22–07 di cabang non-24-jam = 0 struk; cabang 24 jam memakai profil malam sendiri (ramai rendah, spike sahur Ramadan).
- A11. `markisa 600 ml` dianggap sirup (KTG-015), bukan buah segar (KTG-001), karena dikemas botol 600 ml seperti sirup lain.
- A12. Tidak ada `tgl_akhir_jual` untuk 41 SKU asli (semua mulai 2008-01-01, jalan terus sampai 2012-12-31), kecuali SKU yang dihentikan pada lifecycle baru (maks 8 SKU): tidak ada dari 41 asli yang dihentikan.
- A13. Dampak material divergensi: jika volume target berubah > 2× atau skema berubah, akan diberitahukan sebelum eksekusi skala sedang.
- A14. `PROD-0000005` kacang hijau 1 kg dipindah dari KTG-002 Sayur (dump asli) ke KTG-005 Sembako (taksonomi baru): kacang hijau adalah bahan pokok kering, bukan sayur segar; KTG-002 diganti dengan labu siam 1 kg (SKU baru). Hal ini menghindari duplikasi dan membuat 41 produk asli terpetakan unik ke 41 slot SKU baru.
- A15. Keputusan user 6 Des 2026: baseline produk ditambah dari 41 menjadi 108 (41 asli + 67 warisan generik tanpa merek). Total katalog menjadi 343 SKU. Ini menyimpang dari PRD (276 SKU, 41 asli) dan harus dilaporkan di laporan akhir sebagai keputusan user. Tidak ada tambahan fitur lain.
