# POWERBI_GUIDE.md — Cara memakai folder Parquet di Power BI Desktop

Folder `output/<skala>/powerbi/` berisi file **Parquet (Snappy)** siap impor. Tujuannya: model Star Schema tanpa join berat di Power BI.

## Import
1. Power BI Desktop → **Get Data → Parquet**.
2. Pilih folder `powerbi` (Power BI akan me-list semua `.parquet`).
3. **Transform Data (Power Query)**: set tipe tanggal/jam (`tgl_transaksi` = datetime; `tanggal` = date; `jam` = whole number).
4. **Load** semua tabel → Model view untuk membuat relasi (lihat bawah).

File tabel:
- `fact_penjualan_2008.parquet` s.d. `fact_penjualan_2012.parquet` (5 file; di Power Query **Append** menjadi `fact_penjualan`).
- `fact_struk.parquet`
- `dim_cabang.parquet` (sudah join kota+provinsi+wilayah), `dim_produk.parquet` (sudah join kategori+departemen), `dim_karyawan.parquet`
- `dim_tanggal.parquet` (2008-01-01 s.d. 2012-12-31)

## Relasi star schema (one-to-many, single direction)
- `fact_penjualan[kode_cabang]` → `dim_cabang[kode_cabang]`
- `fact_penjualan[kode_produk]` → `dim_produk[kode_produk]`
- `fact_penjualan[tanggal]` → `dim_tanggal[tanggal]`
- `fact_struk[kode_cabang]` → `dim_cabang`
- `fact_struk[tanggal]` → `dim_tanggal`
- `fact_penjualan[kode_kasir]` → `dim_karyawan[kode_karyawan]`
- `fact_struk[kode_kasir]` → `dim_karyawan`

Set Cross-filter direction = **Single** (dari dimensi ke fakta).

**Catatan tipe hemat**: `fact_penjualan` memakai `int32` untuk jam/tahun/jumlah, `int64` untuk rupiah, dan struk pendek untuk kode — jangan sertakan kolom yang bisa dihitung di Power BI (mis. `subtotal` tetap ada karena dibutuhkan untuk `Laba Kotor` tanpa join harga). `ms_harga_harian` tidak masuk folder `powerbi` (terlalu besar).

## Contoh DAX (9 measure)
```dax
-- 1. Omzet (rupiah nominal)
Omzet = SUM ( fact_penjualan[subtotal] )

-- 2. Laba Kotor (rupiah)
Laba Kotor = SUMX ( fact_penjualan, (fact_penjualan[harga_satuan] - fact_penjualan[modal_satuan] - fact_penjualan[biaya_satuan]) * fact_penjualan[jumlah_pembelian] )

-- 3. Margin %
Margin % = DIVIDE ( [Laba Kotor], [Omzet] )

-- 4. Jumlah Struk
Jumlah Struk = DISTINCTCOUNT ( fact_struk[no_struk] )

-- 5. Rata-rata Belanja per Struk (average ticket)
Rata-rata Belanja = DIVIDE ( [Omzet], [Jumlah Struk] )

-- 6. Item per Struk (variasi keranjang; jumlah baris produk per struk)
Item per Struk = AVERAGEX ( fact_struk, fact_struk[jumlah_item] )

-- 7. Total Unit Terjual (fisik)
Total Unit = SUM ( fact_penjualan[jumlah_pembelian] )

-- 8. Omzet YoY %
Omzet YoY % = DIVIDE ( [Omzet] - CALCULATE ( [Omzet], SAMEPERIODLASTYEAR ( dim_tanggal[tanggal] ) ), CALCULATE ( [Omzet], SAMEPERIODLASTYEAR ( dim_tanggal[tanggal] ) ) )

-- 9. Omzet Same-Store (riyil; 12 cabang sejak 2008-01-01)
--    Fresh — di-ganti dengan harga dasar 2008 (dim_produk[harga_dasar_2008])
--    SameStoreRiil = SUMX ( FILTER(fact_penjualan, fact_penjualan[kode_cabang] IN (12 cabang lama)), fact_penjualan[jumlah_pembelian] * RELATED(dim_produk[harga_dasar_2008]) )
--    Untuk filtrag langsung: buat tabel helper `CabangLama` di Power Query dari dim_cabang[tgl_buka]=2008-01-01
```
