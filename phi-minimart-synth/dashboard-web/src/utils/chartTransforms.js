// Chart transforms murni untuk pengujian otomatis (tanpa React/ECharts).
// Semua fungsi menerima baris JSON mentah + filter global { tahun, wilayah, profil }.

export function aggregateSankey(rows, filter) {
  const f = (r) => matchesFilter(r, filter);
  const byKey = {};
  for (const r of rows.filter(f)) {
    const key = `${r.wilayah}|${r.nama_departemen}`;
    byKey[key] = (byKey[key] || 0) + (r.omzet || 0);
  }
  const entries = Object.entries(byKey).map(([k, v]) => {
    const [wilayah, departemen] = k.split('|');
    return { wilayah, departemen, omzet: v, omzetM: +(v / 1e9).toFixed(2) };
  }).sort((a, b) => b.omzet - a.omzet);
  const total = entries.reduce((s, e) => s + e.omzet, 0) || 1;
  const nodesMap = new Map();
  const links = [];
  for (const e of entries) {
    if (!nodesMap.has(e.wilayah)) nodesMap.set(e.wilayah, { name: e.wilayah, group: 'Wilayah', total: 0 });
    if (!nodesMap.has(e.departemen)) nodesMap.set(e.departemen, { name: e.departemen, group: 'Departemen', total: 0 });
    nodesMap.get(e.wilayah).total += e.omzet;
    nodesMap.get(e.departemen).total += e.omzet;
    links.push({ source: e.wilayah, target: e.departemen, value: +(e.omzet / 1e9).toFixed(2), share: +((e.omzet / total) * 100).toFixed(1) });
  }
  const nodes = [...nodesMap.values()].map(n => ({ ...n, omzetM: +(n.total / 1e9).toFixed(2), share: +((n.total / total) * 100).toFixed(1) }));
  return { nodes, links, totalM: +(total / 1e9).toFixed(2) };
}

function matchesFilter(r, filter) {
  if (filter.tahun !== 'all' && filter.tahun !== undefined && filter.tahun !== null) {
    if (r.tahun !== Number(filter.tahun)) return false;
  }
  if (filter.wilayah !== 'all' && filter.wilayah && r.wilayah !== filter.wilayah) return false;
  if (filter.profil !== 'all' && filter.profil && r.profil_lokasi !== filter.profil) return false;
  return true;
}

export function computeYoyLabel(rows, filter) {
  const f = {
    ...(filter.wilayah !== 'all' && filter.wilayah ? { wilayah: filter.wilayah } : {}),
    ...(filter.profil !== 'all' && filter.profil ? { profil_lokasi: filter.profil } : {}),
  };
  const per = {};
  for (const r of rows) {
    if (f.wilayah && r.wilayah !== f.wilayah) continue;
    if (f.profil_lokasi && r.profil_lokasi !== f.profil_lokasi) continue;
    per[r.tahun] = (per[r.tahun] || 0) + r.omzet;
  }
  const years = Object.keys(per).map(Number).sort((a, b) => a - b);
  if (filter.tahun !== 'all' && filter.tahun !== undefined) {
    const t = Number(filter.tahun);
    const prev = per[t - 1];
    if (prev) return `${((per[t] - prev) / prev * 100).toFixed(1)}% YoY`;
    return years.length > 1
      ? `${(per[years[years.length - 1]] / per[years[0]]).toFixed(2)}x (${years[0]}-${years[years.length - 1]})`
      : '';
  }
  return years.length > 1
    ? `${(per[years[years.length - 1]] / per[years[0]]).toFixed(2)}x (${years[0]}-${years[years.length - 1]})`
    : '';
}

