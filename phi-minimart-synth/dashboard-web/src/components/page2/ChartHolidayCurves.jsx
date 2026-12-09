import React, { useMemo } from 'react';
import ev from '../../data/event_musiman.json';
import EChartBox from '../EChartBox';
import { bentoTooltip } from '../../lib/echartsTheme';

const STYLES = {
  Lebaran: { color: '#2563EB', width: 2.5, type: 'solid' },
  Natal: { color: '#F59E0B', width: 2.5, type: 'solid' },
  Nyepi: { color: '#D1D5DB', width: 1.5, type: 'solid' },
  'Tahun Baru': { color: '#D1D5DB', width: 1.5, type: 'dashed' },
};

export default function ChartHolidayCurves() {
  const holidays = ev.holidays || [];
  const xCats = (holidays[0]?.h_offset || Array.from({ length: 22 }, (_, i) => i - 14)).map(
    (v) => (v === 0 ? 'H' : v > 0 ? `H+${v}` : `H${v}`)
  );
  const series = holidays.map((h, idx) => {
    const st = STYLES[h.event] || { color: '#D1D5DB', width: 1.5, type: 'solid' };
    return {
      name: h.event,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 3,
      endLabel: { show: true, formatter: '{a}', fontSize: 11 },
      data: h.kurva.map((v) => (v == null ? null : v)),
      lineStyle: { color: st.color, width: st.width, type: st.type },
      itemStyle: { color: st.color },
      ...(idx === 0
        ? {
            markLine: {
              silent: true,
              symbol: 'none',
              data: [
                { yAxis: 100, lineStyle: { color: '#D1D5DB', type: 'dashed', width: 1 }, label: { formatter: 'Baseline 100', position: 'insideEndTop', color: '#6B7280', fontSize: 10 } },
                { xAxis: 'H', lineStyle: { color: '#111827', type: 'dashed', width: 2 }, label: { formatter: 'Hari H', position: 'insideEndTop', color: '#111827', fontSize: 11, fontWeight: 600 } },
              ],
            },
          }
        : {}),
    };
  });

  const option = useMemo(
    () => ({
      tooltip: {
        ...bentoTooltip,
        trigger: 'axis',
        formatter: (ps) => `${ps[0].axisValue}<br/>` + ps.map((p) => `${p.marker} ${p.seriesName}: ${p.value ?? '-'}`).join('<br/>'),
      },
      grid: { left: 52, right: 16, top: 24, bottom: 36 },
      xAxis: {
        type: 'category', data: xCats,
        name: 'hari relatif', nameLocation: 'middle', nameGap: 24,
        axisLabel: { fontSize: 10, color: '#6B7280' },
      },
      yAxis: {
        type: 'value', name: 'indeks (baseline 100)', splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
      },
      series,
      textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
    }),
    [xCats, series]
  );

  return (
    <section className="chart-card span-6 lg:col-span-6">
      <div className="chart-head">
        <h2 className="chart-title">
          Belanja <span className="kw-accent">Lebaran</span> dan <span className="kw-negative">Natal</span> naik pada H-7 sampai H-1, lalu turun tajam pada Hari H
        </h2>
        <span className="scope-badge">Agregat nasional 2008-2012</span>
      </div>
      <EChartBox option={option} height={235} ariaLabel="Garis indeks belanja H-14 sampai H+7 untuk empat hari raya, tanpa hijau, dengan garis Baseline 100 dan garis vertikal Hari H" />
    </section>
  );
}
