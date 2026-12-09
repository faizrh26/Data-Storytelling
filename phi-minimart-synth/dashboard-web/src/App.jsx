import React, { useState } from 'react';
import meta from './data/meta.json';
import ActionStrip from './components/ActionStrip';
import Page1Overview from './components/page1/Page1Overview';
import Page2Trends from './components/page2/Page2Trends';
import ChartExpansion from './components/page1/ChartExpansion';
import ChartRegion from './components/page1/ChartRegion';
import ChartSankey from './components/page1/ChartSankey';
import ChartPeakGauge from './components/page1/ChartPeakGauge';
import ChartMargin from './components/page1/ChartMargin';
import ChartCategory from './components/page1/ChartCategory';
import ChartCalendarCycle from './components/page2/ChartCalendarCycle';
import ChartHourHeatmap from './components/page2/ChartHourHeatmap';
import ChartHolidayCurves from './components/page2/ChartHolidayCurves';
import ChartSeasonality from './components/page2/ChartSeasonality';

const VIEWS = [
  { id: 'ringkasan', label: 'Ringkasan & Tren', sub: 'KPI, Ekspansi, Jam Puncak, Gajian' },
  { id: 'alur', label: 'Alur Omzet & Wilayah', sub: 'Wilayah per cabang' },
  { id: 'kategori', label: 'Kategori & Musiman', sub: 'Margin, Kategori, Hari Raya, Musiman' },
];

const TA = [{ v: 'all', label: 'Semua' }, ...meta.tahun.map(t => ({ v: String(t), label: String(t) }))];
const WA = [{ v: 'all', label: 'Semua' }, ...meta.wilayah.map(w => ({ v: w, label: w }))];
const PR = [{ v: 'all', label: 'Semua' }, ...meta.profil_lokasi.map(p => ({ v: p, label: p }))];
const KUARTAL = ['Semua', 'Q1', 'Q2', 'Q3', 'Q4'];
const KATEGORI = ['Semua', 'Makanan Ringan', 'Bahan Pokok & Masak', 'Makanan Segar', 'Minuman Ringan', 'Rokok'];

function Pill({ label, active, onClick, title }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap tabular-nums transition-colors ${active ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
    >
      {label}
    </button>
  );
}

function FilterPanel({ filter, setFilter, kuartal, setKuartal, kategori, setKategori, activeCount, onReset }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 shadow-[0_1px_3px_rgba(16,24,40,0.04)]" role="region" aria-label="Filter dashboard">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-2">Tahun</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih tahun">
            {TA.map(o => (
              <Pill key={o.v} label={o.label} active={filter.tahun === o.v} onClick={() => setFilter((f) => ({ ...f, tahun: o.v }))} />
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-2">Bulan / Kuartal</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih kuartal (visual)">
            {KUARTAL.map(q => (
              <Pill key={q} label={q} active={kuartal === q} onClick={() => setKuartal(q)} title={q === 'Semua' ? 'Semua kuartal' : 'Visual saja, belum terhubung ke data'} />
            ))}
          </div>
          <p className="text-[11px] text-muted mt-1.5 tabular-nums">Visual saja, belum terhubung ke data kuartal.</p>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-2">Wilayah</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih wilayah">
            {WA.map(o => (
              <Pill key={o.v} label={o.label} active={filter.wilayah === o.v} onClick={() => setFilter((f) => ({ ...f, wilayah: o.v }))} />
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-2">Profil Lokasi &amp; Kategori</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih profil lokasi">
            {PR.map(o => (
              <Pill key={o.v} label={o.label} active={filter.profil === o.v} onClick={() => setFilter((f) => ({ ...f, profil: o.v }))} />
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 mt-1.5" role="group" aria-label="Pilih kategori (visual)">
            {KATEGORI.map(k => (
              <Pill key={k} label={k} active={kategori === k} onClick={() => setKategori(k)} title="Visual saja, belum terhubung ke data departemen" />
            ))}
          </div>
          <p className="text-[11px] text-muted mt-1.5 tabular-nums">Kategori visual saja, belum terhubung ke data departemen.</p>
        </div>
      </div>
      <div className="flex items-center gap-2 mt-4">
        <span className="text-xs text-muted tabular-nums">Filter aktif: {activeCount}/3 (Tahun, Wilayah, Profil)</span>
        <button
          type="button"
          onClick={onReset}
          className="ml-auto min-h-9 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-border bg-card text-ink hover:bg-gray-50"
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
  const [kuartal, setKuartal] = useState('Semua');
  const [kategori, setKategori] = useState('Semua');
  const activeCount = (filter.tahun !== 'all' ? 1 : 0) + (filter.wilayah !== 'all' ? 1 : 0) + (filter.profil !== 'all' ? 1 : 0);

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans tabular-nums">
      <header className="bg-card border-b border-border px-6 py-3.5 sticky top-0 z-20">
        <div className="max-w-[1280px] mx-auto flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <button type="button" className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center" aria-label="Menu">
              <span className="grid grid-cols-3 gap-[3px]" aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (<span key={i} className="w-[3px] h-[3px] rounded-full bg-ink" />))}
              </span>
            </button>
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
                className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${view === v.id ? 'bg-card text-ink shadow-[0_1px_3px_rgba(16,24,40,0.08)]' : 'text-muted hover:text-ink'}`}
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
            className="min-h-9 px-4 py-1.5 rounded-full text-xs font-semibold border border-border bg-card text-ink hover:bg-gray-50 inline-flex items-center gap-2"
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
            kuartal={kuartal}
            setKuartal={setKuartal}
            kategori={kategori}
            setKategori={setKategori}
            activeCount={activeCount}
            onReset={() => { setFilter({ tahun: 'all', wilayah: 'all', profil: 'all' }); setKuartal('Semua'); setKategori('Semua'); }}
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
