"use client";

import { useLayoutEffect, type RefObject } from "react";

const XL_MIN_WIDTH = 1280;
const BOTTOM_GAP_PX = 16;
const STICKY_TOP_FALLBACK_PX = 24;

function findScrollParent(node: HTMLElement | null): HTMLElement | null {
  let current = node?.parentElement ?? null;
  while (current) {
    const { overflowY } = getComputedStyle(current);
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

function readStickyTopPx(): number {
  if (typeof document === "undefined") {
    return STICKY_TOP_FALLBACK_PX;
  }
  const shell = document.querySelector('[data-shell="header-full"]');
  const raw = getComputedStyle(shell ?? document.documentElement)
    .getPropertyValue("--wizard-summary-sticky-top")
    .trim();
  if (!raw) {
    return STICKY_TOP_FALLBACK_PX;
  }
  if (raw.endsWith("rem")) {
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) ? n * 16 : STICKY_TOP_FALLBACK_PX;
  }
  if (raw.endsWith("px")) {
    const n = Number.parseFloat(raw);
    return Number.isFinite(n) ? n : STICKY_TOP_FALLBACK_PX;
  }
  return STICKY_TOP_FALLBACK_PX;
}

/**
 * Stable --wizard-summary-max-h on xl (resize / shell changes only).
 * Avoids scroll-driven stuck/min-height toggles that jitter the summary footer on step change.
 */
export function useWizardSummaryMaxHeight(ref: RefObject<HTMLElement | null>, enabled = true) {
  useLayoutEffect(() => {
    if (!enabled) {
      return;
    }

    const node = ref.current;
    if (!node) {
      return;
    }

    const xlMedia = window.matchMedia(`(min-width: ${XL_MIN_WIDTH}px)`);
    const scrollParent = findScrollParent(node);

    const clearMaxHeight = () => {
      node.style.removeProperty("--wizard-summary-max-h");
    };

    const updateMaxHeight = () => {
      if (!xlMedia.matches) {
        clearMaxHeight();
        return;
      }

      const scrollportH = scrollParent?.clientHeight ?? window.innerHeight;
      const stickyTop = readStickyTopPx();
      const maxH = Math.max(240, scrollportH - stickyTop - BOTTOM_GAP_PX);
      const next = `${maxH}px`;
      const prev = node.style.getPropertyValue("--wizard-summary-max-h");
      if (prev !== next) {
        node.style.setProperty("--wizard-summary-max-h", next);
      }
    };

    updateMaxHeight();

    window.addEventListener("resize", updateMaxHeight);

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateMaxHeight) : null;
    if (scrollParent) {
      ro?.observe(scrollParent);
    }
    const shellFooter = document.querySelector<HTMLElement>("[data-shell-footer]");
    if (shellFooter) {
      ro?.observe(shellFooter);
    }

    const onXlChange = () => updateMaxHeight();
    xlMedia.addEventListener("change", onXlChange);

    return () => {
      window.removeEventListener("resize", updateMaxHeight);
      xlMedia.removeEventListener("change", onXlChange);
      ro?.disconnect();
      clearMaxHeight();
    };
  }, [enabled, ref]);
}