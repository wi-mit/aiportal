"use client";

import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { SelectItem } from "@/components/ui/select";
import type { CompartmentOption } from "@/components/main/compute/lib/compartments";
import { compartmentSelectItems } from "../lib/select-items";
import { useMemo } from "react";
import { useTranslations } from "next-intl";

interface FileSystemsToolbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  compartmentId: string;
  onCompartmentChange: (v: string) => void;
  source: string;
  onSourceChange: (v: string) => void;
  status: string;
  onStatusChange: (v: string) => void;
  compartments: CompartmentOption[];
  onRefresh: () => void;
  refreshing: boolean;
  showClear: boolean;
  onClearFilters: () => void;
  embedded?: boolean;
}

export default function FileSystemsToolbar(props: FileSystemsToolbarProps) {
  const t = useTranslations("fileSystems.listing");
  const tCommon = useTranslations("common.listing.toolbar");

  const compartmentItems = useMemo(
    () => compartmentSelectItems(props.compartments, t("allCompartments")),
    [props.compartments, t],
  );

  const sourceItems = useMemo(
    () => [
      { value: "all", label: t("allSources") },
      { value: "aiportal", label: t("aiportal") },
      { value: "national_hypercloud", label: t("nationalHypercloud") },
    ],
    [t],
  );

  const statusItems = useMemo(
    () => [
      { value: "all", label: t("allStatuses") },
      { value: "ACTIVE", label: t("statusActive") },
      { value: "PROVISIONING", label: t("statusProvisioning") },
      { value: "REGISTERED", label: t("statusRegistered") },
      { value: "UPDATING", label: t("statusUpdating") },
      { value: "DELETING", label: t("statusDeleting") },
      { value: "FAILED", label: t("statusFailed") },
    ],
    [t],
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
        placeholder={t("searchPlaceholder")}
        clearSearchLabel={tCommon("clearSearch")}
        className="max-w-md flex-1"
      />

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
        value={props.source}
        onValueChange={props.onSourceChange}
        placeholder={t("source")}
        items={sourceItems}
        className="w-full min-w-40 sm:w-48"
      >
        {sourceItems.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </ListingToolbarSelectField>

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