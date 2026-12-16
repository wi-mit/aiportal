import CreateProjectPage from "@/components/main/ai-models/projects/create";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Create compartment | AI Services",
};

export default function Page() {
  return (
    <Suspense fallback={<AiPageLoading />}>
      <CreateProjectPage />
    </Suspense>
  );
}