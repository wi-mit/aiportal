import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import MlJobCreateWizard from "@/components/main/infrastructure/ml-service/create/ml-job-create-wizard";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("mlService.create");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function Page() {
  return (
    <Suspense fallback={<AiPageLoading />}>
      <MlJobCreateWizard />
    </Suspense>
  );
}