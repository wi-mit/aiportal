import HarnessProvisioning from "@/components/main/ai-models/model-serving/harness/provisioning";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Harness provisioning | Model Serving",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HarnessProvisioning deploymentId={id} />;
}