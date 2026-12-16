export const ML_JOB_WIZARD_FIELD_IDS = {
  name: "ml-job-field-name",
  compartmentId: "ml-job-field-compartment",
} as const;

export function anchorMlJobWizardField(fieldId: string) {
  const el = document.getElementById(fieldId);
  el?.scrollIntoView({ behavior: "smooth", block: "center" });
}