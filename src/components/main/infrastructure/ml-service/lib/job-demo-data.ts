import type { MlJobRecord } from "../mock/types";
import { getMlSampleDataset } from "./sample-datasets";

export interface MlDemoLogLine {
  timestamp: string;
  severity: "info" | "warning" | "error";
  source: string;
  message: string;
}

export function getMlJobDemoLogs(job: MlJobRecord): MlDemoLogLine[] {
  const base = job.createdAt;
  const lines: MlDemoLogLine[] = [
    {
      timestamp: base,
      severity: "info",
      source: "ml-controller",
      message: "Job configuration accepted.",
    },
    {
      timestamp: base,
      severity: "info",
      source: "environment",
      message: `Environment ${job.config.environmentId} selected.`,
    },
  ];
  if (job.status === "failed" && job.failureMessage) {
    lines.push({
      timestamp: job.completedAt ?? base,
      severity: "error",
      source: "trainer",
      message: job.failureMessage,
    });
    return lines;
  }
  if (job.status === "completed" || job.status === "running") {
    lines.push(
      {
        timestamp: job.startedAt ?? base,
        severity: "info",
        source: "compute",
        message: "Compute resources prepared.",
      },
      {
        timestamp: job.startedAt ?? base,
        severity: "info",
        source: "trainer",
        message: "Training loop started.",
      },
    );
  }
  if (job.status === "completed") {
    lines.push({
      timestamp: job.completedAt ?? base,
      severity: "info",
      source: "artifacts",
      message: "Outputs saved to configured destination.",
    });
  }
  return lines;
}

/** Deterministic loss curve for charts (sample snapshot). */
export function getMlJobLossSeries(job: MlJobRecord): number[] {
  const seed = job.id.length + (job.config.runtime.epochs ?? 10);
  const points = job.config.runtime.epochs ?? 12;
  return Array.from({ length: points }, (_, i) => {
    const t = i / Math.max(1, points - 1);
    return Number((1.2 * Math.exp(-2.4 * t) + 0.08 + (seed % 7) * 0.005).toFixed(4));
  });
}

export function getMlJobTaskCategory(job: MlJobRecord) {
  const dsId =
    job.config.trainingDatasetId ?? job.config.evaluationDatasetId ?? "";
  return getMlSampleDataset(dsId)?.taskCategory ?? "text";
}

export function getMlJobArtifacts(job: MlJobRecord) {
  if (job.status !== "completed" && job.status !== "stopped") {
    return [];
  }
  return [
    {
      name: `${job.name}-checkpoint`,
      type: "Model checkpoint",
      size: "1.2 GB",
      location: job.config.outputDirectory ?? "/outputs",
    },
    {
      name: `${job.name}-metrics.json`,
      type: "Training metrics",
      size: "24 KB",
      location: job.config.outputDirectory ?? "/outputs",
    },
  ];
}