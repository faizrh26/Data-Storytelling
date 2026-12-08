import React, { useMemo } from 'react';
import sik from '../../data/siklus_kalender.json';
import EChartBox from '../EChartBox';

const DOW_LABELS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0]; // hari_semingu 1=Senin..0=Minggu

export default function ChartCalendarCycle({ filter }) {
  const option = useMemo(() => {
    const f = (r) =>
      (filter.wilayah === 'all' || r.wilayah === filter.wilayah) &&
      (filter.profil === 'all' || r.profil_lokasi === filter.profil);
    const byDom = {};
    for (const r of sik.by_day_of_month.filter(f)) {
      if (!byDom[r.tgl_ke]) byDom[r.tgl_ke] = { tot: 0, hari: 0 };
      byDom[r.tgl_ke].tot += r.total_omzet;
      byDom[r.tgl_ke].hari += r.n_hari;
    }
    const domCats = Array.from({ length: 31 }, (_, i) => String(i + 1));
    const domVals = domCats.map((c, i) => {
      const d = byDom[i + 1];
      return d && d.hari ? +(((d.tot / d.hari) / 1e9)).toFixed(3) : null;
    });
    const byDow = {};
    for (const r of sik.by_day_of_week.filter(f)) {
      if (!byDow[r.hari_semingu]) byDow[r.hari_semingu] = { tot: 0, hari: 0 };
      byDow[r.hari_semingu].tot += r.total_omzet;
      byDow[r.hari_semingu].hari += r.n_hari;
    }
    const idx = DOW_ORDER.map((d) => {
      const v = byDow[d];
      return v && v.hari ? +(((v.tot / v.hari) / 1e9)).toFixed(3) : null;
    });
    const labels = DOW_ORDER.map((d) => DOW_LABELS[(d + 6) % 7]);

    return {
      tooltip: { trigger: 'axis' },
      grid: [
        { left: 52, right: 16, top: 24, bottom: '62%' },
        { left: 52, right: 16, top: '52%', bottom: 28 },
      ],
      xAxis: [
        { gridIndex: 0, type: 'category', data: domCats, axisLabel: { fontSize: 10 }, name: 'Tanggal (1–31)' },
        { gridIndex: 1, type: 'category', data: labels, axisLabel: { fontSize: 10 }, name: 'Hari dalam seminggu' },
      ],
      yAxis: [
        { gridIndex: 0, type: 'value', axisLabel: { formatter: '{value} M' }, splitLine: { lineStyle: { color: '#E2E8F0' } } },
        { gridIndex: 1, type: 'value', axisLabel: { formatter: '{value} M' }, splitLine: { lineStyle: { color: '#E2E8F0' } } },
      ],
      series: [
        {
          name: 'Omzet harian rata-rata per tanggal',
          type: 'line', smooth: true, xAxisIndex: 0, yAxisIndex: 0, data: domVals,
          lineStyle: { color: '#1B6CA8', width: 2.5 }, itemStyle: { color: '#1B6CA8' },
          symbol: 'circle', symbolSize: 4,
          markArea: {
            silent: true, itemStyle: { color: 'rgba(217,95,2,0.12)' },
            data: [[{ xAxis: '25' }, { xAxis: '28' }]],
            label: { formatter: 'gajian 25–28', position: 'insideTop', color: '#D95F02', fontSize: 10 },
          },
        },
        {
          name: 'Omzet harian rata-rata per hari',
          type: 'bar', xAxisIndex: 1, yAxisIndex: 1, barWidth: 18,
          data: idx.map((v, i) => ({
            value: v,
            itemStyle: { color: labels[i] === 'Sabtu' || labels[i] === 'Minggu' ? '#D95F02' : '#8C959F' },
          })),
        },
      ],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [filter]);

  return (
    <section className="chart-card span-5">
      <h2 className="chart-title">Siklus gajian <span className="kw-negative">25–28</span> + akhir pekan — omzet harian rata-rata per tanggal &amp; hari</h2>
      <EChartBox option={option} height={380} ariaLabel="Dua panel: garis tanggal 1-31 dan bar Senin-Minggu omzet harian rata-rata" />
    </section>
  );
}
