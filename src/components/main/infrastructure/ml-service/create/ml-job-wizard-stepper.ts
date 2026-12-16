import { ML_JOB_WIZARD_STEPS, type MlJobWizardStepId } from "../lib/schema";

export interface MlJobStepperStep {
  id: MlJobWizardStepId;
  number: number;
  label: string;
}

export function buildMlJobWizardSteps(
  labelForStep: (id: MlJobWizardStepId) => string,
): MlJobStepperStep[] {
  return ML_JOB_WIZARD_STEPS.map((id, index) => ({
    id,
    number: index + 1,
    label: labelForStep(id),
  }));
}