import React, { useEffect, useRef, useMemo } from 'react';
import * as echarts from 'echarts';
import { bentoTooltip, bentoAxis, bentoText, CHART_FONT_FAMILY } from '../lib/echartsTheme';

export default function EChartBox({ option, height = 280, fill = false, ariaLabel = 'Grafik ECharts' }) {
  const ref = useRef(null);
  const chartRef = useRef(null);
  const merged = useMemo(() => {
    if (!option) return option;
    const hasTooltip = Boolean(option.tooltip);
    return {
      ...option,
      textStyle: { ...bentoText, ...(option.textStyle || {}), fontFamily: CHART_FONT_FAMILY },
      tooltip: hasTooltip ? { ...bentoTooltip, ...option.tooltip } : option.tooltip,
      xAxis: Array.isArray(option.xAxis) ? option.xAxis.map(a => ({ ...bentoAxis, ...a })) : (option.xAxis ? { ...bentoAxis, ...option.xAxis } : option.xAxis),
      yAxis: Array.isArray(option.yAxis) ? option.yAxis.map(a => ({ ...bentoAxis, ...a })) : (option.yAxis ? { ...bentoAxis, ...option.yAxis } : option.yAxis),
    };
  }, [option]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, null, { renderer: 'canvas' });
    chartRef.current = chart;
    chart.setOption(merged, true);
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    // Force resize after tab switch mounts the chart
    const raf = requestAnimationFrame(() => chart.resize());
    window.addEventListener('resize', () => chart.resize());
    return () => { cancelAnimationFrame(raf); ro.disconnect(); chart.dispose(); chartRef.current = null; };
  }, [merged]);

  // Also resize when height prop changes (tab switch may mount with fixed height)
  useEffect(() => {
    if (chartRef.current) chartRef.current.resize();
  }, [height, fill]);

  if (fill) {
    return <div ref={ref} className="h-full w-full min-h-[160px] flex-1" role="img" aria-label={ariaLabel} />;
  }

  return <div ref={ref} className="echart-box h-[280px] w-full" style={{ height }} role="img" aria-label={ariaLabel} />;
}
