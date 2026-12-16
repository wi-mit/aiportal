"use client";

import type { MlEvaluationTask } from "../../lib/evaluation-types";
import { evaluationTaskLabelKey } from "../../lib/evaluation-eligibility";
import { resolveEvaluateWorkspace } from "../../lib/evaluation-task-registry";
import type { MlJobRecord } from "../../mock/types";
import { useTranslations } from "next-intl";
import TaskEvalInteractive from "./task-eval-interactive";
import type { DemoEvaluationResult, DemoEvaluationSample } from "../../lib/evaluation-types";
import type { MlModelArtifactRef } from "../../lib/evaluation-types";

interface EvaluateWorkspaceProps {
  job: MlJobRecord;
  task: MlEvaluationTask;
  artifact: MlModelArtifactRef;
  samples: DemoEvaluationSample[];
  fixtureResult: DemoEvaluationResult | null;
  fixtureRunning: boolean;
  fixtureValidationError: string | null;
  onRunFixture: (sampleId: string) => void;
}

export default function EvaluateWorkspace({
  job,
  task,
  artifact,
  samples,
  fixtureResult,
  fixtureRunning,
  fixtureValidationError,
  onRunFixture,
}: EvaluateWorkspaceProps) {
  const t = useTranslations("mlService.details.evaluate");
  const workspace = resolveEvaluateWorkspace(job, task);
  const taskLabel = t(`tasks.${evaluationTaskLabelKey(task)}`);

  return (
    <TaskEvalInteractive
      task={task}
      samples={samples}
      activeResult={fixtureResult}
      running={fixtureRunning}
      validationError={fixtureValidationError}
      onRun={onRunFixture}
    />
  );
}