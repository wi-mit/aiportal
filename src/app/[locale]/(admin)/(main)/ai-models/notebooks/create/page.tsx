import NotebookWizard from "@/components/main/ai-models/notebooks/create/notebook-wizard";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Create Notebook | AI Services",
};

export default function Page() {
  return (
    <Suspense fallback={<AiPageLoading />}>
      <NotebookWizard />
    </Suspense>
  );
}