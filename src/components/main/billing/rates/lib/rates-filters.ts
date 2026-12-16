import { getRegionLabel } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";
import {
  isPortalBillingRate,
  PORTAL_BILLING_SERVICE_ORDER,
  portalServiceKeyFromRate,
  type PortalBillingService,
} from "../../lib/service-labels";
import type {
  BillingRate,
  BillingRateStatus,
  ChargeType,
} from "../../mock/types";

export interface RatesFilters {
  service: PortalBillingService | "all";
  region: string;
  status: BillingRateStatus | "all";
  chargeType: ChargeType | "all";
  query: string;
}

export const DEFAULT_RATES_FILTERS: RatesFilters = {
  service: "all",
  region: "all",
  status: "all",
  chargeType: "all",
  query: "",
};

export function applyRatesFilters(
  rates: BillingRate[],
  filters: RatesFilters,
  meterLabel: (meterKey: string) => string,
  serviceLabel: (key: PortalBillingService) => string,
): BillingRate[] {
  const q = filters.query.trim().toLowerCase();
  return rates.filter((rate) => {
    if (!isPortalBillingRate(rate)) {
      return false;
    }
    const portalService = portalServiceKeyFromRate(rate);
    if (filters.service !== "all" && portalService !== filters.service) {
      return false;
    }
    if (filters.region !== "all" && rate.regionId !== filters.region) {
      return false;
    }
    if (filters.status !== "all" && rate.status !== filters.status) {
      return false;
    }
    if (filters.chargeType !== "all" && rate.chargeType !== filters.chargeType) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [
      rate.id,
      serviceLabel(portalService),
      getRegionLabel(rate.regionId),
      meterLabel(rate.meterKey),
      rate.unit,
      rate.rateBasis,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function hasActiveRatesFilters(filters: RatesFilters): boolean {
  return (
    filters.service !== DEFAULT_RATES_FILTERS.service ||
    filters.region !== DEFAULT_RATES_FILTERS.region ||
    filters.status !== DEFAULT_RATES_FILTERS.status ||
    filters.chargeType !== DEFAULT_RATES_FILTERS.chargeType ||
    filters.query.trim() !== ""
  );
}

export function sortRatesByPortalService(rates: BillingRate[]): BillingRate[] {
  return [...rates].sort(
    (a, b) =>
      PORTAL_BILLING_SERVICE_ORDER[portalServiceKeyFromRate(a)] -
        PORTAL_BILLING_SERVICE_ORDER[portalServiceKeyFromRate(b)] ||
      a.id.localeCompare(b.id),
  );
}