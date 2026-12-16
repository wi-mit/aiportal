import type { CustomerModelRecord } from "../lib/customer-model-types";

export const SEED_CUSTOMER_MODELS: CustomerModelRecord[] = [
  {
    id: "customer-support-ai",
    organizationId: "org-gitex-001",
    ownership: "CUSTOMER",
    displayName: "Customer Support AI",
    identifier: "customer-support-ai",
    description: "Internal support automation model.",
    category: "Chat / Language Model",
    sourceType: "huggingface",
    sourceReference: "organization/customer-support-model",
    revision: "main",
    visibility: "organization-private",
    capabilities: ["chat", "text-generation"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    contextWindow: 8192,
    maxOutputTokens: 2048,
    status: "READY",
    createdAt: "2025-10-01T10:00:00.000Z",
    updatedAt: "2025-11-01T12:00:00.000Z",
  },
];