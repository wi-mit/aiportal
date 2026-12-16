"use client";

import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { PlusIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { isPortalBillingRate, portalServiceMessageKey } from "../lib/service-labels";
import { useBillingStore } from "../hooks/use-billing-store";
import type { BillingRate, BillingRateStatus } from "../mock/types";
import RateFormDialog from "./rate-form-dialog";
import RatesEmptyState from "./rates-empty-state";
import RatesNoResultsState from "./rates-no-results-state";
import RatesStatsCards from "./rates-stats-cards";
import RateDetailSheet from "./rate-detail-sheet";
import RatesTable from "./rates-table";
import RatesToolbar from "./rates-toolbar";
import {
  applyRatesFilters,
  DEFAULT_RATES_FILTERS,
  sortRatesByPortalService,
} from "./lib/rates-filters";

export default function BillingRatesPage() {
  const t = useTranslations("billing.rates");
  const tCommon = useTranslations("billing.common");
  const tDialog = useTranslations("common");
  const { state, hydrated, refresh, upsertRate, deleteRate } = useBillingStore();

  const [filters, setFilters] = useState(DEFAULT_RATES_FILTERS);
  const debouncedQuery = useDebouncedValue(filters.query, 200);
  const filtersForQuery = useMemo(
    () => ({ ...filters, query: debouncedQuery }),
    [filters, debouncedQuery],
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BillingRate | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [detailRate, setDetailRate] = useState<BillingRate | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const tPortal = useTranslations("billing.portalServices");

  const filtered = useMemo(() => {
    const meterLabel = (key: string) => t(`meters.${key}` as "meters.gpuCompute");
    return sortRatesByPortalService(
      applyRatesFilters(
        state.rates ?? [],
        filtersForQuery,
        meterLabel,
        (key) => tPortal(portalServiceMessageKey(key)),
      ),
    );
  }, [state.rates, filtersForQuery, t, tPortal]);

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, {
    resetDeps: [
      filtersForQuery.service,
      filtersForQuery.region,
      filtersForQuery.status,
      filtersForQuery.chargeType,
      debouncedQuery,
    ],
  });

  const stats = useMemo(() => {
    const rates = (state.rates ?? []).filter(isPortalBillingRate);
    return {
      total: rates.length,
      active: rates.filter((r) => r.status === "active").length,
      scheduled: rates.filter((r) => r.status === "scheduled").length,
      deprecated: rates.filter((r) => r.status === "deprecated").length,
    };
  }, [state.rates]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (rate: BillingRate) => {
    setEditing(rate);
    setFormOpen(true);
  };

  const openDetail = (rate: BillingRate) => {
    setDetailRate(rate);
    setDetailOpen(true);
  };

  const confirmDelete = () => {
    if (deleteId) {
      deleteRate(deleteId);
      setDeleteId(null);
    }
  };

  const onRefresh = () => {
    if (refreshing) {
      return;
    }
    setRefreshing(true);
    refresh();
    window.setTimeout(() => setRefreshing(false), 400);
  };

  const onStatusFromStats = (status: BillingRateStatus | "all") => {
    setFilters((f) => ({ ...f, status }));
    setPage(1);
  };

  const onFiltersChange = (next: typeof DEFAULT_RATES_FILTERS) => {
    setFilters(next);
    setPage(1);
  };

  if (!hydrated) {
    return <p className="p-8 text-sm">{tCommon("loading")}</p>;
  }

  const rates = state.rates ?? [];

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
          <Button
            type="button"
            variant="brand"
            className={appHeroPrimaryActionClass}
            onClick={openCreate}
          >
            <PlusIcon className="size-4" />
            {t("create")}
          </Button>
        }
      />

      <RatesStatsCards
        stats={stats}
        activeStatusFilter={filters.status}
        onStatusFilter={onStatusFromStats}
      />

      <RatesToolbar
        filters={filters}
        onFiltersChange={onFiltersChange}
        onRefresh={onRefresh}
        refreshing={refreshing}
      />

      {rates.length === 0 ? (
        <RatesEmptyState onCreate={openCreate} />
      ) : filtered.length === 0 ? (
        <RatesNoResultsState onClearFilters={() => onFiltersChange(DEFAULT_RATES_FILTERS)} />
      ) : (
        <RatesTable
          displayCurrency={state.account.currency}
          rows={pageRows}
          page={page}
          pageSize={pageSize}
          totalFiltered={totalFiltered}
          onPageChange={setPage}
          onPageSizeChange={onPageSizeChange}
          onViewMore={openDetail}
          onEdit={openEdit}
          onDelete={(id) => setDeleteId(id)}
        />
      )}

      <RateDetailSheet
        rate={detailRate}
        displayCurrency={state.account.currency}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />

      <RateFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editing={editing}
        onSave={upsertRate}
      />

      <Dialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t("deleteTitle")}</DialogTitle>
            <DialogDescription>{t("deleteConfirm")}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteId(null)}>
              {tDialog("cancel")}
            </Button>
            <Button type="button" variant="brand" onClick={confirmDelete}>
              {t("delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}