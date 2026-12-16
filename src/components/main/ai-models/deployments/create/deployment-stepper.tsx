"use client";

import { cn } from "@/utils";
import type { WizardStepId } from "../lib/schema";

interface DeploymentStepperProps {
  steps: { id: WizardStepId; number: number; label: string }[];
  current: WizardStepId;
  maxVisited: number;
  onStepClick: (id: WizardStepId) => void;
}

export default function DeploymentStepper({
  steps,
  current,
  maxVisited,
  onStepClick,
}: DeploymentStepperProps) {
  const currentIndex = steps.findIndex((s) => s.id === current);

  return (
    <ol className="flex flex-wrap gap-2">
      {steps.map((step, index) => {
        const clickable = index <= maxVisited;
        const active = step.id === current;
        const complete = index < currentIndex;
        return (
          <li key={step.id}>
            <button
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick(step.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm",
                active
                  ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                  : complete
                    ? "border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300"
                    : "border-gray-200 text-gray-400 dark:border-gray-700",
                !clickable && "cursor-default opacity-60",
              )}
            >
              <span className="font-semibold">{step.number}</span>
              {step.label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
