import ComputeConfigurationWizard from "@/components/main/compute/configurations/configuration-wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Configuration | Compute",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ComputeConfigurationWizard mode="edit" configurationId={id} />;
}