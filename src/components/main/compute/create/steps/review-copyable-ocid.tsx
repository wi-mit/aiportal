"use client";

import { CopyIcon } from "@/icons";
import { cn } from "@/utils";
import { useCallback, useState } from "react";

export function formatOcidForDisplay(value: string, head = 16, tail = 8) {
  const trimmed = value.trim();
  if (trimmed.length <= head + tail + 1) {
    return trimmed;
  }
  return `${trimmed.slice(0, head)}…${trimmed.slice(-tail)}`;
}

interface ReviewCopyableOcidProps {
  value: string;
  copyLabel?: string;
  className?: string;
}

export default function ReviewCopyableOcid({
  value,
  copyLabel = "Copy OCID",
  className,
}: ReviewCopyableOcidProps) {
  const [copied, setCopied] = useState(false);
  const display = formatOcidForDisplay(value);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }, [value]);

  return (
    <span
      className={cn(
        "inline-flex max-w-full min-w-0 items-center justify-end gap-1.5",
        className,
      )}
    >
      <span
        className="truncate font-mono text-xs font-medium text-gray-800 dark:text-white/90"
        title={value}
      >
        {display}
      </span>
      <button
        type="button"
        onClick={onCopy}
        className="shrink-0 rounded-md p-1 text-gray-500 transition hover:bg-gray-100 hover:text-brand-600 dark:text-gray-400 dark:hover:bg-white/10"
        aria-label={copyLabel}
      >
        <CopyIcon className="size-4" />
      </button>
      {copied ? (
        <span className="shrink-0 text-xs text-brand-cyan-600 dark:text-brand-cyan-400">
          Copied
        </span>
      ) : null}
    </span>
  );
}