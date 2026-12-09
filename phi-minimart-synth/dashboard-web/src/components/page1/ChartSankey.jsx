import React, { useMemo } from 'react';
import dep from '../../data/departemen.json';
import EChartBox from '../EChartBox';
import { aggregateSankey } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const PALETTE = ['#2563EB', '#7C3AED', '#10B981', '#F59E0B', '#06B6D4', '#EF4444'];

export default function ChartSankey({ filter }) {
  const sankey = useMemo(() => aggregateSankey(dep.rows, filter), [filter]);
  const option = useMemo(() => {
    const nameColor = {};
    sankey.nodes.forEach((n, i) => { nameColor[n.name] = PALETTE[i % PALETTE.length]; });
    const nodes = sankey.nodes.map(n => ({
      name: n.name,
      itemStyle: { color: nameColor[n.name], borderColor: '#FFFFFF', borderWidth: 1 },
      label: { formatter: `{b} ${n.share}% · Rp ${n.omzetM} M` },
      value: n.omzetM,
    }));
    const links = sankey.links.map(l => ({
      source: l.source, target: l.target, value: l.value,
      lineStyle: { color: nameColor[l.source], opacity: 0.28 },
      label: { show: false },
    }));
    return {
      backgroundColor: 'transparent',
      tooltip: {
        ...bentoTooltip,
        trigger: 'item',
        formatter: (p) => {
          if (p.dataType === 'node') {
            const node = sankey.nodes.find(n => n.name === p.name);
            const val = node ? node.omzetM : (p.value ?? 0);
            return `${p.name}<br/>Rp ${Number(val).toFixed(2)} M`;
          }
          const v = Number(p.value ?? 0);
          return `${p.data.source} -> ${p.data.target}<br/>Rp ${v.toFixed(2)} M`;
        },
      },
      series: [{
        type: 'sankey',
        right: '30%',
        left: '2%',
        layoutIterations: 32,
        emphasis: { focus: 'adjacency' },
        data: nodes,
        links,
        lineStyle: { curveness: 0.5, opacity: 0.28 },
        itemStyle: { borderWidth: 1, borderColor: '#FFFFFF' },
        label: { color: '#111827', fontSize: 11, fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 600 },
      }],
      textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#111827' },
    };
  }, [sankey]);

  return (
    <section className="chart-card span-7 lg:col-span-7">
      <div className="chart-head">
        <h2 className="chart-title">Distribusi Omzet per Daerah &amp; Kategori</h2>
        <p className="text-xs text-gray-500 mt-1">Jawa dan kategori makanan segar menyumbang porsi omzet terbesar</p>
      </div>
      <EChartBox option={option} height={240} ariaLabel="Diagram Sankey 2 level dari Wilayah ke Departemen dengan share persentase" />
    </section>
  );
}
