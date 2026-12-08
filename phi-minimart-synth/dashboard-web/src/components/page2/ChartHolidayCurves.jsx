import React, { useMemo } from 'react';
import ev from '../../data/event_musiman.json';
import EChartBox from '../EChartBox';

const COLORS = { Lebaran: '#1B6CA8', Natal: '#D95F02', Nyepi: '#8C959F', 'Tahun Baru': '#2E7D32' };

export default function ChartHolidayCurves() {
  const option = useMemo(() => {
    const holidays = ev.holidays || [];
    const series = holidays.map((h) => ({
      name: h.event,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 3,
      data: h.kurva.map((v) => (v == null ? null : v)),
      lineStyle: { color: COLORS[h.event] || '#8C959F', width: 2 },
      itemStyle: { color: COLORS[h.event] || '#8C959F' },
    }));
    const xAxis = holidays[0]?.h_offset || Array.from({ length: 22 }, (_, i) => i - 14);
    return {
      tooltip: { trigger: 'axis', formatter: (ps) => `${ps[0].axisValue}<br/>` + ps.map(p => `${p.marker} ${p.seriesName}: ${p.value ?? '—'}`).join('<br/>') },
      legend: { top: 0, left: 'center' },
      grid: { left: 52, right: 16, top: 36, bottom: 44 },
      xAxis: {
        type: 'category',
        data: xAxis,
        name: 'hari relatif (H)',
        axisLabel: { fontSize: 10, formatter: (v) => (v === 0 ? 'H' : `H${v > 0 ? '+' : ''}${v}`) },
        splitLine: { show: false },
      },
      yAxis: {
        type: 'value',
        name: 'indeks (baseline 100)',
        splitLine: { lineStyle: { color: '#E2E8F0' } },
      },
      series: [
        ...series,
        {
          name: 'baseline 100',
          type: 'line',
          silent: true,
          symbol: 'none',
          data: xAxis.map(() => 100),
          lineStyle: { color: '#8C959F', type: 'dashed', width: 1 },
          z: 0,
        },
        {
          name: 'H=0',
          type: 'line',
          silent: true,
          symbol: 'none',
          data: xAxis.map((x) => (x === 0 ? 160 : null)),
          lineStyle: { color: '#D95F02', type: 'solid', width: 1.5 },
          z: 1,
        },
      ],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, []);

  const peakText = useMemo(() => {
    const hs = ev.holidays || [];
    return hs.map((h) => {
      let best = -1;
      let bi = -1;
      h.kurva.forEach((v, i) => { if (v != null && v > best) { best = v; bi = i; } });
      return `${h.event} ${best}`;
    }).join(' · ');
  }, []);

  return (
    <section className="chart-card span-7">
      <h2 className="chart-title">Lonjakan pra-hari-raya: Lebaran &amp; Natal melonjak H-7 s.d. H-1, <span className="kw-negative">H=0</span> libur</h2>
      <EChartBox option={option} height={360} ariaLabel="Garis indeks belanja H-14 sampai H+7 untuk empat hari raya" />
    </section>
  );
}
