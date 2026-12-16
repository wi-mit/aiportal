import { alignToFiveMinuteSnapshot } from "@/components/main/compute/lib/metrics-snapshot-time";

export interface NotebookTelemetryPoint {
  t: number;
  cpuPct: number;
  ramPct: number;
  gpuPct: number;
}

const FIVE_MIN_MS = 5 * 60 * 1000;
const POINT_COUNT = 12;

/** Last-hour utilization with a pronounced GPU spike (training burst). */
export function buildNotebookTelemetrySeries(): {
  points: NotebookTelemetryPoint[];
  updatedAt: number;
} {
  const updatedAt = alignToFiveMinuteSnapshot(new Date()).getTime();
  const gpuPattern = [14, 18, 22, 19, 24, 26, 28, 86, 74, 55, 44, 38];
  const cpuPattern = [34, 36, 39, 38, 41, 44, 46, 48, 45, 43, 42, 42];
  const ramPattern = [52, 53, 55, 56, 57, 58, 59, 61, 62, 61, 60, 61];

  const points: NotebookTelemetryPoint[] = Array.from(
    { length: POINT_COUNT },
    (_, index) => ({
      t: updatedAt - (POINT_COUNT - 1 - index) * FIVE_MIN_MS,
      cpuPct: cpuPattern[index] ?? 40,
      ramPct: ramPattern[index] ?? 58,
      gpuPct: gpuPattern[index] ?? 20,
    }),
  );

  return { points, updatedAt };
}

export function formatNotebookAxisTime(ts: number, locale?: string): string {
  return new Date(ts).toLocaleTimeString(locale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}