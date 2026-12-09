// Light Bento ECharts theme: warna terang, tooltip callout gelap.
// Merujuk ke phi-minimart-synth/LIGHT_BENTO_SPEC.md section 3.
export const BENTO_COLOR = {
  canvas: '#F5F6F8',
  card: '#FFFFFF',
  primary: '#2563EB',
  violet: '#7C3AED',
  emerald: '#10B981',
  amber: '#F59E0B',
  coral: '#EF4444',
  secondary: '#BFDBFE',
  muted: '#D1D5DB',
  text: '#111827',
  textMuted: '#6B7280',
  hairline: '#E5E7EB',
  pillDark: '#111827',
};

export const bentoText = {
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  color: BENTO_COLOR.text,
};

export const bentoAxis = {
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: { color: BENTO_COLOR.textMuted, fontSize: 11, fontFamily: "'Plus Jakarta Sans', sans-serif" },
  splitLine: { lineStyle: { color: '#F3F4F6', type: 'dashed' } },
};

export const bentoTooltip = {
  backgroundColor: '#111827',
  borderWidth: 0,
  borderRadius: 8,
  padding: [8, 12],
  textStyle: { color: '#FFFFFF', fontSize: 12, fontFamily: "'Plus Jakarta Sans', sans-serif" },
  axisPointer: { type: 'line', lineStyle: { color: '#2563EB', type: 'dashed' } },
};

export const bentoBarVertical = {
  itemStyle: { borderRadius: [6, 6, 0, 0] },
  label: { show: true, position: 'top', color: BENTO_COLOR.text, fontSize: 11, fontFamily: "'Plus Jakarta Sans', sans-serif" },
};

export const bentoBarHorizontal = {
  itemStyle: { borderRadius: [6, 6, 0, 0] },
  label: { show: true, position: 'right', color: BENTO_COLOR.text, fontSize: 11, fontFamily: "'Plus Jakarta Sans', sans-serif" },
};

export const bentoLine = {
  smooth: 0.15,
  showSymbol: false,
  symbol: 'circle',
  symbolSize: 6,
  lineStyle: { width: 2 },
  label: { show: true, position: 'right' },
};

export const bentoLineEndLabel = {
  show: true,
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontSize: 11,
  color: BENTO_COLOR.text,
};

export const bentoCrisisArea = {
  silent: true,
  itemStyle: { color: 'rgba(37, 99, 235, 0.08)' },
};

export const bentoScatterBaseline = {
  lineStyle: { color: BENTO_COLOR.textMuted, type: 'dashed', width: 1 },
  label: { show: false },
};

export const echartsTheme = {
  backgroundColor: 'transparent',
  color: [BENTO_COLOR.primary, BENTO_COLOR.violet, BENTO_COLOR.emerald, BENTO_COLOR.amber, BENTO_COLOR.coral],
  textStyle: { ...bentoText },
  axisPointer: { lineStyle: { color: BENTO_COLOR.primary, type: 'dashed' } },
};

export default echartsTheme;
