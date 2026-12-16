import type { DeploymentSimulatedTestRecord } from "../mock/types";

export type DeploymentMonitoringRange = "1h" | "6h" | "24h" | "7d";

export interface MonitoringPoint {
  ts: number;
  requests: number;
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  errors: number;
}

export interface MonitoringSummary {
  requests: number;
  successRate: number;
  avgLatencyMs: number;
  errorRate: number;
  inputTokens: number;
  outputTokens: number;
  throughputRps: number;
  timeToFirstTokenMs?: number;
}

export interface MonitoringRequestRow {
  id: string;
  timestamp: string;
  requestType: string;
  status: "success" | "error";
  latencyMs: number;
  tokens: number;
  source: "demo" | "simulated-test";
}

function hash(seed: number, salt: number): number {
  let h = seed ^ salt;
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

function rangeMs(range: DeploymentMonitoringRange): number {
  switch (range) {
    case "1h":
      return 60 * 60 * 1000;
    case "6h":
      return 6 * 60 * 60 * 1000;
    case "24h":
      return 24 * 60 * 60 * 1000;
    case "7d":
      return 7 * 24 * 60 * 60 * 1000;
    default:
      return 60 * 60 * 1000;
  }
}

function pointCount(range: DeploymentMonitoringRange): number {
  switch (range) {
    case "1h":
      return 12;
    case "6h":
      return 18;
    case "24h":
      return 24;
    case "7d":
      return 28;
    default:
      return 12;
  }
}

export function buildDeploymentMonitoringSeries(
  monitoringSeed: number,
  range: DeploymentMonitoringRange,
  now = Date.now(),
): MonitoringPoint[] {
  const span = rangeMs(range);
  const count = pointCount(range);
  const step = span / Math.max(1, count - 1);
  const points: MonitoringPoint[] = [];

  for (let i = 0; i < count; i += 1) {
    const ts = now - span + i * step;
    const r = hash(monitoringSeed, i * 17);
    const requests = 6 + (r % 28);
    const latencyMs = 180 + (r % 420);
    const inputTokens = requests * (120 + (r % 80));
    const outputTokens = requests * (90 + (r % 60));
    const errors = r % 17 === 0 ? 1 : 0;
    points.push({ ts, requests, latencyMs, inputTokens, outputTokens, errors });
  }

  return points;
}

export function summarizeMonitoring(
  points: MonitoringPoint[],
  streaming: boolean,
): MonitoringSummary {
  if (points.length === 0) {
    return {
      requests: 0,
      successRate: 0,
      avgLatencyMs: 0,
      errorRate: 0,
      inputTokens: 0,
      outputTokens: 0,
      throughputRps: 0,
    };
  }
  const requests = points.reduce((s, p) => s + p.requests, 0);
  const errors = points.reduce((s, p) => s + p.errors, 0);
  const success = Math.max(0, requests - errors);
  const avgLatencyMs = Math.round(
    points.reduce((s, p) => s + p.latencyMs * p.requests, 0) / Math.max(1, requests),
  );
  const inputTokens = points.reduce((s, p) => s + p.inputTokens, 0);
  const outputTokens = points.reduce((s, p) => s + p.outputTokens, 0);
  const spanHours = Math.max(
    0.25,
    (points[points.length - 1]!.ts - points[0]!.ts) / (1000 * 60 * 60),
  );

  return {
    requests,
    successRate: requests ? Math.round((success / requests) * 1000) / 10 : 0,
    avgLatencyMs,
    errorRate: requests ? Math.round((errors / requests) * 1000) / 10 : 0,
    inputTokens,
    outputTokens,
    throughputRps: Math.round((requests / (spanHours * 3600)) * 100) / 100,
    timeToFirstTokenMs: streaming ? Math.max(80, Math.round(avgLatencyMs * 0.22)) : undefined,
  };
}

export function buildMonitoringRequestRows(
  monitoringSeed: number,
  simulatedTests: DeploymentSimulatedTestRecord[] | undefined,
  limit = 8,
): MonitoringRequestRow[] {
  const demoRows: MonitoringRequestRow[] = Array.from({ length: limit }, (_, i) => {
    const r = hash(monitoringSeed, i * 31 + 9);
    const latencyMs = 160 + (r % 500);
    const tokens = 80 + (r % 220);
    return {
      id: `mon-req-${monitoringSeed}-${i}`,
      timestamp: new Date(Date.now() - (i + 2) * 45 * 60 * 1000).toISOString(),
      requestType: i % 3 === 0 ? "chat.completion" : "chat.completion",
      status: r % 19 === 0 ? "error" : "success",
      latencyMs,
      tokens,
      source: "demo",
    };
  });

  const testRows: MonitoringRequestRow[] = (simulatedTests ?? []).slice(0, 6).map((t) => ({
    id: t.id,
    timestamp: t.createdAt,
    requestType: "simulated.test",
    status: t.status === "success" ? "success" : "error",
    latencyMs: t.latencyMs,
    tokens: t.inputTokens + t.outputTokens,
    source: "simulated-test",
  }));

  return [...testRows, ...demoRows]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit + 4);
}