"use client";

import {
  appCompactBrandOutlineButtonClass,
  appCompactPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Link } from "@/i18n/navigation";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { getProvider } from "../mock/providers";
import type { AiModel } from "../mock/types";
import { canDeployModel, canTryModel, formatModalities } from "../lib/model-helpers";
import ModelCapabilityBadge from "../shared/model-capability-badge";
import ModelProviderLogo from "../shared/model-provider-logo";
import ModelStatusBadge from "../shared/model-status-badge";
import ModelThirdPartyBadge from "../shared/model-third-party-badge";

interface ModelCardProps {
  model: AiModel;
}

export default function ModelCard({ model }: ModelCardProps) {
  const t = useTranslations("aiModels.catalog.card");
  const tPricing = useTranslations("aiModels.catalog.pricing");
  const provider = getProvider(model.providerId);
  const tryEnabled = canTryModel(model);
  const deployEnabled = canDeployModel(model);

  const pricingLabel =
    model.pricing?.illustrative === false
      ? tPricing("unavailable")
      : model.pricing?.inputPerMillionTokens != null
        ? tPricing("tokenRate", {
            in: model.pricing.inputPerMillionTokens,
            out: model.pricing.outputPerMillionTokens ?? "—",
            currency: model.pricing.currency,
          })
        : model.pricing?.imagePerUnit != null
          ? tPricing("perImage", {
              amount: model.pricing.imagePerUnit,
              currency: model.pricing.currency,
            })
          : tPricing("illustrativeUnavailable");

  return (
    <article className="flex h-full flex-col rounded-md border border-gray-200 bg-white p-5 shadow-theme-xs dark:border-gray-800 dark:bg-white/3">
      <div className="flex items-start gap-3">
        <ModelProviderLogo providerId={model.providerId} size="md" />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-brand-emphasis">
              {model.name}
            </h3>
            <ModelThirdPartyBadge model={model} />
          </div>
          <p className="text-muted-foreground-sm">
            {provider?.name ?? model.providerId}
          </p>
        </div>
        <ModelStatusBadge
          status={model.availabilityStatus}
          sharedInferenceAvailable={model.sharedInferenceAvailable}
        />
      </div>

      <p className="mt-3 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">
        {model.description}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {model.capabilities.map((cap) => (
          <ModelCapabilityBadge key={cap} capability={cap} />
        ))}
      </div>

      <dl className="mt-4 space-y-1 text-muted-foreground-xs">
        <div className="flex justify-between gap-2">
          <dt>{t("inputs")}</dt>
          <dd className="text-end text-gray-700 dark:text-gray-300">
            {formatModalities(model.inputModalities)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>{t("outputs")}</dt>
          <dd className="text-end text-gray-700 dark:text-gray-300">
            {formatModalities(model.outputModalities)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt>{t("pricing")}</dt>
          <dd className="text-end text-gray-700 dark:text-gray-300">{pricingLabel}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-2 pt-5">
        <Link
          href={`/ai-models/${model.id}`}
          className={cn(appCompactBrandOutlineButtonClass, "min-w-0 flex-1")}
        >
          {t("viewDetails")}
        </Link>
        {tryEnabled ? (
          <Link
            href={`/ai-models/playground?model=${model.id}`}
            className={cn(appCompactPrimaryButtonClass, "min-w-0 flex-1")}
          >
            {t("tryModel")}
          </Link>
        ) : (
          <span
            className={cn(
              appCompactPrimaryButtonClass,
              "pointer-events-none min-w-0 flex-1 opacity-50",
            )}
            aria-disabled
          >
            {t("tryModel")}
          </span>
        )}
        {deployEnabled ? (
          <Link
            href={`/ai-models/deployments/create?model=${model.id}`}
            className={cn(
              appCompactBrandOutlineButtonClass,
              "min-w-0 flex-1 sm:flex-none",
            )}
          >
            {t("deployModel")}
          </Link>
        ) : null}
      </div>
    </article>
  );
}
