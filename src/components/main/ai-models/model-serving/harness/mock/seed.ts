import type { HarnessDeploymentRecord } from "./types";

export const SEED_HARNESS_DEPLOYMENTS: HarnessDeploymentRecord[] = [
  {
    id: "har-dep-seed-chat",
    name: "chat-assist-prod",
    compartmentLabel: "GITEX Production",
    workspaceId: "proj-ai-research",
    harnessId: "chat-internet",
    modelIds: ["deepseek-v4-1-flash", "glm-5-3-flash"],
    models: [
      {
        modelId: "deepseek-v4-1-flash",
        sla: "30s",
        quotaPrincipals: [],
        quotaOutputTokens: 0,
        outputRatePerMillion: 0,
      },
      {
        modelId: "glm-5-3-flash",
        sla: "best-effort",
        quotaPrincipals: [],
        quotaOutputTokens: 0,
        outputRatePerMillion: 0,
      },
    ],
    sla: "30s",
    authMode: "api-key",
    fqdn: "chat-assist-prod.aiportal.local",
    port: 443,
    endpointUrl: "https://chat-assist-prod.aiportal.local/v1/chat",
    status: "running",
    createdAt: "2026-03-01T10:00:00.000Z",
    configJson: "{}",
    monthlyChargeAed: 0,
    tags: ["env=production"],
    profileSessionCount: 3,
    monitoringSeed: 7,
  },
];
