"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { SelectItem } from "@/components/ui/select";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { MlJobListFilters } from "../lib/listing";

interface MlServiceToolbarProps {
  filters: MlJobListFilters;
  onFiltersChange: (next: MlJobListFilters) => void;
  onRefresh: () => void;
}

const STATUS_VALUES = ["queued", "running", "completed", "failed", "stopped"] as const;

export default function MlServiceToolbar({
  filters,
  onFiltersChange,
  onRefresh,
}: MlServiceToolbarProps) {
  const t = useTranslations("mlService.listing");
  const tCommon = useTranslations("common.listing.toolbar");
  const compartments = listComputeCompartments();

  const patch = (partial: Partial<MlJobListFilters>) =>
    onFiltersChange({ ...filters, ...partial });

  const statusItems = useMemo(
    () => [
      { value: "all", label: t("filters.allStatuses") },
      ...STATUS_VALUES.map((s) => ({
        value: s,
        label: t(`statusLabels.${s}`),
      })),
    ],
    [t],
  );

  const jobTypeItems = useMemo(
    () => [
      { value: "all", label: t("filters.allJobTypes") },
      { value: "training", label: t("filters.training") },
      { value: "fine_tuning", label: t("filters.fineTuning") },
      { value: "evaluation", label: t("filters.evaluation") },
    ],
    [t],
  );

  const compartmentItems = useMemo(
    () => [
      { value: "all", label: t("filters.allCompartments") },
      ...compartments.map((c) => ({ value: c.id, label: c.label })),
    ],
    [compartments, t],
  );

  return (
    <ListingToolbarRoot>
      <ListingToolbarSearch
        value={filters.search}
        onChange={(search) => patch({ search })}
        placeholder={t("searchPlaceholder")}
        clearSearchLabel={tCommon("clearSearch")}
      />

      <ListingToolbarSelectField
        value={filters.status}
        onValueChange={(status) => patch({ status: status as MlJobListFilters["status"] })}
        placeholder={t("filters.status")}
        items={statusItems}
      >
        {statusItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={filters.jobType}
        onValueChange={(jobType) => patch({ jobType: jobType as MlJobListFilters["jobType"] })}
        placeholder={t("filters.jobType")}
        items={jobTypeItems}
      >
        {jobTypeItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={filters.compartmentId}
        onValueChange={(compartmentId) => patch({ compartmentId })}
        placeholder={t("filters.compartment")}
        items={compartmentItems}
        className="w-full min-w-44 sm:min-w-48 sm:w-52"
      >
        {compartmentItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarRefresh
        refreshLabel={t("refresh")}
        onClick={onRefresh}
        outlineButtonClassName={appOutlineButtonClass}
      />
    </ListingToolbarRoot>
  );
}