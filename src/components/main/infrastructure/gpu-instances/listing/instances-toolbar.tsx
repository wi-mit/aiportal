"use client";

import { SelectItem } from "@/components/ui/select";
import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import type { GpuOffering, Region } from "../mock/types";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { gpuOutlineActionClass } from "../shared/gpu-button-classes";

interface GpuInstancesToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  region: string;
  onRegionChange: (v: string) => void;
  status: string;
  onStatusChange: (v: string) => void;
  gpuModel: string;
  onGpuModelChange: (v: string) => void;
  regions: Region[];
  gpuOfferings: GpuOffering[];
  onRefresh: () => void;
  refreshing: boolean;
  filteredCount: number;
  totalCount: number;
  onClearFilters: () => void;
  showClear: boolean;
  activeChips: { id: string; label: string; onRemove: () => void }[];
}

export default function GpuInstancesToolbar(props: GpuInstancesToolbarProps) {
  const t = useTranslations("gpuInstances.listing.toolbar");
  const tCommon = useTranslations("common.listing.toolbar");

  const statusItems = useMemo(
    () => [
      { value: "all", label: t("allStatus") },
      { value: "running", label: t("running") },
      { value: "stopped", label: t("stopped") },
      { value: "provisioning", label: t("provisioning") },
      { value: "starting", label: t("starting") },
      { value: "stopping", label: t("stopping") },
      { value: "restarting", label: t("restarting") },
      { value: "failed", label: t("failed") },
    ],
    [t],
  );

  const gpuItems = useMemo(
    () => [
      { value: "all", label: t("allGpu") },
      ...props.gpuOfferings.map((g) => ({ value: g.id, label: g.name })),
    ],
    [props.gpuOfferings, t],
  );

  const regionItems = useMemo(
    () => [
      { value: "all", label: t("allRegions") },
      ...props.regions.map((r) => ({ value: r.id, label: r.label })),
    ],
    [props.regions, t],
  );

  return (
    <ListingToolbarRoot
      meta={
        props.showClear || props.activeChips.length > 0 ? (
          <ListingToolbarMeta
            clearFiltersLabel={t("clearFilters")}
            onClearFilters={props.onClearFilters}
            showClear={props.showClear}
            removeFilterLabel={tCommon("removeFilter")}
            activeChips={props.activeChips}
          />
        ) : null
      }
    >
      <ListingToolbarSearch
        value={props.search}
        onChange={props.onSearchChange}
        placeholder={t("search")}
        clearSearchLabel={tCommon("clearSearch")}
      />

      <ListingToolbarSelectField
        value={props.status}
        onValueChange={props.onStatusChange}
        placeholder={t("status")}
        items={statusItems}
      >
        {statusItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.gpuModel}
        onValueChange={props.onGpuModelChange}
        placeholder={t("gpu")}
        items={gpuItems}
        className="w-full min-w-40 sm:w-44"
      >
        <SelectItem value="all">{t("allGpu")}</SelectItem>
        {props.gpuOfferings.map((g) => (
          <SelectItem key={g.id} value={g.id}>
            {g.name}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.region}
        onValueChange={props.onRegionChange}
        placeholder={t("region")}
        items={regionItems}
      >
        <SelectItem value="all">{t("allRegions")}</SelectItem>
        {props.regions.map((r) => (
          <SelectItem key={r.id} value={r.id}>
            {r.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarRefresh
        refreshLabel={t("refresh")}
        refreshHint={t("refreshHint")}
        onClick={props.onRefresh}
        loading={props.refreshing}
        outlineButtonClassName={gpuOutlineActionClass}
      />
    </ListingToolbarRoot>
  );
}