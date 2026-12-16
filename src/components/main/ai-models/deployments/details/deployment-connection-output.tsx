"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import SectionCard from "@/components/common/section-card";
import CopyInline from "@/components/main/infrastructure/gpu-instances/details/shared/copy-inline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CopyIcon, EyeIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState, type ReactNode } from "react";
import { buildApiCodeExample } from "../../lib/api-examples";
import { getModelById } from "../../mock/catalog";
import { useAiDeploymentsStore } from "../hooks/use-ai-deployments-store";
import {
  resolveInferenceApiUrl,
  resolveMetricsUrl,
} from "../lib/deployment-endpoints";
import { getCachedDeploymentApiKeySecret } from "@/lib/deployment-api-key-secret-cache";
import type { ModelDeploymentRecord, ModelEndpointRecord } from "../mock/types";

const outputRowButtonClass = cn(appCompactOutlineButtonClass, "size-11 shrink-0 p-0");
const MASK_DOTS = "••••••••••••••••";
const COPY_TOKEN_PLACEHOLDER = "YOUR_API_KEY";

function OutputField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 sm:col-span-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

interface DeploymentConnectionOutputProps {
  deployment: ModelDeploymentRecord;
  endpoint?: ModelEndpointRecord;
}

export default function DeploymentConnectionOutput({
  deployment,
  endpoint,
}: DeploymentConnectionOutputProps) {
  const t = useTranslations("aiModels.deployments.details");
  const tAccess = useTranslations("aiModels.deployments.details.apiAccess");
  const model = getModelById(deployment.modelId);
  const { apiKeys } = useAiDeploymentsStore();
  const inferenceUrl = resolveInferenceApiUrl(deployment, endpoint);
  const metricsUrl = resolveMetricsUrl(deployment, endpoint);

  const linkedKeys = useMemo(() => {
    const ids = deployment.associatedApiKeyIds ?? [];
    return apiKeys.filter((k) => ids.includes(k.id));
  }, [apiKeys, deployment.associatedApiKeyIds]);

  const curl = useMemo(() => {
    if (!model) {
      return "";
    }
    const sample = buildApiCodeExample(model, "curl");
    if (!inferenceUrl) {
      return sample;
    }
    return sample.replace("https://api.example.com/v1/chat/completions", inferenceUrl);
  }, [inferenceUrl, model]);

  const cachedSecret = getCachedDeploymentApiKeySecret(deployment.id);
  const maskedFromStore =
    linkedKeys.find((k) => k.status === "active")?.maskedKey ??
    linkedKeys[0]?.maskedKey;
  const tokenDisplay = cachedSecret ?? maskedFromStore ?? COPY_TOKEN_PLACEHOLDER;
  const copyTokenValue = cachedSecret ?? COPY_TOKEN_PLACEHOLDER;

  const [showCurl, setShowCurl] = useState(false);
  const [showToken, setShowToken] = useState(false);

  async function copy(text: string) {
    if (!text.trim()) {
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* ignore */
    }
  }

  return (
    <SectionCard title={t("outputTitle")}>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <OutputField label={t("metricsEndpoint")}>
          {metricsUrl ? (
            <CopyInline value={metricsUrl} label={t("metricsEndpoint")} />
          ) : (
            "—"
          )}
        </OutputField>

        <OutputField label={t("sampleCurl")}>
          <div className="flex items-stretch gap-2">
            <Input
              readOnly
              value={showCurl ? curl : MASK_DOTS}
              className="min-w-0 flex-1 font-mono text-xs"
            />
            <Button
              type="button"
              variant="outline"
              className={outputRowButtonClass}
              onClick={() => setShowCurl((v) => !v)}
              aria-label={showCurl ? t("hideCurl") : t("showCurl")}
            >
              <EyeIcon className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className={outputRowButtonClass}
              onClick={() => void copy(curl)}
              disabled={!curl}
              aria-label={t("copyCurl")}
            >
              <CopyIcon className="size-4" />
            </Button>
          </div>
        </OutputField>

        <OutputField label={t("token")}>
          <div className="flex items-stretch gap-2">
            <Input
              readOnly
              value={showToken ? tokenDisplay : MASK_DOTS}
              className="min-w-0 flex-1 font-mono text-xs"
            />
            <Button
              type="button"
              variant="outline"
              className={outputRowButtonClass}
              onClick={() => setShowToken((v) => !v)}
              aria-label={showToken ? t("hideToken") : t("showToken")}
            >
              <EyeIcon className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              className={outputRowButtonClass}
              onClick={() => void copy(copyTokenValue)}
              aria-label={t("copyToken")}
            >
              <CopyIcon className="size-4" />
            </Button>
          </div>
          <p className="mt-1 text-muted-foreground-xs">{tAccess("tokenRevealNote")}</p>
        </OutputField>
      </div>
    </SectionCard>
  );
}