import type { MockTenant } from "./types";

export const MOCK_TENANT: MockTenant = {
  organizationId: "org-gitex-001",
  organizationName: "Customer LLC",
  projects: [
    { id: "GITEX Production", name: "GITEX Production" },
    { id: "ml-sandbox", name: "ML Sandbox" },
    { id: "prod-assistants", name: "Production Assistants" },
  ],
};
