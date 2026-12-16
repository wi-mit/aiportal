const FIVE_MIN_MS = 5 * 60 * 1000;

/** Demo metrics align to 5-minute buckets (same cadence as monitoring snapshots). */
export function alignToFiveMinuteSnapshot(date: Date = new Date()): Date {
  return new Date(Math.floor(date.getTime() / FIVE_MIN_MS) * FIVE_MIN_MS);
}

export function formatMetricsSnapshotLabel(date: Date, locale?: string): string {
  return alignToFiveMinuteSnapshot(date).toLocaleString(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}