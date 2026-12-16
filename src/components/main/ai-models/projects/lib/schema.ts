import { z } from "zod";

const metadataRowSchema = z.object({
  key: z.string(),
  value: z.string(),
});

export const projectFormSchema = z.object({
  workspaceName: z.string().trim().min(1, "Workspace name is required."),
  displayName: z.string().optional(),
  description: z.string().trim().max(512).optional().or(z.literal("")),
  labelRows: z.array(metadataRowSchema),
  annotationRows: z.array(metadataRowSchema),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;

export const WORKSPACE_WIZARD_STEPS = ["basic", "metadata"] as const;
export type WorkspaceWizardStepId = (typeof WORKSPACE_WIZARD_STEPS)[number];

export const workspaceStepFieldMap: Record<
  WorkspaceWizardStepId,
  (keyof ProjectFormValues)[]
> = {
  basic: ["workspaceName", "displayName", "description"],
  metadata: ["labelRows", "annotationRows"],
};

export type ProjectFormSubmitValues = {
  workspaceName: string;
  displayName?: string;
  description?: string;
  labels: Record<string, string>;
  annotations: Record<string, string>;
};