import React, { useMemo } from 'react';
import ev from '../../data/event_musiman.json';
import EChartBox from '../EChartBox';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export default function ChartSeasonality() {
  const option = useMemo(() => {
    const s = ev.seasonality || {};
    const cats = Object.keys(s);
    const data = [];
    cats.forEach((c, yi) => {
      s[c].forEach((v, xi) => {
        data.push([xi, yi, v]);
      });
    });
    const max = Math.max(...data.map((d) => d[2]), 100);
    const min = Math.min(...data.map((d) => d[2]), 0);
    return {
      tooltip: {
        position: 'top',
        formatter: (p) => `${cats[p.data[1]]} · ${MONTHS[p.data[0]]}<br/>indeks ${p.data[2]}`,
      },
      grid: { left: 150, right: 16, top: 20, bottom: 40, containLabel: true },
      xAxis: { type: 'category', data: MONTHS, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
      yAxis: { type: 'category', data: cats, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
      visualMap: {
        min,
        max,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        inRange: { color: ['#F1F5F9', '#8C959F', '#1B6CA8'] },
        text: ['rendah', 'tinggi'],
      },
      series: [{
        type: 'heatmap',
        data,
        label: {
          show: true,
          fontSize: 10,
          formatter: (p) => p.data[2],
        },
      }],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, []);

  return (
    <section className="chart-card span-5">
      <h2 className="chart-title">Musiman kuat: <span className="kw-accent">Kurma/Sirup</span> meledak Jul–Agu, <span className="kw-negative">Alat Tulis</span> Jun–Jul</h2>
      <EChartBox option={option} height={360} ariaLabel="Heatmap indeks musiman bulanan 5 kelompok kategori" />
    </section>
  );
}
