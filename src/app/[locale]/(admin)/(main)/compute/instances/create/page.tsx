import ComputeCreatePage from "@/components/main/compute/create/compute-create-page";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Create Compute Instance | AiPortal",
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ComputeCreatePage />
    </Suspense>
  );
}