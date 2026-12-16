"use client";

import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { CheckIcon, ChevronDownIcon } from "@/icons";
import { cn } from "@/utils";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { MlJobWizardStepId } from "../lib/schema";
import type { MlJobStepperStep } from "./ml-job-wizard-stepper";

interface MlJobCreationVerticalStepperProps {
  steps: MlJobStepperStep[];
  activeStep: MlJobWizardStepId;
  expandedSteps: readonly MlJobWizardStepId[];
  furthestStepIndex?: number;
  stepNavigating?: boolean;
  onStepClick: (step: MlJobWizardStepId) => void;
  ariaLabel: string;
  stepContent: Record<MlJobWizardStepId, ReactNode>;
  requiredStepIds?: MlJobWizardStepId[];
  submitError?: string | null;
}

export default function MlJobCreationVerticalStepper({
  steps,
  activeStep,
  expandedSteps,
  furthestStepIndex = -1,
  stepNavigating = false,
  onStepClick,
  ariaLabel,
  stepContent,
  requiredStepIds = [],
  submitError,
}: MlJobCreationVerticalStepperProps) {
  const t = useTranslations("mlService.create.wizard");

  return (
    <nav
      aria-label={ariaLabel}
      data-wizard-step-navigating={stepNavigating ? "" : undefined}
      className="flex flex-col gap-2 [overflow-anchor:none]"
    >
      {steps.map((step, index) => {
        const isOpen = expandedSteps.includes(step.id);
        const isActive = step.id === activeStep;
        const isComplete = index < furthestStepIndex;
        const required = requiredStepIds.includes(step.id);
        const stepHeaderLabel = [
          step.label,
          required ? t("requiredStep") : null,
          isComplete ? t("stepComplete") : null,
        ]
          .filter(Boolean)
          .join(", ");

        return (
          <section
            key={step.id}
            id={`wizard-step-section-${step.id}`}
            className={cn(
              "scroll-mt-3 overflow-hidden rounded-md border bg-white transition-[border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none dark:bg-white/3",
              isActive
                ? "border-brand-500 shadow-theme-sm dark:border-brand-400"
                : "border-gray-200 dark:border-gray-800",
            )}
          >
            <Collapsible open={isOpen} className="group/wizard-step">
              <button
                type="button"
                id={`wizard-step-header-${step.id}`}
                aria-expanded={isOpen}
                aria-controls={`wizard-step-panel-${step.id}`}
                aria-label={stepHeaderLabel}
                onClick={() => onStepClick(step.id)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-300 ease-out motion-reduce:transition-none sm:px-4",
                  !isOpen && "hover:bg-gray-50 dark:hover:bg-white/5",
                )}
              >
                <StepIndicator
                  number={step.number}
                  isComplete={isComplete}
                  isOpen={isActive}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "text-sm font-semibold sm:text-base",
                        isActive
                          ? "text-brand-emphasis"
                          : "text-gray-800 dark:text-white/90",
                      )}
                    >
                      {step.label}
                      {required ? (
                        <span
                          className="text-brand-magenta-500 dark:text-brand-magenta-400"
                          aria-hidden
                        >
                          {" "}
                          *
                        </span>
                      ) : null}
                    </span>
                  </span>
                </span>
                <ChevronDownIcon
                  className={cn(
                    "size-5 shrink-0 text-gray-500 transition-transform duration-400 ease-in-out motion-reduce:transition-none rtl:-scale-x-100",
                    isOpen ? "rotate-0" : "-rotate-90 rtl:rotate-90",
                  )}
                  aria-hidden
                />
              </button>

              <CollapsibleContent keepMounted panelAnimation="wizard-main">
                <div
                  id={`wizard-step-panel-${step.id}`}
                  className={cn(
                    "gpu-wizard-accordion-inner border-t border-gray-200 px-4 pt-3 pb-4 sm:px-4 dark:border-gray-800",
                    "pointer-events-none group-data-open/wizard-step:pointer-events-auto group-data-open/wizard-step:gpu-wizard-accordion-inner-open",
                  )}
                >
                  {stepContent[step.id]}
                  {isOpen && submitError && isActive ? (
                    <p
                      className="mt-4 text-sm text-brand-magenta-500 dark:text-brand-magenta-400"
                      role="alert"
                    >
                      {submitError}
                    </p>
                  ) : null}
                </div>
              </CollapsibleContent>
            </Collapsible>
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
  if (isComplete) {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-brand-cyan-500 bg-brand-cyan-50 text-brand-cyan-600 dark:border-brand-cyan-400 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400">
        <CheckIcon className="size-4" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors duration-300 ease-out motion-reduce:transition-none",
        isOpen
          ? "bg-brand-500 text-white dark:bg-brand-500"
          : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
      )}
    >
      {number}
    </span>
  );
}