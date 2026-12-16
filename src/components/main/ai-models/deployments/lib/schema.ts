import { z } from "zod";
import { buildExampleDeploymentWizardValues } from "./example-deployment-wizard-values";
import { getCompatiblePlans, getModelVersions } from "./compatibility";
import { getModelById } from "../../lib/model-registry";

const slugField = z
  .string()
  .min(3, "Must be at least 3 characters")
  .max(48)
  .regex(
    /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/,
    "Use lowercase letters, numbers, and hyphens",
  );

const displayNameField = z.string().min(3).max(64);

const accessPrincipalSchema = z.object({
  kind: z.enum(["user", "group", "role", "attribute"]),
  id: z.string(),
  label: z.string(),
});

const rateLimitRuleSchema = z.object({
  id: z.string(),
  scope: z.enum([
    "API_KEY",
    "USER",
    "ORGANIZATION",
    "TIER",
    "GROUP",
    "ROLE",
    "ATTRIBUTE",
  ]),
  enabled: z.boolean(),
  subjectId: z.string().optional(),
  requestsPerMinute: z.number().int().positive().optional(),
  tokensPerMinute: z.number().int().positive().optional(),
  requestsPerDay: z.number().int().positive().optional(),
  maxConcurrentRequests: z.number().int().positive().optional(),
});

export const deploymentWizardSchema = z
  .object({
    displayName: displayNameField,
    deploymentName: slugField,
    projectId: z.string().optional(),
    workspaceId: z.string().min(1, "Workspace is required"),
    huggingFaceToken: z.string().max(256).optional(),
    modelId: z.string().min(1, "Model is required"),
    modelVersion: z.string().min(1, "Version is required"),
    regionId: z.string().min(1, "Region is required"),
    environment: z.enum(["development", "staging", "production"]),
    description: z.string().max(500).optional(),
    computePlanId: z.string().min(1, "Compute plan is required"),
    gpuQuantity: z.number().int().min(1).max(8),
    initialReplicas: z.number().int().min(1),
    autoscalingEnabled: z.boolean(),
    minReplicas: z.number().int().min(1),
    maxReplicas: z.number().int().min(1),
    scaleToZero: z.boolean(),
    maxConcurrency: z.number().int().min(1).max(500).optional(),
    requestTimeoutSec: z.number().int().min(5).max(300).optional(),
    endpointDisplayName: z.string().min(3).max(64),
    endpointName: slugField,
    endpointVisibility: z.enum(["private", "authenticated-public"]),
    customDomain: z.string().max(120).optional(),
    allowedIpRanges: z.string().max(200).optional(),
    apiKeyMode: z.enum(["generate", "existing", "later"]),
    apiKeyDisplayName: z.string().max(64).optional(),
    apiKeyExistingId: z.string().optional(),
    apiKeyScope: z.string().optional(),
    apiKeyExpiresAt: z.string().optional(),
    apiKeyDescription: z.string().max(200).optional(),
    apiKeyIpRestrictions: z.string().max(200).optional(),
    rateLimitRules: z.array(rateLimitRuleSchema),
    rateLimitPerMin: z.number().int().min(10).max(10000).optional(),
    inferenceMode: z.enum(["streaming", "batch"]),
    temperature: z.number().min(0.1).max(1),
    deploymentScaleIndex: z.number().int().min(0).max(15),
    fqdn: z.string().max(253).optional(),
    servicePort: z.number().int().min(1).max(65535),
    vcnId: z.string().optional(),
    subnetId: z.string().optional(),
    securityGroupId: z.string().optional(),
    apiKeyPrincipals: z.array(accessPrincipalSchema),
    tags: z.array(z.string()),
    confirmTerms: z.boolean().optional(),
  })
  .refine((data) => !data.autoscalingEnabled || data.minReplicas <= data.maxReplicas, {
    path: ["maxReplicas"],
    message: "Max replicas must be >= min replicas",
  })
  .refine(
    (data) =>
      data.apiKeyMode !== "generate" ||
      (data.apiKeyDisplayName && data.apiKeyDisplayName.length >= 3),
    { path: ["apiKeyDisplayName"], message: "API key name is required" },
  )
  .refine(
    (data) =>
      data.apiKeyMode !== "existing" || Boolean(data.apiKeyExistingId?.length),
    { path: ["apiKeyExistingId"], message: "Select an API key" },
  );

export type DeploymentWizardSchema = z.infer<typeof deploymentWizardSchema>;

export type WizardStepId =
  | "endpoint"
  | "modelCapacity"
  | "networking"
  | "accessTags"
  | "review";

export const stepFieldMap: Record<WizardStepId, (keyof DeploymentWizardSchema)[]> = {
  endpoint: ["displayName", "endpointName", "workspaceId", "description"],
  modelCapacity: [
    "modelId",
    "modelVersion",
    "huggingFaceToken",
    "computePlanId",
    "gpuQuantity",
    "initialReplicas",
    "inferenceMode",
    "temperature",
    "deploymentScaleIndex",
  ],
  networking: ["fqdn", "servicePort", "vcnId", "subnetId", "securityGroupId"],
  accessTags: ["apiKeyPrincipals", "tags"],
  review: ["confirmTerms"],
};

export function getDefaultWizardValues(modelId?: string): DeploymentWizardSchema {
  const base = buildExampleDeploymentWizardValues(modelId?.trim() || undefined);
  if (!modelId?.trim()) {
    return base;
  }
  const id = modelId.trim();
  const model = getModelById(id);
  const versions = getModelVersions(id);
  const regionId = base.regionId;
  const plans = getCompatiblePlans(id, regionId);
  const computePlanId = plans[0]?.id ?? base.computePlanId;
  const plan = plans.find((p) => p.id === computePlanId);

  return {
    ...base,
    modelId: id,
    modelVersion: model?.version ?? versions[0] ?? "latest",
    computePlanId,
    gpuQuantity: plan?.gpuQuantity ?? base.gpuQuantity,
  };
}