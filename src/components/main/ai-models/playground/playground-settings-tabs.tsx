"use client";

import FieldLabelWithHint from "@/components/common/field-label-with-hint";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { useTranslations } from "next-intl";
import type { AiModel, PlaygroundNumericRange, PlaygroundSettingsState } from "../mock/types";
import PlaygroundModelSelector from "./playground-model-selector";
import PlaygroundModelCompactInfo from "./playground-model-compact-info";
import PlaygroundSettingRange from "./playground-setting-range";
// import PlaygroundToolsTab from "./playground-tools-tab";

interface PlaygroundSettingsTabsProps {
  model: AiModel;
  modelId: string;
  providerName: string;
  settings: PlaygroundSettingsState;
  onChange: (next: PlaygroundSettingsState) => void;
  onModelIdChange: (id: string) => void;
  /** Hide model picker — fixed to deployed model (deployment test). */
  readOnlyModel?: boolean;
  deploymentLabel?: string;
}

const CHAT_SAMPLING_FALLBACK: Record<
  "minP" | "topK" | "repetitionPenalty" | "presencePenalty" | "frequencyPenalty",
  PlaygroundNumericRange
> = {
  minP: { min: 0, max: 1, default: 0, step: 0.05 },
  topK: { min: 0, max: 100, default: 40, step: 1 },
  repetitionPenalty: { min: 0, max: 2, default: 0, step: 0.1 },
  presencePenalty: { min: 0, max: 2, default: 0, step: 0.1 },
  frequencyPenalty: { min: 0, max: 2, default: 0, step: 0.1 },
};

