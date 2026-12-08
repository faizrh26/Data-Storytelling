# -*- coding: utf-8 -*-
"""build_web_data.py — Pra-agregasi Parquet (skala sedang) -> 9 JSON kecil untuk dashboard web (React + ECharts).
Tujuan: baca output/sedang/powerbi/ (413 MB) sekali di lokal, lalu ekspor agregat <1 MB ke dashboard-web/src/data/.
"""
import json
import os
import pandas as pd

BASE = os.path.join(os.path.dirname(__file__), "..", "output", "sedang", "powerbi")
OUT = os.path.join(os.path.dirname(__file__), "..", "dashboard-web", "src", "data")
os.makedirs(OUT, exist_ok=True)

def save(name, data):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    size = os.path.getsize(os.path.join(OUT, name)) / 1024
    print(f"{name}: {size:.1f} KB")

# 1) Load dasar
struk = pd.read_parquet(os.path.join(BASE, "fact_struk.parquet"))
jual = pd.concat(
    [pd.read_parquet(os.path.join(BASE, f"fact_penjualan_{t}.parquet")) for t in range(2008, 2013)],
    ignore_index=True,
)
dim_cabang = pd.read_parquet(os.path.join(BASE, "dim_cabang.parquet"))
dim_produk = pd.read_parquet(os.path.join(BASE, "dim_produk.parquet"))
dim_tanggal = pd.read_parquet(os.path.join(BASE, "dim_tanggal.parquet"))

jual["laba"] = (jual["harga_satuan"] - jual["modal_satuan"] - jual["biaya_satuan"]) * jual["jumlah_pembelian"]

# helpers
dim_cabang["is_old12"] = dim_cabang["tgl_buka"] == "2008-01-01"
dim_cabang["is_24h"] = dim_cabang["jam_buka"] == "00:00"
struk["kuartal_label"] = struk["tanggal"].apply(lambda d: f"{d.year}-Q{(d.month - 1) // 3 + 1}")
jual["kuartal_label"] = jual["tanggal"].apply(lambda d: f"{d.year}-Q{(d.month - 1) // 3 + 1}")

dim_tanggal["tgl_ke"] = pd.to_datetime(dim_tanggal["tanggal"]).dt.day
struk["tgl_ke"] = pd.to_datetime(struk["tanggal"]).dt.day

# cabang map
cab_map = dim_cabang.set_index("kode_cabang")[["wilayah", "profil_lokasi", "is_old12", "tgl_buka", "is_24h", "nama_cabang"]].to_dict(orient="index")

def add_dim(df):
    df = df.copy()
    df["wilayah"] = df["kode_cabang"].map(lambda x: cab_map.get(x, {}).get("wilayah"))
    df["profil_lokasi"] = df["kode_cabang"].map(lambda x: cab_map.get(x, {}).get("profil_lokasi"))
    df["is_old12"] = df["kode_cabang"].map(lambda x: cab_map.get(x, {}).get("is_old12"))
    return df

struk = add_dim(struk)
jual = add_dim(jual)

# ------------------------------------------------------------
# meta.json — daftar filter + verifikasi total per tahun
# ------------------------------------------------------------
tahun = sorted(struk["tahun"].dropna().unique().tolist())
wilayah = sorted(dim_cabang["wilayah"].unique().tolist())
profil = sorted(dim_cabang["profil_lokasi"].unique().tolist())

per_tahun = struk.groupby("tahun").agg(struk=("no_struk", "count"), omzet=("total_belanja", "sum"))
per_tahun["laba"] = jual.groupby("tahun")["laba"].sum()
meta = {
    "tahun": [int(t) for t in tahun],
    "wilayah": wilayah,
    "profil_lokasi": profil,
    "per_tahun": [
        {
            "tahun": int(t),
            "struk": int(r["struk"]),
            "omzet_M": round(r["omzet"] / 1e9, 2),
            "laba_M": round(r["laba"] / 1e9, 2),
            "margin_pct": round(r["laba"] / r["omzet"] * 100, 1),
            "avg_ticket": round(r["omzet"] / r["struk"], 0),
        }
        for t, r in per_tahun.iterrows()
    ],
}
save("meta.json", meta)

