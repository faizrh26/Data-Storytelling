import React, { useMemo } from 'react';
import cat from '../../data/kategori_growth.json';
import EChartBox from '../EChartBox';

const BLUE = '#1B6CA8';
const ORANGE = '#D95F02';

export default function ChartCategory({ filter }) {
  const option = useMemo(() => {
    // kategori_growth sudah per mode (all/old12); mode same-store dipakai untuk highlight
    const rows = cat.rows;
    const old = rows.filter(r => r.mode === 'old12');
    const all = rows.filter(r => r.mode === 'all');
    const byRatio = (arr) => [...arr].sort((a, b) => b.rasio_unit - a.rasio_unit);
    const topOld = byRatio(old).slice(0, 5);
    const bottomOld = byRatio(old).slice(-5).reverse();
    const topAll = byRatio(all).slice(0, 5);

    // Tampilkan Top 5 + Bottom 5 (same-store) dengan titik pembanding "semua cabang" di tooltip
    const display = [...topOld, ...bottomOld];
    const allMap = Object.fromEntries(all.map(r => [r.nama_kategori, r]));
    const sorted = [...display].sort((a, b) => a.rasio_unit - b.rasio_unit);
    const ids = sorted.map(r => r.nama_kategori);
    const data = sorted.map(r => {
      const isTop = topOld.some(t => t.nama_kategori === r.nama_kategori);
      return {
        value: r.rasio_unit,
        itemStyle: { color: isTop ? BLUE : ORANGE },
        _kat: r.nama_kategori,
        _all: allMap[r.nama_kategori]?.rasio_unit ?? null,
        _unit08: r.unit_08,
        _unit12: r.unit_12,
      };
    });

    return {
      tooltip: {
        trigger: 'item',
        formatter: (p) => {
          const d = p.data;
          const txt = `${d._kat}<br/>rasio unit same-store ${d.value}x`;
          const allTxt = d._all != null ? `<br/>semua cabang ${d._all}x` : '';
          return txt + allTxt + `<br/>unit 2008 ${d._unit08.toLocaleString('id-ID')} → 2012 ${d._unit12.toLocaleString('id-ID')}`;
        },
      },
      grid: { left: 170, right: 40, top: 20, bottom: 28 },
      xAxis: {
        type: 'value',
        axisLabel: { formatter: '{value}x' },
        splitLine: { lineStyle: { color: '#E2E8F0' } },
      },
      yAxis: {
        type: 'category',
        data: ids,
        inverse: true,
        axisLabel: { fontSize: 11 },
      },
      series: [
        {
          type: 'bar',
          barWidth: 14,
          data,
          label: { show: true, position: 'right', formatter: '{c}x', fontSize: 11 },
          markLine: {
            silent: true,
            symbol: 'none',
            data: [{ xAxis: 1, label: { formatter: 'tidak berubah', position: 'insideStartTop', fontSize: 10 } }],
            lineStyle: { color: '#8C959F', type: 'dashed', width: 1 },
          },
        },
      ],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [filter]); // filter global belum terhubung ke kategori_growth (agregat nasional) — tooltip mode ditampilkan

  return (
    <section className="chart-card span-6">
      <h2 className="chart-title">
        <span className="kw-accent">Top-5</span> kategori tumbuh paling cepat di same-store,
        <span className="kw-negative"> bottom-5</span> tertinggal (rasio unit 2012/2008)
      </h2>
      <EChartBox option={option} ariaLabel="Bar horizontal Top 5 dan Bottom 5 kategori same-store rasio 2012 vs 2008" />
    </section>
  );
}
