"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ManagedAiEndpoint, ManagedAiWorkload } from "../lib/types";
import { pickContinueAction } from "../lib/journey-state";

interface ManagedAiContinueCardProps {
  workloads: ManagedAiWorkload[];
  hasRepositories: boolean;
  endpoints: ManagedAiEndpoint[];
}

export default function ManagedAiContinueCard({
  workloads,
  hasRepositories,
  endpoints,
}: ManagedAiContinueCardProps) {
  const t = useTranslations("aiModels.managedAi.hub.continue");
  const action = pickContinueAction(workloads, hasRepositories, endpoints);

  if (!action) {
    return null;
  }

  const workload =
    action.workloadId != null
      ? workloads.find((w) => w.id === action.workloadId)
      : undefined;

  const actionLabel = t(`action.${action.kind}`);
  const description =
    action.kind === "scan"
      ? t("bodyScan")
      : workload
        ? t("bodyWorkload", { name: workload.name })
        : t("bodyScan");

  return (
    <section className="app-surface-card flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-gray-800 dark:text-white/90">{t("title")}</h2>
        <p className="mt-1 text-muted-foreground-sm">{description}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {workload ? (
          <Link
            href={`/ai-models/managed-ai/workloads/${workload.id}`}
            className={appBrandOutlineButtonClass}
          >
            {t("openWorkload")}
          </Link>
        ) : null}
        <Link href={action.href} className={appPrimaryButtonClass}>
          {actionLabel}
        </Link>
      </div>
    </section>
  );
}