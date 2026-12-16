"use client";

import { Badge } from "@/components/ui/badge";
import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";
import type { ReactNode } from "react";

interface EndpointTlsOptionCardProps {
  selected: boolean;
  title: string;
  description: string;
  icon: ReactNode;
  badge?: string;
  onSelect: () => void;
}

export default function EndpointTlsOptionCard({
  selected,
  title,
  description,
  icon,
  badge,
  onSelect,
}: EndpointTlsOptionCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "relative flex w-full items-start gap-2.5 rounded-md border py-2.5 ps-2.5 pe-3 text-start transition-[border-color,background-color] duration-200 motion-reduce:transition-none",
        "cursor-pointer hover:border-brand-300 dark:hover:border-brand-500/50",
        selected
          ? "border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 bg-white dark:border-gray-700 dark:bg-white/3",
      )}
    >
      {selected ? (
        <CheckCircleIcon
          className="absolute end-2 top-2 size-4 text-brand-emphasis"
          aria-hidden
        />
      ) : null}
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-gray-50 text-brand-500 dark:bg-white/5 dark:text-brand-200">
        {icon}
      </span>
      <span className="min-w-0 flex-1 pe-4">
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-semibold text-gray-900 dark:text-white/90">{title}</span>
          {badge ? (
            <Badge variant="light" color="primary" size="sm">
              {badge}
            </Badge>
          ) : null}
        </span>
        <span className="mt-0.5 block text-xs leading-snug text-gray-600 dark:text-gray-300">
          {description}
        </span>
      </span>
    </button>
  );
}