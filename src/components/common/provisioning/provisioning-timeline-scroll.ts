import {
  findWizardScrollParent,
  getWizardNavbarOverlapPx,
} from "@/components/common/wizard-page-scroll";
import { prefersReducedMotion } from "@/components/common/wizard-accordion-scroll";

const EXTRA_SCROLL_MARGIN_PX = 12;

export function provisioningStageRowId(stageIndex: number): string {
  return `provisioning-stage-row-${stageIndex}`;
}

export function scrollProvisioningStageRowIntoView(
  stageIndex: number,
  options?: { behavior?: ScrollBehavior },
): void {
  const anchor = document.getElementById(provisioningStageRowId(stageIndex));
  if (!anchor) {
    return;
  }

  const behavior =
    options?.behavior ?? (prefersReducedMotion() ? "auto" : "smooth");
  const scrollParent = findWizardScrollParent(anchor);

  if (!scrollParent) {
    const scrollMarginPx =
      getWizardNavbarOverlapPx(null) + EXTRA_SCROLL_MARGIN_PX;
    anchor.style.scrollMarginTop = `${scrollMarginPx}px`;
    anchor.scrollIntoView({ block: "start", behavior });
    return;
  }

  const parentTop = scrollParent.getBoundingClientRect().top;
  const anchorRect = anchor.getBoundingClientRect();
  const parentHeight = scrollParent.clientHeight;
  const headerBias =
    getWizardNavbarOverlapPx(scrollParent) + EXTRA_SCROLL_MARGIN_PX;
  const targetTop =
    scrollParent.scrollTop +
    (anchorRect.top - parentTop) -
    Math.max(headerBias, parentHeight / 2 - anchorRect.height / 2);

  scrollParent.scrollTo({
    top: Math.max(0, targetTop),
    behavior,
  });
}