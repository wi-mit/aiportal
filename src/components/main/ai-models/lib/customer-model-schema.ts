import { z } from "zod";

const slugField = z
  .string()
  .min(3, "Must be at least 3 characters")
  .max(48)
  .regex(
    /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/,
    "Use lowercase letters, numbers, and hyphens",
  );

export const customerModelWizardSchema = z.object({
  displayName: z.string().min(3).max(64),
  identifier: slugField,
  description: z.string().max(500).optional(),
  category: z.string().min(1, "Category is required"),
  sourceType: z.enum(["huggingface", "ngc", "storage"]),
  sourceReference: z.string().min(3).max(200),
  revision: z.string().max(64).optional(),
  visibility: z.enum(["organization-private", "organization-shared"]),
  capabilities: z.array(z.string()).min(1, "Select at least one capability"),
  inputModalities: z.array(z.string()).min(1),
  outputModalities: z.array(z.string()).min(1),
  contextWindow: z.number().int().positive().optional(),
  maxOutputTokens: z.number().int().positive().optional(),
});

export type CustomerModelWizardSchema = z.infer<typeof customerModelWizardSchema>;

export type CustomerModelWizardStepId = "identity" | "source" | "capabilities";

export const customerModelStepFieldMap: Record<
  CustomerModelWizardStepId,
  (keyof CustomerModelWizardSchema)[]
> = {
  identity: ["displayName", "identifier", "description", "category"],
  source: ["sourceType", "sourceReference", "revision", "visibility"],
  capabilities: [
    "capabilities",
    "inputModalities",
    "outputModalities",
    "contextWindow",
    "maxOutputTokens",
  ],
};

export function getDefaultCustomerModelValues(): CustomerModelWizardSchema {
  return {
    displayName: "",
    identifier: "",
    description: "",
    category: "Chat / Language Model",
    sourceType: "huggingface",
    sourceReference: "",
    revision: "main",
    visibility: "organization-private",
    capabilities: ["chat"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    contextWindow: 8192,
    maxOutputTokens: 2048,
  };
}