import ExhibitionScreensaver from "@/components/common/exhibition-screensaver";
import InfrastructureOverview from "@/components/main/dashboard/infrastructure-overview";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Infrastructure overview | AiPortal",
  description:
    "Your compute estate at a glance. Monitor capacity, utilization and GPU health.",
};

export default function HomePage() {
  return (
    <>
      <InfrastructureOverview />
      <Suspense fallback={null}>
        <ExhibitionScreensaver />
      </Suspense>
    </>
  );
}
