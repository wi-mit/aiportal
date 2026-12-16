import type { HarnessId } from "../mock/harness-catalog";
import type { AccessPrincipal } from "./principal-picker-types";

export interface HarnessConfigModel {
  modelId: string;
  sla: string;
  role?: string;
  judge?: boolean;
  outputRatePerMillion: number;
  quotaPrincipals: AccessPrincipal[];
  quotaOutputTokens: number;
}

export interface HarnessConfigInput {
  endpointName: string;
  compartmentId: string;
  harnessId: HarnessId;
  modelIds: string[];
  models?: HarnessConfigModel[];
  strategy?: string;
  sla?: string;
  authMode: "api-key" | "local" | "saml" | "oidc";
  fqdn?: string;
  port?: number;
  securityGroupId?: string;
  vcnId?: string;
  subnetId?: string;
  /** `key=value` strings. */
  tags?: string[];
  apiKeyPrincipals?: AccessPrincipal[];
  profileSessionCount?: number;
  profiling?: { mode: string; scheduledAt?: string };
}

export function buildHarnessConfigJson(input: HarnessConfigInput): string {
  const payload = {
    apiVersion: "aiportal/v1",
    kind: "HarnessDeployment",
    metadata: {
      name: input.endpointName,
      compartment: input.compartmentId,
      tags: Object.fromEntries(
        (input.tags ?? []).map((tag) => {
          const [key, ...rest] = tag.split("=");
          return [key, rest.join("=")];
        }),
      ),
    },
    spec: {
      harness: input.harnessId,
      ...(input.strategy ? { strategy: input.strategy } : {}),
      models: input.models
        ? input.models.map((m) => ({
            id: m.modelId,
            sla: m.sla,
            ...(m.role ? { role: m.role } : {}),
            ...(m.judge ? { judge: true } : {}),
            pricing: { currency: "AED", outputPerMillion: m.outputRatePerMillion },
            quota:
              m.quotaPrincipals.length > 0 || m.quotaOutputTokens > 0
                ? {
                    outputTokensPerMonth: m.quotaOutputTokens || null,
                    principals: m.quotaPrincipals.map((p) => ({ kind: p.kind, id: p.id })),
                  }
                : null,
          }))
        : input.modelIds,
      ...(input.models ? {} : { sla: input.sla ?? "best-effort" }),
      profile: {
        sessions: input.profileSessionCount ?? 0,
        ...(input.profiling ? { run: input.profiling } : {}),
      },
      networking: {
        fqdn: input.fqdn || null,
        port: input.port ?? 443,
        vcnId: input.vcnId || null,
        subnetId: input.subnetId || null,
        securityGroupId: input.securityGroupId || null,
      },
      auth: {
        mode: input.authMode,
        principals:
          input.authMode === "api-key"
            ? (input.apiKeyPrincipals ?? []).map((p) => ({
                kind: p.kind,
                id: p.id,
              }))
            : [],
      },
    },
  };
  return JSON.stringify(payload, null, 2);
}
