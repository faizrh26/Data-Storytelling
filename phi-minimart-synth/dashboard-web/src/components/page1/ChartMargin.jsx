import React, { useMemo } from 'react';
import dep from '../../data/departemen.json';
import EChartBox from '../EChartBox';

const GREY = '#8C959F';
const BLUE = '#1B6CA8';
const ORANGE = '#D95F02';

export default function ChartMargin({ filter }) {
  const option = useMemo(() => {
    const rows = dep.rows.filter(r =>
      (filter.tahun === 'all' || r.tahun === Number(filter.tahun)) &&
      (filter.wilayah === 'all' || r.wilayah === filter.wilayah) &&
      (filter.profil === 'all' || r.profil_lokasi === filter.profil)
    );
    const byDep = {};
    for (const r of rows) {
      if (!byDep[r.nama_departemen]) byDep[r.nama_departemen] = { omzet: 0, laba: 0, unit: 0 };
      byDep[r.nama_departemen].omzet += r.omzet;
      byDep[r.nama_departemen].laba += r.laba;
      byDep[r.nama_departemen].unit += r.unit;
    }
    const pts = Object.entries(byDep).map(([name, v]) => ({
      name,
      omzetM: +(v.omzet / 1e9).toFixed(2),
      margin: v.omzet ? +(v.laba / v.omzet * 100).toFixed(1) : 0,
      unit: v.unit,
    }));
    const maxOmzet = Math.max(...pts.map(p => p.omzetM), 1);
    const avgMargin = pts.length ? pts.reduce((s, p) => s + p.margin, 0) / pts.length : 0;

    const isHighlight = (p) =>
      p.name === 'Makanan Ringan' || p.name === 'Bahan Pokok';

    return {
      tooltip: {
        trigger: 'item',
        formatter: (p) => {
          const d = p.data;
          return `${d.name}<br/>Omzet Rp ${d.omzetM.toFixed(1)} M<br/>Margin ${d.margin}%<br/>Unit ${d.unit.toLocaleString('id-ID')}`;
        },
      },
      grid: { left: 56, right: 16, top: 24, bottom: 36 },
      xAxis: {
        type: 'value',
        name: 'Omzet (M)',
        nameLocation: 'middle',
        nameGap: 26,
        axisLabel: { formatter: '{value} M' },
        splitLine: { lineStyle: { color: '#E2E8F0' } },
      },
      yAxis: {
        type: 'value',
        name: 'Margin %',
        axisLabel: { formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#E2E8F0' } },
        scale: true,
      },
      visualMap: {
        show: false,
        dimension: 1,
        min: Math.min(...pts.map(p => p.margin)) - 1,
        max: Math.max(...pts.map(p => p.margin)) + 1,
        inRange: { color: [GREY, BLUE] },
      },
      series: [{
        type: 'scatter',
        symbolSize: (val) => 10 + (val[0] / maxOmzet) * 22,
        emphasis: { scale: 1.4 },
        data: pts.map((p) => ({
          ...p,
          value: [p.omzetM, p.margin],
          itemStyle: {
            color: p.name === 'Makanan Ringan' ? BLUE : p.name === 'Bahan Pokok' ? ORANGE : GREY,
            opacity: isHighlight(p) ? 1 : 0.55,
            borderColor: isHighlight(p) ? '#ffffff' : 'none',
            borderWidth: isHighlight(p) ? 2 : 0,
          },
        })),
        markLine: {
          symbol: 'none',
          data: [{ yAxis: +avgMargin.toFixed(1), label: { formatter: `avg ${avgMargin.toFixed(1)}%`, position: 'insideEndTop' } }],
          lineStyle: { color: ORANGE, type: 'dashed', width: 1 },
        },
        label: {
          show: true,
          formatter: (p) => isHighlight(p.data) ? p.data.name : '',
          position: 'top',
          fontSize: 11,
        },
      }],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [filter]);

  return (
    <section className="chart-card span-6">
      <h2 className="chart-title">
        Paradoks omzet–margin: <span className="kw-accent">Makanan Ringan</span> besar tapi margin rendah,
        <span className="kw-negative"> Bahan Pokok</span> volume tinggi dengan margin rendah
      </h2>
      <EChartBox option={option} ariaLabel="Scatter omzet vs margin persen per departemen" />
    </section>
  );
}
