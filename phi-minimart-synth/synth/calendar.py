"""calendar.py — tabel fitur harian 2008-01-01 s.d. 2012-12-31 dan tabel event ground truth.
Fungsi dari PLAN.md §Rumus permintaan (event_factor, day_factor, hari tutup).
Tanggal hari raya dari tabel PRD (Ramadan/Lebaran/Nyepi). Natal 25 Des, Tahun Baru 1 Jan.
"""
from __future__ import annotations

import datetime as _dt
import os

HOLIDAYS = {
    # awal Ramadan, Idul Fitri, Nyepi (dari PRD)
    2008: {"ramadan_awal": "2008-09-01", "lebaran": "2008-10-01", "nyepi": "2008-03-07"},
    2009: {"ramadan_awal": "2009-08-22", "lebaran": "2009-09-20", "nyepi": "2009-03-26"},
    2010: {"ramadan_awal": "2010-08-11", "lebaran": "2010-09-10", "nyepi": "2010-03-16"},
    2011: {"ramadan_awal": "2011-08-01", "lebaran": "2011-08-31", "nyepi": "2011-03-05"},
    2012: {"ramadan_awal": "2012-07-21", "lebaran": "2012-08-19", "nyepi": "2012-03-23"},
}


def _d(s: str) -> _dt.date:
    return _dt.date.fromisoformat(s)


def _rel(d: _dt.date, ev: _dt.date) -> int:
    return (d - ev).days


def build_calendar(cfg: dict) -> list[dict]:
    """Per hari kalender global (tanpa cabang)."""
    rows = []
    start = _dt.date(2008, 1, 1)
    end = _dt.date(2012, 12, 31)
    cur = start
    while cur <= end:
        year = cur.year
        h = HOLIDAYS[year]
        ramadan_awal = _d(h["ramadan_awal"])
        lebaran = _d(h["lebaran"])
        nyepi = _d(h["nyepi"])
        rel_ramadan = _rel(cur, ramadan_awal)
        rel_lebaran = _rel(cur, lebaran)
        rel_nyepi = _rel(cur, nyepi)

        # event: pre_ramadan ramp 14 hari, ramadan 30 hari, pre_lebaran ramp 14 hari (H-14..H-1)
        event = ""
        if -14 <= rel_ramadan < 0:
            event = "menjelang_ramadan"
        elif 0 <= rel_ramadan < 30:
            event = "ramadan"
        if -14 <= rel_lebaran < 0:
            event = "menjelang_lebaran"
        elif rel_lebaran == 0:
            event = "lebaran"
        elif rel_lebaran == 1:
            event = "lebaran_h_plus_1"
        elif 2 <= rel_lebaran <= 7:
            event = "sesudah_lebaran"
        elif cur.month == 12 and cur.day == 25:
            event = "natal"
        elif cur.month == 12 and 11 <= cur.day <= 24:
            event = "menjelang_natal"
        elif cur.month == 12 and 26 <= cur.day <= 31:
            event = "menjelang_tahun_baru"
        elif cur.month == 1 and cur.day == 1:
            event = "tahun_baru"
        elif rel_nyepi == 0:
            event = "nyepi"

        rows.append({
            "tanggal": cur.isoformat(),
            "tahun": cur.year,
            "kuartal": (cur.month - 1) // 3 + 1,
            "bulan": cur.month,
            "hari_semingu": cur.weekday(),  # 0=Senin .. 6=Minggu
            "is_weekend": 1 if cur.weekday() >= 5 else 0,
            "is_gajian": 1 if (cur.day >= 25 or cur.day <= 3) else 0,
            "is_libur_tahun_ajaran": 1 if (cur.month == 7 and 1 <= cur.day <= 15) else 0,
            "event": event,
            "rel_ramadan": rel_ramadan,
            "rel_lebaran": rel_lebaran,
            "rel_nyepi": rel_nyepi,
        })
        cur += _dt.timedelta(days=1)
    return rows


def day_factor(cab: dict, kal: dict) -> float:
    """Faktor hari dari kalender: Sabtu +12%, Minggu +8%; kantor Sab -15% Min -25%; gajian 25-3 +8%, 15-24 -5%."""
    wd = kal["hari_semingu"]
    f = 1.0
    if cab["profil_lokasi"] == "Perkantoran":
        if wd == 5:
            f *= 0.85
        elif wd == 6:
            f *= 0.75
    else:
        if wd == 5:
            f *= 1.12
        elif wd == 6:
            f *= 1.08
    day = int(kal["tanggal"][-2:])
    if day >= 25 or day <= 3:
        f *= 1.08
    elif 15 <= day <= 24:
        f *= 0.95
    return f


