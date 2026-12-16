"use client";

import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { FilterIcon } from "@/icons";
import { useTranslations } from "next-intl";

interface RatesNoResultsStateProps {
  onClearFilters: () => void;
}

export default function RatesNoResultsState({ onClearFilters }: RatesNoResultsStateProps) {
  const t = useTranslations("billing.rates.noResults");

  return (
    <section className="flex flex-col items-center justify-center rounded-md border border-dashed border-gray-300 bg-white px-6 py-14 text-center dark:border-gray-700 dark:bg-white/3">
      <FilterIcon className="mb-3 size-10 text-gray-400" aria-hidden />
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white/90">{t("title")}</h2>
      <p className="mt-2 max-w-md text-muted-foreground-sm">{t("body")}</p>
      <Button
        type="button"
        variant="outline"
        className={`${appBrandOutlineButtonClass} mt-5`}
        onClick={onClearFilters}
      >
        {t("clearFilters")}
      </Button>
    </section>
  );
}