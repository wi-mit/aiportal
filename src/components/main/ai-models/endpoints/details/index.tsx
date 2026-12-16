"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import SectionCard from "@/components/common/section-card";
import KeyValueRowList from "@/components/common/key-value-row-list";
import SharedApiAccessPanel from "../../shared/shared-api-access-panel";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { CopyIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { getModelById } from "../../mock/catalog";
import { useAiDeploymentsStore } from "../../deployments/hooks/use-ai-deployments-store";
import { getRegion } from "../../deployments/mock/compute-plans";

export default function EndpointDetailsPage({ endpointId }: { endpointId: string }) {
  const t = useTranslations("aiModels.endpoints.details");
  const { getEndpoint, getDeployment } = useAiDeploymentsStore();
  const endpoint = getEndpoint(endpointId);
  const deployment = endpoint ? getDeployment(endpoint.deploymentId) : undefined;
  const model = endpoint ? getModelById(endpoint.modelId) : undefined;

  if (!endpoint || !model) {
    return (
      <SectionCard title={t("notFound")}>
        <p className="text-muted-foreground-sm">{t("notFound")}</p>
      </SectionCard>
    );
  }

  const rows = [
    { label: t("name"), value: endpoint.name },
    { label: t("deployment"), value: deployment?.name ?? endpoint.deploymentId },
    { label: t("model"), value: model.name },
    { label: t("url"), value: endpoint.url },
    { label: t("health"), value: endpoint.status },
    { label: t("protocol"), value: endpoint.protocol },
    { label: t("visibility"), value: endpoint.visibility },
    {
      label: t("region"),
      value: getRegion(endpoint.regionId)?.label ?? endpoint.regionId,
    },
    { label: t("rateLimit"), value: `${endpoint.rateLimitPerMin}/min` },
  ];

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.catalog"), href: "/ai-models" },
          { label: t("crumbs.endpoints"), href: "/ai-models/endpoints" },
          { label: endpoint.name },
        ]}
        title={endpoint.name}
        subtitle={model.name}
        action={
          <button
            type="button"
            className={cn(buttonVariants({ variant: "outline" }))}
            onClick={() => void navigator.clipboard.writeText(endpoint.url)}
          >
            <CopyIcon className="size-4" />
            {t("copyUrl")}
          </button>
        }
      />

      <SectionCard title={t("overviewTitle")} className="mb-6">
        <KeyValueRowList rows={rows} />
      </SectionCard>

      {deployment ? (
        <Link
          href={`/ai-models/playground?model=${model.id}&deployment=${deployment.id}`}
          className={cn(buttonVariants({ size: "sm" }), "mb-6 inline-flex")}
        >
          {t("openPlayground")}
        </Link>
      ) : null}

      <SharedApiAccessPanel model={model} />
    </div>
  );
}
