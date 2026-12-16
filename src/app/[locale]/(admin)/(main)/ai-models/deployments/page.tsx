import DeploymentsListingPage from "@/components/main/ai-models/deployments/listing";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiModels.deployments.listing");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function Page() {
  return <DeploymentsListingPage />;
}