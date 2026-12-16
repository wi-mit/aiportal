/** Main column scrollport (e.g. admin `SidebarInset` → `overflow-auto`). */
export function findWizardScrollParent(el: HTMLElement): HTMLElement | null {
  let node: HTMLElement | null = el.parentElement;
  while (node) {
    const { overflowY } = getComputedStyle(node);
    if (
      overflowY === "auto" ||
      overflowY === "scroll" ||
      overflowY === "overlay"
    ) {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

const DEFAULT_SCROLL_MARGIN_PX = 12;

export function getWizardNavbarOverlapPx(
  scrollParent: HTMLElement | null,
): number {
  const header = document.getElementById("app-admin-header");
  if (!header) {
    return 0;
  }
  const headerBottom = header.getBoundingClientRect().bottom;
  if (!scrollParent) {
    return Math.max(0, headerBottom);
  }
  return Math.max(0, headerBottom - scrollParent.getBoundingClientRect().top);
}

export function getWizardStepScrollMarginPx(
  stepId: string,
  scrollParent: HTMLElement | null,
): number {
  const section = document.getElementById(`wizard-step-section-${stepId}`);
  let baseMargin = DEFAULT_SCROLL_MARGIN_PX;

  if (section) {
    const cached = section.dataset.baseScrollMarginTop;
    if (cached) {
      const parsed = Number.parseFloat(cached);
      if (Number.isFinite(parsed) && parsed > 0) {
        baseMargin = parsed;
      }
    } else {
      const computedMargin = Number.parseFloat(
        getComputedStyle(section).scrollMarginTop,
      );
      if (Number.isFinite(computedMargin) && computedMargin > 0) {
        baseMargin = computedMargin;
      }
      section.dataset.baseScrollMarginTop = String(baseMargin);
    }
  }

  const overlap = getWizardNavbarOverlapPx(scrollParent);
  return Math.ceil(overlap + baseMargin);
}

function measureGridNaturalHeight(gridEl: HTMLElement): number {
  const gridTop = gridEl.getBoundingClientRect().top;
  let maxBottom = gridTop;

  for (const child of Array.from(gridEl.children)) {
    if (!(child instanceof HTMLElement)) {
      continue;
    }
    const style = getComputedStyle(child);
    if (
      style.display === "none" ||
      style.position === "fixed" ||
      style.position === "absolute"
    ) {
      continue;
    }
    // On xl+, WizardSummaryAside stretches to the grid height (`xl:self-stretch`),
    // so measure its inner summary card bottom instead of the stretched wrapper.
    if (child.classList.contains("wizard-summary-aside")) {
      const innerBottom = Array.from(child.children).reduce((acc, sub) => {
        if (
          sub instanceof HTMLElement &&
          getComputedStyle(sub).display !== "none"
        ) {
          return Math.max(acc, sub.getBoundingClientRect().bottom);
        }
        return acc;
      }, child.getBoundingClientRect().top);
      maxBottom = Math.max(maxBottom, innerBottom);
    } else {
      maxBottom = Math.max(maxBottom, child.getBoundingClientRect().bottom);
    }
  }

  return Math.max(0, maxBottom - gridTop);
}

/**
 * Ensures the wizard grid has just enough minimum height so the active step's
 * section header can align at `block: "start"` below the navbar without clamping
 * mid-page on short final steps, while keeping `WizardSummaryAside` sticky.
 * Adds zero extra space whenever natural content height already suffices.
 */
export function syncWizardActiveStepScrollSlack(
  scrollPadEl: HTMLElement | null,
  activeStepId: string | null,
): void {
  if (!scrollPadEl) {
    return;
  }

  const gridEl = scrollPadEl.querySelector<HTMLElement>(
    ":scope > [data-wizard-grid]",
  );
  const slackTarget = gridEl ?? scrollPadEl;

  if (gridEl && scrollPadEl.style.minHeight) {
    scrollPadEl.style.removeProperty("min-height");
  }

  if (!activeStepId) {
    slackTarget.style.removeProperty("min-height");
    return;
  }

  const section =
    document.getElementById(`wizard-step-section-${activeStepId}`) ??
    document.getElementById(`wizard-step-header-${activeStepId}`);
  if (!section) {
    return;
  }

  const scrollParent = findWizardScrollParent(section);
  const scrollportHeight = scrollParent?.clientHeight ?? window.innerHeight;
  const scrollMargin = getWizardStepScrollMarginPx(activeStepId, scrollParent);

  const sectionTop = section.getBoundingClientRect().top;
  const targetTop = slackTarget.getBoundingClientRect().top;
  const sectionOffsetFromTargetTop = Math.max(0, sectionTop - targetTop);

  const scrollWrapper = scrollPadEl.parentElement;
  const wrapperBottomPad = scrollWrapper
    ? Number.parseFloat(getComputedStyle(scrollWrapper).paddingBottom) || 0
    : 0;
  const padBottom =
    Number.parseFloat(getComputedStyle(scrollPadEl).paddingBottom) || 0;

  const neededTargetHeight = Math.max(
    0,
    sectionOffsetFromTargetTop +
      scrollportHeight -
      scrollMargin -
      padBottom -
      wrapperBottomPad,
  );

  const naturalTargetHeight = gridEl
    ? measureGridNaturalHeight(gridEl)
    : slackTarget.scrollHeight;
  const prevLock = Number.parseFloat(slackTarget.style.minHeight) || 0;

  if (neededTargetHeight > naturalTargetHeight + 1) {
    const nextHeight = Math.ceil(neededTargetHeight);
    if (Math.abs(nextHeight - prevLock) >= 1) {
      slackTarget.style.minHeight = `${nextHeight}px`;
    }
  } else if (prevLock > 0) {
    slackTarget.style.removeProperty("min-height");
  }
}

/** Keeps main-column scroll overflow stable while accordion steps swap. */
export function lockWizardPageScrollHeight(
  scrollPadEl: HTMLElement | null,
  anchorEl: HTMLElement | null,
): () => void {
  if (!scrollPadEl) {
    return () => undefined;
  }
  const scrollParent = anchorEl ? findWizardScrollParent(anchorEl) : null;
  const lockH = scrollParent?.scrollHeight ?? scrollPadEl.offsetHeight;
  if (lockH > 0) {
    scrollPadEl.style.minHeight = `${lockH}px`;
  }
  return () => {
    scrollPadEl.style.removeProperty("min-height");
  };
}
