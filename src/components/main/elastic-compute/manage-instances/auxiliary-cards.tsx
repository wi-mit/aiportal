"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import SectionCard from "@/components/common/section-card";
import { Button } from "@/components/ui/button";
import { LockIcon, SearchIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";

export default function ManageAuxiliaryCards() {
  const t = useTranslations("manageElasticInstances.auxiliary");

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <SectionCard title={t("telemetryTitle")} className="[&>div:last-child]:p-4">
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-2 animate-pulse rounded-full bg-gray-200 dark:bg-gray-800"
              style={{ width: `${90 - index * 12}%` }}
            />
          ))}
          <p className="pt-2 text-muted-foreground-xs">
            {t("telemetryHint")}
          </p>
        </div>
      </SectionCard>

      <SectionCard title={t("emptyTitle")} className="[&>div:last-child]:p-4">
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <SearchIcon className="size-8 text-gray-300 dark:text-gray-600" />
          <p className="text-muted-foreground-sm">
            {t("emptyBody")}
          </p>
          <Button type="button" variant="link" size="sm" className="h-auto p-0">
            {t("clearFilters")}
          </Button>
        </div>
      </SectionCard>

      <SectionCard title={t("permissionTitle")} className="[&>div:last-child]:p-4">
        <div className="flex flex-col gap-3 py-2">
          <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
            <LockIcon className="mt-0.5 size-4 shrink-0 text-gray-400" />
            <p>{t("permissionBody")}</p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled
            className={cn(appOutlineButtonClass, "w-full")}
          >
            {t("deleteDisabled")}
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
