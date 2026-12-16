export type RateLimitScope =
  | "API_KEY"
  | "USER"
  | "ORGANIZATION"
  | "TIER"
  | "GROUP"
  | "ROLE"
  | "ATTRIBUTE";

export interface RateLimitRule {
  id: string;
  scope: RateLimitScope;
  enabled: boolean;
  subjectId?: string;
  requestsPerMinute?: number;
  tokensPerMinute?: number;
  requestsPerDay?: number;
  maxConcurrentRequests?: number;
}

export interface DeploymentRateLimitPolicy {
  id: string;
  deploymentId: string;
  rules: RateLimitRule[];
  updatedAt: string;
}

export function createDefaultRateLimitRules(): RateLimitRule[] {
  return [
    { id: "rl-api-key", scope: "API_KEY", enabled: false },
    { id: "rl-user", scope: "USER", enabled: false },
    { id: "rl-org", scope: "ORGANIZATION", enabled: false },
    { id: "rl-tier", scope: "TIER", enabled: false },
  ];
}