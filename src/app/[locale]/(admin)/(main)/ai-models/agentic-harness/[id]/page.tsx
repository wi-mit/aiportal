import HarnessDetails from "@/components/main/ai-models/model-serving/harness/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Harness deployment | Model Serving",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <HarnessDetails deploymentId={id} />;
}