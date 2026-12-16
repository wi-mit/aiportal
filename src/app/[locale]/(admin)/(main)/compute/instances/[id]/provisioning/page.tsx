import ComputeProvisioningPage from "@/components/main/compute/provisioning";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Provisioning | Compute Instance",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ComputeProvisioningPage instanceId={id} />;
}