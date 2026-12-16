import ModelServingHarnessListingPage from "@/components/main/ai-models/model-serving/harness/listing";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.comingSoon.modelServing");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function ModelServingPage() {
  return <ModelServingHarnessListingPage />;
}