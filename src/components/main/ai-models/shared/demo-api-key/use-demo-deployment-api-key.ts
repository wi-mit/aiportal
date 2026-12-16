"use client";

import {
  generateDemoApiKeyValue,
  getDemoApiKeyRegistration,
  registerDemoApiKey,
  revokeDemoApiKey,
  subscribeDemoApiKeyStore,
  validateDemoApiKey,
  type DemoKeyValidationResult,
  type DemoResourceType,
} from "@/lib/demo-deployment-api-key";
import { useCallback, useEffect, useState } from "react";

export function useDemoDeploymentApiKey(
  resourceType: DemoResourceType,
  deploymentId: string,
) {
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeDemoApiKeyStore(() => setTick((n) => n + 1));
  }, []);

  const registration = getDemoApiKeyRegistration(resourceType, deploymentId);

  const generate = useCallback(async () => {
    const secret = generateDemoApiKeyValue();
    const reg = await registerDemoApiKey(resourceType, deploymentId, secret);
    return { secret, registration: reg };
  }, [deploymentId, resourceType]);

  const regenerate = useCallback(async () => {
    return generate();
  }, [generate]);

  const revoke = useCallback(() => {
    return revokeDemoApiKey(resourceType, deploymentId);
  }, [deploymentId, resourceType]);

  const validate = useCallback(
    async (raw: string): Promise<DemoKeyValidationResult> => {
      return validateDemoApiKey(resourceType, deploymentId, raw);
    },
    [deploymentId, resourceType],
  );

  return {
    registration,
    generate,
    regenerate,
    revoke,
    validate,
    hasActiveKey: registration?.status === "active",
  };
}