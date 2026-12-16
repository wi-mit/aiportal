import ComputeConfigurationDetails from "@/components/main/compute/configurations/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Configuration | Compute",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ComputeConfigurationDetails configurationId={id} />;
}