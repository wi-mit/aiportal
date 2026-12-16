"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { MOCK_ORG_GPU_QUOTA } from "../mock/catalog";
import {
  getRegionOfferingView,
  getRemainingOrgGpuQuota,
} from "../lib/gpu-configuration";
import { getOffering } from "../lib/compatibility";
import type { GpuAvailability } from "../mock/types";

interface GpuQuotaStripProps {
  regionId: string;
  gpuOfferingId: string;
  gpuQuantity: number;
  className?: string;
  compact?: boolean;
  hideAvailabilityBadge?: boolean;
}

const statusColor: Record<
  GpuAvailability,
  "success" | "warning" | "error" | "gray" | "primary"
> = {
  AVAILABLE: "success",
  LIMITED: "primary",
  UNAVAILABLE: "error",
  RESTRICTED: "error",
  UNKNOWN: "gray",
  COMING_SOON: "warning",
};

export default function GpuQuotaStrip({
  regionId,
  gpuOfferingId,
  gpuQuantity,
  className,
  compact = false,
  hideAvailabilityBadge = false,
}: GpuQuotaStripProps) {
  const t = useTranslations("gpuInstances.wizard.gpu.quota");
  const tGpu = useTranslations("gpuInstances.wizard.gpu");

  const limit = MOCK_ORG_GPU_QUOTA.limit;
  const allocated = MOCK_ORG_GPU_QUOTA.allocated;
  const remaining = getRemainingOrgGpuQuota();
  const offering = getOffering(gpuOfferingId);
  const regional =
    offering && regionId ? getRegionOfferingView(offering, regionId) : null;

  const exceedsQuota = gpuQuantity > remaining;

  if (compact) {
    return (
      <div className={cn("space-y-1.5", className)}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
            {t("compactUsage", {
              allocated,
              remaining,
              requested: gpuQuantity,
            })}
          </p>
          {regional && !hideAvailabilityBadge ? (
            <Badge variant="light" color={statusColor[regional.availability]} size="sm">
              {tGpu(`availability.${regional.availability}`)}
            </Badge>
          ) : null}
        </div>
        <div className="h-1 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-200 motion-reduce:transition-none",
              exceedsQuota ? "bg-brand-magenta-500" : "bg-brand-500",
            )}
            style={{
              width: `${limit > 0 ? Math.min(100, (allocated / limit) * 100) : 0}%`,
            }}
            role="presentation"
          />
        </div>
        {exceedsQuota ? (
          <p className="text-xs text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
            {t("exceeds")}
          </p>
        ) : null}
      </div>
    );
  }

  const usedForBar = Math.min(allocated + gpuQuantity, limit);
  const fillPct = limit > 0 ? Math.min(100, (usedForBar / limit) * 100) : 0;

  return (
    <div
      className={cn(
        "space-y-3 rounded-md border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-white/3",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-gray-800 dark:text-white/90">{t("title")}</p>
        {regional ? (
          <Badge variant="light" color={statusColor[regional.availability]} size="sm">
            {tGpu(`availability.${regional.availability}`)}
          </Badge>
        ) : null}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-300">
        {t("requested", { selected: gpuQuantity, total: limit })}
      </p>

      <div className="space-y-1">
        <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            className={cn(
              "h-full rounded-full transition-[width] duration-200 motion-reduce:transition-none",
              exceedsQuota ? "bg-brand-magenta-500" : "bg-brand-500",
            )}
            style={{ width: `${fillPct}%` }}
          />
        </div>
        <p className="text-muted-foreground-xs">
          {t("usage", { allocated, remaining })}
        </p>
      </div>

      {exceedsQuota ? (
        <p className="text-xs text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
          {t("exceeds")}
        </p>
      ) : null}

      {regional?.statusNote ? (
        <p className="text-muted-foreground-xs">{regional.statusNote}</p>
      ) : null}
    </div>
  );
}