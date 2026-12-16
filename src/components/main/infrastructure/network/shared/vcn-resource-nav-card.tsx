"use client";

import type { ReactNode } from "react";
import { ChevronRightIcon } from "@/icons";
import { cn } from "@/utils";

interface VcnResourceNavCardProps {
  icon: ReactNode;
  label: string;
  count: number;
  countLabel: string;
  actionLabel: string;
  onClick: () => void;
  className?: string;
}

export default function VcnResourceNavCard({
  icon,
  label,
  count,
  countLabel,
  actionLabel,
  onClick,
  className,
}: VcnResourceNavCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex h-full min-h-36 flex-col rounded-md border border-gray-200 bg-white p-4 text-start transition-colors",
        "hover:border-brand-300 hover:bg-brand-50/60 focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:outline-none",
        "dark:border-gray-800 dark:bg-white/3 dark:hover:border-brand-500/40 dark:hover:bg-brand-500/5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 text-brand-emphasis-muted">{icon}</span>
          <span className="text-sm font-medium text-gray-800 dark:text-white/90">{label}</span>
        </div>
        <ChevronRightIcon
          className="size-4 shrink-0 text-gray-400 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          aria-hidden
        />
      </div>
      <p className="mt-4 text-3xl font-semibold tabular-nums text-gray-900 dark:text-white/90">
        {count}
      </p>
      <p className="mt-1 text-muted-foreground-xs">{countLabel}</p>
      <span className="mt-auto pt-4 text-sm font-medium text-brand-emphasis">{actionLabel}</span>
    </button>
  );
}