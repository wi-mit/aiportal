import MlJobProvisioningPage from "@/components/main/infrastructure/ml-service/provisioning";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ML Job provisioning | Tech National Hypercloud",
  description: "Preparing your ML training job.",
};

type PageProps = {
  params: Promise<{ jobId: string; locale: string }>;
};

export default async function MlJobProvisioningRoute({ params }: PageProps) {
  const { jobId } = await params;
  return <MlJobProvisioningPage jobId={jobId} />;
}