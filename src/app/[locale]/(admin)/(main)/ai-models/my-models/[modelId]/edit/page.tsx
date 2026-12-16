import EditModelPage from "@/components/main/ai-models/customer-models/edit-model-page";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit Model | AI Services",
};

interface PageProps {
  params: Promise<{ modelId: string }>;
}

export default async function Page({ params }: PageProps) {
  const { modelId } = await params;
  return <EditModelPage modelId={modelId} />;
}