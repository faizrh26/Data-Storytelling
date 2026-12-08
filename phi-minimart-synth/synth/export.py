"""export.py — Writer streaming CSV / SQL / Parquet.
Satu file per tabel untuk CSV dan SQL, Parquet untuk Power BI.
"""
from __future__ import annotations

import csv
import os

import numpy as np

SQL_SCHEMA = """
SET NAMES utf8mb4;
SET foreign_key_checks=0;
CREATE TABLE IF NOT EXISTS ms_propinsi (
  kode_propinsi varchar(3) NOT NULL,
  nama_propinsi varchar(50),
  PRIMARY KEY (kode_propinsi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS ms_kota (
  kode_kota varchar(8) NOT NULL,
  nama_kota varchar(50),
  kode_propinsi varchar(3),
  PRIMARY KEY (kode_kota),
  KEY idx_prop (kode_propinsi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS ms_cabang (
  kode_cabang varchar(10) NOT NULL,
  nama_cabang varchar(100),
  kode_kota varchar(8),
  tgl_buka date,
  profil_lokasi varchar(30),
  jam_buka varchar(5),
  jam_tutup varchar(5),
  PRIMARY KEY (kode_cabang),
  KEY idx_kota (kode_kota)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS ms_departemen (
  kode_departemen varchar(10) NOT NULL,
  nama_departemen varchar(50),
  PRIMARY KEY (kode_departemen)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS ms_kategori (
  kode_kategori varchar(7) NOT NULL,
  nama_kategori varchar(40),
  kode_departemen varchar(10),
  PRIMARY KEY (kode_kategori),
  KEY idx_dep (kode_departemen)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS ms_produk (
  kode_item varchar(7),
  kode_produk varchar(12) NOT NULL,
  kode_kategori varchar(7),
  nama_produk varchar(100),
  unit int,
  kode_satuan varchar(4),
  harga_dasar_2008 int,
  flag_musiman tinyint,
  tgl_mulai_jual date,
  tgl_akhir_jual date,
  PRIMARY KEY (kode_produk),
  KEY idx_kat (kode_kategori)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS ms_karyawan (
  kode_cabang varchar(10),
  kode_karyawan varchar(10) NOT NULL,
  nama_depan varchar(20),
  nama_belakang varchar(20),
  jenis_kelamin varchar(1),
  tgl_masuk date,
  tgl_keluar date,
  shift varchar(10),
  PRIMARY KEY (kode_karyawan),
  KEY idx_cab (kode_cabang)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS ms_harga_harian (
  kode_produk varchar(12) NOT NULL,
  tgl_berlaku datetime NOT NULL,
  kode_cabang varchar(10) NOT NULL,
  harga_berlaku_cabang int,
  modal_cabang int,
  biaya_cabang int,
  PRIMARY KEY (kode_produk, tgl_berlaku, kode_cabang),
  KEY idx_cab_tgl (kode_cabang, tgl_berlaku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS tr_struk (
  no_struk varchar(20) NOT NULL,
  tgl_transaksi datetime NOT NULL,
  kode_cabang varchar(10),
  kode_kasir varchar(10),
  jumlah_item int,
  total_belanja bigint,
  PRIMARY KEY (no_struk),
  KEY idx_cab_tgl (kode_cabang, tgl_transaksi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS tr_penjualan (
  no_struk varchar(20),
  tgl_transaksi datetime,
  kode_cabang varchar(10),
  kode_kasir varchar(10),
  kode_item varchar(7),
  kode_produk varchar(12),
  jumlah_pembelian int,
  harga_satuan int,
  subtotal bigint,
  KEY idx_struk (no_struk),
  KEY idx_cab_tgl (kode_cabang, tgl_transaksi),
  KEY idx_prod_tgl (kode_produk, tgl_transaksi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
SET foreign_key_checks=1;
"""

FK_SQL = """
-- Opsional: jalankan SETELAH data dimuat. Foreign key terpisah sesuai PRD.
ALTER TABLE ms_kota ADD CONSTRAINT fk_kota_prop FOREIGN KEY (kode_propinsi) REFERENCES ms_propinsi(kode_propinsi) ON DELETE SET NULL;
ALTER TABLE ms_cabang ADD CONSTRAINT fk_cab_kota FOREIGN KEY (kode_kota) REFERENCES ms_kota(kota_kota) ON DELETE SET NULL;
ALTER TABLE ms_kategori ADD CONSTRAINT fk_kat_dep FOREIGN KEY (kode_departemen) REFERENCES ms_departemen(kode_departemen) ON DELETE SET NULL;
ALTER TABLE ms_produk ADD CONSTRAINT fk_prod_kat FOREIGN KEY (kode_kategori) REFERENCES ms_kategori(kode_kategori) ON DELETE SET NULL;
ALTER TABLE ms_karyawan ADD CONSTRAINT fk_kar_cab FOREIGN KEY (kode_cabang) REFERENCES ms_cabang(kode_cabang) ON DELETE SET NULL;
ALTER TABLE ms_harga_harian ADD CONSTRAINT fk_harga_prod FOREIGN KEY (kode_produk) REFERENCES ms_produk(kode_produk) ON DELETE CASCADE;
ALTER TABLE ms_harga_harian ADD CONSTRAINT fk_harga_cab FOREIGN KEY (kode_cabang) REFERENCES ms_cabang(kode_cabang) ON DELETE CASCADE;
ALTER TABLE tr_struk ADD CONSTRAINT fk_struk_cab FOREIGN KEY (kode_cabang) REFERENCES ms_cabang(kode_cabang) ON DELETE CASCADE;
ALTER TABLE tr_struk ADD CONSTRAINT fk_struk_kasir FOREIGN KEY (kode_kasir) REFERENCES ms_karyawan(kode_karyawan) ON DELETE SET NULL;
ALTER TABLE tr_penjualan ADD CONSTRAINT fk_jual_struk FOREIGN KEY (no_struk) REFERENCES tr_struk(no_struk) ON DELETE CASCADE;
ALTER TABLE tr_penjualan ADD CONSTRAINT fk_jual_prod FOREIGN KEY (kode_produk) REFERENCES ms_produk(kode_produk) ON DELETE CASCADE;
"""


def _sql_escape(s: str) -> str:
    return "'" + str(s).replace("'", "\\'").replace("\\", "\\\\") + "'"


def write_sql_table(table: str, rows: list[dict], out_path: str, batch: int = 5000) -> None:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    if not rows:
        open(out_path, "w").close()
        return
    cols = list(rows[0].keys())
    cl = ",".join(f"`{c}`" for c in cols)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(f"SET NAMES utf8mb4;\nSET foreign_key_checks=0;\n")
        f.write(f"DROP TABLE IF EXISTS `{table}`;\n")
        # schema didahulukan dari 00_schema.sql; di file per tabel hanya DROP + INSERT
        for i in range(0, len(rows), batch):
            chunk = rows[i:i + batch]
            vals = []
            for r in chunk:
                parts = []
                for c in cols:
                    v = r.get(c, "")
                    if v is None or v == "":
                        parts.append("NULL")
                    elif isinstance(v, (int, float)):
                        parts.append(str(v))
                    else:
                        parts.append(_sql_escape(v))
                vals.append("(" + ",".join(parts) + ")")
            f.write(f"INSERT INTO `{table}` ({cl}) VALUES " + ",".join(vals) + ";\n")
        f.write("SET foreign_key_checks=1;\n")


def write_csv_rows(rows: list[dict], out_path: str) -> None:
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    if not rows:
        open(out_path, "w").close()
        return
    with open(out_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
