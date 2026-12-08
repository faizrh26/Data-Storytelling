import React, { useMemo } from 'react';
import jam from '../../data/jam_profil.json';
import EChartBox from '../EChartBox';

const PROFILES = ['Kampus', 'Kawasan industri', 'Kota komoditas', 'Perkantoran', 'Perumahan', 'Wisata'];

export default function ChartHourHeatmap({ filter }) {
  const option = useMemo(() => {
    const rows = jam.hourly.filter(r =>
      (filter.tahun === 'all' || r.tahun === Number(filter.tahun)) &&
      (filter.wilayah === 'all' || r.wilayah === filter.wilayah) &&
      (filter.profil === 'all' || r.profil_lokasi === filter.profil)
    );
    const yCats = filter.profil !== 'all' ? [filter.profil] : PROFILES;
    const xCats = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');
    const byKey = {};
    for (const r of rows) {
      const y = r.profil_lokasi;
      const x = r.jam;
      const key = `${y}|${x}`;
      byKey[key] = (byKey[key] || 0) + r.struk_cnt;
    }
    const data = [];
    let max = 0;
    yCats.forEach((y, yi) => {
      xCats.forEach((x, xi) => {
        const v = byKey[`${y}|${xi}`] || 0;
        if (v > max) max = v;
        data.push([xi, yi, v]);
      });
    });

    return {
      tooltip: {
        position: 'top',
        formatter: (p) => `${yCats[p.data[1]]} · ${xCats[p.data[0]]}<br/>${p.data[2].toLocaleString('id-ID')} struk`,
      },
      grid: { left: 110, right: 16, top: 20, bottom: 36, containLabel: true },
      xAxis: { type: 'category', data: xCats, splitArea: { show: true }, axisLabel: { fontSize: 9, interval: 2 } },
      yAxis: { type: 'category', data: yCats, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
      visualMap: {
        min: 0,
        max,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        inRange: { color: ['#F1F1F1', '#8C959F', '#1B6CA8'] },
        text: ['ramai', 'sepi'],
      },
      series: [{
        type: 'heatmap',
        data,
        label: { show: false },
        emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(0,0,0,0.3)' } },
      }],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [filter]);

  return (
    <section className="chart-card span-7">
      <h2 className="chart-title">Puncak belanja berbeda per profil lokasi — tiga gelombang <span className="kw-accent">12 · 18 · 20</span></h2>
      <EChartBox option={option} height={380} ariaLabel="Heatmap transaksi per jam 0-23 vs 6 profil lokasi" />
    </section>
  );
}
