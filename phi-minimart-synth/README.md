# PHI Minimart Sintetis 2008–2012

**Pernyataan: data ini SINTETIS, diturunkan dari PHI Minimart** (dump MySQL 2009: 3 cabang aktif, 1 tahun, tanpa struk/jam). Seluruh tabel/kolom asli dipertahankan, kecuali yang disebut di `PLAN.md` (ditambah `ms_departemen`, `tr_struk`, dan kolom baru sesuai PRD). Praktisnya, `phi_minimart_mysql_v0.1.sql.txt` hanya diparse untuk mengambil `ms_propinsi`/`ms_kota`/`ms_cabang`/`ms_produk` + harga awal Jan 2008; tidak dimodifikasi.

**Asumsi yang perlu diverifikasi user (wajib dibaca sebelum dipakai):**
1. Tanggal awal Ramadan dan Nyepi di tabel PRD perlu dicek ulang ke kalender resmi (lihat `config.yaml`/`synth/calendar.py`).
2. Kenaikan BBM Mei 2008, lonjakan cabai/bawang akhir 2010–awal 2011, dan inflasi tahunan (perkiraan BPS perlu dicek) sesuai PRD.
3. "Wilayah" (Lampung, Papua, dll.) dan daftar cabang mengikuti tabel PRD; Pontianak dan kota komoditas Kalimatan/Tongkat ikut pola mayoritas-Muslim (tidak diecualikan PRD).
4. Katalog 343 SKU menyimpang dari PRD (41 asli/276 SKU) karena keputusan user: tambah 67 produk warisan generik agar baseline = 108 SKU (saat ini 41 `asli` + 67 `warisan` + 235 `baru` = 343 unik).
5. `tr_struk.jumlah_item` = **jumlah baris produk dalam struk** (rata-rata ~3). Total unit fisik tetap tersedia via `SUM(tr_penjualan.jumlah_pembelian)`.
6. `markisa 600 ml` dianggap sirup (KTG-015), bukan buah segar (KTG-001).
7. `harga_weight_exp = 2.0` adalah parameter kalibrasi (bobot SKU berbanding terbalik dengan harga²) agar indeks riil dapat mengikuti kurva makro — bukan dari PRD.
8. Damping tren kategori (menjadi √(tren)) juga merupakan kalibrasi agar tren tidak compounding di atas kurva makro. Selisih indeks riil vs target dilaporkan jujur di `validation_report.md` (tidak dilonggarkan).

## Cara menjalankan
```bash
pip install pyyaml pyyarrow  # bila belum terpasang
python phi-minimart-synth/generate_phi_minimart.py --config phi-minimart-synth/config.yaml --skala kecil
# lalu validasi
python -m phi-minimart-synth.synth.validate --base phi-minimart-synth/output/kecil --config phi-minimart-synth/config.yaml
# export Power BI
python -m phi-minimart-synth.synth.export_powerbi --base phi-minimart-synth/output/kecil --config phi-minimart-synth/config.yaml
```

Skala: `kecil` (0,25×) ≈1,8 jt struk / 5,3 jt baris; `sedang` (1×) ≈7 jt / 21 jt; `besar` (2×) ≈14 jt / 42 jt. `ms_harga_harian` harian penuh ±11,6 jt baris untuk 343 SKU di semua skala (sama).

## Cara impor ke MySQL
```powershell
mysql -u root -p -e "CREATE DATABASE phi_synth CHARACTER SET utf8mb4"
mysql -u root -p phi_synth < phi-minimart-synth/output/<skala>/sql/00_schema.sql
foreach ($f in Get-ChildItem phi-minimart-synth/output/<skala>/sql/*.sql) {
  if ($f.Name -notmatch '00_schema|99_foreign') {
    mysql -u root -p phi_synth < $f.FullName
  }
}
# opsional FK:
mysql -u root -p phi_synth < phi-minimart-synth/output/<skala>/sql/99_foreign_keys.sql
```
Di environment ini, `mysql` CLI tidak tersedia — uji import MySQL 8.0 **tidak dijalankan** (dilaporkan jujur di `validation_report.md`).

## Asumsi infomasi ilegal dan bi，有的害
- Semua nama produk generik + ukuran, tanpa merek dagang asli.
- Kategori rokok disertakan; dapat dimatikan lewat `rokok_enabled: false` di `config.yaml`.
- Tanggal Ramadan/Nyepi memakai tabel PRD tanpa mencari tanggal sendiri.
