/** Regional display for overview KPI snapshot (DeFiTech DSO Dubai). */
export const INFRASTRUCTURE_OVERVIEW_SNAPSHOT_TIME_ZONE = "Asia/Dubai";

/** Formats like `07 Nov 2026, 10:24 GST` for the infrastructure overview filter bar. */
export function formatInfrastructureOverviewSnapshot(
  instant: Date,
  locale: string,
): string {
  const formatted = new Intl.DateTimeFormat(locale, {
    timeZone: INFRASTRUCTURE_OVERVIEW_SNAPSHOT_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(instant);

  return `${formatted} GST`;
}

export function infrastructureOverviewSnapshotNow(): Date {
  return new Date();
}