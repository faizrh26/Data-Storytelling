import React, { useMemo } from 'react';
import wp from '../../data/wilayah_profil.json';
import EChartBox from '../EChartBox';
import { aggregateRegionProductivity } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

export default function ChartRegion({ filter }) {
  const { arr, latestYear } = useMemo(
    () => aggregateRegionProductivity(wp.rows, filter),
    [filter]
  );
  const top = arr[0];
  const option = useMemo(() => {
    return {
      tooltip: {
        ...bentoTooltip,
        trigger: 'item',
        formatter: (p) => {
          const d = arr.find((a) => a.wilayah === p.name);
          if (!d) return p.name;
          return `${d.wilayah}<br/>Omzet/cabang/tahun Rp ${d.omzet_per_cabang_M.toFixed(2)} M<br/>Total Rp ${d.omzet_M.toFixed(2)} M · ${d.cabang} cabang aktif (${latestYear})`;
        },
      },
      grid: { left: 110, right: 40, top: 12, bottom: 16, containLabel: true },
      xAxis: { type: 'value', axisLabel: { formatter: '{value} M', color: '#6B7280', fontSize: 11 }, splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } } },
      yAxis: { type: 'category', data: arr.map((a) => a.wilayah), inverse: true, axisLabel: { fontSize: 12, color: '#111827' } },
      series: [{
        type: 'bar', barWidth: 22,
        data: arr.map((a) => ({ value: a.omzet_per_cabang_M, itemStyle: { color: a.wilayah === top?.wilayah ? '#2563EB' : '#BFDBFE', borderRadius: [0, 6, 6, 0] } })),
        label: { show: true, position: 'right', formatter: '{c} M', color: '#111827', fontSize: 11 },
      }],
      textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
    };
  }, [arr, latestYear, top]);

  return (
    <section className="chart-card span-5 lg:col-span-12">
      <div className="chart-head">
        <h2 className="chart-title">
          {top ? (
            <><span className="kw-accent">{top.wilayah}</span> mencatat omzet per cabang tertinggi (Rp {top.omzet_per_cabang_M.toFixed(2)} M/thn{filter.tahun !== 'all' ? ` pada ${filter.tahun}` : ''})</>
          ) : 'Omzet per cabang per wilayah'}
        </h2>
      </div>
      <EChartBox option={option} height={280} ariaLabel="Bar horizontal omzet per cabang per tahun per wilayah, wilayah tertinggi di atas" />
    </section>
  );
}
