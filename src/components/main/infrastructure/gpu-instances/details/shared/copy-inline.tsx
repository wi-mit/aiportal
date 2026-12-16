"use client";

import { CopyIcon } from "@/icons";
import { cn } from "@/utils";
import { useCallback, useState } from "react";

interface CopyInlineProps {
  value: string;
  label?: string;
  onCopied?: () => void;
  className?: string;
}

export default function CopyInline({ value, label, onCopied, className }: CopyInlineProps) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }, [onCopied, value]);

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="font-mono text-sm text-gray-800 dark:text-white/90">{value}</span>
      <button
        type="button"
        onClick={onCopy}
        className="rounded-md p-1 text-gray-500 transition hover:bg-gray-100 hover:text-brand-600 dark:text-gray-400 dark:hover:bg-white/10"
        aria-label={label ?? "Copy"}
      >
        <CopyIcon className="size-4" />
      </button>
      {copied ? (
        <span className="text-xs text-brand-cyan-600 dark:text-brand-cyan-400">Copied</span>
      ) : null}
    </span>
  );
}