export function aggregateRegionProductivity(rows, filter) {
  const filtered = rows.filter((r) => matchesFilter(r, filter));
  if (!filtered.length) return { arr: [], latestYear: null };
  const latestYear = Math.max(...filtered.map((r) => r.tahun));
  const byW = {};
  for (const r of filtered) {
    if (!byW[r.wilayah]) byW[r.wilayah] = { totalOmzet: 0, totalBranchYears: 0, cabangTerakhir: 0 };
    byW[r.wilayah].totalOmzet += r.omzet;
    byW[r.wilayah].totalBranchYears += r.jumlah_cabang;
    if (r.tahun === latestYear) byW[r.wilayah].cabangTerakhir += r.jumlah_cabang;
  }
  const arr = Object.entries(byW)
    .map(([wilayah, v]) => ({
      wilayah,
      totalOmzet: v.totalOmzet,
      omzet_M: +(v.totalOmzet / 1e9).toFixed(2),
      cabang: v.cabangTerakhir,
      totalBranchYears: v.totalBranchYears,
      omzet_per_cabang_M: v.totalBranchYears ? +(v.totalOmzet / v.totalBranchYears / 1e9).toFixed(2) : 0,
      latestYear,
    }))
    .sort((a, b) => b.omzet_per_cabang_M - a.omzet_per_cabang_M);
  return { arr, latestYear };
}

export function aggregateDepartmentMargin(rows, filter) {
  const filtered = rows.filter((r) => matchesFilter(r, filter));
  const byDep = {};
  for (const r of filtered) {
    if (!byDep[r.nama_departemen]) byDep[r.nama_departemen] = { omzet: 0, laba: 0, unit: 0 };
    byDep[r.nama_departemen].omzet += r.omzet;
    byDep[r.nama_departemen].laba += r.laba;
    byDep[r.nama_departemen].unit += r.unit;
  }
  return Object.entries(byDep).map(([name, v]) => ({
    name,
    omzet: v.omzet,
    omzetM: +(v.omzet / 1e9).toFixed(2),
    margin: v.omzet ? +(v.laba / v.omzet * 100).toFixed(1) : 0,
    unit: v.unit,
  }));
}

export function selectCategoryGrowth(rows) {
  const old = rows.filter((r) => r.mode === 'old12');
  const all = rows.filter((r) => r.mode === 'all');
  const byRatio = (arr) => [...arr].sort((a, b) => b.rasio_unit - a.rasio_unit);
  const topOld = byRatio(old).slice(0, 5);
  const bottomOld = byRatio(old).slice(-5).reverse();
  const display = [...topOld, ...bottomOld];
  const allMap = Object.fromEntries(all.map((r) => [r.nama_kategori, r]));
  const sorted = [...display].sort((a, b) => b.rasio_unit - a.rasio_unit);
  return sorted.map((r, idx, arrAll) => ({
    nama_kategori: r.nama_kategori,
    rasio_unit: r.rasio_unit,
    rasio_omzet: r.rasio_omzet,
    unit_08: r.unit_08,
    unit_12: r.unit_12,
    rasio_all: allMap[r.nama_kategori]?.rasio_unit ?? null,
    band: idx < 3 ? 'top' : idx >= arrAll.length - 3 ? 'bottom' : 'mid',
  }));
}

export function normalizeHourlyHeatmap(rows, filter) {
  const filtered = rows.filter((r) => matchesFilter(r, filter));
  const byKey = {};
  const totalByProfil = {};
  for (const r of filtered) {
    const key = `${r.profil_lokasi}|${r.jam}`;
    byKey[key] = (byKey[key] || 0) + r.struk_cnt;
    totalByProfil[r.profil_lokasi] = (totalByProfil[r.profil_lokasi] || 0) + r.struk_cnt;
  }
  const cells = Object.entries(byKey).map(([key, raw]) => {
    const [profil, jam] = key.split('|');
    const total = totalByProfil[profil] || 0;
    return { profil, jam: Number(jam), raw, pct: total > 0 ? +((raw / total) * 100).toFixed(1) : 0 };
  });
  return { cells, totalByProfil };
}

