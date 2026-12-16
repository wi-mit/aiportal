import EditProjectPage from "@/components/main/ai-models/projects/edit";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Edit compartment | AI Services",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditProjectPage projectId={id} />;
}