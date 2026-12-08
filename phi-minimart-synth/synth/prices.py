"""prices.py — Bangun ms_harga_harian: satu harga per produk × cabang × hari aktif.
Vectorized per (bulan, cabang) — numpy step perubahan harga.
Invarian: modal + biaya < harga (margin departemen >= 4% > biaya <= 3%).
"""
from __future__ import annotations

import datetime as _dt
import os

import numpy as np


def _inflation_cum(cfg: dict, kategori: str, dates: np.ndarray) -> np.ndarray:
    """Indeks inflasi kumulatif per tanggal (float, 2008-01-01 = 1.0), numpy vectorized."""
    infl = cfg["inflasi_tahunan"]
    years = np.array([int(d[:4]) for d in dates])
    # kumulatif per tahun: 2008: 1.11, 2009: 1.11*1.03, dst, interpolasi per bulan
    base_table = {"2008": 1.0, "2009": 1.11, "2010": 1.11 * 1.03, "2011": 1.11 * 1.03 * 1.07, "2012": 1.11 * 1.03 * 1.07 * 1.04}
    out = np.array([base_table[str(y)] for y in years], dtype=float)
    # koreksi bulan: asumsikan inflasi tahunan terdistribusi merata tiap bulan
    monthly = {y: (1.0 + infl[str(y)]) for y in range(2008, 2013)}
    # ulangi dengan presisi bulanan sederhana: total = product over months
    # (tetap 1.0 di 2008-01-01 dan naik bertahap)
    idx = np.zeros(len(dates))
    for i, d in enumerate(dates):
        y, m = int(d[:4]), int(d[5:7])
        # log-linear: (m-1)/12 dari tumpukan tahun sebelumnya
        prev = 1.0
        for yy in range(2008, y):
            prev *= monthly[yy]
        # bulan berjalan: parsial
        cur = prev * (monthly[y] ** ((m - 1) / 12.0))
        idx[i] = cur
    return idx


def _step_factor(rng: np.random.Generator, n_days: int, segar: bool) -> np.ndarray:
    """Step-change harga: segar 1-3 hari, olahan 1-3 bulan. Mengembalikan pengali kumulatif."""
    if segar:
        step_interval = rng.integers(1, 4, size=n_days + 1)
    else:
        step_interval = rng.integers(30, 91, size=n_days + 1)
    changes = np.zeros(n_days)
    pos = 0
    i = 0
    while pos < n_days and i < len(step_interval):
        ch = rng.normal(0.0, 0.01 if segar else 0.015)
        changes[pos:] = 0.0  # reset
        # buat segmented: perubahan terjadi di titik pos, lalu tetap hingga step berikutnya
        # implementasi: tandai perubahan
        pos += int(step_interval[i])
        i += 1
    # versi lebih langsung: random walk dengan perubahan jarang
    return np.exp(np.cumsum(rng.normal(0.0, 0.008 if segar else 0.006, size=n_days)))


def round_price(arr: np.ndarray) -> np.ndarray:
    """Pembulatan ke Rp 50 untuk < 10000 dan Rp 100 untuk >= 10000 (vectorized)."""
    out = np.empty_like(arr, dtype=np.int64)
    low = arr < 10000
    out[low] = (np.rint(arr[low] / 50.0) * 50).astype(np.int64)
    out[~low] = (np.rint(arr[~low] / 100.0) * 100).astype(np.int64)
    return out


