import type { ProvisioningDemoPace } from "@/lib/provisioning-demo-timing";
import type { AccessPrincipal } from "@/components/main/paas-journeys/lib/principal-picker-types";
import type { CodingStrategy, HarnessId } from "@/components/main/paas-journeys/mock/harness-catalog";
import type { HarnessModelRow, ProfilingScheduleMode } from "../lib/harness-models";

export type HarnessProvisioningStageId =
  | "validate"
  | "profile"
  | "models"
  | "endpoint"
  | "health"
  | "ready";

export const HARNESS_PROVISIONING_STAGES: HarnessProvisioningStageId[] = [
  "validate",
  "profile",
  "models",
  "endpoint",
  "health",
  "ready",
];

export interface HarnessProvisioningState {
  stageIndex: number;
  failed: boolean;
  startedAt: string;
  completedAt?: string;
  failureMessage?: string;
  stageMs?: number;
  demoPace?: ProvisioningDemoPace;
}

export type HarnessDeploymentStatus =
  | "provisioning"
  | "running"
  | "failed"
  | "stopped"
  | "queued"
  | "scheduled";

export type HarnessAuthMode = "api-key" | "local" | "saml" | "oidc";

export interface HarnessDeploymentModel extends Omit<HarnessModelRow, "rowId"> {
  outputRatePerMillion: number;
}

export type HarnessEventCategory =
  | "deployment"
  | "configuration"
  | "testing"
  | "lifecycle";

export interface HarnessLifecycleEvent {
  id: string;
  category: HarnessEventCategory;
  title: string;
  description: string;
  status: "success" | "info" | "warning" | "error";
  createdAt: string;
}

export interface HarnessSimulatedTestRecord {
  id: string;
  createdAt: string;
  promptPreview: string;
  status: "success" | "error";
  latencyMs: number;
  harnessType: HarnessId;
}

export interface HarnessDeploymentRecord {
  id: string;
  name: string;
  compartmentLabel: string;
  workspaceId: string;
  harnessId: HarnessId;
  modelIds: string[];
  /** Highest SLA across the models (kept for older records). */
  sla: string;
  authMode: HarnessAuthMode;
  fqdn?: string;
  port: number;
  endpointUrl: string;
  status: HarnessDeploymentStatus;
  createdAt: string;
  configJson: string;
  monthlyChargeAed?: number;
  models?: HarnessDeploymentModel[];
  strategy?: CodingStrategy;
  securityGroupId?: string;
  vcnId?: string;
  subnetId?: string;
  apiKeyPrincipals?: AccessPrincipal[];
  /** `key=value` strings. */
  tags?: string[];
  profileSessionCount?: number;
  profilingMode?: ProfilingScheduleMode;
  profilingScheduledAt?: string;
  localPasswordResetAt?: string;
  provisioning?: HarnessProvisioningState;
  lifecycleEvents?: HarnessLifecycleEvent[];
  simulatedTests?: HarnessSimulatedTestRecord[];
  monitoringSeed?: number;
}
