"use client";

import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useProjectsStore } from "../hooks/use-projects-store";
import WorkspaceCreationWizard from "./workspace-creation-wizard";

export default function CreateProjectPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");
  const { createProject, isWorkspaceNameTaken } = useProjectsStore();
  const [submitting, setSubmitting] = useState(false);

  return (
    <WorkspaceCreationWizard
      mode="create"
      submitting={submitting}
      isWorkspaceNameTaken={isWorkspaceNameTaken}
      onCancel={() => router.push("/ai-models/projects")}
      onComplete={(values) => {
        setSubmitting(true);
        const record = createProject(values);
        setSubmitting(false);
        if (!record) {
          return;
        }
        if (returnTo) {
          const href = returnTo.includes("?")
            ? `${returnTo}&projectId=${record.id}`
            : `${returnTo}?projectId=${record.id}`;
          router.push(href);
          return;
        }
        router.push(`/ai-models/projects/${record.id}`);
      }}
    />
  );
}