import React, { useMemo } from 'react';
import wp from '../../data/wilayah_profil.json';
import { aggregateTopBranches } from '../../utils/chartTransforms';

export default function ChartTopBranches({ filter }) {
  const rows = useMemo(() => aggregateTopBranches(wp.rows, filter, 8), [filter]);
  return (
    <section className="chart-card span-7 lg:col-span-7">
      <div className="chart-head">
        <h2 className="chart-title">Top 8 Cabang Terlaris</h2>
        <p className="text-xs text-gray-500 mt-1">Kombinasi wilayah dan lokasi dengan omzet kumulatif terbesar</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
        {rows.map((r, i) => (
          <div key={`${r.wilayah}-${r.profil}`} className="flex items-center justify-between py-1.5 border-b border-gray-100 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 rounded-full bg-gray-100 text-ink text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0">{i + 1}</span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink truncate tabular-nums">{r.wilayah} - {r.profil}</p>
                <p className="text-[11px] text-gray-500 tabular-nums">{r.cabang} cabang · Rp {r.avgTicket.toLocaleString('id-ID')}/struk</p>
              </div>
            </div>
            <span className="text-xs font-bold text-gray-900 tabular-nums whitespace-nowrap ml-3">Rp {r.omzetM.toFixed(2)} M</span>
          </div>
        ))}
      </div>
    </section>
  );
}
