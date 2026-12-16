export type ProvisioningViewState = {
  prov: { stageIndex: number; failed: boolean; stageMs?: number };
  failed: boolean;
  success: boolean;
  inProgress: boolean;
  completedStageCount: number;
  activeStageIndex?: number;
  activeStageNumber?: number;
  activeStageId?: string;
  stageCount: number;
  failedAtStage?: number;
};

export function getProvisioningViewState(input: {
  status: string;
  provisioning?: { stageIndex: number; failed: boolean; stageMs?: number };
  stageIds: readonly string[];
  terminalStatus?: string;
  failedStatus?: string;
  inProgressStatus?: string;
}): ProvisioningViewState {
  const stageCount = input.stageIds.length;
  const prov = input.provisioning ?? { stageIndex: 0, failed: false };
  const failed =
    prov.failed || (input.failedStatus ? input.status === input.failedStatus : input.status === "failed");
  const success =
    (input.terminalStatus ? input.status === input.terminalStatus : input.status === "running") ||
    (prov.stageIndex >= stageCount && !failed);
  const inProgress =
    (input.inProgressStatus
      ? input.status === input.inProgressStatus
      : input.status === "provisioning") && !failed;
  const completedStageCount = success
    ? stageCount
    : Math.min(Math.max(0, prov.stageIndex), stageCount);
  const activeStageIndex = inProgress
    ? Math.min(prov.stageIndex, stageCount - 1)
    : undefined;
  const activeStageId =
    activeStageIndex !== undefined ? input.stageIds[activeStageIndex] : undefined;
  const activeStageNumber =
    inProgress && activeStageIndex !== undefined ? activeStageIndex + 1 : undefined;

  return {
    prov,
    failed,
    success,
    inProgress,
    completedStageCount,
    activeStageIndex,
    activeStageNumber,
    activeStageId,
    stageCount,
    failedAtStage: failed ? prov.stageIndex : undefined,
  };
}