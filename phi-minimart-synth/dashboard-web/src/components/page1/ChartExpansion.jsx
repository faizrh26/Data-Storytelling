import React, { useMemo } from 'react';
import kpiData from '../../data/kpi_quarterly.json';
import EChartBox from '../EChartBox';
import { bentoTooltip } from '../../lib/echartsTheme';

export default function ChartExpansion({ filter }) {
  const share2012 = useMemo(() => {
    let o = 0;
    let n = 0;
    for (const r of kpiData.rows) {
      if (r.tahun !== 2012) continue;
      if (filter.wilayah !== 'all' && r.wilayah !== filter.wilayah) continue;
      if (filter.profil !== 'all' && r.profil_lokasi !== filter.profil) continue;
      o += r.omzet;
      if (!r.is_old12) n += r.omzet;
    }
    return o ? (n / o * 100).toFixed(1) : '-';
  }, [filter]);

  const shareTotal = useMemo(() => {
    let o = 0;
    let n = 0;
    for (const r of kpiData.rows) {
      if (filter.tahun !== 'all' && r.tahun !== Number(filter.tahun)) continue;
      if (filter.wilayah !== 'all' && r.wilayah !== filter.wilayah) continue;
      if (filter.profil !== 'all' && r.profil_lokasi !== filter.profil) continue;
      o += r.omzet;
      if (!r.is_old12) n += r.omzet;
    }
    return o ? (n / o * 100).toFixed(1) : '-';
  }, [filter]);

  const option = useMemo(() => {
    const rows = kpiData.rows.filter(r =>
      (filter.tahun === 'all' || r.tahun === Number(filter.tahun)) &&
      (filter.wilayah === 'all' || r.wilayah === filter.wilayah) &&
      (filter.profil === 'all' || r.profil_lokasi === filter.profil)
    );
    const quarterLabels = [...new Set(rows.map(r => r.kuartal_label))].sort();
    const byQ = (old) => quarterLabels.map(q => {
      let s = 0;
      for (const r of rows) if (r.kuartal_label === q && r.is_old12 === old) s += r.omzet;
      return +(s / 1e9).toFixed(3);
    });
    const lama = byQ(true);
    const baru = byQ(false);
    const hasKrisis = quarterLabels.includes('2008-Q4') && quarterLabels.includes('2010-Q2');
    return {
      tooltip: { ...bentoTooltip, trigger: 'axis' },
      legend: { show: false },
      grid: { left: 52, right: 116, top: 24, bottom: 28 },
      xAxis: {
        type: 'category', data: quarterLabels,
        axisLabel: {
          rotate: 0, fontSize: 11, color: '#6B7280',
          formatter: (v) => (quarterLabels.length <= 4 ? v : v.endsWith('Q1') ? v.slice(2).replace('-', ' ') : ''),
        },
      },
      yAxis: { type: 'value', axisLabel: { formatter: v => `${v} M`, color: '#6B7280', fontSize: 11 }, splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } } },
      series: [
        {
          name: '12 cabang lama', type: 'line', smooth: true, data: lama,
          symbol: 'circle', symbolSize: 4,
          itemStyle: { color: '#D1D5DB' }, lineStyle: { color: '#6B7280', width: 2 },
          endLabel: { show: true, formatter: '{a}', fontSize: 11, fontWeight: 600, distance: 6 },
          ...(hasKrisis
            ? {
                markArea: {
                  silent: true,
                  itemStyle: { color: 'rgba(37,99,235,0.08)' },
                  data: [[{ xAxis: '2008-Q4' }, { xAxis: '2010-Q2' }]],
                  label: { show: true, position: 'insideTop', formatter: 'Krisis 2008-2010', color: '#6B7280', fontSize: 11 },
                },
              }
            : {}),
        },
        {
          name: '18 cabang baru', type: 'line', smooth: true, data: baru,
          symbol: 'circle', symbolSize: 4,
          itemStyle: { color: '#2563EB' }, lineStyle: { color: '#2563EB', width: 3 },
          areaStyle: { color: 'rgba(37, 99, 235, 0.12)' },
          endLabel: { show: true, formatter: '{a}', fontSize: 11, fontWeight: 600, distance: 6 },
        },
      ],
      textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
    };
  }, [filter]);

  return (
    <section className="chart-card span-7 lg:col-span-8">
      <div className="chart-head">
        <h2 className="chart-title">
          {filter.tahun === 'all'
            ? <>18 cabang baru menyumbang <span className="kw-accent">{share2012}%</span> omzet 2012, melampaui 12 toko lama</>
            : <>18 cabang baru menyumbang <span className="kw-accent">{shareTotal}%</span> omzet pada filter terpilih</>}
        </h2>
      </div>
      <EChartBox option={option} height={280} ariaLabel="Grafik garis omzet kuartalan 2008-2012: 12 cabang lama abu-abu vs 18 cabang baru biru, dengan label di ujung garis" />
    </section>
  );
}
