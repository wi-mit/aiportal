import type { AiCloudServiceId } from "@/components/common/ai-cloud-service-icons";

export type { AiCloudServiceId };

export type AiCloudServiceItem = {
  id: AiCloudServiceId;
  href: string;
};

export const AI_CLOUD_SERVICES: AiCloudServiceItem[] = [
  { id: "gpu", href: "/infrastructure/gpu-instances" },
  { id: "models", href: "/ai-models" },
  { id: "notebooks", href: "/ai-models/notebooks" },
  { id: "modelServing", href: "/ai-models/agentic-harness" },
  { id: "managedAi", href: "/ai-models/managed-ai" },
  { id: "admin", href: "/profile" },
];