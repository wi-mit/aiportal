"use client";

import KeyValueRowList from "@/components/common/key-value-row-list";
import { useTranslations } from "next-intl";
import type { AiModel } from "../mock/types";

interface ModelPricingCardProps {
  model: AiModel;
}

export default function ModelPricingCard({ model }: ModelPricingCardProps) {
  const t = useTranslations("aiModels.details.pricing");
  const p = model.pricing;
  const notSpecified = t("notSpecified");

  const sharedRows = [
    {
      label: t("sharedAvailability"),
      value: model.sharedInferenceAvailable
        ? t("sharedAvailable")
        : t("sharedUnavailable"),
    },
    {
      label: t("inputTokenPrice"),
      value:
        p?.inputPerMillionTokens != null
          ? `${p.currency} ${p.inputPerMillionTokens} / 1M`
          : notSpecified,
    },
    {
      label: t("outputTokenPrice"),
      value:
        p?.outputPerMillionTokens != null
          ? `${p.currency} ${p.outputPerMillionTokens} / 1M`
          : notSpecified,
    },
    {
      label: t("embeddingPrice"),
      value:
        p?.embeddingPerMillionTokens != null
          ? `${p.currency} ${p.embeddingPerMillionTokens} / 1M`
          : notSpecified,
    },
    {
      label: t("imagePrice"),
      value:
        p?.imagePerUnit != null
          ? `${p.currency} ${p.imagePerUnit} / image`
          : notSpecified,
    },
  ];

  const dedicatedRows = [
    {
      label: t("dedicatedSupported"),
      value: model.dedicatedDeploymentSupported ? t("yes") : t("no"),
    },
    {
      label: t("regions"),
      value: model.availableRegions.length
        ? model.availableRegions.join(", ")
        : notSpecified,
    },
    {
      label: t("pricingMethod"),
      value: p?.dedicatedPricingMethod ?? notSpecified,
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-md border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h3 className="mb-4 text-base font-semibold text-brand-emphasis">
          {t("sharedInference")}
        </h3>
        {p?.illustrative ? (
          <p className="mb-4 text-xs text-brand-purple-800 dark:text-brand-purple-200">
            {t("illustrativeNotice")}
          </p>
        ) : null}
        <KeyValueRowList rows={sharedRows} />
      </div>
      <div className="rounded-md border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h3 className="mb-4 text-base font-semibold text-brand-emphasis">
          {t("dedicatedDeployment")}
        </h3>
        <KeyValueRowList rows={dedicatedRows} />
        <p className="mt-4 text-muted-foreground-sm">
          {t("deploymentNote")}
        </p>
      </div>
    </div>
  );
}
