"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import SectionCard from "@/components/common/section-card";
import PlaygroundConnectPanel from "@/components/main/ai-models/shared/demo-api-key/playground-connect-panel";
import { HARNESS_CATALOG } from "@/components/main/paas-journeys/mock/harness-catalog";
import { AIPORTAL_DEMO_MODELS } from "@/components/main/paas-journeys/mock/aiportal-models";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { defaultPlaygroundSettings } from "@/components/main/ai-models/lib/playground-simulator";
import ChatPlayground from "@/components/main/ai-models/playground/chat-playground";
import PlaygroundResponseStats from "@/components/main/ai-models/playground/playground-response-stats";
import type { SimulatedUsageStats } from "@/components/main/ai-models/mock/types";
import { useHarnessDeploymentsStore } from "../../hooks/use-harness-deployments-store";
import {
  estimateHarnessTokens,
  illustrativeSearchReferences,
  simulateHarnessChatResponse,
  simulateHarnessCodingResult,
  simulateHarnessVoiceReply,
  simulateHarnessVoiceTranscript,
} from "../../lib/harness-playground-simulator";
import type { HarnessDeploymentRecord } from "../../mock/types";
import HarnessStatusBadge from "../../shared/harness-status-badge";

interface HarnessPlaygroundTabProps {
  record: HarnessDeploymentRecord;
  onNavigateApiAccess: () => void;
}

