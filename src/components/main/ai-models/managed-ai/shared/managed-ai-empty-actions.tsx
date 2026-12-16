"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export function ManagedAiEmptyScanAction() {
  const t = useTranslations("aiModels.managedAi.emptyCta");

  return (
    <Link href="/ai-models/managed-ai/scan" className={appPrimaryButtonClass}>
      {t("scan")}
    </Link>
  );
}

export function ManagedAiEmptyWorkloadsAction() {
  const t = useTranslations("aiModels.managedAi.emptyCta");

  return (
    <Link href="/ai-models/managed-ai?tab=workloads" className={appPrimaryButtonClass}>
      {t("viewWorkloads")}
    </Link>
  );
}