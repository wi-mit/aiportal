import type { NotebookProject } from "../mock/types";

export type PlatformWorkspacePayload = {
  name: string;
  displayName?: string;
  description?: string;
  labels?: Record<string, string>;
  annotations?: Record<string, string>;
  project?: string;
};

export function toWorkspaceCreatePayload(project: NotebookProject): PlatformWorkspacePayload {
  return {
    name: project.workspaceName,
    displayName: project.displayName,
    description: project.description,
    labels: project.labels,
    annotations: project.annotations,
    project: project.parentProjectRef,
  };
}

export function toWorkspaceUpdatePayload(
  project: Pick<NotebookProject, "displayName" | "description" | "labels" | "annotations">,
): Partial<PlatformWorkspacePayload> {
  return {
    displayName: project.displayName,
    description: project.description,
    labels: project.labels,
    annotations: project.annotations,
  };
}