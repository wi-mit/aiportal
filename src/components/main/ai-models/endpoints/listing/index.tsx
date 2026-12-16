"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useAiDeploymentsStore } from "../../deployments/hooks/use-ai-deployments-store";
import AiListEmptyState from "../../shared/ai-list-empty-state";
import AiPageLoading from "../../shared/ai-page-loading";
import EndpointsTable from "./endpoints-table";
import EndpointsToolbar from "./endpoints-toolbar";

export default function EndpointsListingPage() {
  const t = useTranslations("aiModels.endpoints.listing");
  const { endpoints, hydrated, refreshFromStorage } = useAiDeploymentsStore();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 200);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return endpoints.filter((ep) => {
      if (!q) {
        return true;
      }
      return ep.name.toLowerCase().includes(q) || ep.id.toLowerCase().includes(q);
    });
  }, [endpoints, debouncedSearch]);

  const sorted = useMemo(
    () =>
      [...filtered].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      ),
    [filtered],
  );

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total: totalFiltered } =
    useListingPagination(sorted, { resetDeps: [debouncedSearch] });

  if (!hydrated) {
    return <AiPageLoading />;
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.catalog"), href: "/ai-models" },
          { label: t("crumbs.endpoints") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link href="/ai-models/deployments/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("newEndpoint")}
          </Link>
        }
      />

      <EndpointsToolbar
        search={search}
        onSearchChange={setSearch}
        onRefresh={refreshFromStorage}
      />
      <p className="mb-4 text-muted-foreground-xs">
        {t("resultCount", { shown: pageRows.length, total: totalFiltered })}
      </p>

      {endpoints.length === 0 ? (
        <AiListEmptyState
          message={t("empty")}
          action={
            <Link href="/ai-models/deployments/create" className={appHeroPrimaryActionClass}>
              <PlusIcon className="size-4" />
              {t("newEndpoint")}
            </Link>
          }
        />
      ) : (
        <EndpointsTable
          rows={pageRows}
          page={page}
          pageSize={pageSize}
          totalFiltered={totalFiltered}
          onPageChange={setPage}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </div>
  );
}