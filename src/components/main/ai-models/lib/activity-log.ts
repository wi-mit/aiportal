export type AiActivityEventType =
  | "model-added"
  | "model-updated"
  | "deployment-created"
  | "deployment-running"
  | "deployment-failed"
  | "api-key-generated"
  | "api-key-revoked"
  | "rate-limits-updated";

export interface AiActivityEvent {
  id: string;
  organizationId: string;
  type: AiActivityEventType;
  title: string;
  resourceName: string;
  resourceId?: string;
  status?: string;
  href?: string;
  createdAt: string;
}

export function createActivityEvent(
  partial: Omit<AiActivityEvent, "id" | "createdAt" | "organizationId">,
): AiActivityEvent {
  return {
    ...partial,
    id: `act-${Date.now().toString(36)}`,
    organizationId: "org-gitex-001",
    createdAt: new Date().toISOString(),
  };
}