"""masters.py — Parse dump asli dan bangun tabel master.
Menulis ke output/<skala>/csv/ms_*.csv (parameter atau derive di memori bila skala kecil).
Tidak mengubah dump asli.
"""
from __future__ import annotations

import csv
import datetime as _dt
import os
import random
import re
from collections import OrderedDict

SQL_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "phi_minimart_mysql_v0.1.sql.txt")

TARGET_CABANG = [
    # kode, tgl_buka, profil_lokasi, jam_buka, jam_tutup
    ("CABANG-047", "2008-01-01", "Perkantoran", "07:00", "22:00"),
    ("CABANG-136", "2008-01-01", "Perkantoran", "00:00", "24:00"),
    ("CABANG-008", "2008-01-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-013", "2008-01-01", "Kawasan industri", "07:00", "22:00"),
    ("CABANG-168", "2008-07-01", "Kawasan industri", "07:00", "22:00"),
    ("CABANG-221", "2008-01-01", "Kawasan industri", "07:00", "22:00"),
    ("CABANG-003", "2008-01-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-087", "2012-02-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-026", "2010-09-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-075", "2011-03-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-264", "2008-01-01", "Kampus", "07:00", "22:00"),
    ("CABANG-065", "2008-01-01", "Perkantoran", "07:00", "22:00"),
    ("CABANG-082", "2008-04-01", "Kawasan industri", "00:00", "24:00"),
    ("CABANG-114", "2010-08-01", "Kampus", "07:00", "22:00"),
    ("CABANG-139", "2011-06-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-077", "2008-01-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-145", "2008-10-01", "Wisata", "00:00", "24:00"),
    ("CABANG-190", "2012-05-01", "Wisata", "07:00", "22:00"),
    ("CABANG-025", "2010-11-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-033", "2012-08-01", "Perkantoran", "07:00", "22:00"),
    ("CABANG-341", "2008-01-01", "Kota komoditas", "07:00", "22:00"),
    ("CABANG-017", "2008-01-01", "Kota komoditas", "07:00", "22:00"),
    ("CABANG-015", "2011-01-01", "Kota komoditas", "07:00", "22:00"),
    ("CABANG-127", "2011-04-01", "Kota komoditas", "07:00", "22:00"),
    ("CABANG-115", "2011-09-01", "Kota komoditas", "07:00", "22:00"),
    ("CABANG-039", "2008-01-01", "Perkantoran", "07:00", "22:00"),
    ("CABANG-041", "2012-01-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-058", "2010-10-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-144", "2011-11-01", "Perumahan", "07:00", "22:00"),
    ("CABANG-088", "2012-10-01", "Kota komoditas", "07:00", "22:00"),
]

WILAYAH_BY_KOTA = {
    "KOTA-046": "Jawa", "KOTA-049": "Jawa", "KOTA-048": "Jawa", "KOTA-038": "Jawa",
    "KOTA-036": "Jawa", "KOTA-039": "Jawa", "KOTA-041": "Jawa", "KOTA-053": "Jawa",
    "KOTA-051": "Jawa", "KOTA-065": "Jawa", "KOTA-064": "Jawa", "KOTA-060": "Jawa",
    "KOTA-058": "Jawa", "KOTA-066": "Bali", "KOTA-069": "NTT", "KOTA-070": "Kalimantan",
    "KOTA-075": "Kalimantan", "KOTA-073": "Kalimantan", "KOTA-077": "Kalimantan",
    "KOTA-074": "Kalimantan", "KOTA-080": "Sulawesi", "KOTA-087": "Sulawesi",
    "KOTA-085": "Sulawesi", "KOTA-084": "Sulawesi",
}

JABODETABEK = {"CABANG-047", "CABANG-136", "CABANG-008", "CABANG-013", "CABANG-168", "CABANG-003"}
KOTA_TUJUAN_MUDIK = {"CABANG-026", "CABANG-075", "CABANG-264", "CABANG-114", "CABANG-139", "CABANG-087"}
NON_MUSLIM_CABANG = {"CABANG-077", "CABANG-145", "CABANG-190", "CABANG-025", "CABANG-033", "CABANG-058"}

SENS_HIGH = {"Kawasan industri", "Kota komoditas"}
SENS_MED = {"Perkantoran", "Wisata"}


