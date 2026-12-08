"""demand.py — Hitung lambda struk/jam dan bobot keranjang per (cabang, bulan). Vectorized numpy."""
from __future__ import annotations

import datetime as _dt

import numpy as np


def macro_interp(cfg: dict, dates: list[str]) -> np.ndarray:
    """Indeks makro harian: interpolasi linier dari 20 nilai kuartalan."""
    preset = cfg["makro"]["preset"]
    mu = cfg["makro"][preset]  # 20 nilai, Q1 2008 = index 0
    # titik kuartal di tengah kuartal (2008-02-15 + 3 bulan*j)
    start = _dt.date(2008, 2, 15)
    xs = np.array([(start + _dt.timedelta(days=91 * i)).toordinal() for i in range(len(mu))], dtype=float)
    ys = np.array(mu, dtype=float) / 100.0
    ds = np.array([_dt.date.fromisoformat(d).toordinal() for d in dates], dtype=float)
    return np.interp(ds, xs, ys)


def hour_profile(cab: dict, kal: list[dict], cfg: dict) -> np.ndarray:
    """Profil jam 24 entri untuk satu cabang selama sebulan (dinormalisasi per hari)."""
    profil_key = cab["profil_lokasi"].replace(" ", "_").replace("-", "_")
    # map: Kawasan industri -> Kawasan_industri, Kota komoditas -> Kota_komoditas
    if cab["profil_lokasi"] == "Kawasan industri":
        profil_key = "Kawasan_industri"
    elif cab["profil_lokasi"] == "Kota komoditas":
        profil_key = "Kota_komoditas"

    base = np.array(cfg["profil_jam"].get(profil_key, cfg["profil_jam"]["Perumahan"]), dtype=float)
    base = base / base.sum()

    # hari-hari Ramadan: modifikasi profil
    out = np.tile(base, (len(kal), 1))
    for i, k in enumerate(kal):
        if k["event"] == "ramadan" and cab["mayoritas_muslim"]:
            r = out[i].copy()
            # 07-15 *0.7
            r[7:15] *= cfg["ramadan_hour_factor"]["siang_kali"]
            # ngabuburit 15:30-17:45 -> jam 15-17 *1.6
            r[15:18] *= cfg["ramadan_hour_factor"]["ngabuburit_spike"]
            # buka puasa 18-19 *0.3
            r[18:19] *= cfg["ramadan_hour_factor"]["buka_sepi"]
            # tarawih 19:30-21:30 -> jam 19-21 *1.35
            r[19:22] *= cfg["ramadan_hour_factor"]["tarawih"]
            if cab["is_24jam"]:
                r[2:5] *= cfg["ramadan_hour_factor"]["sahur_spike_24jam"]
            out[i] = r / r.sum()
    return out


def lambda_for_month(
    *,
    cab: dict,
    kal: list[dict],
    cfg: dict,
    store_factor: float,
    scale_pengali: float,
    rng: np.random.Generator,
) -> np.ndarray:
    """Kembalikan lambda (hari × jam) untuk satu cabang selama satu bulan. Vectorized."""
    n_days = len(kal)
    dates = [k["tanggal"] for k in kal]
    M = macro_interp(cfg, dates)  # (ndays,)
    sens_mult = cfg["makro"]["sens_factor"][cab["sensitivitas_krisis"]]
    M_sens = 1.0 + sens_mult * (M - 1.0)
    makro_struk = 1.0 + cfg["makro"]["struk_share"] * (M_sens - 1.0)

    # ramp
    tgl_buka = _dt.date.fromisoformat(cab["tgl_buka"])
    ramp = np.ones(n_days)
    for i, dstr in enumerate(dates):
        d = _dt.date.fromisoformat(dstr)
        if d < tgl_buka:
            ramp[i] = 0.0
        else:
            months = (d.year - tgl_buka.year) * 12 + (d.month - tgl_buka.month)
            if months < cfg["volume_dasar"]["ramp_bulan"]:
                ramp[i] = cfg["volume_dasar"]["ramp_awal"] + (1 - cfg["volume_dasar"]["ramp_awal"]) * (months + 1) / cfg["volume_dasar"]["ramp_bulan"]
    # event & day factor (di-import lokal agar tidak circular)
    from . import calendar as _cal

    day_f = np.array([_cal.day_factor(cab, k) for k in kal])
    ev_f = np.array([_cal.event_factor(cab, k) for k in kal])
    prof = hour_profile(cab, kal, cfg)  # (ndays, 24)

    base = cfg["volume_dasar"]["base_daily_rate_sedang"] * scale_pengali
    lam_day = base * store_factor * ramp * makro_struk * day_f * ev_f  # (ndays,)
    lam = lam_day[:, None] * prof

    # mask jam operasional
    if cab["is_24jam"]:
        pass
    else:
        lam[:, :] *= 0.0
        prof24 = np.zeros((n_days, 24))
        for i in range(n_days):
            # jam 07..21 (buka 07:00 - tutup 22:00 eksklusif tutup)
            prof24[i, 7:22] = prof[i, 7:22]
            s = prof24[i].sum()
            if s > 0:
                prof24[i] /= s
        lam = lam_day[:, None] * prof24
    return lam


