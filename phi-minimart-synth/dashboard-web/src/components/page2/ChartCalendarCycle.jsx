import React, { useMemo } from 'react';
import sik from '../../data/siklus_kalender.json';
import EChartBox from '../EChartBox';
import { aggregateCalendarCycle } from '../../utils/chartTransforms';

const DOW_LABELS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function ChartCalendarCycle({ filter }) {
  const { domVals, dowVals } = useMemo(() => aggregateCalendarCycle(sik, filter), [filter]);
  const domCats = Array.from({ length: 31 }, (_, i) => String(i + 1));
  const labels = DOW_ORDER.map((d) => DOW_LABELS[(d + 6) % 7]);

  const option = useMemo(() => ({
    tooltip: { trigger: 'axis' },
    grid: [
      { left: 56, right: 16, top: 20, bottom: '58%' },
      { left: 56, right: 16, top: '56%', bottom: 32 },
    ],
    xAxis: [
      { gridIndex: 0, type: 'category', data: domCats, axisLabel: { fontSize: 11 }, name: 'Tanggal (1-31)', nameLocation: 'middle', nameGap: 22 },
      { gridIndex: 1, type: 'category', data: labels, axisLabel: { fontSize: 11 }, name: 'Hari dalam seminggu', nameLocation: 'middle', nameGap: 22 },
    ],
    yAxis: [
      { gridIndex: 0, type: 'value', axisLabel: { formatter: '{value} jt' }, splitLine: { lineStyle: { color: '#E2E8F0' } } },
      { gridIndex: 1, type: 'value', axisLabel: { formatter: '{value} jt' }, splitLine: { lineStyle: { color: '#E2E8F0' } } },
    ],
    series: [
      {
        name: 'Omzet harian rata-rata per tanggal (Rp jt)', type: 'line', smooth: true,
        xAxisIndex: 0, yAxisIndex: 0, data: domVals,
        lineStyle: { color: '#1B6CA8', width: 2.5 }, itemStyle: { color: '#1B6CA8' },
        symbol: 'circle', symbolSize: 4,
        markArea: {
          silent: true, itemStyle: { color: 'rgba(217,95,2,0.12)' },
          data: [[{ xAxis: '25' }, { xAxis: '28' }]],
          label: { formatter: 'Gajian 25-28', position: 'insideTop', color: '#D95F02', fontSize: 10 },
        },
      },
      {
        name: 'Omzet harian rata-rata per hari (Rp jt)', type: 'bar', xAxisIndex: 1, yAxisIndex: 1, barWidth: 18,
        data: dowVals.map((v, i) => ({ value: v, itemStyle: { color: labels[i] === 'Sabtu' || labels[i] === 'Minggu' ? '#D95F02' : '#8C959F' } })),
      },
    ],
    textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
  }), [domVals, dowVals, domCats, labels]);

  return (
    <section className="chart-card span-5">
      <div className="chart-head">
        <h2 className="chart-title">Omzet harian memuncak pada <span className="kw-negative">tanggal 25-28</span> dan akhir pekan</h2>
        <span className="scope-badge">2008-2012 · filter Wilayah &amp; Profil</span>
      </div>
      <EChartBox option={option} height={380} ariaLabel="Dua panel: garis tanggal 1-31 dan bar Senin sampai Minggu omzet harian rata-rata dalam Rp juta" />
    </section>
  );
}
