"use client";

import { cn } from "@/utils";
import { AlertIcon, CheckIcon } from "@/icons";
import ProvisioningLoaderRing from "./provisioning-loader-ring";
import { useTranslations } from "next-intl";
import type { StageRowState } from "./provisioning-progress-copy";
import { provisioningStageRowId } from "./provisioning-timeline-scroll";

interface ProvisioningStageRowProps {
  stageId: string;
  index: number;
  state: StageRowState;
  running: boolean;
  isLast: boolean;
  connectorBelowComplete: boolean;
  stagesNamespace: string;
  stageStatusNamespace?: string;
  stageCount: number;
}

export default function ProvisioningStageRow({
  stageId,
  index,
  state,
  running,
  isLast,
  connectorBelowComplete,
  stagesNamespace,
  stageStatusNamespace,
  stageCount,
}: ProvisioningStageRowProps) {
  const t = useTranslations(stagesNamespace);
  const tStage = useTranslations(stageStatusNamespace ?? stagesNamespace);

  const showLongDescription =
    state === "current" || (state === "complete" && running);

  const descriptionKey = `descriptions.${stageId}` as const;
  const hasDescription = showLongDescription && t.has(descriptionKey);

  const waitingLabel = t.has("waiting") ? t("waiting") : t.has("pending") ? t("pending") : "Waiting";

  const description =
    state === "pending"
      ? waitingLabel
      : hasDescription
        ? t(descriptionKey as never)
        : state === "complete"
          ? tStage("completed")
          : waitingLabel;

  return (
    <li
      id={provisioningStageRowId(index)}
      className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 scroll-mt-24"
      aria-current={state === "current" ? "step" : undefined}
    >
      <div className="flex flex-col items-center">
        <span
          className={cn(
            "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-[border-color,background-color,box-shadow,color] duration-300 motion-reduce:transition-none",
            state === "complete" &&
              "border-brand-cyan-500 bg-brand-cyan-500 text-white dark:border-brand-cyan-400 dark:bg-brand-cyan-500",
            state === "current" &&
              "border-brand-500 bg-brand-500 text-white dark:border-brand-400",
            state === "pending" &&
              "border-gray-300 bg-gray-50 text-gray-500 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-400",
            state === "failed" &&
              "border-brand-magenta-500 bg-brand-magenta-500 text-white dark:border-brand-magenta-400",
          )}
        >
          {state === "complete" ? (
            <CheckIcon
              className="size-3.5 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:duration-300 motion-reduce:animate-none"
              aria-hidden
            />
          ) : state === "current" ? (
            <ProvisioningLoaderRing tone="onBrand" className="size-4" />
          ) : state === "failed" ? (
            <AlertIcon className="size-3.5" aria-hidden />
          ) : (
            <span aria-hidden>{index + 1}</span>
          )}
        </span>
        {!isLast ? (
          <span
            aria-hidden
            className={cn(
              "mt-1 w-px min-h-8 flex-1 transition-colors duration-300 motion-reduce:transition-none",
              connectorBelowComplete
                ? "bg-brand-cyan-500/50 dark:bg-brand-cyan-400/40"
                : "bg-gray-200 dark:bg-gray-700",
            )}
          />
        ) : null}
      </div>

      <div
        className={cn(
          "mb-3 min-w-0 rounded-md border px-3 py-2.5 transition-all duration-300 ease-in-out motion-reduce:transition-none",
          state === "current" &&
            "provisioning-step-pulse border-brand-500 bg-brand-50/60 dark:border-brand-400 dark:bg-brand-500/5",
          state === "complete" &&
            "border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3",
          state === "pending" &&
            "border-gray-200 bg-white/60 opacity-85 dark:border-gray-800 dark:bg-white/2",
          state === "failed" &&
            "border-brand-magenta-200 bg-brand-magenta-50/50 dark:border-brand-magenta-500/30 dark:bg-brand-magenta-500/10",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <p
            className={cn(
              "text-sm transition-colors duration-300 motion-reduce:transition-none",
              state === "complete" && "font-medium text-gray-700 dark:text-gray-200",
              state === "current" && "font-semibold text-brand-emphasis",
              state === "pending" && "font-medium text-gray-400 dark:text-gray-500",
              state === "failed" &&
                "font-semibold text-brand-magenta-600 dark:text-brand-magenta-400",
            )}
          >
            {t(stageId as never)}
          </p>
          {state === "current" ? (
            <span className="shrink-0 rounded-md bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-700 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 dark:bg-brand-500/20 dark:text-brand-200">
              {tStage("inProgress")}
            </span>
          ) : null}
          {state === "failed" ? (
            <span className="shrink-0 rounded-md bg-brand-magenta-100 px-2 py-0.5 text-xs font-medium text-brand-magenta-800 dark:bg-brand-magenta-500/20 dark:text-brand-magenta-200">
              {tStage("failed")}
            </span>
          ) : null}
        </div>
        <p
          className={cn(
            "mt-1 text-xs transition-opacity duration-200 motion-reduce:transition-none",
            state === "pending"
              ? "text-gray-400 dark:text-gray-500"
              : state === "complete" && !running
                ? "text-brand-cyan-600 dark:text-brand-cyan-400"
                : "text-muted-foreground-sm",
          )}
        >
          {description}
        </p>
        {state === "complete" && running && index === stageCount - 1 && t.has("complete") ? (
          <p className="mt-1 text-xs font-medium text-brand-cyan-600 dark:text-brand-cyan-400">
            {t("complete")}
          </p>
        ) : null}
      </div>
    </li>
  );
}