def krisis_depth(M_sens: np.ndarray, M_min: float) -> np.ndarray:
    """Kedalaman krisis ter-normalisasi & ter-clamp (PLAN.md §5)."""
    denom = max(1e-9, (1.0 - M_min))
    return np.maximum(0.0, (1.0 - M_sens) / denom)


def sku_weights_for_day(
    *,
    cab: dict,
    kal_day: dict,
    ms_produk: list[dict],
    cfg: dict,
    M_sens_day: float,
    M_min: float,
    trend_day: np.ndarray | None = None,
    rng: np.random.Generator | None = None,
) -> np.ndarray:
    """Bobot SKU per hari: pop × tren(k,d) × seasonal(k) × lifecycle × krisis(trading-down) — vectorized.
    M_sens_day: indeks makro cabang hari itu (fraksi). M_min: nilai terendah global.
    trend_day: pengali tren per SKU (sudah dihitung caller); bila None dihitung di sini dari cfg.
    """
    n = len(ms_produk)
    pop = np.array([p.get("_pop", 1.0) for p in ms_produk], dtype=float)
    kat = np.array([p["kode_kategori"] for p in ms_produk])
    # bias terbalik-harga agar sum(q*harga_dasar) proporsional dengan lambda struk (tidak compound)
    harga = np.array([p["harga_dasar_2008"] for p in ms_produk], dtype=float)
    harga = np.where(harga <= 0, 1.0, harga)
    w = (pop / harga) * float(cfg.get("harga_weight_exp", 1.0) or 1.0)

    # tren per kategori (didamping 2x agar indeks riil tidak compound di atas kurva makro)
    y, m = int(kal_day["tanggal"][:4]), int(kal_day["tanggal"][5:7])
    for k, spec in cfg["kategori_tren"].items():
        tren = spec.get("tren", 0.0)
        start = 2010 if spec.get("mulai_2010") else 2008
        # faktor waktu kalender (tahun + fraksi bulan)
        t = float(y - start) + (float(m - 1) / 12.0) if y >= start else 0.0
        factor = (1.0 + tren) ** (t / 2.0)  # damping: tren PRD di-sqrt
        w = np.where(kat == k, w * factor, w)

    # respons krisis (bergerak bersama makro, ter-normalisasi)
    kd = krisis_depth(np.array([M_sens_day]), M_min)[0]
    for k, spec in cfg["kategori_tren"].items():
        resp = spec.get("respons_krisis", 0.0)
        w = np.where(kat == k, w * (1.0 + resp * kd), w)

    # musiman per event
    ev = kal_day["event"]
    kat_mult = cfg["event_kategory_pengali"].get(ev, {})
    if not kat_mult and ev in {"ramadan", "menjelang_ramadan"}:
        kat_mult = cfg["event_kategory_pengali"]["menjelang_ramadan"]
    for k, mult in kat_mult.items():
        w = np.where(kat == k, w * mult, w)

    # musiman musiman tambahan: tahun ajaran baru (mid-Jul), musim hujan (Nov-Mar), musim buah (Nov-Feb / Sep-Des)
    bulan = int(kal_day["tanggal"][5:7])
    if bulan == 7 and 1 <= int(kal_day["tanggal"][8:10]) <= 15:
        w = np.where(kat == "KTG-030", w * cfg["event_kategory_pengali"]["tahun_ajaran_baru"]["KTG-030"], w)
    if bulan in {11, 12, 1, 2, 3}:
        for k, mult in cfg["event_kategory_pengali"]["musim_hujan"].items():
            w = np.where(kat == k, w * mult, w)
    if bulan in {11, 12, 1, 2}:
        # durian/rambutan/manggis Nov-Feb; mangga Sep-Des (KTG-001 flag musiman)
        musiman_buah = np.array([p["flag_musiman"] == 1 and p["kode_kategori"] == "KTG-001" for p in ms_produk])
        w = np.where(musiman_buah, w * cfg["event_kategory_pengali"]["musim_buah"]["KTG-001"], w)

    # lifecycle: SKU belum mulai / sudah berakhir -> 0
    dstr = kal_day["tanggal"]
    for i, p in enumerate(ms_produk):
        if p["tgl_mulai_jual"] > dstr:
            w[i] = 0.0
        elif p["tgl_akhir_jual"] and p["tgl_akhir_jual"] < dstr:
            w[i] = 0.0

    # trading-down: saat krisis (kd>0) dan varian_grup premium/eko
    if M_sens_day < cfg["trading_down"]["krisis_batas_makro"]:
        for i, p in enumerate(ms_produk):
            vg = p.get("varian_grup", "")
            if "eko" in vg or "kecil" in vg:
                w[i] *= cfg["trading_down"]["eko_kali"]
            elif "premium" in vg or "besar" in vg:
                w[i] *= cfg["trading_down"]["premium_kali"]
    return w
