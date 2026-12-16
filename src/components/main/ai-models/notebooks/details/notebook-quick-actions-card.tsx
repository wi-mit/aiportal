"use client";

import { Button } from "@/components/ui/button";
import { appBrandOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { NotebookRecord } from "../mock/types";

interface NotebookQuickActionsCardProps {
  notebook: NotebookRecord;
  onStop: () => void;
  onStart: () => void;
  onRestart: () => void;
}

export default function NotebookQuickActionsCard({
  notebook,
  onStop,
  onStart,
  onRestart,
}: NotebookQuickActionsCardProps) {
  const t = useTranslations("aiModels.notebooks.details");
  const awaitingApproval = Boolean(notebook.pendingApproval);

  return (
    <section className="rounded-md border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
        <h2 className="text-sm font-semibold text-brand-emphasis">{t("actionsCardTitle")}</h2>
      </div>
      <div className="flex flex-col gap-2 px-4 py-4">
        {notebook.status === "running" ? (
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              className={cn(appBrandOutlineButtonClass, "w-full min-w-0")}
              onClick={onStop}
              disabled={awaitingApproval}
            >
              {t("stop")}
            </Button>
            <Button
              type="button"
              className={cn(appBrandOutlineButtonClass, "w-full min-w-0")}
              onClick={onRestart}
            >
              {t("restart")}
            </Button>
          </div>
        ) : null}
        {notebook.status === "stopped" ? (
          <Button type="button" className={appPrimaryButtonClass} onClick={onStart}>
            {t("startNotebook")}
          </Button>
        ) : null}
        {notebook.status === "provisioning" ? (
          <Link
            href={`/ai-models/notebooks/${notebook.id}/provisioning`}
            className={appBrandOutlineButtonClass}
          >
            {t("viewProvisioning")}
          </Link>
        ) : null}
        {notebook.status === "failed" ? (
          <p className="text-muted-foreground-sm text-sm">{t("failedHint")}</p>
        ) : null}
      </div>
    </section>
  );
}