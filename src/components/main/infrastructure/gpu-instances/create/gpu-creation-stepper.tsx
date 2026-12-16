"use client";

import { CheckIcon } from "@/icons";
import { cn } from "@/utils";
import type { WizardStepId } from "../lib/schema";

export type StepperStep = {
  id: WizardStepId;
  label: string;
  number: number;
};

interface GpuCreationStepperProps {
  steps: StepperStep[];
  currentStep: WizardStepId;
  maxVisitedIndex: number;
  onStepClick: (step: WizardStepId) => void;
  ariaLabel: string;
}

export default function GpuCreationStepper({
  steps,
  currentStep,
  maxVisitedIndex,
  onStepClick,
  ariaLabel,
}: GpuCreationStepperProps) {
  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <nav
      aria-label={ariaLabel}
      className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-5"
    >
      {steps.map((step, index) => {
        const isComplete = index < currentIndex;
        const isCurrent = step.id === currentStep;
        const canClick = index <= maxVisitedIndex && index < currentIndex;

        return (
          <button
            key={step.id}
            type="button"
            disabled={!canClick}
            onClick={() => canClick && onStepClick(step.id)}
            className={cn(
              "flex min-w-0 flex-col rounded-md border px-3 py-3 text-start transition-colors",
              isCurrent &&
                "border-brand-500 bg-brand-50/50 dark:border-brand-400 dark:bg-brand-500/10",
              !isCurrent && "border-gray-200 dark:border-gray-800",
              canClick && "hover:border-brand-400",
              !canClick && !isCurrent && "opacity-80",
            )}
          >
            <span className="mb-2 flex items-center gap-2">
              {isComplete ? (
                <span className="flex size-7 items-center justify-center rounded-full bg-brand-cyan-50 text-brand-cyan-600 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400">
                  <CheckIcon className="size-3.5" />
                </span>
              ) : (
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-xs font-semibold",
                    isCurrent
                      ? "bg-brand-500 text-white"
                      : "bg-gray-100 text-gray-500 dark:bg-gray-800",
                  )}
                >
                  {step.number}
                </span>
              )}
              <span
                className={cn(
                  "truncate text-sm font-medium",
                  isCurrent && "text-brand-emphasis",
                  isComplete && "text-brand-cyan-600 dark:text-brand-cyan-400",
                  !isCurrent && !isComplete && "text-gray-500",
                )}
              >
                {step.label}
              </span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
