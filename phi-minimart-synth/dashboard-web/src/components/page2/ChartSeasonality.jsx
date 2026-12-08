import React, { useMemo } from 'react';
import ev from '../../data/event_musiman.json';
import EChartBox from '../EChartBox';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const SHORT = {
  'Kurma & Musiman': 'Kurma',
  'Sirup (Minuman Ringan)': 'Sirup',
  'Alat Tulis': 'Alat Tulis',
  Buah: 'Buah',
  'Obat & Anti Nyamuk': 'Obat & Nyamuk',
};

export default function ChartSeasonality() {
  const s = ev.seasonality || {};
  const cats = Object.keys(s);
  const option = useMemo(() => {
    const series = cats.map((c) => {
      const focus = c === 'Kurma & Musiman' || c === 'Alat Tulis';
      const values = s[c];
      const peakIdx = values.indexOf(Math.max(...values));
      return {
        name: SHORT[c] || c,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: focus ? 5 : 3,
        data: values,
        lineStyle: { color: focus ? '#1B6CA8' : '#8C959F', width: focus ? 2.5 : 1.5 },
        itemStyle: { color: focus ? '#1B6CA8' : '#8C959F' },
        endLabel: focus ? { show: true, formatter: '{a}', fontSize: 11, color: '#1B6CA8', fontWeight: 600 } : undefined,
        ...(focus
          ? {
              markPoint: {
                symbol: 'circle',
                symbolSize: 8,
                itemStyle: { color: '#1B6CA8', borderColor: '#ffffff', borderWidth: 1 },
                data: [{ coord: [peakIdx, values[peakIdx]], value: `${MONTHS[peakIdx]}: ${values[peakIdx]}` }],
                label: { show: true, position: 'top', formatter: (mp) => mp.value, fontSize: 11, color: '#1B6CA8', fontWeight: 700 },
              },
            }
          : {}),
      };
    });
    return {
      tooltip: { trigger: 'axis' },
      legend: { show: true, bottom: 0, left: 'center', itemWidth: 14, itemHeight: 2, textStyle: { fontSize: 11 } },
      grid: { left: 44, right: 72, top: 20, bottom: 52 },
      xAxis: { type: 'category', data: MONTHS, axisLabel: { fontSize: 11, interval: 0 }, splitLine: { show: false } },
      yAxis: {
        type: 'value',
        axisLabel: { formatter: '{value}' },
        splitLine: { lineStyle: { color: '#E2E8F0' } },
      },
      series: [
        {
          name: 'Rata-rata tahunan (100)',
          type: 'line',
          silent: true,
          symbol: 'none',
          data: MONTHS.map(() => 100),
          lineStyle: { color: '#8C959F', type: 'dashed', width: 1 },
          markLine: {
            silent: true,
            symbol: 'none',
            data: [{ yAxis: 100, label: { formatter: 'Indeks 100', position: 'insideEndTop', color: '#616E7C', fontSize: 10 } }],
            lineStyle: { color: '#8C959F', type: 'dashed', width: 1 },
          },
        },
        ...series,
      ],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [cats]);

  const kurma = s['Kurma & Musiman'] || [];
  const alat = s['Alat Tulis'] || [];
  const kurmaPeak = kurma.length ? Math.max(...kurma) : '-';
  const alatPeak = alat.length ? Math.max(...alat) : '-';

  return (
    <section className="chart-card span-5">
      <div className="chart-head">
        <h2 className="chart-title">
          <span className="kw-accent">Kurma</span> memuncak Juli-Agustus (indeks {kurmaPeak}), <span className="kw-accent">Alat Tulis</span> melonjak Juli (indeks {alatPeak})
        </h2>
        <span className="scope-badge">Agregat nasional 2008-2012</span>
      </div>
      <EChartBox option={option} height={360} ariaLabel="Garis indeks musiman bulanan 5 kategori, biru untuk Kurma dan Alat Tulis, garis putus-putus indeks 100" />
    </section>
  );
}
