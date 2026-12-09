import React, { useMemo } from 'react';
import wp from '../../data/wilayah_profil.json';
import EChartBox from '../EChartBox';
import { aggregateProfilShare } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const COLORS = ['#2563EB', '#7C3AED', '#10B981', '#F59E0B', '#06B6D4', '#EF4444'];

export default function ChartProfilShare({ filter }) {
  const shares = useMemo(() => aggregateProfilShare(wp.rows, filter), [filter]);
  const totalM = shares.reduce((s, p) => s + p.omzetM, 0).toFixed(2);

  const option = useMemo(() => ({
    tooltip: {
      ...bentoTooltip,
      trigger: 'item',
      formatter: (p) => {
        const d = shares.find(s => s.profil === p.name);
        if (!d) return p.name;
        return `${d.profil}<br/>Rp ${d.omzetM.toFixed(2)} M · ${d.share}%`;
      },
    },
    series: [{
      type: 'pie',
      radius: ['58%', '82%'],
      center: ['50%', '52%'],
      padAngle: 3,
      itemStyle: { borderRadius: 6, borderColor: '#FFFFFF', borderWidth: 2 },
      label: { show: false },
      emphasis: { scale: true, scaleSize: 3 },
      data: shares.map((s, i) => ({
        name: s.profil,
        value: s.omzetM,
        itemStyle: { color: COLORS[i % COLORS.length] },
      })),
    }],
    graphic: [{
      type: 'text',
      left: 'center',
      top: '44%',
      style: { text: `Rp ${totalM} M`, textAlign: 'center', fill: '#111827', font: '700 15px Plus Jakarta Sans, sans-serif' },
    }, {
      type: 'text',
      left: 'center',
      top: '56%',
      style: { text: 'TOTAL', textAlign: 'center', fill: '#6B7280', font: '600 10px Plus Jakarta Sans, sans-serif' },
    }],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
  }), [shares, totalM]);

  return (
    <section className="chart-card span-5 lg:col-span-5">
      <div className="chart-head">
        <h2 className="chart-title">Kontribusi Profil Lokasi</h2>
        <p className="text-xs text-gray-500 mt-1">Perumahan dan industri menyumbang hampir separuh omzet</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="w-1/2 shrink-0">
          <EChartBox option={option} height={200} ariaLabel="Donut kontribusi omzet per profil lokasi" />
        </div>
        <ul className="w-1/2 space-y-1.5">
          {shares.map((s, i) => (
            <li key={s.profil} className="flex items-center gap-2 text-xs tabular-nums">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
              <span className="text-ink font-medium truncate">{s.profil}</span>
              <span className="ml-auto text-gray-500">{s.share}%</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
