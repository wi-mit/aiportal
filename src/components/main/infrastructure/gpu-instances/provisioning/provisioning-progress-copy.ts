import { PROVISIONING_STAGES, type ProvisioningStageId } from "../mock/types";
import {
  getProvisioningProgressSnapshot as getSharedSnapshot,
  resolveStageRowState as resolveSharedStageRowState,
  type ProvisioningProgressSnapshot,
  type StageRowState,
} from "@/components/common/provisioning/provisioning-progress-copy";

const STAGE_COUNT = PROVISIONING_STAGES.length;

export type { ProvisioningProgressSnapshot, StageRowState };

export function getProvisioningProgressSnapshot(
  stageIndex: number,
  running: boolean,
  failed: boolean,
): ProvisioningProgressSnapshot {
  const snapshot = getSharedSnapshot(
    stageIndex,
    STAGE_COUNT,
    PROVISIONING_STAGES,
    running,
    failed,
  );
  return {
    ...snapshot,
    activeStageId: snapshot.activeStageId as ProvisioningStageId | undefined,
  };
}

export function resolveStageRowState(
  index: number,
  stageIndex: number,
  failed: boolean,
  failedAtStage: number | undefined,
  running: boolean,
): StageRowState {
  return resolveSharedStageRowState(
    index,
    stageIndex,
    STAGE_COUNT,
    failed,
    failedAtStage,
    running,
  );
}