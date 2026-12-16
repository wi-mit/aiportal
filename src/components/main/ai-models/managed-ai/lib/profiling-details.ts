import { seededRandom } from "./deterministic";
import type { ManagedAiProfilingRun, SlaVerdict } from "./types";

export type MetricResult = "pass" | "fail";

export interface ForecastRow {
  metric: "latencyP50" | "latencyP95" | "errorRate" | "latencyP99" | "successRate";
  observed: string;
  threshold: string;
  percentOfLimit: number;
  exceeded: number;
  allowed: number;
  notMeasured: number;
  result: MetricResult;
}

export interface SlaRow {
  metric:
    | "latencyP50"
    | "latencyP95"
    | "latencyP99"
    | "errorRate"
    | "successRate"
    | "costPerTransaction"
    | "retryRate"
    | "semanticQuality"
    | "acceptedAnswerRate";
  result: MetricResult;
  actual: string;
  threshold: string;
  advisory: boolean;
}

export interface ReportRow {
  id: string;
  metric: string;
  value: string;
}

export interface DistributionRow {
  label: "p50" | "p75" | "p90" | "p95" | "p99";
  value: number;
}

export interface ProfilingDetails {
  verdict: SlaVerdict;
  forecastRows: ForecastRow[];
  slaRows: SlaRow[];
  reportRows: ReportRow[];
  traces: { total: number; finished: number; failed: number };
  langfuse: {
    avgTtftMs: number;
    p95TtftMs: number;
    p95LatencyMs: number;
    avgLatencyMs: number;
    totalCost: string;
    totalTokens: number;
    throughputPerMin: string;
    errorRate: string;
    latencyDistribution: DistributionRow[];
    ttftDistribution: DistributionRow[];
  };
  evaluation: {
    acceptedAnswerRate: number;
    semanticQuality: number;
    evaluated: number;
    passed: number;
    judge: string;
    threshold: number;
    job: string;
  };
  timeSplit: { appMs: number; modelMs: number; databaseMs: number; toolMs: number };
}

function ms(value: number): string {
  return `${value.toFixed(2)}ms`;
}

