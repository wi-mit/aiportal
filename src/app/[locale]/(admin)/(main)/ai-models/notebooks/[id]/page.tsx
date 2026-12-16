import NotebookDetails from "@/components/main/ai-models/notebooks/details";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Notebook | AI Services",
};

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <NotebookDetails notebookId={id} />;
}
