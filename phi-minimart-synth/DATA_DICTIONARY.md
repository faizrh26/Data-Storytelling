# DATA_DICTIONARY.md — Kamus Data Sintetis PHI Minimart 2008–2012

Data ini **SINTETIS, diturunkan dari PHI Minimart** (dump MySQL 2009, 3 cabang aktif, 1 tahun). Semua nama tabel/kolom asli dipertahankan.

## Tabel master

### ms_propinsi
- `kode_propinsi` (varchar, `P01`–`P34`) — dari dump asli apa adanya (34 baris).
- `nama_propinsi` — nama provinsi.

### ms_kota (95 baris, dari dump asli)
- `kode_kota`, `nama_kota`, `kode_propinsi` → `ms_propinsi`.

### ms_cabang (30 cabang aktif)
- `kode_cabang`, `nama_cabang`, `kode_kota` (asli dari dump).
- `tgl_buka` — cabang aktif sejak tanggal ini (`12` pada 2008-01-01, `15` akhir 2008, tanpa pembukaan 2009–pertengahan 2010, `19` akhir 2010, `25` akhir 2011, `30` akhir 2012).
- `profil_lokasi` — `Perkantoran`, `Perumahan`, `Kawasan industri`, `Kampus`, `Wisata`, `Kota komoditas`.
- `jam_buka`, `jam_tutup` — default `07:00–22:00`; 3 cabang 24 jam `00:00–24:00`.
- Kolom dari `ms_cabang` di folder `powerbi` (tidak ada di SQL utama): `wilayah` (Jawa/Bali/NTT/Kalimantan/Sulawesi), `sensitivitas_krisis` (tinggi/sedang/rendah).

### ms_departemen (baru, 10 baris)
- `kode_departemen` (`DEP-01`–`DEP-10`), `nama_departemen`.

### ms_kategori (30 kategori, kolom baru: `kode_departemen`, `nama_kategori` max 40)
- `kode_kategori` (`KTG-001`–`KTG-030`, diberi nomor ulang sesuai taksonomi baru), `nama_kategori`, `kode_departemen` → `ms_departemen`.

### ms_produk (343 SKU: 41 asli + 67 warisan generik + 235 baru)
- `kode_item` (`ITM-*`), `kode_produk` (`PROD-0000001`–`0000366`, tidak ada duplikat), `kode_kategori`, `nama_produk` (generik + ukuran), `unit`, `kode_satuan`.
- `harga_dasar_2008` — untuk 41 produk asli = harga `2008-01-01 CABANG-047` dari dump; untuk warisan/baru = harga generik 2008.
- `flag_musiman` — `1` untuk produk musiman (kurma family KTG-009, biskuit kaleng, cokelat kotak hadiah, durian/rambutan/manggis/mangga).
- `tgl_mulai_jual`, `tgl_akhir_jual` — lifecycle (~20 SKU mulai 2009–2012; ~8 dihentikan; 41 asli selalu tersedia sejak 2008-01-01).
- Kolom tambahan: `varian_grup` (pasangan trading-down/market-basket), `sumber` (`asli`/`warisan`/`baru`).

### ms_karyawan (±400–464 orang)
- `kode_cabang`, `kode_karyawan` (`<kode cabang 3 digit>-<urut 3 digit>`, mis. `047-075`), `nama_depan` (max 20), `nama_belakang` (max 20), `jenis_kelamin` (`W` ~65% / `P` ~35%).
- `tgl_masuk`, `tgl_keluar` (`""` = masih aktif; pergantian ~25%/tahun, pengganti masuk 14–42 hari setelah keluar).
- `shift` — `pagi` (07–15; struk 07–14 di model), `sore` (14–22; struk 14–22), `malam` (22–07, hanya cabang 24 jam).

### ms_harga_harian (±11,6 jt baris untuk 343 SKU; harian penuh)
- `kode_produk`, `tgl_berlaku` (datetime `00:00:00`), `kode_cabang`, `harga_berlaku_cabang` (int), `modal_cabang` (int), `biaya_cabang` (int).
- Invarian: `harga_berlaku_cabang > modal_cabang + biaya_cabang` di semua baris.
- Pembentuk harga: `harga_dasar_2008 × faktor wilayah (Jawa 1,00; Bali 1,05; Sulawesi 1,07; Kalimantan 1,08; NTT 1,12) × inflasi kumulatif per kategori × kejutan (BBM Mei 2008; cabai/bawang akhir 2010; H-14 Lebaran)`; pembulatan Rp50 (< Rp10.000) / Rp100 (≥ Rp10.000); perubahan bertahap (segar 1–3 hari, olahan 1–3 bulan).

### tr_struk (baru; header struk)
- `no_struk` (`<kode cabang 3 digit>-<YYYYMMDD>-<urut 4 digit>`, mis. `047-20090315-0128`), `tgl_transaksi` (datetime sampai detik), `kode_cabang`, `kode_kasir` → `ms_karyawan`, `jumlah_item` (**jumlah baris produk dalam struk**, rata-rata ~3), `total_belanja` (sum `subtotal`).

### tr_penjualan (detail struk; kolom baru: `no_struk`, `harga_satuan`, `subtotal`)
- `no_struk`, `tgl_transaksi` (sama dengan struknya), `kode_cabang`, `kode_kasir`, `kode_item`, `kode_produk`, `jumlah_pembelian`, `harga_satuan` (salinan harga hari itu), `subtotal = jumlah_pembelian × harga_satuan`.

## Relasi & format
- `ms_kota.kode_propinsi → ms_propinsi.kode_propinsi`
- `ms_cabang.kode_kota → ms_kota.kode_kota`
- `ms_kategori.kode_departemen → ms_departemen.kode_departemen`
- `ms_produk.kode_kategori → ms_kategori.kode_kategori`
- `ms_karyawan.kode_cabang → ms_cabang.kode_cabang`
- `ms_harga_harian.kode_produk/kode_cabang`
- `tr_struk.kode_cabang/kode_kasir`
- `tr_penjualan.no_struk → tr_struk.no_struk`, `tr_penjualan.kode_produk → ms_produk.kode_produk`
- SQL: InnoDB, `utf8mb4` (asli MyISAM/latin1 → diganti InnoDB/utf8mb4 sesuai PRD); `00_schema.sql` + 1 file per tabel + `99_foreign_keys.sql` (FK opsional, dijalankan terpisah). Extended `INSERT` per 5.000 baris.
- Tanggal format ISO; semua tabel/interpretasi dinyatakan di `README.md`.
