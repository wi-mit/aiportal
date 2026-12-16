import type { MlEvaluationTask } from "./evaluation-types";
import { primaryDatasetId } from "./evaluation-eligibility";
import type { MlJobRecord } from "../mock/types";
import { CUSTOMER_SUPPORT_TEXT_DATASET_ID } from "./support-text-examples";

export type MlEvaluateWorkspaceId =
  | "text-classification-live"
  | "text-classification-legacy"
  | "image-classification"
  | "text-generation"
  | "fraud-detection"
  | "dataset-evaluation"
  | "unsupported";

export function resolveEvaluateWorkspace(job: MlJobRecord, task: MlEvaluationTask): MlEvaluateWorkspaceId {
  const datasetId = primaryDatasetId(job);

  if (task === "text-classification") {
    if (datasetId === CUSTOMER_SUPPORT_TEXT_DATASET_ID) {
      return "text-classification-live";
    }
    return "text-classification-legacy";
  }
  if (task === "image-classification") {
    return "unsupported";
  }
  if (task === "text-generation") {
    return "text-generation";
  }
  if (task === "fraud-detection") {
    return "fraud-detection";
  }
  if (task === "dataset-evaluation") {
    return "dataset-evaluation";
  }
  return "unsupported";
}

export function workspaceRequiresPreparedSamples(workspace: MlEvaluateWorkspaceId): boolean {
  return (
    workspace === "text-classification-legacy" ||
    workspace === "fraud-detection" ||
    workspace === "text-generation"
  );
}

export function workspaceSupportsLiveInference(workspace: MlEvaluateWorkspaceId): boolean {
  return workspace === "text-classification-live" || workspace === "text-generation";
}

/** Same 3-column chat playground shell as Model Service deployments. */
export function usesMlChatPlayground(workspace: MlEvaluateWorkspaceId): boolean {
  return (
    workspace === "text-classification-live" ||
    workspace === "text-classification-legacy" ||
    workspace === "text-generation"
  );
}