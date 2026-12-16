import {
  findWizardScrollParent,
  getWizardStepScrollMarginPx,
  lockWizardPageScrollHeight,
} from "@/components/common/wizard-page-scroll";

export { findWizardScrollParent, lockWizardPageScrollHeight };

function getStepSectionElement(stepId: string): HTMLElement | null {
  return document.getElementById(`wizard-step-section-${stepId}`);
}

function getStepHeaderElement(stepId: string): HTMLElement | null {
  return document.getElementById(`wizard-step-header-${stepId}`);
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Performs a single native `scrollIntoView({ block: "start" })` on the target step
 * section with `scroll-margin-top` accounting for the navbar and top breathing room.
 * Never chains corrective snaps, rAF loops, or timers.
 */
export function scrollWizardStepSectionIntoView(
  stepId: string,
  options?: { focusHeader?: boolean },
): void {
  const section = getStepSectionElement(stepId);
  const header = getStepHeaderElement(stepId);
  const target = section ?? header;
  if (!target) {
    return;
  }

  const scrollParent = findWizardScrollParent(target);
  const scrollMarginPx = getWizardStepScrollMarginPx(stepId, scrollParent);

  if (section) {
    section.style.scrollMarginTop = `${scrollMarginPx}px`;
  } else {
    target.style.scrollMarginTop = `${scrollMarginPx}px`;
  }

  target.scrollIntoView({
    block: "start",
    behavior: prefersReducedMotion() ? "auto" : "smooth",
  });

  if (options?.focusHeader && header) {
    header.focus({ preventScroll: true });
  }
}

/** Compat alias for existing callers. */
export function anchorWizardAccordionStepHeader(
  stepId: string,
  options?: { focusHeader?: boolean },
): void {
  scrollWizardStepSectionIntoView(stepId, options);
}

/** Compat helper for existing callers. */
export const waitForWizardAccordionStepSettled: (
  stepId: string,
  options?: { signal?: AbortSignal },
) => Promise<void> = () => Promise.resolve();
