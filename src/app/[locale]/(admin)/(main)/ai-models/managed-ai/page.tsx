import ManagedAiPage from "@/components/main/ai-models/managed-ai";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.managedAi");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ManagedAiPage />
    </Suspense>
  );
}
