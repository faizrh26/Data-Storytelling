import React, { useMemo } from 'react';
import wp from '../../data/wilayah_profil.json';
import { aggregateTopBranches } from '../../utils/chartTransforms';

export default function ChartTopBranches({ filter }) {
  const rows = useMemo(() => aggregateTopBranches(wp.rows, filter, 8), [filter]);
  return (
    <section className="chart-card span-7 lg:col-span-7">
      <div className="chart-head">
        <h2 className="chart-title">Top 8 Segmen Cabang</h2>
        <p className="text-xs text-gray-500 mt-1">Kombinasi wilayah dan lokasi dengan omzet terbesar</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '10px 24px' }}>
        {rows.map((r, i) => (
          <div
            key={`${r.wilayah}-${r.profil}`}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #F3F4F6' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <span className="w-5 h-5 rounded-full bg-gray-100 text-ink text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0">{i + 1}</span>
              <div className="min-w-0">
                <p className="text-xs font-bold text-ink truncate tabular-nums">{r.wilayah} - {r.profil}</p>
                <p className="text-[11px] text-gray-500 tabular-nums">{r.cabang} cabang · Rp {r.avgTicket.toLocaleString('id-ID')}/transaksi</p>
              </div>
            </div>
            <span className="text-xs font-bold text-gray-900 tabular-nums whitespace-nowrap">Rp {r.omzetM.toFixed(2)} M</span>
          </div>
        ))}
      </div>
    </section>
  );
}