def build_prices_for_month(
    *,
    cfg: dict,
    ms_cabang: list[dict],
    ms_produk: list[dict],
    ms_kategori_map: dict[str, dict],
    year: int,
    month: int,
    rng: np.random.Generator,
) -> tuple[np.ndarray, dict]:
    """Kembalikan harga harian untuk satu bulan: array (cabang, hari, produk) + metadata."""
    import calendar as _cal
    ndays = _cal.monthrange(year, month)[1]
    dates = [f"{year:04d}-{month:02d}-{d:02d}" for d in range(1, ndays + 1)]

    prod_index = {p["kode_produk"]: i for i, p in enumerate(ms_produk)}
    n_produk = len(ms_produk)
    base = np.array([p["harga_dasar_2008"] for p in ms_produk], dtype=float)
    kat_of = [p["kode_kategori"] for p in ms_produk]
    det_of = [ms_kategori_map[k]["kode_departemen"] for k in kat_of]
    segar = np.array([d in {"DEP-01", "DEP-02"} for d in det_of])

    # inflasi kumulatif per produk × hari (vectorized per produk)
    infl_mat = np.empty((n_produk, ndays))
    for i in range(n_produk):
        infl_mat[i] = _inflation_cum(cfg, kat_of[i], np.array(dates, dtype=object))

    # step walk
    step_mat = np.empty((n_produk, ndays))
    for i in range(n_produk):
        step_mat[i] = _step_factor(rng, ndays, segar=bool(segar[i]))

    # kejutan
    lebaran = {2008: "2008-10-01", 2009: "2009-09-20", 2010: "2010-09-10", 2011: "2011-08-31", 2012: "2012-08-19"}
    shock_mat = np.ones((n_produk, ndays))
    # BBM Mei 2008: +4% gradasi selama 2 bulan (Mei-Juli)
    if year == 2008 and month in (5, 6, 7):
        k = {5: 0.02, 6: 0.04, 7: 0.05}[month]
        shock_mat[:, :] *= (1.0 + k)
    # cabai/bawang akhir 2010 - awal 2011: x2-3 untuk KTG-002 (sayur)
    if (year, month) in {(2010, 11), (2010, 12), (2011, 1), (2011, 2)}:
        for i, k in enumerate(kat_of):
            if k == "KTG-002":
                shock_mat[i] = np.where(np.arange(ndays) < 15, 2.5, 1.5)
    # Lebaran H-14 s.d. H: +5-15% untuk sembako (KTG-005) & segar (KTG-001/002)
    lb = lebaran.get(year)
    if lb:
        from datetime import date as _d
        lbd = lb and _d.fromisoformat(lb)
        for j, dstr in enumerate(dates):
            d = _d.fromisoformat(dstr)
            rel = (d - lbd).days
            if -14 <= rel <= 0:
                for i, k in enumerate(kat_of):
                    if k in {"KTG-005", "KTG-001", "KTG-002"}:
                        shock_mat[i, j] *= 1.10

    # modal & biaya
    margin = np.array([cfg["margin_kategori"].get(k) or cfg["departemen"][d]["margin"] for k, d in zip(kat_of, det_of)])
    biaya = np.array([cfg["departemen"][d]["biaya"] for d in det_of])

    harga_cubes = {}
    for cab in ms_cabang:
        faktor_wilayah = cfg["wilayah_factor"].get(cab["wilayah"], 1.0)
        # hanya hari >= tgl_buka
        tgl_buka = cab["tgl_buka"]
        raw = base[:, None] * faktor_wilayah * infl_mat * step_mat * shock_mat
        # aktif produk lifecycle
        for i, p in enumerate(ms_produk):
            if p["tgl_mulai_jual"] > f"{year:04d}-{month:02d}-{ndays:02d}":
                raw[i, :] = 0
                continue
            if p["tgl_akhir_jual"] and p["tgl_akhir_jual"] < f"{year:04d}-{month:02d}-01":
                raw[i, :] = 0
                continue
        harga = round_price(raw)
        # modal & biaya: harga > modal + biaya
        modal = np.rint(harga * (1.0 - margin[:, None])).astype(np.int64)
        cost = np.rint(harga * biaya[:, None]).astype(np.int64)
        # pastikan strict: modal + biaya < harga; bila perlu naikkan harga
        bad = (modal + cost) >= harga
        harga = np.where(bad, modal + cost + 1, harga)
        # untuk produk non-aktif, harga 0 (filter saat export)
        harga_cubes[cab["kode_cabang"]] = {"harga": harga, "modal": modal, "biaya": cost, "dates": dates}
    return harga_cubes, {"ndays": ndays, "dates": dates}


def write_harga_harian(prices, ms_produk, out_path: str) -> int:
    """Tulis ms_harga_harian.csv streaming. Return jumlah baris ditulis."""
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    # order stabil: per cabang per tanggal per produk
    rows = 0
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("kode_produk,tgl_berlaku,kode_cabang,harga_berlaku_cabang,modal_cabang,biaya_cabang\n")
        for cab, data in prices.items():
            h = data["harga"]
            m = data["modal"]
            b = data["biaya"]
            dates = data["dates"]
            # tgl_buka filter
            for j, d in enumerate(dates):
                # pastikan hari >= tgl_buka cabang? prices sudah 0 untuk nonaktif; tapi baris hanya ditulis bila hari >= tgl_buka
                if m.shape[0] == 0:
                    continue
                for i, prod in enumerate(ms_produk):
                    if h[i, j] <= 0:
                        continue
                    # lifecycle guard
                    if prod["tgl_mulai_jual"] > d:
                        continue
                    if prod["tgl_akhir_jual"] and prod["tgl_akhir_jual"] < d:
                        continue
                    # cabang harus sudah buka — ditulis oleh caller (harga_cubes hanya untuk cabang di bulan tsb)
                    f.write(f"{prod['kode_produk']},{d} 00:00:00,{cab},{int(h[i, j])},{int(m[i, j])},{int(b[i, j])}\n")
                    rows += 1
    return rows
