import type { SecurityGroupOption } from "../mock/types";
import {
  gpuInstanceFormSchema,
  stepFieldMap,
  type GpuInstanceFormSchema,
  type WizardStepId,
} from "./schema";
import { validateStorageStep } from "./storage-configuration";
import {
  validateNetworkStep,
  getConnectionMethod,
  deriveNetworkAccessMode,
  securityGroupAllowsSshById,
} from "./network-configuration";
import { validateBasicStep } from "./vm-configuration";
import { validateGpuStep } from "./gpu-configuration";
import { validateEnvironmentStep } from "./environment-configuration";
import { validateEndpointStep } from "./endpoint-configuration";
import { estimateInstanceCost } from "./pricing";
import { getOffering } from "./compatibility";
import { getRegionOfferingView } from "./gpu-configuration";

export type ReviewValidationStatus =
  | "VALID"
  | "WARNING"
  | "INCOMPLETE"
  | "INVALID"
  | "UNKNOWN";

export interface ReviewIssue {
  id: string;
  stepId: WizardStepId;
  stepNumber: number;
  severity: "ERROR" | "WARNING" | "INFO";
  title?: string;
  message: string;
  field?: keyof GpuInstanceFormSchema;
  blocking?: boolean;
}

export interface GpuReviewResult {
  status: ReviewValidationStatus;
  issues: ReviewIssue[];
  canLaunch: boolean;
  stepStatus: Record<WizardStepId, "complete" | "warning" | "error" | "incomplete">;
}

const stepNumber: Record<WizardStepId, number> = {
  basic: 1,
  gpu: 2,
  environment: 3,
  storage: 4,
  network: 5,
  endpoint: 6,
  review: 7,
};

function fieldToStepId(path: string): WizardStepId {
  if (path === "termsAccepted") {
    return "review";
  }
  if (path.startsWith("endpoint")) {
    return "endpoint";
  }
  if (["vpcId", "subnetId", "sshKeyId", "securityGroupId"].includes(path)) {
    return "network";
  }
  if (
    ["bootDiskSizeGb", "bootDiskTypeId", "bootDiskName", "additionalVolumes"].includes(path)
  ) {
    return "storage";
  }
  if (
    [
      "environmentType",
      "environmentImageId",
      "environmentVersion",
      "imageId",
      "imageVersion",
      "startupMode",
      "startupScript",
    ].includes(path)
  ) {
    return "environment";
  }
  if (
    [
      "gpuOfferingId",
      "gpuQuantity",
      "computeProfileId",
      "allocationType",
      "preemptibleAcknowledged",
      "allocationMode",
      "partitionProfileId",
    ].includes(path)
  ) {
    return "gpu";
  }
  return "basic";
}

function mapStepIssues(
  stepId: WizardStepId,
  raw: { field: keyof GpuInstanceFormSchema | "additionalVolumes"; message: string }[],
): ReviewIssue[] {
  return raw.map((issue, index) => ({
    id: `${stepId}-${index}-${issue.field}`,
    stepId,
    stepNumber: stepNumber[stepId],
    severity: "ERROR" as const,
    message: issue.message,
    blocking: true,
    field:
      issue.field === "additionalVolumes"
        ? undefined
        : (issue.field as keyof GpuInstanceFormSchema),
  }));
}

function warningIssues(
  form: GpuInstanceFormSchema,
  securityGroups: SecurityGroupOption[],
): ReviewIssue[] {
  const warnings: ReviewIssue[] = [];

  const offering = getOffering(form.gpuOfferingId);
  const view = offering ? getRegionOfferingView(offering, form.regionId) : null;
  if (view?.availability === "LIMITED") {
    warnings.push({
      id: "gpu-limited",
      stepId: "gpu",
      stepNumber: 2,
      severity: "WARNING",
      message: "GPU capacity is limited in the selected region.",
    });
  }
  if (view?.availability === "UNKNOWN") {
    warnings.push({
      id: "gpu-unknown",
      stepId: "gpu",
      stepNumber: 2,
      severity: "INFO",
      message: "GPU availability cannot be confirmed before deployment validation.",
    });
  }

  if (form.allocationType === "PREEMPTIBLE" && !form.preemptibleAcknowledged) {
    warnings.push({
      id: "preemptible-ack",
      stepId: "gpu",
      stepNumber: 2,
      severity: "ERROR",
      message: "Acknowledge preemptible interruption risk in GPU Configuration.",
      field: "preemptibleAcknowledged",
    });
  }

  if (form.publicIpEnabled && !securityGroupAllowsSshById(form, securityGroups)) {
    warnings.push({
      id: "ssh-blocked",
      stepId: "network",
      stepNumber: 5,
      severity: "ERROR",
      blocking: true,
      title: "SSH Access Needs Attention",
      message:
        "Public IP is enabled but SSH is not permitted by the selected security group.",
    });
  }

  const selectedSg = securityGroups.find((g) => g.id === form.securityGroupId);
  for (const rule of selectedSg?.inboundRules ?? []) {
    if (rule.sourceCidr === "0.0.0.0/0" && rule.fromPort === 22) {
      warnings.push({
        id: "ssh-open",
        stepId: "network",
        stepNumber: 5,
        severity: "WARNING",
        message:
          "SSH is permitted from anywhere on the internet. Restrict source addresses when possible.",
      });
      break;
    }
  }

  if (form.bootDeleteWithInstance) {
    warnings.push({
      id: "boot-delete",
      stepId: "storage",
      stepNumber: 4,
      severity: "WARNING",
      blocking: false,
      title: "Boot Disk Retention",
      message: "Your boot disk will be deleted when the instance is deleted.",
    });
  }

  const pricing = estimateInstanceCost(form);
  if (pricing.pricingIncomplete || pricing.gpuHourly == null) {
    warnings.push({
      id: "pricing-partial",
      stepId: "review",
      stepNumber: 7,
      severity: "WARNING",
      message: "Billing estimate is partial — some rates are unavailable.",
    });
  }

  const connection = getConnectionMethod(form, securityGroups);
  const accessMode = deriveNetworkAccessMode(form);
  if (connection === "SSH_NOT_PERMITTED") {
    warnings.push({
      id: "connection-blocked",
      stepId: "network",
      stepNumber: 5,
      severity: "ERROR",
      blocking: true,
      title: "SSH Access Needs Attention",
      message:
        "The selected security configuration does not permit the requested SSH connection.",
    });
  } else if (
    connection === "PRIVATE_SSH" &&
    accessMode === "PRIVATE" &&
    form.securityGroupId !== "ssh-restricted"
  ) {
    warnings.push({
      id: "private-connection",
      stepId: "network",
      stepNumber: 5,
      severity: "WARNING",
      blocking: false,
      title: "Private Connection Required",
      message:
        "SSH access requires an authorized VPN, bastion host or another supported private connection.",
    });
  }

  return warnings;
}

