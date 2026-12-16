import { DEMO_SUBNET_ID, DEMO_VCN_ID } from "@/lib/demo-tenancy";
import { slugFromDisplayName } from "../../lib/customer-model-adapters";
import { createDefaultRateLimitRules } from "../../lib/rate-limit-types";
import {
  getCompatibleRegions,
  getModelVersions,
} from "./compatibility";
import type { DeploymentWizardSchema } from "./schema";

export function fillDeploymentHiddenDefaults(
  form: DeploymentWizardSchema,
): DeploymentWizardSchema {
  const slug =
    form.deploymentName.trim() ||
    slugFromDisplayName(form.displayName) ||
    "deployment";

  const versions = form.modelId ? getModelVersions(form.modelId) : ["latest"];
  const modelVersion =
    form.modelVersion.trim() || versions[0] || "latest";

  const regions = form.modelId ? getCompatibleRegions(form.modelId) : [];
  const regionId = form.regionId.trim() || regions[0]?.id || "us-east-1";

  const endpointDisplayName =
    form.endpointDisplayName.trim() || form.displayName.trim() || slug;
  const endpointName = form.endpointName.trim() || slug;

  return {
    ...form,
    deploymentName: slug,
    modelVersion,
    regionId,
    environment: form.environment ?? "development",
    projectId: form.projectId ?? "org-default",
    initialReplicas: form.initialReplicas || 1,
    autoscalingEnabled: false,
    minReplicas: 1,
    maxReplicas: form.maxReplicas || 1,
    scaleToZero: false,
    maxConcurrency: form.maxConcurrency ?? 32,
    requestTimeoutSec: form.requestTimeoutSec ?? 60,
    endpointDisplayName,
    endpointName,
    endpointVisibility: form.endpointVisibility ?? "private",
    customDomain: form.customDomain ?? "",
    allowedIpRanges: form.allowedIpRanges ?? "",
    apiKeyMode: "later",
    apiKeyDisplayName: form.apiKeyDisplayName ?? "",
    apiKeyExistingId: form.apiKeyExistingId ?? "",
    apiKeyScope: form.apiKeyScope ?? "deployment",
    apiKeyExpiresAt: form.apiKeyExpiresAt ?? "90d",
    apiKeyDescription: form.apiKeyDescription ?? "",
    apiKeyIpRestrictions: form.apiKeyIpRestrictions ?? "",
    rateLimitRules:
      form.rateLimitRules?.length > 0
        ? form.rateLimitRules
        : createDefaultRateLimitRules(),
    rateLimitPerMin: form.rateLimitPerMin ?? 120,
    confirmTerms: Boolean(form.confirmTerms),
    description: form.description ?? "",
    huggingFaceToken: form.huggingFaceToken ?? "",
    inferenceMode: form.inferenceMode ?? "streaming",
    temperature: form.temperature ?? 0.7,
    deploymentScaleIndex: form.deploymentScaleIndex ?? 2,
    fqdn: form.fqdn?.trim() || `${endpointName}.aiportal.local`,
    servicePort: form.servicePort ?? 443,
    vcnId: form.vcnId?.trim() || DEMO_VCN_ID,
    subnetId: form.subnetId?.trim() || DEMO_SUBNET_ID,
    securityGroupId: form.securityGroupId ?? "",
    apiKeyPrincipals: form.apiKeyPrincipals ?? [],
    tags: form.tags ?? [],
  };
}