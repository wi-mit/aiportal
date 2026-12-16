import ManagedAiProfilingDetails from "@/components/main/ai-models/managed-ai/profiling/details";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.managedAi");
  return { title: t("profilingDetail.metaTitle") };
}

export default async function Page({ params }: { params: Promise<{ runId: string }> }) {
  const { runId } = await params;
  return <ManagedAiProfilingDetails runId={runId} />;
}
