import React, { useMemo } from 'react';
import wp from '../../data/wilayah_profil.json';
import EChartBox from '../EChartBox';

export default function ChartRegion({ filter }) {
  const option = useMemo(() => {
    const rows = wp.rows.filter(r =>
      (filter.tahun === 'all' || r.tahun === Number(filter.tahun)) &&
      (filter.profil === 'all' || r.profil_lokasi === filter.profil) &&
      (filter.wilayah === 'all' || r.wilayah === filter.wilayah)
    );
    const byW = {};
    for (const r of rows) {
      if (!byW[r.wilayah]) byW[r.wilayah] = { omzet: 0, cabang: r.jumlah_cabang, avg: 0 };
      byW[r.wilayah].omzet += r.omzet;
      byW[r.wilayah].cabang = r.jumlah_cabang;
      byW[r.wilayah].avg += r.avg_ticket * r.struk_cnt;
      byW[r.wilayah].struk = (byW[r.wilayah].struk || 0) + r.struk_cnt;
    }
    const arr = Object.entries(byW).map(([w, v]) => ({
      wilayah: w,
      omzet_per_cabang_M: +(v.omzet / v.cabang / 1e9).toFixed(2),
      omzet_M: +(v.omzet / 1e9).toFixed(2),
      cabang: v.cabang,
      avg_ticket: Math.round(v.avg / (v.struk || 1)),
    })).sort((a, b) => a.omzet_per_cabang_M - b.omzet_per_cabang_M);

    const top = arr.length ? arr[arr.length - 1].wilayah : null;
    return {
      tooltip: { trigger: 'item', formatter: p => `${p.name}<br/>Omzet/cabang Rp ${p.value} M<br/>Total Rp ${arr.find(a => a.wilayah === p.name)?.omzet_M ?? ''} M · ${arr.find(a => a.wilayah === p.name)?.cabang ?? ''} cabang` },
      grid: { left: 120, right: 40, top: 24, bottom: 28 },
      xAxis: { type: 'value', axisLabel: { formatter: '{value} M' }, splitLine: { lineStyle: { color: '#E2E8F0' } } },
      yAxis: { type: 'category', data: arr.map(a => a.wilayah), inverse: true, axisLabel: { fontSize: 12 } },
      series: [{
        type: 'bar', barWidth: 22,
        data: arr.map(a => ({ value: a.omzet_per_cabang_M, itemStyle: { color: a.wilayah === top ? '#1B6CA8' : '#8C959F' } })),
        label: { show: true, position: 'right', formatter: '{c} M' },
      }],
      textStyle: { fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" },
    };
  }, [filter]);
  return (
    <section className="chart-card span-5">
      <h2 className="chart-title"><span className="kw-accent">Kalimantan</span> mencatat omzet per cabang tertinggi (Rp 5,46 M · 2012), melampaui Jawa</h2>
      <EChartBox option={option} ariaLabel="Bar horizontal omzet per cabang 2012 per wilayah; Kalimantan tertinggi" />
    </section>
  );
}
