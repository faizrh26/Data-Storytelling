import React, { useMemo } from 'react';
import sik from '../../data/siklus_kalender.json';
import EChartBox from '../EChartBox';
import { aggregateCalendarCycle } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const DOW = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function ChartWeekday({ filter }) {
  const res = useMemo(() => aggregateCalendarCycle(sik, filter), [filter]);
  const dowVals = res.dowVals;
  const peakIdx = dowVals.indexOf(Math.max(...dowVals));
  const peakDay = DOW[peakIdx];
  const weekendAvg = +((dowVals[5] + dowVals[6]) / 2).toFixed(1);
  const weekdayAvg = +(dowVals.slice(0, 5).reduce((s, v) => s + v, 0) / 5).toFixed(1);

  const option = useMemo(() => ({
    tooltip: {
      ...bentoTooltip,
      trigger: 'axis',
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(37, 99, 235, 0.06)' } },
      formatter: (ps) => `${ps[0].axisValue}<br/>Rp ${ps[0].value} jt/hari`,
    },
    grid: { left: 48, right: 16, top: 28, bottom: 28 },
    xAxis: {
      type: 'category',
      data: DOW,
      axisLabel: { fontSize: 11, color: '#6B7280' },
      axisLine: { lineStyle: { color: '#E5E7EB' } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      name: 'Rp jt/hari',
      nameTextStyle: { fontSize: 10, color: '#6B7280' },
      min: (val) => Math.floor(val.min * 0.92),
      max: (val) => Math.ceil(val.max * 1.03),
      axisLabel: { formatter: '{value}', fontSize: 10, color: '#6B7280' },
      splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
    },
    series: [
      {
        name: 'Omzet harian rata-rata per hari',
        type: 'bar',
        barWidth: 34,
        data: dowVals.map((v, i) => ({
          value: v,
          itemStyle: { color: i === peakIdx ? '#2563EB' : '#BFDBFE', borderRadius: [8, 8, 0, 0] },
        })),
        label: {
          show: true,
          position: 'top',
          formatter: '{c}',
          fontSize: 11,
          fontWeight: 600,
          color: '#111827',
        },
      },
    ],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
  }), [dowVals, peakIdx]);

  return (
    <section className="chart-card span-3 lg:col-span-3">
      <div className="chart-head">
        <h2 className="chart-title">
          Performa Penjualan per Hari (Senin-Minggu): <span className="kw-accent">{peakDay}</span> tertinggi
        </h2>
        <span className="scope-badge">Skala Y dipotong mulai 185 jt untuk memperjelas selisih</span>
      </div>
      <EChartBox option={option} height={225} ariaLabel={`Batang omzet harian rata-rata Senin sampai Minggu dalam Rp juta, ${peakDay} disorot biru, akhir pekan rata-rata Rp ${weekendAvg} juta dibanding hari kerja Rp ${weekdayAvg} juta`} />
    </section>
  );
}
