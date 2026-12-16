"use client";

import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress-bar";
import { cn } from "@/utils";

interface LoadPercentBarProps {
  value: number;
  variant?: "brand" | "warning";
  className?: string;
  /** When false, only the bar is shown (use when % is shown elsewhere). */
  showLabel?: boolean;
}

export default function LoadPercentBar({
  value,
  variant = "brand",
  className,
  showLabel = true,
}: LoadPercentBarProps) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const displayPercent = Math.round(clamped);

  return (
    <div className={cn("flex min-w-32 items-center gap-3", className)}>
      {showLabel ? (
        <span className="kpi-value-duco w-9 shrink-0 text-sm text-gray-800 dark:text-white/90">
          {displayPercent}%
        </span>
      ) : null}
      <Progress value={clamped} className="min-w-0 flex-1">
        <ProgressTrack className="progress-track-spectrum h-1.5 w-full flex-1 rounded-full bg-gray-200 dark:bg-gray-800">
          <ProgressIndicator
            className={cn(
              "rounded-full",
              variant === "warning"
                ? "progress-indicator-warning"
                : "progress-indicator-spectrum",
            )}
          />
        </ProgressTrack>
      </Progress>
    </div>
  );
}