export default function PlaygroundSettingsTabs({
  model,
  modelId,
  providerName,
  settings,
  onChange,
  onModelIdChange,
  readOnlyModel = false,
  deploymentLabel,
}: PlaygroundSettingsTabsProps) {
  const t = useTranslations("aiModels.playground.settingsTabs");
  const tSettings = useTranslations("aiModels.playground.settings");
  const p = model.playgroundParameters;
  const isChat = model.playgroundInterface === "chat";
  // const showTools = Boolean(p?.tools ?? isChat);

  function patch(partial: Partial<PlaygroundSettingsState>) {
    onChange({ ...settings, ...partial });
  }

  const supportsJson = model.capabilities.includes("text-generation");

  function rangeFor(key: keyof typeof CHAT_SAMPLING_FALLBACK): PlaygroundNumericRange {
    const fromCatalog = p?.[key];
    return fromCatalog ?? CHAT_SAMPLING_FALLBACK[key];
  }

  const tabListClass = readOnlyModel
    ? "w-full min-w-0 max-w-full gap-1"
    : "w-full min-w-0 max-w-full";
  const tabTriggerClass = readOnlyModel
    ? "min-w-0 flex-1 px-1.5 text-xs in-data-[variant=line]:px-1.5 sm:text-sm"
    : "min-w-0 shrink";

  return (
    <Tabs defaultValue="model" className="w-full min-w-0 max-w-full gap-3">
      <TabsList variant="line" className={tabListClass}>
        <TabsTrigger value="model" className={tabTriggerClass}>
          {t("model")}
        </TabsTrigger>
        <TabsTrigger value="sampling" className={tabTriggerClass}>
          {t("sampling")}
        </TabsTrigger>
        {/* Tools tab disabled for now.
        {showTools ? (
          <TabsTrigger value="tools" className={tabTriggerClass}>
            {t("tools")}
          </TabsTrigger>
        ) : null}
        */}
      </TabsList>

      <TabsContent value="model" className="min-w-0 space-y-4">
        {readOnlyModel ? (
          deploymentLabel ? (
            <p className="text-muted-foreground-sm text-xs leading-5">{deploymentLabel}</p>
          ) : null
        ) : (
          <div className="min-w-0 space-y-2">
            <FieldLabelWithHint
              label={t("selectModel")}
              hint={tSettings("modelHelp")}
              useFieldLabel={false}
            />
            <PlaygroundModelSelector
              modelId={modelId}
              onModelIdChange={onModelIdChange}
              compact
            />
          </div>
        )}
        <PlaygroundModelCompactInfo model={model} providerName={providerName} />

        {p?.maxTokens ? (
          <PlaygroundSettingRange
            label={tSettings("outputLength")}
            helper={tSettings("outputLengthHelp")}
            min={p.maxTokens.min}
            max={p.maxTokens.max}
            step={p.maxTokens.step}
            value={settings.maxOutputTokens}
            onChange={(v) => patch({ maxOutputTokens: v })}
          />
        ) : null}

        {p?.temperature ? (
          <PlaygroundSettingRange
            label={tSettings("temperature")}
            helper={tSettings("temperatureHelp")}
            min={p.temperature.min}
            max={p.temperature.max}
            step={p.temperature.step}
            value={settings.temperature}
            onChange={(v) => patch({ temperature: v })}
          />
        ) : null}

        {supportsJson ? (
          <div className="space-y-1.5">
            <FieldLabelWithHint
              label={t("responseFormat")}
              hint={tSettings("responseFormatHelp")}
              useFieldLabel={false}
            />
            <Select
              value={settings.responseFormat}
              onValueChange={(v) =>
                patch({
                  responseFormat: (v ?? "text") as PlaygroundSettingsState["responseFormat"],
                })
              }
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="text">{t("formatText")}</SelectItem>
                <SelectItem value="json">{t("formatJson")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ) : isChat ? null : (
          <p className="text-muted-foreground-xs">{t("formatTextOnly")}</p>
        )}

        {p?.negativePrompt && model.playgroundInterface === "image" ? (
          <div className="space-y-1.5">
            <Label htmlFor="negative-prompt">{tSettings("negativePrompt")}</Label>
            <Input
              id="negative-prompt"
              value={settings.negativePrompt}
              onChange={(e) => patch({ negativePrompt: e.target.value })}
            />
          </div>
        ) : null}

        {p?.imageSizes?.length ? (
          <div className="space-y-1.5">
            <Label>{tSettings("imageSize")}</Label>
            <select
              className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900"
              value={settings.imageSize}
              onChange={(e) => patch({ imageSize: e.target.value })}
            >
              {p.imageSizes.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {p?.maxImages ? (
          <PlaygroundSettingRange
            label={tSettings("imageCount")}
            helper={tSettings("imageCountHelp")}
            min={1}
            max={p.maxImages}
            step={1}
            value={settings.imageCount}
            onChange={(v) => patch({ imageCount: v })}
          />
        ) : null}

        {p?.seed && !isChat ? (
          <div className="space-y-1.5">
            <FieldLabelWithHint
              htmlFor="seed"
              label={tSettings("seed")}
              hint={tSettings("seedHelp")}
            />
            <Input
              id="seed"
              value={settings.seed}
              onChange={(e) => patch({ seed: e.target.value })}
              placeholder={tSettings("seedPlaceholder")}
            />
          </div>
        ) : null}
      </TabsContent>

      <TabsContent value="sampling" className="min-w-0 space-y-4">
        {p?.topP || isChat ? (
          <PlaygroundSettingRange
            label={tSettings("topP")}
            helper={tSettings("topPHelp")}
            min={p?.topP?.min ?? 0}
            max={p?.topP?.max ?? 1}
            step={p?.topP?.step ?? 0.05}
            value={settings.topP}
            onChange={(v) => patch({ topP: v })}
          />
        ) : null}
        {(p?.minP || isChat) && (
          <PlaygroundSettingRange
            label={tSettings("minP")}
            helper={tSettings("minPHelp")}
            min={rangeFor("minP").min}
            max={rangeFor("minP").max}
            step={rangeFor("minP").step}
            value={settings.minP}
            onChange={(v) => patch({ minP: v })}
          />
        )}
        {(p?.topK || isChat) && (
          <PlaygroundSettingRange
            label={tSettings("topK")}
            helper={tSettings("topKHelp")}
            min={rangeFor("topK").min}
            max={rangeFor("topK").max}
            step={rangeFor("topK").step}
            value={settings.topK}
            onChange={(v) => patch({ topK: v })}
          />
        )}
        {(p?.repetitionPenalty || isChat) && (
          <PlaygroundSettingRange
            label={tSettings("repetitionPenalty")}
            helper={tSettings("repetitionPenaltyHelp")}
            min={rangeFor("repetitionPenalty").min}
            max={rangeFor("repetitionPenalty").max}
            step={rangeFor("repetitionPenalty").step}
            value={settings.repetitionPenalty}
            onChange={(v) => patch({ repetitionPenalty: v })}
          />
        )}
        {(p?.presencePenalty || isChat) && (
          <PlaygroundSettingRange
            label={tSettings("presencePenalty")}
            helper={tSettings("presencePenaltyHelp")}
            min={rangeFor("presencePenalty").min}
            max={rangeFor("presencePenalty").max}
            step={rangeFor("presencePenalty").step}
            value={settings.presencePenalty}
            onChange={(v) => patch({ presencePenalty: v })}
          />
        )}
        {(p?.frequencyPenalty || isChat) && (
          <PlaygroundSettingRange
            label={tSettings("frequencyPenalty")}
            helper={tSettings("frequencyPenaltyHelp")}
            min={rangeFor("frequencyPenalty").min}
            max={rangeFor("frequencyPenalty").max}
            step={rangeFor("frequencyPenalty").step}
            value={settings.frequencyPenalty}
            onChange={(v) => patch({ frequencyPenalty: v })}
          />
        )}
        {(p?.seed ?? isChat) && (
          <div className="space-y-1.5">
            <FieldLabelWithHint
              htmlFor="sampling-seed"
              label={tSettings("seed")}
              hint={tSettings("seedHelp")}
            />
            <Input
              id="sampling-seed"
              value={settings.seed}
              onChange={(e) => patch({ seed: e.target.value })}
              placeholder={tSettings("seedPlaceholder")}
            />
          </div>
        )}
      </TabsContent>

      {/* Tools tab disabled for now.
      {showTools ? (
        <TabsContent value="tools">
          <PlaygroundToolsTab settings={settings} onChange={onChange} />
        </TabsContent>
      ) : null}
      */}
    </Tabs>
  );
}