# ------------------------------------------------------------
# kpi_quarterly.json — (tahun, kuartal_label, wilayah, profil_lokasi, is_old12)
# ------------------------------------------------------------
g_struk = struk.groupby(["tahun", "kuartal_label", "wilayah", "profil_lokasi", "is_old12"]).agg(
    struk_cnt=("no_struk", "count"),
    omzet=("total_belanja", "sum"),
    item=("jumlah_item", "sum"),
).reset_index()

harga_dasar = dim_produk.set_index("kode_produk")["harga_dasar_2008"]
jual["riil"] = jual["jumlah_pembelian"] * jual["kode_produk"].map(harga_dasar)
g_jual = jual.groupby(["tahun", "kuartal_label", "wilayah", "profil_lokasi", "is_old12"]).agg(
    omzet_jual=("subtotal", "sum"),
    laba=("laba", "sum"),
    riil=("riil", "sum"),
    unit=("jumlah_pembelian", "sum"),
).reset_index()

g = g_struk.merge(g_jual, on=["tahun", "kuartal_label", "wilayah", "profil_lokasi", "is_old12"], how="outer").fillna(0)
kpi_rows = g.to_dict(orient="records")
for r in kpi_rows:
    r["tahun"] = int(r["tahun"])
    r["is_old12"] = bool(r["is_old12"])
save("kpi_quarterly.json", {"rows": kpi_rows})

# ------------------------------------------------------------
# wilayah_profil.json — (tahun, wilayah, profil_lokasi)
# ------------------------------------------------------------
g_w = struk.groupby(["tahun", "wilayah", "profil_lokasi"]).agg(
    struk_cnt=("no_struk", "count"), omzet=("total_belanja", "sum"), item=("jumlah_item", "sum")
).reset_index()
g_w["jumlah_cabang"] = g_w.apply(lambda r: int(((dim_cabang.wilayah == r["wilayah"]) & (dim_cabang.profil_lokasi == r["profil_lokasi"]) & (dim_cabang.tgl_buka <= f"{int(r['tahun'])}-12-31")).sum()), axis=1)
g_w["hari"] = struk.groupby(["tahun", "wilayah", "profil_lokasi"])["tanggal"].nunique().values
g_w["struk_per_cabang_hari"] = g_w["struk_cnt"] / g_w["jumlah_cabang"] / g_w["hari"]
g_w["omzet_per_cabang"] = g_w["omzet"] / g_w["jumlah_cabang"]
g_w["avg_ticket"] = g_w["omzet"] / g_w["struk_cnt"]
save("wilayah_profil.json", {"rows": g_w.to_dict(orient="records")})

# ------------------------------------------------------------
# departemen.json
# ------------------------------------------------------------
jm = jual.merge(dim_produk[["kode_produk", "nama_departemen", "nama_kategori"]], on="kode_produk", how="left")
g_dep = jm.groupby(["tahun", "wilayah", "profil_lokasi", "nama_departemen"]).agg(
    omzet=("subtotal", "sum"), laba=("laba", "sum"), unit=("jumlah_pembelian", "sum")
).reset_index()
save("departemen.json", {"rows": g_dep.to_dict(orient="records")})

