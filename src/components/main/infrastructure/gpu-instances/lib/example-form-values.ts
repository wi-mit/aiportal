import { DEFAULT_SECURITY_GROUPS, MOCK_ORGANIZATION } from "../mock/catalog";
import { suggestDefaultEnvironment } from "./environment-configuration";
import {
  deriveNetworkAccessMode,
  getDefaultVirtualNetwork,
  getSecurityGroupsForNetwork,
  getSubnetsForVpc,
  patchForNetworkAccessMode,
  resolvePublicIpMode,
  securityGroupAllowsSshById,
  suggestSshUsername,
} from "./network-configuration";
import type { GpuInstanceFormSchema } from "./schema";

/** Sensible starting configuration for the create wizard (fully editable). */
export function buildExampleGpuFormValues(
  base: GpuInstanceFormSchema,
): GpuInstanceFormSchema {
  const instanceName = "gpu-training-01";
  const regionId = "aiportal-dso-dubai";
  const gpuOfferingId = "nvidia-h200-141";

  let form: GpuInstanceFormSchema = {
    ...base,
    instanceName,
    displayName: "AI Training Server",
    organizationId: MOCK_ORGANIZATION.id,
    projectId: "proj-gitex-production",
    regionId,
    workloadType: "ai_training",
    description: "Fine-tuning and experimentation workload for the research workspace.",
    gpuOfferingId,
    gpuQuantity: 1,
    configMode: "recommended",
    computeProfileId: "h200-balanced",
    allocationType: "ON_DEMAND",
    bootDiskName: `${instanceName}-boot`,
    bootDiskSizeGb: 200,
    bootDiskTypeId: "premium-ssd",
    sshKeyId: "ops-laptop",
    trustedSourceCidr: "203.0.113.0/24",
    endpointEnabled: false,
    endpointName: "",
    endpointHostname: "",
    endpointApplicationPort: 8000,
  };

  const envPatch = suggestDefaultEnvironment(form);
  if (envPatch) {
    form = { ...form, ...envPatch };
  }

  const vpc = getDefaultVirtualNetwork(regionId, form.organizationId);
  if (vpc) {
    form.vpcId = vpc.id;
    const subnets = getSubnetsForVpc(vpc.id, regionId);
    const subnet = subnets.find((s) => s.id === "prod-private-a") ?? subnets[0];
    if (subnet) {
      form.subnetId = subnet.id;
    }
  }

  form.sshUsername = suggestSshUsername(form);

  if (form.vpcId) {
    const eligible = getSecurityGroupsForNetwork(
      form.organizationId,
      form.vpcId,
      DEFAULT_SECURITY_GROUPS,
    );
    const networkPatch = patchForNetworkAccessMode("PUBLIC_SSH", eligible, form);
    form = {
      ...form,
      ...networkPatch,
      trustedSourceCidr: form.trustedSourceCidr?.trim() || "203.0.113.0/24",
      sshKeyId: form.sshKeyId || "ops-laptop",
    };
  }

  return form;
}

/** Fill missing demo network settings when access mode and IP/SG state disagree (editable afterward). */
export function reconcilePresentationNetworkForm(
  form: GpuInstanceFormSchema,
  defaults: GpuInstanceFormSchema,
): GpuInstanceFormSchema {
  let next = { ...form };
  const access = deriveNetworkAccessMode(next);
  const publicMode = resolvePublicIpMode(next);
  const needsPublicIpPatch =
    access === "PUBLIC_SSH" && publicMode === "NONE" && defaults.publicIpEnabled;
  const needsTrustedCidr =
    publicMode !== "NONE" && !(next.trustedSourceCidr?.trim() ?? "") && defaults.trustedSourceCidr;
  const needsSshKey = !next.sshKeyId && defaults.sshKeyId;
  const sgAllowsSsh = securityGroupAllowsSshById(next, DEFAULT_SECURITY_GROUPS);

  if (needsPublicIpPatch) {
    next = {
      ...next,
      publicIpEnabled: defaults.publicIpEnabled,
      publicIpMode: defaults.publicIpMode,
      securityPreset: defaults.securityPreset,
      securityGroupId: sgAllowsSsh ? next.securityGroupId : defaults.securityGroupId,
    };
  }
  if (needsTrustedCidr) {
    next.trustedSourceCidr = defaults.trustedSourceCidr;
  }
  if (needsSshKey) {
    next.sshKeyId = defaults.sshKeyId;
  }
  if (access === "PUBLIC_SSH" && !securityGroupAllowsSshById(next, DEFAULT_SECURITY_GROUPS)) {
    next.securityGroupId = defaults.securityGroupId;
    next.securityPreset = defaults.securityPreset;
  }
  if (
    next.securityPreset === "RESTRICTED_SSH" &&
    !securityGroupAllowsSshById(next, DEFAULT_SECURITY_GROUPS)
  ) {
    next.securityGroupId = defaults.securityGroupId;
  }
  if (
    deriveNetworkAccessMode(next) === "PUBLIC_SSH" &&
    resolvePublicIpMode(next) !== "NONE" &&
    !next.trustedSourceCidr?.trim()
  ) {
    next.trustedSourceCidr = defaults.trustedSourceCidr;
  }
  return next;
}