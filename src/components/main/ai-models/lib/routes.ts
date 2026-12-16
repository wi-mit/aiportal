const AI_MODELS_SECTIONS = new Set([
  "playground",
  "deployments",
  "endpoints",
  "api-keys",
  "usage",
  "budgets",
  "my-models",
  "notebooks",
  "agentic-harness",
  "managed-ai",
  "overview",
  "projects",
]);

export function isDeploymentsNavActive(pathname: string): boolean {
  return (
    pathname === "/ai-models/deployments" ||
    pathname === "/ai-models/my-models" ||
    pathname.startsWith("/ai-models/deployments/") ||
    pathname.startsWith("/ai-models/my-models/")
  );
}

export function isModelServingNavActive(pathname: string): boolean {
  return (
    pathname === "/ai-models/agentic-harness" ||
    pathname.startsWith("/ai-models/agentic-harness/")
  );
}

export function isEndpointsNavActive(pathname: string): boolean {
  return (
    pathname === "/ai-models/endpoints" ||
    pathname.startsWith("/ai-models/endpoints/")
  );
}

export function isAiModelsCatalogActive(pathname: string): boolean {
  if (pathname === "/ai-models") {
    return true;
  }
  const match = pathname.match(/^\/ai-models\/([^/]+)$/);
  if (!match) {
    return false;
  }
  return !AI_MODELS_SECTIONS.has(match[1]);
}

export function isAiModelsPlaygroundActive(pathname: string): boolean {
  return pathname === "/ai-models/playground";
}

export function isAiModelsSectionActive(
  pathname: string,
  section: string,
): boolean {
  if (section === "endpoints") {
    return isEndpointsNavActive(pathname);
  }
  if (section === "deployments") {
    return isDeploymentsNavActive(pathname);
  }
  return (
    pathname === `/ai-models/${section}` ||
    pathname.startsWith(`/ai-models/${section}/`)
  );
}

export function isAiModelsNavActive(pathname: string): boolean {
  return pathname.startsWith("/ai-models");
}
