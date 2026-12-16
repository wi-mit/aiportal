import MlServiceListingPage from "@/components/main/infrastructure/ml-service/listing";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("mlService.listing");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default function MlServicePage() {
  return <MlServiceListingPage />;
}