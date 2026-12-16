"use client";

import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { SelectItem } from "@/components/ui/select";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import type { NotebookEnvironmentTemplate } from "../mock/types";
import type { NotebookStatus } from "../mock/types";

interface NotebooksToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  environment: string;
  onEnvironmentChange: (v: string) => void;
  status: NotebookStatus | "all";
  onStatusChange: (v: NotebookStatus | "all") => void;
  region: string;
  onRegionChange: (v: string) => void;
  computeType: "all" | "cpu" | "gpu";
  onComputeTypeChange: (v: "all" | "cpu" | "gpu") => void;
  onClearFilters: () => void;
  showClear: boolean;
  environments: NotebookEnvironmentTemplate[];
  regions: { id: string; label: string }[];
  activeChips: { id: string; label: string; onRemove: () => void }[];
}

export default function NotebooksToolbar(props: NotebooksToolbarProps) {
  const t = useTranslations("aiModels.notebooks.listing");
  const tCommon = useTranslations("common.listing.toolbar");

  const statusItems = useMemo(
    () => [
      { value: "all", label: t("allStatuses") },
      { value: "running", label: t("statusRunning") },
      { value: "stopped", label: t("statusStopped") },
      { value: "provisioning", label: t("statusProvisioning") },
      { value: "failed", label: t("statusFailed") },
    ],
    [t],
  );

  const environmentItems = useMemo(
    () => [
      { value: "all", label: t("allEnvironments") },
      ...props.environments.map((item) => ({ value: item.id, label: item.name })),
    ],
    [props.environments, t],
  );

  const regionItems = useMemo(
    () => [
      { value: "all", label: t("allRegions") },
      ...props.regions.map((item) => ({ value: item.id, label: item.label })),
    ],
    [props.regions, t],
  );

  const computeTypeItems = useMemo(
    () => [
      { value: "all", label: t("allCompute") },
      { value: "cpu", label: t("cpu") },
      { value: "gpu", label: t("gpu") },
    ],
    [t],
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
        onValueChange={(value) =>
          props.onStatusChange((value ?? "all") as NotebookStatus | "all")
        }
        placeholder={t("status")}
        items={statusItems}
      >
        <SelectItem value="all">{t("allStatuses")}</SelectItem>
        <SelectItem value="running">{t("statusRunning")}</SelectItem>
        <SelectItem value="stopped">{t("statusStopped")}</SelectItem>
        <SelectItem value="provisioning">{t("statusProvisioning")}</SelectItem>
        <SelectItem value="failed">{t("statusFailed")}</SelectItem>
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.environment}
        onValueChange={props.onEnvironmentChange}
        placeholder={t("environment")}
        items={environmentItems}
        className="w-full min-w-40 sm:w-44"
      >
        <SelectItem value="all">{t("allEnvironments")}</SelectItem>
        {props.environments.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {item.name}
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
        {props.regions.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.computeType}
        onValueChange={(value) =>
          props.onComputeTypeChange((value ?? "all") as "all" | "cpu" | "gpu")
        }
        placeholder={t("computeType")}
        items={computeTypeItems}
      >
        <SelectItem value="all">{t("allCompute")}</SelectItem>
        <SelectItem value="cpu">{t("cpu")}</SelectItem>
        <SelectItem value="gpu">{t("gpu")}</SelectItem>
      </ListingToolbarSelectField>
    </ListingToolbarRoot>
  );
}