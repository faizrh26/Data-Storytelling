import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeYoyLabel,
  aggregateRegionProductivity,
  aggregateDepartmentMargin,
  selectCategoryGrowth,
  normalizeHourlyHeatmap,
  aggregateCalendarCycle,
  computeProfilePeaks,
  aggregateSankey,
  aggregateProfilShare,
  aggregateTopBranches,
  aggregateTimeSlot,
  aggregateSlotShares,
} from '../src/utils/chartTransforms.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = join(__dirname, '..', 'src', 'data');
const SRC = join(__dirname, '..', 'src');

function load(name, key) {
  const j = JSON.parse(readFileSync(join(DATA, name), 'utf-8'));
  return key ? j[key] : j;
}

describe('computeYoyLabel respects profil_lokasi filter', () => {
  const rows = load('kpi_quarterly.json', 'rows');
  it('filters by profil_lokasi, not undefined profil key', () => {
    const withProfil = computeYoyLabel(rows, { tahun: '2012', wilayah: 'all', profil: 'Perumahan' });
    const tanpaProfil = computeYoyLabel(rows, { tahun: '2012', wilayah: 'all', profil: 'all' });
    assert.match(withProfil, /% YoY/);
    assert.notEqual(withProfil, tanpaProfil);
  });
  it('filters globally by tahun + wilayah', () => {
    const l = computeYoyLabel(rows, { tahun: '2010', wilayah: 'Jawa', profil: 'all' });
    assert.match(l, /% YoY/);
  });
});

describe('aggregateRegionProductivity (ChartRegion)', () => {
  const rows = load('wilayah_profil.json', 'rows');
  it('Kalimantan #1 pada 2012 = 5.46 M/cabang', () => {
    const { arr } = aggregateRegionProductivity(rows, { tahun: '2012', wilayah: 'all', profil: 'all' });
    assert.equal(arr[0].wilayah, 'Kalimantan');
    assert.equal(arr[0].omzet_per_cabang_M, 5.46);
    assert.equal(arr[0].cabang, 5);
  });
  it('sort descending sehingga terbesar di indeks 0', () => {
    const { arr } = aggregateRegionProductivity(rows, { tahun: '2012', wilayah: 'all', profil: 'all' });
    for (let i = 1; i < arr.length; i++) {
      assert.ok(arr[i - 1].omzet_per_cabang_M >= arr[i].omzet_per_cabang_M);
    }
  });
  it('valid saat filter Semua (totalBranchYears membagi total 5 tahun)', () => {
    const { arr } = aggregateRegionProductivity(rows, { tahun: 'all', wilayah: 'all', profil: 'all' });
    assert.ok(arr.length === 5);
    assert.ok(arr[0].omzet_per_cabang_M > 0);
  });
});

describe('aggregateDepartmentMargin (ChartMargin)', () => {
  const rows = load('departemen.json', 'rows');
  it('nama departemen akurat: Makanan Ringan 24.0%, Bahan Pokok & Masak 10.3%', () => {
    const pts = aggregateDepartmentMargin(rows, { tahun: 'all', wilayah: 'all', profil: 'all' });
    const mr = pts.find((p) => p.name === 'Makanan Ringan');
    const bp = pts.find((p) => p.name === 'Bahan Pokok & Masak');
    assert.ok(mr && bp, 'kedua departemen harus ada dengan nama persis dari JSON');
    assert.equal(mr.margin, 24.0);
    assert.equal(bp.margin, 10.3);
    const segar = pts.find((p) => p.name === 'Makanan Segar');
    assert.equal(segar.omzetM, 120.09);
  });
});

describe('selectCategoryGrowth (ChartCategory)', () => {
  const rows = load('kategori_growth.json', 'rows');
  it('Minuman Ringan 2.32x teratas (descending), Mi & Makanan Instan 1.18x terakhir', () => {
    const sel = selectCategoryGrowth(rows);
    assert.equal(sel.length, 10);
    assert.equal(sel[0].nama_kategori, 'Minuman Ringan');
    assert.equal(sel[0].rasio_unit, 2.32);
    assert.equal(sel[sel.length - 1].nama_kategori, 'Mi & Makanan Instan');
    assert.equal(sel[sel.length - 1].rasio_unit, 1.18);
    for (let i = 1; i < sel.length; i++) {
      assert.ok(sel[i - 1].rasio_unit >= sel[i].rasio_unit);
    }
    assert.equal(sel[0].band, 'top');
    assert.equal(sel[sel.length - 1].band, 'bottom');
  });
});

