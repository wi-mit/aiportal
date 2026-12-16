"use client";

import BillingCurrencyIcon from "@/components/common/billing-currency-icon";
import ChartAxisUnitHint from "@/components/common/chart-axis-unit-hint";
import ComponentCard from "@/components/common/component-card";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ListingStatCard from "@/components/common/listing/listing-stat-card";
import { Link } from "@/i18n/navigation";
import {
  BarChartIcon,
  AlertIcon,
  WalletIcon,
} from "@/icons";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useBillingStore } from "../hooks/use-billing-store";
import {
  appHeroBrandSecondaryActionClass,
  appHeroPrimaryActionClass,
} from "@/components/common/app-button-classes";
import BillingSpendChart from "../shared/billing-spend-chart";
import {
  aggregateByDay,
  aggregateByPortalService,
  fillDailySeries,
  sortPortalServiceBreakdown,
  computeBudgetSpend,
  filterUsageInRange,
  forecastMonthEndMinor,
  monthToDateCostMinor,
  outstandingBalanceMinor,
  resolvePeriod,
  topCostlyResources,
  budgetUtilizationPct,
  type BillingPeriodKey,
} from "../lib/analytics";
import { formatBillingMoney } from "../lib/money";
import { costUsageHref, usageResourceDetailHref } from "../lib/resource-links";
import {
  isPortalBillingUsage,
  portalServiceKeyFromUsage,
  portalServiceMessageKey,
  type PortalBillingService,
} from "../lib/service-labels";
import ListingTableHeaderRow from "@/components/common/listing/listing-table-header-row";
import ListingTableShell from "@/components/common/listing/listing-table-shell";
import {
  listingTableBodyCellClass,
  listingTableEmphasisClass,
  listingTableHeaderCellClass,
} from "@/components/common/listing/listing-classes";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/utils";
import { formatTableMoney } from "../lib/demo-display";
import { Button } from "@/components/ui/button";
import { getRegionLabel } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";
import { Progress } from "@/components/ui/progress-bar";

