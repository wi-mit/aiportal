"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
import { Link, useRouter } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { listComputeCompartments } from "../lib/compartments";
import {
  computeComputeListingStats,
  filterComputeInstances,
  hasActiveComputeFilters,
  sortComputeInstances,
} from "../lib/listing-filter";
import { useComputeStore } from "../hooks/use-compute-store";
import type { ComputeInstanceRecord } from "../mock/types";
import ComputeStatsCards from "./stats-cards";
import ComputeInstancesTable from "./instances-table";
import ComputeInstancesToolbar from "./compute-instances-toolbar";

export default function ComputeInstancesListing() {
  const t = useTranslations("compute.listing");
  const tCommon = useTranslations("common");
  const tCfg = useTranslations("compute.configurations");
  const router = useRouter();
  const { instances, hydrated, createConfigurationFromInstance, refreshFromStorage } =
    useComputeStore();

  const handleCreateConfiguration = (row: ComputeInstanceRecord) => {
    const defaultName = `${row.form.instanceName}-config`;
    const name = window.prompt(tCfg("namePrompt"), defaultName);
    if (!name?.trim()) {
      return;
    }
    const created = createConfigurationFromInstance(row.id, name.trim());
    if (created) {
      router.push(`/compute/configurations/${created.id}`);
    }
  };

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [shapeType, setShapeType] = useState("all");
  const [gpuModel, setGpuModel] = useState("all");
  const [compartmentId, setCompartmentId] = useState("all");
  const [capacityType, setCapacityType] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  const debouncedSearch = useDebouncedValue(search, 200);
  const compartments = useMemo(() => listComputeCompartments(), []);

  const filters = useMemo(
    () => ({
      search: debouncedSearch,
      status,
      shapeType,
      gpuModel,
      compartmentId,
      capacityType,
    }),
    [debouncedSearch, status, shapeType, gpuModel, compartmentId, capacityType],
  );

  const stats = useMemo(() => computeComputeListingStats(instances), [instances]);
  const filtered = useMemo(
    () => sortComputeInstances(filterComputeInstances(instances, filters), "created", "desc"),
    [filters, instances],
  );

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, {
    resetDeps: [debouncedSearch, status, shapeType, gpuModel, compartmentId, capacityType],
  });

  const showClear = hasActiveComputeFilters({
    search,
    status,
    shapeType,
    gpuModel,
    compartmentId,
    capacityType,
  });

  const isEmptyCatalog = instances.length === 0;

  const clearFilters = () => {
    setSearch("");
    setStatus("all");
    setShapeType("all");
    setGpuModel("all");
    setCompartmentId("all");
    setCapacityType("all");
  };

  const onRefresh = () => {
    setRefreshing(true);
    refreshFromStorage();
    window.setTimeout(() => setRefreshing(false), 400);
  };

  if (!hydrated) {
    return null;
  }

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
          <Link href="/compute/instances/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />

      <ComputeStatsCards
        total={stats.total}
        running={stats.running}
        stopped={stats.stopped}
        allocatedGpus={stats.allocatedGpus}
      />

      <ComputeInstancesToolbar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        shapeType={shapeType}
        onShapeTypeChange={setShapeType}
        gpuModel={gpuModel}
        onGpuModelChange={setGpuModel}
        compartmentId={compartmentId}
        onCompartmentChange={setCompartmentId}
        capacityType={capacityType}
        onCapacityTypeChange={setCapacityType}
        compartments={compartments}
        onRefresh={onRefresh}
        refreshing={refreshing}
        showClear={showClear}
        onClearFilters={clearFilters}
      />

      {isEmptyCatalog ? (
        <AiListEmptyState
          message={t("empty.title")}
          action={
            <Link href="/compute/instances/create" className={appHeroPrimaryActionClass}>
              <PlusIcon className="size-4" />
              {t("create")}
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <AiListEmptyState
          message={t("noResults")}
          action={
            <button type="button" className={appHeroPrimaryActionClass} onClick={clearFilters}>
              {t("toolbar.clearFilters")}
            </button>
          }
        />
      ) : (
        <ComputeInstancesTable
          rows={pageRows}
          pagination={{
            total: totalFiltered,
            page,
            pageSize,
            onPageChange: setPage,
            onPageSizeChange,
          }}
          onCreateConfiguration={handleCreateConfiguration}
        />
      )}
    </div>
  );
}