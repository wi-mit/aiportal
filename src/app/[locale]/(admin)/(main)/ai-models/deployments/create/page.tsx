import DeploymentWizard from "@/components/main/ai-models/deployments/create/deployment-wizard";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Deploy Model | AI Services",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <DeploymentWizard />
    </Suspense>
  );
}
