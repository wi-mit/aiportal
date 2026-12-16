"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import AiListEmptyState from "../../shared/ai-list-empty-state";
import AiPageLoading from "../../shared/ai-page-loading";
import {
  computeNotebookStats,
  filterNotebooks,
  sortNotebooks,
  type NotebookListingSortKey,
} from "../lib/listing";
import { NOTEBOOK_ENVIRONMENTS } from "../mock/catalog";
import { MOCK_REGIONS } from "@/components/main/infrastructure/gpu-instances/mock/catalog";
import { getRegionLabel } from "@/components/main/infrastructure/gpu-instances/lib/compatibility";
import { useNotebooksStore } from "../hooks/use-notebooks-store";
import type { NotebookStatus } from "../mock/types";
import NotebooksStatsCards from "./stats-cards";
import NotebooksTable from "./notebooks-table";
import NotebooksToolbar from "./notebooks-toolbar";

export default function NotebooksPage() {
  const t = useTranslations("aiModels.notebooks.listing");
  const tStatus = useTranslations("aiModels.notebooks.status");
  const { notebooks, hydrated } = useNotebooksStore();
  const searchParams = useSearchParams();
  const projectFilter = searchParams.get("project");
  const [search, setSearch] = useState("");
  const [environment, setEnvironment] = useState("all");
  const [status, setStatus] = useState<NotebookStatus | "all">("all");
  const [region, setRegion] = useState("all");
  const [computeType, setComputeType] = useState<"all" | "cpu" | "gpu">("all");
  const [sortKey, setSortKey] = useState<NotebookListingSortKey>("created");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const debouncedSearch = useDebouncedValue(search, 200);

  const stats = useMemo(() => computeNotebookStats(notebooks), [notebooks]);

  const filtered = useMemo(() => {
    let list = filterNotebooks(notebooks, {
      search: debouncedSearch,
      status,
      environment,
      region,
      computeType,
    });
    if (projectFilter) {
      list = list.filter((n) => (n.projectId ?? n.form?.projectId) === projectFilter);
    }
    return sortNotebooks(list, sortKey, sortDir);
  }, [
    computeType,
    debouncedSearch,
    environment,
    notebooks,
    projectFilter,
    region,
    sortDir,
    sortKey,
    status,
  ]);

  const activeTotal = notebooks.filter((n) => n.status !== "deleting").length;

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, {
    resetDeps: [debouncedSearch, environment, status, region, computeType, sortKey, sortDir, projectFilter],
  });

  const hasActiveFilters =
    search.trim() !== "" ||
    environment !== "all" ||
    status !== "all" ||
    region !== "all" ||
    computeType !== "all" ||
    Boolean(projectFilter);

  const clearFilters = useCallback(() => {
    setSearch("");
    setEnvironment("all");
    setStatus("all");
    setRegion("all");
    setComputeType("all");
  }, []);

  const onSort = useCallback((key: NotebookListingSortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "created" ? "desc" : "asc");
    }
  }, [sortKey]);

  const activeChips = useMemo(() => {
    const chips: { id: string; label: string; onRemove: () => void }[] = [];
    if (status !== "all") {
      chips.push({
        id: "status",
        label: tStatus(status),
        onRemove: () => setStatus("all"),
      });
    }
    if (environment !== "all") {
      const env = NOTEBOOK_ENVIRONMENTS.find((e) => e.id === environment);
      chips.push({
        id: "environment",
        label: env?.name ?? environment,
        onRemove: () => setEnvironment("all"),
      });
    }
    if (region !== "all") {
      chips.push({
        id: "region",
        label: getRegionLabel(region),
        onRemove: () => setRegion("all"),
      });
    }
    if (computeType !== "all") {
      chips.push({
        id: "compute",
        label: computeType === "cpu" ? t("cpu") : t("gpu"),
        onRemove: () => setComputeType("all"),
      });
    }
    return chips;
  }, [computeType, environment, region, status, t, tStatus]);

  if (!hydrated) {
    return <AiPageLoading />;
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.aiModels"), href: "/ai-models" },
          { label: t("crumbs.notebooks") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link href="/ai-models/notebooks/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />

      <NotebooksStatsCards stats={stats} />

      <NotebooksToolbar
        search={search}
        onSearchChange={setSearch}
        environment={environment}
        onEnvironmentChange={setEnvironment}
        status={status}
        onStatusChange={setStatus}
        region={region}
        onRegionChange={setRegion}
        computeType={computeType}
        onComputeTypeChange={setComputeType}
        onClearFilters={clearFilters}
        showClear={hasActiveFilters}
        environments={NOTEBOOK_ENVIRONMENTS}
        regions={MOCK_REGIONS.filter((r) => r.enabled).map((r) => ({
          id: r.id,
          label: getRegionLabel(r.id),
        }))}
        activeChips={activeChips}
      />

      {activeTotal === 0 ? (
        <AiListEmptyState
          message={t("empty")}
          action={
            <Link href="/ai-models/notebooks/create" className={appHeroPrimaryActionClass}>
              <PlusIcon className="size-4" />
              {t("create")}
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <AiListEmptyState
          message={t("noMatches")}
          action={
            <button type="button" className={appHeroPrimaryActionClass} onClick={clearFilters}>
              {t("clearFilters")}
            </button>
          }
        />
      ) : (
        <NotebooksTable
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