import type { ModelDeploymentRecord } from "../deployments/mock/types";
import type { AiActivityEvent } from "../lib/activity-log";

export type OverviewRange = "live" | "1h" | "24h" | "7d" | "30d" | "90d";

/** Scales demo inference volume; spend series remain zeroed for billing preview. */
export const OVERVIEW_REQUEST_SCALE = 1;

function hash(seed: number, salt: number): number {
  let h = seed ^ salt;
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

function rangePointCount(range: OverviewRange): number {
  if (range === "live") return 12;
  if (range === "1h") return 6;
  if (range === "24h") return 24;
  if (range === "7d") return 7;
  if (range === "30d") return 15;
  return 13;
}

function rangeCategory(range: OverviewRange, index: number): string {
  if (range === "live" || range === "1h") return `T${index + 1}`;
  if (range === "24h") return `${index}:00`;
  if (range === "30d") return `D${(index + 1) * 2}`;
  if (range === "90d") return `W${index + 1}`;
  return `D${index + 1}`;
}

function rangeRequestMultiplier(range: OverviewRange): number {
  if (range === "live") return 0.12;
  if (range === "1h") return 0.18;
  if (range === "24h") return 0.45;
  if (range === "7d") return 1;
  if (range === "30d") return 1.8;
  return 2.4;
}

function deploymentActivityWeight(status: ModelDeploymentRecord["status"]): number {
  switch (status) {
    case "running":
      return 1;
    case "stopped":
      return 0.15;
    case "starting":
    case "provisioning":
      return 0.35;
    default:
      return 0;
  }
}

function seedForDeployment(deployment: ModelDeploymentRecord): number {
  if (typeof deployment.monitoringSeed === "number") {
    return deployment.monitoringSeed;
  }
  let h = 0;
  for (let i = 0; i < deployment.id.length; i += 1) {
    h = (Math.imul(31, h) + deployment.id.charCodeAt(i)) >>> 0;
  }
  return h || 1;
}

function activeDeployments(deployments: ModelDeploymentRecord[]): ModelDeploymentRecord[] {
  const running = deployments.filter((d) => deploymentActivityWeight(d.status) > 0);
  return running.length > 0 ? running : deployments;
}

function pointRequestsForDeployment(
  deployment: ModelDeploymentRecord,
  range: OverviewRange,
  pointIndex: number,
): number {
  const weight = deploymentActivityWeight(deployment.status);
  if (weight <= 0) {
    return 0;
  }
  const seed = seedForDeployment(deployment);
  const rangeSalt = range.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const r = hash(seed, pointIndex * 17 + rangeSalt);
  const base = 6 + (r % 16);
  return Math.round(
    base * weight * rangeRequestMultiplier(range) * OVERVIEW_REQUEST_SCALE,
  );
}

function pointTokensForRequests(
  deployment: ModelDeploymentRecord,
  range: OverviewRange,
  pointIndex: number,
  requests: number,
): number {
  if (requests <= 0) {
    return 0;
  }
  const seed = seedForDeployment(deployment);
  const rangeSalt = range.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const r = hash(seed, pointIndex * 23 + rangeSalt + 3);
  const tokensPerRequest = 150 + (r % 180);
  return requests * tokensPerRequest;
}

export function buildOverviewSeries(
  deployments: ModelDeploymentRecord[],
  range: OverviewRange,
) {
  const points = rangePointCount(range);
  const categories: string[] = [];
  const requests: number[] = [];
  const tokens: number[] = [];
  const latencyP95: number[] = [];
  const gpuUtil: number[] = [];
  const active = activeDeployments(deployments);

  for (let i = 0; i < points; i += 1) {
    categories.push(rangeCategory(range, i));

    let pointRequests = 0;
    let pointTokens = 0;
    for (const deployment of active) {
      const depRequests = pointRequestsForDeployment(deployment, range, i);
      pointRequests += depRequests;
      pointTokens += pointTokensForRequests(deployment, range, i, depRequests);
    }

    requests.push(pointRequests);
    tokens.push(pointTokens);

    const mix = hash(91, i * 11 + points);
    latencyP95.push(210 + (mix % 420));
    gpuUtil.push(28 + (mix % 52));
  }

  const zeros = (): number[] => Array.from({ length: points }, () => 0);

  return {
    requests,
    tokens,
    cost: zeros(),
    costStackBase: zeros(),
    costStackMid: zeros(),
    costStackTop: zeros(),
    latencyP95,
    gpuUtil,
    categories,
  };
}

export function buildModelUsageBreakdown(
  deployments: ModelDeploymentRecord[],
  range: OverviewRange = "7d",
) {
  const map = new Map<string, number>();
  const points = rangePointCount(range);
  const active = activeDeployments(deployments);

  for (const deployment of active) {
    let total = 0;
    for (let i = 0; i < points; i += 1) {
      total += pointRequestsForDeployment(deployment, range, i);
    }
    if (total > 0) {
      map.set(deployment.modelId, (map.get(deployment.modelId) ?? 0) + total);
    }
  }

  return [...map.entries()]
    .map(([modelId, requestTotal]) => ({ modelId, requests: requestTotal }))
    .sort((a, b) => b.requests - a.requests)
    .slice(0, 5);
}

export function filterActivityForRange(
  events: AiActivityEvent[],
  range: OverviewRange,
): AiActivityEvent[] {
  const hours =
    range === "live"
      ? 1
      : range === "1h"
        ? 1
        : range === "24h"
          ? 24
          : range === "7d"
            ? 168
            : range === "30d"
              ? 720
              : 2160;
  const since = Date.now() - hours * 3600_000;
  return events.filter((e) => new Date(e.createdAt).getTime() >= since).slice(0, 8);
}