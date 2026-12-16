export type ModelOwnership = "PLATFORM" | "CUSTOMER";

export type ModelRegistrationStatus =
  | "DRAFT"
  | "PENDING_VALIDATION"
  | "READY"
  | "FAILED"
  | "RESTRICTED"
  | "ARCHIVED";

export type CustomerModelSourceType =
  | "huggingface"
  | "ngc"
  | "storage";

export interface CustomerModelRecord {
  id: string;
  organizationId: string;
  ownership: "CUSTOMER";
  displayName: string;
  identifier: string;
  description?: string;
  category: string;
  sourceType: CustomerModelSourceType;
  sourceReference: string;
  revision?: string;
  visibility: "organization-private" | "organization-shared";
  capabilities: string[];
  inputModalities: string[];
  outputModalities: string[];
  contextWindow?: number;
  maxOutputTokens?: number;
  status: ModelRegistrationStatus;
  createdAt: string;
  updatedAt: string;
}