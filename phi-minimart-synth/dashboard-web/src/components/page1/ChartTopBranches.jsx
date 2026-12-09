import React, { useMemo } from 'react';
import wp from '../../data/wilayah_profil.json';
import { aggregateTopBranches } from '../../utils/chartTransforms';

export default function ChartTopBranches({ filter }) {
  const rows = useMemo(() => aggregateTopBranches(wp.rows, filter, 8), [filter]);
  return (
    <section className="chart-card span-7 lg:col-span-7">
      <div className="chart-head">
        <h2 className="chart-title">Top 8 Cabang Terlaris</h2>
        <span className="scope-badge">Terurut omzet</span>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5">
        {rows.map((r, i) => (
          <li key={`${r.wilayah}-${r.profil}`} className="flex items-center gap-2.5 py-2 border-b border-gray-100">
            <span className="w-5 h-5 rounded-full bg-gray-100 text-ink text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-ink truncate tabular-nums">{r.wilayah} - {r.profil}</p>
              <p className="text-[11px] text-muted tabular-nums">{r.cabang} cabang · Rp {r.avgTicket.toLocaleString('id-ID')}/struk</p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 whitespace-nowrap">{r.profil === 'Kota komoditas' ? 'Komoditas' : r.profil}</span>
            <span className="text-xs font-bold text-ink tabular-nums whitespace-nowrap">Rp {r.omzetM.toFixed(2)} M</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
