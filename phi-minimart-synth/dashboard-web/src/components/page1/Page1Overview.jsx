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
  const lamaPct = omzet ? +((omzetLama / omzet) * 100).toFixed(1) : 0;
  const baruPct = omzet ? +(100 - lamaPct).toFixed(1) : 0;
  const shareBaru = baruPct.toFixed(1).replace('.', ',');
  const shareLama = lamaPct.toFixed(1).replace('.', ',');

  const yoy = useMemo(() => computeYoyLabel(rows, filter), [filter]);

  return (
    <>
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3" aria-label="KPI utama">
        <div className="chart-card lg:col-span-3 py-3.5 px-5 flex flex-col justify-between">
          <div className="kpi-label">Omzet Total</div>
          <div className="kpi-value text-5xl font-extrabold tracking-tight leading-none text-gray-900">{fmtM(omzet)}</div>
          <div className="mt-2">
            {yoy && <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold tabular-nums">{yoy}</span>}
          </div>
        </div>
        <div className="chart-card lg:col-span-3 py-3.5 px-5 flex flex-col justify-between">
          <div className="kpi-label">Laba Kotor &amp; Margin</div>
          <div className="kpi-value text-5xl font-extrabold tracking-tight leading-none text-gray-900">{fmtM(laba)}</div>
          <div className="mt-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-semibold tabular-nums">Margin {margin}%</span>
          </div>
        </div>
        <div className="chart-card lg:col-span-3 py-3.5 px-5 flex flex-col justify-between">
          <div className="kpi-label">Total Transaksi</div>
          <div className="kpi-value text-5xl font-extrabold tracking-tight leading-none text-gray-900">{fmtJuta(struk)}</div>
          <div className="kpi-sub">Rata-rata {avgTicket ? `Rp ${Math.round(avgTicket).toLocaleString('id-ID')}` : '-'}/transaksi · {(struk ? (item / struk).toFixed(2).replace('.', ',') : '-')} item/transaksi</div>
        </div>
        <div className="chart-card lg:col-span-3 py-3.5 px-5 flex flex-col justify-between">
          <div className="kpi-label">Cabang Lama vs Baru</div>
          <div className="kpi-value text-5xl font-extrabold tracking-tight leading-none text-gray-900">{shareBaru}%</div>
          <div className="mt-2">
            <span className="tabular-nums text-xs text-gray-600">12 Lama: {shareLama}% · 18 Baru: {shareBaru}%</span>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden flex mt-2">
              <span style={{ width: `${lamaPct}%`, backgroundColor: '#7C3AED' }} />
              <span style={{ width: `${baruPct}%`, backgroundColor: '#2563EB' }} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
