import React, { useMemo } from 'react';
import sik from '../../data/siklus_kalender.json';
import EChartBox from '../EChartBox';
import { aggregateCalendarCycle } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

export default function ChartPayday({ filter }) {
  const res = useMemo(() => aggregateCalendarCycle(sik, filter), [filter]);
  const domVals = res.domVals;
  const categories = Array.from({ length: 31 }, (_, i) => String(i + 1));

  const peakVal = Math.max(...domVals);
  const peakDay = domVals.indexOf(peakVal) + 1;
  const earlyAvg = +(domVals.slice(0, 25).reduce((s, v) => s + v, 0) / 25).toFixed(1);
  const paydayAvg = +(domVals.slice(25).reduce((s, v) => s + v, 0) / 6).toFixed(1);
  const naikPct = earlyAvg ? Math.round(((paydayAvg - earlyAvg) / earlyAvg) * 100) : 0;

  const option = useMemo(() => ({
    tooltip: {
      ...bentoTooltip,
      trigger: 'axis',
      formatter: (ps) => `Tanggal ${ps[0].axisValue}<br/>Rp ${ps[0].value} jt/hari`,
    },
    grid: { left: 48, right: 16, top: 28, bottom: 34 },
    xAxis: {
      type: 'category',
      data: categories,
      axisLabel: {
        fontSize: 10,
        color: '#6B7280',
        interval: (idx) => idx % 5 === 0 || idx >= 25,
      },
      axisLine: { lineStyle: { color: '#E5E7EB' } },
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
        name: 'Omzet harian rata-rata per tanggal',
        type: 'line',
        smooth: 0.2,
        data: domVals,
        symbol: 'circle',
        symbolSize: 4,
        lineStyle: { color: '#2563EB', width: 2.5 },
        itemStyle: { color: '#2563EB' },
        areaStyle: { color: 'rgba(37, 99, 235, 0.10)' },
        markArea: {
          silent: true,
          itemStyle: { color: 'rgba(37, 99, 235, 0.10)' },
          data: [[{ xAxis: '26' }, { xAxis: '31' }]],
          label: {
            show: true,
            position: 'insideTopLeft',
            formatter: `Gajian 26-31 (+${naikPct}%)`,
            color: '#2563EB',
            fontSize: 10,
            fontWeight: 600,
          },
        },
        markPoint: {
          symbol: 'circle',
          symbolSize: 9,
          itemStyle: { color: '#2563EB', borderColor: '#FFFFFF', borderWidth: 2 },
          data: [{ coord: [String(peakDay), peakVal], value: `Rp ${peakVal} jt` }],
          label: { show: true, position: 'top', formatter: (mp) => mp.value, fontSize: 11, color: '#2563EB', fontWeight: 700 },
        },
      },
    ],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
  }), [domVals, categories, peakDay, peakVal, naikPct]);

  return (
    <section className="chart-card span-4 lg:col-span-4">
      <div className="chart-head">
        <h2 className="chart-title">
          Pola Gajian Bulanan (Tanggal 1-31): melonjak pada <span className="kw-accent">tanggal 26-31</span>
        </h2>
        <span className="scope-badge">Skala Y dipotong mulai 185 jt untuk memperjelas selisih</span>
      </div>
      <EChartBox option={option} height={225} ariaLabel={`Garis omzet harian rata-rata tanggal 1 sampai 31 dalam Rp juta, area biru pada tanggal 26-31, puncak tanggal ${peakDay} sebesar Rp ${peakVal} juta`} />
    </section>
  );
}
