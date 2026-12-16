"use client";

import KeyValueRow from "@/components/common/key-value-row";
import { Button } from "@/components/ui/button";
import { RegenerateIcon, XIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { dataCenterRows } from "./data";

export default function SelectedDataCenterPanel() {
  const t = useTranslations("manageDataCenters.selected");
  const [detailTab, setDetailTab] = useState<"overview" | "rows" | "activity">(
    "overview",
  );
  const [dismissed, setDismissed] = useState(false);

  const selected = dataCenterRows[0];

  if (dismissed || !selected) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3 xl:sticky xl:top-4">
      <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3 dark:border-gray-800">
        <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase dark:text-gray-400">
          {t("panelEyebrow")}
        </p>
        <button
          type="button"
          className="inline-flex size-8 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          aria-label={t("closePanel")}
          onClick={() => setDismissed(true)}
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div>
          <p className="text-lg font-semibold text-gray-900 dark:text-white/90">
            {selected.name}
          </p>
          <p className="mt-1 text-muted-foreground-sm">
            {selected.location}
          </p>
        </div>

        <div
          className="flex gap-1 rounded-md border border-gray-200 p-1 dark:border-gray-700"
          role="tablist"
          aria-label={t("detailTabsLabel")}
        >
          {(
            [
              { id: "overview", label: t("detailTabs.overview") },
              { id: "rows", label: t("detailTabs.rows") },
              { id: "activity", label: t("detailTabs.activity") },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={detailTab === tab.id}
              className={cn(
                "flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                detailTab === tab.id
                  ? "bg-brand-500 text-white shadow-theme-xs dark:bg-brand-500"
                  : "text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800",
              )}
              onClick={() => setDetailTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {detailTab === "overview" ? (
          <div className="space-y-3">
            <KeyValueRow label={t("specName")} value={selected.name} />
            <KeyValueRow label={t("specLocation")} value={selected.location} />
            <KeyValueRow
              label={t("specRows")}
              value={String(selected.rows)}
            />
          </div>
        ) : (
          <p className="text-muted-foreground-sm">
            {t("tabPlaceholder")}
          </p>
        )}

        <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-4 dark:border-gray-800">
          <Button type="button" variant="outline" size="sm" className="rounded-md">
            <RegenerateIcon className="size-4" />
            {t("refresh")}
          </Button>
        </div>
      </div>
    </section>
  );
}
