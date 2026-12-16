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
import type { ModelDeploymentRecord, ModelEndpointRecord } from "../mock/types";

const outputRowButtonClass = cn(appCompactOutlineButtonClass, "size-11 shrink-0 p-0");

interface DeploymentOutputCardProps {
  deployment: ModelDeploymentRecord;
  endpoint?: ModelEndpointRecord;
}

function OutputField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 sm:col-span-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

export default function DeploymentOutputCard({
  deployment,
  endpoint,
}: DeploymentOutputCardProps) {
  const t = useTranslations("aiModels.deployments.details");
  const model = getModelById(deployment.modelId);
  const baseUrl = endpoint?.url ?? deployment.endpoint?.url ?? "";
  const metricsUrl = baseUrl ? `${baseUrl.replace(/\/$/, "")}/metrics` : "";
  const curl = useMemo(() => {
    if (!model) {
      return "";
    }
    const sample = buildApiCodeExample(model, "curl");
    if (baseUrl) {
      return sample.replace(
        "https://api.example.com/v1/chat/completions",
        `${baseUrl}/v1/chat/completions`,
      );
    }
    return sample;
  }, [baseUrl, model]);

  const [showCurl, setShowCurl] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const demoToken = "GITEX_sk••••••••••••••••";

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
  }

  return (
    <SectionCard title={t("outputTitle")}>
      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <OutputField label={t("metricsEndpoint")}>
          {metricsUrl ? <CopyInline value={metricsUrl} label={t("metricsEndpoint")} /> : "—"}
        </OutputField>

        <OutputField label={t("sampleCurl")}>
          <div className="flex items-stretch gap-2">
            <Input
              readOnly
              value={showCurl ? curl : "••••••••••••••••"}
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
              onClick={() => copy(curl)}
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
              value={showToken ? demoToken : "••••••••••••••••"}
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
              onClick={() => copy(demoToken)}
              aria-label={t("copyToken")}
            >
              <CopyIcon className="size-4" />
            </Button>
          </div>
        </OutputField>
      </div>
    </SectionCard>
  );
}