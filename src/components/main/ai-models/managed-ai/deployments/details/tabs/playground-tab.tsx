"use client";

import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import SectionCard from "@/components/common/section-card";
import PlaygroundConnectPanel from "@/components/main/ai-models/shared/demo-api-key/playground-connect-panel";
import { defaultPlaygroundSettings } from "@/components/main/ai-models/lib/playground-simulator";
import ChatPlayground from "@/components/main/ai-models/playground/chat-playground";
import PlaygroundResponseStats from "@/components/main/ai-models/playground/playground-response-stats";
import PlaygroundSettingsTabs from "@/components/main/ai-models/playground/playground-settings-tabs";
import type { SimulatedUsageStats } from "@/components/main/ai-models/mock/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import { GearTwoIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useCallback, useMemo, useRef, useState } from "react";
import { managedAiMockPlaygroundAdapter } from "../../../lib/playground-adapter";
import {
  primaryActionLabelKey,
  resolvePlaygroundInputMode,
  resolvePlaygroundTextFields,
} from "../../../lib/playground-contract";
import { buildWorkloadPlaygroundModel } from "../../../lib/playground-model";
import { randomHex } from "../../../lib/deterministic";
import type { ManagedAiEndpoint, ManagedAiWorkload } from "../../../lib/types";
import { EndpointStatusBadge } from "../../../shared/status-badges";
import { useManagedAiStore } from "../../../hooks/use-managed-ai-store";
import TextTaskPlayground from "../text-task-playground";
import type { ManagedAiEndpointDetailsTab } from "../types";

interface PlaygroundTabProps {
  endpoint: ManagedAiEndpoint;
  workload: ManagedAiWorkload;
  onNavigateTab: (tab: ManagedAiEndpointDetailsTab) => void;
}

