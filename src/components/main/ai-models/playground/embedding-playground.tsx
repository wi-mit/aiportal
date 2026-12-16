"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CopyIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  buildUsageStats,
  delayMs,
  getEmbeddingDimensions,
  simulateEmbeddingVector,
} from "../lib/playground-simulator";
import type { AiModel, SimulatedUsageStats } from "../mock/types";

interface EmbeddingPlaygroundProps {
  model: AiModel;
  onStats: (stats: SimulatedUsageStats | null) => void;
}

export default function EmbeddingPlayground({
  model,
  onStats,
}: EmbeddingPlaygroundProps) {
  const t = useTranslations("aiModels.playground.embedding");
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<number[] | null>(null);
  const [json, setJson] = useState("");
  const [loading, setLoading] = useState(false);
  const dims = getEmbeddingDimensions(model);

  async function handleGenerate() {
    if (!text.trim()) {
      return;
    }
    setLoading(true);
    onStats(null);
    try {
      await delayMs(500);
      const vector = simulateEmbeddingVector(model, text, 12);
      const payload = {
        object: "list",
        model: model.id,
        simulated: true,
        data: [
          {
            embedding: vector,
            dimensions: dims,
          },
        ],
      };
      setPreview(vector);
      setJson(JSON.stringify(payload, null, 2));
      onStats(buildUsageStats(model, text, JSON.stringify(vector)));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={5}
        placeholder={t("placeholder")}
      />
      <p className="text-xs text-gray-500">
        {t("dimensions", { count: String(dims) })}
      </p>
      <Button type="button" onClick={() => void handleGenerate()} disabled={loading}>
        {loading ? t("loading") : t("generate")}
      </Button>
      {preview ? (
        <div className="space-y-2">
          <p className="text-xs text-brand-purple-800 dark:text-brand-purple-200">{t("previewNotice")}</p>
          <pre className="overflow-x-auto rounded-md bg-gray-900 p-3 text-xs text-gray-100">
            {preview.map((v) => v.toFixed(4)).join(", ")}
            …
          </pre>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appCompactOutlineButtonClass}
              onClick={() => void navigator.clipboard.writeText(json)}
            >
              <CopyIcon className="size-4" />
              {t("copyJson")}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
