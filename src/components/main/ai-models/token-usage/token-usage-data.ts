import type { ModelDeploymentRecord } from "../deployments/mock/types";
import type { BudgetPolicy } from "../deployments/mock/types";
import {
  buildModelUsageBreakdown,
  buildOverviewSeries,
  type OverviewRange,
} from "../overview/overview-data";
import { getModelById } from "../lib/model-registry";

export type TokenUsageRange = "1d" | "7d" | "30d";

export type TokenUsageTab = "overview" | "metrics" | "models" | "budget";

export interface TokenUsageFilters {
  runningOnly: boolean;
}

export function toOverviewRange(range: TokenUsageRange): OverviewRange {
  if (range === "1d") {
    return "24h";
  }
  return range;
}

export function filterDeployments(
  deployments: ModelDeploymentRecord[],
  filters: TokenUsageFilters,
) {
  if (!filters.runningOnly) {
    return deployments;
  }
  return deployments.filter((d) => d.status === "running");
}

export function buildTokenUsageSnapshot(
  deployments: ModelDeploymentRecord[],
  budget: BudgetPolicy,
  range: TokenUsageRange,
) {
  const overviewRange = toOverviewRange(range);
  const series = buildOverviewSeries(deployments, overviewRange);
  const breakdown = buildModelUsageBreakdown(deployments, overviewRange);
  const points = series.categories.length || 1;

  const totalTokens = series.tokens.reduce((a, b) => a + b, 0);
  const totalRequests = series.requests.reduce((a, b) => a + b, 0);
  const seriesSpend = series.cost.reduce((a, b) => a + b, 0);
  const totalSpend = seriesSpend > 0 ? seriesSpend : budget.currentSpendUsd;
  const tokensPerDay = Math.round(totalTokens / points);
  const spendPerDay = totalSpend / points;
  const modelCount = new Set(deployments.map((d) => d.modelId)).size;
  const efficiency = totalSpend > 0 ? totalTokens / totalSpend : 0;
  const tokensPerDollar = totalSpend > 0 ? efficiency : 0;

  const top = breakdown[0];
  const topName = top ? (getModelById(top.modelId)?.name ?? top.modelId) : null;

  const inputTokens = Math.round(totalTokens * 0.62);
  const outputTokens = Math.round(totalTokens * 0.33);
  const cacheTokens = Math.round(totalTokens * 0.03);
  const imageTokens = Math.max(0, totalTokens - inputTokens - outputTokens - cacheTokens);

  const imageDeployments = deployments.filter((d) => {
    const m = getModelById(d.modelId);
    return m?.playgroundInterface === "image";
  });
  const imagesGenerated =
    totalTokens > 0 || totalRequests > 0
      ? imageDeployments.length * (range === "1d" ? 2 : range === "7d" ? 14 : 42)
      : 0;
  const megapixels = (imagesGenerated * 0.25).toFixed(2);

  const modelRows = breakdown.map((row) => {
    const share = totalRequests > 0 ? row.requests / totalRequests : 0;
    const tokens = Math.round(totalTokens * share);
    const cost = Number((totalSpend * share).toFixed(4));
    return {
      modelId: row.modelId,
      name: getModelById(row.modelId)?.name ?? row.modelId,
      requests: row.requests,
      tokens,
      cost,
    };
  });

  return {
    series,
    breakdown,
    modelRows,
    kpis: {
      totalSpend,
      spendPerDay,
      totalTokens,
      tokensPerDay,
      modelCount,
      topSpender: topName,
      efficiency,
      tokensPerDollar,
      imagesGenerated,
      megapixels,
    },
    distribution: {
      input: inputTokens,
      output: outputTokens,
      cache: cacheTokens,
      image: imageTokens,
    },
  };
}