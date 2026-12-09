import React, { useMemo, useState } from 'react';
import jam from '../../data/jam_profil.json';
import { aggregateSlotShares } from '../../utils/chartTransforms';

// Empat blok waktu dengan warna intensitas lalu lintas belanja.
const SLOTS = [
  { label: '07-11', range: [7, 11], tone: 'Sepi', color: '#93C5FD' },
  { label: '11-16', range: [11, 16], tone: 'Sedang', color: '#F59E0B' },
  { label: '16-20', range: [16, 20], tone: 'Puncak ramai', color: '#EF4444' },
  { label: '20-23', range: [20, 23], tone: 'Malam', color: '#6366F1' },
];

const W = 320;
const H = 196;
const CX = 160;
const CY = 162;
const R = 116;
const GAP_DEG = 2.5;

function polar(r, deg) {
  const rad = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(rad), CY - r * Math.sin(rad)];
}

function arcPath(r, startDeg, endDeg) {
  const [x0, y0] = polar(r, startDeg);
  const [x1, y1] = polar(r, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

export default function ChartPeakGauge({ filter }) {
  const [slotIdx, setSlotIdx] = useState(2);
  const blocks = useMemo(
    () => aggregateSlotShares(jam.hourly, filter, SLOTS).map((b, i) => ({ ...b, color: SLOTS[i].color, tone: SLOTS[i].tone })),
    [filter]
  );
  const slot = blocks[slotIdx];

  // Busur selalu penuh: porsi tiap blok diskalakan ke 100% keempat blok.
  const segments = useMemo(() => {
    let cursor = 180;
    return blocks.map((b, i) => {
      const span = (b.share / 100) * (180 - GAP_DEG * (blocks.length - 1));
      const start = cursor;
      const end = cursor - span;
      cursor = end - GAP_DEG;
      return { ...b, index: i, start, end };
    });
  }, [blocks]);

  const sign = slot.deltaVsAvg > 0 ? '+' : '';
  const badgeBg = slot.busy ? `${slot.color}1F` : '#F1F5F9';
  const badgeFg = slot.busy ? slot.color : '#64748B';

  return (
    <section className="chart-card span-5 lg:col-span-4">
      <div className="chart-head">
        <h2 className="chart-title">Puncak Jam Belanja</h2>
        <span className="scope-badge">blok 07-23</span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3" role="group" aria-label="Pilih slot waktu">
        {blocks.map((b, i) => {
          const on = slotIdx === i;
          return (
            <button
              key={b.label}
              type="button"
              onClick={() => setSlotIdx(i)}
              aria-pressed={on}
              className={`inline-flex items-center gap-1.5 min-h-7 px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums border transition-colors ${on ? 'text-white border-transparent' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
              style={on ? { backgroundColor: b.color } : undefined}
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: on ? '#FFFFFF' : b.color }}
              />
              {b.label}
            </button>
          );
        })}
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Busur setengah lingkaran porsi struk empat blok waktu, blok terpilih ${slot.label} sebesar ${slot.share}% atau ${sign}${slot.deltaVsAvg}% terhadap rata-rata 25%`}
      >
        <path d={arcPath(R, 180, 0)} fill="none" stroke="#F1F5F9" strokeWidth={26} strokeLinecap="round" />
        {segments.map((seg) => {
          const on = seg.index === slotIdx;
          // Ketebalan mengikuti intensitas blok: puncak selalu paling tebal.
          const base = seg.tone === 'Puncak ramai' ? 24 : seg.tone === 'Sedang' ? 16 : 13;
          return (
            <path
              key={seg.label}
              d={arcPath(R, seg.start, seg.end)}
              fill="none"
              stroke={seg.color}
              strokeWidth={on ? base + 4 : base}
              strokeLinecap="round"
              opacity={on ? 1 : 0.45}
            />
          );
        })}

        <text x={CX} y={CY - 46} textAnchor="middle" fontSize="30" fontWeight="700" fill="#111827" fontFamily="'Plus Jakarta Sans', sans-serif">
          {slot.share}%
        </text>
        <text x={CX} y={CY - 24} textAnchor="middle" fontSize="11" fontWeight="600" fill="#6B7280" fontFamily="'Plus Jakarta Sans', sans-serif">
          dari struk blok 07-23
        </text>
        <text x={CX} y={CY - 4} textAnchor="middle" fontSize="11" fill="#6B7280" fontFamily="'Plus Jakarta Sans', sans-serif">
          {slot.tone} · puncak {String(slot.peakHour).padStart(2, '0')}.00
        </text>
      </svg>

      <div className="flex items-center justify-center gap-2 -mt-1">
        <span
          className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tabular-nums"
          style={{ backgroundColor: badgeBg, color: badgeFg }}
        >
          {sign}{slot.deltaVsAvg}% vs rata-rata {slot.baseline}%
        </span>
        <span className="text-xs text-muted tabular-nums">{slot.strukLabel} struk</span>
      </div>
    </section>
  );
}
