"use client";

import { CheckIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import {
  MANAGED_AI_WORKFLOW_STEP_IDS,
  type ManagedAiWorkflowStepId,
  type WorkflowStepState,
  workflowStepStates,
} from "../lib/journey-state";

interface ManagedAiWorkflowStripProps {
  repositoryCount: number;
  workloadCount: number;
  hasIngested: boolean;
  hasProfiled: boolean;
  hasDeployed: boolean;
  /** When set, only show ingest → profile → deploy → report (workload detail). */
  variant?: "hub" | "workload";
}

export default function ManagedAiWorkflowStrip({
  repositoryCount,
  workloadCount,
  hasIngested,
  hasProfiled,
  hasDeployed,
  variant = "hub",
}: ManagedAiWorkflowStripProps) {
  const t = useTranslations("aiModels.managedAi.hub.workflow");

  const states = workflowStepStates({
    repositoryCount,
    workloadCount,
    hasIngested,
    hasProfiled,
    hasDeployed,
  });

  const stepIds: ManagedAiWorkflowStepId[] =
    variant === "workload"
      ? ["ingest", "profile", "deploy", "report"]
      : MANAGED_AI_WORKFLOW_STEP_IDS;

  return (
    <nav aria-label={t("ariaLabel")} className="app-surface-card px-4 py-4 sm:px-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground-sm">
        {t("title")}
      </p>
      <ol className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-1">
        {stepIds.map((id, index) => {
          const state = states[id];
          return (
            <li key={id} className="flex min-w-0 items-center gap-1 sm:gap-1.5">
              {index > 0 ? (
                <span
                  className="hidden text-muted-foreground-xs sm:inline"
                  aria-hidden
                >
                  →
                </span>
              ) : null}
              <StepPill state={state} label={t(`steps.${id}`)} />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function StepPill({ state, label }: { state: WorkflowStepState; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        state === "complete" &&
          "border-brand-cyan-200 bg-brand-cyan-50 text-brand-cyan-800 dark:border-brand-cyan-500/30 dark:bg-brand-cyan-500/10 dark:text-brand-cyan-300",
        state === "current" &&
          "border-brand-500 bg-brand-50 text-brand-emphasis dark:border-brand-400 dark:bg-brand-500/15",
        state === "upcoming" &&
          "border-gray-200 bg-white text-muted-foreground-sm dark:border-gray-800 dark:bg-white/3",
      )}
    >
      {state === "complete" ? (
        <CheckIcon className="size-3.5 shrink-0" aria-hidden />
      ) : (
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            state === "current" ? "bg-brand-500" : "bg-gray-300 dark:bg-gray-600",
          )}
          aria-hidden
        />
      )}
      {label}
    </span>
  );
}