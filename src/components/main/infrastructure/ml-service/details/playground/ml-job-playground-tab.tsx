"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import {
  buildUsageStats,
  defaultPlaygroundSettings,
  simulateChatResponse,
} from "@/components/main/ai-models/lib/playground-simulator";
import ChatPlayground from "@/components/main/ai-models/playground/chat-playground";
import PlaygroundResponseStats from "@/components/main/ai-models/playground/playground-response-stats";
import PlaygroundSettingsTabs from "@/components/main/ai-models/playground/playground-settings-tabs";
import { getProvider } from "@/components/main/ai-models/mock/providers";
import type { AiModel, PlaygroundSettingsState, SimulatedUsageStats } from "@/components/main/ai-models/mock/types";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { GearTwoIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useState } from "react";
import type { MlEvaluateWorkspaceId } from "../../lib/evaluation-task-registry";
import { buildMlJobPlaygroundModel } from "../../lib/ml-job-playground-model";
import { resolveMlPlaygroundExamplePrompts } from "../../lib/ml-playground-example-prompts";
import type { DemoEvaluationSample, MlModelArtifactRef } from "../../lib/evaluation-types";
import type { TextClassificationInferenceResult } from "../../lib/inference-types";
import type { MlJobRecord } from "../../mock/types";
import { useInferenceConnection } from "../evaluate/use-inference-connection";

type DetailsTab = "metrics" | "logs" | "overview" | "artifacts" | "playground" | "activity";

interface MlJobPlaygroundTabProps {
  job: MlJobRecord;
  artifact: MlModelArtifactRef;
  workspace: MlEvaluateWorkspaceId;
  samples: DemoEvaluationSample[];
  onNavigateTab: (tab: DetailsTab) => void;
}

function mergeJobPlaygroundSettings(model: AiModel, workspace: MlEvaluateWorkspaceId): PlaygroundSettingsState {
  const base = defaultPlaygroundSettings(model);

  if (workspace === "text-classification-live") {
    return {
      ...base,
      systemInstructions:
        "Classify the customer message with Category, Priority, a brief Rationale, and a polite Suggested Response ready to send to the customer.",
      temperature: 0.3,
      maxOutputTokens: 1024,
      streaming: true,
      responseFormat: "text",
    };
  }

  if (workspace === "text-generation") {
    return {
      ...base,
      systemInstructions: "",
      temperature: 0.7,
      maxOutputTokens: Math.min(8192, base.maxOutputTokens),
      streaming: true,
      responseFormat: "text",
    };
  }

  return {
    ...base,
    temperature: 0.4,
    maxOutputTokens: 512,
    streaming: true,
    responseFormat: "text",
  };
}

