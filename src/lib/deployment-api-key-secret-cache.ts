/** Session-only cache so API Access can reveal/copy keys generated in this browser session. */

const SESSION_PREFIX = "aiportal:deployment-api-key:";
const LEGACY_SESSION_PREFIX = "nhai:deployment-api-key:";

export const DEMO_SEED_PLATFORM_API_KEY =
  "GITEX_sk_demo_user1_playground_abcd";

export function cacheDeploymentApiKeySecret(deploymentId: string, secret: string): void {
  if (typeof window === "undefined" || !secret.trim()) {
    return;
  }
  try {
    window.sessionStorage.setItem(`${SESSION_PREFIX}${deploymentId}`, secret.trim());
  } catch {
    /* ignore quota */
  }
}

export function getCachedDeploymentApiKeySecret(deploymentId: string): string | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  try {
    return (
      window.sessionStorage.getItem(`${SESSION_PREFIX}${deploymentId}`) ??
      window.sessionStorage.getItem(`${LEGACY_SESSION_PREFIX}${deploymentId}`) ??
      undefined
    );
  } catch {
    return undefined;
  }
}

export function cacheApiKeySecretForDeployments(
  secret: string,
  deploymentIds: string[],
): void {
  for (const id of deploymentIds) {
    cacheDeploymentApiKeySecret(id, secret);
  }
}