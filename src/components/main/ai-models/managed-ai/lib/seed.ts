import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { scanRepository, seedCommit } from "./scan";
import type {
  ManagedAiEndpoint,
  ManagedAiProfilingRun,
  ManagedAiState,
  ManagedAiWorkload,
  ReportDataset,
} from "./types";

export const MANAGED_AI_SEED_REPOSITORY_URL =
  "https://github.com/duaidev";

export const SEED_DATASETS: ReportDataset[] = [
  {
    id: "ds-9afe0b7030e6",
    records: 50,
    artifacts: 1,
    createdAt: "2026-11-27T12:43:00.000Z",
  },
  {
    id: "ds-bd3bd3c9d4c8",
    records: 150,
    artifacts: 3,
    createdAt: "2026-11-24T04:47:00.000Z",
  },
  {
    id: "ds-65a49cc027cb",
    records: 100,
    artifacts: 2,
    createdAt: "2026-11-19T09:54:00.000Z",
  },
];

function withLifecycle(
  workloads: ManagedAiWorkload[],
  templateKey: string,
  patch: (workload: ManagedAiWorkload) => ManagedAiWorkload,
): ManagedAiWorkload[] {
  return workloads.map((w) => (w.templateKey === templateKey ? patch(w) : w));
}

/** First-load state: one scanned repository with a fully profiled and deployed workload. */
export function buildSeedState(): ManagedAiState {
  const compartmentId = listComputeCompartments()[0]?.id ?? "proj-ai-research";
  const scanned = scanRepository(
    {
      repositoryUrl: MANAGED_AI_SEED_REPOSITORY_URL,
      branch: "main",
      path: "python/agents/",
      compartmentId,
    },
    {
      now: new Date("2026-11-24T23:11:00.000Z"),
      commit: seedCommit("adk-samples2"),
    },
  );

  const activity = "2026-11-24T23:40:00.000Z";
  let workloads = withLifecycle(scanned.workloads, "llm-auditor", (w) => ({
    ...w,
    scenarios: w.scenarios.map((s) =>
      s.kind === "native"
        ? {
            ...s,
            ingestion: { status: "succeeded", runId: "run-1055ac224f10", lastActivity: "2026-11-24T23:23:00.000Z" },
            deployment: {
              status: "succeeded",
              runId: "run-e492d7e9e323",
              lastActivity: activity,
              url: "https://llm-auditor-service.managed.gitex.aiportal.local/v1/interact",
            },
            profiling: {
              status: "succeeded",
              runId: "run-d721415d7e5f",
              lastActivity: "2026-11-27T12:43:00.000Z",
              verdict: "pass",
              profilingRunId: "run-d721415d7e5f",
            },
          }
        : s,
    ),
  }));
  workloads = withLifecycle(workloads, "story-teller", (w) => ({
    ...w,
    scenarios: w.scenarios.map((s) =>
      s.kind === "native"
        ? {
            ...s,
            ingestion: { status: "succeeded", runId: "run-7be21c90a4d2", lastActivity: "2026-11-24T23:11:00.000Z" },
          }
        : s,
    ),
  }));

  const auditor = workloads.find((w) => w.templateKey === "llm-auditor");
  const auditorScenario = auditor?.scenarios.find((s) => s.kind === "native");

  const endpoints: ManagedAiEndpoint[] =
    auditor && auditorScenario
      ? [
          {
            id: "mai-ep-llm-auditor",
            name: "llm-auditor-native",
            workloadId: auditor.id,
            workloadName: auditor.name,
            scenarioId: auditorScenario.id,
            scenarioName: auditorScenario.name,
            compartmentId,
            status: "running",
            endpointUrl: auditorScenario.deployment.url ?? "",
            interactions: 36,
            createdAt: activity,
          },
        ]
      : [];

  const profilingRuns: ManagedAiProfilingRun[] =
    auditor && auditorScenario
      ? [
          {
            id: "run-d721415d7e5f",
            workloadId: auditor.id,
            scenarioId: auditorScenario.id,
            workloadName: auditor.name,
            scenarioName: auditorScenario.name,
            startedAt: "2026-11-27T12:40:00.000Z",
            finishedAt: "2026-11-27T12:43:00.000Z",
            verdict: "pass",
            totalRequests: 50,
            concurrency: 6,
          },
        ]
      : [];

  return {
    repositories: [scanned.repository],
    workloads,
    dataSources: scanned.dataSources,
    endpoints,
    profilingRuns,
    selectedDatasets: auditor ? { [auditor.id]: SEED_DATASETS[0].id } : {},
    extraDatasets: {},
    liveReportSessions: {},
    activityEvents: [],
  };
}
