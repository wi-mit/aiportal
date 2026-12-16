"use client";

import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import { useFormContext } from "react-hook-form";
import { formatNotebookRegion } from "../lib/format";
import type { NotebookFormValues } from "../lib/schema";

export default function NotebookRegionField() {
  const t = useTranslations("aiModels.notebooks.wizard.basic");
  const { watch } = useFormContext<NotebookFormValues>();
  const regionId = watch("regionId");
  const regionLabel = regionId ? formatNotebookRegion(regionId) : "";

  return (
    <div className="space-y-1">
      <Input
        readOnly
        tabIndex={-1}
        aria-readonly
        value={regionLabel}
        placeholder={t("regionPlaceholder")}
        className="cursor-default bg-gray-50/90 dark:bg-gray-900/70"
      />
      <p className="text-muted-foreground-xs text-xs">{t("regionFromWorkspace")}</p>
    </div>
  );
}