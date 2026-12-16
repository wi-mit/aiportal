"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils";
import { SearchIcon } from "@/icons";
import { useTranslations } from "next-intl";

interface CatalogEmptyStateProps {
  onClearFilters: () => void;
}

export default function CatalogEmptyState({
  onClearFilters,
}: CatalogEmptyStateProps) {
  const t = useTranslations("aiModels.catalog.empty");

  return (
    <div className="flex flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-white/3">
      <SearchIcon className="size-10 text-gray-400" aria-hidden />
      <h3 className="mt-4 text-lg font-semibold text-gray-800 dark:text-white/90">
        {t("title")}
      </h3>
      <p className="mt-2 max-w-md text-muted-foreground-sm">
        {t("description")}
      </p>
      <Button
        type="button"
        className={cn(appOutlineButtonClass, "mt-6")}
        variant="outline"
        onClick={onClearFilters}
      >
        {t("clearFilters")}
      </Button>
    </div>
  );
}
