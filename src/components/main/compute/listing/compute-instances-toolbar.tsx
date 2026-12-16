"use client";

import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import type { CompartmentOption } from "@/components/main/compute/lib/compartments";
import { compartmentSelectItems } from "@/components/main/storage/file-systems/lib/select-items";
import { SelectItem } from "@/components/ui/select";
import { useMemo } from "react";
import { useTranslations } from "next-intl";

interface ComputeInstancesToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  status: string;
  onStatusChange: (v: string) => void;
  shapeType: string;
  onShapeTypeChange: (v: string) => void;
  gpuModel: string;
  onGpuModelChange: (v: string) => void;
  compartmentId: string;
  onCompartmentChange: (v: string) => void;
  capacityType: string;
  onCapacityTypeChange: (v: string) => void;
  compartments: CompartmentOption[];
  onRefresh: () => void;
  refreshing: boolean;
  showClear: boolean;
  onClearFilters: () => void;
  embedded?: boolean;
}

export default function ComputeInstancesToolbar(props: ComputeInstancesToolbarProps) {
  const t = useTranslations("compute.listing.toolbar");
  const tListing = useTranslations("compute.listing");
  const tCap = useTranslations("compute.capacityType");
  const tStatus = useTranslations("compute.status");
  const tCommon = useTranslations("common.listing.toolbar");

  const statusItems = useMemo(
    () => [
      { value: "all", label: t("allStatuses") },
      { value: "RUNNING", label: tStatus("running") },
      { value: "STOPPED", label: tStatus("stopped") },
      { value: "PROVISIONING", label: tStatus("provisioning") },
      { value: "FAILED", label: tStatus("failed") },
      { value: "STARTING", label: tStatus("starting") },
      { value: "STOPPING", label: tStatus("stopping") },
      { value: "RESTARTING", label: tStatus("restarting") },
    ],
    [t, tStatus],
  );

  const shapeTypeItems = useMemo(
    () => [
      { value: "all", label: t("allShapeTypes") },
      { value: "virtual_machine", label: t("virtualMachine") },
      { value: "bare_metal", label: t("bareMetal") },
    ],
    [t],
  );

  const gpuItems = useMemo(
    () => [
      { value: "all", label: t("allGpus") },
      { value: "h200", label: t("h200") },
      { value: "rtx6000pro", label: t("rtx6000pro") },
    ],
    [t],
  );

  const compartmentItems = useMemo(
    () => compartmentSelectItems(props.compartments, t("allCompartments")),
    [props.compartments, t],
  );

  const capacityItems = useMemo(
    () => [
      { value: "all", label: t("allCapacity") },
      { value: "ON_DEMAND", label: tCap("ON_DEMAND") },
      { value: "PREEMPTIBLE", label: tCap("PREEMPTIBLE") },
      { value: "CAPACITY_RESERVATION", label: tCap("CAPACITY_RESERVATION") },
      { value: "AFFINITY", label: tCap("AFFINITY") },
    ],
    [t, tCap],
  );

  return (
    <ListingToolbarRoot
      embedded={props.embedded}
      meta={
        props.showClear ? (
          <ListingToolbarMeta
            clearFiltersLabel={t("clearFilters")}
            onClearFilters={props.onClearFilters}
            showClear={props.showClear}
            removeFilterLabel={tCommon("removeFilter")}
            activeChips={[]}
          />
        ) : null
      }
    >
      <ListingToolbarSearch
        value={props.search}
        onChange={props.onSearchChange}
        placeholder={tListing("searchPlaceholder")}
        clearSearchLabel={tCommon("clearSearch")}
      />

      <ListingToolbarSelectField
        value={props.status}
        onValueChange={props.onStatusChange}
        placeholder={t("status")}
        items={statusItems}
        className="w-full min-w-36 sm:w-40"
      >
        {statusItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.shapeType}
        onValueChange={props.onShapeTypeChange}
        placeholder={t("shapeType")}
        items={shapeTypeItems}
        className="w-full min-w-36 sm:w-44"
      >
        {shapeTypeItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.gpuModel}
        onValueChange={props.onGpuModelChange}
        placeholder={t("gpuModel")}
        items={gpuItems}
        className="w-full min-w-36 sm:w-40"
      >
        {gpuItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.compartmentId}
        onValueChange={props.onCompartmentChange}
        placeholder={t("compartment")}
        items={compartmentItems}
        className="w-full min-w-40 sm:w-48"
      >
        {compartmentItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarSelectField
        value={props.capacityType}
        onValueChange={props.onCapacityTypeChange}
        placeholder={t("capacity")}
        items={capacityItems}
        className="w-full min-w-40 sm:w-48"
      >
        {capacityItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

      <ListingToolbarRefresh
        refreshLabel={tCommon("refresh")}
        refreshHint={t("refreshHint")}
        onClick={props.onRefresh}
        loading={props.refreshing}
        outlineButtonClassName={appBrandOutlineButtonClass}
      />
    </ListingToolbarRoot>
  );
}