def _parse_rows(txt: str, table: str) -> list[tuple[str, ...]]:
    marker = f"INSERT INTO `{table}` VALUES "
    start = txt.find(marker)
    if start < 0:
        return []
    end = txt.find(";\n", start)
    line = txt[start + len(marker):end]
    return re.findall(r"\('([^']*)'(?:,'([^']*)')*(?:,(\d+))*(?:,'([^']*)')*\)", line) if False else None


def _get_table_text(txt: str, table: str) -> str:
    marker = f"INSERT INTO `{table}` VALUES "
    start = txt.find(marker)
    if start < 0:
        return ""
    end = txt.find(";\n", start)
    return txt[start + len(marker):end]


def _tup_str(line: str, n: int) -> list[tuple[str, ...]]:
    # generic: ('a','b','c'),(...) parsing
    rows = []
    for m in re.finditer(r"\((?:'([^']*)'|([^,)]*))(?:,(?:'([^']*)'|([^,)]*)))?(?:,(?:'([^']*)'|([^,)]*)))?\)", line):
        vals = [m.group(i) for i in (1, 3, 5)]
        for i in (2, 4, 6):
            if vals[(i - 1) // 2] is None and m.group(i) is not None:
                vals[(i - 1) // 2] = m.group(i)
        rows.append(tuple((v or "") for v in vals[:n]))
    return rows


def parse_dump(path: str = SQL_PATH) -> dict:
    txt = open(path, encoding="latin1").read()

    prop_s = _get_table_text(txt, "ms_propinsi")
    provinsi = [tuple(map(str.strip, r)) for r in re.findall(r"\('([^']+)','([^']+)'\)", prop_s)]

    kota_s = _get_table_text(txt, "ms_kota")
    kota = [(a, b, c) for a, b, c in re.findall(r"\('([^']+)','([^']+)','([^']+)'\)", kota_s)]

    cab_s = _get_table_text(txt, "ms_cabang")
    cabang_asli = [(a, b, c) for a, b, c in re.findall(r"\('([^']+)','([^']+)','([^']+)'\)", cab_s)]
    cabang_map = {r[0]: r for r in cabang_asli}

    karyawan_s = _get_table_text(txt, "ms_karyawan")
    karyawan_asli = [tuple(map(str.strip, r)) for r in re.findall(r"\('([^']+)','([^']+)','([^']+)','([^']+)','([^']+)'\)", karyawan_s)]

    harga = re.findall(r"\('(PROD-\d+)','(20\d\d-\d\d-\d\d) 00:00:00','(CABANG-\d+)',(\d+),(\d+),(\d+)\)", txt)
    base_prices: dict[str, int] = {}
    for prod, date, cab, h, m, b in harga:
        if date == "2008-01-01" and cab == "CABANG-047":
            base_prices[prod] = int(h)

    return {
        "provinsi": provinsi,
        "kota": kota,
        "cabang_map": cabang_map,
        "karyawan_asli": karyawan_asli,
        "base_prices": base_prices,
    }


def build_ms_cabang(dump: dict, cfg: dict) -> list[dict]:
    cabang_map = dump["cabang_map"]
    rows = []
    for kode, tgl_buka, profil, jb, jt in TARGET_CABANG:
        nama, kota = cabang_map[kode][1], cabang_map[kode][2]
        wilayah = WILAYAH_BY_KOTA.get(kota, "Jawa")
        if profil in SENS_HIGH:
            sens = "tinggi"
        elif profil in SENS_MED:
            sens = "sedang"
        else:
            sens = "rendah"
        rows.append({
            "kode_cabang": kode,
            "nama_cabang": nama,
            "kode_kota": kota,
            "tgl_buka": tgl_buka,
            "profil_lokasi": profil,
            "jam_buka": jb,
            "jam_tutup": jt,
            "wilayah": wilayah,
            "sensitivitas_krisis": sens,
            "mayoritas_muslim": 0 if kode in NON_MUSLIM_CABANG else 1,
            "jabodetabek": 1 if kode in JABODETABEK else 0,
            "kota_tujuan_mudik": 1 if kode in KOTA_TUJUAN_MUDIK else 0,
            "is_24jam": 1 if jb == "00:00" else 0,
        })
    return rows


def build_ms_karyawan(dump: dict, ms_cabang: list[dict], cfg: dict) -> list[dict]:
    # Mulai: 9 kasir aktif per cabang (pagi 5 / sore 4) + 3 malam untuk 24 jam.
    # tgl_masuk: 2-4 minggu sebelum tgl_buka. Turnover ~25%/tahun.
    rng = random.Random(cfg["seed"])
    # Load names
    names_path = os.path.join(os.path.dirname(__file__), "..", "data", "reference", "names.csv")
    names = []
    if os.path.exists(names_path):
        with open(names_path, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                names.append((row["nama_depan"], row["nama_belakang"], row["jenis_kelamin"]))
    if not names:
        names = [("Ayu", "Damai", "W"), ("Budi", "Setiawan", "P")]

    def rand_name():
        return rng.choice(names)

    rows: list[dict] = []
    uid = 1

    def new_kasir(kode_cab: str, tgl_masuk: _dt.date, shift: str) -> dict:
        # kode_karyawan: <kode cabang 3 digit>-<urut 3 digit>
        prefix = kode_cab.split("-")[1]
        num = f"{uid%1000:03d}"
        dep, bel, jk = rand_name()
        r = {
            "kode_cabang": kode_cab,
            "kode_karyawan": f"{prefix}-{num}",
            "nama_depan": dep[:20],
            "nama_belakang": bel[:20],
            "jenis_kelamin": jk,
            "tgl_masuk": tgl_masuk.isoformat(),
            "tgl_keluar": "",
            "shift": shift,
            "_uid": uid,
        }
        return r

    for cab in ms_cabang:
        kode = cab["kode_cabang"]
        tgl_buka = _dt.date.fromisoformat(cab["tgl_buka"])
        # kohort awal
        initial = []
        shifts = ["pagi"] * 5 + ["sore"] * 4
        if cab["is_24jam"]:
            shifts += ["malam"] * 3
        for shift in shifts:
            d = tgl_buka - _dt.timedelta(days=rng.randint(14, 28))
            rows_entry = new_kasir(kode, d, shift)
            uid += 1
            rows.append(rows_entry)
            initial.append(rows_entry["kode_karyawan"])
        # turnover events: generate keluar & pengganti secara bulanan hingga 2012-12-31
        active = {r["kode_karyawan"]: r for r in rows if r["kode_cabang"] == kode and not r["tgl_keluar"]}
        rid = 1000
        month = tgl_buka
        while month < _dt.date(2012, 12, 31):
            month = (month.replace(day=1) + _dt.timedelta(days=32)).replace(day=1)
            if month.year > 2012:
                break
            # ~25%/tahun = ~2.08%/bulan per kasir
            to_remove = []
            for kid, r in list(active.items()):
                if r["shift"] and rng.random() < 0.021:
                    to_remove.append(kid)
            for kid in to_remove:
                keluar = month.replace(day=rng.randint(1, 28))
                active[kid]["tgl_keluar"] = keluar.isoformat()
                del active[kid]
                # beku krisis: cabang sensitivitas tinggi tidak diganti 2009 - pertengahan 2010
                if cab["sensitivitas_krisis"] == "tinggi" and _dt.date(2009, 1, 1) <= keluar < _dt.date(2010, 7, 1):
                    continue
                masuk = keluar + _dt.timedelta(days=rng.randint(14, 42))
                # shift pengganti = shift kasir yang baru keluar (bukan shift yang paling kosong),
                # agar pool malam tidak pernah kosong di luar periode freeze krisis
                shift = None
                # ambil shift yang baru kosong: shift kasir yang keluar (stored sebelum del)
                # — lihat blok to_remove di atas: shift disimpan di sini sebelum penghapusan
                # cara aman: kasir itu masih ada di rows, ambil dari active copy sebelum del
                # dikarenakan active sudah del, ambil dari rows
                for rr in rows:
                    if rr["kode_karyawan"] == kid and rr["kode_cabang"] == kode:
                        shift = rr["shift"]
                        break
                if shift is None:
                    shift = "pagi"
                rid += 0
                uid_local = 1000 + len([x for x in rows if x["kode_cabang"] == kode])
                prefix = kode.split("-")[1]
                dep, bel, jk = rand_name()
                nr = {
                    "kode_cabang": kode,
                    "kode_karyawan": f"{prefix}-{uid_local%1000:03d}",
                    "nama_depan": dep[:20],
                    "nama_belakang": bel[:20],
                    "jenis_kelamin": jk,
                    "tgl_masuk": masuk.isoformat(),
                    "tgl_keluar": "",
                    "shift": shift,
                    "_uid": 0,
                }
                rows.append(nr)
                active[nr["kode_karyawan"]] = nr
    # buat kode_karyawan unik per cabang + bersihkan _uid
    seen = {}
    for r in rows:
        prefix = r["kode_karyawan"].split("-")[0]
        n = seen.get(prefix, 0) + 1
        r["kode_karyawan"] = f"{prefix}-{n:03d}"
        seen[prefix] = n
        r.pop("_uid", None)
    return rows


def build_ms_departemen(cfg: dict) -> list[dict]:
    rows = [(k, v) for k, v in cfg["departemen"].items()]
    rows.sort(key=lambda x: x[0])
    return [{"kode_departemen": k, "nama_departemen": v["nama"]} for k, v in rows]


def build_ms_kategori(cfg: dict) -> list[dict]:
    rows = []
    for ktg, v in cfg["kategori"].items():
        rows.append({"kode_kategori": ktg, "nama_kategori": v["nama"], "kode_departemen": v["departemen"]})
    rows.sort(key=lambda x: x["kode_kategori"])
    return rows


def build_ms_produk(dump: dict, ms_kategori: list[dict], cfg: dict, products_csv: str) -> list[dict]:
    base_prices = dump["base_prices"]
    rows = []
    if os.path.exists(products_csv):
        with open(products_csv, newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                prod = row["kode_produk"]
                base = base_prices.get(prod)
                if base is None:
                    try:
                        base = int(row["harga_dasar_2008"])
                    except Exception:
                        base = 0
                rows.append({
                    "kode_item": row["kode_item"],
                    "kode_produk": prod,
                    "kode_kategori": row["kode_kategori"],
                    "nama_produk": row["nama_produk"],
                    "unit": int(row["unit"]) if str(row["unit"]).isdigit() else 1,
                    "kode_satuan": row["kode_satuan"],
                    "harga_dasar_2008": base,
                    "flag_musiman": int(row["flag_musiman"]) if row["flag_musiman"] else 0,
                    "tgl_mulai_jual": row["tgl_mulai_jual"] or "2008-01-01",
                    "tgl_akhir_jual": row["tgl_akhir_jual"] or "",
                    "varian_grup": row["varian_grup"],
                    "sumber": row["sumber"],
                })
    else:
        # fallback: 41 produk asli
        for prod, harga in base_prices.items():
            rows.append({"kode_item": "", "kode_produk": prod, "kode_kategori": "KTG-001", "nama_produk": "", "unit": 1, "kode_satuan": "kg", "harga_dasar_2008": harga, "flag_musiman": 0, "tgl_mulai_jual": "2008-01-01", "tgl_akhir_jual": "", "varian_grup": "", "sumber": "asli"})
    rows.sort(key=lambda x: x["kode_produk"])
    return rows


def build_masters(cfg: dict, dump_path: str = SQL_PATH) -> dict:
    products_csv = os.path.join(os.path.dirname(__file__), "..", "data", "reference", "products.csv")
    dump = parse_dump(dump_path)
    ms_propinsi = [{"kode_propinsi": k, "nama_propinsi": v} for k, v in dump["provinsi"]]
    ms_kota = [{"kode_kota": k, "nama_kota": n, "kode_propinsi": p} for k, n, p in dump["kota"]]
    ms_departemen = build_ms_departemen(cfg)
    ms_kategori = build_ms_kategori(cfg)
    ms_cabang = build_ms_cabang(dump, cfg)
    ms_produk = build_ms_produk(dump, ms_kategori, cfg, products_csv)
    ms_karyawan = build_ms_karyawan(dump, ms_cabang, cfg)
    return OrderedDict([
        ("ms_propinsi", ms_propinsi),
        ("ms_kota", ms_kota),
        ("ms_cabang", ms_cabang),
        ("ms_departemen", ms_departemen),
        ("ms_kategori", ms_kategori),
        ("ms_produk", ms_produk),
        ("ms_karyawan", ms_karyawan),
    ])


def write_csv(masters: dict, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    for table, rows in masters.items():
        path = os.path.join(out_dir, f"{table}.csv")
        if not rows:
            continue
        fieldnames = list(rows[0].keys())
        with open(path, "w", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, fieldnames=fieldnames)
            w.writeheader()
            w.writerows(rows)
