"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  buildUsageStats,
  delayMs,
  simulateChatResponse,
} from "../lib/playground-simulator";
import type { AiModel, PlaygroundSettingsState, SimulatedUsageStats } from "../mock/types";

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPT = "image/png,image/jpeg,image/webp";

interface VisionPlaygroundProps {
  model: AiModel;
  settings: PlaygroundSettingsState;
  onStats: (stats: SimulatedUsageStats | null) => void;
}

export default function VisionPlayground({
  model,
  onStats,
}: VisionPlaygroundProps) {
  const t = useTranslations("aiModels.playground.vision");
  const [fileName, setFileName] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleFile(file: File | null) {
    setError(null);
    setResponse(null);
    if (!file) {
      setFileName(null);
      return;
    }
    if (!ACCEPT.split(",").some((type) => file.type === type)) {
      setError(t("invalidType"));
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t("fileTooLarge"));
      return;
    }
    setFileName(file.name);
  }

  async function handleAnalyze() {
    if (!fileName || !prompt.trim()) {
      setError(t("missingInput"));
      return;
    }
    setLoading(true);
    setError(null);
    onStats(null);
    try {
      await delayMs(700);
      const text = simulateChatResponse(
        model,
        `${prompt} [image: ${fileName}]`,
      );
      setResponse(text);
      onStats(buildUsageStats(model, prompt, text));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
      <VisionFileUpload onPick={handleFile} t={t} />
      {fileName ? (
        <p className="text-xs text-gray-500">{t("selectedFile", { name: fileName })}</p>
      ) : null}
      <Textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={3}
        placeholder={t("promptPlaceholder")}
      />
      <Button type="button" onClick={() => void handleAnalyze()} disabled={loading}>
        {loading ? t("loading") : t("analyze")}
      </Button>
      {error ? (
        <p className="text-sm text-brand-magenta-600 dark:text-brand-magenta-400">{error}</p>
      ) : null}
      {response ? (
        <div className="rounded-md bg-gray-100 p-3 text-sm dark:bg-gray-800">
          {response}
        </div>
      ) : null}
    </div>
  );
}

function VisionFileUpload({
  onPick,
  t,
}: {
  onPick: (file: File | null) => void;
  t: ReturnType<typeof useTranslations>;
}) {
  return (
    <Input
      type="file"
      accept={ACCEPT}
      onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      aria-label={t("upload")}
    />
  );
}
