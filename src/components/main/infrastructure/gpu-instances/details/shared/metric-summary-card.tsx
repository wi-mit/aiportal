import type { ReactNode } from "react";
import { cn } from "@/utils";

interface MetricSummaryCardProps {
  icon: ReactNode;
  label: string;
  primary: string;
  secondary?: string;
  className?: string;
}

export default function MetricSummaryCard({
  icon,
  label,
  primary,
  secondary,
  className,
}: MetricSummaryCardProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-md border border-gray-200 bg-white p-4 transition-colors hover:border-brand-200 dark:border-gray-800 dark:bg-white/3 dark:hover:border-brand-500/30",
        className,
      )}
    >
      <div className="mb-3 flex items-center gap-2 text-muted-foreground">
        <span className="text-brand-emphasis-muted">{icon}</span>
        <span className="text-sm font-medium">{label}</span>
      </div>
      <p className="text-lg font-semibold text-gray-900 dark:text-white/90">{primary}</p>
      {secondary ? (
        <p className="mt-1 text-muted-foreground-xs">{secondary}</p>
      ) : null}
    </div>
  );
}