import ProjectDetailsPage from "@/components/main/ai-models/projects/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compartment details | AI Services",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectDetailsPage projectId={id} />;
}