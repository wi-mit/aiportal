"use client";

import { CheckCircleIcon } from "@/icons";
import { cn } from "@/utils";
import type { ReactNode } from "react";

interface NetworkAccessMethodCardProps {
  selected: boolean;
  disabled?: boolean;
  title: string;
  description: string;
  icon: ReactNode;
  onSelect: () => void;
}

export default function NetworkAccessMethodCard({
  selected,
  disabled,
  title,
  description,
  icon,
  onSelect,
}: NetworkAccessMethodCardProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "relative flex w-full items-start gap-2.5 rounded-md border py-2.5 ps-2.5 pe-3 text-start transition-[border-color,background-color] duration-200 motion-reduce:transition-none",
        disabled
          ? "cursor-not-allowed opacity-55"
          : "cursor-pointer hover:border-brand-300 dark:hover:border-brand-500/50",
        selected && !disabled
          ? "border-brand-500 bg-brand-50/50 ring-2 ring-brand-500/20 dark:border-brand-400 dark:bg-brand-500/10"
          : "border-gray-200 bg-white dark:border-gray-700 dark:bg-white/3",
      )}
    >
      {selected && !disabled ? (
        <CheckCircleIcon
          className="absolute end-2 top-2 size-4 text-brand-emphasis"
          aria-hidden
        />
      ) : null}
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-md bg-gray-50 text-brand-500 dark:bg-white/5 dark:text-brand-200",
          disabled && "opacity-60",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 pe-4">
        <span className="block text-sm font-semibold text-gray-900 dark:text-white/90">{title}</span>
        <span className="mt-0.5 block text-xs leading-snug text-gray-600 dark:text-gray-300">
          {description}
        </span>
      </span>
    </button>
  );
}