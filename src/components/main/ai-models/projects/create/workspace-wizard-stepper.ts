import { WORKSPACE_WIZARD_STEPS, type WorkspaceWizardStepId } from "../lib/schema";

export type WorkspaceStepperStep = {
  id: WorkspaceWizardStepId;
  label: string;
  number: number;
};

export function buildWorkspaceWizardSteps(
  labelForStep: (id: WorkspaceWizardStepId) => string,
): WorkspaceStepperStep[] {
  return WORKSPACE_WIZARD_STEPS.map((id, index) => ({
    id,
    number: index + 1,
    label: labelForStep(id),
  }));
}