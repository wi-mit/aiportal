"use client";

import { appBrandOutlineButtonClass } from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const HUB_LINKS = [
  { tab: "workloads", key: "workloads" },
  { tab: "profiling", key: "profiling" },
  { tab: "deployments", key: "deployments" },
  { tab: "reports", key: "reports" },
] as const;

export default function ManagedAiHubWayfinding() {
  const t = useTranslations("aiModels.managedAi.wayfinding");

  return (
    <nav aria-label={t("hubLinksAria")} className="flex flex-wrap gap-2">
      {HUB_LINKS.map(({ tab, key }) => (
        <Link
          key={tab}
          href={`/ai-models/managed-ai?tab=${tab}`}
          className={appBrandOutlineButtonClass}
        >
          {t(`hubLinks.${key}`)}
        </Link>
      ))}
    </nav>
  );
}