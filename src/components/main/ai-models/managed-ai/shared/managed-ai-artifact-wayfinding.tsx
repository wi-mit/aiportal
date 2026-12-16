"use client";

import { appBrandOutlineButtonClass, appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

interface ManagedAiArtifactWayfindingProps {
  workloadId: string;
  hubTab: "profiling" | "reports" | "optimize";
}

export default function ManagedAiArtifactWayfinding({
  workloadId,
  hubTab,
}: ManagedAiArtifactWayfindingProps) {
  const t = useTranslations("aiModels.managedAi.wayfinding");

  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={`/ai-models/managed-ai/workloads/${workloadId}`}
        className={appPrimaryButtonClass}
      >
        {t("backToWorkload")}
      </Link>
      <Link
        href={`/ai-models/managed-ai?tab=${hubTab}`}
        className={appBrandOutlineButtonClass}
      >
        {t("viewOnHub")}
      </Link>
    </div>
  );
}