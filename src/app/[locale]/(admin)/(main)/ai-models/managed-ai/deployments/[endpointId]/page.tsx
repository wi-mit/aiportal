import ManagedAiEndpointDetailsPage from "@/components/main/ai-models/managed-ai/deployments/details";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.managedAi.endpointDetail");
  return { title: t("metaTitle") };
}

export default async function Page({ params }: { params: Promise<{ endpointId: string }> }) {
  const { endpointId } = await params;
  return <ManagedAiEndpointDetailsPage endpointId={endpointId} />;
}