export function buildGpuReviewResult(
  form: GpuInstanceFormSchema,
  securityGroups: SecurityGroupOption[],
  options?: { instanceNameTaken?: boolean },
): GpuReviewResult {
  const issues: ReviewIssue[] = [
    ...mapStepIssues("basic", validateBasicStep(form)),
    ...mapStepIssues("gpu", validateGpuStep(form)),
    ...mapStepIssues("environment", validateEnvironmentStep(form)),
    ...mapStepIssues("storage", validateStorageStep(form)),
    ...mapStepIssues("network", validateNetworkStep(form, securityGroups)),
    ...mapStepIssues("endpoint", validateEndpointStep(form)),
    ...warningIssues(form, securityGroups),
  ];

  if (options?.instanceNameTaken) {
    issues.push({
      id: "name-taken",
      stepId: "basic",
      stepNumber: 1,
      severity: "ERROR",
      message: "This instance name is already in use for your organization.",
      field: "instanceName",
    });
  }

  const zod = gpuInstanceFormSchema.safeParse(form);
  if (!zod.success) {
    const first = zod.error.issues[0];
    if (first) {
      const path = String(first.path[0]);
      const stepId = fieldToStepId(path);
      issues.push({
        id: `zod-${path}`,
        stepId,
        stepNumber: stepNumber[stepId],
        severity: "ERROR",
        message: first.message,
        field: path as keyof GpuInstanceFormSchema,
      });
    }
  }

  const hasError = issues.some((i) => i.severity === "ERROR" || i.blocking === true);
  const hasWarning = issues.some((i) => i.severity === "WARNING");
  const hasInfo = issues.some((i) => i.severity === "INFO");

  let status: ReviewValidationStatus = "VALID";
  if (hasError) {
    status = "INVALID";
  } else if (hasWarning) {
    status = "WARNING";
  } else if (hasInfo) {
    status = "UNKNOWN";
  }

  const allStepIds = Object.keys(stepFieldMap) as WizardStepId[];
  const stepStatus = Object.fromEntries(
    allStepIds.map((id) => {
      if (id === "review") {
        return [id, hasError ? ("incomplete" as const) : ("complete" as const)];
      }
      const stepIssues = issues.filter((i) => i.stepId === id);
      if (id === "endpoint" && !form.endpointEnabled) {
        return [id, "complete" as const];
      }
      if (stepIssues.some((i) => i.severity === "ERROR")) {
        return [id, "error" as const];
      }
      if (stepIssues.some((i) => i.severity === "WARNING")) {
        return [id, "warning" as const];
      }
      if (stepIssues.length === 0) {
        return [id, "complete" as const];
      }
      return [id, "warning" as const];
    }),
  ) as GpuReviewResult["stepStatus"];

  if (validateBasicStep(form).length) {
    stepStatus.basic = "incomplete";
  }
  if (validateGpuStep(form).length) {
    stepStatus.gpu = "incomplete";
  }
  if (validateEnvironmentStep(form).length) {
    stepStatus.environment = "incomplete";
  }

  const canLaunch = !hasError && zod.success;

  if (canLaunch && hasWarning) {
    status = "WARNING";
  } else if (canLaunch) {
    status = hasInfo ? "UNKNOWN" : "VALID";
  }

  return {
    status,
    issues,
    canLaunch,
    stepStatus,
  };
}