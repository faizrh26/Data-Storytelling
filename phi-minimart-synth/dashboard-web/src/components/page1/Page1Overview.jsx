import React, { useMemo } from 'react';
import kpiData from '../../data/kpi_quarterly.json';
import { sum, fmtM, fmtJuta } from '../../utils/kpi';
import EChartBox from '../EChartBox';
import ChartExpansion from './ChartExpansion';
import ChartRegion from './ChartRegion';
import ChartMargin from './ChartMargin';
import ChartCategory from './ChartCategory';
import CtaStrip from './CtaStrip';

export default function Page1Overview({ filter }) {
  const rows = kpiData.rows;
  const f = {
    ...(filter.tahun !== 'all' ? { tahun: Number(filter.tahun) } : {}),
    ...(filter.wilayah !== 'all' ? { wilayah: filter.wilayah } : {}),
    ...(filter.profil !== 'all' ? { profil_lokasi: filter.profil } : {}),
  };
  const omzet = sum(rows, 'omzet', f);
  const laba = sum(rows, 'laba', f);
  const struk = sum(rows, 'struk_cnt', f);
  const item = sum(rows, 'item', f);
  const margin = omzet ? (laba / omzet * 100).toFixed(1) : '—';
  const avgTicket = struk ? omzet / struk : 0;

  const omzetLama = sum(rows, 'omzet', { ...f, is_old12: true });
  const shareBaru = omzet ? ((omzet - omzetLama) / omzet * 100).toFixed(1) : '—';
  const yoy = useMemo(() => {
    const per = {};
    for (const r of rows) {
      if (f.wilayah && r.wilayah !== f.wilayah) continue;
      if (f.profil && r.profil_lokasi !== f.profil) continue;
      per[r.tahun] = (per[r.tahun] || 0) + r.omzet;
    }
    const years = Object.keys(per).map(Number).sort((a, b) => a - b);
    if (filter.tahun !== 'all') {
      const t = Number(filter.tahun);
      const prev = per[t - 1];
      if (prev) return ((per[t] - prev) / prev * 100).toFixed(1) + '% YoY';
    }
    return years.length > 1 ? `${(per[years[years.length - 1]] / per[years[0]]).toFixed(2)}× (${years[0]}→${years[years.length - 1]})` : '';
  }, [filter]);

  return (
    <>
      <section className="kpi-strip" aria-label="KPI utama">
        <div className="kpi-card">
          <div className="kpi-label">Omzet</div>
          <div className="kpi-value">{fmtM(omzet)}</div>
          <div className="kpi-sub">{yoy}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Laba Kotor</div>
          <div className="kpi-value">{fmtM(laba)}</div>
          <div className="kpi-sub">Margin {margin}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Jumlah Struk</div>
          <div className="kpi-value">{fmtJuta(struk)}</div>
          <div className="kpi-sub">Rata-rata {avgTicket ? `Rp ${Math.round(avgTicket).toLocaleString('id-ID')}` : '—'}/struk · {(struk ? (item / struk).toFixed(2) : '—')} item/struk</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Porsi Cabang Baru</div>
          <div className="kpi-value">{shareBaru}%</div>
          <div className="kpi-sub">18 cabang baru vs 12 toko lama (2008)</div>
        </div>
      </section>

      <div className="grid">
        <ChartExpansion filter={filter} />
        <ChartRegion filter={filter} />
        <ChartMargin filter={filter} />
        <ChartCategory filter={filter} />
      </div>

      <CtaStrip />
    </>
  );
}
