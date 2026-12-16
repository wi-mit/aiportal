"use client";

import { scrollWizardStepSectionIntoView } from "@/components/common/wizard-accordion-scroll";
import {
  findWizardScrollParent,
  syncWizardActiveStepScrollSlack,
} from "@/components/common/wizard-page-scroll";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";

export interface UseWizardAccordionStepNavigationOptions<T extends string> {
  step: T;
  expandedSteps: readonly T[];
  setStep: (target: T) => void;
  setExpandedSteps: Dispatch<SetStateAction<T[]>>;
  pendingFieldAnchorIdRef?: RefObject<string | null>;
  onFieldAnchor?: (fieldAnchorId: string) => void;
}

export function useWizardAccordionStepNavigation<T extends string>({
  step,
  expandedSteps,
  setStep,
  setExpandedSteps,
  pendingFieldAnchorIdRef,
  onFieldAnchor,
}: UseWizardAccordionStepNavigationOptions<T>) {
  const pendingStepScrollRef = useRef<T | null>(null);
  const initialStepScrollSkippedRef = useRef(true);
  const wizardScrollPadRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef(step);
  const expandedStepsRef = useRef(expandedSteps);
  const [navSeq, setNavSeq] = useState(0);

  useLayoutEffect(() => {
    stepRef.current = step;
    expandedStepsRef.current = expandedSteps;
  }, [expandedSteps, step]);

  const goToStep = useCallback(
    (target: T) => {
      pendingStepScrollRef.current = target;
      setNavSeq((seq) => seq + 1);
      setStep(target);
      setExpandedSteps((prev) =>
        prev.includes(target) ? prev : [...prev, target],
      );
    },
    [setExpandedSteps, setStep],
  );

  const toggleStepExpanded = useCallback(
    (target: T) => {
      setExpandedSteps((prev) =>
        prev.includes(target)
          ? prev.filter((id) => id !== target)
          : [...prev, target],
      );
    },
    [setExpandedSteps],
  );

  const releaseScrollLock = useCallback(() => {
    const currentExpanded = expandedStepsRef.current;
    const activeExpanded = currentExpanded.includes(stepRef.current)
      ? stepRef.current
      : (currentExpanded[currentExpanded.length - 1] ?? null);
    syncWizardActiveStepScrollSlack(wizardScrollPadRef.current, activeExpanded);
  }, []);

  const cancelPendingStepScroll = useCallback(() => {
    pendingStepScrollRef.current = null;
  }, []);

  useLayoutEffect(() => {
    if (initialStepScrollSkippedRef.current) {
      initialStepScrollSkippedRef.current = false;
      const initialExpanded = expandedStepsRef.current.includes(step)
        ? step
        : (expandedStepsRef.current[expandedStepsRef.current.length - 1] ??
          null);
      syncWizardActiveStepScrollSlack(
        wizardScrollPadRef.current,
        initialExpanded,
      );
      return;
    }

    const target = pendingStepScrollRef.current;
    if (!target || target !== step) {
      return;
    }
    pendingStepScrollRef.current = null;

    syncWizardActiveStepScrollSlack(wizardScrollPadRef.current, step);

    const fieldAnchorId = pendingFieldAnchorIdRef?.current ?? null;
    if (fieldAnchorId && onFieldAnchor) {
      if (pendingFieldAnchorIdRef) {
        pendingFieldAnchorIdRef.current = null;
      }
      onFieldAnchor(fieldAnchorId);
      return;
    }

    scrollWizardStepSectionIntoView(step, { focusHeader: true });
  }, [step, navSeq, onFieldAnchor, pendingFieldAnchorIdRef]);

  // Keep bottom scroll slack accurate on manual toggles, form expansion, zoom, or resize.
  useEffect(() => {
    const padEl = wizardScrollPadRef.current;
    if (!padEl) {
      return;
    }

    const slackStep = expandedSteps.includes(step)
      ? step
      : (expandedSteps[expandedSteps.length - 1] ?? null);
    syncWizardActiveStepScrollSlack(padEl, slackStep);

    if (typeof ResizeObserver === "undefined") {
      return;
    }

    let rafId = 0;
    const scheduleSync = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const currentExpanded = expandedStepsRef.current;
        const active = currentExpanded.includes(stepRef.current)
          ? stepRef.current
          : (currentExpanded[currentExpanded.length - 1] ?? null);
        syncWizardActiveStepScrollSlack(wizardScrollPadRef.current, active);
      });
    };

    const ro = new ResizeObserver(scheduleSync);
    ro.observe(padEl);
    const scrollParent = findWizardScrollParent(padEl);
    if (scrollParent) {
      ro.observe(scrollParent);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [expandedSteps, step]);

  useEffect(() => {
    const padEl = wizardScrollPadRef.current;
    return () => {
      syncWizardActiveStepScrollSlack(padEl, null);
    };
  }, []);

  return {
    wizardScrollPadRef,
    stepNavigating: false,
    goToStep,
    toggleStepExpanded,
    releaseScrollLock,
    cancelPendingStepScroll,
  };
}
