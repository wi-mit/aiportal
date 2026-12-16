"use client";

import { useLayoutEffect, type RefObject } from "react";

const SHELL_SELECTOR = '[data-shell="header-full"]';
const FOOTER_HEIGHT_VAR = "--app-shell-footer-height";
const DEFAULT_FOOTER_HEIGHT_PX = 56;

function getShellRoot(footer: HTMLElement | null): HTMLElement | null {
  return footer?.closest<HTMLElement>(SHELL_SELECTOR) ?? document.querySelector<HTMLElement>(SHELL_SELECTOR);
}

/** Publishes measured shell footer height on the admin shell root for sticky wizard chrome. */
export function useAppShellFooterHeight(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const footer = ref.current;
    if (!footer) {
      return;
    }

    const shell = getShellRoot(footer);
    if (!shell) {
      return;
    }

    const setHeight = () => {
      const h = footer.offsetHeight || DEFAULT_FOOTER_HEIGHT_PX;
      shell.style.setProperty(FOOTER_HEIGHT_VAR, `${h}px`);
    };

    setHeight();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(setHeight) : null;
    ro?.observe(footer);
    window.addEventListener("resize", setHeight);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", setHeight);
      shell.style.removeProperty(FOOTER_HEIGHT_VAR);
    };
  }, [ref]);
}

export function readAppShellFooterHeightPx(): number {
  if (typeof document === "undefined") {
    return DEFAULT_FOOTER_HEIGHT_PX;
  }
  const shell = document.querySelector<HTMLElement>(SHELL_SELECTOR);
  const raw = shell ? getComputedStyle(shell).getPropertyValue(FOOTER_HEIGHT_VAR).trim() : "";
  const parsed = Number.parseFloat(raw);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  const footer = document.querySelector<HTMLElement>("[data-shell-footer]");
  return footer?.offsetHeight ?? DEFAULT_FOOTER_HEIGHT_PX;
}