describe('normalizeHourlyHeatmap (profil jam)', () => {
  const rows = load('jam_profil.json', 'hourly');
  it('persentase per profil berjumlah ~100%', () => {
    const { cells } = normalizeHourlyHeatmap(rows, { tahun: 'all', wilayah: 'all', profil: 'all' });
    const sums = {};
    for (const c of cells) sums[c.profil] = (sums[c.profil] || 0) + c.pct;
    assert.equal(Object.keys(sums).length, 6);
    for (const [p, s] of Object.entries(sums)) {
      assert.ok(s >= 99.5 && s <= 100.6, `${p}: ${s}`);
    }
  });
  it('filter single profil hanya menghasilkan profil itu', () => {
    const { cells } = normalizeHourlyHeatmap(rows, { tahun: 'all', wilayah: 'all', profil: 'Wisata' });
    assert.ok(cells.length > 0 && cells.every((c) => c.profil === 'Wisata'));
  });
});

describe('computeProfilePeaks (puncak per profil)', () => {
  const rows = load('jam_profil.json', 'hourly');
  const PROFILES = ['Kampus', 'Kawasan industri', 'Kota komoditas', 'Perkantoran', 'Perumahan', 'Wisata'];
  it('jam puncak: Perkantoran 12, Kawasan industri 18 (7 tie-break), Perumahan 18, Wisata 20, Kampus 20', () => {
    const peaks = computeProfilePeaks(rows, { tahun: 'all', wilayah: 'all', profil: 'all' }, PROFILES);
    assert.equal(peaks.length, 6);
    const byP = Object.fromEntries(peaks.map((p) => [p.profil, p]));
    assert.equal(byP['Perkantoran'].peakJam, 12);
    assert.equal(byP['Perkantoran'].peakPct, 12.8);
    // Kawasan industri 17 vs 18 seri pada 9.9% (raw 18 lebih besar). normalizeHourlyHeatmap membulatkan 1 desimal; tie pada pct diputus raw, dan raw terbesar adalah jam 18.
    assert.equal(byP['Kawasan industri'].peakJam, 18);
    assert.equal(byP['Perumahan'].peakJam, 18);
    assert.equal(byP['Wisata'].peakJam, 20);
    assert.equal(byP['Kampus'].peakJam, 20);
    for (const p of peaks) {
      assert.equal(p.pctByHour.length, 24);
      assert.ok(p.peakPct >= 7.7);
    }
  });
  it('filter single profil hanya 1 panel', () => {
    const peaks = computeProfilePeaks(rows, { tahun: 'all', wilayah: 'all', profil: 'Perkantoran' }, PROFILES);
    assert.equal(peaks.length, 1);
    assert.equal(peaks[0].profil, 'Perkantoran');
  });
});

describe('aggregateCalendarCycle (pola gajian dan hari)', () => {
  const data = load('siklus_kalender.json');
  it('31 nilai domestik dan 7 nilai mingguan dalam Rp juta/hari', () => {
    const { domVals, dowVals } = aggregateCalendarCycle(data, { wilayah: 'all', profil: 'all' });
    assert.equal(domVals.length, 31);
    assert.equal(dowVals.length, 7);
    assert.ok(domVals.every((v) => typeof v === 'number' && v > 0));
    assert.ok(dowVals.every((v) => typeof v === 'number' && v > 0));
  });
  it('puncak tanggal 26-31, bukan 25-28 (dan akhir pekan tidak lebih tinggi)', () => {
    const { domVals, dowVals } = aggregateCalendarCycle(data, { wilayah: 'all', profil: 'all' });
    const peak = Math.max(domVals[25], domVals[26], domVals[27], domVals[28], domVals[29], domVals[30]);
    const early = (domVals[0] + domVals[1] + domVals[2]) / 3;
    assert.ok(peak > early);
    // Jumat (indeks 4 dalam urutan Mon-Sun) tertinggi; Sabtu/Minggu tidak jauh di atas hari kerja
    assert.equal(dowVals[4], Math.max(...dowVals));
    assert.ok(dowVals[6] <= dowVals[4] + 5); // Minggu <= Jumat
  });
});

describe('aggregateSankey 2-level Wilayah -> Departemen', () => {
  const rows = load('departemen.json', 'rows');
  it('nodes hanya Wilayah + Departemen, setiap link punya value >0 dan share menjumlah ~100%', () => {
    const { nodes, links, totalM } = aggregateSankey(rows, { tahun: 'all', wilayah: 'all', profil: 'all' });
    assert.ok(nodes.length >= 10);
    assert.ok(links.length > 0);
    assert.ok(totalM > 0);
    const shareSum = links.reduce((s, l) => s + l.share, 0);
    assert.ok(Math.abs(shareSum - 100) <= 1.5, `shareSum=${shareSum}`);
    assert.ok(links.every(l => l.value > 0));
  });
  it('filter wilayah hanya menghasilkan wilayah itu', () => {
    const { nodes } = aggregateSankey(rows, { tahun: 'all', wilayah: 'Jawa', profil: 'all' });
    const wilayahNodes = nodes.filter(n => n.group === 'Wilayah');
    assert.deepEqual(wilayahNodes.map(n => n.name), ['Jawa']);
  });
});

