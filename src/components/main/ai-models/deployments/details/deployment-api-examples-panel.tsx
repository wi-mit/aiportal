"use client";

import SectionCard from "@/components/common/section-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  buildApiCodeExample,
  EXAMPLE_CHAT_RESPONSE,
  type ApiCodeLanguage,
} from "../../lib/api-examples";
import ApiCodeExample from "../../shared/api-code-example";
import { getModelById } from "../../mock/catalog";
import { resolveInferenceApiUrl } from "../lib/deployment-endpoints";
import type { ModelDeploymentRecord, ModelEndpointRecord } from "../mock/types";

const LANGS: ApiCodeLanguage[] = ["curl", "javascript", "python"];

interface DeploymentApiExamplesPanelProps {
  deployment: ModelDeploymentRecord;
  endpoint?: ModelEndpointRecord;
}

export default function DeploymentApiExamplesPanel({
  deployment,
  endpoint,
}: DeploymentApiExamplesPanelProps) {
  const t = useTranslations("aiModels.deployments.details.apiAccess");
  const model = getModelById(deployment.modelId);
  const [lang, setLang] = useState<ApiCodeLanguage>("curl");
  const inferenceUrl = resolveInferenceApiUrl(deployment, endpoint);

  const code = useMemo(() => {
    if (!model) {
      return "";
    }
    const sample = buildApiCodeExample(model, lang);
    if (!inferenceUrl) {
      return sample;
    }
    return sample.replace(
      "https://api.example.com/v1/chat/completions",
      inferenceUrl,
    );
  }, [inferenceUrl, lang, model]);

  if (!model) {
    return null;
  }

  return (
    <>
      <SectionCard title={t("examplesTitle")}>
        <Tabs value={lang} onValueChange={(v) => setLang(v as ApiCodeLanguage)}>
          <TabsList variant="line" className="mb-4 w-full max-w-md">
            {LANGS.map((value) => (
              <TabsTrigger key={value} value={value}>
                {t(`lang.${value}`)}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={lang}>
            <ApiCodeExample code={code} language={lang} />
          </TabsContent>
        </Tabs>
        <p className="mt-2 text-muted-foreground-xs">{t("placeholderKeyNote")}</p>
      </SectionCard>

      <SectionCard title={t("sampleResponseTitle")}>
        <pre className="custom-scrollbar max-h-64 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3 text-xs dark:border-gray-800 dark:bg-white/5">
          {EXAMPLE_CHAT_RESPONSE}
        </pre>
        <p className="mt-2 text-muted-foreground-xs">{t("sampleResponseNote")}</p>
      </SectionCard>
    </>
  );
}