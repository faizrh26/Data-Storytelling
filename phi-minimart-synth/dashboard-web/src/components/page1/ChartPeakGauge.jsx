import React, { useMemo, useState } from 'react';
import jam from '../../data/jam_profil.json';
import EChartBox from '../EChartBox';
import { aggregateSlotShares } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const SLOTS = [
  { label: '07-11', range: [7, 11], tone: 'Sepi', color: '#93C5FD' },
  { label: '11-16', range: [11, 16], tone: 'Sedang', color: '#F59E0B' },
  { label: '16-20', range: [16, 20], tone: 'Puncak ramai', color: '#EF4444' },
  { label: '20-23', range: [20, 23], tone: 'Malam', color: '#6366F1' },
];

export default function ChartPeakGauge({ filter }) {
  const [slotIdx, setSlotIdx] = useState(2);
  const blocks = useMemo(
    () => aggregateSlotShares(jam.hourly, filter, SLOTS).map((b, i) => ({ ...b, color: SLOTS[i].color, tone: SLOTS[i].tone })),
    [filter]
  );
  const slot = blocks[slotIdx];
  const sign = slot.deltaVsAvg > 0 ? '+' : '';
  const badgeBg = slot.busy ? `${slot.color}1F` : '#F1F5F9';
  const badgeFg = slot.busy ? slot.color : '#64748B';

  const option = useMemo(() => ({
    tooltip: {
      ...bentoTooltip,
      trigger: 'item',
      formatter: (p) => {
        const b = blocks.find((x) => x.label === p.name);
        if (!b) return p.name;
        return `${b.label} · ${b.tone}<br/>${b.share}% · ${b.strukLabel} transaksi`;
      },
    },
    series: [{
      type: 'pie',
      startAngle: 180,
      endAngle: 360,
      center: ['50%', '68%'],
      radius: ['64%', '92%'],
      padAngle: 4,
      clockwise: true,
      itemStyle: { borderRadius: 6 },
      label: { show: false },
      emphasis: { scale: true, scaleSize: 4 },
      data: blocks.map((b, i) => ({
        name: b.label,
        value: b.share,
        itemStyle: { color: b.color, opacity: i === slotIdx ? 1 : 0.35 },
      })),
    }],
    graphic: [{
      type: 'text',
      left: 'center',
      top: '44%',
      style: { text: `${slot.share}%`, textAlign: 'center', fill: '#111827', font: '800 24px Plus Jakarta Sans, sans-serif', lineHeight: 28 },
    }, {
      type: 'text',
      left: 'center',
      top: '56%',
      style: { text: `${slot.strukLabel} transaksi · ${slot.label}`, textAlign: 'center', fill: '#6B7280', font: '600 11px Plus Jakarta Sans, sans-serif' },
    }],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
  }), [blocks, slotIdx, slot]);

  return (
    <section className="chart-card span-4 lg:col-span-4 flex flex-col min-h-0 h-full">
      <div className="chart-head">
        <h2 className="chart-title">Puncak Jam Belanja</h2>
        <div className="flex flex-wrap gap-1 justify-end shrink-0" role="group" aria-label="Pilih slot waktu">
          {blocks.map((b, i) => {
            const on = slotIdx === i;
            return (
              <button
                key={b.label}
                type="button"
                onClick={() => setSlotIdx(i)}
                aria-pressed={on}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold tabular-nums border transition-colors ${on ? 'text-white border-transparent' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                style={on ? { backgroundColor: b.color } : undefined}
              >
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: on ? '#FFFFFF' : b.color }} />
                {b.label}
              </button>
            );
          })}
        </div>
      </div>
      <EChartBox option={option} fill ariaLabel={`Donut setengah lingkaran empat blok waktu, blok terpilih ${slot.label} sebesar ${slot.share}% atau ${sign}${slot.deltaVsAvg}% terhadap rata-rata 25%`} />
      <div className="flex items-center justify-center gap-2 mt-1 mb-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums" style={{ backgroundColor: badgeBg, color: badgeFg }}>
          {sign}{slot.deltaVsAvg}% vs rata-rata {slot.baseline}%
        </span>
      </div>
    </section>
  );
}