# ------------------------------------------------------------
# kategori_growth.json
# ------------------------------------------------------------
kat = dim_produk.set_index("kode_produk")["nama_kategori"]
jm["nama_kategori"] = jm["kode_produk"].map(kat)
rows = []
for mode, mask in [("all", None), ("old12", True)]:
    sub = jm if mask is None else jm[jm["is_old12"] == True]
    u08 = sub[sub.tahun == 2008].groupby("nama_kategori")["jumlah_pembelian"].sum()
    u12 = sub[sub.tahun == 2012].groupby("nama_kategori")["jumlah_pembelian"].sum()
    o08 = sub[sub.tahun == 2008].groupby("nama_kategori")["subtotal"].sum()
    o12 = sub[sub.tahun == 2012].groupby("nama_kategori")["subtotal"].sum()
    for k in sorted(u08.index):
        rows.append({
            "mode": mode,
            "nama_kategori": k,
            "rasio_unit": round(u12.get(k, 0) / u08.get(k, 1), 2),
            "rasio_omzet": round(o12.get(k, 0) / o08.get(k, 1), 2),
            "unit_08": int(u08.get(k, 0)),
            "unit_12": int(u12.get(k, 0)),
        })
save("kategori_growth.json", {"rows": rows})

# ------------------------------------------------------------
# jam_profil.json + jam_24h.json
# ------------------------------------------------------------
g_jam = struk.groupby(["tahun", "wilayah", "profil_lokasi", "jam"]).agg(
    struk_cnt=("no_struk", "count"), omzet=("total_belanja", "sum")
).reset_index()
save("jam_profil.json", {"hourly": g_jam.to_dict(orient="records")})

m24_codes = dim_cabang[dim_cabang["is_24h"]]["kode_cabang"].tolist()
m24 = struk[struk["kode_cabang"].isin(m24_codes)].copy()
m24["malam"] = ((m24["jam"] >= 22) | (m24["jam"] < 7)).astype(int)
g_24 = m24.groupby("tahun").agg(siang=("malam", lambda x: int((1 - x).sum())), malam=("malam", "sum"), omzet=("total_belanja", "sum"), omzet_malam=("total_belanja", lambda x: 0)).reset_index()
g_om_malam = m24[m24["malam"] == 1].groupby("tahun")["total_belanja"].sum()
g_om_siang = m24[m24["malam"] == 0].groupby("tahun")["total_belanja"].sum()
for i, r in g_24.iterrows():
    g_24.at[i, "omzet_malam"] = int(g_om_malam.get(r["tahun"], 0))
    g_24.at[i, "omzet_siang"] = int(g_om_siang.get(r["tahun"], 0))
save("jam_24h.json", {"rows": g_24.to_dict(orient="records")})

# ------------------------------------------------------------
# siklus_kalender.json
# ------------------------------------------------------------
harian = struk.groupby(["tanggal", "wilayah", "profil_lokasi"])["total_belanja"].sum().reset_index()
harian["tgl_ke"] = pd.to_datetime(harian["tanggal"]).dt.day
harian_dt = dim_tanggal.set_index("tanggal").loc[harian["tanggal"]].reset_index()
harian["hari_semingu"] = harian_dt["hari_semingu"].values
harian["flag_gajian"] = harian_dt["flag_gajian"].values
harian["flag_akhir_pekan"] = harian_dt["flag_akhir_pekan"].values

g_tgl = harian.groupby(["wilayah", "profil_lokasi", "tgl_ke"]).agg(total_omzet=("total_belanja", "sum"), n_hari=("tanggal", "nunique")).reset_index()
g_dow = harian.groupby(["wilayah", "profil_lokasi", "hari_semingu"]).agg(total_omzet=("total_belanja", "sum"), n_hari=("tanggal", "nunique")).reset_index()
save("siklus_kalender.json", {"by_day_of_month": g_tgl.to_dict(orient="records"), "by_day_of_week": g_dow.to_dict(orient="records")})

# ------------------------------------------------------------
# event_musiman.json
# ------------------------------------------------------------
def kurva_event(df, tgl_event, lebar=14):
    base = df[(df.tanggal >= (tgl_event - pd.Timedelta(days=42)).date()) & (df.tanggal <= (tgl_event - pd.Timedelta(days=lebar + 1)).date())].groupby("tanggal")["total_belanja"].sum().mean()
    kurva = []
    for h in range(-lebar, 8):
        d = (tgl_event + pd.Timedelta(days=h)).date()
        val = df[df.tanggal == d].groupby("tanggal")["total_belanja"].sum().mean() if (df.tanggal == d).any() else 0
        kurva.append(round(val / base * 100, 0) if base else None)
    return kurva