describe('aggregateProfilShare & aggregateTopBranches (View 2)', () => {
  const rows = load('wilayah_profil.json', 'rows');
  it('share profil menjumlah 100% dan berisi 6 profil', () => {
    const shares = aggregateProfilShare(rows, { tahun: 'all', wilayah: 'all', profil: 'all' });
    assert.equal(shares.length, 6);
    const sum = shares.reduce((s, p) => s + p.share, 0);
    assert.ok(Math.abs(sum - 100) <= 1, `sum=${sum}`);
  });
  it('TopBranches terurut descending dan maks 8', () => {
    const tops = aggregateTopBranches(rows, { tahun: 'all', wilayah: 'all', profil: 'all' }, 8);
    assert.equal(tops.length, 8);
    for (let i = 1; i < tops.length; i++) assert.ok(tops[i - 1].omzet >= tops[i].omzet);
  });
});

describe('aggregateTimeSlot (Gauge interaktif)', () => {
  const rows = load('jam_profil.json', 'hourly');
  it('slot 16-20 lebih besar dari slot 20-23 dan pct valid', () => {
    const a = aggregateTimeSlot(rows, { tahun: 'all', wilayah: 'all', profil: 'all' }, [16, 20]);
    const b = aggregateTimeSlot(rows, { tahun: 'all', wilayah: 'all', profil: 'all' }, [20, 23]);
    assert.ok(a.struk > b.struk, `a=${a.struk} b=${b.struk}`);
    assert.ok(a.pct > 0 && a.pct <= 100);
    assert.ok(a.peakHour >= 16 && a.peakHour < 20);
  });
});

describe('aggregateSlotShares (busur empat blok waktu)', () => {
  const rows = load('jam_profil.json', 'hourly');
  const BLOCKS = [
    { label: '07-11', range: [7, 11] },
    { label: '11-16', range: [11, 16] },
    { label: '16-20', range: [16, 20] },
    { label: '20-23', range: [20, 23] },
  ];
  it('keempat porsi berjumlah 100% dan blok 16-20 terbesar', () => {
    const blocks = aggregateSlotShares(rows, { tahun: 'all', wilayah: 'all', profil: 'all' }, BLOCKS);
    assert.equal(blocks.length, 4);
    const sum = blocks.reduce((s, b) => s + b.share, 0);
    assert.ok(Math.abs(sum - 100) <= 0.2, `sum=${sum}`);
    const peak = blocks.reduce((a, b) => (b.share > a.share ? b : a));
    assert.equal(peak.label, '16-20');
  });
  it('badge delta memakai acuan 25% dan blok sepi bernilai negatif', () => {
    const blocks = aggregateSlotShares(rows, { tahun: 'all', wilayah: 'all', profil: 'all' }, BLOCKS);
    for (const b of blocks) {
      const expect = Number((((b.share - 25) / 25) * 100).toFixed(0));
      assert.equal(b.deltaVsAvg, expect, `${b.label}: share=${b.share}`);
    }
    const malam = blocks.find((b) => b.label === '20-23');
    assert.ok(malam.deltaVsAvg < 0 && malam.busy === false);
    const puncak = blocks.find((b) => b.label === '16-20');
    assert.ok(puncak.deltaVsAvg > 0 && puncak.busy === true);
  });
  it('filter satu profil tetap menghasilkan empat blok dengan jumlah 100%', () => {
    const blocks = aggregateSlotShares(rows, { tahun: 'all', wilayah: 'all', profil: 'Perkantoran' }, BLOCKS);
    const sum = blocks.reduce((s, b) => s + b.share, 0);
    assert.equal(blocks.length, 4);
    assert.ok(Math.abs(sum - 100) <= 0.2, `sum=${sum}`);
    assert.ok(blocks.every((b) => b.struk > 0));
  });
});

describe('anti-slop & dead code scan', () => {
  function walk(dir) {
    let out = [];
    for (const e of readdirSync(dir)) {
      const p = join(dir, e);
      if (statSync(p).isDirectory()) out.push(...walk(p));
      else if (/\.(jsx|js)$/.test(e)) out.push(p);
    }
    return out;
  }
  it('0 em-dash dan 0 referensi dead code di seluruh src', () => {
    const files = walk(SRC);
    assert.ok(files.length > 0);
    const bad = [];
    for (const f of files) {
      const t = readFileSync(f, 'utf-8');
      if (t.includes('—')) bad.push(`${f}: em-dash`);
      for (const token of ['HeaderBar', 'FooterNote', 'CtaStrip', 'CtaStrip2', 'peakText', 'topAll']) {
        // chartTransforms.js sendiri tidak boleh memakai token dead-code kecuali di komentar scan; abaikan imports sesuai rencana
        if (t.includes(token)) bad.push(`${f}: ${token}`);
      }
    }
    // chartTransforms.js murni tidak berisi token dead-code secara desain, jadi harus bersih juga
    assert.deepEqual(bad, []);
  });
});
