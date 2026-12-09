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
    }));
    const links = sankey.links.map(l => ({
      source: l.source, target: l.target, value: l.value,
      lineStyle: { color: nameColor[l.source], opacity: 0.35 },
      label: { show: false },
    }));
    return {
      ...bentoTooltip,
      tooltip: { ...bentoTooltip, trigger: 'item', formatter: (p) => p.dataType === 'node' ? `${p.name}<br/>Rp ${p.data.value ?? '-'} M` : `${p.data.source} -> ${p.data.target}<br/>Rp ${p.data.value} M` },
      series: [{
        type: 'sankey',
        layoutIterations: 32,
        emphasis: { focus: 'adjacency' },
        data: nodes,
        links,
        lineStyle: { curveness: 0.5, opacity: 0.5 },
        itemStyle: { borderWidth: 1, borderColor: '#FFFFFF' },
        label: { color: '#111827', fontSize: 11, fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 600 },
        tooltip: { ...bentoTooltip, trigger: 'item' },
      }],
      textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
    };
  }, [sankey]);

  return (
    <section className="chart-card span-12 lg:col-span-12">
      <div className="chart-head">
        <h2 className="chart-title">Alur Omzet 2-Level: Wilayah ke Departemen</h2>
        <span className="scope-badge">Total Rp {sankey.totalM} M</span>
      </div>
      <EChartBox option={option} height={360} ariaLabel="Diagram Sankey 2 level dari Wilayah ke Departemen dengan share persentase" />
    </section>
  );
}
