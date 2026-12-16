import type { ManagedAiWorkload } from "./types";

export type ManagedAiActiveStageKind = "ingestion" | "profiling" | "deployment";

export interface ManagedAiActiveStage {
  kind: ManagedAiActiveStageKind;
  scenarioName: string;
  status: "queued" | "running";
}

function isInProgress(status: string): status is "queued" | "running" {
  return status === "queued" || status === "running";
}

export function findActiveManagedAiStage(
  workload: ManagedAiWorkload,
): ManagedAiActiveStage | null {
  for (const scenario of workload.scenarios) {
    if (isInProgress(scenario.ingestion.status)) {
      return {
        kind: "ingestion",
        scenarioName: scenario.name,
        status: scenario.ingestion.status,
      };
    }
    if (isInProgress(scenario.profiling.status)) {
      return {
        kind: "profiling",
        scenarioName: scenario.name,
        status: scenario.profiling.status,
      };
    }
    if (isInProgress(scenario.deployment.status)) {
      return {
        kind: "deployment",
        scenarioName: scenario.name,
        status: scenario.deployment.status,
      };
    }
  }
  return null;
}