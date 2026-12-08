import React, { useState } from 'react';
import meta from './data/meta.json';
import ActionStrip from './components/ActionStrip';
import Page1Overview from './components/page1/Page1Overview';
import Page2Trends from './components/page2/Page2Trends';

const TA = [{ v: 'all', label: 'Semua tahun (2008-2012)' }, ...meta.tahun.map(t => ({ v: String(t), label: String(t) }))];
const WA = [{ v: 'all', label: 'Semua wilayah' }, ...meta.wilayah.map(w => ({ v: w, label: w }))];
const PR = [{ v: 'all', label: 'Semua profil lokasi' }, ...meta.profil_lokasi.map(p => ({ v: p, label: p }))];

export default function App() {
  const [filter, setFilter] = useState({ tahun: 'all', wilayah: 'all', profil: 'all' });
  const hasActiveFilter = filter.tahun !== 'all' || filter.wilayah !== 'all' || filter.profil !== 'all';
  return (
    <div className="page">
      <div className="filterbar" role="region" aria-label="Filter dashboard">
        <label>Tahun
          <select value={filter.tahun} onChange={e => setFilter({ ...filter, tahun: e.target.value })}>
            {TA.map(o => <option key={o.v} value={o.v}>{o.label}</option>)}
          </select>
        </label>
        <label>Wilayah
          <select value={filter.wilayah} onChange={e => setFilter({ ...filter, wilayah: e.target.value })}>
            {WA.map(o => <option key={o.v} value={o.v}>{o.label}</option>)}
          </select>
        </label>
        <label>Profil Lokasi
          <select value={filter.profil} onChange={e => setFilter({ ...filter, profil: e.target.value })}>
            {PR.map(o => <option key={o.v} value={o.v}>{o.label}</option>)}
          </select>
        </label>
        {hasActiveFilter && (
          <button className="btn-reset" onClick={() => setFilter({ tahun: 'all', wilayah: 'all', profil: 'all' })}>Reset filter</button>
        )}
      </div>

      <main>
        <Page1Overview filter={filter} />
        <Page2Trends filter={filter} />
        <ActionStrip />
      </main>
    </div>
  );
}
