"use client";

import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import AiListEmptyState from "@/components/main/ai-models/shared/ai-list-empty-state";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useMlJobsStore } from "../hooks/use-ml-jobs-store";
import {
  countMlJobsByStatus,
  filterMlJobs,
  sortMlJobs,
  type MlJobListFilters,
  type MlJobSortKey,
} from "../lib/listing";
import MlJobsTable from "./ml-jobs-table";
import MlServiceStats from "./ml-service-stats";
import MlServiceToolbar from "./ml-service-toolbar";

const defaultFilters = (): MlJobListFilters => ({
  search: "",
  status: "all",
  jobType: "all",
  framework: "all",
  compartmentId: "all",
});

export default function MlServiceListingPage() {
  const t = useTranslations("mlService.listing");
  const tSidebar = useTranslations("sidebar.items");
  const { jobs, hydrated, refreshFromStorage } = useMlJobsStore();
  const [filters, setFilters] = useState<MlJobListFilters>(defaultFilters);
  const [sortKey, setSortKey] = useState<MlJobSortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const debouncedSearch = useDebouncedValue(filters.search, 200);

  const effectiveFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [debouncedSearch, filters],
  );

  const filtered = useMemo(
    () => filterMlJobs(jobs, effectiveFilters),
    [effectiveFilters, jobs],
  );

  const sorted = useMemo(
    () => sortMlJobs(filtered, sortKey, sortDir),
    [filtered, sortDir, sortKey],
  );

  const stats = useMemo(() => countMlJobsByStatus(jobs), [jobs]);

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(sorted, {
    resetDeps: [debouncedSearch, sortKey, sortDir, filters.status, filters.jobType],
  });

  const onSort = (key: MlJobSortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "createdAt" ? "desc" : "asc");
    }
  };

  if (!hydrated) {
    return <AiPageLoading />;
  }

  const createAction = (
    <Link href="/infrastructure/ml-service/create" className={appHeroPrimaryActionClass}>
      <PlusIcon className="size-4" />
      {t("create")}
    </Link>
  );

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: tSidebar("aiModels") },
          { label: t("crumbs.mlService") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={createAction}
      />

      <MlServiceStats {...stats} />

      <MlServiceToolbar
        filters={filters}
        onFiltersChange={setFilters}
        onRefresh={refreshFromStorage}
      />

      {jobs.length === 0 ? (
        <AiListEmptyState message={t("empty")} action={createAction} />
      ) : (
        <MlJobsTable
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