"use client";

import {
  appOutlineButtonClass,
  appPrimaryButtonClass,
} from "@/components/common/app-button-classes";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type {
  PlaygroundSettingsState,
  SimulatedUsageStats,
} from "@/components/main/ai-models/mock/types";
import PlaygroundTypingIndicator, {
  PlaygroundTypingInline,
} from "@/components/main/ai-models/playground/playground-typing-indicator";
import {
  resolvePlaygroundDefaultValues,
  type ManagedAiTextFieldSpec,
} from "../../lib/playground-contract";
import type { ManagedAiEndpoint, ManagedAiWorkload } from "../../lib/types";
import { managedAiMockPlaygroundAdapter } from "../../lib/playground-adapter";

interface TextTaskPlaygroundProps {
  workload: ManagedAiWorkload;
  endpoint: ManagedAiEndpoint;
  fields: ManagedAiTextFieldSpec[];
  actionLabelKey: string;
  authenticated: boolean;
  disabled?: boolean;
  settings?: PlaygroundSettingsState;
  onStats: (stats: SimulatedUsageStats | null) => void;
  onResult: (payload: {
    prompt: string;
    answer: string;
    stats: SimulatedUsageStats;
    requestId: string;
    toolTrace: {
      step: number;
      name: string;
      status: string;
      durationMs: number;
      summary: string;
    }[];
  }) => void;
  className?: string;
}

function isYoutubeUrl(value: string): boolean {
  return /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/\S+$/i.test(value.trim());
}

export default function TextTaskPlayground({
  workload,
  endpoint,
  fields,
  actionLabelKey,
  authenticated,
  disabled,
  settings,
  onStats,
  onResult,
  className,
}: TextTaskPlaygroundProps) {
  const t = useTranslations("aiModels.managedAi.endpointDetail.playground");
  const tFields = useTranslations("aiModels.managedAi.endpointDetail.playground.fields");
  const initial = useMemo(() => {
    const defaults = resolvePlaygroundDefaultValues(workload.templateKey);
    return Object.fromEntries(
      fields.map((field) => [field.id, defaults[field.id] ?? ""]),
    );
  }, [fields, workload.templateKey]);
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [response, setResponse] = useState<string | null>(null);
  const [sampleNotice, setSampleNotice] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  function validate(): boolean {
    const next: Record<string, string> = {};
    for (const field of fields) {
      const raw = values[field.id] ?? "";
      if (field.required && !raw.trim()) {
        next[field.id] = t("validation.required");
        continue;
      }
      if (field.id === "videoUrl" && raw.trim() && !isYoutubeUrl(raw)) {
        next[field.id] = t("validation.youtubeUrl");
      }
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  function buildPrompt(): string {
    return fields
      .map((field) => {
        const value = (values[field.id] ?? "").trim();
        if (!value) {
          return "";
        }
        return `${tFields(field.labelKey)}:\n${value}`;
      })
      .filter(Boolean)
      .join("\n\n");
  }

  async function runTest() {
    if (!validate()) {
      return;
    }
    const prompt = buildPrompt();
    setBusy(true);
    setRequestError(null);
    setResponse(null);
    onStats(null);
    try {
      const result = await managedAiMockPlaygroundAdapter.executeTextRequest({
        workload,
        endpoint,
        prompt,
        authenticated,
        settings,
        onText: (partial) => setResponse(partial),
      });
      if (!result.ok) {
        setRequestError(result.message);
        return;
      }
      setResponse(result.responseText);
      setSampleNotice(result.responseMode === "sample");
      onStats(result.stats);
      onResult({
        prompt,
        answer: result.responseText,
        stats: result.stats,
        requestId: result.requestId,
        toolTrace: result.toolTrace,
      });
    } finally {
      setBusy(false);
    }
  }

  function resetFields() {
    setValues(initial);
    setResponse(null);
    setFieldErrors({});
    setRequestError(null);
    onStats(null);
    setSampleNotice(false);
  }

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col gap-4", className)}>
      <div className="custom-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto pe-1">
        {fields.map((field) => (
          <Field key={field.id} data-invalid={fieldErrors[field.id] ? true : undefined}>
            <FieldLabel htmlFor={`mai-field-${field.id}`}>
              {tFields(field.labelKey)}
              {field.required ? <span className="text-brand-magenta-500"> *</span> : null}
            </FieldLabel>
            {field.multiline ? (
              <Textarea
                id={`mai-field-${field.id}`}
                value={values[field.id] ?? ""}
                rows={4}
                placeholder={field.placeholderKey ? tFields(field.placeholderKey) : undefined}
                disabled={disabled || busy}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.id]: event.target.value }))
                }
              />
            ) : (
              <Input
                id={`mai-field-${field.id}`}
                value={values[field.id] ?? ""}
                placeholder={field.placeholderKey ? tFields(field.placeholderKey) : undefined}
                disabled={disabled || busy}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.id]: event.target.value }))
                }
              />
            )}
            {fieldErrors[field.id] ? <FieldError>{fieldErrors[field.id]}</FieldError> : null}
          </Field>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-4 dark:border-gray-800">
        <Button
          type="button"
          className={appPrimaryButtonClass}
          disabled={disabled || busy}
          onClick={() => void runTest()}
        >
          {busy ? t("sending") : t(actionLabelKey)}
        </Button>
        <Button
          type="button"
          variant="outline"
          className={appOutlineButtonClass}
          disabled={busy}
          onClick={resetFields}
        >
          {t("clearForm")}
        </Button>
      </div>

      {requestError ? (
        <Alert variant="destructive">
          <AlertDescription>{requestError}</AlertDescription>
        </Alert>
      ) : null}

      {busy && !response ? <PlaygroundTypingIndicator /> : null}

      {response ? (
        <div className="custom-scrollbar max-h-64 overflow-y-auto rounded-md border border-gray-200 bg-gray-50 p-4 text-sm dark:border-gray-800 dark:bg-white/3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-brand-emphasis">{t("responseTitle")}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={appOutlineButtonClass}
              onClick={() => void navigator.clipboard?.writeText(response)}
            >
              {t("copyResponse")}
            </Button>
          </div>
          {sampleNotice ? (
            <p className="mb-2 text-muted-foreground-xs">{t("sampleNotice")}</p>
          ) : null}
          <pre className="whitespace-pre-wrap font-inter text-gray-800 dark:text-white/90">
            {response}
          </pre>
          {busy ? <PlaygroundTypingInline /> : null}
        </div>
      ) : null}
    </div>
  );
}