import React, { useEffect, useRef } from 'react';
import * as echarts from 'echarts';

export default function EChartBox({ option, height = 360, ariaLabel = 'Grafik ECharts' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, null, { renderer: 'canvas' });
    chart.setOption(option, true);
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => { ro.disconnect(); chart.dispose(); };
  }, [option]);
  return <div ref={ref} className="echart-box" style={{ height }} role="img" aria-label={ariaLabel} />;
}
