"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircleIcon, XIcon } from "@/icons";

interface InlineToastProps {
  open: boolean;
  title: string;
  description?: string;
  onDismiss?: () => void;
  tone?: "success" | "error";
}

export default function InlineToast({
  open,
  title,
  description,
  onDismiss,
  tone = "success",
}: InlineToastProps) {
  if (!open) {
    return null;
  }

  return (
    <Alert
      className={
        tone === "success"
          ? "mb-4 border-brand-cyan-200 bg-brand-cyan-50 text-brand-cyan-800 dark:border-brand-cyan-500/30 dark:bg-brand-cyan-500/10 dark:text-brand-cyan-200"
          : "mb-4 border-brand-magenta-200 bg-brand-magenta-50 text-brand-magenta-800 dark:border-brand-magenta-500/30 dark:bg-brand-magenta-500/10 dark:text-brand-magenta-200"
      }
    >
      <CheckCircleIcon className="size-4" aria-hidden />
      <div className="flex flex-1 items-start justify-between gap-3">
        <div>
          <AlertTitle>{title}</AlertTitle>
          {description ? <AlertDescription>{description}</AlertDescription> : null}
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-md p-1 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <XIcon className="size-4" />
          </button>
        ) : null}
      </div>
    </Alert>
  );
}
