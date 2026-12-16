"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckIcon } from "@/icons";
import { cn } from "@/utils";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useState } from "react";
import type {
  DemoEvaluationResult,
  DemoEvaluationSample,
  ImageClassificationFixtureInput,
  MlEvaluationTask,
} from "../../lib/evaluation-types";
import EvaluationResultPanel from "./evaluation-result-panel";

interface TaskEvalInteractiveProps {
  task: MlEvaluationTask;
  samples: DemoEvaluationSample[];
  activeResult: DemoEvaluationResult | null;
  running: boolean;
  validationError: string | null;
  onRun: (sampleId: string) => void;
  /** Deployment-style playground: input only (result rendered elsewhere). */
  hideResultPanel?: boolean;
  /** Skip inner card chrome when nested in playground shell. */
  bareInput?: boolean;
}

export default function TaskEvalInteractive({
  task,
  samples,
  activeResult,
  running,
  validationError,
  onRun,
  hideResultPanel = false,
  bareInput = false,
}: TaskEvalInteractiveProps) {
  const t = useTranslations("mlService.details.evaluate");
  const [selectedId, setSelectedId] = useState<string | null>(samples[0]?.id ?? null);
  const [textDraft, setTextDraft] = useState(
    samples[0]?.task === "text-classification" && "text" in samples[0].input
      ? samples[0].input.text
      : "",
  );
  const [llmPrompt, setLlmPrompt] = useState(
    samples[0]?.task === "text-generation" && "prompt" in samples[0].input
      ? samples[0].input.prompt
      : "",
  );
  const [fraudSelectedId, setFraudSelectedId] = useState<string | null>(samples[0]?.id ?? null);
  const [localError, setLocalError] = useState<string | null>(null);

  const selectedSample = samples.find((s) => s.id === selectedId) ?? samples[0];
  const displayError = localError ?? validationError;

  const handleRun = useCallback(() => {
    setLocalError(null);
    if (task === "image-classification") {
      if (!selectedId) {
        setLocalError("selectSample");
        return;
      }
      onRun(selectedId);
      return;
    }
    if (task === "fraud-detection") {
      if (!fraudSelectedId) {
        setLocalError("selectSample");
        return;
      }
      onRun(fraudSelectedId);
      return;
    }
    if (task === "text-classification") {
      const match = samples.find((s) => "text" in s.input && s.input.text === textDraft.trim());
      if (!match) {
        setLocalError("selectSample");
        return;
      }
      onRun(match.id);
      return;
    }
    if (task === "text-generation") {
      const match = samples.find((s) => "prompt" in s.input && s.input.prompt === llmPrompt.trim());
      if (!match) {
        setLocalError("selectSample");
        return;
      }
      onRun(match.id);
    }
  }, [fraudSelectedId, llmPrompt, onRun, samples, selectedId, task, textDraft]);

  const applyChip = (sample: DemoEvaluationSample) => {
    if (sample.task === "text-classification" && "text" in sample.input) {
      setTextDraft(sample.input.text);
      setSelectedId(sample.id);
    }
    if (sample.task === "text-generation" && "prompt" in sample.input) {
      setLlmPrompt(sample.input.prompt);
      setSelectedId(sample.id);
    }
  };

  const emptyHint =
    task === "image-classification" ? t("result.emptyImage") : t("result.empty");

  const inputBody = (
    <>
        {task === "image-classification" ? (
          <>
            <p className="text-xs text-muted-foreground-sm">{t("image.selectLabel")}</p>
            <ul className="grid grid-cols-2 gap-2">
              {samples.map((sample) => {
                const input = sample.input as ImageClassificationFixtureInput;
                const selected = selectedId === sample.id;
                return (
                  <li key={sample.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(sample.id)}
                      className={cn(
                        "relative w-full overflow-hidden rounded-md border text-start transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none",
                        selected
                          ? "border-brand-500 shadow-focus-ring"
                          : "border-gray-200 hover:border-brand-300 dark:border-gray-700",
                      )}
                    >
                      <div className="relative aspect-[4/3] bg-gray-100 dark:bg-gray-900">
                        <Image
                          src={input.assetPath}
                          alt={sample.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 1024px) 45vw, 220px"
                        />
                        {selected ? (
                          <span className="absolute end-1.5 top-1.5 flex size-5 items-center justify-center rounded-full bg-brand-500 text-white shadow-theme-xs">
                            <CheckIcon className="size-3" aria-hidden />
                          </span>
                        ) : null}
                      </div>
                      <p className="truncate px-2 py-1.5 text-xs font-medium">{sample.title}</p>
                    </button>
                  </li>
                );
              })}
            </ul>
            {selectedSample && selectedSample.task === "image-classification" ? (
              <ImagePreviewMeta sample={selectedSample} />
            ) : null}
          </>
        ) : null}

        {task === "text-classification" ? (
          <>
            <p className="text-xs text-muted-foreground-sm">{t("text.chipHint")}</p>
            <ul className="flex flex-wrap gap-2">
              {samples.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => applyChip(s)}
                    className="rounded-md border border-gray-200 px-3 py-1.5 text-xs transition-colors hover:border-brand-300 dark:border-gray-700"
                  >
                    {"chipLabel" in s.input ? s.input.chipLabel : s.title}
                  </button>
                </li>
              ))}
            </ul>
            <Textarea
              value={textDraft}
              onChange={(e) => setTextDraft(e.target.value)}
              rows={4}
              className="text-sm"
              aria-label={t("text.inputLabel")}
            />
          </>
        ) : null}

        {task === "fraud-detection" ? (
          <>
            <p className="text-xs text-muted-foreground-sm">{t("fraud.transactionHint")}</p>
            <ul className="space-y-2">
              {samples.map((sample) => {
                const input = sample.input;
                const selected = fraudSelectedId === sample.id;
                if (!("transactionId" in input)) {
                  return null;
                }
                return (
                  <li key={sample.id}>
                    <button
                      type="button"
                      onClick={() => setFraudSelectedId(sample.id)}
                      className={cn(
                        "w-full rounded-md border px-3 py-2 text-start text-xs transition-colors duration-200",
                        selected ? "border-brand-500 bg-brand-50/40" : "border-gray-200 dark:border-gray-700",
                      )}
                    >
                      <p className="font-medium">{sample.title}</p>
                      <p className="text-muted-foreground-sm">
                        {input.transactionId} · {input.amount} · {input.region}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        {task === "text-generation" ? (
          <>
            <p className="text-xs text-muted-foreground-sm">{t("llm.promptHint")}</p>
            <ul className="flex flex-wrap gap-2">
              {samples.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => applyChip(s)}
                    className="rounded-md border border-gray-200 px-3 py-1.5 text-xs hover:border-brand-300 dark:border-gray-700"
                  >
                    {s.title}
                  </button>
                </li>
              ))}
            </ul>
            <Textarea
              value={llmPrompt}
              onChange={(e) => setLlmPrompt(e.target.value)}
              rows={3}
              aria-label={t("llm.promptLabel")}
            />
          </>
        ) : null}

        {displayError ? (
          <p className="text-xs text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
            {t(`errors.${displayError}`)}
          </p>
        ) : null}

        <Button
          type="button"
          className={cn(appPrimaryButtonClass, "w-full sm:w-auto")}
          disabled={running || !samples.length}
          onClick={handleRun}
        >
          {t("runEvaluation")}
        </Button>
    </>
  );

  if (hideResultPanel) {
    return (
      <div
        className={cn(
          "space-y-3",
          !bareInput &&
            "rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3",
        )}
      >
        {!bareInput ? (
          <h3 className="text-sm font-semibold text-brand-emphasis">{t("panels.testInput")}</h3>
        ) : null}
        {inputBody}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="space-y-3 rounded-md border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
        <h3 className="text-sm font-semibold text-brand-emphasis">{t("panels.testInput")}</h3>
        {inputBody}
      </div>

      <div className="lg:sticky lg:top-4">
        <h3 className="mb-2 text-sm font-semibold text-brand-emphasis">{t("panels.evaluationResult")}</h3>
        <EvaluationResultPanel
          result={activeResult}
          running={running}
          taskEmptyHint={emptyHint}
        />
      </div>
    </div>
  );
}

function ImagePreviewMeta({ sample }: { sample: DemoEvaluationSample }) {
  const t = useTranslations("mlService.details.evaluate.image");
  const input = sample.input as ImageClassificationFixtureInput;
  return (
    <div className="rounded-md bg-gray-50 px-3 py-2 text-xs dark:bg-gray-900/40">
      <p className="font-medium text-gray-800 dark:text-white/90">{input.fileName}</p>
      <p className="text-muted-foreground-sm">
        {t("source")}: {input.sourceLabel}
      </p>
    </div>
  );
}