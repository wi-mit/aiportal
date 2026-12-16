"use client";

import SectionCard from "@/components/common/section-card";
import { getDatasetEvaluationReport } from "../../lib/evaluation-fixtures";
import {
  evaluationTaskLabelKey,
  getEligibleSamplesForJob,
  getMlJobModelArtifact,
  primaryDatasetId,
  resolveEvaluateAvailability,
  resolveMlEvaluationTask,
} from "../../lib/evaluation-eligibility";
import { resolveEvaluateWorkspace, usesMlChatPlayground } from "../../lib/evaluation-task-registry";
import type { MlEvaluationTask } from "../../lib/evaluation-types";
import type { MlJobRecord } from "../../mock/types";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import DatasetSummarySection from "./dataset-summary-section";
import DemoHistoryTable from "./demo-history-table";
import EvaluateAvailabilityPanel from "./evaluate-availability";
import EvaluateWorkspace from "./evaluate-workspace";
import MlJobPlaygroundTab from "../playground/ml-job-playground-tab";
import { useDemoEvaluation } from "./use-demo-evaluation";

type DetailsTab = "metrics" | "logs" | "overview" | "artifacts" | "playground" | "activity";

interface MlJobEvaluatePanelProps {
  job: MlJobRecord;
  onNavigateTab: (tab: DetailsTab) => void;
}

export default function MlJobEvaluatePanel({ job, onNavigateTab }: MlJobEvaluatePanelProps) {
  const te = useTranslations("mlService.details.evaluate");

  const task = resolveMlEvaluationTask(job);
  const availability = useMemo(() => resolveEvaluateAvailability(job), [job]);
  const artifactFromJob = getMlJobModelArtifact(job);

  const interactiveTask: MlEvaluationTask | null = useMemo(() => {
    if (availability.kind === "ready") {
      return availability.task;
    }
    if (availability.kind === "stopped_with_artifact") {
      return availability.task;
    }
    return null;
  }, [availability]);

  const artifact = useMemo(() => {
    if (availability.kind === "ready") {
      return availability.artifact;
    }
    if (availability.kind === "stopped_with_artifact") {
      return availability.artifact;
    }
    return artifactFromJob;
  }, [availability, artifactFromJob]);

  const samples = useMemo(() => {
    if (!interactiveTask) {
      return [];
    }
    return getEligibleSamplesForJob(job, interactiveTask);
  }, [interactiveTask, job]);

  const workspace = interactiveTask ? resolveEvaluateWorkspace(job, interactiveTask) : "unsupported";

  const datasetReport = getDatasetEvaluationReport(primaryDatasetId(job));

  const fixtureEval = useDemoEvaluation(job.id, artifact, interactiveTask ?? "unsupported");

  const showInteractive =
    Boolean(interactiveTask && artifact) &&
    (workspace === "text-classification-live" || samples.length > 0);

  const subtitleKey =
    workspace === "text-classification-live" ? "subtitleTextClassification" : "subtitle";

  const useChatPlayground = usesMlChatPlayground(workspace);

  const useFixtureHistory =
    showInteractive && !useChatPlayground && workspace !== "unsupported";

  return (
    <div className={useChatPlayground ? "pb-2" : "space-y-4 pb-24"}>
      {!showInteractive ? (
        <SectionCard title={te("title")} description={te("subtitle")} compact>
          <EvaluateAvailabilityPanel
            job={job}
            availability={availability}
            onNavigateTab={onNavigateTab}
          />
        </SectionCard>
      ) : useChatPlayground && artifact ? (
        <MlJobPlaygroundTab
          job={job}
          artifact={artifact}
          workspace={workspace}
          samples={samples}
          onNavigateTab={onNavigateTab}
        />
      ) : (
        <SectionCard title={te("title")} description={te(subtitleKey)} compact>
          {interactiveTask && artifact ? (
            <EvaluateWorkspace
              job={job}
              task={interactiveTask}
              artifact={artifact}
              samples={samples}
              fixtureResult={fixtureEval.activeResult}
              fixtureRunning={fixtureEval.phase === "running"}
              fixtureValidationError={fixtureEval.validationError}
              onRunFixture={fixtureEval.runEvaluation}
            />
          ) : null}
        </SectionCard>
      )}

      {datasetReport && !useChatPlayground && (showInteractive || availability.kind === "ready_dataset_only") ? (
        <DatasetSummarySection report={datasetReport} />
      ) : null}

      {useFixtureHistory ? (
        <SectionCard compact title={te("history.sectionTitle")}>
          <DemoHistoryTable
            rows={fixtureEval.history}
            onView={fixtureEval.replayHistory}
            onRunAgain={(sampleId) => void fixtureEval.runEvaluation(sampleId)}
            onClear={fixtureEval.clearHistory}
          />
        </SectionCard>
      ) : null}
    </div>
  );
}