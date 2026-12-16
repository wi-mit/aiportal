"use client";

import { appWizardMetaBadgeProps } from "@/components/common/app-badge-classes";
import DashboardPageHero from "@/components/common/dashboard-page-hero";
import { cn } from "@/utils";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { GearTwoIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { appOutlineButtonClass } from "@/components/common/app-button-classes";
import { getModelById, getPlaygroundEligibleModels } from "../mock/catalog";
import { getProvider } from "../mock/providers";
import { defaultPlaygroundSettings } from "../lib/playground-simulator";
import SharedApiAccessPanel from "../shared/shared-api-access-panel";
import ChatPlayground from "./chat-playground";
import EmbeddingPlayground from "./embedding-playground";
import ImagePlayground from "./image-playground";
import PlaygroundResponseStats from "./playground-response-stats";
import PlaygroundSettingsTabs from "./playground-settings-tabs";
import VisionPlayground from "./vision-playground";
import PlaygroundApiAccessSelector, {
  PLAYGROUND_DEMO_API_KEY,
} from "./playground-api-access-selector";
import PlaygroundManageApiKeysPanel from "./playground-manage-api-keys-panel";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { AiModel, PlaygroundSettingsState, SimulatedUsageStats } from "../mock/types";

export default function AiPlaygroundPage() {
  const t = useTranslations("aiModels.playground");
  const tApiAccess = useTranslations("aiModels.apiAccess");
  const searchParams = useSearchParams();
  const router = useRouter();
  const eligible = useMemo(() => getPlaygroundEligibleModels(), []);
  const queryModelId = searchParams.get("model");

  const modelId = useMemo(() => {
    if (queryModelId && eligible.some((m) => m.id === queryModelId)) {
      return queryModelId;
    }
    return eligible[0]?.id ?? "qwen3-8-flash-next";
  }, [eligible, queryModelId]);

  const [settingsOverrides, setSettingsOverrides] = useState<
    Record<string, PlaygroundSettingsState>
  >({});
  const [stats, setStats] = useState<SimulatedUsageStats | null>(null);
  const [apiKeyId, setApiKeyId] = useState(PLAYGROUND_DEMO_API_KEY);
  const [apiSheetOpen, setApiSheetOpen] = useState(false);
  const [apiKeysSheetOpen, setApiKeysSheetOpen] = useState(false);
  const [mobileSettingsOpen, setMobileSettingsOpen] = useState(false);

  const model = getModelById(modelId) ?? eligible.find((m) => m.id === modelId);
  const settings = useMemo(() => {
    if (!model) {
      return null;
    }
    const base = defaultPlaygroundSettings(model);
    const override = settingsOverrides[modelId];
    if (!override) {
      return base;
    }
    return {
      ...base,
      ...override,
      functions: override.functions ?? base.functions,
    };
  }, [model, modelId, settingsOverrides]);

  function handleModelChange(id: string) {
    setStats(null);
    router.replace(`/ai-models/playground?model=${encodeURIComponent(id)}`);
  }

  function handleSettingsChange(next: PlaygroundSettingsState) {
    setSettingsOverrides((prev) => ({ ...prev, [modelId]: next }));
  }

  if (!model || !settings) {
    return (
      <div className="rounded-md border border-dashed border-gray-300 p-10 text-center">
        <p className="text-sm text-gray-500">{t("unavailableBody")}</p>
      </div>
    );
  }

  const provider = getProvider(model.providerId);

  return (
    <div className="pb-2">
      <DashboardPageHero
        breadcrumbLabel={t("breadcrumbLabel")}
        crumbs={[
          { label: t("crumbs.home"), href: "/" },
          { label: t("crumbs.catalog"), href: "/ai-models" },
          { label: t("crumbs.playground") },
        ]}
        title={t("title")}
        subtitle={t("subtitle")}
        action={
          <Badge {...appWizardMetaBadgeProps}>{t("previewBadge")}</Badge>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(17rem,22rem)] xl:items-start">
        <div className="app-surface-card flex min-h-[32rem] max-h-[calc(100dvh-12rem)] min-w-0 flex-col overflow-hidden shadow-theme-xs xl:max-h-[calc(100dvh-14rem)]">
          <InterfaceSwitch
            model={model}
            settings={settings}
            onSettingsChange={handleSettingsChange}
            onStats={setStats}
            onOpenApiUsage={() => setApiSheetOpen(true)}
          />
        </div>

        <aside className="flex w-full flex-col gap-3 xl:sticky xl:top-4">
          <div className="app-surface-card hidden p-4 xl:block">
            <PlaygroundApiAccessSelector
              model={model}
              value={apiKeyId}
              onChange={setApiKeyId}
              onManage={() => setApiKeysSheetOpen(true)}
              className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-800"
            />
            <PlaygroundSettingsTabs
              model={model}
              modelId={modelId}
              providerName={provider?.name ?? model.providerId}
              settings={settings}
              onChange={handleSettingsChange}
              onModelIdChange={handleModelChange}
            />
          </div>

          <Button
            type="button"
            variant="outline"
            className={cn(appOutlineButtonClass, "w-full xl:hidden")}
            onClick={() => setMobileSettingsOpen(true)}
          >
            <GearTwoIcon className="size-4" />
            {t("sidebar.mobileSettings")}
          </Button>

          <div className="app-surface-card p-4">
            <p className="mb-2 text-sm font-semibold text-brand-emphasis">{t("sidebar.stats")}</p>
            <PlaygroundResponseStats stats={stats} modelName={model.name} />
          </div>
        </aside>
      </div>

      <Sheet open={apiKeysSheetOpen} onOpenChange={setApiKeysSheetOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md"
        >
          <SheetHeader className="shrink-0 border-b border-gray-200 px-6 py-4 text-start dark:border-gray-800">
            <SheetTitle className="text-brand-emphasis">{t("apiAccess.manageSheetTitle")}</SheetTitle>
            <SheetDescription className="text-muted-foreground-sm">
              {t("apiAccess.manageSheetDescription")}
            </SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 px-6 py-5">
            <PlaygroundManageApiKeysPanel
              model={model}
              selectedKeyId={apiKeyId}
              onChangeKey={setApiKeyId}
              onRequestClose={() => setApiKeysSheetOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={apiSheetOpen} onOpenChange={setApiSheetOpen}>
        <SheetContent
          side="right"
          className="flex w-full flex-col gap-0 overflow-y-auto p-0 max-w-none sm:!w-[min(64rem,58vw)] sm:!max-w-6xl lg:!w-[min(72rem,55vw)] xl:!w-[min(80rem,50vw)]"
        >
          <SheetHeader className="shrink-0 border-b border-gray-200 px-6 py-4 text-start dark:border-gray-800">
            <SheetTitle className="text-brand-emphasis">{t("apiSheetTitle")}</SheetTitle>
            <SheetDescription className="text-muted-foreground-sm">
              {tApiAccess("subtitle")}
            </SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 px-6 py-5">
            <SharedApiAccessPanel model={model} variant="embedded" />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={mobileSettingsOpen} onOpenChange={setMobileSettingsOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] gap-0 overflow-y-auto p-0">
          <SheetHeader className="border-b border-gray-200 px-6 py-4 dark:border-gray-800">
            <SheetTitle>{t("sidebar.mobileSettings")}</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 px-6 py-5">
            <PlaygroundApiAccessSelector
              model={model}
              value={apiKeyId}
              onChange={setApiKeyId}
              onManage={() => {
                setMobileSettingsOpen(false);
                setApiKeysSheetOpen(true);
              }}
            />
            <PlaygroundSettingsTabs
              model={model}
              modelId={modelId}
              providerName={provider?.name ?? model.providerId}
              settings={settings}
              onChange={handleSettingsChange}
              onModelIdChange={handleModelChange}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function InterfaceSwitch({
  model,
  settings,
  onSettingsChange,
  onStats,
  onOpenApiUsage,
}: {
  model: AiModel;
  settings: PlaygroundSettingsState;
  onSettingsChange: (s: PlaygroundSettingsState) => void;
  onStats: (s: SimulatedUsageStats | null) => void;
  onOpenApiUsage: () => void;
}) {
  switch (model.playgroundInterface) {
    case "image":
      return (
        <ImagePlayground model={model} settings={settings} onStats={onStats} />
      );
    case "embedding":
      return <EmbeddingPlayground model={model} onStats={onStats} />;
    case "vision":
      return (
        <VisionPlayground
          model={model}
          settings={settings}
          onStats={onStats}
        />
      );
    case "chat":
    default:
      return (
        <ChatPlayground
          model={model}
          settings={settings}
          onSettingsChange={onSettingsChange}
          onStats={onStats}
          onOpenApiUsage={onOpenApiUsage}
        />
      );
  }
}