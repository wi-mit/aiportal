"use client";

import { projectPrimaryLabel } from "../lib/display";
import { useRouter } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { useState } from "react";
import { useProjectsStore } from "../hooks/use-projects-store";
import WorkspaceCreationWizard from "../create/workspace-creation-wizard";

export default function EditProjectPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { getProject, updateProject, isWorkspaceNameTaken } = useProjectsStore();
  const project = getProject(projectId);
  const [submitting, setSubmitting] = useState(false);

  if (!project) {
    notFound();
  }

  return (
    <WorkspaceCreationWizard
      mode="edit"
      initial={project}
      editSubtitle={projectPrimaryLabel(project)}
      submitting={submitting}
      isWorkspaceNameTaken={isWorkspaceNameTaken}
      onCancel={() => router.push(`/ai-models/projects/${project.id}`)}
      onComplete={(values) => {
        setSubmitting(true);
        updateProject(projectId, {
          displayName: values.displayName,
          description: values.description,
          labels: values.labels,
          annotations: values.annotations,
        });
        setSubmitting(false);
        router.push(`/ai-models/projects/${projectId}`);
      }}
    />
  );
}