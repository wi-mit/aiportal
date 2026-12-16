import { NOTEBOOK_WIZARD_STEPS, type NotebookWizardStepId } from "../lib/schema";

export type NotebookStepperStep = {
  id: NotebookWizardStepId;
  label: string;
  number: number;
};

export function buildNotebookWizardSteps(
  labelForStep: (id: NotebookWizardStepId) => string,
): NotebookStepperStep[] {
  return NOTEBOOK_WIZARD_STEPS.map((id, index) => ({
    id,
    number: index + 1,
    label: labelForStep(id),
  }));
}