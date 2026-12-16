"use client";

import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import ListingToolbarMeta from "@/components/common/listing/listing-toolbar-meta";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import ListingToolbarSelectField from "@/components/common/listing/listing-toolbar-select-field";
import { SelectItem } from "@/components/ui/select";
import { MOCK_REGIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  PORTAL_BILLING_SERVICES,
  portalServiceMessageKey,
  type PortalBillingService,
} from "../lib/service-labels";
import type { BillingRateStatus, ChargeType } from "../mock/types";
import {
  DEFAULT_RATES_FILTERS,
  hasActiveRatesFilters,
  type RatesFilters,
} from "./lib/rates-filters";

const STATUS_KEYS: BillingRateStatus[] = ["active", "scheduled", "deprecated"];
const CHARGE_TYPE_KEYS: ChargeType[] = ["compute", "storage", "inference", "networking", "other"];

interface RatesToolbarProps {
  filters: RatesFilters;
  onFiltersChange: (next: RatesFilters) => void;
  onRefresh: () => void;
  refreshing: boolean;
}

export default function RatesToolbar({
  filters,
  onFiltersChange,
  onRefresh,
  refreshing,
}: RatesToolbarProps) {
  const t = useTranslations("billing.rates.toolbar");
  const tPortal = useTranslations("billing.portalServices");
  const tStatus = useTranslations("billing.rates.status");
  const tCharge = useTranslations("billing.rates.chargeTypes");
  const tCommon = useTranslations("common.listing.toolbar");

  const enabledRegions = useMemo(() => MOCK_REGIONS.filter((r) => r.enabled), []);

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

  const regionItems = useMemo(
    () => [
      { value: "all", label: t("allRegions") },
      ...enabledRegions.map((r) => ({ value: r.id, label: r.label })),
    ],
    [enabledRegions, t],
  );

  const statusItems = useMemo(
    () => [
      { value: "all", label: t("allStatus") },
      ...STATUS_KEYS.map((s) => ({ value: s, label: tStatus(s) })),
    ],
    [t, tStatus],
  );

  const chargeTypeItems = useMemo(
    () => [
      { value: "all", label: t("allChargeTypes") },
      ...CHARGE_TYPE_KEYS.map((c) => ({ value: c, label: tCharge(c) })),
    ],
    [t, tCharge],
  );

  const showClear = hasActiveRatesFilters(filters);

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];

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
    if (filters.status !== "all") {
      chips.push({
        id: "status",
        label: `${t("status")}: ${tStatus(filters.status)}`,
        onRemove: () => onFiltersChange({ ...filters, status: "all" }),
      });
    }
    if (filters.chargeType !== "all") {
      chips.push({
        id: "chargeType",
        label: `${t("chargeType")}: ${tCharge(filters.chargeType)}`,
        onRemove: () => onFiltersChange({ ...filters, chargeType: "all" }),
      });
    }
    if (filters.query.trim()) {
      chips.push({
        id: "query",
        label: `${t("searchActive")}: ${filters.query.trim()}`,
        onRemove: () => onFiltersChange({ ...filters, query: "" }),
      });
    }

    return chips;
  }, [enabledRegions, filters, onFiltersChange, t, tCharge, tPortal, tStatus]);

  return (
    <div className="app-surface-card mb-4 rounded-xl border border-gray-200 p-4 dark:border-gray-800">
      <ListingToolbarRoot
        meta={
          showClear || activeChips.length > 0 ? (
            <ListingToolbarMeta
              clearFiltersLabel={t("clearFilters")}
              onClearFilters={() => onFiltersChange(DEFAULT_RATES_FILTERS)}
              showClear={showClear}
              removeFilterLabel={tCommon("removeFilter")}
              activeChips={activeChips}
            />
          ) : null
        }
      >
        <ListingToolbarSearch
          value={filters.query}
          onChange={(v) => onFiltersChange({ ...filters, query: v })}
          placeholder={t("search")}
          clearSearchLabel={tCommon("clearSearch")}
          className="min-w-full flex-1 sm:min-w-64"
        />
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
          value={filters.status}
          onValueChange={(v) =>
            onFiltersChange({
              ...filters,
              status: v as BillingRateStatus | "all",
            })
          }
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
          value={filters.chargeType}
          onValueChange={(v) =>
            onFiltersChange({
              ...filters,
              chargeType: v as ChargeType | "all",
            })
          }
          placeholder={t("chargeType")}
          items={chargeTypeItems}
        >
          {chargeTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </ListingToolbarSelectField>
        <ListingToolbarRefresh
          refreshLabel={t("refresh")}
          refreshHint={t("refreshHint")}
          onClick={onRefresh}
          loading={refreshing}
          outlineButtonClassName={appBrandOutlineButtonClass}
        />
      </ListingToolbarRoot>
    </div>
  );
}