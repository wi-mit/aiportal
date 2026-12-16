import AiPlaygroundPage from "@/components/main/ai-models/playground";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "AI Playground | Tech National Hypercloud",
  description: "Evaluate published AI models with inference preview.",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AiPlaygroundPage />
    </Suspense>
  );
}
