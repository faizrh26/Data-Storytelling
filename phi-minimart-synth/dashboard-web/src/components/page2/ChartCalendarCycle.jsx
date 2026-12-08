import React, { useMemo } from 'react';
import sik from '../../data/siklus_kalender.json';
import EChartBox from '../EChartBox';
import { aggregateCalendarCycle } from '../../utils/chartTransforms';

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
      { gridIndex: 0, type: 'category', data: domCats, axisLabel: { fontSize: 11 }, name: 'Tanggal (1-31)', nameLocation: 'middle', nameGap: 22 },
      { gridIndex: 1, type: 'category', data: labels, axisLabel: { fontSize: 11 }, name: 'Hari dalam seminggu', nameLocation: 'middle', nameGap: 22 },
    ],
    yAxis: [
      { gridIndex: 0, type: 'value', axisLabel: { formatter: '{value} jt' }, splitLine: { lineStyle: { color: '#EDF2F7' } } },
      { gridIndex: 1, type: 'value', axisLabel: { formatter: '{value} jt' }, splitLine: { lineStyle: { color: '#EDF2F7' } } },
    ],
    series: [
      {
        name: 'Omzet harian rata-rata per tanggal (Rp jt)', type: 'line', smooth: true,
        xAxisIndex: 0, yAxisIndex: 0, data: domVals,
        lineStyle: { color: '#1B6CA8', width: 2.5 }, itemStyle: { color: '#1B6CA8' },
        symbol: 'circle', symbolSize: 4,
        markArea: {
          silent: true, itemStyle: { color: 'rgba(27,108,168,0.10)' },
          data: [[{ xAxis: String(NAIK_DARI) }, { xAxis: '31' }]],
          label: { formatter: `Naik tgl ${NAIK_DARI}-31`, position: 'insideTop', color: '#1B6CA8', fontSize: 10, fontWeight: 600 },
        },
      },
      {
        name: 'Omzet harian rata-rata per hari (Rp jt)', type: 'bar', xAxisIndex: 1, yAxisIndex: 1, barWidth: 18,
        itemStyle: { borderRadius: [9, 9, 0, 0] },
        data: dowVals.map((v, i) => {
          // Senin-Kamis abu-abu; Jumat tertinggi (data 220) biru aksen; Sabtu/Minggu netral abu-abu supaya tidak menyesatkan
          const isPeak = v === Math.max(...dowVals);
          return { value: v, itemStyle: { color: isPeak ? '#1B6CA8' : '#8C959F', borderRadius: [9, 9, 0, 0] } };
        }),
        label: { show: true, position: 'top', formatter: '{c}', fontSize: 11, color: '#616E7C' },
      },
    ],
    textStyle: { fontFamily: 'Inter, "Segoe UI", system-ui, sans-serif' },
  }), [domVals, dowVals, domCats, labels]);

  return (
    <section className="chart-card span-5">
      <div className="chart-head">
        <h2 className="chart-title">
          Omzet naik pada <span className="kw-accent">tanggal {NAIK_DARI} sampai 31</span>, Jumat tertinggi ({res.peakDow})
        </h2>
        <span className="scope-badge">2008-2012 · filter Wilayah &amp; Profil</span>
      </div>
      <EChartBox option={option} height={380} ariaLabel="Dua panel: garis tanggal 1-31 dan bar Senin sampai Minggu omzet harian rata-rata dalam Rp juta, Jumat tertinggi" />
    </section>
  );
}
