import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import { getCompartmentLabel } from "@/components/main/compute/lib/compartments";
import type { MlJobConfiguration, MlJobRecord } from "../mock/types";
import { buildJobFixtureConfig } from "./build-seed-jobs";

const LEGACY_COMPARTMENT_MAP: Record<string, string> = {
  "GITEX Production": DEMO_COMPARTMENT_ID,
  "ML Sandbox": "ml-sandbox",
  "Production Assistants": "prod-assistants",
  "user1-ws": "ml-sandbox",
  "vision-lab-ws": "ml-sandbox",
};

function resolveCompartmentId(legacy?: string, compartmentId?: string): string {
  if (compartmentId?.trim()) {
    return compartmentId;
  }
  if (!legacy) {
    return DEMO_COMPARTMENT_ID;
  }
  return LEGACY_COMPARTMENT_MAP[legacy] ?? legacy;
}

/** Upgrades persisted jobs from the legacy listing shape. */
export function normalizeMlJobRecord(raw: unknown): MlJobRecord | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const row = raw as Partial<MlJobRecord> & { workspace?: string };
  if (!row.id || !row.name || !row.status || !row.createdAt) {
    return null;
  }
  const compartmentId = resolveCompartmentId(row.workspace, row.compartmentId);
  let config: MlJobConfiguration =
    row.config && row.config.environmentId
      ? row.config
      : buildJobFixtureConfig(row.id, row.name);
  if (
    (config.outputDestinationType as string) === "platform_demo"
  ) {
    config = { ...config, outputDestinationType: "platform_managed" };
  }

  return {
    id: row.id,
    name: row.name,
    displayName: row.displayName ?? config.displayName,
    compartmentId,
    status: row.status,
    jobType: row.jobType ?? config.jobType,
    createdAt: row.createdAt,
    startedAt: row.startedAt,
    completedAt: row.completedAt,
    config,
    activity: row.activity?.length ? row.activity : [],
    progressStageIndex: row.progressStageIndex,
    provisioning: row.provisioning,
    failureMessage: row.failureMessage,
  };
}

export function compartmentLabelForJob(job: MlJobRecord): string {
  return getCompartmentLabel(job.compartmentId);
}