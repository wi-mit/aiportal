import { DEMO_COMPARTMENT_ID } from "@/lib/demo-tenancy";
import type { MlJobFormValues } from "./schema";
import { buildSupportClassifierExampleFormValues } from "./example-support-classifier-form-values";

/** GITEX-ready defaults for the create wizard (customer support text classification). */
export function buildExampleMlJobFormValues(
  compartmentId: string = DEMO_COMPARTMENT_ID,
): MlJobFormValues {
  return buildSupportClassifierExampleFormValues(compartmentId);
}