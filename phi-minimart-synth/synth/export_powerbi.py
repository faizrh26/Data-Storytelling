"""export_powerbi.py — Export folder Power BI Parquet (pyarrow snappy) dari CSV master + struk + jual + harga.
Jalankan: python -m phi-minimart-synth.synth.export_powerbi --base output/kecil --config config.yaml
(*pastikan dijalankan dari parent folder, supaya nama modul 'synth.calendar' tidak menimpa stdlib 'calendar')
"""
from __future__ import annotations

import argparse
import datetime as _dt
import os
import sys

import pandas as pd

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from . import calendar as _cal
from . import masters as _masters


def dim_tanggal(df_kal: pd.DataFrame) -> pd.DataFrame:
    df = df_kal.copy()
    nama_bulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"]
    nama_hari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
    df["nama_bulan"] = df["bulan"].map(lambda m: nama_bulan[m - 1])
    df["nama_hari"] = df["hari_semingu"].map(lambda d: nama_hari[d])
    df["tanggal"] = pd.to_datetime(df["tanggal"]).dt.date
    df = df[["tanggal", "tahun", "kuartal", "bulan", "nama_bulan", "hari_semingu", "nama_hari", "is_weekend", "is_gajian", "event", "rel_lebaran", "rel_ramadan", "rel_nyepi"]]
    df["flag_akhir_pekan"] = df["is_weekend"]
    df["flag_gajian"] = df["is_gajian"]
    return df


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="output/kecil")
    ap.add_argument("--config", default="config.yaml")
    args = ap.parse_args()
    import yaml

    cfg = yaml.safe_load(open(args.config, encoding="utf-8"))
    masters = _masters.build_masters(cfg)
    kal = _cal.build_calendar(cfg)
    csv_dir = os.path.join(args.base, "csv")
    pbi = os.path.join(args.base, "powerbi")
    os.makedirs(pbi, exist_ok=True)

    ms_cabang = pd.DataFrame(masters["ms_cabang"])
    ms_kota = pd.DataFrame(masters["ms_kota"])
    ms_propinsi = pd.DataFrame(masters["ms_propinsi"])
    ms_produk = pd.DataFrame(masters["ms_produk"])
    ms_kategori = pd.DataFrame(masters["ms_kategori"])
    ms_departemen = pd.DataFrame(masters["ms_departemen"])
    ms_karyawan = pd.DataFrame(masters["ms_karyawan"])

    dim_cabang = ms_cabang.merge(ms_kota, on="kode_kota", how="left").merge(ms_propinsi, on="kode_propinsi", how="left")
    dim_cabang = dim_cabang[["kode_cabang", "nama_cabang", "kode_kota", "nama_kota", "kode_propinsi", "nama_propinsi", "tgl_buka", "profil_lokasi", "jam_buka", "jam_tutup", "wilayah", "sensitivitas_krisis"]]
    dim_cabang.to_parquet(os.path.join(pbi, "dim_cabang.parquet"), index=False, compression="snappy")
    print("dim_cabang:", len(dim_cabang))

    dim_produk = ms_produk.merge(ms_kategori, on="kode_kategori", how="left").merge(ms_departemen, on="kode_departemen", how="left")
    dim_produk = dim_produk[["kode_produk", "kode_item", "nama_produk", "kode_kategori", "nama_kategori", "kode_departemen", "nama_departemen", "unit", "kode_satuan", "harga_dasar_2008", "flag_musiman", "tgl_mulai_jual", "tgl_akhir_jual"]]
    dim_produk.to_parquet(os.path.join(pbi, "dim_produk.parquet"), index=False, compression="snappy")
    print("dim_produk:", len(dim_produk))

    ms_karyawan.to_parquet(os.path.join(pbi, "dim_karyawan.parquet"), index=False, compression="snappy")
    print("dim_karyawan:", len(ms_karyawan))

    df_tgl = dim_tanggal(pd.DataFrame(kal))
    df_tgl.to_parquet(os.path.join(pbi, "dim_tanggal.parquet"), index=False, compression="snappy")
    print("dim_tanggal:", len(df_tgl))

    struk = pd.read_csv(os.path.join(csv_dir, "tr_struk.csv"), usecols=["no_struk", "tgl_transaksi", "kode_cabang", "kode_kasir", "jumlah_item", "total_belanja"])
    struk["tgl"] = pd.to_datetime(struk["tgl_transaksi"])
    struk["tanggal"] = struk["tgl"].dt.date
    struk["jam"] = struk["tgl"].dt.hour.astype("int32")
    struk["tahun"] = struk["tgl"].dt.year.astype("int32")
    fact_struk = struk.drop(columns=["tgl"]).copy()
    fact_struk["total_belanja"] = fact_struk["total_belanja"].astype("int64")
    fact_struk["jumlah_item"] = fact_struk["jumlah_item"].astype("int32")
    fact_struk.to_parquet(os.path.join(pbi, "fact_struk.parquet"), index=False, compression="snappy")
    print("fact_struk:", len(fact_struk))

    jual = pd.read_csv(os.path.join(csv_dir, "tr_penjualan.csv"), usecols=["no_struk", "tgl_transaksi", "kode_cabang", "kode_kasir", "kode_item", "kode_produk", "jumlah_pembelian", "harga_satuan", "subtotal"])
    jual["tgl"] = pd.to_datetime(jual["tgl_transaksi"])
    jual["tanggal"] = jual["tgl"].dt.date
    jual["jam"] = jual["tgl"].dt.hour.astype("int32")
    jual["tahun"] = jual["tgl"].dt.year.astype("int32")
    harga = pd.read_csv(os.path.join(csv_dir, "ms_harga_harian.csv"), usecols=["kode_produk", "tgl_berlaku", "kode_cabang", "modal_cabang", "biaya_cabang"])
    harga["tanggal"] = pd.to_datetime(harga["tgl_berlaku"]).dt.date
    harga = harga.rename(columns={"modal_cabang": "modal_satuan", "biaya_cabang": "biaya_satuan"})[["tanggal", "kode_cabang", "kode_produk", "modal_satuan", "biaya_satuan"]]
    jual = jual.merge(harga, on=["tanggal", "kode_cabang", "kode_produk"], how="left")
    assert jual["modal_satuan"].notna().all(), "modal_satuan hilang pada join harga"
    jual["modal_satuan"] = jual["modal_satuan"].astype("int64")
    jual["biaya_satuan"] = jual["biaya_satuan"].astype("int64")
    jual["harga_satuan"] = jual["harga_satuan"].astype("int64")
    jual["subtotal"] = jual["subtotal"].astype("int64")
    jual["jumlah_pembelian"] = jual["jumlah_pembelian"].astype("int32")
    for tahun in sorted(jual["tahun"].unique()):
        sub = jual[jual["tahun"] == tahun].drop(columns=["tgl"])
        sub.to_parquet(os.path.join(pbi, f"fact_penjualan_{int(tahun)}.parquet"), index=False, compression="snappy")
        print(f"fact_penjualan_{int(tahun)}: {len(sub)}")
    print("done powerbi export")


if __name__ == "__main__":
    main()
