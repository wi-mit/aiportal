import type { AiModel, CatalogAvailabilityFilter, CatalogCategoryFilter } from "../mock/types";

const PHASE2_SEGMENTS = new Set([
  "playground",
  "deployments",
  "endpoints",
  "api-keys",
  "usage",
  "budgets",
  "my-models",
]);

export function isModelDetailsPath(pathname: string): boolean {
  if (pathname === "/ai-models") {
    return false;
  }
  const match = pathname.match(/^\/ai-models\/([^/]+)$/);
  if (!match) {
    return false;
  }
  return !PHASE2_SEGMENTS.has(match[1]);
}

export function capabilityMatchesCategory(
  model: AiModel,
  category: CatalogCategoryFilter,
): boolean {
  if (category === "all") {
    return true;
  }
  if (category === "chat") {
    return model.capabilities.includes("chat");
  }
  if (category === "text-generation") {
    return model.capabilities.includes("text-generation");
  }
  if (category === "image-generation") {
    return model.capabilities.includes("image-generation");
  }
  if (category === "vision") {
    return model.capabilities.includes("vision");
  }
  if (category === "embeddings") {
    return model.capabilities.includes("embeddings");
  }
  return true;
}

export function matchesAvailabilityFilter(
  model: AiModel,
  filter: CatalogAvailabilityFilter,
): boolean {
  if (filter === "all") {
    return true;
  }
  if (filter === "shared") {
    return model.sharedInferenceAvailable;
  }
  if (filter === "dedicated") {
    return model.dedicatedDeploymentSupported;
  }
  if (filter === "unavailable") {
    return model.availabilityStatus === "temporarily-unavailable";
  }
  if (filter === "restricted") {
    return model.availabilityStatus === "restricted";
  }
  return true;
}

export function formatModalities(modalities: string[]): string {
  return modalities.map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(", ");
}

export function canTryModel(model: AiModel): boolean {
  return (
    model.sharedInferenceAvailable && model.availabilityStatus === "ready"
  );
}

export function canDeployModel(model: AiModel): boolean {
  return (
    model.dedicatedDeploymentSupported && model.availabilityStatus !== "temporarily-unavailable"
  );
}
