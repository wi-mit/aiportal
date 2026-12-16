"use client";

import { Badge } from "@/components/ui/badge";
import ModelCapabilityBadge from "../shared/model-capability-badge";
import { getProvider } from "../mock/providers";
import type { AiModel } from "../mock/types";
import { useTranslations } from "next-intl";

interface PlaygroundModelCompactInfoProps {
  model: AiModel;
  providerName: string;
}

export default function PlaygroundModelCompactInfo({
  model,
  providerName,
}: PlaygroundModelCompactInfoProps) {
  const t = useTranslations("aiModels.playground.modelInfo");
  const tAvail = useTranslations("aiModels.availability");

  const access = model.sharedInferenceAvailable
    ? t("accessShared")
    : model.dedicatedDeploymentSupported
      ? t("accessDedicated")
      : t("accessRestricted");

  const context = model.specifications?.contextWindow;

  return (
    <div className="min-w-0 rounded-md border border-gray-200 bg-gray-50/50 p-3 text-sm dark:border-gray-800 dark:bg-gray-900/30">
      <dl className="min-w-0 space-y-2">
        <div className="flex min-w-0 justify-between gap-2">
          <dt className="shrink-0 text-muted-foreground-xs">{t("modelId")}</dt>
          <dd className="min-w-0 break-all text-end font-mono text-xs text-gray-800 dark:text-gray-200">
            {model.id}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground-xs">{t("publisher")}</dt>
          <dd className="text-end font-medium text-gray-900 dark:text-white/90">
            {providerName || getProvider(model.providerId)?.name}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground-xs">{t("type")}</dt>
          <dd className="text-end text-gray-800 dark:text-gray-200">{model.modelType}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground-xs">{t("capabilities")}</dt>
          <dd className="mt-1 flex flex-wrap gap-1">
            {model.capabilities.map((cap) => (
              <ModelCapabilityBadge key={cap} capability={cap} />
            ))}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground-xs">{t("access")}</dt>
          <dd className="text-end">
            <Badge variant="light" color="primary" size="sm">
              {access}
            </Badge>
          </dd>
        </div>
        {context ? (
          <div className="flex justify-between gap-2">
            <dt className="text-muted-foreground-xs">{t("context")}</dt>
            <dd className="text-end text-gray-800 dark:text-gray-200">{context}</dd>
          </div>
        ) : null}
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground-xs">{t("status")}</dt>
          <dd className="text-end text-gray-800 dark:text-gray-200">
            {tAvail(model.availabilityStatus === "ready" ? "readyToUse" : "restricted")}
          </dd>
        </div>
      </dl>
    </div>
  );
}