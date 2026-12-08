import React, { useMemo } from 'react';
import jam from '../../data/jam_profil.json';
import EChartBox from '../EChartBox';
import { computeProfilePeaks } from '../../utils/chartTransforms';

const PROFILES = ['Kampus', 'Kawasan industri', 'Kota komoditas', 'Perkantoran', 'Perumahan', 'Wisata'];

export default function ChartHourHeatmap({ filter }) {
  const peaks = useMemo(() => computeProfilePeaks(jam.hourly, filter, PROFILES), [filter]);
  const maxPct = Math.ceil(Math.max(10, ...peaks.map((p) => p.peakPct)));
  const xCats = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');

  const option = useMemo(() => {
    const n = peaks.length;
    const cols = n <= 1 ? 1 : 2;
    const rowsCount = Math.ceil(n / cols);
    const series = peaks.map((p, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      return {
        name: p.profil,
        type: 'line',
        smooth: true,
        xAxisIndex: i,
        yAxisIndex: i,
        data: p.pctByHour,
        lineStyle: { color: '#8C959F', width: 1.5 },
        itemStyle: { color: '#8C959F' },
        symbol: 'none',
        markPoint: {
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: { color: '#1B6CA8', borderColor: '#ffffff', borderWidth: 1 },
          data: [{ coord: [p.peakJam, p.peakPct], value: `Puncak ${String(p.peakJam).padStart(2, '0')}.00 · ${p.peakPct}%` }],
          label: { show: true, position: 'top', formatter: (mp) => mp.value, fontSize: 10, color: '#1B6CA8', fontWeight: 600 },
        },
        markArea: {
          silent: true,
          itemStyle: { color: 'rgba(140,149,159,0.08)' },
          data: [[{ xAxis: '22:00' }, { xAxis: '23:00' }]],
        },
      };
    });
    const grid = [];
    const xAxis = [];
    const yAxis = [];
    for (let i = 0; i < n; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const gx = col * (100 / cols) + (col ? 6 : 0);
      const gw = 100 / cols - 6;
      const gy = row * (96 / rowsCount) + 4;
      const gh = 96 / rowsCount - 4;
      grid.push({ left: `${gx + 3}%`, width: `${gw}%`, top: `${gy}%`, height: `${gh}%`, containLabel: true });
      const isBottom = row === rowsCount - 1;
      xAxis.push({
        gridIndex: i, type: 'category', data: xCats, boundaryGap: false,
        axisLabel: { fontSize: 9, interval: 5, show: isBottom },
        axisLine: { lineStyle: { color: '#CBD2D9' } },
        axisTick: { show: false },
        splitLine: { show: false },
      });
      yAxis.push({
        gridIndex: i, type: 'value', min: 0, max: maxPct,
        axisLabel: { fontSize: 9, formatter: '{value}%' },
        splitLine: { lineStyle: { color: '#EDF2F7' } },
      });
    }
    return {
      tooltip: {
        trigger: 'axis',
        formatter: (ps) => {
          const p = peaks[ps[0]?.seriesIndex ?? 0];
          if (!p) return '';
          const h = ps[0].dataIndex;
          return `${p.profil} · ${xCats[h]}<br/>${p.pctByHour[h]}% transaksi profil ini (${(p.rawByHour[h] || 0).toLocaleString('id-ID')} struk)`;
        },
      },
      title: {
        text: peaks.map((p) => p.profil).join('   '),
        show: false,
      },
      grid,
      xAxis,
      yAxis,
      series,
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [peaks, maxPct]);

  return (
    <section className="chart-card span-7">
      <div className="chart-head">
        <h2 className="chart-title">
          Jam ramai terbagi tiga gelombang per profil: <span className="kw-accent">Perkantoran 12.00, Kawasan &amp; Perumahan 18.00, Wisata &amp; Kampus 20.00</span>
        </h2>
      </div>
      <div aria-label="Small multiples garis jam ramai per profil lokasi, titik biru menandai jam puncak tiap profil" style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(peaks.length, 2)}, 1fr)`, gap: '8px 12px', marginBottom: 4 }}>
        {peaks.map((p) => (
          <div key={p.profil} style={{ fontSize: 12, color: 'var(--color-text)', fontWeight: 600 }}>
            {p.profil}
            <span style={{ marginLeft: 6, color: '#1B6CA8', fontWeight: 700 }}>Puncak {String(p.peakJam).padStart(2, '0')}.00 · {p.peakPct}%</span>
          </div>
        ))}
      </div>
      <EChartBox option={option} height={420} ariaLabel="Small multiples garis jam ramai per profil lokasi, titik biru menandai jam puncak tiap profil" />
    </section>
  );
}
