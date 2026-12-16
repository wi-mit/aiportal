"use client";

import { useCallback, useEffect, useState } from "react";
import { getDemoSampleById } from "../../lib/evaluation-fixtures";
import type { MlModelArtifactRef } from "../../lib/evaluation-types";
import type { DemoEvaluationResult, MlEvaluationTask } from "../../lib/evaluation-types";
import {
  appendDemoEvaluationHistory,
  clearDemoEvaluationHistory,
  readDemoEvaluationHistory,
  subscribeDemoEvaluationHistory,
} from "../../lib/evaluation-history-storage";
import { useMlJobsStore } from "../../hooks/use-ml-jobs-store";

function reducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function resultFromSample(
  sampleId: string,
  artifact: MlModelArtifactRef,
  task: MlEvaluationTask,
): DemoEvaluationResult | null {
  const sample = getDemoSampleById(sampleId);
  if (!sample || sample.task !== task) {
    return null;
  }
  const evaluatedAt = new Date().toISOString();
  const id = `eval-${Date.now().toString(36)}`;
  const base = {
    id,
    sampleId: sample.id,
    sampleTitle: sample.title,
    artifactId: artifact.id,
    artifactName: artifact.name,
    task: sample.task,
    predictedLabel: sample.predictedLabel,
    expectedLabel: sample.expectedLabel,
    confidence: sample.confidence,
    classScores: sample.classScores,
    isMatch: sample.isMatch,
    fraudRiskPercent: sample.fraudRiskPercent,
    fraudRiskCategory: sample.fraudRiskCategory,
    fraudExplanation: sample.fraudExplanation,
    simulatedDurationMs: sample.simulatedDurationMs,
    source: "demo-fixture" as const,
    evaluatedAt,
  };
  if (sample.task === "text-generation" && "prompt" in sample.input) {
    return {
      ...base,
      llmPrompt: sample.input.prompt,
      baseModelResponse: sample.input.baseModelResponse,
      fineTunedResponse: sample.input.fineTunedResponse,
    };
  }
  return base;
}

export function useDemoEvaluation(
  jobId: string,
  artifact: MlModelArtifactRef | null,
  task: MlEvaluationTask,
) {
  const { appendActivity } = useMlJobsStore();
  const [history, setHistory] = useState<DemoEvaluationResult[]>([]);
  const [activeResult, setActiveResult] = useState<DemoEvaluationResult | null>(null);
  const [phase, setPhase] = useState<"idle" | "running" | "error">("idle");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setHistory(readDemoEvaluationHistory(jobId));
    return subscribeDemoEvaluationHistory(() => {
      setHistory(readDemoEvaluationHistory(jobId));
    });
  }, [jobId]);

  const runEvaluation = useCallback(
    async (sampleId: string) => {
      if (phase === "running") {
        return;
      }
      if (!artifact) {
        setValidationError("noArtifact");
        return;
      }
      const sample = getDemoSampleById(sampleId);
      if (!sample) {
        setValidationError("invalidSample");
        return;
      }
      setValidationError(null);
      setPhase("running");
      const delay = reducedMotion() ? 80 : sample.simulatedDurationMs;
      await new Promise((r) => window.setTimeout(r, delay));
      const result = resultFromSample(sampleId, artifact, task);
      if (!result) {
        setPhase("error");
        setValidationError("invalidSample");
        return;
      }
      setActiveResult(result);
      const nextHistory = appendDemoEvaluationHistory(jobId, result);
      setHistory(nextHistory);
      const input = sample.input;
      const fileLabel =
        sample.task === "image-classification" && "fileName" in input
          ? input.fileName
          : sample.title;
      appendActivity(jobId, {
        type: "demo_evaluation",
        summary: `Evaluation completed for ${fileLabel}`,
        detail: `Artifact ${artifact.name}; test asset ${sample.id}.`,
      });
      setPhase("idle");
    },
    [appendActivity, artifact, jobId, phase, task],
  );

  const replayHistory = useCallback((entry: DemoEvaluationResult) => {
    setActiveResult(entry);
    setValidationError(null);
  }, []);

  const clearHistory = useCallback(() => {
    clearDemoEvaluationHistory(jobId);
    setHistory([]);
    setActiveResult(null);
  }, [jobId]);

  return {
    history,
    activeResult,
    phase,
    validationError,
    runEvaluation,
    replayHistory,
    clearHistory,
    setActiveResult,
    setValidationError,
  };
}