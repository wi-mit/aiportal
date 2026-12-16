export const POOL_IDS = ["all", "training", "inference"] as const;
export type PoolId = (typeof POOL_IDS)[number];

export const computePowerCategories = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

export const computePowerSeriesByPool: Record<
  PoolId,
  { gpu: number[]; cpu: number[] }
> = {
  all: {
    gpu: [58, 62, 71, 78, 76, 74, 81, 79, 84, 82],
    cpu: [24, 26, 32, 38, 36, 34, 41, 40, 44, 42],
  },
  training: {
    gpu: [66, 72, 79, 85, 84, 81, 88, 86, 90, 89],
    cpu: [28, 31, 36, 42, 41, 39, 46, 44, 49, 47],
  },
  inference: {
    gpu: [45, 48, 57, 64, 61, 59, 66, 65, 71, 68],
    cpu: [18, 19, 25, 30, 28, 26, 32, 31, 35, 33],
  },
};

export const computePowerSeries = computePowerSeriesByPool.all;

export const gpuNodeCategoriesByPool: Record<PoolId, string[]> = {
  all: ["N-01", "N-02", "N-03", "N-04", "N-05", "N-06", "N-07", "N-08"],
  training: ["N-01", "N-02", "N-03", "N-04", "N-05"],
  inference: ["N-06", "N-07", "N-08"],
};

export const gpuNodeCategories = gpuNodeCategoriesByPool.all;

export const gpuHealthSeriesByPool: Record<
  PoolId,
  { allocatedVram: number[]; freeVram: number[]; coreTemp: number[] }
> = {
  all: {
    allocatedVram: [72, 68, 80, 76, 70, 78, 74, 66],
    freeVram: [28, 32, 20, 24, 30, 22, 26, 34],
    coreTemp: [62, 58, 71, 68, 64, 78, 70, 60],
  },
  training: {
    allocatedVram: [72, 68, 80, 76, 70],
    freeVram: [28, 32, 20, 24, 30],
    coreTemp: [62, 58, 71, 68, 64],
  },
  inference: {
    allocatedVram: [78, 74, 66],
    freeVram: [22, 26, 34],
    coreTemp: [78, 70, 60],
  },
};

export const gpuHealthSeries = gpuHealthSeriesByPool.all;

export type PoolKpiMetrics = {
  activeGpus: number;
  totalGpus: number;
  activeProgress: number;
  computeUtilPct: number;
  vramAllocatedGb: number;
  vramTotalGb: number;
  vramProgress: number;
};

export const kpiMetricsByPool: Record<PoolId, PoolKpiMetrics> = {
  all: {
    activeGpus: 32,
    totalGpus: 48,
    activeProgress: 67,
    computeUtilPct: 72,
    vramAllocatedGb: 640,
    vramTotalGb: 1024,
    vramProgress: 63,
  },
  training: {
    activeGpus: 20,
    totalGpus: 28,
    activeProgress: 71,
    computeUtilPct: 79,
    vramAllocatedGb: 416,
    vramTotalGb: 640,
    vramProgress: 65,
  },
  inference: {
    activeGpus: 12,
    totalGpus: 20,
    activeProgress: 60,
    computeUtilPct: 61,
    vramAllocatedGb: 224,
    vramTotalGb: 384,
    vramProgress: 58,
  },
};

export type WorkloadRow = {
  id: string;
  computeInstanceId: string;
  status: "running" | "stopped" | "highLoad";
  instanceName: string;
  resources: string;
  computeLoad: number;
  vramLoad: number;
};

export const timeRangeOptions = ["live", "1h", "24h", "7d"] as const;
export type TimeRangeOption = (typeof timeRangeOptions)[number];

export const computePowerCategoriesByRange: Record<TimeRangeOption, string[]> = {
  live: [
    "10:00",
    "10:03",
    "10:06",
    "10:09",
    "10:12",
    "10:15",
    "10:18",
    "10:21",
    "10:24",
    "Now",
  ],
  "1h": [
    "09:30",
    "09:36",
    "09:42",
    "09:48",
    "09:54",
    "10:00",
    "10:06",
    "10:12",
    "10:18",
    "10:24",
  ],
  "24h": computePowerCategories,
  "7d": ["01 Nov", "02 Nov", "03 Nov", "04 Nov", "05 Nov", "06 Nov", "07 Nov"],
};

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

const TIME_RANGE_DELTAS: Record<TimeRangeOption, { gpu: number; cpu: number; vram: number; temp: number }> = {
  live: { gpu: 5, cpu: 3, vram: 4, temp: 2 },
  "1h": { gpu: 2, cpu: 1, vram: 2, temp: 1 },
  "24h": { gpu: 0, cpu: 0, vram: 0, temp: 0 },
  "7d": { gpu: -6, cpu: -4, vram: -5, temp: -3 },
};

export function getComputePowerSeries(
  poolId: PoolId,
  timeRange: TimeRangeOption,
): { gpu: number[]; cpu: number[] } {
  const base = computePowerSeriesByPool[poolId];
  const delta = TIME_RANGE_DELTAS[timeRange];
  const count = computePowerCategoriesByRange[timeRange].length;
  return {
    gpu: base.gpu.slice(-count).map((v, idx) =>
      clampPercent(v + delta.gpu + (timeRange === "live" ? (idx % 2 === 0 ? 2 : -1) : 0)),
    ),
    cpu: base.cpu.slice(-count).map((v, idx) =>
      clampPercent(v + delta.cpu + (timeRange === "live" ? (idx % 2 === 0 ? 1 : -1) : 0)),
    ),
  };
}

export function getGpuHealthSeries(
  poolId: PoolId,
  timeRange: TimeRangeOption,
): { allocatedVram: number[]; freeVram: number[]; coreTemp: number[] } {
  const base = gpuHealthSeriesByPool[poolId];
  if (timeRange === "24h") {
    return base;
  }
  const delta = TIME_RANGE_DELTAS[timeRange];
  const allocatedVram = base.allocatedVram.map((v) =>
    Math.max(15, Math.min(92, v + delta.vram)),
  );
  return {
    allocatedVram,
    freeVram: allocatedVram.map((v) => 100 - v),
    coreTemp: base.coreTemp.map((v) => Math.max(40, Math.min(95, v + delta.temp))),
  };
}

export function getOverviewKpiMetrics(
  poolId: PoolId,
  timeRange: TimeRangeOption,
): PoolKpiMetrics {
  const base = kpiMetricsByPool[poolId];
  if (timeRange === "24h") {
    return base;
  }
  const delta = TIME_RANGE_DELTAS[timeRange];
  const computeUtilPct = clampPercent(base.computeUtilPct + delta.gpu);
  const vramProgress = clampPercent(base.vramProgress + delta.vram);
  const vramAllocatedGb = Math.min(
    base.vramTotalGb,
    Math.round((base.vramTotalGb * vramProgress) / 100),
  );
  return {
    ...base,
    computeUtilPct,
    vramAllocatedGb,
    vramProgress,
  };
}
