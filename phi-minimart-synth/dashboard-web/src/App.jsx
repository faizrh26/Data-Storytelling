import React, { useState } from 'react';
import meta from './data/meta.json';
import FooterNote from './components/FooterNote';
import HeaderBar from './components/HeaderBar';
import Page1Overview from './components/page1/Page1Overview';
import Page2Trends from './components/page2/Page2Trends';

const TA = [{ v: 'all', label: 'Semua tahun (2008–2012)' }, ...meta.tahun.map(t => ({ v: String(t), label: String(t) }))];
const WA = [{ v: 'all', label: 'Semua wilayah' }, ...meta.wilayah.map(w => ({ v: w, label: w }))];
const PR = [{ v: 'all', label: 'Semua profil lokasi' }, ...meta.profil_lokasi.map(p => ({ v: p, label: p }))];

export default function App() {
  const [page, setPage] = useState('page1');
  const [filter, setFilter] = useState({ tahun: 'all', wilayah: 'all', profil: 'all' });
  const hasActiveFilter = filter.tahun !== 'all' || filter.wilayah !== 'all' || filter.profil !== 'all';
  return (
    <div className="page">
      <header>
        <div className="topbar">
          <div>
            <h1 className="title">Dashboard Penjualan PHIMart 2008 – 2012</h1>
            <p className="subtitle">Ekspansi cabang jadi pendorong utama omzet — margin 2013 bergantung pada kombinasi produk &amp; jam layanan. Dataset sintetis PHI Minimart.</p>
          </div>
          <nav className="tabs" role="tablist" aria-label="Halaman dashboard">
            <button className="tab" role="tab" aria-selected={page === 'page1'} onClick={() => setPage('page1')}>1. Pendapatan &amp; Pendorong</button>
            <button className="tab" role="tab" aria-selected={page === 'page2'} onClick={() => setPage('page2')}>2. Tren Waktu &amp; Musiman</button>
          </nav>
        </div>
        <div className="filterbar" aria-label="Filter global">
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
            <button className="tab" onClick={() => setFilter({ tahun: 'all', wilayah: 'all', profil: 'all' })}>Reset filter</button>
          )}
        </div>
      </header>

      <main>
        {page === 'page1' ? <Page1Overview filter={filter} /> : <Page2Trends filter={filter} />}
      </main>

      <FooterNote />
    </div>
  );
}
