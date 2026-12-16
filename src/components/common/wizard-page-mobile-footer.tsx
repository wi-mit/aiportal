"use client";

import WizardSummaryFooterActions, {
  type WizardDualPrimaryAction,
} from "@/components/common/wizard-summary-footer-actions";
import { cn } from "@/utils";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import type { WizardSummaryFooterActionsProps } from "./wizard-summary-footer-actions";

type WizardPageMobileFooterProps = Omit<
  WizardSummaryFooterActionsProps,
  "surface" | "className"
> & {
  className?: string;
  footerAside?: ReactNode;
};

export type { WizardDualPrimaryAction };

const SHELL_SELECTOR = '[data-shell="header-full"]';
const DOCK_HEIGHT_VAR = "--wizard-action-dock-height";
const XL_MIN_WIDTH = 1280;

export default function WizardPageMobileFooter({
  className,
  footerAside,
  ...actions
}: WizardPageMobileFooterProps) {
  const dockRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (!dock) {
      return;
    }

    const shell =
      dock.closest<HTMLElement>(SHELL_SELECTOR) ??
      document.querySelector<HTMLElement>(SHELL_SELECTOR);

    const xlMedia = window.matchMedia(`(min-width: ${XL_MIN_WIDTH}px)`);

    const clearDockHeight = () => {
      shell?.style.removeProperty(DOCK_HEIGHT_VAR);
    };

    const setDockHeight = () => {
      if (xlMedia.matches) {
        clearDockHeight();
        return;
      }
      if (shell) {
        shell.style.setProperty(DOCK_HEIGHT_VAR, `${dock.offsetHeight}px`);
      }
    };

    setDockHeight();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(setDockHeight) : null;
    ro?.observe(dock);
    window.addEventListener("resize", setDockHeight);
    const onXlChange = () => setDockHeight();
    xlMedia.addEventListener("change", onXlChange);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", setDockHeight);
      xlMedia.removeEventListener("change", onXlChange);
      clearDockHeight();
    };
  }, []);

  return (
    <div
      ref={dockRef}
      role="region"
      aria-label="Wizard actions"
      className={cn(
        "fixed inset-x-0 z-40 border-t border-gray-200 bg-white shadow-theme-md xl:hidden",
        "dark:border-gray-800 dark:bg-gray-900",
        "bottom-[var(--app-shell-footer-height,3.5rem)]",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-(--breakpoint-2xl) space-y-3 px-4 py-3 md:px-6">
        {footerAside ? (
          <div className="flex flex-wrap items-center gap-2">{footerAside}</div>
        ) : null}
        <WizardSummaryFooterActions surface="page" {...actions} />
      </div>
    </div>
  );
}