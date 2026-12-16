import type { AccessPrincipal } from "./principal-picker-types";
import { getDeploymentScalePreset } from "../mock/deployment-scale-presets";

export interface DeploymentConfigInput {
  endpointName: string;
  compartmentId: string;
  modelId: string;
  modelVersion: string;
  replicas: number;
  inferenceMode: "streaming" | "batch";
  temperature: number;
  deploymentScaleIndex: number;
  fqdn?: string;
  port?: number;
  vcnId?: string;
  subnetId?: string;
  securityGroupId?: string;
  apiKeyPrincipals?: AccessPrincipal[];
  /** `key=value` strings. */
  tags?: string[];
}

export function buildDeploymentConfigJson(input: DeploymentConfigInput): string {
  const scale = getDeploymentScalePreset(input.deploymentScaleIndex);
  const payload = {
    apiVersion: "aiportal/v1",
    kind: "ModelDeployment",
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
      model: { id: input.modelId, version: input.modelVersion },
      replicas: input.replicas,
      inference: {
        mode: input.inferenceMode,
        temperature: input.temperature,
        scalePosition: scale.index,
        limits: {
          maxTokens: scale.maxTokens,
          contextWindow: scale.contextWindow,
        },
      },
      networking: {
        fqdn: input.fqdn || null,
        port: input.port ?? 443,
        vcnId: input.vcnId || null,
        subnetId: input.subnetId || null,
        securityGroupId: input.securityGroupId || null,
      },
      access: {
        apiKeys: (input.apiKeyPrincipals ?? []).map((p) => ({
          principalKind: p.kind,
          principalId: p.id,
        })),
      },
      pricingIllustrative: {
        currency: "AED",
        inputPerMillion: scale.inputPerMillion,
        cachedInputPerMillion: scale.cachedInputPerMillion,
        outputPerMillion: scale.outputPerMillion,
      },
    },
  };
  return JSON.stringify(payload, null, 2);
}