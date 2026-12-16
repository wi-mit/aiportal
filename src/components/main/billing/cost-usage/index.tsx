"use client";

import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import ListingStatCard from "@/components/common/listing/listing-stat-card";
import { Button } from "@/components/ui/button";
import { BarChartIcon } from "@/icons";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useBillingStore } from "../hooks/use-billing-store";
import {
  appHeroBrandSecondaryActionClass,
  appHeroPrimaryActionClass,
} from "@/components/common/app-button-classes";
import BillingSpendChart from "../shared/billing-spend-chart";
import {
  aggregateByDay,
  aggregateByPortalService,
  applyCostUsageFilters,
  sortPortalServiceBreakdown,
  type CostUsageFilters,
  usageRecordsToCsv,
} from "../lib/analytics";
import { formatTableMoney } from "../lib/demo-display";
import {
  PORTAL_BILLING_SERVICES,
  portalServiceMessageKey,
  type PortalBillingService,
} from "../lib/service-labels";
import type { UsageRecord } from "../mock/types";
import ChargeDetailSheet from "./charge-detail-sheet";
import CostUsageTable from "./cost-usage-table";
import CostUsageToolbar, { DEFAULT_COST_USAGE_FILTERS } from "./cost-usage-toolbar";

function CostUsageContent() {
  const t = useTranslations("billing.costUsage");
  const tCommon = useTranslations("billing.common");
  const tPortal = useTranslations("billing.portalServices");
  const portalLabel = (key: PortalBillingService) =>
    tPortal(portalServiceMessageKey(key));
  const searchParams = useSearchParams();
  const { usageRecords, state, refresh, hydrated } = useBillingStore();
  const currency = state.account.currency;

  const [filters, setFilters] = useState<CostUsageFilters>(DEFAULT_COST_USAGE_FILTERS);
  const [selected, setSelected] = useState<UsageRecord | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const service = searchParams.get("service") as PortalBillingService | null;
    const resourceId = searchParams.get("resourceId");
    setFilters((f) => ({
      ...f,
      service:
        service && PORTAL_BILLING_SERVICES.includes(service) ? service : f.service,
      resourceQuery: resourceId ?? f.resourceQuery,
    }));
  }, [searchParams]);

  const filtered = useMemo(
    () => applyCostUsageFilters(usageRecords, filters),
    [usageRecords, filters],
  );

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, {
    resetDeps: [filters],
  });

  const byDay = useMemo(() => aggregateByDay(filtered), [filtered]);
  const byService = useMemo(
    () => sortPortalServiceBreakdown(aggregateByPortalService(filtered)),
    [filtered],
  );
  const highest = byService[0];
  const onFiltersChange = (next: CostUsageFilters) => {
    setFilters(next);
    setPage(1);
  };

  const exportCsv = () => {
    const blob = new Blob([usageRecordsToCsv(filtered)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cost-usage-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!hydrated) {
    return <p className="p-8 text-sm">{tCommon("loading")}</p>;
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        title={t("title")}
        subtitle={t("subtitle")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: tCommon("billing"), href: "/billing" },
          { label: t("crumb") },
        ]}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="brandOutline"
              className={appHeroBrandSecondaryActionClass}
              onClick={() => refresh()}
            >
              {tCommon("refresh")}
            </Button>
            <Button
              type="button"
              variant="brand"
              className={appHeroPrimaryActionClass}
              onClick={exportCsv}
            >
              {t("exportCsv")}
            </Button>
          </div>
        }
      />

      <CostUsageToolbar filters={filters} onFiltersChange={onFiltersChange} />

      <div className="mb-4 grid items-stretch gap-4 sm:grid-cols-3">
        <ListingStatCard
          title={t("totalCost")}
          value={0}
          description={formatTableMoney(currency)}
          icon={<BillingCurrencyIcon currency={currency} />}
        />
        <ListingStatCard
          title={t("recordCount")}
          value={filtered.length}
          icon={<BarChartIcon />}
        />
        <ListingStatCard
          title={t("highestService")}
          value={0}
          description={
            highest
              ? `${portalLabel(highest.service)} · ${formatTableMoney(currency)}`
              : "—"
          }
          icon={<BillingCurrencyIcon currency={currency} />}
        />
      </div>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <ComponentCard
          title={t("costTrend")}
          headerAction={<ChartAxisUnitHint currency={currency} />}
        >
          <BillingSpendChart
            categories={byDay.map((d) => d.date)}
            seriesMinor={byDay.map(() => 0)}
            currency={currency}
            height={240}
          />
        </ComponentCard>
        <ComponentCard title={t("serviceBreakdown")}>
          <ul className="space-y-2 text-sm">
            {byService.map((row) => (
              <li key={row.service} className="flex justify-between gap-4">
                <span>{portalLabel(row.service)}</span>
                <span className="shrink-0 font-medium tabular-nums">
                  {formatTableMoney(currency)}
                </span>
              </li>
            ))}
          </ul>
        </ComponentCard>
      </div>

      <h2 className="text-title-sm mb-3 font-semibold text-gray-800 dark:text-white/90">
        {t("tableTitle")}
      </h2>
      {filtered.length === 0 ? (
        <p className="text-muted-foreground-sm py-8 text-center text-sm">{t("noResults")}</p>
      ) : (
        <CostUsageTable
          rows={pageRows}
          currency={currency}
          page={page}
          pageSize={pageSize}
          totalFiltered={totalFiltered}
          onPageChange={setPage}
          onPageSizeChange={onPageSizeChange}
          onRowClick={(row) => {
            setSelected(row);
            setSheetOpen(true);
          }}
        />
      )}

      <ChargeDetailSheet
        record={selected}
        displayCurrency={currency}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  );
}

export default function CostUsagePage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading…</p>}>
      <CostUsageContent />
    </Suspense>
  );
}