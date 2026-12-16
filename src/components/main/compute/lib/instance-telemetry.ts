import type {
  ComputeLifecycleStatus,
  ComputeTelemetrySnapshot,
} from "../mock/types";
import type { ComputeShape } from "../catalog/compute-shapes";
import { alignToFiveMinuteSnapshot } from "./metrics-snapshot-time";

export type TelemetryRange = "1h" | "6h" | "24h" | "7d";

export interface TelemetryPoint {
  t: number;
  gpuPct: number;
  gpuMemGb: number;
  cpuPct: number;
  ramGb: number;
}

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) {
    h = (h << 5) - h + input.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function estimateGpuVramTotalGb(shape: ComputeShape | undefined): number {
  if (!shape || shape.gpuQuantity <= 0) {
    return 0;
  }
  const perGpu = shape.gpuModel.includes("H200") ? 141 : 48;
  return perGpu * shape.gpuQuantity;
}

export function createComputeTelemetrySnapshot(
  instanceId: string,
  gpuVramGb: number,
  ramGb: number,
): ComputeTelemetrySnapshot {
  const seed = hashSeed(instanceId);
  const gpuUtilPct = 35 + (seed % 45);
  const cpuUtilPct = 20 + (seed % 50);
  const gpuMemUsedGb = Math.round(gpuVramGb * (0.4 + (seed % 30) / 100) * 10) / 10;
  const ramUsedGb = Math.round(ramGb * (0.35 + (seed % 25) / 100) * 10) / 10;
  return {
    seed,
    gpuUtilPct,
    gpuMemUsedGb,
    cpuUtilPct,
    ramUsedGb,
    updatedAt: alignToFiveMinuteSnapshot(new Date()).toISOString(),
  };
}

function rangeConfig(range: TelemetryRange): { points: number; stepMs: number } {
  switch (range) {
    case "1h":
      return { points: 12, stepMs: 5 * 60 * 1000 };
    case "6h":
      return { points: 18, stepMs: 20 * 60 * 1000 };
    case "24h":
      return { points: 24, stepMs: 60 * 60 * 1000 };
    case "7d":
      return { points: 14, stepMs: 12 * 60 * 60 * 1000 };
  }
}

function pseudoRandom(seed: number, index: number): number {
  const x = Math.sin(seed * 0.017 + index * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

export function buildTelemetrySeries(
  snapshot: ComputeTelemetrySnapshot,
  range: TelemetryRange,
  totalVramGb: number,
  totalRamGb: number,
  status: ComputeLifecycleStatus,
): TelemetryPoint[] {
  const { points, stepMs } = rangeConfig(range);
  const end = new Date(snapshot.updatedAt).getTime();
  const frozen = status !== "RUNNING";

  return Array.from({ length: points }, (_, i) => {
    const t = end - (points - 1 - i) * stepMs;
    const jitter = pseudoRandom(snapshot.seed, i);
    const drift = frozen ? 0 : jitter * 0.12 - 0.06;
    const gpuPct = Math.min(100, Math.max(0, Math.round(snapshot.gpuUtilPct * (1 + drift))));
    const cpuPct = Math.min(100, Math.max(0, Math.round(snapshot.cpuUtilPct * (1 + drift * 0.8))));
    const gpuMemGb =
      Math.round(Math.min(totalVramGb, snapshot.gpuMemUsedGb * (1 + drift * 0.1)) * 10) / 10;
    const ramGb =
      Math.round(Math.min(totalRamGb, snapshot.ramUsedGb * (1 + drift * 0.1)) * 10) / 10;
    return { t, gpuPct, gpuMemGb, cpuPct, ramGb };
  });
}

export function refreshTelemetrySnapshot(
  prev: ComputeTelemetrySnapshot,
  status: ComputeLifecycleStatus,
): ComputeTelemetrySnapshot {
  if (status !== "RUNNING") {
    return prev;
  }
  const drift = () => (Math.random() - 0.5) * 8;
  return {
    ...prev,
    gpuUtilPct: Math.min(100, Math.max(5, Math.round(prev.gpuUtilPct + drift()))),
    cpuUtilPct: Math.min(100, Math.max(3, Math.round(prev.cpuUtilPct + drift()))),
    gpuMemUsedGb: Math.max(0.5, Math.round((prev.gpuMemUsedGb + drift() / 10) * 10) / 10),
    ramUsedGb: Math.max(1, Math.round((prev.ramUsedGb + drift() / 8) * 10) / 10),
    updatedAt: alignToFiveMinuteSnapshot(new Date()).toISOString(),
  };
}

export function formatTelemetryAxisTime(ts: number, range: TelemetryRange): string {
  const d = new Date(ts);
  if (range === "7d") {
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  }
  return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}