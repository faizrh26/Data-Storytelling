"""transactions.py — Orkestrasi generator per bulan × cabang (streaming ke CSV/SQL/Parquet).
Semua keacakan dari satu seed (numpy Generator). Seed sama -> file identik.
"""
from __future__ import annotations

import datetime as _dt
import os
import time

import numpy as np
import pandas as pd

from . import calendar as _cal
from . import demand as _demand
from . import export as _export
from . import masters as _masters
from . import prices as _prices


def _pop_for_skus(n: int, rng: np.random.Generator) -> np.ndarray:
    """Popularitas dasar SKU: lognormal per kategori (vectorized)."""
    return rng.lognormal(mean=0.0, sigma=0.6, size=n)


def generate_month_cabang(
    *,
    cab: dict,
    kal: list[dict],
    cfg: dict,
    ms_produk: list[dict],
    ms_karyawan_by_cab_shift: dict,
    store_factor: float,
    month_rng: np.random.Generator,
    harga_this: dict | None,
    harga_next: dict | None = None,
) -> tuple[list[dict], list[dict]]:
    """Bbangkitkan struk+baris untuk satu cabang selama satu bulan.
    Returns (struk_rows, penjualan_rows). Vectorized per hari.
    """
    scale = cfg["skala"][cfg.get("_skala", "sedang")]["pengali"] if "_skala" in cfg else 1.0
    lam = _demand.lambda_for_month(cab=cab, kal=kal, cfg=cfg, store_factor=store_factor, scale_pengali=scale, rng=month_rng)
    n_days = len(kal)
    prod_n = len(ms_produk)
    prod_codes = np.array([p["kode_produk"] for p in ms_produk])
    prod_items = np.array([p["kode_item"] for p in ms_produk])
    prod_kat = np.array([p["kode_kategori"] for p in ms_produk])
    pop = _pop_for_skus(prod_n, month_rng)
    for i, p in enumerate(ms_produk):
        p["_pop"] = float(pop[i])

    M_global = _demand.macro_interp(cfg, [k["tanggal"] for k in kal])
    M_min = float(M_global.min())
    sens_mult = cfg["makro"]["sens_factor"][cab["sensitivitas_krisis"]]

    # harga mapping: harga_this (dict kode_cabang -> {harga:(n_produk, ndays)}) sudah dihitung per bulan
    harga_mat = None
    if harga_this and cab["kode_cabang"] in harga_this:
        harga_mat = harga_this[cab["kode_cabang"]]["harga"]

    struk_rows: list[dict] = []
    penjualan_rows: list[dict] = []
    no_seq = 0
    prefix = cab["kode_cabang"].split("-")[1]

    for di, kal_day in enumerate(kal):
        dstr = kal_day["tanggal"]
        d = _dt.date.fromisoformat(dstr)
        lam_day = lam[di]
        counts = month_rng.poisson(lam_day)  # (24,)
        if counts.sum() == 0:
            continue
        M_sens = 1.0 + sens_mult * (M_global[di] - 1.0)
        keranjang_factor = 1.0 + cfg["makro"]["keranjang_share"] * (M_sens - 1.0)
        # event keranjang: menjelang hari raya naik 1.3-1.6
        ev_ker = 1.0
        if kal_day["event"] in {"menjelang_ramadan", "menjelang_lebaran"}:
            ev_ker = 1.4
        elif kal_day["event"] == "ramadan":
            ev_ker = 1.1

        # bobot SKU hari itu
        weights = _demand.sku_weights_for_day(
            cab=cab, kal_day=kal_day, ms_produk=ms_produk, cfg=cfg,
            M_sens_day=float(M_sens), M_min=M_min,
        )
        wsum = weights.sum()
        if wsum <= 0:
            continue
        probs = weights / wsum

        for hour in range(24):
            n = int(counts[hour])
            if n == 0:
                continue
            # kasir di shift jam itu
            if cab["is_24jam"]:
                shift = "pagi" if 7 <= hour < 14 else ("sore" if 14 <= hour < 22 else "malam")
            else:
                shift = "pagi" if hour < 14 else "sore"
            active_kasir = ms_karyawan_by_cab_shift.get((cab["kode_cabang"], shift), [])
            if not active_kasir:
                fallback = ms_karyawan_by_cab_shift.get((cab["kode_cabang"], "pagi"), [])
                active_kasir = [k if isinstance(k, str) else k["kode_karyawan"] for k in fallback]
            for _ in range(n):
                no_seq += 1
                sec = int(month_rng.integers(0, 3600))
                # jam adalah `hour`, menit/detik dari sec (mm:ss dari sec)
                mm = (sec % 3600) // 60
                ss = sec % 60
                tgl = f"{dstr} {hour:02d}:{mm:02d}:{ss:02d}"
                no_struk = f"{prefix}-{dstr.replace('-','')}-{no_seq:04d}"
                # jumlah baris B ~ Poisson(mean)
                mean_b = cfg["volume_dasar"]["rows_per_struk_mean"] * keranjang_factor * ev_ker
                B = int(month_rng.poisson(mean_b))
                B = max(1, min(B, cfg["volume_dasar"]["rows_per_struk_max"], int((weights > 0).sum())))
                chosen = month_rng.choice(prod_n, size=B, replace=False, p=probs)
                # market-basket pairing (pengganti item terakhir)
                chosen = _apply_market_basket(chosen, prod_kat, prod_codes, month_rng, kal_day, cfg)
                kasir = str(month_rng.choice(active_kasir)) if active_kasir else ""
                total = 0
                baris = []
                for sku_idx in chosen:
                    qty = _qty_for_sku(prod_kat[sku_idx], prod_codes[sku_idx], month_rng, cfg)
                    if harga_mat is not None:
                        hs = int(harga_mat[sku_idx, di])
                        if hs <= 0:
                            continue
                    else:
                        hs = int(ms_produk[sku_idx]["harga_dasar_2008"])
                    sub = hs * qty
                    total += sub
                    baris.append({
                        "no_struk": no_struk,
                        "tgl_transaksi": tgl,
                        "kode_cabang": cab["kode_cabang"],
                        "kode_kasir": kasir,
                        "kode_item": prod_items[sku_idx],
                        "kode_produk": prod_codes[sku_idx],
                        "jumlah_pembelian": qty,
                        "harga_satuan": hs,
                        "subtotal": sub,
                    })
                if not baris:
                    # lewati struk kosong (harga 0 untuk semua)
                    continue
                struk_rows.append({
                    "no_struk": no_struk,
                    "tgl_transaksi": tgl,
                    "kode_cabang": cab["kode_cabang"],
                    "kode_kasir": kasir,
                    "jumlah_item": len(baris),  # jumlah baris produk dalam struk (PLAN.md)
                    "total_belanja": total,
                })
                penjualan_rows.extend(baris)
    return struk_rows, penjualan_rows


