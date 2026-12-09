import React, { useMemo } from 'react';
import sik from '../../data/siklus_kalender.json';
import EChartBox from '../EChartBox';
import { aggregateCalendarCycle } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const DOW_LABELS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function ChartCalendarCycle({ filter }) {
  const res = useMemo(() => aggregateCalendarCycle(sik, filter), [filter]);
  const { domVals, dowVals } = res;
  const domCats = Array.from({ length: 31 }, (_, i) => String(i + 1));
  const labels = DOW_ORDER.map((d) => DOW_LABELS[(d + 6) % 7]);

  // Penanda tanggal tertinggi (26-31, puncak 31) dari data, bukan klaim manual 25-28
  const NAIK_DARI = 26;

  const option = useMemo(() => ({
    tooltip: {
      ...bentoTooltip,
      trigger: 'axis',
      formatter: (ps) => {
        if (ps[0].axisIndex === 0) {
          return `Tanggal ${ps[0].axisValue}: Rp ${ps[0].value} jt/hari`;
        }
        return `${ps[0].axisValue}: Rp ${ps[0].value} jt/hari`;
      },
    },
    grid: [
      { left: 56, right: 16, top: 20, bottom: '58%' },
      { left: 56, right: 16, top: '56%', bottom: 32 },
    ],
    xAxis: [
      { gridIndex: 0, type: 'category', data: domCats, axisLabel: { fontSize: 11, color: '#6B7280' }, name: 'Tanggal (1-31)', nameLocation: 'middle', nameGap: 22 },
      { gridIndex: 1, type: 'category', data: labels, axisLabel: { fontSize: 11, color: '#6B7280' }, name: 'Hari dalam seminggu', nameLocation: 'middle', nameGap: 22 },
    ],
    yAxis: [
      { gridIndex: 0, type: 'value', axisLabel: { formatter: '{value} jt', color: '#6B7280' }, splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } } },
      { gridIndex: 1, type: 'value', axisLabel: { formatter: '{value} jt', color: '#6B7280' }, splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } } },
    ],
    series: [
      {
        name: 'Omzet harian rata-rata per tanggal (Rp jt)', type: 'line', smooth: true,
        xAxisIndex: 0, yAxisIndex: 0, data: domVals,
        lineStyle: { color: '#2563EB', width: 2.5 }, itemStyle: { color: '#2563EB' },
        symbol: 'circle', symbolSize: 4,
        markArea: {
          silent: true, itemStyle: { color: 'rgba(37,99,235,0.12)' },
          data: [[{ xAxis: String(NAIK_DARI) }, { xAxis: '31' }]],
          label: { formatter: `Naik tgl ${NAIK_DARI}-31`, position: 'insideTop', color: '#2563EB', fontSize: 10, fontWeight: 600 },
        },
      },
      {
        name: 'Omzet harian rata-rata per hari (Rp jt)', type: 'bar', xAxisIndex: 1, yAxisIndex: 1, barWidth: 18,
        itemStyle: { borderRadius: [6, 6, 0, 0] },
        data: dowVals.map((v, i) => {
          // Senin-Kamis abu-abu; Jumat tertinggi (data 220) biru aksen; Sabtu/Minggu netral abu-abu supaya tidak menyesatkan
          const isPeak = v === Math.max(...dowVals);
          return { value: v, itemStyle: { color: isPeak ? '#2563EB' : '#BFDBFE', borderRadius: [6, 6, 0, 0] } };
        }),
        label: { show: true, position: 'top', formatter: '{c}', fontSize: 11, color: '#6B7280' },
      },
    ],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
  }), [domVals, dowVals, domCats, labels]);

  return (
    <section className="chart-card span-5 lg:col-span-4">
      <div className="chart-head">
        <h2 className="chart-title">
          Omzet naik pada <span className="kw-accent">tanggal {NAIK_DARI} sampai 31</span>, Jumat tertinggi ({res.peakDow})
        </h2>
        <span className="scope-badge">2008-2012 · filter Wilayah &amp; Profil</span>
      </div>
      <EChartBox option={option} height={280} ariaLabel="Dua panel: garis tanggal 1-31 dan bar Senin sampai Minggu omzet harian rata-rata dalam Rp juta, Jumat tertinggi" />
    </section>
  );
}
