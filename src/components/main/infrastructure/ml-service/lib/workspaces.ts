import { MOCK_TENANT } from "@/components/main/ai-models/deployments/mock/tenant";
import { SEED_PROJECTS } from "@/components/main/ai-models/projects/mock/seed";

/** Workspace labels available when creating an ML job. */
export function listMlWorkspaceOptions(): string[] {
  const fromTenant = MOCK_TENANT.projects.map((p) => p.name);
  const fromProjects = SEED_PROJECTS.map((p) => p.workspaceName);
  return [...new Set([...fromTenant, ...fromProjects])].sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" }),
  );
}