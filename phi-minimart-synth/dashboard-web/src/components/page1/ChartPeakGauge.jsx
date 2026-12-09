import React, { useMemo } from 'react';
import jam from '../../data/jam_profil.json';
import EChartBox from '../EChartBox';
import { computeProfilePeaks } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const PROFILES = ['Kampus', 'Kawasan industri', 'Kota komoditas', 'Perkantoran', 'Perumahan', 'Wisata'];

export default function ChartPeakGauge({ filter }) {
  const peaks = useMemo(() => computeProfilePeaks(jam.hourly, filter, PROFILES), [filter]);
  const avgPeakPct = peaks.length ? +(peaks.reduce((s, p) => s + p.peakPct, 0) / peaks.length).toFixed(1) : 0;
  const topProfile = peaks.length ? [...peaks].sort((a, b) => b.peakPct - a.peakPct)[0] : null;
  const label = topProfile ? `${String(topProfile.peakJam).padStart(2, '0')}.00 - ${topProfile.profil}` : '16.00-20.00';

  const option = useMemo(() => ({
    series: [{
      type: 'gauge',
      startAngle: 180,
      endAngle: 0,
      min: 0,
      max: 100,
      itemStyle: { borderRadius: 10 },
      progress: {
        show: true,
        width: 16,
        roundCap: true,
        itemStyle: { color: '#2563EB' },
      },
      axisLine: {
        roundCap: true,
        lineStyle: { width: 16, color: [[1, '#DBEAFE']] },
      },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      pointer: { show: false },
      anchor: { show: false },
      title: { show: false },
      detail: {
        valueAnimation: true,
        offsetCenter: [0, '55%'],
        fontSize: 22,
        fontWeight: 700,
        color: '#111827',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        formatter: () => `${avgPeakPct}%`,
      },
      tooltip: { ...bentoTooltip, trigger: 'item' },
      data: [{ value: avgPeakPct, name: label }],
    }],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
  }), [avgPeakPct, label]);

  return (
    <section className="chart-card span-5 lg:col-span-4">
      <div className="chart-head">
        <h2 className="chart-title">Puncak Jam Belanja</h2>
      </div>
      <EChartBox option={option} height={160} ariaLabel="Gauge setengah lingkaran persen struk pada jam puncak" />
      <p className="text-center text-sm font-bold text-ink tabular-nums">{label}</p>
      <p className="text-center text-xs text-muted tabular-nums">{avgPeakPct}% rata-rata jam puncak per profil</p>
    </section>
  );
}
