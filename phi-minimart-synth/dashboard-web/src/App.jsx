import React, { useState } from 'react';
import meta from './data/meta.json';
import ActionStrip from './components/ActionStrip';
import Page1Overview from './components/page1/Page1Overview';
import ChartExpansion from './components/page1/ChartExpansion';
import ChartRegion from './components/page1/ChartRegion';
import ChartSankey from './components/page1/ChartSankey';
import ChartPeakGauge from './components/page1/ChartPeakGauge';
import ChartProfilShare from './components/page1/ChartProfilShare';
import ChartTopBranches from './components/page1/ChartTopBranches';
import ChartMargin from './components/page1/ChartMargin';
import ChartCategory from './components/page1/ChartCategory';
import ChartCalendarCycle from './components/page2/ChartCalendarCycle';
import ChartHourHeatmap from './components/page2/ChartHourHeatmap';
import ChartHolidayCurves from './components/page2/ChartHolidayCurves';
import ChartSeasonality from './components/page2/ChartSeasonality';

const VIEWS = [
  { id: 'ringkasan', label: 'Ringkasan & Tren', sub: 'KPI, Ekspansi, Jam Puncak, Gajian' },
  { id: 'alur', label: 'Alur Omzet & Wilayah', sub: 'Sankey, Wilayah, Profil, Top 8 Cabang' },
  { id: 'kategori', label: 'Kategori & Musiman', sub: 'Margin, Kategori, Hari Raya, Musiman' },
];

const TA = [{ v: 'all', label: 'Semua' }, ...meta.tahun.map(t => ({ v: String(t), label: String(t) }))];
const WA = [{ v: 'all', label: 'Semua' }, ...meta.wilayah.map(w => ({ v: w, label: w }))];
const PR = [{ v: 'all', label: 'Semua' }, ...meta.profil_lokasi.map(p => ({ v: p, label: p }))];

function Pill({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap tabular-nums transition-colors ${active ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
    >
      {label}
    </button>
  );
}

function FilterPanel({ filter, setFilter, activeCount, onReset }) {
  const groups = [
    { label: 'Tahun', opts: TA, value: filter.tahun, onPick: (v) => setFilter((f) => ({ ...f, tahun: v })) },
    { label: 'Wilayah', opts: WA, value: filter.wilayah, onPick: (v) => setFilter((f) => ({ ...f, wilayah: v })) },
    { label: 'Profil Lokasi', opts: PR, value: filter.profil, onPick: (v) => setFilter((f) => ({ ...f, profil: v })) },
  ];
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-[0_1px_3px_rgba(16,24,40,0.04)]" role="region" aria-label="Filter dashboard">
      <div className="space-y-3">
        {groups.map(g => (
          <div key={g.label} className="flex items-start gap-4 flex-wrap">
            <p className="text-[11px] font-semibold text-muted uppercase tracking-[0.08em] w-32 shrink-0 pt-2">{g.label}</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Pilih ${g.label}`}>
              {g.opts.map(o => (
                <Pill key={o.v} label={o.label} active={g.value === o.v} onClick={() => g.onPick(o.v)} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-4">
        <span className="text-xs text-muted tabular-nums">Filter aktif: {activeCount}/3 (Tahun, Wilayah, Profil)</span>
        <button
          type="button"
          onClick={onReset}
          className="ml-auto min-h-9 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-gray-200 bg-white text-ink hover:bg-gray-50"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [filter, setFilter] = useState({ tahun: 'all', wilayah: 'all', profil: 'all' });
  const [view, setView] = useState('ringkasan');
  const [filterOpen, setFilterOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeCount = (filter.tahun !== 'all' ? 1 : 0) + (filter.wilayah !== 'all' ? 1 : 0) + (filter.profil !== 'all' ? 1 : 0);

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans tabular-nums">
      <header className="bg-white border-b border-gray-200 px-6 py-3.5 sticky top-0 z-20">
        <div className="max-w-[1280px] mx-auto flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-3 relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Menu tema"
              className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 grid grid-cols-3 place-items-center p-2.5"
            >
              <span className="grid grid-cols-3 gap-1 place-items-center" aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (<span key={i} className="w-1 h-1 rounded-full bg-gray-800" />))}
              </span>
            </button>
            {menuOpen && (
              <div className="absolute left-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-lg border border-gray-200 p-1.5 z-30">
                {VIEWS.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => { setView(v.id); setMenuOpen(false); }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 ${view === v.id ? 'bg-gray-900 text-white' : 'text-ink hover:bg-gray-50'}`}
                  >
                    <span className="text-[11px] tabular-nums opacity-60">{i + 1}.</span> {v.label}
                  </button>
                ))}
              </div>
            )}
            <div>
              <p className="text-sm font-bold leading-tight">PHI Minimart - Sales Dashboard</p>
              <p className="text-xs text-muted tabular-nums">2008-2012 · 30 Cabang</p>
            </div>
          </div>

          <nav className="flex bg-gray-100 p-1 rounded-full mx-auto" aria-label="Pilih view">
            {VIEWS.map(v => (
              <button
                key={v.id}
                type="button"
                onClick={() => setView(v.id)}
                aria-current={view === v.id ? 'page' : undefined}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${view === v.id ? 'bg-white text-ink shadow-[0_1px_3px_rgba(16,24,40,0.08)]' : 'text-muted hover:text-ink'}`}
                title={v.sub}
              >
                {v.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            aria-expanded={filterOpen}
            className="min-h-9 px-4 py-1.5 rounded-full text-xs font-semibold border border-gray-200 bg-white text-ink hover:bg-gray-50 inline-flex items-center gap-2"
          >
            Filter Data
            {activeCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-primary text-white text-[11px] tabular-nums">{activeCount}</span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-[1280px] mx-auto px-6 py-6">
        {filterOpen && (
          <FilterPanel
            filter={filter}
            setFilter={setFilter}
            activeCount={activeCount}
            onReset={() => setFilter({ tahun: 'all', wilayah: 'all', profil: 'all' })}
          />
        )}

        {view === 'ringkasan' && (
          <>
            <Page1Overview filter={filter} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 mt-4">
              <ChartPeakGauge filter={filter} />
              <ChartExpansion filter={filter} />
              <ChartCalendarCycle filter={filter} />
              <ChartHourHeatmap filter={filter} />
            </div>
          </>
        )}

        {view === 'alur' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 mt-4">
            <ChartSankey filter={filter} />
            <ChartRegion filter={filter} />
            <ChartProfilShare filter={filter} />
            <ChartTopBranches filter={filter} />
          </div>
        )}

        {view === 'kategori' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 mt-4">
            <ChartMargin filter={filter} />
            <ChartCategory filter={filter} />
            <ChartHolidayCurves filter={filter} />
            <ChartSeasonality filter={filter} />
            <ActionStrip />
          </div>
        )}
      </main>
    </div>
  );
}