// Puncak per profil lokasi (jam terbesar). Mengembalikan array sesuai urutan PROFILES.
export function computeProfilePeaks(rows, filter, profiles) {
  const { cells } = normalizeHourlyHeatmap(rows, filter);
  const byProfil = {};
  for (const c of cells) {
    if (!byProfil[c.profil]) byProfil[c.profil] = [];
    byProfil[c.profil].push(c);
  }
  return profiles
    .filter((p) => byProfil[p]?.length)
    .map((p) => {
      const arr = byProfil[p];
      // Tie-break: pct sama (mis. Kawasan industri 17 vs 18 sama-sama 9.9%) diputus jumlah struk mentah tertinggi
      const peak = arr.reduce((best, c) => (c.pct > best.pct || (c.pct === best.pct && c.raw > best.raw) ? c : best), arr[0]);
      return {
        profil: p,
        pctByHour: Array.from({ length: 24 }, (_, h) => {
          const c = arr.find((x) => x.jam === h);
          return c ? c.pct : 0;
        }),
        rawByHour: Array.from({ length: 24 }, (_, h) => {
          const c = arr.find((x) => x.jam === h);
          return c ? c.raw : 0;
        }),
        peakJam: peak.jam,
        peakPct: peak.pct,
        peakRaw: peak.raw,
      };
    });
}

export function aggregateCalendarCycle(data, filter) {
  const f = (r) =>
    (filter.wilayah === 'all' || !filter.wilayah || r.wilayah === filter.wilayah) &&
    (filter.profil === 'all' || !filter.profil || r.profil_lokasi === filter.profil);
  const domDaily = {};
  for (const r of data.by_day_of_month.filter(f)) {
    const daily = r.n_hari > 0 ? r.total_omzet / r.n_hari / 1e6 : 0;
    domDaily[r.tgl_ke] = (domDaily[r.tgl_ke] || 0) + daily;
  }
  const dowDaily = {};
  for (const r of data.by_day_of_week.filter(f)) {
    const daily = r.n_hari > 0 ? r.total_omzet / r.n_hari / 1e6 : 0;
    dowDaily[r.hari_semingu] = (dowDaily[r.hari_semingu] || 0) + daily;
  }
  const domVals = Array.from({ length: 31 }, (_, i) => +((domDaily[i + 1] || 0)).toFixed(1));
  const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0];
  const dowVals = DOW_ORDER.map((d) => +((dowDaily[d] || 0)).toFixed(1));
  // Statistik kesimpulan untuk judul yang akurat terhadap data (bukan klaim manual)
  const peakDom = domVals.indexOf(Math.max(...domVals)) + 1;
  const peakDowIdx = dowVals.indexOf(Math.max(...dowVals));
  const DOW_NAMES = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const weekendVals = [dowVals[5], dowVals[6]];
  const weekdayAvg = (dowVals[0] + dowVals[1] + dowVals[2] + dowVals[3] + dowVals[4]) / 5;
  const weekendAvg = (weekendVals[0] + weekendVals[1]) / 2;
  return {
    domDaily,
    dowDaily,
    domVals,
    dowVals,
    peakDom,
    peakDow: DOW_NAMES[peakDowIdx],
    weekendDelta: weekdayAvg ? +(((weekendAvg - weekdayAvg) / weekdayAvg) * 100).toFixed(1) : 0,
    saturdayDelta: weekdayAvg ? +(((dowVals[5] - weekdayAvg) / weekdayAvg) * 100).toFixed(1) : 0,
  };
}

export function aggregateTopBranches(rows, filter, n = 8) {
  const f = (r) => matchesFilter(r, filter);
  const byKey = {};
  for (const r of rows.filter(f)) {
    const key = `${r.wilayah}|${r.profil_lokasi}`;
    if (!byKey[key]) byKey[key] = { wilayah: r.wilayah, profil: r.profil_lokasi, omzet: 0, struk: 0, cabang: 0, branchYears: 0, latestYear: r.tahun };
    byKey[key].omzet += r.omzet || 0;
    byKey[key].struk += r.struk_cnt || 0;
    byKey[key].branchYears += r.jumlah_cabang || 0;
    if (r.tahun > byKey[key].latestYear) { byKey[key].latestYear = r.tahun; byKey[key].cabang = r.jumlah_cabang || 0; }
    else if (r.tahun === byKey[key].latestYear) { byKey[key].cabang += r.jumlah_cabang || 0; }
  }
  return Object.values(byKey)
    .map(v => ({
      ...v,
      omzetM: +(v.omzet / 1e9).toFixed(2),
      omzet_per_cabang_M: v.branchYears ? +(v.omzet / v.branchYears / 1e9).toFixed(2) : 0,
      avgTicket: v.struk ? Math.round(v.omzet / v.struk) : 0,
    }))
    .sort((a, b) => b.omzet - a.omzet)
    .slice(0, n);
}

