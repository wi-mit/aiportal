import VcnCreationWizard from "@/components/main/infrastructure/network/create/vcn-creation-wizard";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("network.wizard");
  return {
    title: `${t("title")} | Tech National Hypercloud`,
  };
}

export default function Page() {
  return <VcnCreationWizard />;
}