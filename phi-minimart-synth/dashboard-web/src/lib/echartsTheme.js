// Bento ECharts theme: warna, aksis, label langsung, tanpa gridlines.
// Merujuk ke phi-minimart-synth/BENTO_ECHARTS_SPEC.md section 2.
export const BENTO_COLOR = {
  canvas: '#141414',
  card: '#222222',
  primary: '#536895',
  secondary: '#B8B4A6',
  negative: '#C86D51',
  muted: '#444444',
  text: '#EFECE6',
  textMuted: '#8E8B82',
  hairline: '#333333',
};

export const bentoText = {
  fontFamily: 'Plus Jakarta Sans, sans-serif',
  color: BENTO_COLOR.text,
};

export const bentoAxis = {
  axisLine: { show: false },
  axisTick: { show: false },
  axisLabel: { color: BENTO_COLOR.textMuted, fontSize: 10, fontFamily: 'Plus Jakarta Sans, sans-serif' },
  splitLine: { show: false },
};

export const bentoTooltip = {
  backgroundColor: BENTO_COLOR.card,
  borderColor: BENTO_COLOR.hairline,
  textStyle: { ...bentoText, fontSize: 12 },
  extraCssText: 'border-radius: 6px; box-shadow: none;',
};

export const bentoBarVertical = {
  itemStyle: { borderRadius: [4, 4, 0, 0] },
  label: { show: true, position: 'top', color: BENTO_COLOR.text, fontSize: 10, fontFamily: 'Plus Jakarta Sans, sans-serif' },
};

export const bentoBarHorizontal = {
  itemStyle: { borderRadius: [0, 4, 4, 0] },
  label: { show: true, position: 'right', color: BENTO_COLOR.text, fontSize: 10, fontFamily: 'Plus Jakarta Sans, sans-serif' },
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
  fontFamily: 'Plus Jakarta Sans, sans-serif',
  fontSize: 10,
  color: BENTO_COLOR.text,
};

export const bentoCrisisArea = {
  silent: true,
  itemStyle: { color: 'rgba(255, 255, 255, 0.04)' },
};

export const bentoScatterBaseline = {
  lineStyle: { color: BENTO_COLOR.textMuted, type: 'dashed', width: 1 },
  label: { show: false },
};

export const echartsTheme = {
  color: [BENTO_COLOR.primary, BENTO_COLOR.secondary, BENTO_COLOR.negative, BENTO_COLOR.muted],
  textStyle: { ...bentoText },
  axisPointer: { lineStyle: { color: BENTO_COLOR.hairline } },
};

export default echartsTheme;
