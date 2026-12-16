import NotebookProvisioningPage from "@/components/main/ai-models/notebooks/provisioning";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notebook provisioning | Tech National Hypercloud",
  description: "Preparing your Notebook workspace.",
};

type PageProps = {
  params: Promise<{ id: string; locale: string }>;
};

export default async function NotebookProvisioningRoute({ params }: PageProps) {
  const { id } = await params;
  return <NotebookProvisioningPage notebookId={id} />;
}