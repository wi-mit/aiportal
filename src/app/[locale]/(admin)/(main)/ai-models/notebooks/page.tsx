import NotebooksPage from "@/components/main/ai-models/notebooks/listing";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Notebooks | AI Services",
  description: "Open a ready-made JupyterLab workspace with compute provided by the platform.",
};

export default function Page() {
  return (
    <Suspense fallback={<AiPageLoading />}>
      <NotebooksPage />
    </Suspense>
  );
}