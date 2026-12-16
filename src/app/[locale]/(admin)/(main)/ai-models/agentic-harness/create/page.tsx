import HarnessDeployWizard from "@/components/main/ai-models/model-serving/harness/create/harness-deploy-wizard";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.modelServing.harness.wizard");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function Page() {
  return <HarnessDeployWizard />;
}