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
  const margin = omzet ? (laba / omzet * 100).toFixed(1).replace('.', ',') : '-';
  const avgTicket = struk ? omzet / struk : 0;

  const omzetLama = sum(rows, 'omzet', { ...f, is_old12: true });
  const shareBaru = omzet ? ((omzet - omzetLama) / omzet * 100).toFixed(1).replace('.', ',') : '-';
  const shareLama = omzet ? ((omzetLama / omzet) * 100).toFixed(1).replace('.', ',') : '-';

  const yoy = useMemo(() => computeYoyLabel(rows, filter), [filter]);

  return (
    <>
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3" aria-label="KPI utama">
        <div className="chart-card lg:col-span-3 min-h-[195px]">
          <div className="kpi-label">Omzet Total</div>
          <div className="kpi-value text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">{fmtM(omzet)}</div>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <span className="text-xs tabular-nums text-gray-600">{yoy}</span>
            {yoy && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold tabular-nums">{yoy}</span>}
          </div>
        </div>
        <div className="chart-card lg:col-span-3 min-h-[195px]">
          <div className="kpi-label">Laba Kotor &amp; Margin</div>
          <div className="kpi-value text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">{fmtM(laba)}</div>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <span className="text-xs tabular-nums text-gray-600">Margin {margin}%</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-semibold tabular-nums">Margin {margin}%</span>
          </div>
        </div>
        <div className="chart-card lg:col-span-3 min-h-[195px]">
          <div className="kpi-label">Jumlah Struk</div>
          <div className="kpi-value text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">{fmtJuta(struk)}</div>
          <div className="kpi-sub">Rata-rata {avgTicket ? `Rp ${Math.round(avgTicket).toLocaleString('id-ID')}` : '-'}/struk · {(struk ? (item / struk).toFixed(2).replace('.', ',') : '-')} item/struk</div>
        </div>
        <div className="chart-card lg:col-span-3 min-h-[195px]">
          <div className="kpi-label">Cabang Lama vs Baru</div>
          <div className="kpi-value text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">{shareBaru}%</div>
          <div className="kpi-sub">
            <span className="tabular-nums">12 Lama: {shareLama}% · 18 Baru: {shareBaru}%</span>
            <span className="block mt-2 h-1.5 rounded-full bg-gray-200 overflow-hidden">
              <span className="block h-full bg-violet" style={{ width: `${shareLama}%` }} />
            </span>
            <span className="block mt-1 h-1.5 rounded-full bg-gray-200 overflow-hidden">
              <span className="block h-full bg-primary" style={{ width: `${shareBaru}%` }} />
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
