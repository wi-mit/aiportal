"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupportTextExampleById } from "../../lib/support-text-examples";
import {
  appendInferenceHistory,
  clearInferenceHistory,
  readInferenceHistory,
  subscribeInferenceHistory,
} from "../../lib/inference-history-storage";
import type {
  InferenceConnectionStatus,
  InferenceHistoryRow,
  TextClassificationInferenceResult,
} from "../../lib/inference-types";
import type { MlJobRecord } from "../../mock/types";
import type { MlModelArtifactRef } from "../../lib/evaluation-types";

interface RunArgs {
  inputText: string;
  exampleId?: string;
}

export function useTextClassificationInference(
  job: MlJobRecord,
  artifact: MlModelArtifactRef,
  connectionConfigured: boolean,
) {
  const [history, setHistory] = useState<InferenceHistoryRow[]>([]);
  const [activeResult, setActiveResult] = useState<TextClassificationInferenceResult | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<InferenceConnectionStatus>(
    connectionConfigured ? "ready" : "not_connected",
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  useEffect(() => {
    setHistory(readInferenceHistory(job.id));
    return subscribeInferenceHistory(job.id, () => {
      setHistory(readInferenceHistory(job.id));
    });
  }, [job.id]);

  useEffect(() => {
    if (connectionConfigured) {
      setConnectionStatus((prev) => (prev === "processing" ? prev : "ready"));
    } else {
      setConnectionStatus("not_connected");
    }
  }, [connectionConfigured]);

  const runInference = useCallback(
    async ({ inputText, exampleId }: RunArgs) => {
      const trimmed = inputText.trim();
      if (!trimmed) {
        setValidationError("selectSample");
        return;
      }
      if (!connectionConfigured) {
        setRunError("not_connected");
        setConnectionStatus("not_connected");
        return;
      }

      setValidationError(null);
      setRunError(null);
      setConnectionStatus("processing");

      const example = exampleId ? getSupportTextExampleById(exampleId) : undefined;

      try {
        const response = await fetch(`/api/ml-service/jobs/${encodeURIComponent(job.id)}/evaluate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            task: "text-classification",
            inputText: trimmed,
            exampleId,
            artifactId: artifact.id,
            artifactName: artifact.name,
            jobStatus: job.status,
            jobConfig: {
              codeTemplateId: job.config.codeTemplateId,
              trainingDatasetId: job.config.trainingDatasetId,
              evaluationDatasetId: job.config.evaluationDatasetId,
              validationDatasetId: job.config.validationDatasetId,
            },
          }),
        });

        const payload = (await response.json()) as {
          ok?: boolean;
          error?: string;
          message?: string;
          result?: TextClassificationInferenceResult;
        };

        if (!response.ok || !payload.ok || !payload.result) {
          const code = payload.error ?? "provider_error";
          setRunError(code);
          setConnectionStatus("failed");
          const failed: TextClassificationInferenceResult = {
            kind: "text-classification",
            requestId: `failed-${Date.now().toString(36)}`,
            predictedCategory: "",
            modelId: "",
            modelSource: "external_provider",
            artifactName: artifact.name,
            responseTimeMs: 0,
            status: "failed",
            errorMessage: payload.message ?? code,
            inputPreview: trimmed.slice(0, 120),
            exampleId,
            expectedCategory: example?.expectedCategory,
            evaluatedAt: new Date().toISOString(),
          };
          setActiveResult(failed);
          return;
        }

        const result = payload.result;
        setActiveResult(result);
        setConnectionStatus("completed");
        const row: InferenceHistoryRow = {
          id: result.requestId,
          evaluatedAt: result.evaluatedAt,
          inputPreview: result.inputPreview,
          predictedCategory: result.predictedCategory,
          responseTimeMs: result.responseTimeMs,
          status: result.status,
          result,
        };
        appendInferenceHistory(job.id, row);
        setHistory(readInferenceHistory(job.id));
      } catch {
        setRunError("network_error");
        setConnectionStatus("failed");
      }
    },
    [artifact.id, artifact.name, connectionConfigured, job],
  );

  const replayHistory = useCallback((row: InferenceHistoryRow) => {
    setActiveResult(row.result);
    setRunError(null);
    setConnectionStatus(row.status === "completed" ? "completed" : "failed");
  }, []);

  const clearHistory = useCallback(() => {
    clearInferenceHistory(job.id);
    setHistory([]);
  }, [job.id]);

  return {
    history,
    activeResult,
    connectionStatus,
    validationError,
    runError,
    runInference,
    replayHistory,
    clearHistory,
    setActiveResult,
  };
}