"use client";

import { cn } from "@/utils";
import { AlertIcon, CheckCircleIcon } from "@/icons";
import ProvisioningLoaderRing from "./provisioning-loader-ring";
import type { GpuInstanceRecord } from "../mock/types";
import type { ProvisioningStageId } from "../mock/types";
import { formatGpuConfig, formatRegion } from "../lib/format-instance";
import GpuInstanceStatusBadge from "../shared/gpu-instance-status-badge";
import { useTranslations } from "next-intl";

type HeroMode = "provisioning" | "success" | "failed";

interface ProvisioningStatusHeroProps {
  mode: HeroMode;
  instance: GpuInstanceRecord;
  statusLabel: string;
  activeStageId?: ProvisioningStageId;
  activeStageNumber?: number;
  stageCount: number;
  className?: string;
}

export default function ProvisioningStatusHero({
  mode,
  instance,
  statusLabel,
  activeStageId,
  activeStageNumber,
  stageCount,
  className,
}: ProvisioningStatusHeroProps) {
  const t = useTranslations("gpuInstances.provisioning");
  const tStages = useTranslations("gpuInstances.provisioning.stages");

  const icon =
    mode === "success" ? (
      <CheckCircleIcon
        className="size-8 shrink-0 text-brand-cyan-600 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-300 dark:text-brand-cyan-400 motion-reduce:animate-none"
        aria-hidden
      />
    ) : mode === "failed" ? (
      <AlertIcon className="size-8 shrink-0 text-brand-magenta-600 dark:text-brand-magenta-400" aria-hidden />
    ) : (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10">
        <ProvisioningLoaderRing tone="onLight" className="size-5" />
      </span>
    );

  const heading =
    mode === "success"
      ? t("hero.successHeading")
      : mode === "failed"
        ? t("hero.failureHeading")
        : t("hero.provisioningHeading");

  const body =
    mode === "success"
      ? t("hero.successBody")
      : mode === "failed"
        ? t("hero.failureBody")
        : activeStageId === "ready"
          ? tStages("descriptions.readyInProgress")
          : activeStageId
            ? tStages(`descriptions.${activeStageId}` as never)
            : t("hero.provisioningBody");

  return (
    <div
      className={cn(
        "app-surface-card flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between",
        mode === "failed" &&
          "border-brand-magenta-200 dark:border-brand-magenta-500/30",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
        {icon}
        <div className="min-w-0 space-y-1" aria-live="polite">
          <h2 className="text-base font-semibold break-words text-brand-emphasis sm:text-lg">
            {heading}
          </h2>
          <p className="text-sm break-words text-muted-foreground-sm transition-opacity duration-200 motion-reduce:transition-none">
            {body}
          </p>
          <p className="text-sm font-medium break-words text-gray-800 dark:text-gray-200">
            {instance.form.instanceName}
          </p>
          <p className="text-sm break-words text-muted-foreground-sm">
            {formatGpuConfig(instance)} · {formatRegion(instance)}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-3 lg:flex-col lg:items-end">
        <GpuInstanceStatusBadge status={instance.status} label={statusLabel} />
        {mode === "provisioning" && activeStageNumber != null && activeStageId ? (
          <p className="text-sm text-muted-foreground-sm">
            {tStages("progressActiveStep", {
              current: activeStageNumber,
              total: stageCount,
              stageTitle: tStages(activeStageId),
            })}
          </p>
        ) : null}
      </div>
    </div>
  );
}