export default function BillingOverviewPage() {
  const t = useTranslations("billing.overview");
  const tCommon = useTranslations("billing.common");
  const tPortal = useTranslations("billing.portalServices");
  const portalLabel = (key: PortalBillingService) =>
    tPortal(portalServiceMessageKey(key));
  const format = useFormatter();
  const { state, hydrated, usageRecords, refresh } = useBillingStore();
  const portalUsage = useMemo(
    () => usageRecords.filter(isPortalBillingUsage),
    [usageRecords],
  );
  const [trendPeriod, setTrendPeriod] = useState<BillingPeriodKey>("30d");

  const currency = state.account.currency;
  const mtdMinor = useMemo(() => monthToDateCostMinor(portalUsage), [portalUsage]);
  const forecastMinor = useMemo(() => forecastMonthEndMinor(portalUsage), [portalUsage]);
  const outstandingMinor = useMemo(
    () => outstandingBalanceMinor(state.invoices, state.payments),
    [state.invoices, state.payments],
  );

  const trendRange = useMemo(() => resolvePeriod(trendPeriod), [trendPeriod]);
  const trendRecords = useMemo(
    () => filterUsageInRange(portalUsage, trendRange),
    [portalUsage, trendRange],
  );
  const byDay = useMemo(
    () => fillDailySeries(trendRange, aggregateByDay(trendRecords)),
    [trendRange, trendRecords],
  );
  const byService = useMemo(
    () => sortPortalServiceBreakdown(aggregateByPortalService(trendRecords)),
    [trendRecords],
  );
  const serviceTotal = useMemo(
    () => byService.reduce((s, x) => s + x.totalMinor, 0),
    [byService],
  );
  const topResources = useMemo(
    () => topCostlyResources(filterUsageInRange(portalUsage, resolvePeriod("this_month"))),
    [portalUsage],
  );
  const primaryBudget = state.budgets.find((b) => b.scope === "organization") ?? state.budgets[0];
  const budgetSpend = primaryBudget
    ? computeBudgetSpend(primaryBudget, usageRecords)
    : 0;
  const budgetPct = primaryBudget
    ? budgetUtilizationPct(budgetSpend, primaryBudget.limitAmountMinor)
    : 0;

  const recentCharges = useMemo(
    () =>
      [...portalUsage]
        .sort((a, b) => b.usageEnd.localeCompare(a.usageEnd))
        .slice(0, 5),
    [portalUsage],
  );

  const creditsMinor = state.account.creditBalanceMinor;

  if (!hydrated) {
    return <p className="p-8 text-sm text-muted-foreground">{tCommon("loading")}</p>;
  }

  return (
    <>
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
            <Link href="/billing/cost-usage" className={appHeroPrimaryActionClass}>
              {t("viewCostUsage")}
            </Link>
          </div>
        }
      />

      <div className="mb-6 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <ListingStatCard
          title={t("kpi.mtd")}
          value={Math.round(mtdMinor / 100)}
          description={formatBillingMoney(mtdMinor, currency)}
          icon={<WalletIcon />}
        />
        <ListingStatCard
          title={t("kpi.forecast")}
          value={
            forecastMinor != null ? Math.round(forecastMinor / 100) : 0
          }
          description={
            forecastMinor != null
              ? formatBillingMoney(forecastMinor, currency)
              : t("kpi.forecastEmpty")
          }
          icon={<BarChartIcon className="size-5" />}
        />
        <ListingStatCard
          title={t("kpi.credits")}
          value={creditsMinor != null ? Math.round(creditsMinor / 100) : 0}
          description={
            creditsMinor != null
              ? formatBillingMoney(creditsMinor, currency)
              : t("kpi.creditsUnavailable")
          }
          icon={<BillingCurrencyIcon currency={currency} className="size-5" />}
        />
        <ListingStatCard
          title={t("kpi.outstanding")}
          value={Math.round(outstandingMinor / 100)}
          description={formatBillingMoney(outstandingMinor, currency)}
          icon={<AlertIcon className="size-5" />}
        />
      </div>

      <div className="mb-6 grid min-w-0 gap-4 xl:grid-cols-3">
        <ComponentCard
          title={t("trendTitle")}
          className="min-w-0 xl:col-span-2"
          headerAction={<ChartAxisUnitHint currency={currency} />}
        >
          <div className="mb-3 flex flex-wrap gap-2">
            {(["7d", "30d", "this_month", "last_month"] as BillingPeriodKey[]).map((p) => (
              <Button
                key={p}
                type="button"
                size="sm"
                variant={trendPeriod === p ? "brand" : "brandOutline"}
                onClick={() => setTrendPeriod(p)}
              >
                {t(`period.${p}`)}
              </Button>
            ))}
          </div>
          <BillingSpendChart
            categories={byDay.map((d) => d.date)}
            seriesMinor={byDay.map((d) => d.totalMinor)}
            currency={currency}
          />
        </ComponentCard>
        <ComponentCard title={t("byService")} className="min-w-0">
          <ul className="space-y-3">
            {byService.map((row) => {
              const pct = serviceTotal > 0 ? Math.round((row.totalMinor / serviceTotal) * 100) : 0;
              return (
                <li key={row.service} className="min-w-0">
                  <Link
                    href={costUsageHref({ service: row.service })}
                    className="mb-1 flex items-start justify-between gap-3 text-sm hover:text-brand-emphasis"
                  >
                    <span className="min-w-0 break-words">{portalLabel(row.service)}</span>
                    <span className="shrink-0 font-medium tabular-nums">
                      {formatBillingMoney(row.totalMinor, currency)}
                    </span>
                  </Link>
                  <div className="h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                    <div
                      className="h-full bg-brand-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-muted-foreground-xs mt-0.5 text-xs">{pct}%</p>
                </li>
              );
            })}
          </ul>
        </ComponentCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ComponentCard title={t("topResources")} className="min-w-0">
          {topResources.length === 0 ? (
            <p className="text-muted-foreground-sm text-sm">{tCommon("noData")}</p>
          ) : (
            <>
              <ul className="space-y-3 md:hidden">
                {topResources.map((r) => {
                  const href = usageResourceDetailHref(r.resourceId);
                  return (
                    <li
                      key={r.resourceId}
                      className="space-y-1 rounded-md border border-gray-200 p-3 dark:border-gray-800"
                    >
                      {href ? (
                        <Link href={href} className={`${listingTableEmphasisClass} break-words hover:underline`}>
                          {r.name}
                        </Link>
                      ) : (
                        <p className={`${listingTableEmphasisClass} break-words`}>{r.name}</p>
                      )}
                      <p className="text-muted-foreground-sm break-words">
                        {portalLabel(r.service)} · {getRegionLabel(r.regionId)}
                      </p>
                      <p className="text-sm font-medium tabular-nums">
                        {formatBillingMoney(r.totalMinor, currency)}
                      </p>
                    </li>
                  );
                })}
              </ul>
              <div className="hidden md:block">
                <ListingTableShell>
                  <Table className="w-full min-w-xl table-fixed">
                    <ListingTableHeaderRow>
                      <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[32%]")}>
                        {t("col.resource")}
                      </TableCell>
                      <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[28%]")}>
                        {t("col.service")}
                      </TableCell>
                      <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[22%]")}>
                        {t("col.region")}
                      </TableCell>
                      <TableCell isHeader className={cn(listingTableHeaderCellClass, "w-[18%] text-end")}>
                        {t("col.cost")}
                      </TableCell>
                    </ListingTableHeaderRow>
                    <TableBody>
                      {topResources.map((r) => {
                        const href = usageResourceDetailHref(r.resourceId);
                        return (
                          <TableRow
                            key={r.resourceId}
                            className="transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                          >
                            <TableCell className={listingTableBodyCellClass}>
                              {href ? (
                                <Link
                                  href={href}
                                  className={`${listingTableEmphasisClass} hover:underline`}
                                >
                                  {r.name}
                                </Link>
                              ) : (
                                <span className={listingTableEmphasisClass}>{r.name}</span>
                              )}
                            </TableCell>
                            <TableCell className={listingTableBodyCellClass}>
                              {portalLabel(r.service)}
                            </TableCell>
                            <TableCell className={listingTableBodyCellClass}>
                              {getRegionLabel(r.regionId)}
                            </TableCell>
                            <TableCell
                              className={cn(
                                listingTableBodyCellClass,
                                "text-end font-medium tabular-nums whitespace-nowrap",
                              )}
                            >
                              {formatBillingMoney(r.totalMinor, currency)}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ListingTableShell>
              </div>
            </>
          )}
        </ComponentCard>

        <ComponentCard title={t("budgetStatus")}>
          {primaryBudget ? (
            <div className="space-y-3">
              <p className="text-sm font-medium">{primaryBudget.name}</p>
              <Progress value={budgetPct} className="h-2" />
              <p className="text-muted-foreground-sm text-sm">
                {formatBillingMoney(budgetSpend, currency)} /{" "}
                {formatBillingMoney(primaryBudget.limitAmountMinor, currency)} ({budgetPct}%)
              </p>
              <Link href="/billing/budgets" className="text-brand-emphasis text-sm hover:underline">
                {t("manageBudgets")}
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-muted-foreground-sm text-sm">{t("noBudget")}</p>
              <Link href="/billing/budgets">
                <Button variant="brand" size="sm">
                  {t("createBudget")}
                </Button>
              </Link>
            </div>
          )}
        </ComponentCard>
      </div>

      <ComponentCard title={t("recentCharges")} className="mt-4">
        <ListingTableShell>
          <Table className="w-full min-w-3xl">
            <ListingTableHeaderRow>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.service")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.resource")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.cost")}
              </TableCell>
              <TableCell isHeader className={listingTableHeaderCellClass}>
                {t("col.date")}
              </TableCell>
            </ListingTableHeaderRow>
            <TableBody>
              {recentCharges.map((r) => (
                <TableRow
                  key={r.id}
                  className="transition-colors hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
                >
                  <TableCell className={listingTableBodyCellClass}>
                    {portalLabel(portalServiceKeyFromUsage(r))}
                  </TableCell>
                  <TableCell className={listingTableBodyCellClass}>
                    <span className={listingTableEmphasisClass}>{r.resourceNameSnapshot}</span>
                  </TableCell>
                  <TableCell
                    className={cn(
                      listingTableBodyCellClass,
                      "font-medium tabular-nums whitespace-nowrap",
                    )}
                  >
                    {formatTableMoney(currency)}
                  </TableCell>
                  <TableCell className={cn(listingTableBodyCellClass, "whitespace-nowrap")}>
                    {format.dateTime(new Date(r.usageEnd), { dateStyle: "medium" })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListingTableShell>
        <Link
          href="/billing/cost-usage"
          className="mt-3 inline-block text-sm text-brand-emphasis hover:underline"
        >
          {t("viewAllUsage")}
        </Link>
      </ComponentCard>
    </>
  );
}