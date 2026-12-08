"""generate_phi_minimart.py — entry point.
Pakai: python generate_phi_minimart.py --config config.yaml --skala kecil|sedang|besar
"""
from __future__ import annotations

import argparse
import os
import sys

import yaml

# pastikan bisa import synth.*
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from synth import transactions  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default="config.yaml")
    ap.add_argument("--skala", choices=["kecil", "sedang", "besar"], default="kecil")
    ap.add_argument("--out", default=None, help="root output/<skala> (default output/<skala>)")
    args = ap.parse_args()

    cfg = yaml.safe_load(open(args.config, encoding="utf-8"))
    out_base = args.out or os.path.join(os.path.dirname(os.path.abspath(__file__)), "output", args.skala)
    os.makedirs(out_base, exist_ok=True)

    stats = transactions.run_generation(cfg, args.skala, out_base)
    print(f"Done skala={stats['skala']}: {stats}")
    print(f"Durasi: {stats['durasi_detik']} detik")


if __name__ == "__main__":
    main()
