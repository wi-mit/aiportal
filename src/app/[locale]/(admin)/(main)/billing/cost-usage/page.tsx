import CostUsagePage from "@/components/main/billing/cost-usage";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cost & Usage | Billing",
};

export default function Page() {
  return <CostUsagePage />;
}