import { SEED_PROJECTS } from "../../projects/mock/seed";
import { MOCK_TENANT } from "../mock/tenant";
import type { ModelDeploymentRecord } from "../mock/types";

export function resolveWorkspaceLabel(deployment: ModelDeploymentRecord): string {
  if (deployment.workspaceId) {
    const project = SEED_PROJECTS.find((p) => p.id === deployment.workspaceId);
    if (project) {
      return project.workspaceName;
    }
  }
  const tenantProject = MOCK_TENANT.projects.find((p) => p.id === deployment.projectId);
  return tenantProject?.name ?? deployment.projectId;
}

export function resolveServiceSku(modelId: string, providerId?: string): string {
  const prefix = providerId ?? "platform";
  return `${prefix}/${modelId}`;
}