import React, { useMemo } from 'react';
import cat from '../../data/kategori_growth.json';
import EChartBox from '../EChartBox';
import { selectCategoryGrowth } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

export default function ChartCategory() {
  const sorted = useMemo(() => selectCategoryGrowth(cat.rows), []);
  const option = useMemo(() => {
    const data = sorted.map((r) => ({
      value: r.rasio_unit,
      itemStyle: { color: r.band === 'top' ? '#2563EB' : r.band === 'bottom' ? '#F59E0B' : '#D1D5DB' },
      _kat: r.nama_kategori,
      _all: r.rasio_all,
      _unit08: r.unit_08,
      _unit12: r.unit_12,
    }));
    return {
      tooltip: {
        ...bentoTooltip,
        trigger: 'item',
        formatter: (p) => {
          const d = p.data;
          const txt = `${d._kat}<br/>rasio unit same-store ${d.value}x`;
          const allTxt = d._all != null ? `<br/>semua cabang ${d._all}x` : '';
          return txt + allTxt + `<br/>unit 2008 ${d._unit08.toLocaleString('id-ID')} sampai 2012 ${d._unit12.toLocaleString('id-ID')}`;
        },
      },
      grid: { left: 170, right: 16, top: 24, bottom: 28, containLabel: true },
      xAxis: { type: 'value', axisLabel: { formatter: '{value}x', color: '#6B7280', fontSize: 11 }, splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } } },
      yAxis: { type: 'category', data: sorted.map((r) => r.nama_kategori), inverse: true, axisLabel: { fontSize: 11, color: '#111827' } },
      series: [{
        type: 'bar', barWidth: 14, data,
        label: { show: true, position: 'right', formatter: '{c}x', fontSize: 11 },
        markLine: {
          silent: true, symbol: 'none',
          data: [{ xAxis: 1, label: { formatter: 'tidak berubah', position: 'insideStartTop', fontSize: 10 } }],
          lineStyle: { color: '#6B7280', type: 'dashed', width: 1 },
        },
      }],
      textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
    };
  }, [sorted]);

  return (
    <section className="chart-card span-6 lg:col-span-6">
      <div className="chart-head">
        <h2 className="chart-title">
          <span className="kw-accent">Minuman Ringan</span> memimpin pertumbuhan same-store (2,32x), sedangkan <span className="kw-negative">Mi &amp; Makanan Instan</span> paling lambat (1,18x)
        </h2>
        <span className="scope-badge">Nasional 2008-2012 · same-store</span>
      </div>
      <EChartBox option={option} height={235} ariaLabel="Bar horizontal Top 5 dan Bottom 5 kategori same-store rasio 2012 vs 2008, terbesar di atas" />
    </section>
  );
}
