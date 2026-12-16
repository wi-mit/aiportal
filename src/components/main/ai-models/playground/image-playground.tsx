"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  buildUsageStats,
  delayMs,
} from "../lib/playground-simulator";
import type { AiModel, PlaygroundSettingsState, SimulatedUsageStats } from "../mock/types";

interface ImagePlaygroundProps {
  model: AiModel;
  settings: PlaygroundSettingsState;
  onStats: (stats: SimulatedUsageStats | null) => void;
}

export default function ImagePlayground({
  model,
  settings,
  onStats,
}: ImagePlaygroundProps) {
  const t = useTranslations("aiModels.playground.image");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOutput, setShowOutput] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!prompt.trim()) {
      setError(t("emptyPrompt"));
      return;
    }
    setError(null);
    setLoading(true);
    onStats(null);
    try {
      await delayMs(800);
      setShowOutput(true);
      onStats(
        buildUsageStats(
          model,
          prompt,
          `[Simulated ${settings.imageCount} image(s) at ${settings.imageSize}]`,
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
      <Textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={4}
        placeholder={t("promptPlaceholder")}
      />
      <Button type="button" onClick={() => void handleGenerate()} disabled={loading}>
        {loading ? t("loading") : t("generate")}
      </Button>
      {error ? (
        <p className="text-sm text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
          {error}
        </p>
      ) : null}
      {showOutput ? (
        <div className="space-y-2">
          <p className="text-xs font-medium text-brand-purple-800 dark:text-brand-purple-200">
            {t("mockLabel")}
          </p>
          <Image
            src="/images/ai-models/mock-generated-placeholder.svg"
            alt={t("placeholderAlt")}
            width={512}
            height={512}
            className="w-full max-w-lg rounded-md border border-gray-200 dark:border-gray-700"
          />
        </div>
      ) : null}
    </div>
  );
}
