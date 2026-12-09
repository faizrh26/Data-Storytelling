import React, { useMemo, useState } from 'react';
import jam from '../../data/jam_profil.json';
import EChartBox from '../EChartBox';
import { aggregateTimeSlot } from '../../utils/chartTransforms';
import { bentoTooltip } from '../../lib/echartsTheme';

const SLOTS = [
  { label: '07-11', range: [7, 11] },
  { label: '11-16', range: [11, 16] },
  { label: '16-20', range: [16, 20] },
  { label: '20-23', range: [20, 23] },
];

export default function ChartPeakGauge({ filter }) {
  const [slotIdx, setSlotIdx] = useState(2);
  const slot = SLOTS[slotIdx];
  const slotData = useMemo(() => aggregateTimeSlot(jam.hourly, filter, slot.range), [filter, slot]);
  const pct = slotData.pct;

  const option = useMemo(() => ({
    series: [{
      type: 'gauge',
      startAngle: 180,
      endAngle: 0,
      min: 0,
      max: 100,
      itemStyle: { borderRadius: 10 },
      progress: {
        show: true,
        width: 16,
        roundCap: true,
        itemStyle: { color: '#2563EB' },
      },
      axisLine: {
        roundCap: true,
        lineStyle: { width: 16, color: [[1, '#DBEAFE']] },
      },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      pointer: { show: false },
      anchor: { show: false },
      title: { show: false },
      detail: {
        valueAnimation: true,
        offsetCenter: [0, '55%'],
        fontSize: 22,
        fontWeight: 700,
        color: '#111827',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        formatter: () => `${pct}%`,
      },
      tooltip: { ...bentoTooltip, trigger: 'item' },
      data: [{ value: pct, name: slot.label }],
    }],
    textStyle: { fontFamily: "'Plus Jakarta Sans', sans-serif" },
  }), [pct, slot]);

  return (
    <section className="chart-card span-5 lg:col-span-4">
      <div className="chart-head">
        <h2 className="chart-title">Puncak Jam Belanja</h2>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3" role="group" aria-label="Pilih slot waktu">
        {SLOTS.map((s, i) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setSlotIdx(i)}
            aria-pressed={slotIdx === i}
            className={`min-h-7 px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums ${slotIdx === i ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <EChartBox option={option} height={160} ariaLabel="Gauge setengah lingkaran persen struk pada slot waktu terpilih" />
      <p className="text-center text-sm font-bold text-ink tabular-nums">{slotData.slotLabel} · {slotData.strukLabel} struk</p>
      <p className="text-center text-xs text-muted tabular-nums">{pct}% dari total struk · puncak {String(slotData.peakHour).padStart(2, '0')}.00</p>
    </section>
  );
}
