import GpuListingSkeleton from "@/components/main/infrastructure/gpu-instances/listing/listing-skeleton";
import GpuInstancesPage from "@/components/main/infrastructure/gpu-instances/listing";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "GPU Instances | Tech National Hypercloud",
  description:
    "Deploy and manage GPU-powered compute instances for AI, machine learning, and HPC workloads.",
};

export default function Page() {
  return (
    <Suspense fallback={<GpuListingSkeleton />}>
      <GpuInstancesPage />
    </Suspense>
  );
}
