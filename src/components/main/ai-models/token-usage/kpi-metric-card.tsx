"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "@/icons";
import { cn } from "@/utils";

interface KpiMetricCardProps {
  label: string;
  value: string;
  subtitle?: string;
  tooltip?: string;
  className?: string;
}

export default function KpiMetricCard({
  label,
  value,
  subtitle,
  tooltip,
  className,
}: KpiMetricCardProps) {
  return (
    <div
      className={cn(
        "app-surface-card px-5 py-4 shadow-theme-xs",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground-sm uppercase">
          {label}
        </p>
        {tooltip ? (
          <Tooltip>
            <TooltipTrigger
              type="button"
              className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10"
              aria-label={tooltip}
            >
              <InfoIcon className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent side="top" className="max-w-xs text-start">
              {tooltip}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>
      <p className="kpi-value-duco mt-2 text-2xl text-brand-emphasis">
        {value}
      </p>
      {subtitle ? (
        <p className="mt-1 text-xs text-muted-foreground-sm">{subtitle}</p>
      ) : null}
    </div>
  );
}