import type { AccessPrincipal } from "@/components/main/paas-journeys/lib/principal-picker-types";

export type DeploymentStatus =
  | "provisioning"
  | "running"
  | "failed"
  | "stopped"
  | "cancelled"
  | "starting"
  | "stopping"
  | "restarting"
  | "deleting";

export type DeploymentEventCategory =
  | "deployment"
  | "configuration"
  | "testing"
  | "lifecycle";

export interface DeploymentLifecycleEvent {
  id: string;
  category: DeploymentEventCategory;
  title: string;
  description: string;
  status: "success" | "info" | "warning" | "error";
  createdAt: string;
}

export interface DeploymentSimulatedTestRecord {
  id: string;
  createdAt: string;
  promptPreview: string;
  status: "success" | "failed";
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  inferenceMode: "streaming" | "batch";
}

export type DeploymentEnvironment = "development" | "staging" | "production";

export type ApiKeySetupMode = "generate" | "existing" | "later";

export interface DeploymentApiKeySetup {
  mode: ApiKeySetupMode;
  displayName?: string;
  existingKeyId?: string;
  scope?: string;
  expiresAt?: string | null;
  description?: string;
  ipRestrictions?: string;
}

export type EndpointVisibility = "private" | "authenticated-public";

export type ApiKeyStatus = "active" | "revoked";

export type BudgetEnforcement = "alert-only" | "hard-limit";

export const DEPLOYMENT_PROVISIONING_STAGES = [
  "request-validation",
  "capacity-reservation",
  "environment-prep",
  "model-loading",
  "inference-init",
  "endpoint-config",
  "health-check",
  "ready",
] as const;

export type DeploymentProvisioningStageId =
  (typeof DEPLOYMENT_PROVISIONING_STAGES)[number];

export interface MockTenantProject {
  id: string;
  name: string;
}

export interface MockTenant {
  organizationId: string;
  organizationName: string;
  projects: MockTenantProject[];
}

export interface ModelComputePlan {
  id: string;
  name: string;
  tier: "development" | "standard" | "performance" | "custom";
  gpuModel: string;
  gpuQuantity: number;
  vcpu: number;
  ramGb: number;
  gpuMemoryGb: number;
  hourlyRateUsd: number;
  supportedModelIds: string[];
  supportedRegionIds: string[];
  inferenceEngine: string;
  autoscalingSupported: boolean;
  maxReplicas: number;
  scaleToZeroSupported: boolean;
}

export interface ModelRegion {
  id: string;
  label: string;
}

export interface ModelVersionOption {
  modelId: string;
  version: string;
  label: string;
}

export interface DeploymentProvisioningState {
  stageIndex: number;
  failed: boolean;
  stageMs?: number;
  demoPace?: "standard" | "fast" | "vip";
  completedAt?: string;
  failureMessage?: string;
}

export interface DeploymentEndpointRef {
  endpointId: string;
  url: string;
  name: string;
}

export interface DeploymentModelAccess {
  huggingFaceTokenConfigured?: boolean;
}

export interface ModelDeploymentRecord {
  id: string;
  name: string;
  displayName?: string;
  deploymentIdentifier?: string;
  description?: string;
  organizationId: string;
  projectId: string;
  /** Notebook workspace project id (workspace selector in wizard). */
  workspaceId?: string;
  modelAccess?: DeploymentModelAccess;
  modelId: string;
  modelVersion: string;
  regionId: string;
  environment: DeploymentEnvironment;
  computePlanId: string;
  gpuQuantity: number;
  inferenceEngine: string;
  initialReplicas: number;
  autoscalingEnabled: boolean;
  minReplicas: number;
  maxReplicas: number;
  scaleToZero: boolean;
  maxConcurrency?: number;
  requestTimeoutSec?: number;
  endpointName: string;
  endpointVisibility: EndpointVisibility;
  customDomain?: string;
  rateLimitPerMin: number;
  allowedIpRanges?: string;
  status: DeploymentStatus;
  createdAt: string;
  updatedAt?: string;
  provisioning?: DeploymentProvisioningState;
  endpoint?: DeploymentEndpointRef;
  monitoringSeed?: number;
  apiKeySetup?: DeploymentApiKeySetup;
  associatedApiKeyIds?: string[];
  rateLimitPolicyId?: string;
  pendingApproval?: {
    requestId: string;
    action: "stop" | "delete";
  };
  inferenceMode?: "streaming" | "batch";
  temperature?: number;
  deploymentScaleIndex?: number;
  fqdn?: string;
  servicePort?: number;
  vcnId?: string;
  subnetId?: string;
  securityGroupId?: string;
  apiKeyPrincipals?: AccessPrincipal[];
  /** `key=value` strings. */
  tags?: string[];
  lifecycleEvents?: DeploymentLifecycleEvent[];
  simulatedTests?: DeploymentSimulatedTestRecord[];
}

export interface ModelEndpointRecord {
  id: string;
  name: string;
  deploymentId: string;
  modelId: string;
  organizationId: string;
  projectId: string;
  url: string;
  visibility: EndpointVisibility;
  authentication: "platform-api-key";
  status: "healthy" | "degraded" | "unavailable";
  regionId: string;
  rateLimitPerMin: number;
  createdAt: string;
  protocol: string;
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  maskedKey: string;
  projectId: string;
  scope: "organization" | "project" | "models" | "endpoints" | string;
  allowedModelIds: string[];
  allowedEndpointIds: string[];
  createdAt: string;
  expiresAt: string | null;
  lastUsedAt: string | null;
  status: ApiKeyStatus;
  description?: string;
}

export interface BudgetPolicy {
  monthlyBudgetUsd: number;
  currentSpendUsd: number;
  periodStart: string;
  periodEnd: string;
  enforcement: BudgetEnforcement;
  thresholds: number[];
  alertAt50: boolean;
  alertAt80: boolean;
  alertAt100: boolean;
}
