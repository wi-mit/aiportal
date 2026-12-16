"use client";

import { Button } from "@/components/ui/button";
import { FilterIcon } from "@/icons";
import { gpuOutlineActionClass } from "../shared/gpu-button-classes";
import { useTranslations } from "next-intl";

interface NoResultsStateProps {
  onClearFilters: () => void;
}

export default function NoResultsState({ onClearFilters }: NoResultsStateProps) {
  const t = useTranslations("gpuInstances.listing.noResults");

  return (
    <section className="flex flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-white px-6 py-14 text-center dark:border-gray-700 dark:bg-white/3">
      <FilterIcon className="mb-3 size-10 text-gray-400" aria-hidden />
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white/90">{t("title")}</h2>
      <p className="mt-2 max-w-md text-muted-foreground-sm">{t("body")}</p>
      <Button
        type="button"
        variant="outline"
        className={`${gpuOutlineActionClass} mt-5`}
        onClick={onClearFilters}
      >
        {t("clearFilters")}
      </Button>
    </section>
  );
}