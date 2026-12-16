import AiOverviewDashboard from "@/components/main/ai-models/overview/ai-overview-dashboard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Operations Dashboard | AI Services",
};

export default function Page() {
  return <AiOverviewDashboard />;
}