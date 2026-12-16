import {
  resolveProvisioningStageMs,
  type ProvisioningDemoPace,
} from "@/lib/provisioning-demo-timing";
import {
  FILE_SYSTEM_PROVISIONING_STAGES,
  type FileSystemProvisioningStageId,
  type FileSystemProvisioningState,
} from "../mock/types";

type LegacyProvisioning = {
  startedAt: string;
  completedAt?: string;
  currentStage: FileSystemProvisioningStageId;
  stageStatus: Record<FileSystemProvisioningStageId, string>;
};

function isLegacyProvisioning(
  value: unknown,
): value is LegacyProvisioning {
  return (
    typeof value === "object" &&
    value != null &&
    "currentStage" in value &&
    !("stageIndex" in value)
  );
}

export function normalizeFileSystemProvisioning(
  provisioning: unknown,
  pace: ProvisioningDemoPace = "standard",
): FileSystemProvisioningState | undefined {
  if (!provisioning) {
    return undefined;
  }
  if (isLegacyProvisioning(provisioning)) {
    const idx = Math.max(
      0,
      FILE_SYSTEM_PROVISIONING_STAGES.indexOf(provisioning.currentStage),
    );
    return {
      stageIndex: idx,
      failed: false,
      startedAt: provisioning.startedAt,
      completedAt: provisioning.completedAt,
      stageMs: resolveProvisioningStageMs(pace, FILE_SYSTEM_PROVISIONING_STAGES.length),
      demoPace: pace,
    };
  }
  return provisioning as FileSystemProvisioningState;
}

export function initialFileSystemProvisioningState(
  pace: ProvisioningDemoPace = "standard",
): FileSystemProvisioningState {
  return {
    stageIndex: 0,
    failed: false,
    startedAt: new Date().toISOString(),
    stageMs: resolveProvisioningStageMs(pace, FILE_SYSTEM_PROVISIONING_STAGES.length),
    demoPace: pace,
  };
}