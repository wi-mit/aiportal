"use client";

import { Badge } from "@/components/ui/badge";
import {
  Progress,
  ProgressIndicator,
  ProgressTrack,
} from "@/components/ui/progress-bar";
import { cn } from "@/utils";

export interface KpiCardProps {
  title: string;
  icon: React.ReactNode;
  value: React.ReactNode;
  progress: number;
  progressClassName?: string;
  badge?: {
    label: string;
    color: "success" | "error" | "warning" | "gray";
  };
}

export default function KpiCard({
  title,
  icon,
  value,
  progress,
  progressClassName,
  badge,
}: KpiCardProps) {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-muted-foreground-sm">{title}</p>
        <span className="text-icon-emphasis shrink-0 [&>svg]:size-6">
          {icon}
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="kpi-value-duco text-title-sm text-brand-emphasis">
          {value}
        </div>
        {badge ? (
          <Badge variant="light" color={badge.color} size="sm">
            {badge.label}
          </Badge>
        ) : null}
      </div>

      <Progress value={progress} className="mt-4 w-full">
        <ProgressTrack className="progress-track-spectrum h-2 w-full flex-1 rounded-full">
          <ProgressIndicator
            className={cn(
              "progress-indicator-spectrum rounded-full",
              progressClassName,
            )}
          />
        </ProgressTrack>
      </Progress>
    </div>
  );
}
