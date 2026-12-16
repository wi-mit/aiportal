import GpuInstanceDetails from "@/components/main/infrastructure/gpu-instances/details";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "GPU Instance Details | Tech National Hypercloud",
};

export default async function GpuInstanceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      <GpuInstanceDetails instanceId={id} />
    </Suspense>
  );
}
