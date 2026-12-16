export type ProvisioningProgressSnapshot = {
  finishedCount: number;
  activeStepNumber: number;
  activeStageId?: string;
  hasActiveStage: boolean;
  progressPercent: number;
  running: boolean;
};

export function getProvisioningProgressSnapshot(
  stageIndex: number,
  stageCount: number,
  stageIds: readonly string[],
  running: boolean,
  failed: boolean,
): ProvisioningProgressSnapshot {
  const finishedCount = running
    ? stageCount
    : Math.min(Math.max(0, stageIndex), stageCount);
  const hasActiveStage = !running && !failed && stageIndex < stageCount;
  const activeStepNumber = hasActiveStage ? stageIndex + 1 : finishedCount;
  const activeStageId = hasActiveStage
    ? stageIds[Math.min(stageIndex, stageCount - 1)]
    : undefined;
  const progressPercent = running
    ? 100
    : Math.min(
        100,
        Math.round(
          ((finishedCount + (hasActiveStage ? 0.5 : 0)) / stageCount) * 100,
        ),
      );

  return {
    finishedCount,
    activeStepNumber,
    activeStageId,
    hasActiveStage,
    progressPercent,
    running,
  };
}

export type StageRowState = "complete" | "current" | "pending" | "failed";

export function resolveStageRowState(
  index: number,
  stageIndex: number,
  stageCount: number,
  failed: boolean,
  failedAtStage: number | undefined,
  running: boolean,
): StageRowState {
  if (running) {
    return "complete";
  }
  if (failed && failedAtStage === index) {
    return "failed";
  }
  if (stageIndex >= stageCount) {
    return "complete";
  }
  if (index < stageIndex) {
    return "complete";
  }
  if (index === stageIndex && !failed) {
    return "current";
  }
  return "pending";
}