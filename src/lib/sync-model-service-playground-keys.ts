import { registerDemoApiKey } from "@/lib/demo-deployment-api-key";
import {
  cacheDeploymentApiKeySecret,
  DEMO_SEED_PLATFORM_API_KEY,
} from "@/lib/deployment-api-key-secret-cache";

export interface DeploymentKeyTarget {
  id: string;
  associatedApiKeyIds?: string[];
}

/** Registers platform-style keys so Playground validation accepts GITEX_sk paste. */
export async function registerModelServicePlaygroundSecret(
  deploymentId: string,
  secret: string,
): Promise<void> {
  cacheDeploymentApiKeySecret(deploymentId, secret);
  await registerDemoApiKey("model-service", deploymentId, secret);
}

export async function syncSeedModelServicePlaygroundKeys(
  deployments: DeploymentKeyTarget[],
): Promise<void> {
  await Promise.all(
    deployments
      .filter((dep) => (dep.associatedApiKeyIds?.length ?? 0) > 0)
      .map((dep) =>
        registerModelServicePlaygroundSecret(dep.id, DEMO_SEED_PLATFORM_API_KEY),
      ),
  );
}

export async function registerSecretForDeploymentsUsingApiKey(
  deployments: DeploymentKeyTarget[],
  apiKeyId: string,
  secret: string,
): Promise<void> {
  const targets = deployments.filter((dep) =>
    dep.associatedApiKeyIds?.includes(apiKeyId),
  );
  await Promise.all(
    targets.map((dep) => registerModelServicePlaygroundSecret(dep.id, secret)),
  );
}