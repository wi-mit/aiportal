import { slugFromDisplayName } from "../../lib/customer-model-adapters";
import { createDefaultRateLimitRules } from "../../lib/rate-limit-types";
import {
  getCompatiblePlans,
  getModelVersions,
} from "./compatibility";
import { getComputePlan } from "../mock/compute-plans";
import { DEFAULT_PARENT_PROJECT_REF } from "../../projects/mock/seed";
import type { DeploymentWizardSchema } from "./schema";
import { DEMO_SUBNET_ID, DEMO_VCN_ID } from "@/lib/demo-tenancy";
import { fillDeploymentHiddenDefaults } from "./wizard-defaults";

/** Demo-ready defaults for the create wizard (fully editable). */
export function buildExampleDeploymentWizardValues(
  modelId = "deepseek-v4-1-flash",
): DeploymentWizardSchema {
  const displayName = "deepseek-flash-endpoint";
  const slug = slugFromDisplayName(displayName);
  const regionId = "aiportal-dso-dubai";
  const versions = getModelVersions(modelId);
  const modelVersion = versions[0] ?? "latest";
  const plans = getCompatiblePlans(modelId, regionId);
  const computePlanId =
    plans.find((p) => p.id === "std-a10x1")?.id ?? plans[0]?.id ?? "std-a10x1";
  const plan = getComputePlan(computePlanId);
  const gpuQuantity = plan?.gpuQuantity ?? 1;

  return fillDeploymentHiddenDefaults({
    displayName,
    deploymentName: slug,
    projectId: DEFAULT_PARENT_PROJECT_REF,
    workspaceId: "proj-gitex-production",
    huggingFaceToken: "hf_demo_prefill_placeholder",
    modelId,
    modelVersion,
    regionId,
    environment: "development",
    description: "Inference endpoint",
    computePlanId,
    gpuQuantity,
    initialReplicas: 1,
    autoscalingEnabled: false,
    minReplicas: 1,
    maxReplicas: 1,
    scaleToZero: false,
    maxConcurrency: 32,
    requestTimeoutSec: 60,
    endpointDisplayName: displayName,
    endpointName: slug,
    endpointVisibility: "private",
    customDomain: "",
    allowedIpRanges: "",
    apiKeyMode: "later",
    apiKeyDisplayName: "",
    apiKeyExistingId: "",
    apiKeyScope: "deployment",
    apiKeyExpiresAt: "90d",
    apiKeyDescription: "",
    apiKeyIpRestrictions: "",
    rateLimitRules: createDefaultRateLimitRules(),
    rateLimitPerMin: 120,
    confirmTerms: false,
    inferenceMode: "streaming",
    temperature: 0.7,
    deploymentScaleIndex: 2,
    fqdn: `${slug}.aiportal.local`,
    servicePort: 443,
    vcnId: DEMO_VCN_ID,
    subnetId: DEMO_SUBNET_ID,
    securityGroupId: "",
    apiKeyPrincipals: [],
    tags: ["env=production"],
  });
}