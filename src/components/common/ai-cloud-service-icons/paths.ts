import type { AiCloudServiceId } from "./types";

const AI_CLOUD_SERVICES_ICON_BASE = "/images/ai-cloud-services";

/** Figma service glyphs (`public/images/ai-cloud-services`). */
export const AI_CLOUD_SERVICE_ICON_PATHS = {
  gpu: `${AI_CLOUD_SERVICES_ICON_BASE}/gpu.png`,
  models: `${AI_CLOUD_SERVICES_ICON_BASE}/models.png`,
  notebooks: `${AI_CLOUD_SERVICES_ICON_BASE}/notebooks.png`,
  modelServing: `${AI_CLOUD_SERVICES_ICON_BASE}/model-serving.png`,
  managedAi: `${AI_CLOUD_SERVICES_ICON_BASE}/managed-ai.png`,
  admin: `${AI_CLOUD_SERVICES_ICON_BASE}/admin.png`,
} as const satisfies Record<AiCloudServiceId, string>;

export function getAiCloudServiceIconPath(id: AiCloudServiceId): string {
  return AI_CLOUD_SERVICE_ICON_PATHS[id];
}