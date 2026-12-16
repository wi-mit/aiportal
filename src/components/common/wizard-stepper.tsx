"use client";

import { CheckIcon } from "@/icons";
import { cn } from "@/utils";

export type WizardStepStatus = "complete" | "current" | "upcoming";

export interface WizardStep {
  id: string;
  label: string;
  status: WizardStepStatus;
}

interface WizardStepperProps {
  steps: WizardStep[];
  className?: string;
  "aria-label"?: string;
}

export default function WizardStepper({
  steps,
  className,
  "aria-label": ariaLabel,
}: WizardStepperProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "mb-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4",
        className,
      )}
    >
      {steps.map((step, index) => (
        <div key={step.id} className="flex min-w-0 flex-col">
          <div
            className={cn(
              "mb-3 h-1 w-full rounded-full",
              step.status === "complete" && "bg-brand-cyan-500",
              step.status === "current" && "bg-gray-200 dark:bg-gray-700",
              step.status === "upcoming" && "bg-gray-200 dark:bg-gray-700",
            )}
            aria-hidden
          />
          <div
            className={cn(
              "border-b-2 pb-4",
              step.status === "current" &&
                "border-brand-500 dark:border-brand-400",
              step.status !== "current" &&
                "border-gray-200 dark:border-gray-800",
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              {step.status === "complete" ? (
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-cyan-50 text-brand-cyan-600 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400">
                  <CheckIcon className="size-3.5" />
                </span>
              ) : (
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    step.status === "current"
                      ? "bg-brand-500 text-white dark:bg-brand-400"
                      : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
                  )}
                >
                  {index + 1}
                </span>
              )}
              <span
                className={cn(
                  "truncate text-sm font-medium",
                  step.status === "complete" &&
                    "text-brand-cyan-600 dark:text-brand-cyan-400",
                  step.status === "current" &&
                    "text-brand-emphasis",
                  step.status === "upcoming" &&
                    "text-gray-400 dark:text-gray-500",
                )}
              >
                {step.label}
              </span>
            </span>
          </div>
        </div>
      ))}
    </nav>
  );
}
