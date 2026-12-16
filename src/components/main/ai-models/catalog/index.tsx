"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { appHeroPrimaryActionClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { PlayIcon } from "@/icons";
import { useListingPagination } from "@/components/common/listing/use-listing-pagination";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import {
  defaultCatalogFilters,
  filterCatalogModels,
} from "../lib/catalog-filters";
import { AI_MODEL_CATALOG } from "../mock/catalog";
import CatalogEmptyState from "./catalog-empty-state";
import ModelCard from "./model-card";
import ModelCatalogToolbar, {
  type CatalogViewMode,
} from "./model-catalog-toolbar";
import ModelListTable from "./model-list-table";

export default function ModelCatalogPage() {
  const t = useTranslations("aiModels.catalog");
  const [filters, setFilters] = useState(defaultCatalogFilters);
  const [viewMode, setViewMode] = useState<CatalogViewMode>("grid");

  const models = useMemo(
    () => filterCatalogModels(AI_MODEL_CATALOG, filters),
    [filters],
  );

  const { page, pageSize, setPage, onPageSizeChange, pageRows, total: totalFiltered } =
    useListingPagination(models, { resetDeps: [filters] });

  const hasActiveFilters =
    filters.search.trim() !== "" ||
    filters.providerId !== "all" ||
    filters.category !== "all" ||
    filters.availability !== "all";

  function clearFilters() {
    setFilters(defaultCatalogFilters());
  }

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.aiModels") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Link
            href="/ai-models/playground"
            className={appHeroPrimaryActionClass}
          >
            <PlayIcon className="size-4" />
            {t("openPlayground")}
          </Link>
        }
      />

      <ModelCatalogToolbar
        search={filters.search}
        onSearchChange={(search) => setFilters((f) => ({ ...f, search }))}
        providerId={filters.providerId}
        onProviderChange={(providerId) =>
          setFilters((f) => ({ ...f, providerId }))
        }
        category={filters.category}
        onCategoryChange={(category) =>
          setFilters((f) => ({ ...f, category }))
        }
        availability={filters.availability}
        onAvailabilityChange={(availability) =>
          setFilters((f) => ({ ...f, availability }))
        }
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {models.length === 0 ? (
        <CatalogEmptyState onClearFilters={clearFilters} />
      ) : viewMode === "grid" ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {models.map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <ModelListTable
            models={pageRows}
            page={page}
            pageSize={pageSize}
            totalFiltered={totalFiltered}
            onPageChange={setPage}
            onPageSizeChange={onPageSizeChange}
          />
        </div>
      )}
    </div>
  );
}