export default function ManagedAiEndpointPlaygroundTab({
  endpoint,
  workload,
  onNavigateTab,
}: PlaygroundTabProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.playground");
  const tPlay = useTranslations("aiModels.playground");
  const { recordPlaygroundInteraction } = useManagedAiStore();

  const model = useMemo(() => buildWorkloadPlaygroundModel(workload), [workload]);
  const inputMode = resolvePlaygroundInputMode(workload.templateKey);
  const textFields = useMemo(
    () => resolvePlaygroundTextFields(workload.templateKey),
    [workload.templateKey],
  );

  const [settings, setSettings] = useState(() => defaultPlaygroundSettings(model));
  const [stats, setStats] = useState<SimulatedUsageStats | null>(null);
  const [keyValidated, setKeyValidated] = useState(false);
  const sessionIdRef = useRef(`pg-${randomHex(12)}`);
  const [sessionNonce, setSessionNonce] = useState(0);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);
  const [lastTrace, setLastTrace] = useState<
    { requestId: string; toolTrace: { step: number; name: string; status: string; durationMs: number; summary: string }[] } | null
  >(null);

  const canTest = endpoint.status === "running";
  const deploymentLabel = `${workload.name} · ${endpoint.scenarioName}`;

  const persistTurn = useCallback(
    (payload: { prompt: string; answer: string; stats: SimulatedUsageStats; requestId: string }) => {
      recordPlaygroundInteraction({
        endpointId: endpoint.id,
        sessionId: sessionIdRef.current,
        prompt: payload.prompt,
        answer: payload.answer,
        requestId: payload.requestId,
        success: true,
        durationMs: payload.stats.responseTimeMs,
      });
    },
    [endpoint.id, recordPlaygroundInteraction],
  );

  const fetchReply = useCallback(
    async (_m: typeof model, prompt: string) => {
      const result = await managedAiMockPlaygroundAdapter.executeTextRequest({
        workload,
        endpoint,
        prompt,
        authenticated: keyValidated,
        settings,
      });
      if (!result.ok) {
        throw new Error(result.message);
      }
      setLastTrace({ requestId: result.requestId, toolTrace: result.toolTrace });
      persistTurn({
        prompt,
        answer: result.responseText,
        stats: result.stats,
        requestId: result.requestId,
      });
      return { reply: result.responseText, stats: result.stats };
    },
    [endpoint, keyValidated, persistTurn, settings, workload],
  );

  const onTurnComplete = useCallback(
    (payload: { prompt: string; reply: string; stats: SimulatedUsageStats }) => {
      setStats(payload.stats);
    },
    [],
  );

  function newSession() {
    sessionIdRef.current = `pg-${randomHex(12)}`;
    setSessionNonce((value) => value + 1);
    setStats(null);
    setLastTrace(null);
    setSettings(defaultPlaygroundSettings(model));
  }

  const shellHeight =
    "h-[clamp(26rem,calc(100dvh-14.5rem),44rem)] min-h-[26rem] max-h-[44rem]";

  if (!canTest) {
    return (
      <SectionCard title={t("title")} description={t("subtitle")}>
        <PlaygroundHeaderMeta endpoint={endpoint} workload={workload} />
        <div className="mt-4 space-y-3 rounded-md border border-dashed border-gray-300 p-6 text-sm dark:border-gray-700">
          <EndpointStatusBadge status={endpoint.status} />
          <p>{t("blocked")}</p>
        </div>
      </SectionCard>
    );
  }

  return (
    <div className="space-y-4 pb-6">
      <PlaygroundHeaderMeta endpoint={endpoint} workload={workload} />
      <Badge {...appWizardMetaBadgeProps} className="w-fit">
        {t("textOnlyBadge")}
      </Badge>

      <PlaygroundConnectPanel
        resourceType="managed-ai"
        deploymentId={endpoint.id}
        deploymentName={endpoint.name}
        endpointLabel={endpoint.endpointUrl}
        deploymentBlocked={!canTest}
        deploymentBlockedMessage={t("blocked")}
        validated={keyValidated}
        onValidated={() => {
          setKeyValidated(true);
        }}
        onChangeKey={() => {
          setKeyValidated(false);
        }}
        onViewApiAccess={() => onNavigateTab("api-access")}
      />

      <div
        className={cn(
          "grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1.28fr)_minmax(14rem,0.72fr)] xl:items-stretch",
          shellHeight,
        )}
      >
        <div className="app-surface-card flex min-h-[22rem] min-w-0 flex-col overflow-hidden p-4 shadow-theme-xs xl:min-h-0 xl:h-full">
          <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-brand-emphasis">{t("workspaceTitle")}</p>
            <Button type="button" variant="outline" size="sm" className={appOutlineButtonClass} onClick={newSession}>
              {t("newSession")}
            </Button>
          </div>
          {inputMode === "chat" ? (
            <div key={sessionNonce} className="min-h-0 min-w-0 flex-1 overflow-hidden">
              <ChatPlayground
                model={model}
                settings={settings}
                onSettingsChange={setSettings}
                onStats={setStats}
                onOpenApiUsage={() => onNavigateTab("api-access")}
                fetchReply={fetchReply}
                onTurnComplete={onTurnComplete}
                disableMockFailure
                apiUsageActionLabel={t("viewApiAccess")}
                examplePrompts={
                  workload.templateKey === "youtube-analyst"
                    ? [
                        "Summarize this workload's last profiling run in one paragraph.",
                        "What should I check before deploying to production?",
                      ]
                    : [
                        "Explain what this managed workload does in plain language.",
                        "List three risks to validate before go-live.",
                      ]
                }
              />
            </div>
          ) : (
            <TextTaskPlayground
              key={sessionNonce}
              workload={workload}
              endpoint={endpoint}
              fields={textFields}
              actionLabelKey={primaryActionLabelKey(workload.templateKey)}
              authenticated={keyValidated}
              disabled={!keyValidated}
              settings={settings}
              onStats={setStats}
              onResult={(payload) => {
                setLastTrace({ requestId: payload.requestId, toolTrace: payload.toolTrace });
                persistTurn(payload);
                setStats(payload.stats);
              }}
              className="min-h-0 flex-1"
            />
          )}
        </div>

        <div className="app-surface-card hidden min-h-0 min-w-0 flex-col overflow-hidden p-4 xl:flex">
          <p className="mb-3 shrink-0 text-sm font-semibold text-brand-emphasis">{t("configTitle")}</p>
          <div className="custom-scrollbar-thin scrollbar-gutter-stable min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
            <PlaygroundSettingsTabs
              model={model}
              modelId={model.id}
              providerName="Managed AI"
              settings={settings}
              onChange={setSettings}
              onModelIdChange={() => {}}
              readOnlyModel
              deploymentLabel={deploymentLabel}
            />
          </div>
        </div>

        <aside className="app-surface-card flex min-h-0 min-w-0 flex-col gap-3 overflow-hidden p-4 xl:h-full">
          <p className="shrink-0 text-sm font-semibold text-brand-emphasis">{tPlay("sidebar.stats")}</p>
          <div className="custom-scrollbar-thin scrollbar-gutter-stable min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain">
            <PlaygroundResponseStats stats={stats} modelName={model.name} compact />
          </div>
          {lastTrace ? (
            <div className="shrink-0 border-t border-gray-200 pt-3 text-xs dark:border-gray-800">
              <p className="font-medium text-brand-emphasis">{t("traceTitle")}</p>
              <p className="mt-1 text-muted-foreground-xs">
                {t("requestId")}: {lastTrace.requestId}
              </p>
              <ul className="mt-2 space-y-1 text-muted-foreground-sm">
                {lastTrace.toolTrace.map((step) => (
                  <li key={step.step}>
                    {step.step}. {step.name} — {step.summary} ({step.durationMs} ms)
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <p className="shrink-0 text-pretty text-muted-foreground-xs leading-snug">{t("sampleFootnote")}</p>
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
          <div className="px-6 py-5">
            <PlaygroundSettingsTabs
              model={model}
              modelId={model.id}
              providerName="Managed AI"
              settings={settings}
              onChange={setSettings}
              onModelIdChange={() => {}}
              readOnlyModel
              deploymentLabel={deploymentLabel}
            />
          </div>
        </SheetContent>
      </Sheet>

    </div>
  );
}

function PlaygroundHeaderMeta({
  endpoint,
  workload,
}: {
  endpoint: ManagedAiEndpoint;
  workload: ManagedAiWorkload;
}) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.playground");
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">{workload.name}</span>
      <span aria-hidden>·</span>
      <span className="text-muted-foreground">{endpoint.scenarioName}</span>
      <EndpointStatusBadge status={endpoint.status} />
    </div>
  );
}