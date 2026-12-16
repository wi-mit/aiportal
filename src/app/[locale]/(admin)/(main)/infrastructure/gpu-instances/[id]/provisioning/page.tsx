import GpuProvisioningPage from "@/components/main/infrastructure/gpu-instances/provisioning";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "GPU Instance Provisioning | Tech National Hypercloud",
};

export default async function GpuProvisioningRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <GpuProvisioningPage instanceId={id} />
    </Suspense>
  );
}