export default function MlJobPlaygroundTab({
  job,
  artifact,
  workspace,
  samples,
  onNavigateTab,
}: MlJobPlaygroundTabProps) {
  const t = useTranslations("mlService.details.playground");
  const tDeployTest = useTranslations("aiModels.deployments.details.test");
  const tPlay = useTranslations("aiModels.playground");

  const model = useMemo(() => buildMlJobPlaygroundModel(job, artifact), [artifact, job]);
  const connection = useInferenceConnection();
  const configured = Boolean(connection.status?.configured);
  const useLiveClassification = workspace === "text-classification-live" && configured;

  const [settings, setSettings] = useState<PlaygroundSettingsState | null>(() =>
    model ? mergeJobPlaygroundSettings(model, workspace) : null,
  );
  const [stats, setStats] = useState<SimulatedUsageStats | null>(null);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);

  const provider = model ? getProvider(model.providerId) : undefined;
  const jobLabel = `${job.displayName?.trim() || job.name} · ${artifact.name}`;

  const fallbackExamples = useMemo(
    () => [tDeployTest("examples.one"), tDeployTest("examples.two"), tDeployTest("examples.three")],
    [tDeployTest],
  );

  const examplePrompts = useMemo(() => {
    const resolved = resolveMlPlaygroundExamplePrompts(workspace, samples);
    return resolved.length > 0 ? resolved : fallbackExamples;
  }, [fallbackExamples, samples, workspace]);

  const simulateReply = useCallback(
    (m: AiModel, prompt: string, s: PlaygroundSettingsState) => {
      const llmSample = samples.find(
        (row) =>
          row.task === "text-generation" &&
          "prompt" in row.input &&
          row.input.prompt.trim() === prompt.trim(),
      );
      if (llmSample && "fineTunedResponse" in llmSample.input) {
        return llmSample.input.fineTunedResponse;
      }
      return simulateChatResponse(m, prompt, s);
    },
    [samples],
  );

  const fetchReply = useCallback(
    async (
      _model: AiModel,
      prompt: string,
      _settings: PlaygroundSettingsState,
    ): Promise<{ reply: string; stats: SimulatedUsageStats }> => {
      const response = await fetch(`/api/ml-service/jobs/${encodeURIComponent(job.id)}/evaluate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "text-classification",
          inputText: prompt,
          artifactId: artifact.id,
          artifactName: artifact.name,
          jobStatus: job.status,
          jobConfig: {
            codeTemplateId: job.config.codeTemplateId,
            trainingDatasetId: job.config.trainingDatasetId,
            evaluationDatasetId: job.config.evaluationDatasetId,
            validationDatasetId: job.config.validationDatasetId,
          },
        }),
      });

      const payload = (await response.json()) as {
        ok?: boolean;
        error?: string;
        result?: TextClassificationInferenceResult;
      };

      if (!response.ok || !payload.ok || !payload.result) {
        throw new Error(payload.error ?? "provider_error");
      }

      const result = payload.result;
      const lines = [`Predicted category: ${result.predictedCategory}`];
      if (result.explanation) {
        lines.push("", result.explanation);
      }
      if (result.expectedCategory) {
        const match =
          result.expectedCategory.toLowerCase() === result.predictedCategory.toLowerCase();
        lines.push(
          "",
          `Expected (labeled example): ${result.expectedCategory} — ${match ? "Match" : "Mismatch"}`,
        );
      }

      const reply = lines.join("\n");
      const inputTokens = result.usage?.inputTokens ?? Math.max(1, Math.ceil(prompt.length / 4));
      const outputTokens = result.usage?.outputTokens ?? Math.max(1, Math.ceil(reply.length / 4));

      return {
        reply,
        stats: {
          inputTokens,
          outputTokens,
          totalTokens: result.usage?.totalTokens ?? inputTokens + outputTokens,
          responseTimeMs: result.responseTimeMs,
          estimatedCostUsd: 0,
          simulated: true,
        },
      };
    },
    [artifact.id, artifact.name, job],
  );

  function resetSessionDefaults() {
    if (model) {
      setSettings(mergeJobPlaygroundSettings(model, workspace));
    }
    setStats(null);
  }

  if (!model || !settings) {
    return <p className="text-muted-foreground-sm text-sm">{t("modelMissing")}</p>;
  }

  const shellHeight =
    "h-[clamp(26rem,calc(100dvh-14.5rem),44rem)] min-h-[26rem] max-h-[44rem]";

  const statsFootnote =
    useLiveClassification ? t("statsFootnoteLive") : tDeployTest("detailSimulated");

  return (
    <div className="pb-6">
      {workspace === "text-classification-live" && !configured && connection.phase === "idle" ? (
        <p className="mb-3 text-pretty text-muted-foreground-sm text-sm">{t("notConnectedBody")}</p>
      ) : null}

      <div
        className={cn(
          "grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1.28fr)_minmax(14rem,0.72fr)] xl:items-stretch",
          shellHeight,
        )}
      >
        <div className="app-surface-card flex min-h-[22rem] min-w-0 flex-col overflow-hidden shadow-theme-xs xl:min-h-0 xl:h-full">
          <ChatPlayground
            model={model}
            settings={settings}
            onSettingsChange={setSettings}
            onStats={setStats}
            onOpenApiUsage={() => onNavigateTab("artifacts")}
            fetchReply={useLiveClassification ? fetchReply : undefined}
            simulateReply={useLiveClassification ? undefined : simulateReply}
            // Real AI answers, unless the job's own live classification service is connected.
            liveChat={!useLiveClassification}
            examplePrompts={examplePrompts}
            disableMockFailure
            apiUsageActionLabel={t("viewArtifacts")}
          />
        </div>

        <div className="app-surface-card hidden min-h-0 min-w-0 flex-col overflow-hidden p-4 xl:flex">
          <p className="mb-3 shrink-0 text-sm font-semibold text-brand-emphasis">
            {tDeployTest("configTitle")}
          </p>
          <div className="custom-scrollbar-thin scrollbar-gutter-stable min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="min-w-0 pe-1">
              <PlaygroundSettingsTabs
                model={model}
                modelId={model.id}
                providerName={provider?.name ?? model.providerId}
                settings={settings}
                onChange={setSettings}
                onModelIdChange={() => {}}
                readOnlyModel
                deploymentLabel={jobLabel}
              />
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className={cn(appOutlineButtonClass, "mt-3 w-full shrink-0")}
            onClick={resetSessionDefaults}
          >
            {tDeployTest("config.resetDefaults")}
          </Button>
        </div>

        <aside className="app-surface-card flex min-h-0 min-w-0 flex-col overflow-hidden p-4 xl:h-full">
          <p className="mb-3 shrink-0 text-sm font-semibold text-brand-emphasis">
            {tPlay("sidebar.stats")}
          </p>
          <div className="custom-scrollbar-thin scrollbar-gutter-stable min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
            <PlaygroundResponseStats stats={stats} modelName={model.name} compact />
          </div>
          <p className="mt-3 shrink-0 text-pretty text-muted-foreground-xs leading-snug">
            {statsFootnote}
          </p>
        </aside>
      </div>

      <div className="flex flex-wrap gap-2 xl:hidden">
        <Button
          type="button"
          variant="outline"
          className={cn(appOutlineButtonClass, "flex-1")}
          onClick={() => setMobileSettingsOpen(true)}
        >
          <GearTwoIcon className="size-4" />
          {tPlay("sidebar.mobileSettings")}
        </Button>
      </div>

      <Sheet open={mobileSettingsOpen} onOpenChange={setMobileSettingsOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] gap-0 overflow-y-auto p-0">
          <SheetHeader className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <SheetTitle>{tPlay("sidebar.mobileSettings")}</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 px-6 py-5">
            <PlaygroundSettingsTabs
              model={model}
              modelId={model.id}
              providerName={provider?.name ?? model.providerId}
              settings={settings}
              onChange={setSettings}
              onModelIdChange={() => {}}
              readOnlyModel
              deploymentLabel={jobLabel}
            />
            <Button
              type="button"
              variant="outline"
              className={appOutlineButtonClass}
              onClick={resetSessionDefaults}
            >
              {tDeployTest("config.resetDefaults")}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}