def _apply_market_basket(chosen: np.ndarray, prod_kat: np.ndarray, prod_codes: np.ndarray, rng: np.random.Generator, kal_day: dict, cfg: dict) -> np.ndarray:
    """Pasangan market-basket ringan: ganti item terakhir dengan barang pasangan bila item kunci ada."""
    if len(chosen) == 0:
        return chosen
    kat_list = list(prod_kat[chosen])
    pairs = []
    # mi instan -> telur ayam ras (KTG-003)
    if "KTG-007" in kat_list:
        pairs.append(("KTG-007", "KTG-003"))
    # kopi (KTG-016) -> gula (KTG-005)
    if "KTG-016" in kat_list:
        pairs.append(("KTG-016", "KTG-005"))
    # sirup (KTG-015) -> gula saat Ramadan
    if kal_day["event"] in {"ramadan", "menjelang_ramadan", "menjelang_lebaran"} and "KTG-015" in kat_list:
        pairs.append(("KTG-015", "KTG-005"))
    # minuman ringan -> snack saat Tahun Baru
    if kal_day["event"] in {"menjelang_tahun_baru", "tahun_baru"} and "KTG-014" in kat_list:
        pairs.append(("KTG-014", "KTG-010"))
    for key, target in pairs:
        prob = cfg["market_basket"].get(
            {"KTG-007": "mi_ke_telur", "KTG-016": "kopi_ke_gula", "KTG-015": "sirup_ke_gula_ramadan", "KTG-014": "minuman_ringan_ke_snack_tahun_baru"}[key],
            0.2,
        )
        if rng.random() < prob:
            candidates = np.where(prod_kat == target)[0]
            if len(candidates):
                chosen[-1] = rng.choice(candidates)
    return chosen


