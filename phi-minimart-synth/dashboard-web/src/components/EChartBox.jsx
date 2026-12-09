import React, { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts';
import { bentoTooltip, bentoAxis, bentoText } from '../lib/echartsTheme';

export default function EChartBox({ option, height = 360, ariaLabel = 'Grafik ECharts' }) {
  const ref = useRef(null);
  const merged = useMemo(() => {
    if (!option) return option;
    const hasTooltip = Boolean(option.tooltip);
    return {
      ...option,
      textStyle: { ...bentoText, ...(option.textStyle || {}) },
      tooltip: hasTooltip ? { ...bentoTooltip, ...option.tooltip } : option.tooltip,
      xAxis: Array.isArray(option.xAxis) ? option.xAxis.map(a => ({ ...bentoAxis, ...a })) : (option.xAxis ? { ...bentoAxis, ...option.xAxis } : option.xAxis),
      yAxis: Array.isArray(option.yAxis) ? option.yAxis.map(a => ({ ...bentoAxis, ...a })) : (option.yAxis ? { ...bentoAxis, ...option.yAxis } : option.yAxis),
    };
  }, [option]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, null, { renderer: 'canvas' });
    chart.setOption(merged, true);
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => { ro.disconnect(); chart.dispose(); };
  }, [merged]);
  return <div ref={ref} className="echart-box" style={{ height }} role="img" aria-label={ariaLabel} />;
}