events = {}
lebaran_vals = []
for dt in ["2009-09-20", "2010-09-10", "2012-08-19"]:
    lebaran_vals.append(kurva_event(struk, pd.Timestamp(dt)))
events["Lebaran"] = [round(sum(v) / len(lebaran_vals), 0) for v in zip(*lebaran_vals)]

natal_codes = dim_cabang[dim_cabang["nama_cabang"].str.contains("Kupang|Manado", case=False, na=False)]["kode_cabang"].tolist()
natal_vals = []
for dt in ["2010-12-25", "2011-12-25", "2012-12-25"]:
    natal_vals.append(kurva_event(struk[struk.kode_cabang.isin(natal_codes)], pd.Timestamp(dt)))
events["Natal"] = [round(sum(v) / len(natal_vals), 0) for v in zip(*natal_vals)]

bali_codes = dim_cabang[dim_cabang["nama_cabang"].str.contains("Denpasar|Bali", case=False, na=False)]["kode_cabang"].tolist()
nyepi_vals = []
for dt in ["2008-03-07", "2009-03-26", "2010-03-16"]:
    nyepi_vals.append(kurva_event(struk[struk.kode_cabang.isin(bali_codes)], pd.Timestamp(dt)))
events["Nyepi"] = [round(sum(v) / len(nyepi_vals), 0) for v in zip(*nyepi_vals)]

tb_vals = []
for dt in ["2010-01-01", "2011-01-01", "2012-01-01"]:
    tb_vals.append(kurva_event(struk, pd.Timestamp(dt)))
events["Tahun Baru"] = [round(sum(v) / len(tb_vals), 0) for v in zip(*tb_vals)]

hs = list(range(-14, 8))
holidays = [{"event": k, "kurva": v, "h_offset": hs} for k, v in events.items()]

jm9 = jual.merge(dim_produk[["kode_produk", "nama_kategori"]], on="kode_produk", how="left")
jm9["bulan"] = pd.to_datetime(jm9["tanggal"]).dt.month
groups = {
    "Kurma & Musiman": jm9[jm9["nama_kategori"].str.contains("Kurma|Musiman", na=False)],
    "Sirup (Minuman Ringan)": jm9[jm9["nama_kategori"].str.contains("Minuman Ringan", na=False)],
    "Alat Tulis": jm9[jm9["nama_kategori"].str.contains("Alat Tulis", na=False)],
    "Buah": jm9[jm9["nama_kategori"].str.contains("Buah", na=False)],
    "Obat & Anti Nyamuk": jm9[jm9["nama_kategori"].str.contains("Obat|Perawatan", na=False)],
}
seasonality = {}
for nm, df in groups.items():
    monthly = df.groupby("bulan")["jumlah_pembelian"].sum()
    seasonality[nm] = (monthly / monthly.mean() * 100).round(0).tolist()

save("event_musiman.json", {"holidays": holidays, "seasonality": seasonality})

# ------------------------------------------------------------
# 9) cabang_cohort.json — omzet & struk per cohort tahun buka (vectorized, cukup pakai dim_cabang + struk)
# ------------------------------------------------------------
buka_thn = dim_cabang.set_index("kode_cabang")["tgl_buka"].str[:4].to_dict()
struk["tahun_buka"] = struk["kode_cabang"].map(buka_thn)
g_coh = struk.groupby(["tahun_buka", "tahun"]).agg(struk_cnt=("no_struk", "count"), omzet=("total_belanja", "sum")).reset_index()
save("cabang_cohort.json", {"rows": g_coh.to_dict(orient="records")})

print("done")
