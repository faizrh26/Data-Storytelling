import React, { useMemo } from 'react';
import ev from '../../data/event_musiman.json';
import EChartBox from '../EChartBox';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export default function ChartSeasonality() {
  const s = ev.seasonality || {};
  const cats = Object.keys(s);
  const rawVals = [];
  cats.forEach((c, yi) => {
    s[c].forEach((v, xi) => rawVals.push([xi, yi, v]));
  });
  const max = Math.max(...rawVals.map((d) => d[2]), 100);
  const min = Math.min(...rawVals.map((d) => d[2]), 0);
  const threshold = min + 0.55 * (max - min);
  const data = rawVals.map(([xi, yi, v]) => ({
    value: [xi, yi, v],
    label: { color: v >= threshold ? '#FFFFFF' : '#1F2933' },
  }));

  const option = useMemo(
    () => ({
      tooltip: { position: 'top', formatter: (p) => `${cats[p.data[1]]} · ${MONTHS[p.data[0]]}<br/>indeks ${p.data[2]}` },
      grid: { left: 150, right: 16, top: 16, bottom: 56, containLabel: true },
      xAxis: { type: 'category', data: MONTHS, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
      yAxis: { type: 'category', data: cats, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
      visualMap: {
        min,
        max,
        calculable: false,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        inRange: { color: ['#F1F5F9', '#9FB3C8', '#1B6CA8'] },
        text: ['Tinggi', 'Rendah'],
      },
      series: [{ type: 'heatmap', data, label: { show: true, fontSize: 10, formatter: (p) => p.data[2] } }],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    }),
    [cats, data, min, max]
  );

  return (
    <section className="chart-card span-5">
      <div className="chart-head">
        <h2 className="chart-title">
          Penjualan <span className="kw-accent">Kurma</span> memuncak Juli hingga Agustus, sedangkan <span className="kw-negative">Alat Tulis</span> naik Juni hingga Juli
        </h2>
        <span className="scope-badge">Agregat nasional 2008-2012</span>
      </div>
      <EChartBox option={option} height={360} ariaLabel="Heatmap indeks musiman bulanan 5 kelompok kategori, 1 hue biru" />
    </section>
  );
}
