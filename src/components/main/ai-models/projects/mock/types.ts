export type ProjectStatus = "active" | "archived";
export type WorkspaceSource = "mock" | "platform";

/** Customer workspace record (mock). Parent project ref is internal only. */
export interface NotebookProject {
  id: string;
  /** Technical workspace name (immutable in UI). */
  workspaceName: string;
  displayName?: string;
  /** Legacy v1 friendly name; migrated into displayName when present. */
  name?: string;
  description?: string;
  organizationId: string;
  workspaceId: string;
  parentProjectRef?: string;
  platformWorkspaceRef?: string;
  regionId: string;
  status: ProjectStatus;
  labels: Record<string, string>;
  annotations: Record<string, string>;
  source: WorkspaceSource;
  createdAt: string;
  updatedAt: string;
}