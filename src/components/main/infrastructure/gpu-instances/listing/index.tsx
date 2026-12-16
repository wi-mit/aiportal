"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useGpuInstancesStore } from "../hooks/use-gpu-instances-store";
import type { InstanceLifecycleStatus } from "../mock/types";
import { getOffering } from "../lib/compatibility";
import { GPU_OFFERINGS, MOCK_REGIONS } from "../mock/catalog";
import {
  computeGpuListingStats,
  filterGpuInstances,
  hasActiveFilters,
  sortGpuInstances,
  uniqueGpuOfferingIds,
  uniqueRegionIds,
  type GpuListingSortKey,
} from "../lib/listing-filter";
import GpuInstancesStats from "./stats-cards";
import GpuInstancesToolbar from "./instances-toolbar";
import GpuInstancesTable from "./instances-table";
import GpuInstancesEmptyState from "./empty-state";
import GpuListingSkeleton from "./listing-skeleton";
import NoResultsState from "./no-results-state";
export default function GpuInstancesPage() {
  const t = useTranslations("gpuInstances.listing");
  const tStatus = useTranslations("gpuInstances.status");
  const { instances, hydrated, refreshFromStorage } = useGpuInstancesStore();
  const searchParams = useSearchParams();
  const queryFromHeader = searchParams.get("q") ?? "";

  const [search, setSearch] = useState(queryFromHeader);
  const [region, setRegion] = useState("all");
  const [status, setStatus] = useState("all");
  const [gpuModel, setGpuModel] = useState("all");
  const [refreshing, setRefreshing] = useState(false);
  const [sortKey, setSortKey] = useState<GpuListingSortKey>("created");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    setSearch(queryFromHeader);
  }, [queryFromHeader]);

  const debouncedSearch = useDebouncedValue(search, 200);

  const filters = useMemo(
    () => ({
      search: debouncedSearch,
      region,
      status,
      gpuModel,
    }),
    [debouncedSearch, gpuModel, region, status],
  );

  const stats = useMemo(() => computeGpuListingStats(instances), [instances]);

  const regionOptions = useMemo(() => {
    const ids = uniqueRegionIds(instances);
    return MOCK_REGIONS.filter((r) => ids.includes(r.id));
  }, [instances]);

  const gpuOptions = useMemo(() => {
    const ids = uniqueGpuOfferingIds(instances);
    return GPU_OFFERINGS.filter((o) => ids.includes(o.id));
  }, [instances]);

  const filtered = useMemo(() => {
    const rows = filterGpuInstances(instances, filters);
    return sortGpuInstances(rows, sortKey, sortDir);
  }, [filters, instances, sortDir, sortKey]);

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, {
    resetDeps: [debouncedSearch, region, status, gpuModel, sortKey, sortDir],
  });

  const clearFilters = () => {
    setSearch("");
    setRegion("all");
    setStatus("all");
    setGpuModel("all");
  };

  const onRefresh = () => {
    if (refreshing) {
      return;
    }
    setRefreshing(true);
    refreshFromStorage();
    window.setTimeout(() => setRefreshing(false), 400);
  };

  const onSort = (key: GpuListingSortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "created" ? "desc" : "asc");
    }
  };

  const tStats = useTranslations("gpuInstances.listing.stats");

  const onStatusFromStats = (
    next: "running" | "stopped" | "provisioned" | "all",
  ) => {
    setStatus(next);
  };

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];
    if (status !== "all") {
      chips.push({
        id: "status",
        label:
          status === "provisioned"
            ? tStats("allocated")
            : tStatus(status as InstanceLifecycleStatus),
        onRemove: () => setStatus("all"),
      });
    }
    if (gpuModel !== "all") {
      const name = getOffering(gpuModel)?.name ?? gpuModel;
      chips.push({
        id: "gpu",
        label: name,
        onRemove: () => setGpuModel("all"),
      });
    }
    if (region !== "all") {
      const label = MOCK_REGIONS.find((r) => r.id === region)?.label ?? region;
      chips.push({
        id: "region",
        label,
        onRemove: () => setRegion("all"),
      });
    }
    return chips;
  }, [gpuModel, region, status, tStats, tStatus]);

  if (!hydrated) {
    return (
      <div className="pb-2">
        <DashboardPageHero
          breadcrumbLabel={t("breadcrumbLabel")}
          crumbs={[
            { label: t("crumbs.home"), href: "/" },
            { label: t("crumbs.infrastructure"), href: "/" },
            { label: t("crumbs.elasticCompute") },
            { label: t("crumbs.gpuInstances") },
          ]}
          title={t("title")}
          subtitle={t("subtitle")}
          action={
            <Link
              href="/infrastructure/gpu-instances/create"
              className={appHeroPrimaryActionClass}
            >
              <PlusIcon className="size-4" />
              {t("create")}
            </Link>
          }
        />
        <GpuListingSkeleton />
      </div>
    );
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.infrastructure"), href: "/" },
          { label: t("crumbs.elasticCompute") },
          { label: t("crumbs.gpuInstances") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link
            href="/infrastructure/gpu-instances/create"
            className={appHeroPrimaryActionClass}
          >
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />

      <GpuInstancesStats
        stats={stats}
        activeStatusFilter={status}
        onStatusFilter={onStatusFromStats}
      />

      <GpuInstancesToolbar
        search={search}
        onSearchChange={setSearch}
        region={region}
        onRegionChange={setRegion}
        status={status}
        onStatusChange={setStatus}
        gpuModel={gpuModel}
        onGpuModelChange={setGpuModel}
        regions={regionOptions.length ? regionOptions : MOCK_REGIONS}
        gpuOfferings={gpuOptions.length ? gpuOptions : GPU_OFFERINGS}
        onRefresh={onRefresh}
        refreshing={refreshing}
        filteredCount={filtered.length}
        totalCount={instances.length}
        onClearFilters={clearFilters}
        showClear={hasActiveFilters({ ...filters, search: search.trim() })}
        activeChips={activeChips}
      />

      {instances.length === 0 ? (
        <GpuInstancesEmptyState />
      ) : filtered.length === 0 ? (
        <NoResultsState onClearFilters={clearFilters} />
      ) : (
        <GpuInstancesTable
          rows={pageRows}
          page={page}
          pageSize={pageSize}
          totalFiltered={totalFiltered}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={onSort}
          onPageChange={setPage}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  );
}