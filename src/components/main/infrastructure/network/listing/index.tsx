"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { listComputeCompartments } from "@/components/main/compute/lib/compartments";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useNetworkStore } from "../hooks/use-network-store";
import NetworkToolbar from "./network-toolbar";
import VcnsTable from "./vcns-table";

function hasActiveFilters(input: { search: string; compartmentId: string }) {
  return input.search.trim() !== "" || input.compartmentId !== "all";
}

export default function NetworkListing() {
  const t = useTranslations("network.listing");
  const tCommon = useTranslations("common");
  const { vcns, hydrated, refreshFromStorage } = useNetworkStore();
  const [search, setSearch] = useState("");
  const [compartmentId, setCompartmentId] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 200);
  const compartments = useMemo(() => listComputeCompartments(), []);

  const filtered = useMemo(() => {
    let rows = [...vcns];
    const q = debouncedSearch.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.displayName.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q),
      );
    }
    if (compartmentId !== "all") {
      rows = rows.filter((r) => r.compartmentId === compartmentId);
    }
    return rows.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [compartmentId, debouncedSearch, vcns]);

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, { resetDeps: [debouncedSearch, compartmentId] });

  const showClear = hasActiveFilters({ search, compartmentId });
  const isEmptyCatalog = vcns.length === 0;

  const clearFilters = () => {
    setSearch("");
    setCompartmentId("all");
  };

  const onRefresh = () => {
    setRefreshing(true);
    refreshFromStorage();
    window.setTimeout(() => setRefreshing(false), 400);
  };

  if (!hydrated) {
    return <AiPageLoading />;
  }

  const toolbar = (
    <NetworkToolbar
      search={search}
      onSearchChange={setSearch}
      compartmentId={compartmentId}
      onCompartmentChange={setCompartmentId}
      compartments={compartments}
      onRefresh={onRefresh}
      refreshing={refreshing}
      showClear={showClear}
      onClearFilters={clearFilters}
    />
  );

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("title")}
        crumbs={[
          { label: tCommon("home"), href: "/" },
          { label: t("title") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link href="/infrastructure/network/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" aria-hidden />
            {t("create")}
          </Link>
        }
      />

      {toolbar}

      {isEmptyCatalog ? (
        <AiListEmptyState
          message={t("emptyTitle")}
          action={
            <Link href="/infrastructure/network/create" className={appHeroPrimaryActionClass}>
              <PlusIcon className="size-4" aria-hidden />
              {t("create")}
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <AiListEmptyState
          message={t("noResults")}
          action={
            <button type="button" className={appHeroPrimaryActionClass} onClick={clearFilters}>
              {t("clearFilters")}
            </button>
          }
        />
      ) : (
        <VcnsTable
          rows={pageRows}
          pagination={{
            total: totalFiltered,
            page,
            pageSize,
            onPageChange: setPage,
            onPageSizeChange,
          }}
        />
      )}

      <p className="text-muted-foreground-xs">{t("serviceNote")}</p>
    </div>
  );
}