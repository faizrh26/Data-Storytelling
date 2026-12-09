import React, { useState, useEffect, useRef } from 'react';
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
import ChartPayday from './components/page1/ChartPayday';
import ChartWeekday from './components/page1/ChartWeekday';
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

function GridIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="shrink-0">
      <circle cx="2.5" cy="2.5" r="1.5" />
      <circle cx="8" cy="2.5" r="1.5" />
      <circle cx="13.5" cy="2.5" r="1.5" />
      <circle cx="2.5" cy="8" r="1.5" />
      <circle cx="8" cy="8" r="1.5" />
      <circle cx="13.5" cy="8" r="1.5" />
      <circle cx="2.5" cy="13.5" r="1.5" />
      <circle cx="8" cy="13.5" r="1.5" />
      <circle cx="13.5" cy="13.5" r="1.5" />
    </svg>
  );
}

function FilterSelect({ label, opts, value, onChange }) {
  return (
    <label className="inline-flex items-center gap-1.5 min-h-8 pl-3 pr-2 py-1 rounded-full bg-gray-100 text-xs font-semibold text-gray-700">
      {label}:
      <select
        aria-label={`Filter ${label}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-xs font-semibold text-ink outline-none cursor-pointer tabular-nums"
      >
        {opts.map((o) => (
          <option key={o.v} value={o.v}>{o.label}</option>
        ))}
      </select>
    </label>
  );
}

export default function App() {
  const [filter, setFilter] = useState({ tahun: 'all', wilayah: 'all', profil: 'all' });
  const [view, setView] = useState('ringkasan');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const activeCount = (filter.tahun !== 'all' ? 1 : 0) + (filter.wilayah !== 'all' ? 1 : 0) + (filter.profil !== 'all' ? 1 : 0);
  const activeView = VIEWS[Math.max(0, VIEWS.findIndex((v) => v.id === view))];

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    const onClick = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans tabular-nums">
      <header className="bg-white border-b border-gray-200 px-4 py-2 sticky top-0 z-20">
        <div className="max-w-[1440px] mx-auto flex items-center gap-3 flex-wrap">
          <div ref={menuRef} className="relative min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              aria-label="Menu tema"
              className="flex items-center gap-2.5 min-w-0 max-w-[320px] h-10 px-2.5 rounded-xl hover:bg-gray-100 text-ink"
            >
              <span className="w-9 h-9 rounded-xl bg-gray-100 shrink-0 flex items-center justify-center">
                <GridIcon />
              </span>
              <span className="min-w-0 truncate text-sm font-bold leading-tight text-left">
                PHI Minimart · {activeView.label}
                <span aria-hidden="true" className="text-muted text-[11px] font-semibold ml-1">▾</span>
              </span>
            </button>
            {menuOpen && (
              <div role="menu" aria-label="Pilih tema" className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-lg border border-gray-200 p-1.5 z-30">
                {VIEWS.map((v, i) => {
                  const on = view === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={on}
                      onClick={() => { setView(v.id); setMenuOpen(false); }}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-start gap-2.5 ${on ? 'bg-gray-900 text-white' : 'text-ink hover:bg-gray-50'}`}
                    >
                      <span className="text-[11px] tabular-nums opacity-60 mt-0.5">{i + 1}.</span>
                      <span className="min-w-0">
                        <span className="block text-xs font-semibold">{v.label}</span>
                        <span className={`block text-[11px] ${on ? 'text-white/70' : 'text-muted'}`}>{v.sub}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="hidden sm:inline text-xs text-muted tabular-nums shrink-0">2008-2012 · 30 Cabang</span>

          <div className="ml-auto flex items-center gap-2 flex-wrap" role="group" aria-label="Filter dashboard">
            <FilterSelect label="Tahun" opts={TA} value={filter.tahun} onChange={(v) => setFilter((f) => ({ ...f, tahun: v }))} />
            <FilterSelect label="Wilayah" opts={WA} value={filter.wilayah} onChange={(v) => setFilter((f) => ({ ...f, wilayah: v }))} />
            <FilterSelect label="Profil" opts={PR} value={filter.profil} onChange={(v) => setFilter((f) => ({ ...f, profil: v }))} />
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => setFilter({ tahun: 'all', wilayah: 'all', profil: 'all' })}
                aria-label={`Reset filter, ${activeCount} aktif`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 bg-white text-ink hover:bg-gray-50"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7" />
                  <path d="M3 4v5h5" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-[1440px] mx-auto px-4 py-3">
        {view === 'ringkasan' && (
          <>
            <Page1Overview filter={filter} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 mt-3">
              <ChartPeakGauge filter={filter} />
              <ChartExpansion filter={filter} />
              <ChartPayday filter={filter} />
              <ChartWeekday filter={filter} />
            </div>
          </>
        )}

        {view === 'alur' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3">
            <ChartSankey filter={filter} />
            <ChartProfilShare filter={filter} />
            <ChartRegion filter={filter} />
            <ChartTopBranches filter={filter} />
          </div>
        )}

        {view === 'kategori' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3">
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
