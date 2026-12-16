"use client";

import { appPrimaryButtonClass } from "@/components/common/app-button-classes";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { TargetIcon } from "@/icons";
import { cn } from "@/utils";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SUPPORT_TEXT_EXAMPLE_INPUTS } from "../../lib/support-text-examples";
import type { MlModelArtifactRef } from "../../lib/evaluation-types";
import type { MlJobRecord } from "../../mock/types";
import EvaluateContextHeader from "./evaluate-context-header";
import InferenceHistoryTable from "./inference-history-table";
import TextClassificationResultPanel from "./text-classification-result-panel";
import { useInferenceConnection } from "./use-inference-connection";
import { useTextClassificationInference } from "./use-text-classification-inference";

interface TextClassificationWorkspaceProps {
  job: MlJobRecord;
  artifact: MlModelArtifactRef;
  taskLabel: string;
}

export default function TextClassificationWorkspace({
  job,
  artifact,
  taskLabel,
}: TextClassificationWorkspaceProps) {
  const t = useTranslations("mlService.details.evaluate.textWorkspace");
  const te = useTranslations("mlService.details.evaluate");
  const connection = useInferenceConnection();
  const configured = Boolean(connection.status?.configured);

  const inference = useTextClassificationInference(job, artifact, configured);

  const [message, setMessage] = useState("");
  const [selectedExampleId, setSelectedExampleId] = useState<string | undefined>();

  const connectionStatus =
    connection.phase === "connecting"
      ? "connecting"
      : inference.connectionStatus;

  const providerConfigured = configured;
  const modelSourceLabel = configured
    ? te("inference.modelSource.external_provider")
    : te("inference.modelSource.unavailable");

  const runDisabled =
    !configured ||
    connectionStatus === "processing" ||
    !message.trim();

  function applyExample(exampleId: string) {
    const example = SUPPORT_TEXT_EXAMPLE_INPUTS.find((row) => row.id === exampleId);
    if (!example) {
      return;
    }
    setSelectedExampleId(example.id);
    setMessage(example.text);
    inference.setActiveResult(null);
  }

  return (
    <div className="space-y-6">
      <EvaluateContextHeader
        job={job}
        taskLabel={taskLabel}
        artifactName={artifact.name}
        modelSourceLabel={modelSourceLabel}
        connectionStatus={connectionStatus}
        providerConfigured={providerConfigured}
      />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="app-surface-card space-y-4 p-4 shadow-theme-xs">
          <h3 className="text-sm font-semibold text-brand-emphasis">{te("panels.testInput")}</h3>

          <Field>
            <FieldLabel>{t("examplesLabel")}</FieldLabel>
            <Select
              value={selectedExampleId ?? ""}
              onValueChange={(value) => value && applyExample(value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t("examplesPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {SUPPORT_TEXT_EXAMPLE_INPUTS.map((example) => (
                  <SelectItem key={example.id} value={example.id}>
                    {example.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <div className="flex flex-wrap gap-2">
            {SUPPORT_TEXT_EXAMPLE_INPUTS.map((example) => (
              <Button
                key={example.id}
                type="button"
                variant="outline"
                size="sm"
                className={cn(
                  "h-8 text-xs",
                  selectedExampleId === example.id && "border-brand-500 bg-brand-50/50 dark:bg-brand-500/10",
                )}
                onClick={() => applyExample(example.id)}
              >
                {example.label}
              </Button>
            ))}
          </div>

          <Field>
            <FieldLabel htmlFor="ml-support-message">{t("messageLabel")}</FieldLabel>
            <Textarea
              id="ml-support-message"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setSelectedExampleId(undefined);
              }}
              rows={8}
              placeholder={t("messagePlaceholder")}
              className="text-sm"
            />
            <p className="text-muted-foreground-xs">{t("messageEditableHint")}</p>
          </Field>

          {inference.validationError ? (
            <p className="text-xs text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
              {te(`errors.${inference.validationError}`)}
            </p>
          ) : null}

          {!configured ? (
            <p className="text-muted-foreground-sm text-sm">{t("endpointHint")}</p>
          ) : null}

          {inference.runError ? (
            <p className="text-xs text-brand-magenta-600 dark:text-brand-magenta-400" role="alert">
              {te.has(`inferenceErrors.${inference.runError}` as never)
                ? te(`inferenceErrors.${inference.runError}` as never)
                : te("inference.failedGeneric")}
            </p>
          ) : null}

          <Button
            type="button"
            className={cn(appPrimaryButtonClass, "w-full sm:w-auto")}
            disabled={runDisabled}
            onClick={() =>
              void inference.runInference({
                inputText: message,
                exampleId: selectedExampleId,
              })
            }
          >
            <TargetIcon className="me-2 size-4 shrink-0 rtl:rotate-180" aria-hidden />
            {connectionStatus === "processing" ? t("running") : t("runInference")}
          </Button>
        </section>

        <section className="app-surface-card p-4 shadow-theme-xs">
          <TextClassificationResultPanel
            result={inference.activeResult}
            connectionStatus={connectionStatus}
            runError={inference.runError}
          />
        </section>
      </div>

      <section className="app-surface-card p-4 shadow-theme-xs">
        <h3 className="mb-3 text-sm font-semibold text-brand-emphasis">
          {te("inferenceHistory.title")}
        </h3>
        <InferenceHistoryTable
          rows={inference.history}
          onView={inference.replayHistory}
          onClear={inference.clearHistory}
        />
      </section>
    </div>
  );
}