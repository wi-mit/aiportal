import { loadPersistedProjects } from "@/components/main/ai-models/projects/lib/storage";
import type { ApprovalApproverRef } from "./types";

const DEMO_REQUESTER = {
  name: "customer1",
  email: "customer1@defitech.ae",
};

const DEMO_APPLICATION_OWNER = {
  name: "Application Owner",
  email: "app-owner@gitex.defitech.ae",
};

const DEMO_LINE_MANAGER = {
  name: "Line Manager",
  email: "line-manager@gitex.defitech.ae",
};

export function resolveRequesterIdentity() {
  return DEMO_REQUESTER;
}

export function resolveApprovers(projectId?: string): ApprovalApproverRef[] {
  const projects = loadPersistedProjects();
  const project = projectId ? projects.find((p) => p.id === projectId) : undefined;
  const ownerName =
    project?.displayName ?? project?.workspaceName ?? project?.name ?? "Workspace";

  return [
    {
      role: "application_owner",
      name: `${ownerName} · ${DEMO_APPLICATION_OWNER.name}`,
      email: DEMO_APPLICATION_OWNER.email,
    },
    {
      role: "line_manager",
      name: DEMO_LINE_MANAGER.name,
      email: DEMO_LINE_MANAGER.email,
    },
  ];
}