def event_factor(cab: dict, kal: dict) -> float:
    """Pengali jumlah struk dari event (PRD tabel Efek per event)."""
    ev = kal["event"]
    rel_l = kal["rel_lebaran"]
    rel_r = kal["rel_ramadan"]
    non_muslim = cab["mayoritas_muslim"] == 0
    jabod = cab["jabodetabek"] == 1
    mudik = cab["kota_tujuan_mudik"] == 1
    kad = cab["kode_cabang"]

    if ev == "menjelang_ramadan":
        ramp = (14 + rel_r) / 14.0  # 0..1 (H-14..H-1)
        return 1.0 + 0.25 * ramp * (0.3 if non_muslim else 1.0)
    if ev == "ramadan":
        return 1.05 * (0.6 if non_muslim else 1.0)
    if ev == "menjelang_lebaran":
        # puncak 1.3-1.6 di H-7..H-2
        if -7 <= rel_l <= -2:
            base = 1.6
        elif -14 <= rel_l <= -8:
            base = 1.2 + (-14 - rel_l) * 0.02  # 1.2..1.3
        else:  # -1
            base = 1.3
        if mudik and rel_l >= -5:
            base = max(base, 1.6)
        return base * (0.5 if non_muslim else 1.0)
    if ev == "lebaran":
        return 0.0 if not non_muslim else 0.3
    if ev == "lebaran_h_plus_1":
        return 0.5 if not non_muslim else 0.8
    if ev == "sesudah_lebaran":
        if jabod:
            return 0.6
        if mudik:
            return 1.2
        return 0.8
    if ev == "menjelang_natal":
        return 1.5 if kad in {"CABANG-025", "CABANG-033", "CABANG-058"} else 1.1
    if ev == "natal":
        return 0.0 if kad in {"CABANG-025", "CABANG-033", "CABANG-058"} else 0.4
    if ev == "menjelang_tahun_baru":
        return 1.4 if cab["profil_lokasi"] in {"Wisata"} else 1.15
    if ev == "tahun_baru":
        return 0.5
    if ev == "nyepi":
        # hanya Bali tutup
        if cab["wilayah"] == "Bali":
            return 0.0
        return 1.0
    # H-1 Nyepi
    if kal["rel_nyepi"] == -1 and cab["wilayah"] == "Bali":
        return 1.3
    return 1.0


def tutup_hari(cab: dict, kal: dict) -> bool:
    return event_factor(cab, kal) == 0.0


def build_ground_truth(cfg: dict) -> list[dict]:
    """events_ground_truth.csv: setiap event/pola yang ditanam."""
    rows = []
    for year in (2008, 2009, 2010, 2011, 2012):
        h = HOLIDAYS[year]
        rows.append({"tahun": year, "event": "ramadan", "mulai": h["ramadan_awal"], "selesai": (_d(h["ramadan_awal"]) + _dt.timedelta(days=29)).isoformat(), "cabang": "mayoritas-muslim", "kategori": "KTG-005,KTG-015,KTG-009,KTG-019", "jenis": "musiman", "pengali": "1.05; sirup x1.8; kurma x5"})
        rows.append({"tahun": year, "event": "lebaran", "mulai": (_d(h["lebaran"]) - _dt.timedelta(days=14)).isoformat(), "selesai": (_d(h["lebaran"]) + _dt.timedelta(days=7)).isoformat(), "cabang": "mayoritas-muslim", "kategori": "KTG-009,KTG-011,KTG-015,KTG-014,KTG-005", "jenis": "musiman", "pengali": "1.3-1.6 (H-7..H-2); H=0 tutup"})
        rows.append({"tahun": year, "event": "nyepi", "mulai": h["nyepi"], "selesai": h["nyepi"], "cabang": "Bali", "kategori": "-", "jenis": "tutup", "pengali": "0 (tutup); H-1=1.3"})
        rows.append({"tahun": year, "event": "natal", "mulai": f"{year}-12-11", "selesai": f"{year}-12-25", "cabang": "Kupang/Manado", "kategori": "KTG-012,KTG-011,KTG-015,KTG-014", "jenis": "musiman", "pengali": "1.4-1.6 (Kupang/Manado); H=0 tutup"})
        rows.append({"tahun": year, "event": "tahun_baru", "mulai": f"{year}-12-26", "selesai": f"{year+1}-01-01", "cabang": "semua; Denpasar wisata 1.4x", "kategori": "KTG-014,KTG-010,KTG-013,KTG-029", "jenis": "musiman", "pengali": "1.15; 1 Jan 0.5"})
    # krisis & driver makro
    rows.append({"tahun": "2008-2012", "event": "krisis-makro", "mulai": "2008-09-01", "selesai": "2010-12-31", "cabang": "semua (sensitivitas cabang)", "kategori": "semua", "jenis": "makro", "pengali": "M(d): 100 -> 84 (2010 Q1) -> 100 (2010 Q4) -> 124 (2012 Q4); sens tinggi 1.5x, rendah 0.5x"})
    rows.append({"tahun": "2008-2012", "event": "gajian", "mulai": "tiap bulan 25-3", "selesai": "tiap bulan 25-3", "cabang": "semua", "kategori": "semua", "jenis": "kalender", "pengali": "1.08 (25-3); 0.95 (15-24)"})
    rows.append({"tahun": "2008-2012", "event": "tahun_ajaran_baru", "mulai": "tiap tahun 07-15", "selesai": "tiap tahun 07-15", "cabang": "semua", "kategori": "KTG-030", "jenis": "musiman", "pengali": "alat tulis x3"})
    rows.append({"tahun": "2008-2012", "event": "musim_buah", "mulai": "11-02", "selesai": "11-02", "cabang": "semua", "kategori": "KTG-001 musiman", "jenis": "musiman", "pengali": "durian/rambutan/manggis x3 (mangg. 09-12)"})
    rows.append({"tahun": "2008-2012", "event": "musim_hujan", "mulai": "11-03", "selesai": "11-03", "cabang": "semua", "kategori": "KTG-028,KTG-027", "jenis": "musiman", "pengali": "obat masuk angin & anti nyamuk +40%"})
    return rows


def write_ground_truth(rows: list[dict], path: str) -> None:
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    import csv as _csv
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = _csv.DictWriter(f, fieldnames=["tahun", "event", "mulai", "selesai", "cabang", "kategori", "jenis", "pengali"])
        w.writeheader()
        w.writerows(rows)
