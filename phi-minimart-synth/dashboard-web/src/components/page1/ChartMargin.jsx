import React, { useMemo } from 'react';
import dep from '../../data/departemen.json';
import EChartBox from '../EChartBox';
import { aggregateDepartmentMargin } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const LABELLED = ['Makanan Ringan', 'Bahan Pokok & Masak', 'Makanan Segar'];

export default function ChartMargin({ filter }) {
  const pts = useMemo(() => aggregateDepartmentMargin(dep.rows, filter), [filter]);
  const maxOmzet = Math.max(...pts.map((p) => p.omzetM), 1);
  const avgMargin = pts.length ? pts.reduce((s, p) => s + p.margin, 0) / pts.length : 0;
  const mr = pts.find((p) => p.name === 'Makanan Ringan');
  const bp = pts.find((p) => p.name === 'Bahan Pokok & Masak');

  const option = useMemo(() => ({
    tooltip: {
      ...bentoTooltip,
      trigger: 'item',
      formatter: (p) => `${p.data.name}<br/>Omzet Rp ${p.data.omzetM.toFixed(1)} M<br/>Margin ${p.data.margin}%<br/>Unit ${p.data.unit.toLocaleString('id-ID')}`,
    },
    grid: { left: 56, right: 16, top: 28, bottom: 36 },
    xAxis: {
      type: 'value', name: 'Omzet (M)', nameLocation: 'middle', nameGap: 26,
      axisLabel: { formatter: '{value} M', color: '#6B7280', fontSize: 11 }, splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
    },
    yAxis: {
      type: 'value', name: 'Margin %', scale: true,
      axisLabel: { formatter: '{value}%', color: '#6B7280', fontSize: 11 }, splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
    },
    series: [{
      type: 'scatter',
      symbolSize: (val) => 10 + (val[0] / maxOmzet) * 22,
      emphasis: { scale: 1.4 },
      data: pts.map((p) => ({
        ...p,
        value: [p.omzetM, p.margin],
        itemStyle: {
          color: p.name === 'Makanan Ringan' ? '#2563EB' : p.name === 'Bahan Pokok & Masak' ? '#F59E0B' : p.name === 'Makanan Segar' ? '#10B981' : '#D1D5DB',
          opacity: LABELLED.includes(p.name) ? 1 : 0.65,
          borderColor: LABELLED.includes(p.name) ? '#ffffff' : 'none',
          borderWidth: LABELLED.includes(p.name) ? 2 : 0,
        },
      })),
      markLine: {
        symbol: 'none',
        data: [{ yAxis: +avgMargin.toFixed(1), label: { formatter: `avg ${avgMargin.toFixed(1)}%`, position: 'insideEndTop' } }],
        lineStyle: { color: '#6B7280', type: 'dashed', width: 1 },
      },
      label: {
        show: true,
        formatter: (p) => (LABELLED.includes(p.data.name) ? p.data.name : ''),
        position: 'top',
        fontSize: 11,
      },
      labelLayout: { hideOverlap: true },
    }],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
    graphic: [{
      type: 'text',
      right: 8,
      bottom: 8,
      style: { text: 'Ukuran titik = besar omzet', fill: '#9CA3AF', font: '600 10px Plus Jakarta Sans, sans-serif', textAlign: 'right' },
    }],
  }), [pts, maxOmzet, avgMargin]);

  return (
    <section className="chart-card span-6 lg:col-span-6">
      <div className="chart-head">
        <h2 className="chart-title">Margin vs Volume</h2>
        <p className="text-xs text-gray-500 mt-1">Makanan segar jadi pendorong utama omzet (Rp 120 M) dengan margin di atas rata-rata</p>
      </div>
      <EChartBox option={option} height={235} ariaLabel="Scatter omzet vs margin persen per departemen, Makanan Ringan biru dan Bahan Pokok dan Masak oranye" />
    </section>
  );
}
