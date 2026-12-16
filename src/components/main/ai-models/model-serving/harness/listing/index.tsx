"use client";

import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import ListingToolbarRefresh from "@/components/common/listing/listing-toolbar-refresh";
import ListingToolbarRoot from "@/components/common/listing/listing-toolbar-root";
import ListingToolbarSearch from "@/components/common/listing/listing-toolbar-search";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import AiMetricCard from "@/components/main/ai-models/shared/ai-metric-card";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Link } from "@/i18n/navigation";
import { PlusIcon } from "@/icons";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useHarnessDeploymentsStore } from "../hooks/use-harness-deployments-store";
import HarnessTable from "./harness-table";

export default function ModelServingHarnessListingPage() {
  const t = useTranslations("aiModels.modelServing.harness.listing");
  const tPage = useTranslations("aiModels.comingSoon.modelServing");
  const tHub = useTranslations("aiModels.modelServing.hub");
  const tSidebar = useTranslations("sidebar.items");
  const { deployments, hydrated, refreshFromStorage } = useHarnessDeploymentsStore();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 200);

  const stats = useMemo(
    () => ({
      total: deployments.length,
      running: deployments.filter((d) => d.status === "running").length,
      provisioning: deployments.filter((d) => d.status === "provisioning").length,
      failed: deployments.filter((d) => d.status === "failed").length,
    }),
    [deployments],
  );

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return deployments;
    return deployments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.compartmentLabel.toLowerCase().includes(q) ||
        d.harnessId.includes(q),
    );
  }, [debouncedSearch, deployments]);

  const {
    page,
    pageSize,
    setPage,
    onPageSizeChange,
    pageRows,
    total: totalFiltered,
  } = useListingPagination(filtered, { resetDeps: [debouncedSearch] });

  if (!hydrated) {
    return <AiPageLoading />;
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: tSidebar("aiModels") },
          { label: tPage("pageTitle") },
        ]}
        title={tPage("pageTitle")}
        subtitle={tHub("subtitle")}
        action={
          <Link href="/ai-models/agentic-harness/create" className={appHeroPrimaryActionClass}>
            <PlusIcon className="size-4" />
            {t("create")}
          </Link>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AiMetricCard label={t("stats.total")} value={String(stats.total)} />
        <AiMetricCard label={t("stats.running")} value={String(stats.running)} />
        <AiMetricCard label={t("stats.provisioning")} value={String(stats.provisioning)} />
        <AiMetricCard label={t("stats.failed")} value={String(stats.failed)} />
      </div>

      <ListingToolbarRoot>
        <ListingToolbarSearch
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
          clearSearchLabel={t("clearSearch")}
        />
        <ListingToolbarRefresh
          refreshLabel={t("refresh")}
          onClick={refreshFromStorage}
          outlineButtonClassName={appOutlineButtonClass}
        />
      </ListingToolbarRoot>

      <HarnessTable
        rows={pageRows}
        page={page}
        pageSize={pageSize}
        totalFiltered={totalFiltered}
        onPageChange={setPage}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}