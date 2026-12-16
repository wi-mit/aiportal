"use client";

import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress-bar";
import { useWizardSummaryMaxHeight } from "@/hooks/use-wizard-summary-max-height";
import { cn } from "@/utils";
import { useRef, type ReactNode } from "react";

interface WizardSummaryShellProps {
  title: ReactNode;
  headerAside?: ReactNode;
  stepIndex?: number;
  stepTotal?: number;
  progressAriaLabel?: string;
  body: ReactNode;
  /** Billing / totals — pinned above progress and actions (not scrolled). */
  pinnedChrome?: ReactNode;
  footer: ReactNode;
  className?: string;
  /** When true, summary is visible below xl (default: desktop column only). */
  showOnAllBreakpoints?: boolean;
  /** When true, skip max-height updates during wizard step navigation. */
  pauseMaxHeightUpdates?: boolean;
}

function WizardSummaryStepProgress({
  stepIndex,
  stepTotal,
  ariaLabel,
}: {
  stepIndex: number;
  stepTotal: number;
  ariaLabel?: string;
}) {
  const value = Math.min(100, Math.max(0, ((stepIndex + 1) / stepTotal) * 100));

  return (
    <Progress value={value} className="mb-3 w-full" aria-label={ariaLabel}>
      <ProgressTrack className="progress-track-spectrum h-1.5 w-full flex-1 rounded-full bg-gray-200 dark:bg-gray-800">
        <ProgressIndicator className="progress-indicator-spectrum rounded-full" />
      </ProgressTrack>
    </Progress>
  );
}

export default function WizardSummaryShell({
  title,
  headerAside,
  stepIndex,
  stepTotal,
  progressAriaLabel,
  body,
  pinnedChrome,
  footer,
  className,
  showOnAllBreakpoints = false,
  pauseMaxHeightUpdates = false,
}: WizardSummaryShellProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useWizardSummaryMaxHeight(sectionRef, !pauseMaxHeightUpdates);

  const showProgress =
    stepIndex != null &&
    stepTotal != null &&
    stepTotal > 0 &&
    Number.isFinite(stepIndex);

  return (
    <section
      ref={sectionRef}
      className={cn(
        "grid min-h-0 overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3",
        "grid-rows-[auto_minmax(0,1fr)_auto]",
        showOnAllBreakpoints ? "grid" : "hidden xl:grid",
        "xl:sticky xl:top-[var(--wizard-summary-sticky-top)] xl:w-full xl:shrink-0",
        "xl:max-h-[var(--wizard-summary-max-h)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-brand-emphasis">{title}</h2>
        {headerAside}
      </div>

      <div className="custom-scrollbar scrollbar-gutter-stable min-h-0 overflow-y-auto px-4 pt-4">
        {body}
      </div>

      <div className="relative z-1 shrink-0 border-t border-gray-200 bg-white px-4 py-4 shadow-theme-xs dark:border-gray-800 dark:bg-surface-elevated-dark">
        {pinnedChrome ? <div className="mb-4 min-h-0">{pinnedChrome}</div> : null}
        {showProgress ? (
          <WizardSummaryStepProgress
            stepIndex={stepIndex}
            stepTotal={stepTotal}
            ariaLabel={progressAriaLabel}
          />
        ) : null}
        {footer}
      </div>
    </section>
  );
}