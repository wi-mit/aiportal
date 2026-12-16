import ComputeInstancesListing from "@/components/main/compute/listing";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("compute.listing");
  return {
    title: `${t("title")} | Tech National Hypercloud`,
    description: t("subtitle"),
  };
}

export default function Page() {
  return (
    <Suspense>
      <ComputeInstancesListing />
    </Suspense>
  );
}