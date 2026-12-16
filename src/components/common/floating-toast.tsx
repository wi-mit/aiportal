"use client";

import { CheckCircleIcon, OctagonAlertIcon, XIcon } from "@/icons";
import { cn } from "@/utils";
import { useEffect } from "react";

interface FloatingToastProps {
  open: boolean;
  title: string;
  description?: string;
  onDismiss?: () => void;
  dismissLabel?: string;
  tone?: "success" | "error";
  /** Duration in ms before auto-dismissing (`0` disables auto-dismiss). */
  autoHideMs?: number;
}

export default function FloatingToast({
  open,
  title,
  description,
  onDismiss,
  dismissLabel = "Dismiss",
  tone = "success",
  autoHideMs = 4500,
}: FloatingToastProps) {
  useEffect(() => {
    if (!open || !onDismiss || autoHideMs <= 0) {
      return;
    }
    const timer = window.setTimeout(onDismiss, autoHideMs);
    return () => window.clearTimeout(timer);
  }, [autoHideMs, description, onDismiss, open, title]);

  if (!open || !title) {
    return null;
  }

  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={cn(
        "fixed end-4 bottom-24 z-99 flex w-[calc(100vw-2rem)] max-w-sm items-start gap-3 rounded-lg border bg-white px-4 py-3 shadow-theme-lg sm:end-6 xl:bottom-6",
        "animate-in duration-200 fade-in-0 slide-in-from-bottom-3 motion-reduce:animate-none",
        "dark:bg-surface-elevated-dark",
        isError
          ? "border-brand-magenta-200 dark:border-brand-magenta-500/35"
          : "border-brand-cyan-200 dark:border-brand-cyan-500/35",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full",
          isError
            ? "bg-brand-magenta-50 text-brand-magenta-600 dark:bg-brand-magenta-500/15 dark:text-brand-magenta-400"
            : "bg-brand-cyan-50 text-brand-cyan-600 dark:bg-brand-cyan-500/15 dark:text-brand-cyan-400",
        )}
        aria-hidden
      >
        {isError ? (
          <OctagonAlertIcon className="size-4" />
        ) : (
          <CheckCircleIcon className="size-4" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-900 dark:text-white/95">
          {title}
        </p>
        {description ? (
          <p className="mt-0.5 text-muted-foreground-xs text-xs">
            {description}
          </p>
        ) : null}
      </div>

      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel}
          className="shrink-0 rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-500 dark:hover:bg-white/10 dark:hover:text-gray-200"
        >
          <XIcon className="size-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
