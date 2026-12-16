"use client";

import { appCompactOutlineButtonClass } from "@/components/common/app-button-classes";
import { HARNESS_CATALOG, type HarnessId } from "@/components/main/paas-journeys/mock/harness-catalog";
import { AIPORTAL_DEMO_MODELS } from "@/components/main/paas-journeys/mock/aiportal-models";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/icons";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import {
  ASR_MODEL_ID,
  HARNESS_DEMO_ZERO_PRICING,
  TTS_MODEL_ID,
  createModelRow,
  modelUsageByRow,
  nextAvailableModelId,
  slaOptionsFor,
  type HarnessModelRow,
} from "../lib/harness-models";
import HarnessModelRowCard from "./harness-model-row-card";

interface HarnessModelRowsProps {
  harnessId: HarnessId;
  rows: HarnessModelRow[];
  onChange: (rows: HarnessModelRow[]) => void;
}

export default function HarnessModelRows({ harnessId, rows, onChange }: HarnessModelRowsProps) {
  const t = useTranslations("aiModels.modelServing.harness.wizard");
  const [quotaOpen, setQuotaOpen] = useState<Record<string, boolean>>({});
  const harness = HARNESS_CATALOG.find((h) => h.id === harnessId);
  const maxModels = harness?.maxModels ?? 4;
  const freeSlots = harness?.freeModelSlots ?? 2;
  const slaOptions = slaOptionsFor(harnessId);
  const isCoding = harnessId === "ai-coding";
  const isVoice = harnessId === "voice-internet";

  const usageMap = useMemo(() => modelUsageByRow(rows), [rows]);
  const nextModelId = nextAvailableModelId(rows, harnessId);
  const atMaxRows = rows.length >= maxModels;
  const allModelsUsed = nextModelId == null;
  const addDisabled = atMaxRows || allModelsUsed;

  function patchRow(rowId: string, patch: Partial<HarnessModelRow>) {
    onChange(rows.map((row) => (row.rowId === rowId ? { ...row, ...patch } : row)));
  }

  function setJudge(rowId: string, on: boolean) {
    onChange(rows.map((row) => ({ ...row, judge: row.rowId === rowId ? on : false })));
  }

  function addRow() {
    const modelId = nextAvailableModelId(rows, harnessId);
    if (!modelId || rows.length >= maxModels) return;
    onChange([...rows, createModelRow(modelId, harnessId)]);
  }

  return (
    <div className="space-y-3">
      {isVoice ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { id: ASR_MODEL_ID, kind: t("models.asr") },
            { id: TTS_MODEL_ID, kind: t("models.tts") },
          ].map((fixed) => (
            <div
              key={fixed.id}
              className="flex items-center justify-between gap-2 rounded-md border border-gray-200 px-3 py-2 dark:border-gray-800"
            >
              <span className="min-w-0">
                <span className="block text-xs text-muted-foreground-xs">{fixed.kind}</span>
                <span className="block truncate text-sm font-medium text-gray-900 dark:text-white/90">
                  {AIPORTAL_DEMO_MODELS.find((m) => m.id === fixed.id)?.name ?? fixed.id}
                </span>
              </span>
              <Badge variant="light" color="success" size="sm">
                {t("models.noCharge")}
              </Badge>
            </div>
          ))}
        </div>
      ) : null}

      {rows.map((row, index) => (
        <HarnessModelRowCard
          key={row.rowId}
          harnessId={harnessId}
          row={row}
          rowIndex={index}
          charged={!HARNESS_DEMO_ZERO_PRICING && index >= freeSlots}
          slaOptions={slaOptions}
          modelUsageByRow={usageMap}
          isCoding={isCoding}
          canRemove={rows.length > 1}
          quotaOpen={Boolean(quotaOpen[row.rowId])}
          onToggleQuota={() =>
            setQuotaOpen((prev) => ({ ...prev, [row.rowId]: !prev[row.rowId] }))
          }
          onRemove={() => onChange(rows.filter((r) => r.rowId !== row.rowId))}
          onPatch={(patch) => patchRow(row.rowId, patch)}
          onSetJudge={(on) => setJudge(row.rowId, on)}
        />
      ))}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
          <Button
            type="button"
            className={appCompactOutlineButtonClass}
            disabled={addDisabled}
            onClick={addRow}
          >
            <PlusIcon className="size-4" />
            {t("models.add", { count: rows.length, max: maxModels })}
          </Button>
          {addDisabled ? (
            <span className="text-muted-foreground-xs">
              {atMaxRows ? t("models.maxModelsReached", { max: maxModels }) : t("models.allModelsUsed")}
            </span>
          ) : null}
        </div>
        {!HARNESS_DEMO_ZERO_PRICING &&
        rows.length > freeSlots &&
        harness?.baseMonthlyChargeAed ? (
          <p className="text-sm font-medium text-brand-magenta-600">
            {t("monthlyCharge", { amount: harness.baseMonthlyChargeAed })}
          </p>
        ) : (
          <p className="text-muted-foreground-xs">{t("modelsIncluded")}</p>
        )}
      </div>
    </div>
  );
}