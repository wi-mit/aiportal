"use client";

import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import ModelCapabilityBadge from "../shared/model-capability-badge";
import ModelProviderLogo from "../shared/model-provider-logo";
import type { AiModel } from "../mock/types";
import { useTranslations } from "next-intl";
import PlaygroundModelSelector from "./playground-model-selector";

interface PlaygroundModelPanelProps {
  model: AiModel;
  modelId: string;
  providerName: string;
  onModelIdChange: (id: string) => void;
}

export default function PlaygroundModelPanel({
  model,
  modelId,
  providerName,
  onModelIdChange,
}: PlaygroundModelPanelProps) {
  const t = useTranslations("aiModels.playground");
  const tIface = useTranslations("aiModels.playground.selector.interfaces");
  const interfaceLabel = tIface(model.playgroundInterface);

  return (
    <SectionCard title={t("sidebar.modelInfo")} compact className="overflow-hidden">
      <div className="space-y-4">
        <PlaygroundModelSelector
          modelId={modelId}
          onModelIdChange={onModelIdChange}
          compact
        />

        <div className="flex gap-3 rounded-md border border-gray-200 bg-gray-50/80 p-3 dark:border-gray-800 dark:bg-gray-900/40">
          <ModelProviderLogo providerId={model.providerId} size="md" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-base font-semibold text-brand-emphasis">
                {model.name}
              </p>
              <Badge variant="light" color="primary" size="sm" className="rounded-full">
                {interfaceLabel}
              </Badge>
            </div>
            <p className="text-muted-foreground-xs">{providerName}</p>
            <div className="flex flex-wrap gap-1.5">
              {model.capabilities.map((cap) => (
                <ModelCapabilityBadge key={cap} capability={cap} />
              ))}
            </div>
            <p className="line-clamp-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
              {model.description}
            </p>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}