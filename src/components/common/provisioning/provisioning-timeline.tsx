"use client";

import { cn } from "@/utils";
import ProvisioningStageRow from "./provisioning-stage-row";
import {
  getProvisioningProgressSnapshot,
  resolveStageRowState,
} from "./provisioning-progress-copy";
import { useTranslations } from "next-intl";
import { useProvisioningActiveStageScroll } from "./use-provisioning-active-stage-scroll";
import { useProvisioningIntrastageProgress } from "./use-provisioning-intrastage-progress";

export type ProvisioningTimelineVariant = "default" | "compact" | "readonly";

interface ProvisioningTimelineProps {
  stageIds: readonly string[];
  stagesNamespace: string;
  stageStatusNamespace?: string;
  stageIndex: number;
  failed: boolean;
  failedAtStage?: number;
  running?: boolean;
  variant?: ProvisioningTimelineVariant;
  showProgressHeader?: boolean;
  stageMs?: number;
  /** Scroll active stage into view as provisioning advances */
  followActiveStage?: boolean;
}

export default function ProvisioningTimeline({
  stageIds,
  stagesNamespace,
  stageStatusNamespace,
  stageIndex,
  failed,
  failedAtStage,
  running = false,
  variant = "default",
  showProgressHeader = true,
  stageMs,
  followActiveStage,
}: ProvisioningTimelineProps) {
  const stageCount = stageIds.length;
  const shouldFollowActiveStage = followActiveStage ?? variant !== "readonly";

  useProvisioningActiveStageScroll({
    stageIndex,
    stageCount,
    failed,
    failedAtStage,
    running,
    followActiveStage: shouldFollowActiveStage,
  });
  const t = useTranslations(stagesNamespace);
  const progress = getProvisioningProgressSnapshot(
    stageIndex,
    stageCount,
    stageIds,
    running,
    failed,
  );
  const displayPercent = useProvisioningIntrastageProgress(stageIndex, stageCount, {
    running,
    failed,
    stageMs,
  });
  const displayPercentRounded = Math.round(displayPercent);
  const compact = variant === "compact" || variant === "readonly";

  const activeStageTitle = progress.activeStageId
    ? t(progress.activeStageId as never)
    : undefined;

  const progressAriaLabel = progress.running
    ? t.has("allStagesComplete")
      ? t("allStagesComplete")
      : t("progressLabel")
    : progress.hasActiveStage && activeStageTitle && t.has("progressActiveStep")
      ? t("progressActiveStep", {
          current: progress.activeStepNumber,
          total: stageCount,
          stageTitle: activeStageTitle,
        })
      : t.has("progressLabel")
        ? t("progressLabel")
        : t("inProgress");

  return (
    <div className={cn("space-y-5", compact && "space-y-4")}>
      {showProgressHeader ? (
        <div>
          <p className="text-sm font-medium break-words text-brand-emphasis">
            {progress.running
              ? t.has("allStagesComplete")
                ? t("allStagesComplete")
                : t("progressLabel")
              : progress.hasActiveStage && activeStageTitle && t.has("progressActiveStep")
                ? t("progressActiveStep", {
                    current: progress.activeStepNumber,
                    total: stageCount,
                    stageTitle: activeStageTitle,
                  })
                : t.has("progressLabel")
                  ? t("progressLabel")
                  : t("inProgress")}
          </p>
          {progress.finishedCount > 0 && !progress.running ? (
            <p className="mt-1 text-muted-foreground-xs">
              {t.has("stepsFinishedCount")
                ? t("stepsFinishedCount", {
                    finished: progress.finishedCount,
                    total: stageCount,
                  })
                : `${progress.finishedCount} / ${stageCount}`}
            </p>
          ) : null}
          {progress.running && t.has("completedStagesCount") ? (
            <p className="mt-1 text-muted-foreground-xs">
              {t("completedStagesCount", {
                completed: stageCount,
                total: stageCount,
              })}
            </p>
          ) : null}
          <div className="mt-3 flex items-center gap-3">
            <div
              className="relative h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={displayPercentRounded}
              aria-label={progressAriaLabel}
            >
              <div
                className={cn(
                  "h-full min-w-0 rounded-full bg-brand-500 motion-reduce:transition-none dark:bg-brand-400",
                  !progress.running &&
                    !failed &&
                    stageIndex < stageCount &&
                    "provisioning-progress-fill",
                )}
                style={{ width: `${displayPercent}%` }}
              />
            </div>
            <span
              className="w-10 shrink-0 text-end text-xs font-semibold tabular-nums text-brand-emphasis"
              aria-hidden
            >
              {displayPercentRounded}%
            </span>
          </div>
        </div>
      ) : null}

      <ol
        className="flex flex-col gap-0"
        aria-label={t.has("timelineAria") ? t("timelineAria") : undefined}
      >
        {stageIds.map((stageId, index) => {
          const state = resolveStageRowState(
            index,
            stageIndex,
            stageCount,
            failed,
            failedAtStage,
            running,
          );
          const isLast = index === stageCount - 1;
          const connectorBelowComplete = index < stageIndex;

          return (
            <ProvisioningStageRow
              key={stageId}
              stageId={stageId}
              index={index}
              state={state}
              running={running}
              isLast={isLast}
              connectorBelowComplete={connectorBelowComplete}
              stagesNamespace={stagesNamespace}
              stageStatusNamespace={stageStatusNamespace}
              stageCount={stageCount}
            />
          );
        })}
      </ol>
    </div>
  );
}