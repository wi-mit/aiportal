import VcnProvisioning from "@/components/main/infrastructure/network/provisioning";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "VCN Provisioning | AiPortal",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <VcnProvisioning vcnId={id} />;
}