import ModelDetailsPage from "@/components/main/ai-models/details";
import type { Metadata } from "next";
import { Suspense } from "react";

type PageProps = {
  params: Promise<{ modelId: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { modelId } = await params;
  return {
    title: `${modelId} | AI Services`,
    description: "Model details and specifications.",
  };
}

export default async function Page({ params }: PageProps) {
  const { modelId } = await params;
  return (
    <Suspense fallback={null}>
      <ModelDetailsPage modelId={modelId} />
    </Suspense>
  );
}