def _qty_for_sku(kat: str, code: str, rng: np.random.Generator, cfg: dict) -> int:
    q = cfg["qty_per_baris"]
    if kat == "KTG-013":
        lo, hi = q["amdk"]
    elif kat == "KTG-007":
        lo, hi = q["mi_bungkus"]
    elif kat == "KTG-029":
        lo, hi = q["rokok"]
    elif kat == "KTG-005":
        lo, hi = q["sembako"]
    elif kat in {"KTG-001", "KTG-002", "KTG-003"}:
        lo, hi = q["segar"]
    else:
        lo, hi = q["default"]
    if lo == hi:
        return lo
    return int(rng.integers(lo, hi + 1))


def run_generation(cfg: dict, skala: str, out_base: str) -> dict:
    """Jalankan generator penuh untuk satu skala. Return stats."""
    t0 = time.time()
    cfg = {**cfg, "_skala": skala}
    master = _masters.build_masters(cfg)
    kal = _cal.build_calendar(cfg)
    kal_by_month: dict[tuple[int, int], list[dict]] = {}
    for k in kal:
        y, m = int(k["tanggal"][:4]), int(k["tanggal"][5:7])
        kal_by_month.setdefault((y, m), []).append(k)

    ms_cabang = master["ms_cabang"]
    ms_produk = master["ms_produk"]
    ms_kategori_map = {r["kode_kategori"]: r for r in master["ms_kategori"]}

    # kasir aktif per (cabang, shift) per hari — sederhanakan: pool kasir shift dgn tgl_masuk<=tgl<=tgl_keluar
    ms_karyawan = master["ms_karyawan"]
    kasir_by_cab = {}
    for r in ms_karyawan:
        kasir_by_cab.setdefault(r["kode_cabang"], []).append(r)

    rng_root = np.random.default_rng(cfg["seed"])
    # store_factor per cabang tetap
    store_factors = {}
    for cab in ms_cabang:
        store_factors[cab["kode_cabang"]] = float(rng_root.uniform(cfg["volume_dasar"]["store_factor_min"], cfg["volume_dasar"]["store_factor_max"]))

    out_csv = os.path.join(out_base, "csv")
    out_sql = os.path.join(out_base, "sql")
    os.makedirs(out_csv, exist_ok=True)
    os.makedirs(out_sql, exist_ok=True)

    # tulis master CSV+SQL langsung
    for table, rows in master.items():
        _export.write_csv_rows(rows, os.path.join(out_csv, f"{table}.csv"))
        _export.write_sql_table(table, rows, os.path.join(out_sql, f"{table}.sql"))
    open(os.path.join(out_sql, "00_schema.sql"), "w").write(_export.SQL_SCHEMA)
    open(os.path.join(out_sql, "99_foreign_keys.sql"), "w").write(_export.FK_SQL)

    # filter rokok bila dimatikan
    if not cfg.get("rokok_enabled", True):
        ms_produk_active = [p for p in ms_produk if p["kode_kategori"] != "KTG-029"]
    else:
        ms_produk_active = ms_produk

    # streaming: append CSV/SQL (buka file sekali, tulis per bulan)
    struk_csv = os.path.join(out_csv, "tr_struk.csv")
    jual_csv = os.path.join(out_csv, "tr_penjualan.csv")
    harga_csv = os.path.join(out_csv, "ms_harga_harian.csv")
    for p in (struk_csv, jual_csv, harga_csv):
        open(p, "w").write("no_struk,tgl_transaksi,kode_cabang,kode_kasir,jumlah_item,total_belanja\n" if "struk" in p and "penjualan" not in p else ("no_struk,tgl_transaksi,kode_cabang,kode_kasir,kode_item,kode_produk,jumlah_pembelian,harga_satuan,subtotal\n" if "penjualan" in p else "kode_produk,tgl_berlaku,kode_cabang,harga_berlaku_cabang,modal_cabang,biaya_cabang\n"))

    total_struk = total_baris = total_harga = 0
    # Power BI: kumpulkan per tahun bila diminta (di export terpisah di bawah)
    struk_all: list[dict] = []
    jual_all = None  # jual_all hanya di memori bila skala kecil; skala besar streaming ke Parquet per bulan di export
    # Untuk hemat memori: kita tulis Parquet per tahun secara streaming di sini juga bila cfg output powerbi
    use_parquet = cfg["output"].get("powerbi", False)
    from . import export as _exp  # noqa

    # kumpulkan fact untuk parquet (ringan: tanggal + jam dipisah)
    for (year, month) in sorted(kal_by_month.keys()):
        kal_m = kal_by_month[(year, month)]
        # harga bulan ini (semua cabang yang relevan)
        harga_cubes, _meta = _prices.build_prices_for_month(
            cfg=cfg, ms_cabang=ms_cabang, ms_produk=ms_produk_active,
            ms_kategori_map=ms_kategori_map, year=year, month=month, rng=np.random.default_rng(cfg["seed"] + year * 100 + month),
        )
        # tulis harga streaming: hari >= tgl_buka cabang
        with open(harga_csv, "a", encoding="utf-8") as hf:
            for cab in ms_cabang:
                if cab["kode_cabang"] not in harga_cubes:
                    continue
                data = harga_cubes[cab["kode_cabang"]]
                h, m_, b_ = data["harga"], data["modal"], data["biaya"]
                for j, dstr in enumerate(data["dates"]):
                    if dstr < cab["tgl_buka"]:
                        continue
                    for i, prod in enumerate(ms_produk_active):
                        if h[i, j] <= 0:
                            continue
                        hf.write(f"{prod['kode_produk']},{dstr} 00:00:00,{cab['kode_cabang']},{int(h[i, j])},{int(m_[i, j])},{int(b_[i, j])}\n")
                        total_harga += 1
        for cab in ms_cabang:
            tgl_buka = cab["tgl_buka"]
            if f"{year:04d}-{month:02d}-01" < tgl_buka and f"{year:04d}-{month:02d}-31" < tgl_buka:
                # belum buka sebulan penuh
                if kal_m[-1]["tanggal"] < tgl_buka:
                    continue
            rng_m = np.random.default_rng(cfg["seed"] + year * 10000 + month * 100 + int(cab["kode_cabang"].split("-")[1]))
            # kasir aktif per shift BULAN INI: masuk <= awal bulan (bukan akhir bulan) agar tidak ada kasir yang bekerja sebelum tgl_masuk
            pool = kasir_by_cab.get(cab["kode_cabang"], [])
            kasir_pool = {}
            for shift in ("pagi", "sore", "malam"):
                lst = [r["kode_karyawan"] for r in pool if r["shift"] == shift and r["tgl_masuk"] <= kal_m[0]["tanggal"] and (not r["tgl_keluar"] or r["tgl_keluar"] >= kal_m[-1]["tanggal"])]
                kasir_pool[(cab["kode_cabang"], shift)] = lst
            struk_rows, jual_rows = generate_month_cabang(
                cab=cab, kal=kal_m, cfg=cfg, ms_produk=ms_produk_active,
                ms_karyawan_by_cab_shift=kasir_pool, store_factor=store_factors[cab["kode_cabang"]],
                month_rng=rng_m, harga_this=harga_cubes,
            )
            with open(struk_csv, "a", encoding="utf-8") as sf, open(jual_csv, "a", encoding="utf-8") as jf:
                for r in struk_rows:
                    sf.write(f"{r['no_struk']},{r['tgl_transaksi']},{r['kode_cabang']},{r['kode_kasir']},{r['jumlah_item']},{r['total_belanja']}\n")
                for r in jual_rows:
                    jf.write(f"{r['no_struk']},{r['tgl_transaksi']},{r['kode_cabang']},{r['kode_kasir']},{r['kode_item']},{r['kode_produk']},{r['jumlah_pembelian']},{r['harga_satuan']},{r['subtotal']}\n")
            total_struk += len(struk_rows)
            total_baris += len(jual_rows)
            if use_parquet and skala == "kecil":
                struk_all.extend(struk_rows)
    dur = time.time() - t0
    return {"skala": skala, "struk": total_struk, "baris": total_baris, "harga": total_harga, "durasi_detik": round(dur, 1), "store_factors": store_factors}
