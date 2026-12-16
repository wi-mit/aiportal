import ManagedAiScanProvisioningPage from "@/components/main/ai-models/managed-ai/scan/scan-provisioning-page";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.managedAi.scan.provisioning");
  return {
    title: `${t("metaTitle")} | Tech National Hypercloud`,
    description: t("settingUpDescription"),
  };
}

export default function ManagedAiScanProvisioningRoute() {
  return (
    <Suspense fallback={null}>
      <ManagedAiScanProvisioningPage />
    </Suspense>
  );
}