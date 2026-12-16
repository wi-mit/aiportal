import type { ApiKeyRecord } from "./types";

export const SEED_API_KEYS: ApiKeyRecord[] = [
  {
    id: "api-key-seed-user1",
    name: "user1-api-key",
    maskedKey: "GITEX_sk_d••••abcd",
    projectId: "GITEX Production",
    scope: "project",
    allowedModelIds: [
      "qwen3-8-flash-next",
      "jais-2-70b",
      "deepseek-v4-1-flash",
    ],
    allowedEndpointIds: [
      "mdl-ep-seed-chat",
      "mdl-ep-seed-jais",
      "mdl-ep-seed-deepseek",
    ],
    createdAt: "2025-11-01T08:00:00.000Z",
    expiresAt: null,
    lastUsedAt: null,
    status: "active",
    description: "Playground credential",
  },
];