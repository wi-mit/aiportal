"use client";

import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { getModelById } from "../../mock/catalog";
import { getRegion } from "../mock/compute-plans";
import { useAiDeploymentsStore } from "../hooks/use-ai-deployments-store";
import AiListEmptyState from "../../shared/ai-list-empty-state";
import AiMetricCard from "../../shared/ai-metric-card";
import AiPageLoading from "../../shared/ai-page-loading";
import DeploymentsTable from "./deployments-table";
import DeploymentsToolbar from "./deployments-toolbar";
import type { DeploymentStatus } from "../mock/types";

export default function DeploymentsListingPanel() {
  const t = useTranslations("aiModels.deployments.listing");
  const tStatus = useTranslations("aiModels.deployments.status");
  const { deployments, hydrated, refreshFromStorage } = useAiDeploymentsStore();
  const [search, setSearch] = useState("");
  const [modelFilter, setModelFilter] = useState("all");
  const [regionFilter, setRegionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const stats = useMemo(() => {
    return {
      total: deployments.length,
      running: deployments.filter((d) => d.status === "running").length,
      provisioning: deployments.filter((d) => d.status === "provisioning").length,
      failed: deployments.filter((d) => d.status === "failed").length,
    };
  }, [deployments]);

  const debouncedSearch = useDebouncedValue(search, 200);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return deployments.filter((d) => {
      if (q && !d.name.toLowerCase().includes(q) && !d.id.toLowerCase().includes(q)) {
        return false;
      }
      if (modelFilter !== "all" && d.modelId !== modelFilter) return false;
      if (regionFilter !== "all" && d.regionId !== regionFilter) return false;
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      return true;
    });
  }, [deployments, debouncedSearch, modelFilter, regionFilter, statusFilter]);

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total: totalFiltered } =
    useListingPagination(filtered, {
      resetDeps: [debouncedSearch, modelFilter, regionFilter, statusFilter],
    });

  const hasActiveFilters =
    search.trim() !== "" ||
    modelFilter !== "all" ||
    regionFilter !== "all" ||
    statusFilter !== "all";

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];
    if (search.trim()) {
      chips.push({
        id: "search",
        label: search.trim(),
        onRemove: () => setSearch(""),
      });
    }
    if (modelFilter !== "all") {
      const model = getModelById(modelFilter);
      chips.push({
        id: "model",
        label: model?.name ?? modelFilter,
        onRemove: () => setModelFilter("all"),
      });
    }
    if (regionFilter !== "all") {
      const region = getRegion(regionFilter);
      chips.push({
        id: "region",
        label: region?.label ?? regionFilter,
        onRemove: () => setRegionFilter("all"),
      });
    }
    if (statusFilter !== "all") {
      chips.push({
        id: "status",
        label: tStatus(statusFilter as DeploymentStatus),
        onRemove: () => setStatusFilter("all"),
      });
    }
    return chips;
  }, [modelFilter, regionFilter, search, statusFilter, tStatus]);

  const clearFilters = useCallback(() => {
    setSearch("");
    setModelFilter("all");
    setRegionFilter("all");
    setStatusFilter("all");
  }, []);

  if (!hydrated) {
    return <AiPageLoading />;
  }

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {(
          [
            ["total", stats.total],
            ["running", stats.running],
            ["provisioning", stats.provisioning],
            ["failed", stats.failed],
          ] as const
        ).map(([key, value]) => (
          <AiMetricCard key={key} label={t(`stats.${key}`)} value={String(value)} />
        ))}
      </div>

      <DeploymentsToolbar
        search={search}
        onSearchChange={setSearch}
        modelFilter={modelFilter}
        onModelFilterChange={setModelFilter}
        regionFilter={regionFilter}
        onRegionFilterChange={setRegionFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        onRefresh={refreshFromStorage}
        filteredCount={filtered.length}
        totalCount={deployments.length}
        onClearFilters={clearFilters}
        showClear={hasActiveFilters}
        activeChips={activeChips}
      />

      {deployments.length === 0 ? (
        <AiListEmptyState message={t("empty")} />
      ) : filtered.length === 0 ? (
        <AiListEmptyState message={t("empty")} />
      ) : (
        <DeploymentsTable
          rows={pageRows}
          page={page}
          pageSize={pageSize}
          totalFiltered={totalFiltered}
          onPageChange={setPage}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </>
  );
}