"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import SectionCard from "@/components/common/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { GearTwoIcon } from "@/icons";
import { cn } from "@/utils";
import { getDeploymentScalePreset } from "@/components/main/paas-journeys/mock/deployment-scale-presets";
import PlaygroundConnectPanel from "@/components/main/ai-models/shared/demo-api-key/playground-connect-panel";
import { validateDemoApiKey } from "@/lib/demo-deployment-api-key";
import { getCachedDeploymentApiKeySecret } from "@/lib/deployment-api-key-secret-cache";
import { syncSeedModelServicePlaygroundKeys } from "@/lib/sync-model-service-playground-keys";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { defaultPlaygroundSettings } from "../../../lib/playground-simulator";
import { buildFallbackChatModel } from "../../../lib/deployment-fallback-model";
import { getModelById } from "../../../lib/model-registry";
import { getProvider } from "../../../mock/providers";
import type { AiModel, PlaygroundSettingsState, SimulatedUsageStats } from "../../../mock/types";
import ChatPlayground from "../../../playground/chat-playground";
import EmbeddingPlayground from "../../../playground/embedding-playground";
import ImagePlayground from "../../../playground/image-playground";
import PlaygroundResponseStats from "../../../playground/playground-response-stats";
import PlaygroundSettingsTabs from "../../../playground/playground-settings-tabs";
import VisionPlayground from "../../../playground/vision-playground";
import { formatDeploymentModelVersion } from "../../lib/format-deployment-model-version";
import { useAiDeploymentsStore } from "../../hooks/use-ai-deployments-store";
import { resolveInferenceApiUrl } from "../../lib/deployment-endpoints";
import { simulateDeploymentTestResponse } from "../../lib/deployment-test-simulator";
import type { ModelDeploymentRecord } from "../../mock/types";
import DeploymentStatusBadge from "../../shared/deployment-status-badge";
import type { DeploymentDetailsTab } from "../types";

interface TestModelTabProps {
  deployment: ModelDeploymentRecord;
  onNavigateTab: (tab: DeploymentDetailsTab) => void;
}

function mergeDeploymentSettings(
  model: AiModel,
  deployment: ModelDeploymentRecord,
): PlaygroundSettingsState {
  const base = defaultPlaygroundSettings(model);
  const preset = getDeploymentScalePreset(deployment.deploymentScaleIndex ?? 2);
  const cap = model.playgroundParameters?.maxTokens?.max ?? base.maxOutputTokens;
  return {
    ...base,
    temperature: deployment.temperature ?? base.temperature,
    maxOutputTokens: Math.min(preset.maxTokens, cap),
    streaming: deployment.inferenceMode !== "batch",
  };
}

