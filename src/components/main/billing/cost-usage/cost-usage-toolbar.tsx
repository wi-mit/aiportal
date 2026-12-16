"use client";

import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { SelectItem } from "@/components/ui/select";
import { MOCK_REGIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import {
  PORTAL_BILLING_SERVICES,
  portalServiceMessageKey,
  type PortalBillingService,
} from "../lib/service-labels";
import type { BillingPeriodKey, CostUsageFilters } from "../lib/analytics";
import { useMemo } from "react";
import { useTranslations } from "next-intl";

const CHARGE_TYPE_KEYS = ["compute", "storage", "inference", "networking", "other"] as const;

export const DEFAULT_COST_USAGE_FILTERS: CostUsageFilters = {
  period: "this_month",
  service: "all",
  region: "all",
  resourceQuery: "",
  project: "all",
  chargeType: "all",
};

interface CostUsageToolbarProps {
  filters: CostUsageFilters;
  onFiltersChange: (next: CostUsageFilters) => void;
}

export default function CostUsageToolbar({ filters, onFiltersChange }: CostUsageToolbarProps) {
  const t = useTranslations("billing.costUsage");
  const tPortal = useTranslations("billing.portalServices");
  const tCommon = useTranslations("common.listing.toolbar");

  const periodItems = useMemo(
    () =>
      (["this_month", "last_month", "7d", "30d"] as BillingPeriodKey[]).map((p) => ({
        value: p,
        label: t(`periods.${p}`),
      })),
    [t],
  );

  const serviceItems = useMemo(
    () => [
      { value: "all", label: t("allServices") },
      ...PORTAL_BILLING_SERVICES.map((s) => ({
        value: s,
        label: tPortal(portalServiceMessageKey(s)),
      })),
    ],
    [t, tPortal],
  );

  const enabledRegions = useMemo(() => MOCK_REGIONS.filter((r) => r.enabled), []);

  const regionItems = useMemo(
    () => [
      { value: "all", label: t("allRegions") },
      ...enabledRegions.map((r) => ({ value: r.id, label: r.label })),
    ],
    [enabledRegions, t],
  );

  const chargeTypeItems = useMemo(
    () => [
      { value: "all", label: t("allChargeTypes") },
      ...CHARGE_TYPE_KEYS.map((c) => ({ value: c, label: t(`chargeTypes.${c}`) })),
    ],
    [t],
  );

  const showClear = useMemo(() => {
    return (
      filters.period !== DEFAULT_COST_USAGE_FILTERS.period ||
      filters.service !== DEFAULT_COST_USAGE_FILTERS.service ||
      filters.region !== DEFAULT_COST_USAGE_FILTERS.region ||
      filters.chargeType !== DEFAULT_COST_USAGE_FILTERS.chargeType ||
      filters.resourceQuery.trim() !== ""
    );
  }, [filters]);

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];

    if (filters.period !== DEFAULT_COST_USAGE_FILTERS.period) {
      chips.push({
        id: "period",
        label: `${t("period")}: ${t(`periods.${filters.period}`)}`,
        onRemove: () => onFiltersChange({ ...filters, period: DEFAULT_COST_USAGE_FILTERS.period }),
      });
    }
    if (filters.service !== "all") {
      const service = filters.service as PortalBillingService;
      chips.push({
        id: "service",
        label: `${t("service")}: ${tPortal(portalServiceMessageKey(service))}`,
        onRemove: () => onFiltersChange({ ...filters, service: "all" }),
      });
    }
    if (filters.region !== "all") {
      const regionLabel =
        enabledRegions.find((r) => r.id === filters.region)?.label ?? filters.region;
      chips.push({
        id: "region",
        label: `${t("region")}: ${regionLabel}`,
        onRemove: () => onFiltersChange({ ...filters, region: "all" }),
      });
    }
    if (filters.chargeType !== "all") {
      const chargeKey = CHARGE_TYPE_KEYS.find((c) => c === filters.chargeType);
      const chargeLabel = chargeKey ? t(`chargeTypes.${chargeKey}`) : filters.chargeType;
      chips.push({
        id: "chargeType",
        label: `${t("chargeType")}: ${chargeLabel}`,
        onRemove: () => onFiltersChange({ ...filters, chargeType: "all" }),
      });
    }
    if (filters.resourceQuery.trim()) {
      chips.push({
        id: "resourceQuery",
        label: `${t("resourceSearchActive")}: ${filters.resourceQuery.trim()}`,
        onRemove: () => onFiltersChange({ ...filters, resourceQuery: "" }),
      });
    }

    return chips;
  }, [enabledRegions, filters, onFiltersChange, t, tPortal]);

  return (
    <div className="app-surface-card mb-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <h2 className="text-base font-medium text-gray-800 dark:text-white/90">{t("filters")}</h2>
      <p className="text-muted-foreground-sm mt-1 text-sm">{t("filtersHint")}</p>
      <div className="mt-4 border-t border-gray-100 pt-4 dark:border-gray-800">
        <ListingToolbarRoot
          meta={
            showClear || activeChips.length > 0 ? (
              <ListingToolbarMeta
                clearFiltersLabel={t("clearFilters")}
                onClearFilters={() => onFiltersChange(DEFAULT_COST_USAGE_FILTERS)}
                showClear={showClear}
                removeFilterLabel={tCommon("removeFilter")}
                activeChips={activeChips}
              />
            ) : null
          }
        >
          <ListingToolbarSearch
            value={filters.resourceQuery}
            onChange={(v) => onFiltersChange({ ...filters, resourceQuery: v })}
            placeholder={t("resourceSearch")}
            clearSearchLabel={tCommon("clearSearch")}
            className="min-w-full flex-1 sm:min-w-64"
          />
          <ListingToolbarSelectField
            value={filters.period}
            onValueChange={(v) =>
              onFiltersChange({ ...filters, period: v as BillingPeriodKey })
            }
            placeholder={t("period")}
            items={periodItems}
            className="min-w-full sm:min-w-40 sm:w-44"
          >
            {periodItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </ListingToolbarSelectField>
          <ListingToolbarSelectField
            value={filters.service}
            onValueChange={(v) =>
              onFiltersChange({
                ...filters,
                service: v as PortalBillingService | "all",
              })
            }
            placeholder={t("service")}
            items={serviceItems}
            className="min-w-full sm:min-w-44 sm:w-48"
          >
            {serviceItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </ListingToolbarSelectField>
          <ListingToolbarSelectField
            value={filters.region}
            onValueChange={(v) => onFiltersChange({ ...filters, region: v })}
            placeholder={t("region")}
            items={regionItems}
            className="min-w-full sm:min-w-40 sm:w-44"
          >
            {regionItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </ListingToolbarSelectField>
          <ListingToolbarSelectField
            value={filters.chargeType}
            onValueChange={(v) => onFiltersChange({ ...filters, chargeType: v })}
            placeholder={t("chargeType")}
            items={chargeTypeItems}
          >
            {chargeTypeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </ListingToolbarSelectField>
        </ListingToolbarRoot>
      </div>
    </div>
  );
}