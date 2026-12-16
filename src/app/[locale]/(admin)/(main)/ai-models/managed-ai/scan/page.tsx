import ManagedAiScanPage from "@/components/main/ai-models/managed-ai/scan/scan-page";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.managedAi.scan");
  return {
    title: t("metaTitle"),
  };
}

export default function Page() {
  return <ManagedAiScanPage />;
}