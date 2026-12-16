import type { ManagedAiEndpoint, ManagedAiWorkload } from "./types";

export type ManagedAiWorkflowStepId =
  | "scan"
  | "discover"
  | "ingest"
  | "profile"
  | "deploy"
  | "report";

export const MANAGED_AI_WORKFLOW_STEP_IDS: ManagedAiWorkflowStepId[] = [
  "scan",
  "discover",
  "ingest",
  "profile",
  "deploy",
  "report",
];

export type WorkflowStepState = "complete" | "current" | "upcoming";

export function workflowStepStates(input: {
  repositoryCount: number;
  workloadCount: number;
  hasIngested: boolean;
  hasProfiled: boolean;
  hasDeployed: boolean;
}): Record<ManagedAiWorkflowStepId, WorkflowStepState> {
  const scanDone = input.repositoryCount > 0;
  const discoverDone = input.workloadCount > 0;
  const ingestDone = input.hasIngested;
  const profileDone = input.hasProfiled;
  const deployDone = input.hasDeployed;
  const reportDone = deployDone;

  const flags = [scanDone, discoverDone, ingestDone, profileDone, deployDone, reportDone];
  const firstIncomplete = flags.findIndex((done) => !done);

  const stateFor = (index: number, done: boolean): WorkflowStepState => {
    if (done) return "complete";
    if (firstIncomplete === index) return "current";
    return "upcoming";
  };

  return {
    scan: stateFor(0, scanDone),
    discover: stateFor(1, discoverDone),
    ingest: stateFor(2, ingestDone),
    profile: stateFor(3, profileDone),
    deploy: stateFor(4, deployDone),
    report: stateFor(5, reportDone),
  };
}

export type ContinueActionKind =
  | "scan"
  | "open_workload"
  | "ingest"
  | "profile"
  | "deploy"
  | "view_report"
  | "open_playground"
  | "review_sla";

export interface ContinueAction {
  kind: ContinueActionKind;
  workloadId?: string;
  scenarioId?: string;
  href: string;
}

export function pickContinueAction(
  workloads: ManagedAiWorkload[],
  hasRepositories: boolean,
  endpoints: ManagedAiEndpoint[] = [],
): ContinueAction | null {
  if (!hasRepositories) {
    return { kind: "scan", href: "/ai-models/managed-ai/scan" };
  }
  if (workloads.length === 0) {
    return { kind: "scan", href: "/ai-models/managed-ai/scan" };
  }

  const runningEndpoint = endpoints.find((endpoint) => endpoint.status === "running");
  if (runningEndpoint) {
    return {
      kind: "open_playground",
      workloadId: runningEndpoint.workloadId,
      href: `/ai-models/managed-ai/deployments/${runningEndpoint.id}?tab=playground`,
    };
  }

  const sorted = [...workloads].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
  const workload = sorted[0];

  for (const scenario of workload.scenarios) {
    const ingesting = ["queued", "running"].includes(scenario.ingestion.status);
    const profiling = ["queued", "running"].includes(scenario.profiling.status);
    const deploying = ["queued", "running"].includes(scenario.deployment.status);

    if (scenario.ingestion.status !== "succeeded" && !ingesting) {
      return {
        kind: "ingest",
        workloadId: workload.id,
        scenarioId: scenario.id,
        href: `/ai-models/managed-ai/workloads/${workload.id}`,
      };
    }
    if (
      scenario.ingestion.status === "succeeded" &&
      scenario.profiling.status !== "succeeded" &&
      !profiling
    ) {
      return {
        kind: "profile",
        workloadId: workload.id,
        scenarioId: scenario.id,
        href: `/ai-models/managed-ai/workloads/${workload.id}`,
      };
    }
    if (
      scenario.profiling.status === "succeeded" &&
      scenario.profiling.verdict === "fail" &&
      scenario.deployment.status !== "succeeded"
    ) {
      return {
        kind: "review_sla",
        workloadId: workload.id,
        scenarioId: scenario.id,
        href: scenario.profiling.profilingRunId
          ? `/ai-models/managed-ai/profiling/${scenario.profiling.profilingRunId}`
          : `/ai-models/managed-ai/workloads/${workload.id}`,
      };
    }
    if (
      scenario.profiling.status === "succeeded" &&
      scenario.profiling.verdict === "pass" &&
      scenario.deployment.status !== "succeeded" &&
      !deploying
    ) {
      return {
        kind: "deploy",
        workloadId: workload.id,
        scenarioId: scenario.id,
        href: `/ai-models/managed-ai/workloads/${workload.id}`,
      };
    }
  }

  const deployed = workload.scenarios.some((s) => s.deployment.status === "succeeded");
  if (deployed) {
    return {
      kind: "view_report",
      workloadId: workload.id,
      href: `/ai-models/managed-ai/reports/${workload.id}`,
    };
  }

  return {
    kind: "open_workload",
    workloadId: workload.id,
    href: `/ai-models/managed-ai/workloads/${workload.id}`,
  };
}

export function aggregateJourneyFlags(workloads: ManagedAiWorkload[]) {
  return {
    hasIngested: workloads.some((w) =>
      w.scenarios.some((s) => s.ingestion.status === "succeeded"),
    ),
    hasProfiled: workloads.some((w) =>
      w.scenarios.some((s) => s.profiling.status === "succeeded"),
    ),
    hasDeployed: workloads.some((w) =>
      w.scenarios.some((s) => s.deployment.status === "succeeded"),
    ),
  };
}