export default function HarnessPlaygroundTab({
  record,
  onNavigateApiAccess,
}: HarnessPlaygroundTabProps) {
  const t = useTranslations("aiModels.modelServing.harness.details.playground");
  const tTypes = useTranslations("aiModels.modelServing.harness.types");
  const { recordHarnessSimulatedTest } = useHarnessDeploymentsStore();
  const [demoKeyAccepted, setDemoKeyAccepted] = useState(false);
  const [stats, setStats] = useState<SimulatedUsageStats | null>(null);
  const [voiceInput, setVoiceInput] = useState("");
  const [voiceStep, setVoiceStep] = useState(0);
  const [voiceReply, setVoiceReply] = useState("");
  const [codePrompt, setCodePrompt] = useState("");
  const [codeResult, setCodeResult] = useState("");
  const [searchRefs, setSearchRefs] = useState<string[]>([]);

  useEffect(() => {
    setDemoKeyAccepted(false);
    setStats(null);
  }, [record.id]);

  const harnessMeta = HARNESS_CATALOG.find((h) => h.id === record.harnessId);
  const harnessLabel = harnessMeta ? tTypes(harnessMeta.nameKey) : record.harnessId;
  const primaryModel =
    AIPORTAL_DEMO_MODELS.find((m) => m.id === record.modelIds[0]) ??
    AIPORTAL_DEMO_MODELS[0]!;

  const settings = useMemo(
    () => defaultPlaygroundSettings(primaryModel),
    [primaryModel],
  );

  const modelNames = record.modelIds
    .map((id) => AIPORTAL_DEMO_MODELS.find((m) => m.id === id)?.name ?? id)
    .join(", ");

  const blockedMessage =
    record.status === "provisioning"
      ? t("blocked.provisioning")
      : record.status === "stopped"
        ? t("blocked.stopped")
        : record.authMode !== "api-key" && record.authMode !== "local"
          ? t("blocked.auth")
          : t("blocked.generic");

  const requiresDemoKey = record.authMode === "api-key";
  const canTest =
    record.status === "running" && (!requiresDemoKey || demoKeyAccepted);

  function onChatComplete(payload: {
    prompt: string;
    reply: string;
    stats: SimulatedUsageStats;
  }) {
    setSearchRefs(illustrativeSearchReferences(payload.prompt));
    recordHarnessSimulatedTest(record.id, {
      createdAt: new Date().toISOString(),
      promptPreview: payload.prompt.slice(0, 80),
      status: "success",
      latencyMs: payload.stats.responseTimeMs,
      harnessType: record.harnessId,
    });
  }

  async function runVoiceDemo() {
    const transcript = simulateHarnessVoiceTranscript(voiceInput);
    setVoiceStep(1);
    await delay(400);
    setVoiceStep(2);
    await delay(500);
    const reply = simulateHarnessVoiceReply(transcript);
    setVoiceReply(reply);
    setVoiceStep(3);
    const statsNext = buildStats(transcript, reply);
    setStats(statsNext);
    recordHarnessSimulatedTest(record.id, {
      createdAt: new Date().toISOString(),
      promptPreview: transcript.slice(0, 80),
      status: "success",
      latencyMs: statsNext.responseTimeMs,
      harnessType: record.harnessId,
    });
  }

  function runCodingDemo() {
    const result = simulateHarnessCodingResult(codePrompt);
    setCodeResult(result);
    const statsNext = buildStats(codePrompt, result);
    setStats(statsNext);
    recordHarnessSimulatedTest(record.id, {
      createdAt: new Date().toISOString(),
      promptPreview: codePrompt.slice(0, 80),
      status: "success",
      latencyMs: statsNext.responseTimeMs,
      harnessType: record.harnessId,
    });
  }

  return (
    <div className="space-y-4 pb-8">
      {requiresDemoKey ? (
        <PlaygroundConnectPanel
          resourceType="agentic-harness"
          deploymentId={record.id}
          deploymentName={record.name}
          endpointLabel={record.endpointUrl}
          deploymentBlocked={record.status !== "running"}
          deploymentBlockedMessage={blockedMessage}
          onViewApiAccess={onNavigateApiAccess}
          onValidated={() => setDemoKeyAccepted(true)}
          onChangeKey={() => setDemoKeyAccepted(false)}
          validated={demoKeyAccepted}
        />
      ) : record.status !== "running" ? (
        <SectionCard title={t("title")}>
          <HarnessStatusBadge status={record.status} />
          <p className="mt-2 text-sm text-muted-foreground-sm">{blockedMessage}</p>
        </SectionCard>
      ) : null}

      {!canTest ? (
        requiresDemoKey && record.status === "running" && !demoKeyAccepted ? (
          <SectionCard title={t("title")} description={t("keyRequired")}>
            <p className="text-sm text-muted-foreground-sm">{t("keyRequired")}</p>
          </SectionCard>
        ) : null
      ) : (
        <>
          <SectionCard title={t("title")} description={t("subtitle", { harness: harnessLabel })}>
            <p className="mb-3 text-sm text-muted-foreground-sm">
              {t("modelsLabel")}: {modelNames}
            </p>
            {record.harnessId === "chat-internet" ? (
              <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(14rem,0.8fr)]">
                <div className="app-surface-card flex h-[clamp(26rem,calc(100dvh-14.5rem),44rem)] min-h-[24rem] flex-col overflow-hidden">
                  <ChatPlayground
                    model={primaryModel}
                    settings={settings}
                    onSettingsChange={() => {}}
                    onStats={setStats}
                    onOpenApiUsage={onNavigateApiAccess}
                    simulateReply={(m, prompt) =>
                      simulateHarnessChatResponse(record.harnessId, prompt)
                    }
                    onTurnComplete={onChatComplete}
                    examplePrompts={[t("examples.chat")]}
                    disableMockFailure
                    liveChat
                    apiUsageActionLabel={t("viewApiAccess")}
                  />
                </div>
                <aside className="space-y-3">
                  {searchRefs.length ? (
                    <div className="rounded-md border border-gray-200 p-3 text-xs dark:border-gray-800">
                      <p className="font-semibold text-brand-emphasis">{t("searchPreview")}</p>
                      <ul className="mt-2 list-disc ps-4 text-muted-foreground-sm">
                        {searchRefs.map((ref) => (
                          <li key={ref}>{ref}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <PlaygroundResponseStats
                    stats={stats}
                    modelName={modelNames}
                    compact
                  />
                </aside>
              </div>
            ) : null}

            {record.harnessId === "voice-internet" ? (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground-sm">{t("voice.hint")}</p>
                <textarea
                  className="min-h-24 w-full rounded-md border border-gray-200 p-3 text-sm dark:border-gray-800"
                  value={voiceInput}
                  onChange={(e) => setVoiceInput(e.target.value)}
                  placeholder={t("voice.placeholder")}
                />
                <Button type="button" variant="brand" onClick={() => void runVoiceDemo()}>
                  {t("voice.run")}
                </Button>
                <ol className="list-decimal ps-5 text-sm text-muted-foreground-sm">
                  <li className={voiceStep >= 1 ? "text-brand-emphasis" : ""}>
                    {t("voice.steps.asr")}
                  </li>
                  <li className={voiceStep >= 2 ? "text-brand-emphasis" : ""}>
                    {t("voice.steps.ai")}
                  </li>
                  <li className={voiceStep >= 3 ? "text-brand-emphasis" : ""}>
                    {t("voice.steps.tts")}
                  </li>
                </ol>
                {voiceReply ? (
                  <pre className="rounded-md bg-gray-50 p-3 text-sm dark:bg-gray-900">{voiceReply}</pre>
                ) : null}
                <PlaygroundResponseStats stats={stats} modelName={modelNames} />
              </div>
            ) : null}

            {record.harnessId === "ai-coding" ? (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground-sm">
                  {t("coding.strategy")}: {record.strategy ?? "—"}
                </p>
                <textarea
                  className="min-h-24 w-full rounded-md border border-gray-200 p-3 text-sm dark:border-gray-800"
                  value={codePrompt}
                  onChange={(e) => setCodePrompt(e.target.value)}
                  placeholder={t("coding.placeholder")}
                />
                <Button type="button" variant="brand" onClick={runCodingDemo}>
                  {t("coding.run")}
                </Button>
                {codeResult ? (
                  <pre className="custom-scrollbar max-h-64 overflow-auto rounded-md border border-gray-200 bg-gray-50 p-3 text-xs dark:border-gray-800">
                    {codeResult}
                  </pre>
                ) : null}
                <PlaygroundResponseStats stats={stats} modelName={modelNames} />
              </div>
            ) : null}
          </SectionCard>
        </>
      )}
    </div>
  );
}

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function buildStats(input: string, output: string): SimulatedUsageStats {
  const inputTokens = estimateHarnessTokens(input);
  const outputTokens = estimateHarnessTokens(output);
  return {
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    responseTimeMs: 420 + inputTokens * 3,
    estimatedCostUsd: 0,
    simulated: true,
  };
}