/** Builds the full profiling report from a recorded run. Deterministic per run id. */
export function buildProfilingDetails(run: ManagedAiProfilingRun): ProfilingDetails {
  const rand = seededRandom(run.id);
  const fail = run.verdict === "fail";

  const p50 = Math.round(4000 + rand() * 5000);
  const p95 = fail ? 94000 + Math.round(rand() * 6000) : Math.round(p50 * 2.3);
  const p99 = fail ? 121000 + Math.round(rand() * 8000) : Math.round(p50 * 3.8);
  const costPerTx = 0.0017 + rand() * 0.04;
  const finished = run.totalRequests;
  const failedTraces = fail ? 3 : 0;
  const errorRate = (failedTraces / run.totalRequests) * 100;
  const successRate = 100 - errorRate;

  const pct = (value: number, limit: number) => Math.min(100, Math.round((value / limit) * 100));

  const forecastRows: ForecastRow[] = [
    {
      metric: "latencyP50",
      observed: `${(p50 / 1000).toFixed(1)} s`,
      threshold: "20.0 s",
      percentOfLimit: pct(p50, 20000),
      exceeded: 2,
      allowed: 25,
      notMeasured: 0,
      result: "pass",
    },
    {
      metric: "latencyP95",
      observed: `${(p95 / 1000).toFixed(1)} s`,
      threshold: "90.0 s",
      percentOfLimit: pct(p95, 90000),
      exceeded: fail ? 3 : 0,
      allowed: 2,
      notMeasured: 0,
      result: fail ? "fail" : "pass",
    },
    {
      metric: "errorRate",
      observed: `${errorRate.toFixed(0)}%`,
      threshold: "10%",
      percentOfLimit: pct(errorRate, 10),
      exceeded: 0,
      allowed: 5,
      notMeasured: 0,
      result: "pass",
    },
    {
      metric: "latencyP99",
      observed: `${(p99 / 1000).toFixed(1)} s`,
      threshold: "120.0 s",
      percentOfLimit: pct(p99, 120000),
      exceeded: 0,
      allowed: 0,
      notMeasured: 0,
      result: fail && p99 > 120000 ? "fail" : "pass",
    },
    {
      metric: "successRate",
      observed: `${successRate.toFixed(0)}%`,
      threshold: "90%",
      percentOfLimit: Math.round(successRate),
      exceeded: 0,
      allowed: 0,
      notMeasured: 0,
      result: "pass",
    },
  ];

  const semanticQuality = Number((0.2 + rand() * 0.08).toFixed(4));
  const acceptedAnswer = Math.round(26 + rand() * 6);

  const slaRows: SlaRow[] = [
    { metric: "latencyP50", result: "pass", actual: ms(p50), threshold: "20000.0ms", advisory: false },
    {
      metric: "latencyP95",
      result: fail ? "fail" : "pass",
      actual: ms(p95),
      threshold: "90000.0ms",
      advisory: false,
    },
    {
      metric: "latencyP99",
      result: forecastRows[3].result,
      actual: ms(p99),
      threshold: "120000.0ms",
      advisory: false,
    },
    {
      metric: "errorRate",
      result: "pass",
      actual: `${errorRate.toFixed(1)}%`,
      threshold: "10.0%",
      advisory: false,
    },
    {
      metric: "successRate",
      result: "pass",
      actual: `${successRate.toFixed(1)}%`,
      threshold: "90.0%",
      advisory: false,
    },
    {
      metric: "costPerTransaction",
      result: "pass",
      actual: `$${costPerTx.toFixed(4)}`,
      threshold: "$0.1",
      advisory: false,
    },
    { metric: "retryRate", result: "pass", actual: "0.0%", threshold: "10.0%", advisory: false },
    {
      metric: "semanticQuality",
      result: "fail",
      actual: `${semanticQuality}score`,
      threshold: "0.6score",
      advisory: true,
    },
    {
      metric: "acceptedAnswerRate",
      result: "fail",
      actual: `${acceptedAnswer}.0%`,
      threshold: "60.0%",
      advisory: true,
    },
  ];

  const tokensIn = Math.round(90000 + rand() * 50000);
  const tokensOut = Math.round(2000 + rand() * 4000);
  const modelCalls = (1 + rand() * 1.5).toFixed(2);
  const ttft50 = Math.round(p50 * 0.8);
  const ttft95 = Math.round(p95 * 0.74);

  const reportRows: ReportRow[] = [
    { id: "1", metric: "costPerTransaction", value: `$${costPerTx.toFixed(4)} avg ($${(costPerTx * run.totalRequests).toFixed(4)} total)` },
    { id: "2", metric: "costPerSuccessfulTx", value: `$${(costPerTx * 1.2).toFixed(4)} avg` },
    { id: "3", metric: "tokensPerTransaction", value: `${tokensIn + tokensOut} avg (in:${tokensIn} / out:${tokensOut})` },
    { id: "4", metric: "modelCallsPerTransaction", value: `${modelCalls} (${Math.round(Number(modelCalls) * run.totalRequests)} total)` },
    { id: "5", metric: "toolCallsPerTransaction", value: "0.0" },
    { id: "6", metric: "gbAccessedPerTransaction", value: "N/A" },
    { id: "7", metric: "vectorDbQueriesPerTx", value: "0.0" },
    { id: "8", metric: "latencyPercentiles", value: `${p50}ms / ${p95}ms / ${p99}ms` },
    { id: "9", metric: "ttftPercentiles", value: `${ttft50}ms / ${ttft95}ms` },
    { id: "10", metric: "workflowSuccessRate", value: `${successRate.toFixed(2)}%` },
    { id: "11", metric: "retryRate", value: "0.00%" },
    { id: "12", metric: "errorRate", value: `${errorRate.toFixed(2)}%` },
    { id: "13", metric: "humanEscalationRate", value: "0.00%" },
    { id: "13b", metric: "reAskRate", value: "0.00%" },
    { id: "14", metric: "acceptedAnswerRate", value: `${acceptedAnswer}.00%` },
    { id: "15", metric: "costByTenant", value: "N/A" },
    { id: "16", metric: "storageGrowthRate", value: "N/A" },
    { id: "17", metric: "gpuCpuUtilization", value: "N/A" },
  ];

  const distribution = (base: number): DistributionRow[] => [
    { label: "p50", value: Math.round(base * 0.82) },
    { label: "p75", value: Math.round(base * 1.1) },
    { label: "p90", value: Math.round(base * 1.65) },
    { label: "p95", value: Math.round(base * 1.9) },
    { label: "p99", value: Math.round(base * 3.1) },
  ];

  return {
    verdict: run.verdict,
    forecastRows,
    slaRows,
    reportRows,
    traces: { total: run.totalRequests, finished, failed: failedTraces },
    langfuse: {
      avgTtftMs: Math.round(ttft50 * 1.2),
      p95TtftMs: ttft95,
      p95LatencyMs: p95,
      avgLatencyMs: Math.round(p50 * 1.2),
      totalCost: `$${(costPerTx * run.totalRequests).toFixed(4)}`,
      totalTokens: (tokensIn + tokensOut) * run.totalRequests,
      throughputPerMin: (run.totalRequests / (1.26 + rand() * 0.2)).toFixed(1),
      errorRate: `${errorRate.toFixed(1)}%`,
      latencyDistribution: distribution(p50),
      ttftDistribution: distribution(ttft50),
    },
    evaluation: {
      acceptedAnswerRate: acceptedAnswer,
      semanticQuality,
      evaluated: run.totalRequests,
      passed: Math.round((acceptedAnswer / 100) * run.totalRequests),
      judge: "glm-5-3-flash",
      threshold: 0.6,
      job: `profile-resp-${run.id}`,
    },
    timeSplit: {
      appMs: 42,
      modelMs: Math.round(p50 * 0.94),
      databaseMs: 0,
      toolMs: 0,
    },
  };
}

/** Demo presentation mode: all workloads qualify for deployment after profiling. */
export function pickProfilingVerdict(_templateKey: string): SlaVerdict {
  return "pass";
}
