"use client";

import { Badge } from "@/components/ui/badge";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

export type HarnessWizardStepId = "harness" | "profile" | "deploy" | "review";

export type HarnessStepperStep = {
  id: HarnessWizardStepId;
  label: string;
  number: number;
};

interface HarnessDeployStepperProps {
  steps: HarnessStepperStep[];
  currentStep: HarnessWizardStepId;
  furthestStepIndex?: number;
  onStepClick: (step: HarnessWizardStepId) => void;
  ariaLabel: string;
  stepContent: Record<HarnessWizardStepId, ReactNode>;
}

export default function HarnessDeployStepper({
  steps,
  currentStep,
  furthestStepIndex = -1,
  onStepClick,
  ariaLabel,
  stepContent,
}: HarnessDeployStepperProps) {
  const t = useTranslations("aiModels.modelServing.harness.wizard");

  return (
    <nav aria-label={ariaLabel} className="flex flex-col gap-2">
      {steps.map((step, index) => {
        const isOpen = step.id === currentStep;
        const isComplete = index < furthestStepIndex;
        const reachable = index <= furthestStepIndex;

        return (
          <section
            key={step.id}
            className={cn(
              "overflow-hidden rounded-md border bg-white transition-shadow dark:bg-white/3",
              isOpen
                ? "border-brand-500 shadow-theme-sm dark:border-brand-400"
                : "border-gray-200 dark:border-gray-800",
            )}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              disabled={!reachable && !isOpen}
              onClick={() => {
                if (reachable) onStepClick(step.id);
              }}
              className={cn(
                "flex w-full items-center gap-3 px-4 py-3 text-start transition-colors",
                !isOpen && reachable && "hover:bg-gray-50 dark:hover:bg-white/5",
                !reachable && "cursor-default",
              )}
            >
              <StepIndicator number={step.number} isComplete={isComplete} isOpen={isOpen} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "text-sm font-semibold sm:text-base",
                      isOpen ? "text-brand-emphasis" : "text-gray-800 dark:text-white/90",
                    )}
                  >
                    {step.label}
                  </span>
                  {isComplete && !isOpen ? (
                    <Badge variant="light" color="success" size="sm">
                      {t("stepComplete")}
                    </Badge>
                  ) : null}
                </span>
              </span>
              {isOpen ? (
                <ChevronDownIcon className="size-5 shrink-0 text-gray-500 rtl:-scale-x-100" />
              ) : (
                <ChevronRightIcon className="size-5 shrink-0 text-gray-400 rtl:rotate-180" />
              )}
            </button>
            {isOpen ? (
              <div className="border-t border-gray-200 px-4 pt-3 pb-4 dark:border-gray-800">
                {stepContent[step.id]}
              </div>
            ) : null}
          </section>
        );
      })}
    </nav>
  );
}

function StepIndicator({
  number,
  isComplete,
  isOpen,
}: {
  number: number;
  isComplete: boolean;
  isOpen: boolean;
}) {
  if (isComplete && !isOpen) {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-cyan-50 text-brand-cyan-600 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400">
        <CheckIcon className="size-4" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
        isOpen
          ? "bg-brand-500 text-white dark:bg-brand-500"
          : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
      )}
    >
      {number}
    </span>
  );
}
