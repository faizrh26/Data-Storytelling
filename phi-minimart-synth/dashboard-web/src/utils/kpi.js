export function sum(rows, key, filters = {}) {
  let s = 0;
  for (const r of rows) {
    let ok = true;
    for (const [k, v] of Object.entries(filters)) {
      if (v !== 'all' && v !== undefined && v !== null && r[k] !== v) { ok = false; break; }
    }
    if (ok) s += r[key] || 0;
  }
  return s;
}
export function distinctCount(rows, key, filters = {}) {
  const set = new Set();
  for (const r of rows) {
    let ok = true;
    for (const [k, v] of Object.entries(filters)) {
      if (v !== 'all' && v !== undefined && v !== null && r[k] !== v) { ok = false; break; }
    }
    if (ok && r[key] !== undefined) set.add(r[key]);
  }
  return set.size;
}
export function fmtM(v) {
  if (v === null || v === undefined || isNaN(v)) return 'Rp —';
  const m = v / 1e9;
  if (m >= 1000) return `Rp ${(m / 1000).toFixed(2)} T`;
  return `Rp ${m.toFixed(2)} M`;
}
export function fmtJuta(v) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  return `${(v / 1e6).toFixed(2)} jt`;
}
export function fmtMiliarShort(v) {
  if (v === null || v === undefined || isNaN(v)) return '—';
  return `${(v / 1e6).toFixed(2)} M`;
}
