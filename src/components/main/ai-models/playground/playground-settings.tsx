"use client";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChevronDownIcon, GearTwoIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import type { AiModel, PlaygroundSettingsState } from "../mock/types";
import { defaultPlaygroundSettings } from "../lib/playground-simulator";

interface PlaygroundSettingsProps {
  model: AiModel;
  settings: PlaygroundSettingsState;
  onChange: (next: PlaygroundSettingsState) => void;
}

export default function PlaygroundSettings({
  model,
  settings,
  onChange,
}: PlaygroundSettingsProps) {
  const t = useTranslations("aiModels.playground.settings");
  const p = model.playgroundParameters;

  function patch(partial: Partial<PlaygroundSettingsState>) {
    onChange({ ...settings, ...partial });
  }

  function reset() {
    onChange(defaultPlaygroundSettings(model));
  }

  return (
    <Collapsible
      defaultOpen={false}
      className="overflow-hidden rounded-md border border-gray-200 bg-white shadow-theme-xs dark:border-gray-800 dark:bg-white/3"
    >
      <CollapsibleTrigger
        className={cn(
          "flex w-full items-center justify-between gap-2 px-4 py-3 text-sm font-medium text-gray-800 dark:text-white/90",
        )}
      >
        <span className="inline-flex items-center gap-2">
          <GearTwoIcon className="size-4" aria-hidden />
          {t("title")}
        </span>
        <ChevronDownIcon className="size-4 transition-transform in-data-panel-open:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-4 border-t border-gray-200 px-4 py-4 dark:border-gray-700">
        {p?.systemInstructions ? (
          <div className="space-y-1.5">
            <Label htmlFor="system-instructions">{t("systemInstructions")}</Label>
            <Textarea
              id="system-instructions"
              value={settings.systemInstructions}
              onChange={(e) => patch({ systemInstructions: e.target.value })}
              rows={3}
              placeholder={t("systemPlaceholder")}
            />
          </div>
        ) : null}

        {p?.temperature ? (
          <SettingRange
            label={t("temperature")}
            helper={t("temperatureHelp")}
            min={p.temperature.min}
            max={p.temperature.max}
            step={p.temperature.step}
            value={settings.temperature}
            onChange={(v) => patch({ temperature: v })}
          />
        ) : null}

        {p?.maxTokens ? (
          <SettingRange
            label={t("maxTokens")}
            helper={t("maxTokensHelp")}
            min={p.maxTokens.min}
            max={p.maxTokens.max}
            step={p.maxTokens.step}
            value={settings.maxOutputTokens}
            onChange={(v) => patch({ maxOutputTokens: v })}
          />
        ) : null}

        {p?.topP ? (
          <SettingRange
            label={t("topP")}
            helper={t("topPHelp")}
            min={p.topP.min}
            max={p.topP.max}
            step={p.topP.step}
            value={settings.topP}
            onChange={(v) => patch({ topP: v })}
          />
        ) : null}

        {p?.negativePrompt && model.playgroundInterface === "image" ? (
          <div className="space-y-1.5">
            <Label htmlFor="negative-prompt">{t("negativePrompt")}</Label>
            <Input
              id="negative-prompt"
              value={settings.negativePrompt}
              onChange={(e) => patch({ negativePrompt: e.target.value })}
            />
          </div>
        ) : null}

        {p?.imageSizes?.length ? (
          <div className="space-y-1.5">
            <Label>{t("imageSize")}</Label>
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
          <SettingRange
            label={t("imageCount")}
            helper={t("imageCountHelp")}
            min={1}
            max={p.maxImages}
            step={1}
            value={settings.imageCount}
            onChange={(v) => patch({ imageCount: v })}
          />
        ) : null}

        {p?.seed ? (
          <div className="space-y-1.5">
            <Label htmlFor="seed">{t("seed")}</Label>
            <Input
              id="seed"
              value={settings.seed}
              onChange={(e) => patch({ seed: e.target.value })}
              placeholder={t("seedPlaceholder")}
            />
          </div>
        ) : null}

        <Button
          type="button"
          variant="outline"
          size="sm"
          className={appCompactOutlineButtonClass}
          onClick={reset}
        >
          {t("reset")}
        </Button>
      </CollapsibleContent>
    </Collapsible>
  );
}

function SettingRange({
  label,
  helper,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  helper: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <span className="text-xs text-gray-500">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
      <p className="text-muted-foreground-xs">{helper}</p>
    </div>
  );
}
