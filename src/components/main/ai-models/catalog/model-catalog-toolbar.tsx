"use client";

import { Button } from "@/components/ui/button";
import { SelectItem } from "@/components/ui/select";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { LayoutGridIcon, ListIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { MODEL_PROVIDERS } from "../mock/providers";
import type {
  CatalogAvailabilityFilter,
  CatalogCategoryFilter,
} from "../mock/types";
import { useMemo } from "react";

export type CatalogViewMode = "grid" | "list";

interface ModelCatalogToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  providerId: string;
  onProviderChange: (value: string) => void;
  category: CatalogCategoryFilter;
  onCategoryChange: (value: CatalogCategoryFilter) => void;
  availability: CatalogAvailabilityFilter;
  onAvailabilityChange: (value: CatalogAvailabilityFilter) => void;
  viewMode: CatalogViewMode;
  onViewModeChange: (mode: CatalogViewMode) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

const CATEGORIES: CatalogCategoryFilter[] = [
  "all",
  "chat",
  "text-generation",
  "image-generation",
  "vision",
  "embeddings",
];

const AVAILABILITY: CatalogAvailabilityFilter[] = [
  "all",
  "shared",
  "dedicated",
  "unavailable",
  "restricted",
];

export default function ModelCatalogToolbar(props: ModelCatalogToolbarProps) {
  const t = useTranslations("aiModels.catalog.toolbar");
  const tCommon = useTranslations("common.listing.toolbar");

  const providerItems = useMemo(
    () => [
      { value: "all", label: t("allProviders") },
      ...MODEL_PROVIDERS.map((p) => ({ value: p.id, label: p.name })),
    ],
    [t],
  );

  const availabilityItems = useMemo(
    () =>
      AVAILABILITY.map((item) => ({
        value: item,
        label: t(`availabilityOptions.${item}`),
      })),
    [t],
  );

  return (
    <div className="space-y-3">
      <ListingToolbarRoot>
        <ListingToolbarSearch
          value={props.search}
          onChange={props.onSearchChange}
          placeholder={t("search")}
          clearSearchLabel={tCommon("clearSearch")}
          className="min-w-0 flex-1 basis-full sm:min-w-56 sm:basis-64"
        />

        <ListingToolbarSelectField
          value={props.providerId}
          onValueChange={props.onProviderChange}
          placeholder={t("provider")}
          items={providerItems}
          className="w-full min-w-40 sm:w-44"
        >
          <SelectItem value="all">{t("allProviders")}</SelectItem>
          {MODEL_PROVIDERS.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </ListingToolbarSelectField>

        <ListingToolbarSelectField
          value={props.availability}
          onValueChange={(v) =>
            props.onAvailabilityChange(v as CatalogAvailabilityFilter)
          }
          placeholder={t("availability")}
          items={availabilityItems}
          className="w-full min-w-40 sm:w-44"
        >
          {AVAILABILITY.map((item) => (
            <SelectItem key={item} value={item}>
              {t(`availabilityOptions.${item}`)}
            </SelectItem>
          ))}
        </ListingToolbarSelectField>

        <div className="shrink-0">
          <div className="flex h-11 items-center gap-1 rounded-md border border-gray-200 p-0.5 dark:border-gray-700">
            <Button
              type="button"
              variant={props.viewMode === "grid" ? "default" : "ghost"}
              size="icon-sm"
              className="size-9"
              aria-pressed={props.viewMode === "grid"}
              aria-label={t("gridView")}
              onClick={() => props.onViewModeChange("grid")}
            >
              <LayoutGridIcon className="size-4" />
            </Button>
            <Button
              type="button"
              variant={props.viewMode === "list" ? "default" : "ghost"}
              size="icon-sm"
              className="size-9"
              aria-pressed={props.viewMode === "list"}
              aria-label={t("listView")}
              onClick={() => props.onViewModeChange("list")}
            >
              <ListIcon className="size-4" />
            </Button>
          </div>
        </div>
      </ListingToolbarRoot>

      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            type="button"
            size="sm"
            variant={props.category === cat ? "default" : "outline"}
            onClick={() => props.onCategoryChange(cat)}
          >
            {t(`categories.${cat}`)}
          </Button>
        ))}
        {props.hasActiveFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={props.onClearFilters}
          >
            {t("clearFilters")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}