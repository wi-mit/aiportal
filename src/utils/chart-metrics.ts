/** Sum numeric series (ignores non-finite values). */
export function chartSeriesSum(values: number[]): number {
  return values.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
}

export function chartSeriesAverage(values: number[]): number {
  if (!values.length) return 0;
  return chartSeriesSum(values) / values.length;
}

export function chartSeriesMax(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((acc, v) => (Number.isFinite(v) ? Math.max(acc, v) : acc), 0);
}

/** Apex-style compact count for charts (locale-neutral fallback). Prefer `useFormatter` in UI. */
export function formatChartAxisK(val: number): string {
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
  return String(Math.round(val));
}

export function formatChartPointLabel(val: number): string {
  if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
  return String(Math.round(val));
}