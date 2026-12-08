import React, { useMemo } from 'react';
import kpiData from '../../data/kpi_quarterly.json';
import EChartBox from '../EChartBox';

export default function ChartExpansion({ filter }) {
  const option = useMemo(() => {
    const rows = kpiData.rows.filter(r =>
      (filter.tahun === 'all' || r.tahun === Number(filter.tahun)) &&
      (filter.wilayah === 'all' || r.wilayah === filter.wilayah) &&
      (filter.profil === 'all' || r.profil_lokasi === filter.profil)
    );
    const quarterLabels = [...new Set(rows.map(r => r.kuartal_label))].sort();
    const byQ = (old) => quarterLabels.map(q => {
      let s = 0;
      for (const r of rows) if (r.kuartal_label === q && r.is_old12 === old) s += r.omzet;
      return +(s / 1e9).toFixed(3);
    });
    const lama = byQ(true);
    const baru = byQ(false);
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
      legend: { show: false },
      grid: { left: 56, right: 16, top: 52, bottom: 28 },
      xAxis: { type: 'category', data: quarterLabels, axisLabel: { rotate: 45, fontSize: 11 } },
      yAxis: { type: 'value', axisLabel: { formatter: v => `${v} M` }, splitLine: { lineStyle: { color: '#E2E8F0' } } },
      series: [
        { name: '12 cabang lama', type: 'line', smooth: true, data: lama, symbol: 'circle', symbolSize: 4,
          itemStyle: { color: '#8C959F' }, lineStyle: { color: '#8C959F', width: 2 }, markArea: { silent: true, itemStyle: { color: 'rgba(140,149,159,0.12)' }, data: [[{ xAxis: '2008-Q4' }, { xAxis: '2010-Q2' }]] } },
        { name: '18 cabang baru', type: 'line', smooth: true, data: baru, symbol: 'circle', symbolSize: 4,
          itemStyle: { color: '#1B6CA8' }, lineStyle: { color: '#1B6CA8', width: 3 } },
      ],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [filter]);
  return (
    <section className="chart-card span-7">
      <h2 className="chart-title">Ekspansi <span className="kw-accent">18 cabang baru</span> menyumbang porsi terbesar omzet 2012, melampaui 12 toko lama</h2>
      <EChartBox option={option} ariaLabel="Grafik garis omzet kuartalan 2008-2012: 12 cabang lama (abu-abu) vs 18 cabang baru (biru)" />
    </section>
  );
}
