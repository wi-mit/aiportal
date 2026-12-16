"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import {
  ChevronDownIcon,
  FolderOpenIcon,
  MapIcon,
  RegenerateIcon,
} from "@/icons";
import { cn } from "@/utils";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import {
  POOL_IDS,
  type PoolId,
  type TimeRangeOption,
  timeRangeOptions,
} from "./data";
import {
  formatInfrastructureOverviewSnapshot,
  infrastructureOverviewSnapshotNow,
} from "./format-snapshot-timestamp";

const filterShell =
  "inline-flex h-10 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm shadow-theme-xs transition-colors hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800/80";

const PROJECT_IDS = ["gitex"] as const;
const REGION_IDS = ["dubai"] as const;

type ProjectId = (typeof PROJECT_IDS)[number];
type RegionId = (typeof REGION_IDS)[number];

interface InfrastructureFilterBarProps {
  poolId?: PoolId;
  onPoolChange?: (poolId: PoolId) => void;
  timeRange?: TimeRangeOption;
  onTimeRangeChange?: (timeRange: TimeRangeOption) => void;
}

export default function InfrastructureFilterBar({
  poolId: controlledPoolId,
  onPoolChange,
  timeRange: controlledTimeRange,
  onTimeRangeChange,
}: InfrastructureFilterBarProps) {
  const t = useTranslations("infrastructureOverview.filters");
  const locale = useLocale();
  const [snapshotAt, setSnapshotAt] = useState(infrastructureOverviewSnapshotNow);
  const snapshotLabel = useMemo(
    () => formatInfrastructureOverviewSnapshot(snapshotAt, locale),
    [locale, snapshotAt],
  );
  const [uncontrolledTimeRange, setUncontrolledTimeRange] =
    useState<TimeRangeOption>("24h");
  const [projectId, setProjectId] = useState<ProjectId>("gitex");
  const [regionId, setRegionId] = useState<RegionId>("dubai");
  const [uncontrolledPoolId, setUncontrolledPoolId] = useState<PoolId>("all");
  const poolId = controlledPoolId ?? uncontrolledPoolId;
  const setPoolId = onPoolChange ?? setUncontrolledPoolId;
  const timeRange = controlledTimeRange ?? uncontrolledTimeRange;
  const setTimeRange = onTimeRangeChange ?? setUncontrolledTimeRange;

  return (
    <div className="mb-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          icon={<FolderOpenIcon className="size-4 shrink-0 text-brand-500" />}
          label={t("compartmentLabel")}
          value={t(`projects.${projectId}`)}
          ariaLabel={t("compartmentAria", { name: t(`projects.${projectId}`) })}
          options={PROJECT_IDS.map((id) => ({ id, label: t(`projects.${id}`) }))}
          selectedId={projectId}
          onSelect={(id) => setProjectId(id as ProjectId)}
        />
        <FilterSelect
          icon={<MapIcon className="size-4 shrink-0 text-brand-500" />}
          label={t("regionLabel")}
          value={t(`regions.${regionId}`)}
          ariaLabel={t("regionAria", { name: t(`regions.${regionId}`) })}
          options={REGION_IDS.map((id) => ({ id, label: t(`regions.${id}`) }))}
          selectedId={regionId}
          onSelect={(id) => setRegionId(id as RegionId)}
        />
        <FilterSelect
          value={t(`pools.${poolId}`)}
          ariaLabel={t("nodePoolsAria", { name: t(`pools.${poolId}`) })}
          options={POOL_IDS.map((id) => ({ id, label: t(`pools.${id}`) }))}
          selectedId={poolId}
          onSelect={(id) => setPoolId(id as PoolId)}
        />

        <div
          className={cn(filterShell, "gap-3 pe-2.5")}
          role="group"
          aria-label={t("timeRangeLabel")}
        >
          <span className="text-muted-foreground">{t("timeRangeLabel")}</span>
          <span
            className="h-4 w-px shrink-0 bg-gray-200 dark:bg-gray-700"
            aria-hidden
          />
          <div className="flex items-center gap-2.5">
            {timeRangeOptions.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTimeRange(option)}
                className={cn(
                  "rounded-md px-1 py-0.5 text-sm transition-colors",
                  timeRange === option
                    ? "font-semibold text-brand-emphasis"
                    : "font-normal text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300",
                )}
              >
                {t(`timeRange.${option}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 text-muted-foreground-sm xl:shrink-0">
        <span>{t("snapshot", { value: snapshotLabel })}</span>
        <button
          type="button"
          className="inline-flex size-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          aria-label={t("refreshSnapshot")}
          onClick={() => setSnapshotAt(infrastructureOverviewSnapshotNow())}
        >
          <RegenerateIcon className="size-4" />
        </button>
      </div>
    </div>
  );
}

function FilterSelect({
  icon,
  label,
  value,
  ariaLabel,
  options,
  selectedId,
  onSelect,
}: {
  icon?: ReactNode;
  label?: string;
  value: string;
  ariaLabel: string;
  options: { id: string; label: string }[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label={ariaLabel}
        className={cn(filterShell, "font-normal")}
      >
        {icon}
        {label ? <span className="text-muted-foreground">{label}</span> : null}
        <span className="font-semibold text-brand-emphasis">{value}</span>
        <ChevronDownIcon
          className={cn(
            "size-4 shrink-0 text-gray-400 duration-200 rtl:rotate-180",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-44">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.id}
            onClick={() => onSelect(option.id)}
            className={cn(
              selectedId === option.id && "bg-brand-50 text-brand-600",
            )}
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