export function aggregateProfilShare(rows, filter) {
  const f = (r) => matchesFilter(r, filter);
  const byProfil = {};
  const strukByProfil = {};
  for (const r of rows.filter(f)) {
    byProfil[r.profil_lokasi] = (byProfil[r.profil_lokasi] || 0) + (r.omzet || 0);
    strukByProfil[r.profil_lokasi] = (strukByProfil[r.profil_lokasi] || 0) + (r.struk_cnt || 0);
  }
  const total = Object.values(byProfil).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(byProfil)
    .map(([profil, omzet]) => ({ profil, omzet, omzetM: +(omzet / 1e9).toFixed(2), share: +((omzet / total) * 100).toFixed(1), struk: strukByProfil[profil] || 0 }))
    .sort((a, b) => b.omzet - a.omzet);
}

export function aggregateTimeSlot(rows, filter, slot) {
  const f = (r) => matchesFilter(r, filter);
  const [a, b] = slot;
  let struk = 0;
  let totalStruk = 0;
  let peakHour = -1;
  let peakRaw = -1;
  const perHour = {};
  for (const r of rows.filter(f)) {
    totalStruk += r.struk_cnt || 0;
    perHour[r.jam] = (perHour[r.jam] || 0) + (r.struk_cnt || 0);
  }
  for (let h = a; h < b; h++) {
    const raw = perHour[h] || 0;
    struk += raw;
    if (raw > peakRaw) { peakRaw = raw; peakHour = h; }
  }
  return {
    slotLabel: `${String(a).padStart(2, '0')}-${String(b).padStart(2, '0')}`,
    struk,
    pct: totalStruk ? +((struk / totalStruk) * 100).toFixed(1) : 0,
    peakHour,
    strukLabel: struk >= 1e6 ? `${(struk / 1e6).toFixed(2)} jt` : `${Math.round(struk / 1e3)} rb`,
  };
}

function strukLabel(n) {
  return n >= 1e6 ? `${(n / 1e6).toFixed(2)} jt` : `${Math.round(n / 1e3)} rb`;
}

// Porsi tiap blok waktu terhadap keempat blok (bukan seluruh 24 jam),
// supaya keempat porsi berjumlah 100% dan rata-rata acuan 25% masuk akal.
export function aggregateSlotShares(rows, filter, blocks, baseline = 25) {
  const filtered = rows.filter((r) => matchesFilter(r, filter));
  const perHour = {};
  let total = 0;
  for (const r of filtered) {
    const n = r.struk_cnt || 0;
    total += n;
    perHour[r.jam] = (perHour[r.jam] || 0) + n;
  }
  const raw = blocks.map((b) => {
    const [a, z] = b.range;
    let struk = 0;
    let peakHour = a;
    let peakRaw = -1;
    for (let h = a; h < z; h++) {
      const n = perHour[h] || 0;
      struk += n;
      if (n > peakRaw) { peakRaw = n; peakHour = h; }
    }
    return { label: b.label, range: b.range, struk, peakHour };
  });
  const sumBlocks = raw.reduce((s, b) => s + b.struk, 0);
  return raw.map((b) => {
    const share = sumBlocks ? +((b.struk / sumBlocks) * 100).toFixed(1) : 0;
    return {
      ...b,
      share,
      pctAll: total ? +((b.struk / total) * 100).toFixed(1) : 0,
      deltaVsAvg: +(((share - baseline) / baseline) * 100).toFixed(0),
      baseline,
      strukLabel: strukLabel(b.struk),
      busy: share > baseline,
    };
  });
}
