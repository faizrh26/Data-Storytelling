import React, { useMemo } from 'react';
import kpiData from '../../data/kpi_quarterly.json';
import { sum, fmtM, fmtJuta } from '../../utils/kpi';
import { computeYoyLabel } from '../../utils/chartTransforms';

export default function Page1Overview({ filter }) {
  const rows = kpiData.rows;
  const f = {
    ...(filter.tahun !== 'all' ? { tahun: Number(filter.tahun) } : {}),
    ...(filter.wilayah !== 'all' ? { wilayah: filter.wilayah } : {}),
    ...(filter.profil !== 'all' ? { profil_lokasi: filter.profil } : {}),
  };
  const omzet = sum(rows, 'omzet', f);
  const laba = sum(rows, 'laba', f);
  const struk = sum(rows, 'struk_cnt', f);
  const item = sum(rows, 'item', f);
  const margin = omzet ? (laba / omzet * 100).toFixed(1) : '-';
  const avgTicket = struk ? omzet / struk : 0;

  const omzetLama = sum(rows, 'omzet', { ...f, is_old12: true });
  const shareBaru = omzet ? ((omzet - omzetLama) / omzet * 100).toFixed(1) : '-';
  const shareLama = omzet ? ((omzetLama / omzet) * 100).toFixed(1) : '-';

  const share2012 = useMemo(() => {
    let o = 0;
    let n = 0;
    for (const r of rows) {
      if (r.tahun !== 2012) continue;
      if (f.wilayah && r.wilayah !== f.wilayah) continue;
      if (f.profil_lokasi && r.profil_lokasi !== f.profil_lokasi) continue;
      o += r.omzet;
      if (!r.is_old12) n += r.omzet;
    }
    return o ? (n / o * 100).toFixed(1) : '-';
  }, [filter]);

  const yoy = useMemo(() => computeYoyLabel(rows, filter), [filter]);

  return (
    <>
      <section className="kpi-strip" aria-label="KPI utama">
        <div className="kpi-card">
          <div className="kpi-label">Omzet Total</div>
          <div className="kpi-value">{fmtM(omzet)}</div>
          <div className="kpi-sub">{yoy} {yoy && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold ml-1 tabular-nums">{yoy}</span>}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Laba Kotor &amp; Margin</div>
          <div className="kpi-value">{fmtM(laba)}</div>
          <div className="kpi-sub">Margin {margin}% <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-semibold ml-1 tabular-nums">Margin {margin}%</span></div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Jumlah Struk</div>
          <div className="kpi-value">{fmtJuta(struk)}</div>
          <div className="kpi-sub">Rata-rata {avgTicket ? `Rp ${Math.round(avgTicket).toLocaleString('id-ID')}` : '-'}/struk · {(struk ? (item / struk).toFixed(2) : '-')} item/struk</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Cabang Lama vs Baru</div>
          <div className="kpi-value">{shareBaru}%</div>
          <div className="kpi-sub">
            <span className="tabular-nums">12 Lama: {shareLama}% · 18 Baru: {shareBaru}%</span>
            <span className="block mt-2 h-1.5 rounded-full bg-gray-200 overflow-hidden">
              <span className="block h-full bg-violet" style={{ width: `${shareLama}%` }} />
            </span>
            <span className="block mt-1 h-1.5 rounded-full bg-gray-200 overflow-hidden">
              <span className="block h-full bg-primary" style={{ width: `${shareBaru}%` }} />
            </span>
            <span className="block mt-1 text-[11px] text-muted tabular-nums">{filter.tahun === 'all' ? `Kumulatif 2008-2012 (${share2012}% baru pada 2012)` : '18 cabang baru vs 12 toko lama'}</span>
          </div>
        </div>
      </section>
    </>
  );
}
