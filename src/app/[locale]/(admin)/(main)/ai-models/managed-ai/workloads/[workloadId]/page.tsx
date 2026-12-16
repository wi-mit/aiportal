import ManagedAiWorkloadDetail from "@/components/main/ai-models/managed-ai/workloads/detail";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.managedAi");
  return { title: t("detail.metaTitle") };
}

export default async function Page({ params }: { params: Promise<{ workloadId: string }> }) {
  const { workloadId } = await params;
  return <ManagedAiWorkloadDetail workloadId={workloadId} />;
}
