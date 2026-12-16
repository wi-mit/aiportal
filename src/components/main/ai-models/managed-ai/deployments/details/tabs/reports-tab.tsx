"use client";

import {
  appBrandOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import SectionCard from "@/components/common/section-card";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import type { ManagedAiEndpoint } from "../../../lib/types";

interface ReportsTabProps {
  endpoint: ManagedAiEndpoint;
}

export default function ManagedAiEndpointReportsTab({ endpoint }: ReportsTabProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.reports");

  return (
    <SectionCard title={t("title")} description={t("subtitle")} className="pb-8">
      <p className="text-muted-foreground-sm">{t("body")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={`/ai-models/managed-ai/reports/${endpoint.workloadId}`}
          className={appPrimaryButtonClass}
        >
          {t("openWorkloadReports")}
        </Link>
        {endpoint.status === "running" ? (
          <Link
            href={`/ai-models/managed-ai/deployments/${endpoint.id}?tab=playground`}
            className={appBrandOutlineButtonClass}
          >
            {t("testEndpoint")}
          </Link>
        ) : null}
      </div>
    </SectionCard>
  );
}