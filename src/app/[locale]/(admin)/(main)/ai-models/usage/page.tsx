import UsageAnalyticsPage from "@/components/main/ai-models/usage";
import type { Metadata } from "next";
import { Suspense } from "react";
import AiPageLoading from "@/components/main/ai-models/shared/ai-page-loading";

export const metadata: Metadata = {
  title: "Token Usage | AI Services",
};

export default function Page() {
  return (
    <Suspense fallback={<AiPageLoading />}>
      <UsageAnalyticsPage />
    </Suspense>
  );
}
