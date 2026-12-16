export const SVG_BAR_CHART_HEIGHT = 268;
export const SVG_BAR_PAD_LEFT = 44;
export const SVG_BAR_PAD_RIGHT = 16;
export const SVG_BAR_PAD_TOP = 8;
export const SVG_BAR_PAD_BOTTOM = 32;
export const SVG_BAR_WIDTH = 640;
export const SVG_BAR_WIDTH_RATIO = 0.46;

export function svgBarPlotMetrics(categoryCount: number) {
  const plotW = SVG_BAR_WIDTH - SVG_BAR_PAD_LEFT - SVG_BAR_PAD_RIGHT;
  const plotH = SVG_BAR_CHART_HEIGHT - SVG_BAR_PAD_TOP - SVG_BAR_PAD_BOTTOM;
  const plotBottom = SVG_BAR_PAD_TOP + plotH;
  const slotW = categoryCount > 0 ? plotW / categoryCount : plotW;
  const barW = slotW * SVG_BAR_WIDTH_RATIO;
  return { plotW, plotH, plotBottom, slotW, barW };
}

/** Rounded top only (stacked segments). */
export function roundedBarTopPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const bottom = y + h;
  if (h <= 0) return "";
  const radius = Math.min(r, w / 2, h);
  return [
    `M ${x} ${bottom}`,
    `L ${x} ${y + radius}`,
    `Q ${x} ${y} ${x + radius} ${y}`,
    `L ${x + w - radius} ${y}`,
    `Q ${x + w} ${y} ${x + w} ${y + radius}`,
    `L ${x + w} ${bottom}`,
    "Z",
  ].join(" ");
}

/** Fully rounded vertical bar (single-series utilization). */
export function roundedBarPillPath(
  x: number,
  yTop: number,
  w: number,
  h: number,
  r: number,
) {
  if (h <= 0) return "";
  const radius = Math.min(r, w / 2, h / 2);
  const yBottom = yTop + h;
  return [
    `M ${x + radius} ${yTop}`,
    `L ${x + w - radius} ${yTop}`,
    `Q ${x + w} ${yTop} ${x + w} ${yTop + radius}`,
    `L ${x + w} ${yBottom - radius}`,
    `Q ${x + w} ${yBottom} ${x + w - radius} ${yBottom}`,
    `L ${x + radius} ${yBottom}`,
    `Q ${x} ${yBottom} ${x} ${yBottom - radius}`,
    `L ${x} ${yTop + radius}`,
    `Q ${x} ${yTop} ${x + radius} ${yTop}`,
    "Z",
  ].join(" ");
}

export function tooltipAnchorX(
  categoryIndex: number,
  categoryCount: number,
): string {
  const { slotW } = svgBarPlotMetrics(categoryCount);
  const center =
    SVG_BAR_PAD_LEFT + categoryIndex * slotW + slotW / 2;
  return `${(center / SVG_BAR_WIDTH) * 100}%`;
}

/** ~4–6 y-axis ticks without crowding (cost USD, latency, etc.). */
export function buildNiceAxisTicks(max: number, preferredCount = 5): number[] {
  if (!Number.isFinite(max) || max <= 0) {
    return [0];
  }
  const roughStep = max / preferredCount;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalized = roughStep / magnitude;
  const niceUnit =
    normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  const step = niceUnit * magnitude;
  const top = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let value = 0; value <= top + step * 0.001; value += step) {
    ticks.push(Math.round(value * 100) / 100);
  }
  return ticks;
}

export function buildPercentAxisTicks(maxPercent: number): number[] {
  const step = maxPercent <= 40 ? 10 : 20;
  const top = Math.ceil(maxPercent / step) * step;
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}

export function isDenseBarChart(categoryCount: number) {
  return categoryCount >= 10;
}

/** Inline bar-top labels overlap when bars are narrow (90d / 30d weekly buckets). */
export function shouldShowBarValueLabels(categoryCount: number, barWidth: number) {
  if (categoryCount >= 10) {
    return false;
  }
  return barWidth >= 26;
}

export function shouldRenderCategoryTick(index: number, categoryCount: number) {
  if (categoryCount <= 12) {
    return true;
  }
  if (categoryCount <= 20) {
    return index % 2 === 0 || index === categoryCount - 1;
  }
  return index % 3 === 0 || index === categoryCount - 1;
}

export function categoryTickFontSize(categoryCount: number) {
  return categoryCount >= 10 ? 10 : 12;
}