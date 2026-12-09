import React, { useMemo } from 'react';
import jam from '../../data/jam_profil.json';
import EChartBox from '../EChartBox';
import { computeProfilePeaks } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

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
        lineStyle: { color: '#BFDBFE', width: 1.5 },
        itemStyle: { color: '#BFDBFE' },
        symbol: 'none',
        markPoint: {
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: { color: '#2563EB', borderColor: '#ffffff', borderWidth: 1 },
          data: [{ coord: [p.peakJam, p.peakPct], value: `Puncak ${String(p.peakJam).padStart(2, '0')}.00 · ${p.peakPct}%` }],
          label: { show: true, position: 'top', formatter: (mp) => mp.value, fontSize: 10, color: '#2563EB', fontWeight: 600 },
        },
        markArea: {
          silent: true,
          itemStyle: { color: 'rgba(37,99,235,0.06)' },
          data: [[{ xAxis: '22:00' }, { xAxis: '23:00' }]],
        },
      };
    });
    const grid = [];
    const xAxis = [];
    const yAxis = [];
    const subTitles = [];
    for (let i = 0; i < n; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const gx = col * (100 / cols) + (col ? 6 : 0);
      const gw = 100 / cols - 6;
      const gy = row * (96 / rowsCount) + 4;
      const gh = 96 / rowsCount - 8;
      grid.push({ left: `${gx + 3}%`, width: `${gw}%`, top: `${gy + 4}%`, height: `${gh}%`, containLabel: true });
      // Judul panel pakai title array resmi ECharts (graphic manual tanpa type:'text' bikin 'TypeError: t is not a constructor')
      subTitles.push({
        text: `${peaks[i].profil}: Puncak ${String(peaks[i].peakJam).padStart(2, '0')}.00 · ${peaks[i].peakPct}%`,
        left: `${gx + 3 + gw / 2}%`,
        top: `${gy}%`,
        textAlign: 'center',
        textStyle: { fontSize: 11, fontWeight: 600, color: '#111827', fontFamily: "'Plus Jakarta Sans', sans-serif" },
      });
      const isBottom = row === rowsCount - 1;
      xAxis.push({
        gridIndex: i, type: 'category', data: xCats, boundaryGap: false,
        axisLabel: { fontSize: 9, interval: 5, show: isBottom, color: '#6B7280' },
        axisLine: { lineStyle: { color: '#E5E7EB' } },
        axisTick: { show: false },
        splitLine: { show: false },
      });
      yAxis.push({
        gridIndex: i, type: 'value', min: 0, max: maxPct,
        axisLabel: { fontSize: 9, formatter: '{value}%', color: '#6B7280' },
        splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
      });
    }
    return {
      tooltip: {
        ...bentoTooltip,
        trigger: 'axis',
        formatter: (ps) => {
          const p = peaks[ps[0]?.seriesIndex ?? 0];
          if (!p) return '';
          const h = ps[0].dataIndex;
          return `${p.profil} · ${xCats[h]}<br/>${p.pctByHour[h]}% transaksi profil ini (${(p.rawByHour[h] || 0).toLocaleString('id-ID')} struk)`;
        },
      },
      title: subTitles,
      grid,
      xAxis,
      yAxis,
      series,
      textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
    };
  }, [peaks, maxPct]);

  return (
    <section className="chart-card span-7 lg:col-span-12">
      <div className="chart-head">
        <h2 className="chart-title">
          Jam ramai terbagi tiga gelombang per profil: <span className="kw-accent">Perkantoran 12.00, Kawasan &amp; Perumahan 18.00, Wisata &amp; Kampus 20.00</span>
        </h2>
      </div>
      <EChartBox option={option} height={460} ariaLabel="Small multiples garis jam ramai per profil lokasi, judul di tiap panel menandai nama profil dan jam puncak" />
    </section>
  );
}
