import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import MlJobDetails from "@/components/main/infrastructure/ml-service/details/index";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("mlService.details");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;
  return (
    <Suspense fallback={<AiPageLoading />}>
      <MlJobDetails jobId={jobId} />
    </Suspense>
  );
}