"use client";

import DashboardPageHero from "@/components/common/dashboard-page-hero";
import KeyValueRowList from "@/components/common/key-value-row-list";
import SectionCard from "@/components/common/section-card";
import {
  appCompactOutlineButtonClass,
  appHeroBrandSecondaryActionClass,
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@/i18n/navigation";
import { ArrowLeftIcon, PlayIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { customerModelToAiModel } from "../lib/customer-model-adapters";
import { getModelById, isCustomerOwnedModelId } from "../lib/model-registry";
import { useAiDeploymentsStore } from "../deployments/hooks/use-ai-deployments-store";
import { getProvider } from "../mock/providers";
import { canDeployModel, canTryModel, formatModalities } from "../lib/model-helpers";
import ModelCapabilityBadge from "../shared/model-capability-badge";
import ModelProviderLogo from "../shared/model-provider-logo";
import ModelStatusBadge from "../shared/model-status-badge";
import ModelThirdPartyBadge from "../shared/model-third-party-badge";
import SharedApiAccessPanel from "../shared/shared-api-access-panel";
import ModelPricingCard from "./model-pricing-card";
import ModelSpecifications from "./model-specifications";

interface ModelDetailsPageProps {
  modelId: string;
}

export default function ModelDetailsPage({ modelId }: ModelDetailsPageProps) {
  const t = useTranslations("aiModels.details");
  const { getCustomerModel } = useAiDeploymentsStore();
  const customerRecord = getCustomerModel(modelId);
  const model =
    getModelById(modelId) ??
    (customerRecord ? customerModelToAiModel(customerRecord) : undefined);
  if (!model) {
    return (
      <SectionCard title={t("notFoundTitle")} description={t("notFoundBody")}>
        <Link href="/ai-models" className={appOutlineButtonClass}>
            <ArrowLeftIcon className="size-4 rtl:rotate-180" />
            {t("backToCatalog")}
        </Link>
      </SectionCard>
    );
  }

  const provider = getProvider(model.providerId);
  const tryEnabled = canTryModel(model);
  const deployEnabled = canDeployModel(model);

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.catalog"), href: "/ai-models" },
          { label: model.name },
        ]}
        title={model.name}
        subtitle={`${provider?.name ?? model.providerId} · ${model.version ?? t("versionUnknown")}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ModelStatusBadge
              status={model.availabilityStatus}
              sharedInferenceAvailable={model.sharedInferenceAvailable}
            />
            <ModelThirdPartyBadge model={model} />
            {tryEnabled ? (
              <Link
                href={`/ai-models/playground?model=${model.id}`}
                className={cn(appPrimaryButtonClass, "h-10 px-4")}
              >
                <PlayIcon className="size-4" />
                {t("tryModel")}
              </Link>
            ) : null}
            {deployEnabled ? (
              <Link
                href={`/ai-models/deployments/create?model=${model.id}`}
                className={cn(appHeroBrandSecondaryActionClass, "h-10 px-4")}
              >
                {t("deployModel")}
              </Link>
            ) : null}
            {customerRecord && isCustomerOwnedModelId(modelId) ? (
              <Link
                href={`/ai-models/my-models/${model.id}/edit`}
                className={cn(appOutlineButtonClass, "h-10 px-4")}
              >
                {t("editModel")}
              </Link>
            ) : null}
          </div>
        }
      />

      <Link
        href="/ai-models"
        className={cn(appCompactOutlineButtonClass, "mb-4 h-8 gap-1.5")}
      >
        <ArrowLeftIcon className="size-4 rtl:rotate-180" aria-hidden />
        {t("backToCatalog")}
      </Link>

      <Tabs defaultValue="overview" className="mt-2">
        <TabsList className="no-scrollbar mb-4 h-auto w-full justify-start overflow-x-auto">
          <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
          <TabsTrigger value="specifications">{t("tabs.specifications")}</TabsTrigger>
          <TabsTrigger value="pricing">{t("tabs.pricing")}</TabsTrigger>
          <TabsTrigger value="documentation">{t("tabs.documentation")}</TabsTrigger>
          <TabsTrigger value="api">{t("tabs.api")}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <SectionCard title={t("overview.about")} description={model.mockDataDisclaimer}>
                <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {model.longDescription ?? model.description}
                </p>
              </SectionCard>
              {model.useCases?.length ? (
                <SectionCard title={t("overview.useCases")}>
                  <ul className="list-disc space-y-1 ps-4 text-sm text-gray-600 dark:text-gray-300">
                    {model.useCases.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </SectionCard>
              ) : null}
            </div>
            <SectionCard title={t("overview.summary")}>
              <ModelProviderLogo providerId={model.providerId} size="lg" />
              <div className="my-4 flex flex-wrap gap-1.5">
                {model.capabilities.map((cap) => (
                  <ModelCapabilityBadge key={cap} capability={cap} />
                ))}
              </div>
              <KeyValueRowList
                rows={[
                  { label: t("overview.provider"), value: provider?.name ?? model.providerId },
                  { label: t("overview.version"), value: model.version ?? t("versionUnknown") },
                  { label: t("overview.type"), value: model.modelType ?? t("notSpecified") },
                  {
                    label: t("overview.inputs"),
                    value: formatModalities(model.inputModalities),
                  },
                  {
                    label: t("overview.outputs"),
                    value: formatModalities(model.outputModalities),
                  },
                ]}
              />
            </SectionCard>
          </div>
        </TabsContent>

        <TabsContent value="specifications">
          <ModelSpecifications model={model} />
        </TabsContent>

        <TabsContent value="pricing">
          <ModelPricingCard model={model} />
        </TabsContent>

        <TabsContent value="documentation">
          <SectionCard title={t("documentation.title")}>
            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300">
              <p>{model.documentation?.overview ?? model.description}</p>
              {model.documentation?.examplePrompts?.length ? (
                <div>
                  <h4 className="font-medium text-gray-800 dark:text-white/90">
                    {t("documentation.examplePrompts")}
                  </h4>
                  <ul className="mt-2 list-disc ps-5">
                    {model.documentation.examplePrompts.map((prompt) => (
                      <li key={prompt}>{prompt}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {model.documentation?.parameters?.length ? (
                <div>
                  <h4 className="font-medium text-gray-800 dark:text-white/90">
                    {t("documentation.parameters")}
                  </h4>
                  <dl className="mt-2 space-y-2">
                    {model.documentation.parameters.map((param) => (
                      <div key={param.name}>
                        <dt className="font-mono text-xs text-brand-500">{param.name}</dt>
                        <dd>{param.description}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
              {model.documentation?.providerDocUrl ? (
                <a
                  href={model.documentation.providerDocUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand-500 hover:underline dark:text-brand-200"
                >
                  {t("documentation.providerLink")}
                </a>
              ) : null}
              <p>{model.documentation?.integrationNotes}</p>
            </div>
          </SectionCard>
        </TabsContent>

        <TabsContent value="api">
          <SharedApiAccessPanel model={model} />
        </TabsContent>
      </Tabs>

    </div>
  );
}
