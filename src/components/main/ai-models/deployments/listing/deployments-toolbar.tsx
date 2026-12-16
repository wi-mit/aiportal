"use client";

import { SelectItem } from "@/components/ui/select";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import type { ListingToolbarChip } from "@/components/common/listing/listing-toolbar-meta";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { AI_MODEL_CATALOG } from "../../mock/catalog";
import { MODEL_REGIONS } from "../mock/compute-plans";
import type { DeploymentStatus } from "../mock/types";

interface DeploymentsToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  modelFilter: string;
  onModelFilterChange: (v: string) => void;
  regionFilter: string;
  onRegionFilterChange: (v: string) => void;
  statusFilter: string;
  onStatusFilterChange: (v: string) => void;
  onRefresh: () => void;
  filteredCount: number;
  totalCount: number;
  onClearFilters: () => void;
  showClear: boolean;
  activeChips: ListingToolbarChip[];
}

const STATUS_OPTIONS: DeploymentStatus[] = [
  "running",
  "provisioning",
  "failed",
  "stopped",
];

export default function DeploymentsToolbar(props: DeploymentsToolbarProps) {
  const t = useTranslations("aiModels.deployments.listing");
  const tStatus = useTranslations("aiModels.deployments.status");
  const tCommon = useTranslations("common.listing.toolbar");

  const modelItems = useMemo(
    () => [
      { value: "all", label: t("allModels") },
      ...AI_MODEL_CATALOG.map((m) => ({ value: m.id, label: m.name })),
    ],
    [t],
  );

  const regionItems = useMemo(
    () => [
      { value: "all", label: t("allRegions") },
      ...MODEL_REGIONS.map((r) => ({ value: r.id, label: r.label })),
    ],
    [t],
  );

  const statusItems = useMemo(
    () => [
      { value: "all", label: t("allStatus") },
      ...STATUS_OPTIONS.map((s) => ({
        value: s,
        label: tStatus(s),
      })),
    ],
    [t, tStatus],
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
        value={props.modelFilter}
        onValueChange={props.onModelFilterChange}
        placeholder={t("model")}
        items={modelItems}
        className="w-full min-w-40 sm:w-44"
      >
        <SelectItem value="all">{t("allModels")}</SelectItem>
        {AI_MODEL_CATALOG.map((m) => (
          <SelectItem key={m.id} value={m.id}>
            {m.name}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.regionFilter}
        onValueChange={props.onRegionFilterChange}
        placeholder={t("region")}
        items={regionItems}
      >
        <SelectItem value="all">{t("allRegions")}</SelectItem>
        {MODEL_REGIONS.map((r) => (
          <SelectItem key={r.id} value={r.id}>
            {r.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.statusFilter}
        onValueChange={props.onStatusFilterChange}
        placeholder={t("status")}
        items={statusItems}
      >
        <SelectItem value="all">{t("allStatus")}</SelectItem>
        {STATUS_OPTIONS.map((s) => (
          <SelectItem key={s} value={s}>
            {tStatus(s)}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarRefresh
        refreshLabel={t("refresh")}
        onClick={props.onRefresh}
        outlineButtonClassName={appOutlineButtonClass}
      />
    </ListingToolbarRoot>
  );
}