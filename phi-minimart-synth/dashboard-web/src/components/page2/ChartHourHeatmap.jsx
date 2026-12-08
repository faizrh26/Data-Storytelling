import React, { useMemo } from 'react';
import jam from '../../data/jam_profil.json';
import EChartBox from '../EChartBox';
import { normalizeHourlyHeatmap } from '../../utils/chartTransforms';

const PROFILES = ['Kampus', 'Kawasan industri', 'Kota komoditas', 'Perkantoran', 'Perumahan', 'Wisata'];

export default function ChartHourHeatmap({ filter }) {
  const { cells } = useMemo(() => normalizeHourlyHeatmap(jam.hourly, filter), [filter]);
  const yCats = filter.profil !== 'all' ? [filter.profil] : PROFILES;
  const xCats = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');
  const byKey = {};
  for (const c of cells) byKey[`${c.profil}|${c.jam}`] = c;
  const data = [];
  let maxPct = 0;
  yCats.forEach((y, yi) => {
    xCats.forEach((x, xi) => {
      const c = byKey[`${y}|${xi}`];
      const pct = c ? c.pct : 0;
      if (pct > maxPct) maxPct = pct;
      data.push([xi, yi, pct, c ? c.raw : 0]);
    });
  });
  const option = useMemo(() => ({
    tooltip: {
      position: 'top',
      formatter: (p) => `${yCats[p.data[1]]} · ${xCats[p.data[0]]}<br/>${p.data[2]}% transaksi profil ini (${p.data[3].toLocaleString('id-ID')} struk)`,
    },
    grid: { left: 120, right: 16, top: 16, bottom: 60, containLabel: true },
    xAxis: { type: 'category', data: xCats, splitArea: { show: true }, axisLabel: { fontSize: 11, interval: 2 } },
    yAxis: { type: 'category', data: yCats, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
    visualMap: {
      min: 0,
      max: Math.ceil(maxPct || 10),
      calculable: false,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: { color: ['#F1F5F9', '#9FB3C8', '#1B6CA8'] },
      text: ['Ramai (%)', 'Sepi'],
    },
    series: [{
      type: 'heatmap',
      data,
      label: { show: false },
      emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,0.3)' } },
    }],
    textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
  }), [data, maxPct, yCats, xCats]);

  return (
    <section className="chart-card span-7">
      <div className="chart-head">
        <h2 className="chart-title">Jam ramai terbagi tiga gelombang per profil lokasi: <span className="kw-accent">12.00, 18.00, dan 20.00</span></h2>
      </div>
      <EChartBox option={option} height={380} ariaLabel="Heatmap persentase transaksi per jam 0-23 vs 6 profil lokasi, dinormalisasi per profil" />
    </section>
  );
}