export default function DeploymentTestModelTab({
  deployment,
  onNavigateTab,
}: TestModelTabProps) {
  const t = useTranslations("aiModels.deployments.details.test");
  const tPlay = useTranslations("aiModels.playground");
  // Platform catalog, then customer-registered models, then a generic chat model for old deployments.
  const model = useMemo(
    () => getModelById(deployment.modelId) ?? buildFallbackChatModel(deployment),
    [deployment],
  );
  const { getEndpointForDeployment, recordDeploymentSimulatedTest } = useAiDeploymentsStore();
  const endpoint = getEndpointForDeployment(deployment.id);
  const inferenceUrl = resolveInferenceApiUrl(deployment, endpoint);
  const provider = model ? getProvider(model.providerId) : undefined;

  const [settings, setSettings] = useState<PlaygroundSettingsState | null>(() =>
    model ? mergeDeploymentSettings(model, deployment) : null,
  );
  const [stats, setStats] = useState<SimulatedUsageStats | null>(null);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [keyValidated, setKeyValidated] = useState(false);

  const canTest = deployment.status === "running";
  const cachedPlaygroundKey = getCachedDeploymentApiKeySecret(deployment.id);
  const deploymentRef = useRef(deployment);
  deploymentRef.current = deployment;

  // Only reset/re-validate when switching deployments or when status changes — not when
  // recording a chat turn updates the deployment object in the store.
  useEffect(() => {
    setStats(null);
    setKeyValidated(false);
    let cancelled = false;
    void (async () => {
      await syncSeedModelServicePlaygroundKeys([deploymentRef.current]);
      const secret = getCachedDeploymentApiKeySecret(deployment.id);
      if (!canTest || !secret || cancelled) {
        return;
      }
      const result = await validateDemoApiKey("model-service", deployment.id, secret);
      if (!cancelled && result === "valid") {
        setKeyValidated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [canTest, deployment.id]);
  const canPlay = canTest && keyValidated;
  const isAsr = model?.modelType === "ASR";
  const isTts = model?.modelType === "TTS";

  const examplePrompts = useMemo(
    () => [t("examples.one"), t("examples.two"), t("examples.three"), t("examples.four")],
    [t],
  );

  const deploymentLabel = `${deployment.displayName ?? deployment.name} · ${formatDeploymentModelVersion(deployment.modelVersion)}`;

  const simulateReply = useCallback(
    (m: AiModel, prompt: string) => simulateDeploymentTestResponse(m, prompt),
    [],
  );

  const onTurnComplete = useCallback(
    (payload: { prompt: string; reply: string; stats: SimulatedUsageStats }) => {
      recordDeploymentSimulatedTest(deployment.id, {
        createdAt: new Date().toISOString(),
        promptPreview: payload.prompt.slice(0, 80),
        status: "success",
        latencyMs: payload.stats.responseTimeMs,
        inputTokens: payload.stats.inputTokens,
        outputTokens: payload.stats.outputTokens,
        inferenceMode: deployment.inferenceMode ?? "streaming",
      });
    },
    [deployment.id, deployment.inferenceMode, recordDeploymentSimulatedTest],
  );

  function resetSessionDefaults() {
    if (model) {
      setSettings(mergeDeploymentSettings(model, deployment));
    }
    setStats(null);
  }

  if (!model || !settings) {
    return (
      <SectionCard title={t("title")}>
        <p className="text-sm text-gray-600">{t("modelMissing")}</p>
      </SectionCard>
    );
  }

  // While provisioning, the live chat still works (it uses the configured AI provider),
  // so chat models keep the playground and show the status notice above it.
  const showProvisioningChat = !canTest && deployment.status === "provisioning" && model.playgroundInterface === "chat";

  if (!canTest && !showProvisioningChat) {
    return (
      <SectionCard title={t("title")} description={t("subtitle")}>
        <div className="space-y-3 rounded-md border border-dashed border-gray-300 p-6 text-sm dark:border-gray-700">
          <DeploymentStatusBadge status={deployment.status} />
          <p>
            {deployment.status === "provisioning"
              ? t("blocked.provisioning")
              : deployment.status === "stopped"
                ? t("blocked.stopped")
                : deployment.status === "failed"
                  ? t("blocked.failed")
                  : t("blocked.generic")}
          </p>
          {deployment.status === "failed" ? (
            <Button type="button" variant="outline" onClick={() => onNavigateTab("activity")}>
              {t("blocked.viewActivity")}
            </Button>
          ) : null}
        </div>
      </SectionCard>
    );
  }

  if (isAsr || isTts) {
    return (
      <SectionCard title={t("title")} description={t("subtitle")}>
        <Badge {...appWizardMetaBadgeProps} className="mb-3">
          {t("simulationBadge")}
        </Badge>
        <p className="text-sm text-gray-700 dark:text-gray-200">
          {isAsr ? t("capability.asr") : t("capability.tts")}
        </p>
      </SectionCard>
    );
  }

  const shellHeight =
    "h-[clamp(26rem,calc(100dvh-14.5rem),44rem)] min-h-[26rem] max-h-[44rem]";

  const blockedPlayMessage =
    deployment.status === "provisioning"
      ? t("blocked.provisioning")
      : deployment.status === "stopped"
        ? t("blocked.stopped")
        : t("blocked.generic");

  return (
    <div className="space-y-4 pb-6">
      {canTest || showProvisioningChat ? (
        <PlaygroundConnectPanel
          resourceType="model-service"
          deploymentId={deployment.id}
          deploymentName={deployment.displayName ?? deployment.name}
          endpointLabel={inferenceUrl || "—"}
          deploymentBlocked={!canTest}
          deploymentBlockedMessage={blockedPlayMessage}
          validated={keyValidated}
          initialDraftKey={keyValidated ? undefined : cachedPlaygroundKey}
          onValidated={() => setKeyValidated(true)}
          onChangeKey={() => setKeyValidated(false)}
          onViewApiAccess={() => onNavigateTab("api-access")}
        />
      ) : null}

      {!canTest ? (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-dashed border-gray-300 p-3 text-sm dark:border-gray-700">
          <DeploymentStatusBadge status={deployment.status} />
          <p>{t("blocked.provisioning")}</p>
        </div>
      ) : null}

      {canTest && !keyValidated ? (
        <SectionCard title={t("title")} description={t("keyRequired")}>
          <p className="text-sm text-muted-foreground-sm">{t("keyRequired")}</p>
        </SectionCard>
      ) : null}

      {canPlay ? (
      <>
      <div
        className={cn(
          "grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1.28fr)_minmax(14rem,0.72fr)] xl:items-stretch",
          shellHeight,
        )}
      >
        <div className="app-surface-card flex min-h-[22rem] min-w-0 flex-col overflow-hidden shadow-theme-xs xl:min-h-0 xl:h-full">
          <DeploymentPlaygroundInterface
            model={model}
            settings={settings}
            onSettingsChange={setSettings}
            onStats={setStats}
            onOpenApiAccess={() => onNavigateTab("api-access")}
            simulateReply={simulateReply}
            onTurnComplete={onTurnComplete}
            examplePrompts={examplePrompts}
            apiUsageActionLabel={t("viewApiAccess")}
          />
        </div>

        <div className="app-surface-card hidden min-h-0 min-w-0 flex-col overflow-hidden p-4 xl:flex">
          <p className="mb-3 shrink-0 text-sm font-semibold text-brand-emphasis">
            {t("configTitle")}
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
                deploymentLabel={deploymentLabel}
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
            {t("config.resetDefaults")}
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
            {t("detailSimulated")}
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
              deploymentLabel={deploymentLabel}
            />
            <Button
              type="button"
              variant="outline"
              className={appOutlineButtonClass}
              onClick={resetSessionDefaults}
            >
              {t("config.resetDefaults")}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
      </>
      ) : null}
    </div>
  );
}

function DeploymentPlaygroundInterface({
  model,
  settings,
  onSettingsChange,
  onStats,
  onOpenApiAccess,
  simulateReply,
  onTurnComplete,
  examplePrompts,
  apiUsageActionLabel,
}: {
  model: AiModel;
  settings: PlaygroundSettingsState;
  onSettingsChange: (s: PlaygroundSettingsState) => void;
  onStats: (s: SimulatedUsageStats | null) => void;
  onOpenApiAccess: () => void;
  simulateReply: (m: AiModel, prompt: string) => string;
  onTurnComplete: (payload: {
    prompt: string;
    reply: string;
    stats: SimulatedUsageStats;
  }) => void;
  examplePrompts: string[];
  apiUsageActionLabel: string;
}) {
  const boundSimulate = useCallback(
    (m: AiModel, prompt: string, s: PlaygroundSettingsState) => simulateReply(m, prompt),
    [simulateReply],
  );

  switch (model.playgroundInterface) {
    case "image":
      return <ImagePlayground model={model} settings={settings} onStats={onStats} />;
    case "embedding":
      return <EmbeddingPlayground model={model} onStats={onStats} />;
    case "vision":
      return <VisionPlayground model={model} settings={settings} onStats={onStats} />;
    case "chat":
    default:
      return (
        <ChatPlayground
          model={model}
          settings={settings}
          onSettingsChange={onSettingsChange}
          onStats={onStats}
          onOpenApiUsage={onOpenApiAccess}
          simulateReply={boundSimulate}
          onTurnComplete={onTurnComplete}
          examplePrompts={examplePrompts}
          disableMockFailure
          liveChat
          apiUsageActionLabel={apiUsageActionLabel}
        />
      );
  }
}